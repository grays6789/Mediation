# Heartwood Meditation

Guided Buddhist meditation for iPhone: 44 sittings drawn from named texts in the Theravāda, Tibetan and Zen traditions, six multi-day paths with short teachings, a silent timer and a private journal. It works fully offline and collects no data.

The app is a single web page (`www/index.html`) packaged as a native iOS app with [Capacitor](https://capacitorjs.com).

**To publish it, follow [docs/APP_STORE.md](docs/APP_STORE.md).**

## Layout

| Path | What it is |
|---|---|
| `www/index.html` | The whole app: content, layout and logic |
| `www/audio/` | Recorded narration (MP3) and `index.js`, which says where each clip is. Empty until you record it. |
| `tools/make-narration.mjs` | Records the narration for every prompt and teaching from the text in `index.html` |
| `tools/configure-ios.mjs` | Applies Heartwood's iOS settings after `npx cap add ios` |
| `assets/` | Icon and splash sources; `npx @capacitor/assets generate --ios` makes every size from them |
| `capacitor.config.json` | App ID, name and web-view settings |
| `docs/` | App Store guide, privacy policy, support page, screenshots |
| `.github/workflows/pages.yml` | Publishes the web version and the privacy and support pages to https://grays6789.github.io/Mediation/ |

## Everyday commands

```bash
npm install
npm run serve                 # try the app in a browser at http://localhost:8080
npm run ios:setup             # first time only: create the Xcode project
npm run sync                  # after any change in www/: copy it into the iOS project
npm run open                  # open Xcode
```

## How the voice works

In order of preference:

1. **Recorded narration** in `www/audio/`, made once with `tools/make-narration.mjs`. It's a calm AI voice, plays instantly and works offline.
2. **The phone's own voice**, if no recordings are present. It works, but it sounds synthetic.
3. **Text and bells only**, if the user chooses it.

The words of every prompt are always on screen as well.

## Editing a meditation

Each meditation is an entry in the `MEDS` list in `www/index.html`. Each prompt is `[priority, text]`: priority 0 is the opening and 9 the closing; for middle prompts, 1 is always used and 3 only in long sittings. ` ~ ` marks a pause. After editing text, re-run `node tools/make-narration.mjs --yes` so the audio matches, then `npm run sync`.
