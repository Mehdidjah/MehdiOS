import type { StaticImageData } from 'next/image'
import atlas from './assets/atlas.webp'
import azVoyage from './assets/az-voyage.webp'
import concat from './assets/concat.webp'
import dragonBall from './assets/dragon-ball.webp'
import growthDirection from './assets/growth-direction.webp'
import houseteam from './assets/houseteam.webp'
import livora from './assets/livora.webp'
import notchy from './assets/notchy.webp'
import thinkercare from './assets/people.webp'
import scaleer from './assets/scaleer.webp'
import starride from './assets/starride.webp'
import svelte3d from './assets/svelte-3d.webp'

export interface Project {
  id: number
  title: string
  description: string
  live_url: string
  github?: string
  thumbnail: StaticImageData
}

export const projects: Project[] = [
  {
    id: 8,
    title: 'Growth Direction',
    description:
      'A growth strategy studio for ambitious businesses in Algeria, covering DTC strategy, sales, retention, B2B, and operations beyond advertising.',
    live_url: 'https://dz.deelgrowth.online',
    thumbnail: growthDirection,
  },
  {
    id: 9,
    title: 'Concat',
    description:
      'A fast, private desktop video editor for macOS, Windows, and Linux with no watermarks, subscriptions, or cloud uploads.',
    live_url: 'https://concat-app.vercel.app',
    thumbnail: concat,
  },
  {
    id: 4,
    title: 'AZ Voyage',
    description:
      'A travel agency platform from Algeria for stays, Umrah, organized trips, and tailor-made journeys to Istanbul, Dubai, Cairo, and beyond, with online booking.',
    live_url: 'https://www.azvoyage.net',
    github: 'https://github.com/Mehdidjah/AZ-agency',
    thumbnail: azVoyage,
  },
  {
    id: 10,
    title: 'Scaleer',
    description:
      'A COD operations workspace for Algerian commerce teams that brings orders, confirmation, inventory, delivery follow-up, and after-sales into one place.',
    live_url: 'https://scaleer.vercel.app/en/dashboard',
    thumbnail: scaleer,
  },
  {
    id: 11,
    title: 'Atlas',
    description:
      'A guided workspace for Meta advertising that keeps campaign reporting, creative references, draft reviews, and account connections in one view.',
    live_url: 'https://atlaasss.vercel.app',
    thumbnail: atlas,
  },
  {
    id: 12,
    title: 'Notchy',
    description:
      'A native macOS app that turns the notch into a Dynamic Island for music, clipboard history, files, timers, notes, and system stats.',
    live_url: 'https://notchyy.vercel.app',
    github: 'https://github.com/Mehdidjah/notchy',
    thumbnail: notchy,
  },
  {
    id: 1,
    title: 'Thinkercare-website',
    description:
      'ThinkerCare Group is a creative & production collective that transforms bold ideas into real-world brands, products and experiences.',
    live_url: 'https://www.thinkercaregroup.com',
    github: 'https://github.com/Mehdidjah/THINKERCARE-WEBSITE',
    thumbnail: thinkercare,
  },
  {
    id: 2,
    title: 'Houseteam',
    description: 'vibe coded website for my friend ideathon',
    live_url: 'https://vibecoded-ideathonweb.vercel.app',
    github: 'https://github.com/Mehdidjah/vibecoded-ideathonweb',
    thumbnail: houseteam,
  },
  {
    id: 3,
    title: 'Star Ride',
    description:
      'A premium car rental experience in Algeria with fleet discovery, booking, and flexible pick-up and return options.',
    live_url: 'https://www.starridedz.com',
    thumbnail: starride,
  },
  {
    id: 5,
    title: 'Svelte 3D',
    description:
      'An experimental SvelteKit experience exploring smooth scrolling, expressive motion, and immersive Three.js visuals.',
    live_url: 'https://svelte-3d-website.vercel.app',
    github: 'https://github.com/Mehdidjah/Svelte-3d-website',
    thumbnail: svelte3d,
  },
  {
    id: 6,
    title: 'Dragon Ball Z',
    description:
      'An animated fan experience that brings Dragon Ball Z heroes, iconic battles, and the series timeline to the web.',
    live_url: 'https://dragonball-super.vercel.app',
    github: 'https://github.com/Mehdidjah/Dragon-ball-website',
    thumbnail: dragonBall,
  },
  {
    id: 7,
    title: 'Livora Furniture',
    description:
      'A refined furniture storefront for discovering curated home pieces, minimalist collections, and custom creations.',
    live_url: 'https://livora-furniture.vercel.app',
    thumbnail: livora,
  },
]
