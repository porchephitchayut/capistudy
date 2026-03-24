"use client"
import React, { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { BookOpen, Download, ExternalLink, ArrowLeft, Loader2, BookCopy, X } from 'lucide-react';
import Link from 'next/link';

export default function MyLibrary() {
  const [myProducts, setMyProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingProduct, setViewingProduct] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        const ownedIds = userDoc.exists() ? userDoc.data().my_courses || [] : [];
        const querySnapshot = await getDocs(collection(db, "products"));
        const allProducts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMyProducts(allProducts.filter(p => ownedIds.includes(p.id)));
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b h-20 flex items-center px-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto w-full flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-600"><ArrowLeft size={24}/></Link>
          <h1 className="text-xl font-black italic uppercase text-slate-800">My Library</h1>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {myProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
            <BookCopy size={64} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold italic mb-6">คุณยังไม่มีสรุปในคลังครับ</p>
            <Link href="/shop" className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase">ไปที่ร้านค้า</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {myProducts.map(product => (
              <div key={product.id} className="bg-white rounded-[2.5rem] p-6 border group hover:shadow-2xl transition-all duration-500">
                <img src={product.imageUrl} className="h-40 w-full object-cover rounded-[1.8rem] mb-4" alt="" />
                <h3 className="font-bold text-sm text-slate-800 h-10 line-clamp-2 mb-6">{product.title}</h3>
                <button onClick={() => setViewingProduct(product)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-blue-600 transition-all">
                  <BookOpen size={18} /> จัดการไฟล์
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {viewingProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-md rounded-[3rem] p-8 animate-in zoom-in duration-300 relative">
            <button onClick={() => setViewingProduct(null)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-600"><X size={24}/></button>
            <h3 className="text-2xl font-black text-slate-800 mb-6">{viewingProduct.title}</h3>
            <div className="space-y-3">
              <button onClick={() => window.open(viewingProduct.fileUrl || "#", "_blank")} className="w-full bg-slate-100 py-5 rounded-3xl font-black text-sm flex items-center justify-center gap-3 hover:bg-slate-200 transition-all">
                <ExternalLink size={20}/> เปิดดูออนไลน์
              </button>
              <a href={viewingProduct.fileUrl} download className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-sm flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 text-center">
                <Download size={20}/> ดาวน์โหลด PDF
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}