import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { imageBase64, expectedAmount } = await req.json();

    // --- ข้อมูลจากหน้า Dashboard ของ SlipOK ---
    const SLIPOK_API_KEY = "SLIPOK53CUT8V";
    const BRANCH_ID = "63153"; 

    const response = await fetch(`https://api.slipok.com/api/line/apikey/${BRANCH_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-lib-apikey': SLIPOK_API_KEY
      },
      body: JSON.stringify({
        data: imageBase64, // รูปสลิปแบบ Base64
        log: true
      })
    });

    const result = await response.json();

    if (result.success) {
      const slip = result.data;
      const slipAmount = parseFloat(slip.amount);
      const targetAmount = parseFloat(expectedAmount);

      // ตรวจสอบยอดเงิน (ยอมให้โอนเกินได้ แต่ห้ามโอนขาด)
      if (slipAmount >= targetAmount) {
        return NextResponse.json({ 
          success: true, 
          sender: slip.sender.displayName,
          amount: slip.amount
        });
      } else {
        return NextResponse.json({ 
          success: false, 
          message: `ยอดเงินไม่ครบ! ในสลิปมี ${slipAmount} แต่ยอดที่ต้องจ่ายคือ ${targetAmount}` 
        });
      }
    }

    return NextResponse.json({ 
      success: false, 
      message: "สลิปไม่ถูกต้อง หรืออาจจะเคยใช้ไปแล้ว" 
    });

  } catch (error) {
    return NextResponse.json({ success: false, error: "Server Error" }, { status: 500 });
  }
}