import { NextResponse } from "next/server";

const FASTAPI_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    let endpoint = "";
    if (action === "REQUEST_OTP") {
      endpoint = `${FASTAPI_BASE_URL}/auth/otp/request`;
    } else if (action === "VERIFY_OTP") {
      endpoint = `${FASTAPI_BASE_URL}/auth/otp/verify`;
    } else {
      return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
