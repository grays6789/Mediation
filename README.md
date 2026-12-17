# Heartwood Meditation

Guided Buddhist meditation for iPhone. 56 narrated practices in eight collections (Mindfulness, Calm and focus, Insight, The heart, The great reflections, The Buddha's path, Hard moments, Sleep), seven day-by-day courses with a spoken talk for every day, a meditation timer with bells and background sounds, a journal, and streaks. The iPhone build includes five synthetic voices, bells, sounds, illustrations and fonts for offline use. Listeners can preview a guide on a practice, search by guide name and bookmark practices on the device.

The app is a small web app in `www/` packaged as a native iOS app with [Capacitor](https://capacitorjs.com).

**To publish it, follow [docs/APP_STORE.md](docs/APP_STORE.md).**

## Layout

| Path | What it is |
|---|---|
| `www/index.html`, `styles.css`, `app.js` | Screens, styles and logic |
| `www/engine.js` | The session planner: turns a practice, a length and a guidance setting into a timeline of bells, narration and short guidance cues |
| `www/content.js` | Every practice, course, talk and cue. Generated from `content/` by `npm run content` |
| `www/audio/` | The recorded narration: one MP3 per practice, talk or cue set, and `index.js`, which says where each clip starts |
| `www/sounds/` | Bells and background sounds (rain, ocean, stream, night), synthesised by `tools/synth.py` |
| `www/fonts/` | Newsreader and Instrument Sans (SIL Open Font Licence) |
| `content/original.json` | The original Heartwood practices, paths and talks |
| `content/additions.js` | The Mindfulness collection, sleep practices, the seven-day mindfulness course and the guidance cues |
| `tools/build-content.mjs` | Builds `www/content.js` and the list of narration to record |
| `tools/record.py` | Records all narration with Kokoro, offline |
| `tools/test-app.mjs` | Clicks through every screen, practice, length, course day and talk in a simulated browser |
| `tools/configure-ios.mjs` | Applies Heartwood's iOS settings after `npx cap add ios` |
| `assets/` | Icon and splash sources |
| `docs/` | App Store guide, privacy policy, support page, screenshots |

## Everyday commands

```bash
npm ci
npm test                      # check every screen and practice
npm run serve                 # try the app in a browser at http://localhost:8080
npm run ios:setup             # create or refresh the iPhone project
npm run sync                  # after any change in www/: copy it into the iOS project
npm run open                  # open Xcode
```

## How the voices work

- **Five narrators**, one for each kind of practice: Willow (mindfulness and calm), Linden (insight), Rowan (the heart), Juniper (hard moments, the reflections and the Buddha's path) and Hazel (sleep). Each course's talks have a narrator too.
- They are recorded with [Kokoro](https://github.com/hexgrad/kokoro), an open-weight speech model under the Apache 2.0 licence, which allows commercial use. Only Kokoro's strongest voices are used. Sentences are read together so the intonation flows, then the pauses between them are widened, the pace is slowed a little, and a light EQ and a small, soft room are added so the voice sounds less dry. Recording is free and runs on your own computer; nothing is paid per use, and the app needs no internet.
- **Pacing and captions.** The audio index finds runs of silent MP3 frames, matches them to sentence boundaries and trims selected pauses at playback. Questions and practice instructions get more room than connected sentences. Explicit contemplation breaks stay intact. Uncertain matches keep the original take. Previews, captions and session duration use the same timing. Run `npm run index` after editing the recordings and `npm run check:audio` before shipping.
- **The voice speaks often.** Between the main passages of a practice, the planner adds short cues ("Feel this breath", "The shoulders", "Let it come, and let it go") so the longest silence is about 30 seconds to 2 minutes, depending on the practice. Users choose More, Balanced or Spacious guidance. Long sittings get a little more silence as they go, and sleep practices fall quiet towards the end so you can drift off.
- **It keeps playing with the phone locked.** At play time the app joins bells, narration and silence into one continuous MP3 and plays it with lock-screen controls. The MP3s are encoded so any frame can follow any other (24 kHz mono, 64 kbit/s, no bit reservoir), which is what makes the joining exact.
- The words are shown as captions while the voice speaks, and every script can be read in full.
- The About screen says the voices are synthetic. Keep that disclosure.

### Re-recording after editing text

```bash
npm run content                                         # rebuild www/content.js and build/manifest.json
python3 -m venv .venv && .venv/bin/pip install -r tools/voice-requirements.txt   # once
mkdir -p tools/voice-models && cd tools/voice-models    # once: the Kokoro model files
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd ../..
npm run voices                                          # one to two hours for everything on a laptop; unchanged sentences are cached
npm test
```

`ffmpeg` must be installed (`brew install ffmpeg`). Unusual words are respelled for the voice in the `SAY_AS` list in `tools/record.py`.

## Editing a practice

Practices live in `content/original.json` and `content/additions.js`. Each passage is `[priority, text]`: 0 is the opening and 9 the closing; for middle passages, 1 is always used, 2 from 10 minutes and 3 from 20 minutes. ` ~ ` marks a pause. Each practice's family (`FAMILY` in `tools/build-content.mjs`) picks the guidance cues and how often the voice speaks.
