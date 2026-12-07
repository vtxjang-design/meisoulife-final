export type NewCheckoutPlan = "basic" | "growth" | "inner-circle";

export function isNewCheckoutPlanAvailable(plan: NewCheckoutPlan) {
  return plan !== "basic";
}
