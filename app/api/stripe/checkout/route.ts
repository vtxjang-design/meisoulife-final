import { NextResponse } from "next/server";
import { z } from "zod";
import { isNewCheckoutPlanAvailable } from "@/lib/checkout-availability";
import { getPlanConfig, getPlanPriceId, getStripeClient, normalizeCheckoutPlan } from "@/lib/stripe";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const checkoutSchema = z.object({
  plan: z.enum(["basic", "leader", "premium", "growth", "inner_circle", "inner-circle"]),
  next: z.string().trim().startsWith("/").max(2048).optional(),
  language: z.enum(["jp", "kr", "en"]).optional()
});

const FRIENDLY_CHECKOUT_ERROR = "決済設定を確認中です。しばらくして再度お試しください。";
const BASIC_ENROLLMENT_CLOSED_ERROR = "BASICの新規受付は終了しました。";

const STRIPE_LOCALE_BY_SITE_LANGUAGE = {
  jp: "ja",
  kr: "ko",
  en: "en"
} as const;

function resolveCheckoutLanguage(request: Request, siteLanguage?: keyof typeof STRIPE_LOCALE_BY_SITE_LANGUAGE) {
  if (siteLanguage) {
    return STRIPE_LOCALE_BY_SITE_LANGUAGE[siteLanguage];
  }

  const acceptLanguage = request.headers.get("accept-language")?.toLowerCase() || "";
  if (acceptLanguage.startsWith("ko")) return "ko";
  if (acceptLanguage.startsWith("en")) return "en";
  return "ja";
}

export async function POST(request: Request) {
  try {
    const payload = checkoutSchema.parse(await request.json());
    const checkoutPlan = normalizeCheckoutPlan(payload.plan);

    if (!isNewCheckoutPlanAvailable(checkoutPlan)) {
      return NextResponse.json(
        {
          error: BASIC_ENROLLMENT_CLOSED_ERROR,
          code: "BASIC_ENROLLMENT_CLOSED"
        },
        {
          status: 410
        }
      );
    }

    const stripe = getStripeClient();
    const config = getPlanConfig(checkoutPlan);
    const supabase = await getSupabaseServerClient();

    if (!stripe) {
      console.error("[stripe-checkout] missing STRIPE_SECRET_KEY or invalid Stripe secret format");
      return NextResponse.json(
        {
          error: FRIENDLY_CHECKOUT_ERROR
        },
        {
          status: 503
        }
      );
    }

    const priceConfig = getPlanPriceId(checkoutPlan);

    if (!priceConfig) {
      console.error("[stripe-checkout] missing price id", { plan: checkoutPlan });
      return NextResponse.json(
        {
          error: "このプランは現在準備中です"
        },
        {
          status: 503
        }
      );
    }

    let userId = "";
    let userEmail = "";

    if (supabase) {
      try {
        const {
          data: { user }
        } = await supabase.auth.getUser();

        if (user) {
          userId = user.id;
          userEmail = user.email || "";
        }
      } catch {
        console.warn("[stripe-checkout] unable to load Supabase session", {
          category: "session_lookup"
        });
      }
    }

    console.log("[stripe-checkout] authenticated user", {
      authenticated: Boolean(userId),
      emailPresent: Boolean(userEmail),
      plan: checkoutPlan
    });

    const siteUrl = new URL(request.url).origin;
    const membershipPlan = config.membershipPlan;
    const language = resolveCheckoutLanguage(request, payload.language);
    const nextDestination = payload.next || "";
    const metadata = {
      user_id: userId,
      userId: userId,
      email: userEmail,
      plan: membershipPlan,
      tier: membershipPlan,
      next: nextDestination,
      language,
      source: "meisoulife",
      flow: "membership"
    };
    const successUrl = new URL("/success", siteUrl);
    if (nextDestination) {
      successUrl.searchParams.set("next", nextDestination);
    }

    // Stripe replaces this literal placeholder after checkout. URLSearchParams would
    // percent-encode the braces and prevent the replacement.
    const successUrlWithSessionId = `${successUrl.toString()}${successUrl.search ? "&" : "?"}session_id={CHECKOUT_SESSION_ID}`;

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      locale: language,
      payment_method_types: ["card"],
      customer_email: userEmail || undefined,
      line_items: [
        {
          price: priceConfig.priceId,
          quantity: 1
        }
      ],
      success_url: successUrlWithSessionId,
      cancel_url: `${siteUrl}/pricing`,
      metadata,
      subscription_data: {
        metadata: {
          user_id: userId,
          email: userEmail,
          plan: membershipPlan,
          tier: membershipPlan
        }
      }
    });

    console.log("[stripe-checkout] Stripe checkout session created", {
      authenticated: Boolean(userId),
      plan: membershipPlan,
      language,
      hasUrl: Boolean(session.url)
    });

    if (!session.url) {
      return NextResponse.json(
        {
          error: "Stripe checkout session was created without a redirect URL."
        },
        {
          status: 500
        }
      );
    }

    return NextResponse.json({
      ok: true,
      url: session.url,
      checkoutUrl: session.url
    });
  } catch (error) {
    console.error("[stripe-checkout] failed", {
      category: error instanceof z.ZodError ? "validation" : "checkout"
    });
    return NextResponse.json(
      {
        error: FRIENDLY_CHECKOUT_ERROR
      },
      {
        status: 400
      }
    );
  }
}
