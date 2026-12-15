// Makes public/og-image.png and og-image-en.png (1200×630), the pictures shown when a lahjio.com
// link is shared, from brand/social/og-image.html. It takes a screenshot of
// that page with the Edge or Chrome already on this computer (headless), so
// nothing has to be installed. The page loads its fonts from Google Fonts,
// so it needs an internet connection.
//
//   node scripts/make-og-image.mjs
import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "brand", "social", "og-image.html");

const browsers = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const browser = browsers.find((file) => existsSync(file));
if (!browser) throw new Error("No Edge or Chrome found. Install one, or add its path to this script.");

// The Bangla picture, and the English one (the same page with ?lang=en)
for (const [lang, name] of [["bn", "og-image.png"], ["en", "og-image-en.png"]]) {
  const output = path.join(root, "public", name);
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1200,630",
      // Gives the Google fonts time to load before the screenshot
      "--virtual-time-budget=8000",
      `--screenshot=${output}`,
      `${pathToFileURL(source).href}?lang=${lang}`,
    ],
    { stdio: "ignore" }
  );
  console.log(`Saved public/${name} (${Math.round(statSync(output).size / 1024)} KB).`);
}
