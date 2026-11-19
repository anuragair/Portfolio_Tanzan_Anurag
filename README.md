# Anurag — Engineer of Digital Ecosystems

An immersive portfolio built around a Tanzania-inspired savanna landscape. The Hero and full-screen menu share the same daylight palette, terrain language, typography, shaders, fog, and motion system.

## Stack

- Next.js 15 App Router
- React 19 and TypeScript
- Three.js for the Hero and interactive savanna map
- Hand-authored CSS with Manrope, DM Mono, and Playfair Display
- No additional runtime dependencies beyond Three.js

## Experience

The Hero presents an optimized 3D grassland scene with procedural terrain, instanced grass, acacia silhouettes, mountain haze, atmospheric fog, grain, and responsive pointer interaction.

Opening the menu reveals a full-screen field console built around the supplied forest-and-mountains environment:

- Daylight ivory, sage, olive, khaki, and warm sand palette
- Model-led terrain view with a forest-and-mountains environment as the primary visual anchor
- Interactive route markers for Home, About, Selected Work, Expertise, Experience, and Contact
- Camera focus changes on marker hover, keyboard focus, and click
- Terrain grid, dust particles, grass motion, model readout, and compass HUD
- A low-quality scene mode for constrained desktop devices; touch and narrow environments receive a lightweight access panel
- `prefers-reduced-motion` support
- Keyboard navigation, visible focus states, Escape-to-close, focus trapping, and focus restoration

## Project structure

```text
app/
├── page.tsx                         Main portfolio sections
├── components.tsx                   Navigation, Hero landscape, cursor
├── hero-scene.tsx                   Lazy Hero scene loader
├── hero/
│   ├── world.ts                      Three.js Hero scene and quality controls
│   ├── shaders.ts                    Shared grass, cloud, and particle shaders
│   └── hero.css                      Hero-specific styles
├── components/ui/menu/
│   ├── SavannaMap.tsx                Field console UI, route markers, and fallback
│   └── savanna-map-scene.ts           Lazy Three.js terrain/model scene
├── experience-layer.tsx              Scroll reveals and pointer interactions
├── data.ts                            Portfolio content
└── globals.css                       Design tokens and global layout system
```

## Performance approach

- Three.js scenes are dynamically imported only when needed.
- The menu map mounts on open and disposes its renderer and GPU resources on close.
- The supplied GLB is loaded on demand, normalized, material-graded, and simplified in low-quality mode.
- Grass uses instancing and shared shader uniforms instead of per-blade CPU updates.
- Device memory, pointer type, save-data preference, viewport size, and reduced-motion settings influence quality.
- Supported desktop devices can switch to a compact visual fallback with fewer particles/grass instances; unsupported touch and narrow environments skip WebGL entirely.
- Motion is based primarily on transforms, opacity, and shader uniforms to reduce layout work.

## Development

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm start
```

The portfolio is available at `http://localhost:3000`.
