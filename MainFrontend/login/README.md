# Konark Login Page

A responsive Konark Sun Temple inspired futuristic login interface built with pure React functional components, hooks, custom CSS animations, SVG art, and an HTML5 canvas wave effect.

## Run in VS Code

1. Open this project folder in **VS Code**.
2. Open the integrated terminal (**Terminal → New Terminal**).
3. Install packages:
   ```bash
   npm install
   ```
4. Start the local dev server:
   ```bash
   npm run dev
   ```
5. Open the printed local URL (for example `http://localhost:3000`) in your browser.

To preview the exact mobile layout inside Chrome/Edge DevTools, press **F12**, click the device toolbar icon (**Ctrl+Shift+M** / **Cmd+Shift+M**), and select any phone width (`360px`–`430px`).

## Build for Production

```bash
npm run build
npm run preview
```

## Key Source Files

- `src/App.tsx` — Main page composition
- `src/components/KonarkWheel.tsx` — Rotating 16-spoke carved Konark wheel with orbital trails and sparks
- `src/components/ParticleWaves.tsx` — Flowing electric-blue and golden particle waves canvas
- `src/components/LoginCard.tsx` — Glassmorphism login, create account, forgot password, and signed-in views
- `src/components/Icons.tsx` — Custom inline SVG icons
- `src/styles/konark.css` — Full styling, keyframe animations, and desktop/mobile layout rules
- `src/index.css` — Base CSS reset and typography variables
