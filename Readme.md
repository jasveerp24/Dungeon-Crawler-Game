# Dungeon Crawler

A browser-based (front-end) stealth dungeon crawler built with JavaScript (ES6 modules) and the HTML Canvas API, for the CST2120 Web Applications and Databases coursework.

Sneak through five procedurally generated dungeon levels, collect keys, avoid monster vision cones, and use bushes and boosters to stay hidden, all while racing the clock for the highest score on the leaderboard.

## Requirements

No installs, no package manager, no build step. This project is 100% HTML, CSS and JavaScript, there is nothing to `npm install` or `pip install`.

You only need:

- A modern desktop browser (Chrome, Edge, or Firefox)
- **VS Code** with the **Live Server** extension (by Ritwick Dey)

That's it.

## Why Live Server is required

This project uses native ES6 `import`/`export` modules throughout (`<script type="module">`). Browsers block ES module imports when a page is opened directly from disk (`file://...`) for security reasons, so **double-clicking an HTML file will not work** and will show blank pages or console errors.

Live Server runs the project through a local `http://` address instead, which ES modules are allowed to load over. This is the only reason it's needed, there is no backend, database, or server-side logic involved.

## How to run

1. Open the project folder in VS Code.
2. If you don't already have it, install the **Live Server** extension from the Extensions panel (search "Live Server" by Ritwick Dey).
3. Right-click **`index.html`** in the file explorer and choose **"Open with Live Server"**, or click the **"Go Live"** button in the bottom-right status bar.
4. Your browser will open automatically at something like `http://127.0.0.1:5500/index.html`.

Always start from **`index.html`** at the project root, this is the login/register page and the entry point of the whole site. Opening any other page directly (e.g. `html/play.html`) without logging in first will bounce you back to the login page anyway, since every game page checks login state on load.

## First-time use

1. On `index.html`, switch to the **Register** tab and create an account (username, email, age, password). Live validation will guide you on requirements as you type.
2. After registering you'll be returned to the **Login** tab, log in with the account you just created.
3. You'll land on the **Home** page. Click **Play** to start the game.

Accounts and scores are stored in the browser's `localStorage`, so they'll persist across sessions until you clear your browser data. Volume and brightness settings use `sessionStorage` instead, so they reset back to their defaults every time you open a new browser tab.

## Project structure

```
├── index.html              # entry point: login / register page
├── styles.css               # single shared stylesheet for the whole site
├── html/                    # every other page
│   ├── home.html
│   ├── play.html            # the game itself
│   ├── howtoplay.html
│   ├── rankings.html
│   └── settings.html
├── js/                       # shared, cross-page scripts
│   ├── auth.js               # login/register logic for index.html
│   ├── authState.js           # shared "who is logged in" helpers
│   ├── homePage.js
│   ├── rankingsPage.js
│   ├── settingsPage.js
│   ├── applyBrightness.js     # applies saved brightness on every page
│   ├── pageTransition.js      # white-screen page/level transition effect
│   └── modules/                # game-engine internals, only used by play.html
│       ├── main.js             # game page entry point
│       ├── gameLoop.js         # per-frame update/render cycle
│       ├── gameState.js        # shared game state + level building
│       ├── dungeonGenerator.js # procedural dungeon generation
│       ├── player.js           # Player class
│       ├── monster.js          # Monster class + AI state machine
│       ├── detection.js        # line-of-sight vision checks
│       ├── collision.js        # wall/entity/item collision checks
│       ├── render.js           # all canvas drawing
│       ├── audio.js            # sound effects + ambience
│       ├── scoring.js          # score maths + leaderboard storage
│       ├── hud.js              # HUD/message screen DOM updates
│       └── levelConfig.js      # the five levels' difficulty settings
├── sounds/
│   ├── sfx/                   # one-shot sound effects
│   └── ambience/               # looping background ambience
└── assets/                    # images (e.g. the home page icon)
```

## Controls

| Key | Action |
|---|---|
| Arrow keys / WASD | Move |
| Walk into a bush | Hide from monsters (levels 4–5 only) |
| Walk into a key | Collect it |

## Notes for markers / reviewers

- Every JS module has a purpose comment above the file and above each function.
- No `alert()` calls are used anywhere, all confirmations (restart, leave, logout, etc.) use custom modal overlays.
- `Player` and `Monster` are implemented as ES6 classes with constructors and methods; everything else (dungeon generation, collision, scoring, rendering) is deliberately kept as pure functions rather than classes, since those modules hold no per-instance state.
- Clear `localStorage` in DevTools (Application → Local Storage) between test runs if you want to test registration/login from a clean slate.