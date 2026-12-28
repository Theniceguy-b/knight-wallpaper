# Knight wallpaper

A live wallpaper for two screens. The wide one gets a knight in a dark cellar, with lanterns that sway and dust in the light. The upright one gets a clock and glass panels that bend the picture behind them.

![Both screens](docs/both-screens.jpg)

The knight is from [What You Spare](https://whatyouspare.pages.dev), a game I'm making. I build things with a lot of help from AI, this included.

## Look at it

Open `both.html` in Chrome or Edge. That's it, there's nothing to install or build.

## Use it as your wallpaper

1. Get [Wallpaper Engine](https://www.wallpaperengine.io) (it costs a few dollars on Steam).
2. In its editor, make a new wallpaper from `index.html`.
3. Set it on each screen. The page sees whether a screen is wide or upright and shows the right half.

It was made for a 5120 x 1440 screen next to an upright 1080 x 1920 one. Other sizes get cropped to fit.

## Make it yours

Everything you'd want to change is in `config.js`:

- **Weather**: off until you say where. Then it asks [Open-Meteo](https://open-meteo.com) every 15 minutes. No key needed.
- **Dates**: what to count down to.
- **Rings**: any numbers from 0 to 100.

The song panel shows up by itself when Wallpaper Engine tells the page what's playing.

For free memory, disk space and the graphics card's temperature, run `node pc-numbers.mjs` and leave it open. It needs [Node](https://nodejs.org) 18.15 or newer, and the temperature needs an NVIDIA card. It writes one small file next to the wallpaper and sends nothing anywhere.

## The files

| File | What it does |
|---|---|
| `scene.js` | The picture, the lanterns and the dust |
| `glass.js` | The bend at the rim of the panels |
| `widgets.js` | The clock and the panels |
| `pc-numbers.mjs` | This computer's numbers |
| `both.html` | Shows both screens next to each other |

## What's different from mine

Mine also has buttons that open my programs, music controls and my own numbers. Those only make sense on my PC, so they're not in here.

## Using it

Run it, change it for yourself, learn from the code. Please don't sell it or reuse the knight and the cellar in your own things.

© 2026 MrNiceDev
