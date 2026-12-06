import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const frameSource = readFileSync(new URL("../components/site-frame.tsx", import.meta.url), "utf8");
const headerSource = readFileSync(new URL("../components/minimal-public-header.tsx", import.meta.url), "utf8");

test("minimal public chrome is isolated to the three approved empty pages", () => {
  assert.match(frameSource, /new Set\(\["\/", "\/brain-education", "\/rhythm-journey"\]\)/);
  assert.match(frameSource, /usesMinimalChrome \? <MinimalPublicHeader \/> : <SiteHeader \/>/);
  assert.match(frameSource, /usesMinimalChrome \? null : <SiteFooter \/>/);
});

test("minimal public header reuses localized footer wording, login, and language controls", () => {
  assert.match(headerSource, /\{copy\.footer\.line1\}/);
  assert.match(headerSource, /href="\/login"/);
  assert.match(headerSource, /\{copy\.header\.login\}/);
  assert.match(headerSource, /languageButtons\.map/);
  assert.match(headerSource, /setLanguage\(button\.key\)/);
  assert.doesNotMatch(headerSource, /SiteFooter|mobileOpen|mobileTabs|<nav/);
});
