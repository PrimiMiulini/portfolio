// Mencetak cv/cv.html menjadi public/cv/CV-Muhammad-Prama-Maulana.pdf memakai Chrome headless.
// Pakai: npm run cv   (atur CHROME_PATH bila Chrome ada di lokasi lain)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "cv", "cv.html");
const out = path.join(root, "public", "cv", "CV-Muhammad-Prama-Maulana.pdf");

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) {
  console.error("Chrome/Edge tidak ditemukan. Set CHROME_PATH ke lokasi chrome.exe.");
  process.exit(1);
}

mkdirSync(path.dirname(out), { recursive: true });
execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  `--print-to-pdf=${out}`,
  pathToFileURL(src).href,
], { stdio: "inherit" });
console.log(`CV ditulis ke ${path.relative(root, out)}`);
