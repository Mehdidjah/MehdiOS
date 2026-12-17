# MehdiOS

A macOS-inspired portfolio desktop built with Next.js, React, TypeScript, and Tailwind CSS. It recreates a desktop-style experience with draggable windows, a magnifying dock, a lock screen, system menus, and portfolio apps for projects, notes, messages, and more. On a phone it turns into an iPhone, with a home screen and full-screen apps.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css)

## Features

### Desktop shell

- Lock screen with animated transition into the desktop
- Desktop icons with drag support and context menus
- Windows that move, resize, minimize, tile and fill the screen, with a liquid-glass sidebar and toolbar
- macOS-style dock with magnification and liquid-glass styling
- Top bar with menus, weather, clock, and control center
- Theme-aware wallpaper support and settings

### iPhone shell

Phones get an iOS version of their own instead of the desktop.

- Lock screen that opens with a swipe, with a notification that leads to Messages
- Home screen with widgets, app icons and a dock
- Apps that open from their icon and fill the screen, with pages, sheets and Back buttons inside
- Swipe up to go home, or swipe up and hold for the app switcher
- Control Center, by pulling down or tapping the top right corner
- The browser's Back button steps back through pages and apps

### Built-in apps

- Finder with the projects showcase and the Trash
- Safari-style browser with tabs and search
- Messages contact form
- Contacts and Notes, both saved in the visitor's browser
- Music
- Calculator
- Terminal with a JavaScript console that runs in a sandboxed Web Worker
- Typing Master game
- Settings

## Tech stack

- Framework: [Next.js 16](https://nextjs.org/) with the App Router
- UI: [React 19](https://react.dev/)
- Language: [TypeScript 6](https://www.typescriptlang.org/)
- Styling: [Tailwind CSS 4](https://tailwindcss.com/)
- State: [Redux Toolkit](https://redux-toolkit.js.org/) and [React Redux](https://react-redux.js.org/)
- Liquid Glass panels and controls: [Glisse](https://github.com/0kzh/glisse)
- Animation: [GSAP](https://gsap.com/) for the windows, CSS for the menus and the Web Animations API on the phone
- Theme management: [next-themes](https://github.com/pacocoursey/next-themes)
- Icons: [Tabler Icons](https://tabler.io/icons) and [React Icons](https://react-icons.github.io/react-icons/)
- Weather data: [Open-Meteo](https://open-meteo.com/)

## Quality and security

- ESLint 9 with a flat config, using the Next.js, React Hooks and TypeScript rules
- Prettier with sorted Tailwind classes
- Every app is its own JavaScript chunk, downloaded while the visitor is on the lock screen
- An error in one app shows a message in its window and leaves the desktop running
- Terminal code runs in the visitor's browser, never on the server
- Safari's proxy serves pages in a sandboxed origin and refuses private or internal network addresses

ESLint stays on version 9 because the plugins in `eslint-config-next` don't support version 10 yet.

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- npm

### Install

```bash
git clone https://github.com/Mehdidjah/MehdiOS.git
cd MehdiOS
npm install
```

### Run in development

```bash
npm run dev
```

Open the local URL printed by Next.js, usually `http://localhost:3000`. If port `3000` is already in use, Next.js will automatically choose the next available port.

### Production build

```bash
npm run build
npm start
```

### Checks

```bash
npm run lint
npm run format
npm run build
npm audit
```

## Project structure

```text
MehdiOS/
├── app/
│   ├── actions/               # Server actions
│   ├── api/browser/           # Safari's proxy and search
│   ├── components/
│   │   ├── apps/              # One folder per app, and the registry
│   │   ├── desktop/           # Boot and lock screens, icons, menus
│   │   ├── dock/
│   │   ├── phone/             # The iPhone: home screen, app switcher, Control Center
│   │   ├── top-bar/           # Menu bar and Control Center
│   │   ├── ui/                # Shared interface parts
│   │   └── window/            # Window frame, layout, toolbar, sidebar and motion
│   ├── data/                  # Author details and projects
│   ├── features/              # Redux slices
│   ├── hooks/                 # Shared hooks
│   ├── providers/             # App providers
│   ├── store/                 # Redux store
│   ├── utils/                 # Utility helpers
│   ├── globals.css            # Tailwind theme + app styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Boot screen, then the desktop or the iPhone
├── public/
│   └── assets/                # Wallpapers, icons, images, music, PDF
├── eslint.config.mjs
├── next.config.mjs
├── postcss.config.mjs
├── package.json
└── tsconfig.json
```

## Customization

### Author

Update your name, photo, email and links in `app/data/author.ts`.

### Apps

Add the app's folder under `app/components/apps/`, then register its icon, window and content in `app/components/apps/registry.tsx`. Its desktop icon or dock entry comes from `app/features/windows/folders.ts`.

Build its window from the shared parts, so that it matches the others:

- `WindowLayout` from `app/components/window/window-layout.tsx` takes a `toolbar`, and a `sidebar`, `tabs` or `accent` color if the app has them
- `WindowSidebar`, `SidebarSection` and `SidebarRow` from `window-sidebar.tsx` make up the sidebar
- `ToolbarSearch` and `WindowSheet` are the search field and the panel for forms
- `app/components/ui/` has lists, scroll views, text areas and empty states that work on the desktop and the phone

For the iPhone, add a `phone.tsx` to the same folder and register it in `app/components/phone/apps.tsx`. Its icon goes into `app/components/phone/home-screen.tsx`. `app/components/phone/ui/` has the screens and page navigation that the other apps use.

### Colors and text sizes

`app/globals.css` names them by what they are for, such as `bg-background`, `bg-cell`, `text-secondary`, `text-tint`, `text-title` and `text-caption`. Each has a value for windows and one for the phone, in light and dark. Use these names in an app instead of fixed colors.

### Wallpapers

Add wallpapers under `public/assets/background/` and update the options in `app/components/apps/settings/wallpapers.ts`.

### Projects

Update the project data in `app/data/projects/index.ts`.

### Icons

Dock and desktop icon assets live under `public/assets/icons/` and `public/assets/new icon style/`.

## Notes

- The weather widget gracefully falls back when geolocation is unavailable.
- The resume is served from `/assets/pdf/resume.pdf`. No app links to it yet.

## Author

**Mehdi**

- GitHub: [@Mehdidjah](https://github.com/Mehdidjah)
- Repository: [MehdiOS](https://github.com/Mehdidjah/MehdiOS)

If you like the project, a star on GitHub is always appreciated.
