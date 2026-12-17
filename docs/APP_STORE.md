# Putting Heartwood on the App Store

Use this checklist before uploading a signed build. The bundled audio can be tested without installing any speech model.

## What you need

- **A Mac with Xcode 26 or later.** Apple only accepts builds made in Xcode. Capacitor 8 needs Xcode 26+ and Node 22+.
- **An Apple Developer Program membership**: $99 a year at developer.apple.com/programs. Enrolling as an individual is quickest; your name then appears as the seller.
- **An email address for support.** Replace `REPLACE_WITH_YOUR_EMAIL` in `docs/privacy.html` and `docs/support.html`.

## 1. Build the iPhone project

```bash
npm ci
npm test
npm run ios:setup               # checks audio, configures the native target and copies all assets
npm run open                    # opens Xcode
```

The setup command checks the audio and configures the portrait iPhone target, native audio session, launch artwork and app icon. It copies [the privacy manifest](../assets/PrivacyInfo.xcprivacy) into the App target and adds it to Copy Bundle Resources. The [Capacitor Preferences documentation](https://capacitorjs.com/docs/apis/preferences) explains the UserDefaults reason CA92.1. Check the archived build’s privacy report before submission.

Run `npm run sync` after changes to `www/`. Keep the app’s signing team and bundle identifier consistent with your Apple Developer account.

## 2. The narration is already in the app

All narration is recorded and bundled in `www/audio/` (about 95 MB), so there is nothing to record or pay for. The voices were made with Kokoro. Retain the model and voice licensing records and confirm distribution rights before submission. If you edit a practice's text later, re-record it for free on your own computer: see "Re-recording after editing text" in the README.

**Disclosure:** the voices are synthetic. The app says so under You → About Heartwood and You → Meet the voices, and the suggested description below says so too. Keep both.

## 3. Test on your own iPhone

In Xcode: choose the **App** target → **Signing & Capabilities** → select your Team. Plug in your iPhone, pick it as the run destination, and press Run.

Check these before submitting:

- [ ] In airplane mode, preview all five guides and begin a saved practice after relaunching the app.
- [ ] Scroll to the last item in Explore, Courses and You. Confirm the controls clear the home indicator.
- [ ] Test headphone removal, a call interruption, lock and unlock, and restoring playback.
- [ ] A full 10-minute sitting plays the opening bell, the guidance, the closing and the ending bell, and the voice never goes quiet for long.
- [ ] **Lock the phone during a sitting.** The voice and the background sound keep playing, and the lock screen shows the practice with pause and skip controls.
- [ ] Audio plays with the silent switch on.
- [ ] A course talk plays from Courses → a course → a day → Today's talk.
- [ ] Each of the five voices plays under You → Meet the voices.
- [ ] A journal note survives closing and reopening the app.
- [ ] Dark mode looks right (You → Appearance, or the phone's own setting).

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
> 56 calm, narrated meditations rooted in the Buddha's teaching: mindfulness, sleep, kindness and insight, with day-by-day courses, a timer and a private journal.

**Description** (4,000 max):
> Heartwood is a calm, serious meditation app rooted in the Buddhist traditions. Every practice is guided by a gentle voice and drawn from a named source, from the Buddha's discourses on breathing and loving-kindness to Tibetan contemplations and Zen's just sitting.
>
> 56 GUIDED PRACTICES
> Eight collections: Mindfulness, Calm and focus, Insight, The heart, The great reflections, The Buddha's path, Hard moments, and Sleep. Choose a length from 3 to 60 minutes, and choose how often the voice guides you: more, balanced, or spacious.
>
> SEVEN COURSES
> Day-by-day programmes, each day with a spoken talk and a guided sitting: Mindfulness in seven days, Learn to meditate, The Buddha's path, Ten days of insight (a retreat-style course with three sittings a day), The four thoughts, The boundless heart, and Steady in hard times.
>
> FOR THE MOMENT YOU'RE IN
> Feel calmer now, take a short reset, start the day, stop a looping thought, meet a hard feeling, cool anger, face a fear, fall asleep: each goes straight to a fitting practice.
>
> SLEEP AND SOUNDS
> Wind-down practices that fall quiet as you drift off, with rain, ocean, stream or night sounds.
>
> A MEDITATION TIMER
> A bell to begin and end, optional interval bells, and background sounds.
>
> YOUR PRACTICE, PRIVATE
> Streaks, a fifteen-week calendar and a journal for what you noticed. Everything stays on your phone. No account, no ads, no tracking. Works fully offline, and keeps playing with the screen locked.
>
> Narration uses synthetic voices. The full text of every practice can be read in the app.

**Keywords** (100 max, no spaces after commas):
`mindfulness,buddhist,vipassana,metta,dharma,zen,breathing,sleep,calm,insight,timer,kindness`

**Support URL:** `https://grays6789.github.io/Mediation/support.html`
**Privacy Policy URL:** `https://grays6789.github.io/Mediation/privacy.html`

To make those two URLs work: on GitHub, open the repo's **Settings → Pages** and set **Source** to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` then publishes when its configured deployment branch changes: the app at `https://grays6789.github.io/Mediation/`, with the privacy and support pages next to it. Verify that both pages are publicly reachable and show the correct support details before submission.

**Screenshots:** the five in `docs/screenshots/` show the earlier design, so take new ones on your iPhone from the new build (Today, a practice page, the player, Courses, and Sleep make a good set). Apple requires the **6.9" Display** size, 1320 × 2868; screenshots from an iPhone 16 Pro Max or 17 Pro Max are that size, or use the Simulator for that model (File → Save Screen).

**App icon:** taken from the build automatically.

**Copyright:** `2026 <your name>`

**Age rating questionnaire:** answer honestly. Most answers are "None". One meditation ("This Body Too") describes a body decomposing, in the traditional charnel-ground practice, so answer **Horror/Fear Themes: Infrequent/Mild**. That gives a low age rating and avoids a rejection for an inaccurate rating.

**App Privacy:** choose **Data Not Collected**. This is accurate: the app makes no network requests and stores everything on the device.

**Pricing:** see the note below.

**Review notes** (App Review Information → Notes):
> Heartwood works offline with no account. To try it quickly: tap the play button on Today, or Explore → Arriving → 10 min → Begin. All audio is pre-recorded and bundled in the app, and keeps playing when the phone is locked (background audio). The narration voices are synthetic, disclosed under You → About Heartwood.

Then **Add for Review** → **Submit**. Reviews usually take a day or two.

## Review risks, and how this build addresses them

- **4.2 Minimum functionality** (apps that are "just a website"). Heartwood is a web page in a native shell, which Apple scrutinises. What helps: all content and about 95 MB of narration are bundled, it works fully offline, it uses native storage, it has no browser navigation and no external links, and it plays audio in the background with lock-screen controls and with the silent switch on. Rejections for this happen, but they're less common for apps with substantial bundled content than for wrappers around a live website. If you're rejected under 4.2, the usual fixes are native features: daily reminder notifications (`@capacitor/local-notifications`) and Apple Health "Mindful Minutes" logging (a HealthKit plugin) are the natural ones for a meditation app.
- **Health claims (1.4.1).** The description doesn't claim to treat anxiety, insomnia or any condition. Keep it that way. The "Sick body, well mind" meditation already says it doesn't replace a doctor.
- **Accurate metadata (2.3).** Take the screenshots from the real app, and keep the synthetic-voice disclosure.
- **Background audio (2.5.4).** Apple allows background audio for apps whose main purpose is audio, which a narrated meditation app is. The app only plays in the background while a session is playing.

## Being realistic about the business

- Meditation is one of the most crowded categories on the store. Calm and Headspace spend heavily on marketing, and Insight Timer gives away a huge free library. A new app with no marketing will get very little organic traffic.
- Heartwood's real edge is specific: traditional, text-sourced Buddhist practice, private, offline, no subscription. That suits a **one-time price** ($3.99–$6.99) or **free** to build an audience. Subscriptions would need ongoing new content to justify them, and that isn't in place.
- There's no in-app purchase code in this build. Making it free, or setting a price in App Store Connect, needs no code change.
- Downloads will come from where practitioners already are: dharma communities, meditation subreddits, sanghas and retreat centres. The App Store alone won't bring them.
