// Liquid glass driven by the shader pipeline of
// https://github.com/iyinchao/liquid-glass-studio (MIT, Charles Yin).
//
// Every element marked `data-liquid-glass` becomes a rounded rectangle in the
// shader: the wallpaper behind it is refracted through the glass edge with
// chromatic dispersion, a fresnel rim and an angular glare.

import { loadWallpaperTexture, MultiPassRenderer } from './renderer'
import {
  computeGaussianKernelByRadius,
  FRAG_BG,
  FRAG_HBLUR,
  FRAG_MAIN,
  FRAG_VBLUR,
  MAX_SHAPES,
  VERTEX_SHADER,
} from './shaders'

export interface LiquidGlass {
  setWallpaper: (src: string) => void
  dispose: () => void
}

const BLUR_RADIUS = 25
const MERGE_DISTANCE = 6
/** Exponent of the corner curve in the shader. Two makes it circular. */
const CORNER_ROUNDNESS = 2
/** The canvas grows in steps, so the dock does not resize it on every frame. */
const CANVAS_SIZE_STEP = 96
/** Frames without any change before the loop goes to sleep. */
const MAX_IDLE_FRAMES = 30

const blurUniforms = {
  u_blurRadius: BLUR_RADIUS,
  u_blurWeights: new Float32Array(computeGaussianKernelByRadius(BLUR_RADIUS)),
}

const shadowUniforms = {
  u_shadowExpand: 25,
  u_shadowFactor: 0.16,
  u_shadowPosition: [0, -6],
}

const glassUniforms = {
  u_tint: [1, 1, 1, 0.04],
  u_refThickness: 14,
  u_refFactor: 1.4,
  u_refDispersion: 7,
  u_refFresnelRange: 30,
  u_refFresnelHardness: 0.2,
  u_refFresnelFactor: 0.2,
  u_glareRange: 30,
  u_glareHardness: 0.2,
  u_glareConvergence: 0.5,
  u_glareOppositeFactor: 0.8,
  u_glareFactor: 0.9,
  u_glareAngle: -Math.PI / 4,
  u_blurEdge: 1,
}

const createRenderer = (gl: WebGL2RenderingContext) =>
  new MultiPassRenderer(gl, VERTEX_SHADER, [
    { name: 'bgPass', fragment: FRAG_BG },
    {
      name: 'vBlurPass',
      fragment: FRAG_VBLUR,
      inputs: { u_prevPassTexture: 'bgPass' },
    },
    {
      name: 'hBlurPass',
      fragment: FRAG_HBLUR,
      inputs: { u_prevPassTexture: 'vBlurPass' },
    },
    {
      name: 'mainPass',
      fragment: FRAG_MAIN,
      inputs: { u_blurredBg: 'hBlurPass', u_bg: 'bgPass' },
      outputToScreen: true,
    },
  ])

/** Fits the canvas around the container and keeps it centered on it. */
const fitCanvas = (
  canvas: HTMLCanvasElement,
  container: DOMRect,
  bleed: number
) => {
  const toCanvasSize = (size: number) =>
    Math.ceil((size + bleed * 2) / CANVAS_SIZE_STEP) * CANVAS_SIZE_STEP

  const width = toCanvasSize(container.width)
  const height = toCanvasSize(container.height)

  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  canvas.style.left = `${(container.width - width) / 2}px`
  canvas.style.top = `${(container.height - height) / 2}px`
}

/**
 * Starts drawing the glass of `container` on `canvas`. The loop sleeps while
 * nothing moves. Returns null, and marks the container, without WebGL2.
 */
export function createLiquidGlass(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  bleed: number
): LiquidGlass | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  })
  let renderer: MultiPassRenderer | null = null

  try {
    renderer = gl && createRenderer(gl)
  } catch (error) {
    console.error('The liquid glass shaders failed to compile:', error)
  }

  if (!gl || !renderer) {
    container.dataset.lgsFallback = ''
    canvas.style.display = 'none'
    return null
  }

  return startDrawing(gl, renderer, container, canvas, bleed)
}

