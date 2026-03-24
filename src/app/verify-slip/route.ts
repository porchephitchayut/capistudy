import { NextResponse } from "next/server";

const SLIPOK_API_URL = "https://api.slipok.com/api/line/apikey";
const SLIPOK_API_KEY = process.env.SLIPOK_API_KEY!;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageBase64, expectedAmount } = body;

    if (!imageBase64) {
      return NextResponse.json({
        success: false,
        message: "ไม่มีรูปภาพ"
      });
    }

    // =========================
    // 🔥 CALL SLIPOK API
    // =========================
    const res = await fetch(SLIPOK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-authorization": SLIPOK_API_KEY
      },
      body: JSON.stringify({
        slip_image: imageBase64
      })
    });

    const data = await res.json();

    if (!data.success) {
      return NextResponse.json({
        success: false,
        message: "ตรวจสอบสลิปไม่สำเร็จ"
      });
    }

    // =========================
    // 📦 ดึงข้อมูลจาก SlipOK
    // =========================
    const amount = Number(data.data.amount);
    const sender = data.data.sender?.displayName || "Unknown";
    const receiver = data.data.receiver?.displayName || "";
    const transactionId = data.data.transRef;

    // =========================
    // 🔐 VALIDATION
    // =========================

    // 1. เช็คยอดเงิน
    if (amount !== Number(expectedAmount)) {
      return NextResponse.json({
        success: false,
        message: "ยอดเงินไม่ตรง"
      });
    }

    // 2. เช็คบัญชีปลายทาง (กันสลิปคนอื่น)
    const YOUR_NAME = "YOUR NAME"; // 🔥 ใส่ชื่อบัญชีคุณ
    if (!receiver.includes(YOUR_NAME)) {
      return NextResponse.json({
        success: false,
        message: "บัญชีปลายทางไม่ถูกต้อง"
      });
    }

    // =========================
    // ✅ SUCCESS
    // =========================
    return NextResponse.json({
      success: true,
      amount,
      sender,
      transactionId
    });

  } catch (err) {
    console.error(err);
    return NextResponse.json({
      success: false,
      message: "Server error"
    });
  }
}