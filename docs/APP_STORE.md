# Putting Heartwood on the App Store

Everything that can be prepared without your Apple account and a Mac is in this repo. This guide covers the rest, in order.

## What you need

- **A Mac with Xcode 26 or later.** Apple only accepts builds made in Xcode. Capacitor 8 needs Xcode 26+ and Node 22+.
- **An Apple Developer Program membership**: $99 a year at developer.apple.com/programs. Enrolling as an individual is quickest; your name then appears as the seller.
- **An OpenAI API key, used once, before January 6, 2027**, to record the narration (see step 2). OpenAI shuts down the speech model on that date. The recordings you make are kept and shipped in the app, so the app itself doesn't depend on OpenAI.
- **An email address for support.** Replace `REPLACE_WITH_YOUR_EMAIL` in `docs/privacy.html` and `docs/support.html`.

## 1. Build the iPhone project

```bash
brew install node ffmpeg        # if you don't have them
npm install
npm run ios:setup               # creates ios/, applies Heartwood's iOS settings, makes the icons and splash screens
npm run open                    # opens Xcode
```

`ios:setup` runs `tools/configure-ios.mjs`, which sets: portrait only, iPhone only, the app name under the icon, the encryption exemption (so you aren't asked about export compliance on every upload), and an audio setting so the voice and bells play with the silent switch on. It prints anything it couldn't do automatically.

Commit the new `ios/` folder afterwards.

## 2. Record the narration

Without recordings, the app falls back to the phone's built-in voice, which is the robotic voice you didn't want. The calm voice in the Claude version of Heartwood only exists inside Claude, so the app needs its own recordings.

```bash
export OPENAI_API_KEY=sk-...
npm run narration:samples       # writes narration-samples/<voice>.mp3: listen and pick one
node tools/make-narration.mjs --voice=marin --dry    # shows how much text will be recorded
node tools/make-narration.mjs --voice=marin --yes    # records all of it into www/audio/
npx cap sync ios
```

- It's about 107,000 characters, 534 clips in 86 files. Check OpenAI's current speech pricing for the cost; it's a one-off cost.
- If it stops partway, run the same command again. Finished parts are cached in `.narration-cache/` and aren't paid for twice.
- The result is roughly 70–90 MB of MP3, which is fine for an app.
- Commit `www/audio/`.
- If you later edit a meditation's text, re-run the command. It reads the text straight from `www/index.html`, so the audio always matches the words on screen.
- **Disclosure:** OpenAI's usage policies require telling listeners the voice is AI-generated. The app says so in Journal → Voice and bell, and the suggested description below says so too. Keep both.

## 3. Test on your own iPhone

In Xcode: choose the **App** target → **Signing & Capabilities** → select your Team. Plug in your iPhone, pick it as the run destination, and press Run.

Check these before submitting:

- [ ] A full 10-minute sitting plays the opening, the guidance and the closing, with bells.
- [ ] **The screen stays on through the whole sitting.** The app uses the standard web wake lock, which current iOS supports, but confirm it on your phone. If the screen dims and locks, add the `@capacitor-community/keep-awake` plugin and call it where the code calls `wake(true)` / `wake(false)`.
- [ ] Audio plays with the silent switch on.
- [ ] A path teaching plays with "Listen".
- [ ] A journal note survives closing and reopening the app.
- [ ] Dark mode looks right (Settings → Display).

## 4. Create the app in App Store Connect

At appstoreconnect.apple.com → Apps → **+** → New App:

| Field | Value |
|---|---|
| Platform | iOS |
| Name | **Heartwood: Buddhist Meditation** (30 characters max, must be unique on the store; if it's taken, try "Heartwood Meditation" or "Heartwood – Sit & Reflect") |
| Primary language | English (U.S.) |
| Bundle ID | `com.grays6789.heartwood`. Register it first under Certificates, Identifiers & Profiles. If you change it, change `appId` in `capacitor.config.json` and the bundle ID in Xcode to match. |
| SKU | `heartwood-ios-1` |

## 5. Upload a build

In Xcode: set the run destination to **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App → App Store Connect → Upload**. After processing (10–30 minutes), install it on your phone through **TestFlight** and run the checks from step 3 again.

Before each new upload, raise the build number (App target → General → Build).

## 6. Fill in the listing

**Subtitle** (30 max): `Meditations from the Buddha`

**Category:** Health & Fitness. Secondary: Lifestyle.

**Promotional text** (170 max):
> 44 guided sittings drawn from the Pali suttas, Tibetan lamrim and Zen, with short teachings, multi-day paths, a silent timer and a private journal.

**Description** (4,000 max):
> Heartwood is a quiet, serious meditation app rooted in the Buddhist traditions. Every guided sitting is drawn from a named source, from the Buddha's own discourses on breathing and loving-kindness to the Tibetan contemplations of precious human life and death, and Dōgen's instructions for just sitting.
>
> GUIDED SITTINGS
> 44 meditations in six groups: Calm, Insight, The Buddha's path, The great reflections, The heart, and Daily life and hard moments. Sit any of them for 10 to 60 minutes; the guidance spaces itself to fit, with silence in between.
>
> PATHS
> Multi-day programmes with a short teaching before each sitting: Learn to meditate (7 days), The Buddha's path (8 days), Ten days of insight (a retreat-style course with three sittings a day), The four thoughts, The boundless heart, and Steady in hard times.
>
> FOR THE MOMENT YOU'RE IN
> Start the day, calm down, stop a looping thought, cool anger, face a fear, be with pain, fall asleep: each goes straight to a fitting practice.
>
> A SILENT TIMER
> A bell to begin, three to end, and optional interval bells.
>
> A PRIVATE JOURNAL
> Your sittings, your streak, and a line about what you noticed. Everything stays on your phone. No account, no ads, no tracking. Works fully offline.
>
> Narration uses an AI-generated voice. The full text of every meditation is always on screen.

**Keywords** (100 max, no spaces after commas):
`vipassana,mindfulness,metta,dharma,zen,theravada,tibetan,breathing,sleep,insight,retreat,timer`

**Support URL:** `https://grays6789.github.io/Mediation/support.html`
**Privacy Policy URL:** `https://grays6789.github.io/Mediation/privacy.html`

To make those two URLs work: on GitHub, open the repo's **Settings → Pages** and set **Source** to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` then publishes on every push: the app at `https://grays6789.github.io/Mediation/`, with the privacy and support pages next to it. The repo is public, which Pages needs on a free account.

**Screenshots:** upload the five in `docs/screenshots/` to the **6.9" Display** slot. They're 1320 × 2868, the size Apple requires, and Apple scales them for smaller iPhones. Re-take them on your phone later if you want the real status bar.

**App icon:** taken from the build automatically.

**Copyright:** `2026 <your name>`

**Age rating questionnaire:** answer honestly. Most answers are "None". One meditation ("This Body Too") describes a body decomposing, in the traditional charnel-ground practice, so answer **Horror/Fear Themes: Infrequent/Mild**. That gives a low age rating and avoids a rejection for an inaccurate rating.

**App Privacy:** choose **Data Not Collected**. This is accurate: the app makes no network requests and stores everything on the device.

**Pricing:** see the note below.

**Review notes** (App Review Information → Notes):
> Heartwood works offline with no account. To try it quickly: Library → Mindfulness of Breathing → choose 10 min → Begin. Audio is pre-recorded narration bundled in the app; the narration voice is AI-generated and disclosed in Journal → Voice and bell.

Then **Add for Review** → **Submit**. Reviews usually take a day or two.

## Review risks, and how this build addresses them

- **4.2 Minimum functionality** (apps that are "just a website"). Heartwood is a web page in a native shell, which Apple scrutinises. What helps: all content and audio are bundled, it works fully offline, it uses native storage, it has no browser navigation and no external links, and it plays audio with the silent switch on. Rejections for this happen, but they're less common for apps with substantial bundled content than for wrappers around a live website. If you're rejected under 4.2, the usual fixes are native features: daily reminder notifications (`@capacitor/local-notifications`) and Apple Health "Mindful Minutes" logging (a HealthKit plugin) are the natural ones for a meditation app.
- **Health claims (1.4.1).** The description doesn't claim to treat anxiety, insomnia or any condition. Keep it that way. The "Sick body, well mind" meditation already says it doesn't replace a doctor.
- **Accurate metadata (2.3).** The screenshots come from the real app, and the AI voice is disclosed.

## Known limitation: locked phone

Like any app built on a web view, Heartwood can't play its voice or bells while the phone is locked. It keeps the screen on during a sitting instead, and the timer keeps counting if the phone locks. Fixing this fully means moving playback to native audio (a native audio plugin that plays the pre-built sitting). That's a sensible version 1.1 project if users ask for it, and the app already has the code to assemble a whole sitting as one audio file.

## Being realistic about the business

- Meditation is one of the most crowded categories on the store. Calm and Headspace spend heavily on marketing, and Insight Timer gives away a huge free library. A new app with no marketing will get very little organic traffic.
- Heartwood's real edge is specific: traditional, text-sourced Buddhist practice, private, offline, no subscription. That suits a **one-time price** ($3.99–$6.99) or **free** to build an audience. Subscriptions would need ongoing new content to justify them, and that isn't in place.
- There's no in-app purchase code in this build. Making it free, or setting a price in App Store Connect, needs no code change.
- Downloads will come from where practitioners already are: dharma communities, meditation subreddits, sanghas and retreat centres. The App Store alone won't bring them.