function startDrawing(
  gl: WebGL2RenderingContext,
  renderer: MultiPassRenderer,
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  bleed: number
): LiquidGlass {
  const shapes = new Float32Array(MAX_SHAPES * 4)
  const shapeParams = new Float32Array(MAX_SHAPES * 2)
  const listeners = new AbortController()
  let wallpaperSrc = ''
  let wallpaper: Awaited<ReturnType<typeof loadWallpaperTexture>> | null = null
  let frameId = 0
  let idleFrames = 0
  let lastFrameKey = ''

  /** Writes the glass elements to the shape arrays. Returns how many. */
  const measureShapes = (canvasRect: DOMRect, dpr: number) => {
    let count = 0

    for (const element of container.querySelectorAll('[data-liquid-glass]')) {
      const rect = element.getBoundingClientRect()
      if (count === MAX_SHAPES) break
      if (rect.width < 2 || rect.height < 2) continue

      const halfWidth = rect.width / 2
      const halfHeight = rect.height / 2
      const { borderTopLeftRadius } = window.getComputedStyle(element)
      const radius = Number.parseFloat(borderTopLeftRadius) || 0

      // In device pixels. The vertical axis points up in the shader.
      shapes[count * 4] = (rect.left + halfWidth - canvasRect.left) * dpr
      shapes[count * 4 + 1] = (canvasRect.bottom - rect.top - halfHeight) * dpr
      shapes[count * 4 + 2] = halfWidth * dpr
      shapes[count * 4 + 3] = halfHeight * dpr
      shapeParams[count * 2] = Math.min(radius, halfWidth, halfHeight) * dpr
      shapeParams[count * 2 + 1] = CORNER_ROUNDNESS
      count += 1
    }

    return count
  }

  /** Draws the glass if anything changed since the last call. */
  const draw = () => {
    if (!wallpaper) return false

    const containerRect = container.getBoundingClientRect()
    if (containerRect.width < 4 || containerRect.height < 4) return false

    fitCanvas(canvas, containerRect, bleed)

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const canvasRect = canvas.getBoundingClientRect()
    const width = Math.round(canvasRect.width * dpr)
    const height = Math.round(canvasRect.height * dpr)
    const shapeCount = measureShapes(canvasRect, dpr)
    const frameKey = [
      width,
      height,
      canvasRect.left,
      canvasRect.top,
      wallpaperSrc,
      ...shapes.subarray(0, shapeCount * 4),
    ].join()

    if (shapeCount === 0 || frameKey === lastFrameKey) return false
    lastFrameKey = frameKey

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }

    renderer.setSize(width, height)
    renderer.render(
      {
        ...shadowUniforms,
        u_resolution: [width, height],
        u_dpr: dpr,
        u_shapeCount: shapeCount,
        u_mergeRate: MERGE_DISTANCE / canvasRect.height,
      },
      {
        bgPass: {
          u_bgTexture: wallpaper.texture,
          u_bgTextureReady: 1,
          u_bgTextureRatio: wallpaper.ratio,
          u_viewport: [window.innerWidth, window.innerHeight],
          u_region: [canvasRect.left, canvasRect.top],
        },
        vBlurPass: blurUniforms,
        hBlurPass: blurUniforms,
        mainPass: glassUniforms,
      },
      {
        u_shapes: { size: 4, data: shapes },
        u_shapeParams: { size: 2, data: shapeParams },
      }
    )
    return true
  }

  const runFrame = () => {
    idleFrames = draw() ? 0 : idleFrames + 1
    frameId = idleFrames < MAX_IDLE_FRAMES ? requestAnimationFrame(runFrame) : 0
  }

  const wake = () => {
    idleFrames = 0
    frameId ||= requestAnimationFrame(runFrame)
  }

  const setWallpaper = async (src: string) => {
    wallpaperSrc = src

    try {
      const loaded = await loadWallpaperTexture(gl, src)

      if (listeners.signal.aborted || wallpaperSrc !== src) {
        gl.deleteTexture(loaded.texture)
        return
      }

      if (wallpaper) gl.deleteTexture(wallpaper.texture)
      wallpaper = loaded
      lastFrameKey = ''
      wake()
    } catch (error) {
      console.error(error)
    }
  }

  // Everything that can move or resize the glass elements.
  const { signal } = listeners
  const resizeObserver = new ResizeObserver(wake)
  resizeObserver.observe(container)
  window.addEventListener('resize', wake, { signal })
  document.addEventListener('animationstart', wake, { signal })
  container.addEventListener('scroll', wake, { capture: true, signal })

  return {
    setWallpaper: (src) => void setWallpaper(src),
    dispose: () => {
      listeners.abort()
      resizeObserver.disconnect()
      cancelAnimationFrame(frameId)
      if (wallpaper) gl.deleteTexture(wallpaper.texture)
      renderer.dispose()
    },
  }
}
