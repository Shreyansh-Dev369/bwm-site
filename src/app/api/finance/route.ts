import { NextResponse } from "next/server";

const FASTAPI_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendor_id") || "VEND_METRO_2003";
    const res = await fetch(`${FASTAPI_BASE_URL}/finance/wallet/${vendorId}`, {
      cache: "no-store",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, vendorId, amount, paymentRef } = body;

    let endpoint = `${FASTAPI_BASE_URL}/finance/wallet/recharge`;
    const payload = { vendor_id: vendorId, amount, payment_reference: paymentRef };

    if (action === "GET_WALLET") {
      endpoint = `${FASTAPI_BASE_URL}/finance/wallet/${vendorId}`;
      const res = await fetch(endpoint, { cache: "no-store" });
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
