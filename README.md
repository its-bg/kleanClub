# KleanClub website

Static site for KleanClub, doorstep cleaning in Kumbalgodu, Bengaluru. Plain HTML, CSS and JavaScript, with no build step.

| Page | Files |
| --- | --- |
| Home | `index.html`, `css/home.css`, `js/home.js` |
| For business | `business.html`, `css/business.css`, `js/business.js` |

Pictures are in `img/`. The font, Host Grotesk, loads from Google Fonts.

## Preview

Open `index.html` in a browser, or run `python3 -m http.server` here and visit http://localhost:8000.

## Before going live

Set the WhatsApp number in `js/config.js`. Both forms use it, and the preview note under the send button then disappears.

## Common changes

- **Text:** edit the HTML pages.
- **Services and options in the booking form:** `SERVICES` in `js/home.js`. The same names also appear in `index.html`.
- **Carousel speed:** `SPEED` in `js/home.js`.
- **Carousel cards:** the links inside `.trk` in `index.html`.
