import { NextResponse } from "next/server";
import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export async function POST(req: Request) {
  try {
    const textData = await req.text();
    const params = new URLSearchParams(textData);

    const merchant_id = params.get("merchant_id");
    const order_id = params.get("order_id");
    const payment_id = params.get("payment_id");
    const payhere_amount = params.get("payhere_amount");
    const payhere_currency = params.get("payhere_currency");
    const status_code = params.get("status_code");
    const md5sig = params.get("md5sig");

    const merchant_secret = process.env.PAYHERE_SECRET || "dummy_secret_for_sandbox";
    
    // Hash preparation according to PayHere spec integration
    const hashedSecret = crypto
      .createHash("md5")
      .update(merchant_secret)
      .digest("hex")
      .toUpperCase();

    const hashString = `${merchant_id}${order_id}${payhere_amount}${payhere_currency}${status_code}${hashedSecret}`;
    
    const local_md5sig = crypto
      .createHash("md5")
      .update(hashString)
      .digest("hex")
      .toUpperCase();

    if (local_md5sig === md5sig) {
      await dbConnect();
      if (status_code === "2") {
        // Payment success
        console.log(`Payment success verified for order: ${order_id}`);
        await Order.findOneAndUpdate(
          { orderId: order_id },
          { status: "success", paymentId: payment_id },
        );
      } else if (status_code === "0") {
        console.log(`Payment pending for order: ${order_id}`);
        await Order.findOneAndUpdate(
          { orderId: order_id },
          { status: "pending" },
        );
      } else if (status_code === "-1") {
        console.log(`Payment cancelled for order: ${order_id}`);
        await Order.findOneAndUpdate(
          { orderId: order_id },
          { status: "cancelled" },
        );
      } else {
        console.log(`Payment failed (status ${status_code}) for order: ${order_id}`);
        await Order.findOneAndUpdate(
          { orderId: order_id },
          { status: "failed" },
        );
      }
    } else {
      console.warn("Invalid PayHere signature detected");
    }

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("PayHere Callback Error:", error);
    return new NextResponse(null, { status: 500 });
  }
}
