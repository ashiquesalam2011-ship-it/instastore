import Razorpay from 'razorpay';
import { NextRequest, NextResponse } from 'next/server';

const PLAN_AMOUNTS: Record<string, number> = {
  basic: 29900,   // ₹299 in paise
  growth: 79900,  // ₹799 in paise
  pro: 149900,    // ₹1,499 in paise
};

export async function POST(req: NextRequest) {
  try {
    const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
    const key_secret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!key_id || !key_secret) {
      return NextResponse.json({
        error: 'Razorpay configuration error',
        details: 'API keys are missing on the server.',
      }, { status: 500 });
    }

    const razorpay = new Razorpay({ key_id, key_secret });
    const { plan, userId } = await req.json();

    if (!plan || !PLAN_AMOUNTS[plan]) {
      return NextResponse.json({ error: 'Invalid plan selected' }, { status: 400 });
    }

    const planAmount = PLAN_AMOUNTS[plan];
    const planTitle = `${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`;

    // 14 Days Free Trial timestamp (Unix seconds)
    const trialStartAt = Math.floor((Date.now() + 14 * 24 * 60 * 60 * 1000) / 1000);

    try {
      // Step 1: Create or fetch recurring monthly plan in Razorpay
      const rzpPlan = await razorpay.plans.create({
        period: 'monthly',
        interval: 1,
        item: {
          name: `Instant Store ${planTitle}`,
          amount: planAmount,
          currency: 'INR',
          description: `${planTitle} monthly auto-billing after 14-day free trial`,
        },
        notes: {
          tier: plan,
        },
      });

      // Step 2: Create Subscription with 14-day delayed start_at (UPI AutoPay / e-Mandate)
      const subscription = await razorpay.subscriptions.create({
        plan_id: rzpPlan.id,
        total_count: 12,
        quantity: 1,
        customer_notify: 1,
        start_at: trialStartAt,
        notes: {
          userId: userId || 'anonymous',
          plan,
          trialDays: '14',
          authAmount: '₹2',
        },
      });

      return NextResponse.json({
        type: 'subscription',
        subscriptionId: subscription.id,
        trialStartAt,
        plan,
      });
    } catch (subError: any) {
      console.warn('Razorpay subscription creation fallback to ₹2 Auth Order:', subError?.message || subError);
      
      // Fallback: Create ₹2 Auth Order for instant trial verification (Refundable)
      const authOrder = await razorpay.orders.create({
        amount: 200, // ₹2 in paise
        currency: 'INR',
        receipt: `trial_auth_${plan}_${Date.now()}`,
        notes: {
          userId: userId || 'anonymous',
          plan,
          isTrialAuth: 'true',
          refundNotice: '₹2 verification charge for 14-day trial authorization',
        },
      });

      return NextResponse.json({
        type: 'auth_order',
        orderId: authOrder.id,
        amount: 200,
        currency: 'INR',
        plan,
        trialStartAt,
      });
    }
  } catch (error: any) {
    console.error('Subscription/Trial setup failed:', error);
    return NextResponse.json({
      error: 'Failed to initialize 14-day trial subscription',
      details: error.message || 'Unknown error',
    }, { status: 500 });
  }
}
