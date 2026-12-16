import { NextRequest, NextResponse } from 'next/server'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

export const dynamic = 'force-dynamic'

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15 MehdiOSProxy/1.0'
const PROXY_PATH = '/api/browser/proxy'
const MAX_REDIRECTS = 5

// Proxied pages are served from this app's origin, so the sandbox directive
// forces them into an opaque origin: they can run scripts but can never read
// MehdiOS storage or script the parent window, even when opened directly.
const SANDBOX_POLICY =
  'sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals'

const isPrivateIPv4 = (address: string) => {
  const [a, b, c] = address.split('.').map(Number)
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0 && (c === 0 || c === 2)) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  )
}

const isPrivateAddress = (address: string): boolean => {
  const normalized = address.toLowerCase().replace(/^\[|\]$/g, '')

  if (isIP(normalized) === 4) return isPrivateIPv4(normalized)

  const mappedDotted = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
  if (mappedDotted) return isPrivateIPv4(mappedDotted[1])

  const mappedHex = normalized.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/)
  if (mappedHex) {
    const high = Number.parseInt(mappedHex[1], 16)
    const low = Number.parseInt(mappedHex[2], 16)
    return isPrivateIPv4(`${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`)
  }

  return (
    normalized.startsWith('::') ||
    /^f[cd]/.test(normalized) ||
    /^fe[89ab]/.test(normalized) ||
    normalized.startsWith('ff')
  )
}

