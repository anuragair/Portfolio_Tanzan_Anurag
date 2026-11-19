# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js App Router portfolio using React, TypeScript, CSS, and Three.js.

- `app/page.tsx` contains the main page composition and portfolio sections.
- `app/components.tsx` contains shared client components, including navigation, cursor behavior, and menu interactions.
- `app/hero/` contains the Hero scene controller, shaders, and Hero-specific styles.
- `app/components/ui/menu/` contains the interactive savanna map, scene configuration, and procedural Three.js scene.
- `app/*.css` contains global and Hero styling; keep shared palette and typography tokens consistent.
- `public/3d-model/` contains heavyweight GLB assets. Keep large assets lazy-loaded and isolated from the initial bundle.

## Build, Test, and Development Commands

```bash
npm install       # Install dependencies
npm run dev       # Start the local Next.js development server
npm run build     # Create a production build and run type checks
npm run start     # Serve the production build locally
npx tsc --noEmit  # Run TypeScript validation without emitting files
```

There is no dedicated test framework currently configured. For UI changes, verify desktop, tablet, and mobile behavior manually and test keyboard navigation, Escape-to-close, reduced motion, and WebGL fallback paths.

## Coding Style & Naming Conventions

Use TypeScript and functional React components. Follow the existing compact style, two-space indentation, semicolons, and double-quoted imports. Use PascalCase for React components, camelCase for functions and variables, and kebab-case for CSS classes. Prefer CSS transforms and opacity for animation, `requestAnimationFrame` for pointer/scroll motion, and dynamic imports for Three.js or other heavy code.

Reuse existing CSS variables, fonts, and savanna palette rather than introducing unrelated visual systems. Keep browser-only APIs inside client components or effects.

## Testing Guidelines

Before submitting changes, run `npm run build` and `npx tsc --noEmit`. Check for console errors, layout shift, animation regressions, focus visibility, and proper disposal of WebGL resources. Do not add large dependencies without documenting the performance tradeoff.

## Commit & Pull Request Guidelines

Use concise conventional-style commit subjects such as `feat: add interactive savanna map experience` or `fix: prevent menu focus leak`. Pull requests should describe the user-facing result, list validation commands, call out performance/accessibility implications, and include screenshots or a short screen recording for visual changes.

## Architecture & Performance Notes

The Hero and Menu scenes are progressively enhanced: CSS provides the visual fallback while Three.js loads on demand. Preserve low/high quality modes, reduced-motion support, lazy loading, and explicit scene disposal when editing WebGL code.
