import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { isNewCheckoutPlanAvailable } from "./checkout-availability.ts";
import { isPublicNavigationItemVisible } from "./site-navigation.ts";

const checkoutRouteSource = readFileSync(new URL("../app/api/stripe/checkout/route.ts", import.meta.url), "utf8");
const pricingPageSource = readFileSync(new URL("../app/pricing/page.tsx", import.meta.url), "utf8");
const communityPageSource = readFileSync(new URL("../app/community/page.tsx", import.meta.url), "utf8");
const basicProgramSource = readFileSync(new URL("../app/program/basic/page.tsx", import.meta.url), "utf8");
const customerPortalSource = readFileSync(new URL("../app/api/stripe/customer-portal/route.ts", import.meta.url), "utf8");

test("new BASIC checkout is closed while other paid plans remain available", () => {
  assert.equal(isNewCheckoutPlanAvailable("basic"), false);
  assert.equal(isNewCheckoutPlanAvailable("growth"), true);
  assert.equal(isNewCheckoutPlanAvailable("inner-circle"), true);
  assert.match(checkoutRouteSource, /code: "BASIC_ENROLLMENT_CLOSED"/);
  assert.match(checkoutRouteSource, /status: 410/);
});

test("the BASIC pricing card is filtered without removing the other pricing page content", () => {
  assert.match(pricingPageSource, /pricing\.plans\.filter/);
  assert.match(pricingPageSource, /isNewCheckoutPlanAvailable/);
  assert.match(pricingPageSource, /plan="growth"/);
  assert.match(pricingPageSource, /plan="inner-circle"/);
  assert.doesNotMatch(communityPageSource, /href="\/pricing#basic"/);
});

test("membership, community, and leader links are hidden from shared navigation only", () => {
  assert.equal(isPublicNavigationItemVisible("/pricing"), false);
  assert.equal(isPublicNavigationItemVisible("/community"), false);
  assert.equal(isPublicNavigationItemVisible("/leaders"), false);
  assert.equal(isPublicNavigationItemVisible("/"), true);
  assert.equal(isPublicNavigationItemVisible("/rhythm-journey"), true);
  assert.equal(isPublicNavigationItemVisible("/retreats"), true);
});

test("existing BASIC course and subscription-management paths remain intact", () => {
  assert.match(basicProgramSource, /<MembershipGuard requiredPlan="basic" showLogout=\{false\}>/);
  assert.match(customerPortalSource, /billingPortal\.sessions\.create/);
  assert.match(customerPortalSource, /preferredPlan: "basic"/);
});
