import Razorpay from 'razorpay';
import { NextRequest, NextResponse } from 'next/server';

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

const planPrices: Record<string, number> = {
  basic: 499,
  growth: 1499,
  pro: 3499,
};

export async function POST(req: NextRequest) {
  try {
    const { plan, amount: requestedAmount } = await req.json();

    if (!plan || !requestedAmount) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const amount = requestedAmount * 100; // Razorpay expects paise

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `receipt_${plan}_${Date.now()}`,
      notes: {
        plan,
      },
    });

    return NextResponse.json({ orderId: order.id, amount, currency: 'INR' });
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
