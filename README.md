# Komo Works

This is a website for my work across software development, game development, 3D modeling and animation.

**GitHub Pages:** https://komo404.github.io/komo-works/

---

## What's inside

| Section | Content |
|---|---|
| Games | Original games and game mods |
| Software | Tools and applications |
| Models | 3D character models |
| Animations | In-game and video animations |

---

## Architecture

Single-page application built with vanilla JavaScript

Client-side routing maps URL paths to sections without page reloads. The router reads the current path on load, on navigation clicks, and on popstate (browser back/forward), then renders the appropriate section and loads its content dynamically.

```
/komo-works/en/games // Games section
/komo-works/en/games/Game 1 // Game detail (custom view)
/komo-works/en/softwares/namastream // Software detail (iframe view)
/komo-works/en/models // Models section
```

Language is part of the URL path (`en` or `pt-br`) and persists across navigation.

### Custom views

Some projects render as self-contained iframes rather than the standard detail template. These live under `views/` and communicate with the main app via `postMessage` for things like language sync

### GitHub Pages fallback

GitHub Pages does not support SPA routing natively. A `404.html` intercepts unresolved paths, saves the original path to `sessionStorage`, and redirects to the root. On load, the router checks `sessionStorage` and navigates to the intended path.

---

## Local development

Provide the catalog JSON files in `data/` and the media files in `images/`, then serve the site over HTTP. The deployment must supply those files separately.

## Stack

- HTML5, CSS3, Vanilla JS (ES Modules)
- Hosted on GitHub Pages

---

## Structure

```
komo-works/
|-- data/
|   |-- games.json
|   |-- mods.json
|   |-- softwares.json
|   |-- models.json
|   |-- animations.json
|   |-- translations.json
|-- images/
|   |-- games/
|   |-- mods/
|   |-- softwares/
|   |-- models/
|-- views/
|   |-- namastream/
|-- 3D-Models/
|-- index.html
|-- style.css
|-- javascript.js
|-- 404.html
```

---

## Notes

This repository consolidates earlier iterations of the project into a cleaner baseline.