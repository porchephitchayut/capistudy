"use client"
import React, { useEffect, useState } from 'react';
import { Search, ShoppingCart, X, Trash2, ShoppingBag, ChevronRight, CheckCircle2, LogIn, LogOut, Loader2, BookCopy, CreditCard, Ticket } from 'lucide-react';
import { db, auth } from '@/lib/firebase';
import { collection, getDocs, doc, setDoc, onSnapshot, arrayUnion, updateDoc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { v4 as uuidv4 } from 'uuid'; 
import Link from 'next/link';

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('ทั้งหมด');
  const [cart, setCart] = useState<any[]>([]);
  const [myCourses, setMyCourses] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // ระบบคูปอง
  const [coupon, setCoupon] = useState('');
  const [isFree, setIsFree] = useState(false);

  const MY_PROMPTPAY_ID = "0926424987"; 
  const categories = ["ทั้งหมด", "วิทยาศาสตร์", "คณิตศาสตร์", "ภาษาอังกฤษ", "ภาษาไทย", "สังคม"];

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        if (userDoc.exists()) setMyCourses(userDoc.data().my_courses || []);

        let localDeviceId = localStorage.getItem('capistudy_device_id');
        if (!localDeviceId) {
          localDeviceId = uuidv4();
          localStorage.setItem('capistudy_device_id', localDeviceId);
        }

        await setDoc(doc(db, "users", currentUser.uid), {
          lastDeviceId: localDeviceId,
          lastLogin: new Date(),
          email: currentUser.email
        }, { merge: true });

        const unsubscribeDoc = onSnapshot(doc(db, "users", currentUser.uid), (docSnap) => {
          const remoteData = docSnap.data();
          if (remoteData && remoteData.lastDeviceId !== localDeviceId) {
            alert("มีการเข้าสู่ระบบจากเครื่องอื่น เครื่องนี้จะถูกออกจากระบบครับ");
            signOut(auth);
          }
          if (remoteData) setMyCourses(remoteData.my_courses || []);
        });
        return () => unsubscribeDoc();
      }
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      const querySnapshot = await getDocs(collection(db, "products"));
      setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchProducts();
    const savedCart = localStorage.getItem('capistudy_cart');
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    localStorage.setItem('capistudy_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: any) => {
    if (!user) return alert("กรุณาเข้าสู่ระบบก่อนครับ");
    if (myCourses.includes(product.id)) return alert("คุณมีสรุปนี้อยู่แล้ว");
    if (cart.find(item => item.id === product.id)) return alert("อยู่ในตะกร้าแล้ว");
    setCart([...cart, product]);
    setIsCartOpen(true);
  };

  // ฟังก์ชันรับของเข้าคลังทันที (สำหรับคูปองฟรี)
  const handleFreeCheckout = async () => {
    if (!user) return;
    try {
      const courseIds = cart.map(item => item.id);
      await updateDoc(doc(db, "users", user.uid), {
        my_courses: arrayUnion(...courseIds)
      });
      setCart([]);
      setCoupon('');
      setIsFree(false);
      setIsCartOpen(false);
      alert("🎉 ใช้คูปองสำเร็จ! เพิ่มเข้าคลัง My Library เรียบร้อย");
    } catch (error) { console.error(error); }
  };

  const currentTotalPrice = isFree ? 0 : cart.reduce((sum, item) => sum + Number(item.price), 0);
  const filteredProducts = products.filter(p => (activeCategory === 'ทั้งหมด' || p.category === activeCategory) && p.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* --- Navbar (Hotbar) --- */}
      <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-40 h-20 flex items-center px-4 shadow-sm">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <Link href="/"><h1 className="text-2xl font-black text-blue-600 italic tracking-tighter">CAPISTUDY</h1></Link>
          
          <div className="flex items-center gap-2 sm:gap-4">
            {user && (
              <Link href="/my-library" className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2.5 rounded-2xl hover:bg-blue-600 hover:text-white transition-all group border border-blue-100">
                <BookCopy size={20} className="group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-black uppercase hidden sm:block">My Library</span>
              </Link>
            )}

            <div onClick={() => setIsCartOpen(true)} className="relative cursor-pointer p-3 hover:bg-slate-100 rounded-full transition-all group">
              <ShoppingCart size={22} className="text-slate-600 group-hover:text-blue-600" />
              {cart.length > 0 && <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-bounce">{cart.length}</span>}
            </div>

            <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>

            {authLoading ? <Loader2 className="animate-spin text-blue-600" /> : user ? (
              <div className="group relative flex items-center gap-2 bg-slate-50 p-1 pr-4 rounded-full border cursor-pointer">
                <img src={user.photoURL || "https://ui-avatars.com/api/?name=" + user.email} 
                className="w-8 h-8 rounded-full border-2 border-white shadow-sm" 
                alt="" />
                <span className="text-[11px] font-black text-slate-700 hidden sm:block">{user.displayName?.split(' ')[0]}</span>
                <div className="absolute top-full right-0 mt-2 w-40 bg-white shadow-xl rounded-2xl p-2 border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <button onClick={() => signOut(auth)} className="w-full text-left px-4 py-2 text-[10px] font-black text-red-500 hover:bg-red-50 rounded-lg flex items-center gap-2 transition-colors"><LogOut size={14}/> ออกจากระบบ</button>
                </div>
              </div>
            ) : (
              <Link href="/" className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase">เข้าสู่ระบบ</Link>
            )}
          </div>
        </div>
      </nav>

      {/* --- Main Shop --- */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex gap-2 mb-10 overflow-x-auto pb-4 scrollbar-hide justify-center">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-8 py-3 rounded-2xl font-black text-[11px] uppercase border transition-all ${activeCategory === cat ? 'bg-blue-600 text-white border-blue-600 shadow-lg' : 'bg-white text-slate-400 border-slate-100'}`}>{cat}</button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map(product => {
            const isOwned = myCourses.includes(product.id);
            return (
              <div key={product.id} className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border group hover:shadow-2xl transition-all duration-500">
                <div className="h-52 overflow-hidden relative">
                  <img src={product.imageUrl && product.imageUrl !== "" ? product.imageUrl : "https://via.placeholder.com/400x300?text=No+Image"} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                  alt={product.title || "Product Image"}
                  onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x300?text=Image+Error";
            }}
          />
                  {isOwned && <div className="absolute inset-0 bg-blue-600/20 backdrop-blur-[1px] flex items-center justify-center font-black text-white text-[10px] uppercase tracking-widest">OWNED</div>}
                </div>
                <div className="p-7">
                  <h3 className="font-bold text-slate-800 text-sm h-10 line-clamp-2">{product.title}</h3>
                  <div className="flex items-center justify-between mt-8 pt-5 border-t">
                    <p className="text-2xl font-black text-slate-900 italic">{isOwned ? "OWNED" : `฿${product.price}`}</p>
                    {isOwned ? (
                      <Link href="/my-library" className="bg-slate-900 text-white p-3.5 rounded-2xl hover:bg-blue-600 transition-all shadow-lg"><BookCopy size={20}/></Link>
                    ) : (
                      <button onClick={() => addToCart(product)} className="bg-blue-600 text-white p-3.5 rounded-2xl hover:bg-blue-700 transition-all active:scale-90"><ShoppingCart size={20}/></button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* --- Sidebar Cart --- */}
      <div className={`fixed inset-0 z-50 transition-all ${isCartOpen ? 'visible' : 'invisible'}`}>
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
        <div className={`absolute right-0 top-0 h-full w-full max-sm:w-full max-w-sm bg-white p-6 flex flex-col transition-transform duration-500 ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <h2 className="text-xl font-black italic uppercase flex items-center gap-2"><ShoppingBag className="text-blue-600"/> My Cart</h2>
            <X className="cursor-pointer text-slate-400" onClick={() => setIsCartOpen(false)} />
          </div>

          <div className="flex-1 overflow-y-auto space-y-4">
            {cart.length === 0 ? <p className="text-center text-slate-400 py-10 font-bold italic">ตะกร้าว่างเปล่า</p> : cart.map(item => (
              <div key={item.id} className="flex gap-4 p-3 rounded-2xl border relative bg-white">
                <img src={item.imageUrl && item.imageUrl !== "" ? item.imageUrl : "https://via.placeholder.com/100?text=No+Img"} className="w-14 h-14 object-cover rounded-xl" alt="" onError={(e) => {(e.target as HTMLImageElement).src = "https://via.placeholder.com/100?text=Error";}}/>
                <div className="flex-1">
                  <p className="font-bold text-xs line-clamp-1">{item.title}</p>
                  <p className="text-blue-600 font-black text-sm">฿{item.price}</p>
                </div>
                <Trash2 size={16} className="text-slate-300 hover:text-red-500 cursor-pointer transition-colors" onClick={() => setCart(cart.filter(i => i.id !== item.id))} />
              </div>
            ))}
          </div>

          {cart.length > 0 && (
            <div className="border-t pt-6 space-y-4">
              {/* ระบบคูปอง */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="รหัสคูปอง..." 
                    className="w-full pl-10 pr-4 py-2 rounded-xl text-xs border border-slate-200 focus:border-blue-500 focus:outline-none font-bold" 
                    value={coupon} 
                    onChange={(e) => setCoupon(e.target.value)} 
                  />
                </div>
                <button 
                  onClick={() => { if(coupon === 'admin123') { setIsFree(true); alert('ใช้คูปองสำเร็จ! ราคาเป็น 0 บาท'); } else { alert('รหัสไม่ถูกต้อง'); } }}
                  className="bg-slate-800 text-white px-4 rounded-xl text-[10px] font-black uppercase hover:bg-slate-900"
                >Apply</button>
              </div>

              <div className="flex justify-between items-end px-2">
                <span className="text-slate-400 font-black text-[10px] uppercase">Total</span>
                <span className="text-blue-600 text-3xl font-black italic">฿{currentTotalPrice}</span>
              </div>

              {isFree ? (
                <button 
                  onClick={handleFreeCheckout}
                  className="w-full py-4 rounded-2xl font-black text-lg bg-green-500 text-white shadow-xl hover:bg-green-600 transition-all uppercase flex items-center justify-center gap-2"
                >
                  รับสรุปเข้าคลังทันที <CheckCircle2 size={20}/>
                </button>
              ) : (
                <button 
                  onClick={() => { setIsCartOpen(false); setShowPaymentModal(true); }}
                  className="w-full py-4 rounded-2xl font-black text-lg bg-blue-600 text-white shadow-xl hover:bg-blue-700 transition-all uppercase flex items-center justify-center gap-2"
                >
                  ชำระเงิน <ChevronRight size={20}/>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* --- ระบบจ่ายเงิน QR Code --- */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 text-center relative shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setShowPaymentModal(false)} className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20}/></button>
            <h2 className="text-2xl font-black mb-1 text-slate-800 flex items-center justify-center gap-2 italic"><CreditCard className="text-blue-600"/> QR PAYMENT</h2>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-6">สแกนจ่ายเพื่อรับไฟล์ทันที</p>
            
            <div className="bg-white p-6 rounded-[2.5rem] inline-block mb-6 border-4 border-blue-50 shadow-inner">
              <img src={`https://promptpay.io/${MY_PROMPTPAY_ID}/${currentTotalPrice}.png`} alt="PromptPay QR" className="w-48 h-48 mx-auto rounded-lg" />
              <div className="mt-4 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ยอดเงินรวม</p>
                <p className="text-4xl font-black text-blue-600 italic">฿{currentTotalPrice}</p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] text-slate-400 font-medium italic">* โอนเสร็จแล้วกดปุ่มด้านล่างเพื่อแจ้งโอนนะครับ *</p>
              <Link href="/payment" className="block w-full bg-green-500 text-white py-4 rounded-2xl font-black text-lg hover:bg-green-600 transition-all shadow-lg flex items-center justify-center gap-2">
                ไปหน้าแจ้งโอนเงิน <CheckCircle2 size={20}/>
              </Link>
            </div>
          </div>
        </div>
      )}

      <footer className="py-12 text-center text-slate-300 text-[10px] font-black uppercase tracking-[0.4em]">
        <p>© 2026 CAPISTUDY - GRADE 7 ROOM 1.6</p>
      </footer>
    </div>
  );
}