"use client"
import React, { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { CheckCircle, UploadCloud, ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function PaymentPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    const savedCart = localStorage.getItem('capistudy_cart');
    if (savedCart) {
      const cartItems = JSON.parse(savedCart);
      const total = cartItems.reduce((sum: number, item: any) => sum + item.price, 0);
      setTotalPrice(total);
    }
  }, []);

  const handleFileUpload = async (file: File) => {
    const user = auth.currentUser;
    if (!user) return alert("กรุณาเข้าสู่ระบบ");

    setLoading(true);

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = async () => {
      try {
        const base64Data = (reader.result as string).split(',')[1];

        const savedCart = localStorage.getItem('capistudy_cart');
        if (!savedCart) throw new Error("ไม่มีสินค้า");

        const cartItems = JSON.parse(savedCart);
        const productIds = cartItems.map((item: any) => item.id);

        const res = await fetch('/api/verify-slip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64Data,
            expectedAmount: totalPrice
          })
        });

        const result = await res.json();

        if (!result.success) {
          alert(result.message || "สลิปไม่ถูกต้อง");
          return;
        }

        await addDoc(collection(db, "orders"), {
          userId: user.uid,
          email: user.email,
          productIds,
          amount: result.amount,
          sender: result.sender,
          transactionId: result.transactionId,
          status: "Paid",
          createdAt: new Date()
        });

        await updateDoc(doc(db, "users", user.uid), {
          my_courses: arrayUnion(...productIds)
        });

        localStorage.removeItem('capistudy_cart');
        setSuccess(true);

      } catch (err) {
        console.error(err);
        alert("เกิดข้อผิดพลาด");
      } finally {
        setLoading(false);
      }
    };
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    handleFileUpload(file);
  };

  // ================= SUCCESS UI =================
  if (success) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 to-white text-center p-6">
      <CheckCircle size={90} className="text-green-500 mb-6 animate-bounce" />
      <h1 className="text-4xl font-black text-slate-800">ชำระเงินสำเร็จ</h1>
      <p className="text-slate-400 mt-2">ปลดล็อกคอร์สเรียบร้อยแล้ว 🎉</p>
      <Link href="/my-library" className="mt-8 bg-green-500 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-600 transition shadow-lg">
        ไปคลังของฉัน
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4">

      <div className="w-full max-w-md backdrop-blur-xl bg-white/80 border border-white/40 shadow-2xl rounded-[2.5rem] p-8">

        <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-blue-600 mb-6 text-sm font-bold">
          <ArrowLeft size={16}/> กลับ
        </Link>

        <div className="text-center mb-8">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="text-blue-600" size={30}/>
          </div>
          <h2 className="text-2xl font-black text-slate-800">ยืนยันการชำระเงิน</h2>
          <p className="text-slate-400 text-sm">อัปโหลดสลิปเพื่อปลดล็อกทันที</p>
        </div>

        {/* PRICE */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-center p-6 rounded-2xl mb-6 shadow-lg">
          <p className="text-xs opacity-80 uppercase">ยอดชำระ</p>
          <p className="text-4xl font-black">฿{totalPrice}</p>
        </div>

        {/* UPLOAD */}
        <label className="relative block border-2 border-dashed border-blue-200 rounded-2xl p-8 text-center cursor-pointer hover:bg-blue-50 transition group">
          
          <input 
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
            disabled={loading || totalPrice === 0}
          />

          {loading ? (
            <div className="flex flex-col items-center">
              <Loader2 className="animate-spin text-blue-600 mb-2" size={36}/>
              <p className="text-blue-600 font-bold">กำลังตรวจสอบ...</p>
            </div>
          ) : preview ? (
            <img src={preview} className="w-full h-48 object-cover rounded-xl"/>
          ) : (
            <>
              <UploadCloud size={48} className="mx-auto text-blue-400 group-hover:scale-110 transition"/>
              <p className="mt-3 font-bold text-slate-600">คลิกเพื่ออัปโหลดสลิป</p>
              <p className="text-xs text-slate-400">รองรับ JPG / PNG</p>
            </>
          )}
        </label>

        <p className="text-center text-xs text-slate-300 mt-6">
          * ระบบจะตรวจสอบอัตโนมัติ *
        </p>

      </div>
    </div>
  );
}