# Anurag · Software & AI Developer

[Portfolio](https://anuragair.me) · [GitHub](https://github.com/anuragair) · [One-page résumé](public/anurag-resume.pdf)

My portfolio pairs small interactive experiments with the implementation decisions behind them. It uses Next.js 15, React 19, TypeScript, CSS and Canvas 2D. The static export runs on GitHub Pages.

## v1.4 · What to try

- Open **Code tour** to turn the mascot into ASCII, change the scroll target, simulate a backend failure or inspect the deployment workflow. The source panel can also display the context format used by RepoBrain.
- Open **Work** to explore four guided examples and the three case studies. Each study links to the relevant implementation.
- Use **Notes** to see the portfolio changelog. The site fetches public commits when the section enters the viewport. A snapshot keeps the notes available when offline or rate-limited.
- Use **⌘ K** or **Ctrl K** to search projects and actions. Arrow keys move through results, Enter selects and Escape closes. The search icon opens the same menu on touch screens.
- Navigate the six sections with horizontal scrolling, dragging, the arrow keys or the footer controls. Narrow screens use a vertical layout. Reduced motion disables decorative movement.

## What the demos measure

| Project | Implementation and evidence |
| --- | --- |
| [RepoBrain](https://github.com/anuragair/goocoder) | The full application uses retrieval and generation. This portfolio uses four curated examples, real source excerpts, and a [single-source context formatter](app/repo-context.ts). It sends no questions to an AI provider. |
| [Face Recognizer](https://github.com/anuragair/FACE_RECOGNIZER_ATTENDANCE) | A [recorded run](app/vision-sample.json) uses the marble illustration at two resolutions. The replay shows detection, enrollment and a duplicate check-in. The example measures behavior on that illustration only. |
| [TCP Load Balancer](https://github.com/anuragair/LoadBalancer) | The browser models round-robin selection after a failure. The case study reports a separate measurement of the compiled C++ proxy. The first failed backend connection closes and subsequent requests skip that server. |

## Run locally

Use Node.js 20 or later with npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production check, run the following commands.

```sh
npm run build
npx tsc --noEmit
python3 -m http.server 3000 --bind 127.0.0.1 --directory out
```

The [Pages workflow](.github/workflows/deploy-pages.yml) deploys the exported `out/` directory on a push to `menu-bar-3d`. The custom domain comes from [public/CNAME](public/CNAME).

## Reproduce the case studies

The small Python scripts in [public/evidence](public/evidence) are optional. The site runs without Python, a webcam or an API key.

- **Attendance** · From a fresh checkout of `FACE_RECOGNIZER_ATTENDANCE` at `2f5beef`, run `python3 /path/to/attendance_check.py` to check four synthetic events in a temporary SQLite database. With the project's recognition dependencies installed, run `python3 /path/to/vision_check.py /path/to/portfolio/public/marks/vision.webp` to regenerate the detection record.
- **Routing** · Build `LoadBalancer` at `e5369c0` in Release mode. Run `python3 /path/to/route_check.py /path/to/customloadbalancer`. The harness starts three loopback listeners, checks 30 warm-ups, times 999 sequential connections, and stops the second listener. Throughput depends on the local machine.

The current visual system uses local Anton, DM Sans and Caveat fonts and original workshop illustrations. The older 3D scene files remain available in the repository for reference.
