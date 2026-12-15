// Applies Heartwood's iOS settings to the Xcode project that `npx cap add ios` creates.
// Run on a Mac, from the project folder: node tools/configure-ios.mjs
// Safe to run more than once.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const APP = "ios/App/App";
const plist = `${APP}/Info.plist`;
const pbx = "ios/App/App.xcodeproj/project.pbxproj";
const delegate = `${APP}/AppDelegate.swift`;

if (!existsSync(plist)) {
  console.error("No iOS project yet. Run `npx cap add ios` first (or `npm run ios:setup`).");
  process.exit(1);
}

const todo = [];
const plutil = (...args) => execFileSync("plutil", [...args, plist], { stdio: "inherit" });

// 1. Info.plist
// - No custom encryption, so App Store Connect skips the export-compliance question on every upload.
// - Portrait only: the layout is a single phone column.
// - The name shown under the icon.
plutil("-replace", "ITSAppUsesNonExemptEncryption", "-bool", "NO");
plutil("-replace", "UISupportedInterfaceOrientations", "-json", '["UIInterfaceOrientationPortrait"]');
plutil("-replace", "CFBundleDisplayName", "-string", "Heartwood");
// - Background audio: a sitting keeps playing, with lock-screen controls, when the phone locks.
plutil("-replace", "UIBackgroundModes", "-json", '["audio"]');
console.log("✓ Info.plist: encryption exemption, portrait only, display name, background audio");

// 2. iPhone only. Supporting iPad means iPad screenshots and an iPad review; the layout is a phone column.
if (existsSync(pbx)) {
  let p = readFileSync(pbx, "utf8");
  const before = p;
  p = p.replace(/TARGETED_DEVICE_FAMILY = "1,2";/g, "TARGETED_DEVICE_FAMILY = 1;");
  if (p !== before) writeFileSync(pbx, p);
  console.log("✓ Xcode project: iPhone only");
} else todo.push("In Xcode, under the App target's General tab, set Supported Destinations to iPhone only.");

// 3. Audio session: play the voice and bells even when the ring/silent switch is on silent.
if (existsSync(delegate)) {
  let s = readFileSync(delegate, "utf8");
  if (!s.includes("AVAudioSession")) {
    if (!s.includes("import AVFoundation")) s = s.replace("import UIKit", "import UIKit\nimport AVFoundation");
    const re = /(func application\(_ application: UIApplication, didFinishLaunchingWithOptions[^{]*\{)/;
    if (re.test(s)) {
      s = s.replace(re, "$1\n        // Meditation audio should play with the silent switch on.\n        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)");
      writeFileSync(delegate, s);
      console.log("✓ AppDelegate: audio plays with the silent switch on");
    } else todo.push("Add `try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)` at the start of didFinishLaunchingWithOptions in AppDelegate.swift (and `import AVFoundation`).");
  } else console.log("✓ AppDelegate: audio session already set");
} else todo.push("AppDelegate.swift not found: set the audio session category to .playback by hand.");

if (todo.length) { console.log("\nStill to do by hand:"); todo.forEach(t => console.log(" - " + t)); }
console.log("\nNext: npx @capacitor/assets generate --ios && npx cap sync ios && npx cap open ios");
