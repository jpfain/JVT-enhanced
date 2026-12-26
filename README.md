# Jehovah’s View of Time — Enhanced

A static PWA with age and BCE/CE date calculators plus an interactive 7-Day Timeline.

## Development

The canonical project files are at the repository root. Run a local static server:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` for the app and `http://localhost:8000/tests.html` for the browser test runner.

Install Node.js, then install the test dependency and run:

```sh
npm install
npm run check
npm test
```

`npm test` starts a local static server and runs the Playwright browser suite.

## Project structure

- `index.html` — app markup
- `calculator.js` — pure age, date, formatting, and input-validation functions
- `app.js` — calculator, navigation, modal, and PWA behavior
- `styles.css` — application styles
- `service-worker.js` — offline caching
- `manifest.json` — PWA metadata
- `tests.html` / `tests.js` — browser tests
- `icons/` — PWA and favicon assets
