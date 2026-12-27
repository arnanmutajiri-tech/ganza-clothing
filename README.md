# GANZA

A clothing shop you enter through an animal's eye. Made by Arnan (arnan-project). Orders go to WhatsApp with an order number and are paid with MoMo after they are confirmed.

Scroll goes: portrait, into the eye, the iris becomes a ring of clothes, five pieces to browse, one jacket on a rail, a Kigali rooftop at night, Sagittarius, the shop, the four animals. Each of the four eyes has its own colours and its own five pieces.

## Run it

```
npm install
npm run build
npx serve site
```

`site/` is the whole website (static). On Vercel the root directory is `site`, with no build command. Run `npm run build` before pushing.

## Where things are

- `src/data.js`: every animal, product, colour and fact. `PRICE` holds the prices, `WHATSAPP` the number orders go to, and `PREORDER = false` removes the word pre-order everywhere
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

## Colours
Each piece has its own colour plus the ones listed in `MORE` in `src/data.js`. Delete a line there to drop a colour. `tools/colours.py` dyes the blank garments and prints the design again; `tools/export.py 0/1 colours` writes the pictures.
