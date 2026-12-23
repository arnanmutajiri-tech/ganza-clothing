# GANZA

A concept clothing shop you enter through an animal's eye. Made by Arnan (arnan-project). Nothing is sold or charged.

Scroll goes: portrait, into the eye, the iris becomes a ring of clothes, seven pieces to browse, one jacket on a rail, a Kigali rooftop at night, the shop, the four animals, the Archer series.

## Run it

```
npm install
npm run build
npx serve site
```

`site/` is the whole website (static). On Vercel the root directory is `site`, with no build command. Run `npm run build` before pushing.

## Where things are

- `src/data.js`: every animal, product, price, colour and fact
- `src/film.js`: the scroll film (`AT` holds the timing of each part)
- `src/garment.js`: turns a garment photo into a padded shape you can rotate
- `src/viewer.js`: the product view. `src/app.js`: page, shop, bag, F for full view
- `tools/`: the Python scripts that cut out, print and export the pictures

## Adding a video clip later

Put the file in `site/media/` and add a line to `CLIPS` in `src/data.js`, for example
`{ from: 0.02, to: 0.27, src: 'media/v1.mp4' }`. It plays over that part of the film, driven by the scroll.

## Swapping the logo

`site/img/slash.webp` (name), `head.webp` (gorilla), `nav.webp` (small name) and `icon.png` (tab icon).

Full-size logo files with clear backgrounds are in `logo/`.
