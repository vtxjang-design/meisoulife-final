import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import ts from "typescript";

const tempDir = mkdtempSync(join(tmpdir(), "basic-practice-retirement-test-"));
const membershipAccessSource = readFileSync(new URL("./membership-access.ts", import.meta.url), "utf8")
  .replace('from "@/lib/basic-rhythm"', 'from "./basic-rhythm.mjs"')
  .replace('from "@/lib/membership"', 'from "./membership.mjs"');
const basicRhythmSource = readFileSync(new URL("./basic-rhythm.ts", import.meta.url), "utf8");

writeFileSync(
  join(tempDir, "basic-rhythm.mjs"),
  ts.transpileModule(basicRhythmSource, {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 }
  }).outputText
);
writeFileSync(
  join(tempDir, "membership.mjs"),
  'export function isActiveMembershipStatus(status) { return status === "active" || status === "trialing"; }\n'
);
writeFileSync(
  join(tempDir, "membership-access.mjs"),
  ts.transpileModule(membershipAccessSource, {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 }
  }).outputText
);

const { resolveMeditationRequiredPlan } = await import(pathToFileURL(join(tempDir, "membership-access.mjs")).href);

process.on("exit", () => rmSync(tempDir, { recursive: true, force: true }));

const retiredBasicRouteTypes = [
  "morning-affirmation",
  "morning-energy",
  "morning-vision",
  "daytime-focus",
  "daytime-rest",
  "daytime-recharge",
  "evening-release",
  "evening-gratitude",
  "evening-sleep"
] as const;

test("all nine former BASIC practice routes now require Growth access", () => {
  for (const routeType of retiredBasicRouteTypes) {
    assert.equal(
      resolveMeditationRequiredPlan({ routeType, meditationType: routeType, door: null, journeyMode: false }),
      "growth",
      routeType
    );
  }
});

test("Growth and Inner Circle route boundaries remain unchanged", () => {
  assert.equal(
    resolveMeditationRequiredPlan({ routeType: "growth-week-1", meditationType: "growth-week-1", door: null, journeyMode: false }),
    "growth"
  );
  assert.equal(
    resolveMeditationRequiredPlan({ routeType: "inner-module-1", meditationType: "inner-module-1", door: null, journeyMode: false }),
    "inner_circle"
  );
  assert.equal(
    resolveMeditationRequiredPlan({ routeType: "inner-today", meditationType: "inner-today", door: null, journeyMode: false }),
    "inner_circle"
  );
});

test("the free seven-day journey remains outside paid-plan gating", () => {
  assert.equal(
    resolveMeditationRequiredPlan({ routeType: "day", meditationType: "day", door: null, journeyMode: true }),
    null
  );
});
