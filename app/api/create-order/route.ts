import Razorpay from 'razorpay';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
    const key_secret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!key_id || !key_secret) {
      console.error('Razorpay API keys are missing in environment variables');
      return NextResponse.json({ 
        error: 'Razorpay configuration error', 
        details: 'API keys are missing on the server.' 
      }, { status: 500 });
    }

    const razorpay = new Razorpay({
      key_id,
      key_secret,
    });

    const { plan, amount: requestedAmount } = await req.json();

    if (!plan || !requestedAmount || isNaN(requestedAmount)) {
      console.error('Invalid request body:', { plan, requestedAmount });
      return NextResponse.json({ error: 'Invalid request: missing plan or amount' }, { status: 400 });
    }

    const amount = Math.round(requestedAmount * 100); // Razorpay expects paise

    if (amount < 100) {
      return NextResponse.json({ error: 'Amount must be at least ₹1' }, { status: 400 });
    }

    console.log(`Creating Razorpay order for plan: ${plan}, amount: ${amount} paise`);

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `receipt_${plan.substring(0, 10)}_${Date.now()}`,
      notes: {
        plan,
      },
    });

    console.log('Razorpay order created successfully:', order.id);
    return NextResponse.json({ orderId: order.id, amount, currency: 'INR' });
  } catch (error: any) {
    console.error('Razorpay order creation failed:', error);
    
    // Extract more details if available from Razorpay error
    const errorMessage = error.description || error.message || 'Unknown error';
    const errorDetails = error.error?.description || error.message || '';

    return NextResponse.json({ 
      error: 'Failed to create order', 
      details: `${errorMessage} ${errorDetails}`.trim()
    }, { status: 500 });
  }
}