// Rejects hosts that resolve to loopback, private, link-local or otherwise
// internal addresses, so the proxy cannot be used to reach the server's network.
const isPublicHost = async (hostname: string) => {
  const host = hostname.replace(/^\[|\]$/g, '')

  if (isIP(host)) return !isPrivateAddress(host)
  if (/(^|\.)(localhost|local|internal)$/i.test(host)) return false

  try {
    const addresses = await lookup(host, { all: true, verbatim: true })
    return (
      addresses.length > 0 &&
      addresses.every(({ address }) => !isPrivateAddress(address))
    )
  } catch {
    return false
  }
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const injectProxyShell = (
  html: string,
  targetUrl: string,
  proxyEndpoint: string
) => {
  const shell = `
<base href="${escapeHtml(targetUrl)}">
<script>
(() => {
  // The sandbox has no real storage; give pages throwaway in-memory versions so
  // sites that read localStorage or cookies at startup still render.
  const createMemoryStorage = () => {
    const data = new Map();
    return {
      get length() { return data.size; },
      key: (index) => [...data.keys()][index] ?? null,
      getItem: (key) => (data.has(String(key)) ? data.get(String(key)) : null),
      setItem: (key, value) => { data.set(String(key), String(value)); },
      removeItem: (key) => { data.delete(String(key)); },
      clear: () => { data.clear(); },
    };
  };
  for (const name of ['localStorage', 'sessionStorage']) {
    try { void window[name]; } catch {
      try { Object.defineProperty(window, name, { configurable: true, value: createMemoryStorage() }); } catch {}
    }
  }
  try { void document.cookie; } catch {
    const cookies = new Map();
    try {
      Object.defineProperty(document, 'cookie', {
        configurable: true,
        get: () => [...cookies].map(([key, value]) => key + '=' + value).join('; '),
        set: (raw) => {
          const [pair, ...attributes] = String(raw).split(';');
          const separator = pair.indexOf('=');
          const key = (separator === -1 ? '' : pair.slice(0, separator)).trim();
          const value = (separator === -1 ? pair : pair.slice(separator + 1)).trim();
          const expired = attributes.some((attribute) => {
            const [attrName, ...rest] = attribute.split('=');
            const attrValue = rest.join('=').trim();
            const lower = attrName.trim().toLowerCase();
            return (lower === 'max-age' && Number(attrValue) <= 0) ||
              (lower === 'expires' && Date.parse(attrValue) < Date.now());
          });
          if (expired) cookies.delete(key); else cookies.set(key, value);
        },
      });
    } catch {}
  }

  // Client routers resolve history URLs against the injected <base>, which
  // points at another origin and throws. Keep the state change, drop the URL.
  for (const method of ['pushState', 'replaceState']) {
    const original = history[method].bind(history);
    history[method] = (state, title, url) => {
      try { return original(state, title, url); } catch { return original(state, title); }
    };
  }

  const targetUrl = ${JSON.stringify(targetUrl)};
  const proxyEndpoint = ${JSON.stringify(proxyEndpoint)};
  const proxyUrl = (url) => \`\${proxyEndpoint}?url=\${encodeURIComponent(url)}\`;
  const postState = (url = targetUrl) => {
    try {
      window.parent.postMessage(
        { type: 'browser:page', url, title: document.title || '' },
        new URL(proxyEndpoint).origin
      );
    } catch {}
  };
  const resolveUrl = (value) => new URL(value, targetUrl).toString();
  document.addEventListener('click', (event) => {
    const element = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!element) return;
    const href = element.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    window.location.href = proxyUrl(resolveUrl(href));
  });
  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const method = (form.getAttribute('method') || 'GET').toUpperCase();
    if (method !== 'GET') return;
    event.preventDefault();
    const action = form.getAttribute('action') || targetUrl;
    const nextUrl = new URL(action, targetUrl);
    const formData = new FormData(form);
    for (const [key, value] of formData.entries()) {
      if (typeof value === 'string') {
        nextUrl.searchParams.set(key, value);
      }
    }
    window.location.href = proxyUrl(nextUrl.toString());
  });
  window.addEventListener('load', () => postState(targetUrl));
})();
</script>
`

  const sanitizedHtml = html
    .replace(/<meta[^>]+http-equiv=["']Content-Security-Policy["'][^>]*>/gi, '')
    .replace(/<meta[^>]+http-equiv=["']X-Frame-Options["'][^>]*>/gi, '')
    .replace(/<base[^>]*>/gi, '')

  if (/<head[^>]*>/i.test(sanitizedHtml)) {
    return sanitizedHtml.replace(/<head([^>]*)>/i, `<head$1>${shell}`)
  }

  return `${shell}${sanitizedHtml}`
}

const parseTargetUrl = (rawUrl: string) => {
  try {
    const url = new URL(rawUrl)
    return ['http:', 'https:'].includes(url.protocol) ? url : null
  } catch {
    return null
  }
}

const blockedResponse = (status: number) =>
  NextResponse.json(
    { error: 'This page cannot be opened in Safari.' },
    { status, headers: { 'content-security-policy': SANDBOX_POLICY } }
  )

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get('url')?.trim() ?? ''
  let targetUrl = parseTargetUrl(rawUrl)

  if (!targetUrl) {
    return blockedResponse(400)
  }

  try {
    // Follow redirects by hand so every hop is checked before it is fetched.
    let response: Response | null = null
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (!(await isPublicHost(targetUrl.hostname))) {
        return blockedResponse(403)
      }

      response = await fetch(targetUrl, {
        cache: 'no-store',
        headers: {
          accept: request.headers.get('accept') ?? '*/*',
          'accept-language': 'en-US,en;q=0.9',
          'user-agent': USER_AGENT,
        },
        redirect: 'manual',
      })

      const location = response.headers.get('location')
      if (response.status < 300 || response.status >= 400 || !location) break

      const nextUrl = parseTargetUrl(new URL(location, targetUrl).toString())
      if (!nextUrl) return blockedResponse(403)
      targetUrl = nextUrl
      response = null
    }

    if (!response) {
      return blockedResponse(508)
    }

    const contentType =
      response.headers.get('content-type') ?? 'text/html; charset=utf-8'
    const headers = new Headers({
      'cache-control': 'no-store',
      'content-security-policy': SANDBOX_POLICY,
      'content-type': contentType,
      'x-content-type-options': 'nosniff',
    })

    if (contentType.includes('text/html')) {
      const html = await response.text()
      const proxyEndpoint = new URL(
        PROXY_PATH,
        request.nextUrl.origin
      ).toString()
      return new NextResponse(
        injectProxyShell(html, targetUrl.toString(), proxyEndpoint),
        { headers, status: response.status }
      )
    }

    const body = await response.arrayBuffer()
    return new NextResponse(body, {
      headers,
      status: response.status,
    })
  } catch {
    return NextResponse.json(
      { error: 'This page could not be loaded in Safari.' },
      { status: 502 }
    )
  }
}
