// Configure an unmodified Capacitor 8 Swift Package Manager template, or rerun on the existing project.
import { readFileSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import plist from "plist";
const app = "ios/App/App", info = app+"/Info.plist", project = app+".xcodeproj/project.pbxproj";
const read = p => readFileSync(p, "utf8");
if (!existsSync(info) && process.argv.includes("--setup")) {
  execFileSync("node_modules/.bin/cap", ["add","ios"], {stdio:"inherit"});
}
assert(existsSync(info), "Create the native project with npm run ios:setup first");
const obj = plist.parse(read(info));
obj.ITSAppUsesNonExemptEncryption = false;
obj.UISupportedInterfaceOrientations = ["UIInterfaceOrientationPortrait"];
obj.CFBundleDisplayName = "Heartwood";
obj.UIBackgroundModes = [...new Set([...(obj.UIBackgroundModes||[]),"audio"])];
writeFileSync(info, plist.build(obj)+"\n");

let p = read(project).replace(/TARGETED_DEVICE_FAMILY = "1,2";/g, "TARGETED_DEVICE_FAMILY = 1;");
assert(p.includes("TARGETED_DEVICE_FAMILY = 1;"), "Check iPhone target settings");
const name = "PrivacyInfo.xcprivacy";
const file = "BFF013040C352139B15FB801", resource = "BFF013040C352139B15FB802";
const manifest = app+"/"+name;
if (!existsSync(manifest)) copyFileSync("assets/"+name, manifest);
const privacy = plist.parse(read(manifest));
assert(privacy.NSPrivacyAccessedAPITypes?.some(t =>
  t.NSPrivacyAccessedAPIType==="NSPrivacyAccessedAPICategoryUserDefaults" &&
  t.NSPrivacyAccessedAPITypeReasons.includes("CA92.1")), "Merge the Preferences reason into "+manifest);
if (!p.includes(name)) {
  // Insert references alongside the public folder in the App group and resource phase.
  const add = (anchor, line) => {
    assert(p.includes(anchor), "Unexpected project structure, add "+name+" to the App target in Xcode");
    p=p.replace(anchor, line+"\n"+anchor);
  };
  add("/* End PBXFileReference section */", '\t\t'+file+' /* '+name+' */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = '+name+'; sourceTree = "<group>"; };');
  add("/* End PBXBuildFile section */", '\t\t'+resource+' /* '+name+' in Resources */ = {isa = PBXBuildFile; fileRef = '+file+' /* '+name+' */; };');
  for (const [anchor,id,comment] of [["public",file,name],["public in Resources",resource,name+" in Resources"]]) {
    const line = p.split("\n").find(l=>l.trim().endsWith("/* "+anchor+" */,"));
    assert(line, "Cannot find "+anchor+" in project");
    add(line,"\t\t\t\t"+id+" /* "+comment+" */,");
  }
}
assert(p.includes(name+" in Resources */,"), "Add the privacy file to Copy Bundle Resources");
writeFileSync(project,p);
const swift=app+"/AppDelegate.swift";
let code=read(swift);
if (!code.includes("import AVFoundation")) code = code.replace("import UIKit","import UIKit\nimport AVFoundation");
if (!code.includes("AVAudioSession.sharedInstance().setCategory")) {
  code=code.replace(/(func application\(_ application: UIApplication, didFinishLaunchingWithOptions[^{]*\{)/,
    "$1\n        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)");
}
assert(code.includes("setCategory(.playback"),"Check audio session category in AppDelegate");
writeFileSync(swift,code);

// These sources already have the sizes required by the Capacitor asset catalog.
const base=app+"/Assets.xcassets/";
for (const [folder,src] of [["AppIcon.appiconset","icon-only"],["Splash.imageset","splash"]]) {
  const dir=base+folder+"/";
  const catalog = JSON.parse(read(dir+"Contents.json"));
  const sources = catalog.images.filter(i=>!i.appearances && i.filename);
  assert(sources.length>0, "Check Xcode assets in "+dir);
  for (const image of sources) copyFileSync("assets/"+src+".png",dir+image.filename);
  if (src==="splash") {
    catalog.images = sources.concat(sources.map(i=>{
      const filename = "dark-"+i.filename;
      copyFileSync("assets/splash-dark.png",dir+filename);
      return {...i, filename, appearances:[{appearance:"luminosity",value:"dark"}]};
    }));
    writeFileSync(dir+"Contents.json",JSON.stringify(catalog,null,2)+"\n");
  }
}
console.log("Configured portrait iPhone target, background audio, privacy manifest, icon and launch images.");
