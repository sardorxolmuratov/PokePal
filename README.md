# PokePal

Poke Pal lets you build a poke bowl on a phone or computer. Drag ingredients into the bowl, mix sauces, choose up to three sides and rotate the finished meal in 3D. The interface supports Uzbek and English.

## Run offline

Open `poke-builder.html` or `src/page.html` in a modern browser. Both files include the images, fonts and 3D viewer. Checkout is a demo and calorie values are estimates.

## Edit and rebuild

Vercel serves `index.html` with the smaller images in `assets/fast/`. The Three.js module loads when the viewer opens. Edit `src/intro.html` to customize the loading animation. Run `node build.cjs` to regenerate the online and offline pages.

Edit `src/page.html.in`, the CSS and JavaScript in `src/`, or the artwork in `assets/`. Run `node build.cjs` from the project root to regenerate both standalone HTML files.

## Browser checks

Install Playwright Core and its Chromium browser with `npm install --no-save playwright-core` and `npx playwright-core install chromium`. Run `node checks/test.cjs` from the project root.

The bundled Three.js library is distributed under its [MIT license](assets/three-LICENSE.txt).
