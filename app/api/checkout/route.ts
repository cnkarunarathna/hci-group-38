import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { order_id, amount, currency } = await req.json();

    const merchant_id = process.env.PAYHERE_MERCHANT_ID || "1234567"; // Sandbox Merchant ID
    const merchant_secret = process.env.PAYHERE_SECRET || "dummy_secret_for_sandbox"; 
    
    // PayHere Hash generation logic
    // hash = strtoupper(md5(merchant_id + order_id + amount + currency + strtoupper(md5(merchant_secret))))
    
    const hashedSecret = crypto
      .createHash("md5")
      .update(merchant_secret)
      .digest("hex")
      .toUpperCase();

    // Amount must be formatted to 2 decimal places per PayHere spec
    const formattedAmount = parseFloat(amount).toFixed(2);

    const hashString = merchant_id + order_id + formattedAmount + currency + hashedSecret;
    const hash = crypto
      .createHash("md5")
      .update(hashString)
      .digest("hex")
      .toUpperCase();

    return NextResponse.json({
      merchant_id,
      hash,
      formattedAmount,
    });
  } catch (error) {
    console.error("Hash generation error:", error);
    return NextResponse.json(
      { message: "Failed to generate security hash" },
      { status: 500 }
    );
  }
}
