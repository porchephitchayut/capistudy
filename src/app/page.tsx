"use client"
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, BookCopy, LogIn, LogOut, Loader2, Mail, Facebook, ChevronRight, X, Star, UserPlus, ShieldCheck } from 'lucide-react';
import { 
  onAuthStateChanged, 
  signOut, 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { db, auth } from '@/lib/firebase';
import { collection, getDocs, doc } from 'firebase/firestore';
import { motion, useInView, AnimatePresence } from 'framer-motion'; // Animation Engine
import Link from 'next/link';

// --- 1. Component: ฝนคาปิบาร่า (ลอยจากล่างขึ้นบน) ---
const CapybaraRain = () => {
  const [capybaras, setCapybaras] = useState<any[]>([]);

  useEffect(() => {
    const newCapybaras = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 4 + Math.random() * 6,
      size: 30 + Math.random() * 70,
      rotation: Math.random() * 360,
    }));
    setCapybaras(newCapybaras);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[80] overflow-hidden">
      <AnimatePresence>
        {capybaras.map((capy) => (
          <motion.img
            key={capy.id}
            src="https://img5.pic.in.th/file/secure-sv1/capybara-sticker.png" // เปลี่ยนเป็น URL รูป PNG ของคุณได้เลย
            initial={{ y: "110vh", x: `${capy.x}vw`, opacity: 0, rotate: capy.rotation }}
            animate={{ 
              y: "-20vh", 
              opacity: [0, 1, 1, 0],
              rotate: capy.rotation + 360 
            }}
            transition={{ 
              duration: capy.duration, 
              delay: capy.delay, 
              repeat: Infinity,
              ease: "linear" 
            }}
            style={{ width: capy.size, position: 'absolute', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.1))' }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default function LandingPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'select' | 'login' | 'signup'>('select');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pendingVerify, setPendingVerify] = useState(false);
  
  // States ใหม่
  const [rememberMe, setRememberMe] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);

  // ตรวจจับการ Scroll สำหรับ Animation
  const featuredRef = useRef(null);
  const isFeaturedInView = useInView(featuredRef, { once: false, amount: 0.1 });

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        setFeaturedProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).slice(0, 6));
      } catch (err) { console.error(err); }
    };
    fetchFeatured();
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && (!currentUser.providerData.some(p => p.providerId === 'password') || currentUser.emailVerified)) {
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSocialLogin = async (providerName: 'google' | 'facebook') => {
    const provider = providerName === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      await signInWithPopup(auth, provider);
      router.push('/shop');
    } catch (error: any) { alert(error.message); }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (authMode === 'signup') {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(res.user);
        alert("สมัครสำเร็จ! เช็คเมลเพื่อยืนยันตัวตนนะครับ");
        setPendingVerify(true);
      } else {
        await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
        const res = await signInWithEmailAndPassword(auth, email, password);
        if (!res.user.emailVerified) {
          alert("กรุณายืนยันอีเมลก่อนครับ");
          await signOut(auth);
        } else {
          router.push('/shop');
        }
      }
    } catch (error: any) { alert(error.message); }
  };

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden selection:bg-blue-100 selection:text-blue-600">
      {/* --- Hero Section --- */}
      <section className="min-h-screen flex flex-col items-center justify-center p-6 text-center relative">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-50 rounded-full blur-[120px] opacity-60 pointer-events-none" 
        />
        
        <div className="relative z-10">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-10 shadow-2xl"
          >
            <Star size={14} className="text-yellow-400 animate-pulse" fill="currentColor" /> GRADE 7-8
          </motion.div>
          
          <h1 className="text-7xl md:text-9xl font-black text-slate-900 mb-8 italic tracking-tighter uppercase leading-none">
            CAPI<span className="text-blue-600">STUDY</span>
          </h1>
          
          <p className="text-slate-400 font-bold text-sm md:text-xl mb-14 max-w-2xl mx-auto leading-relaxed italic">
            "Your academic journey starts here. <br className="hidden md:block" /> Premium summaries for the best students."
          </p>
          
          {authLoading ? <Loader2 className="animate-spin mx-auto text-blue-600" /> : !user ? (
            <button onClick={() => setShowAuthModal(true)} className="bg-slate-900 text-white px-16 py-7 rounded-[3rem] font-black text-2xl hover:bg-blue-600 transition-all shadow-[0_20px_50px_rgba(0,0,0,0.15)] hover:scale-105 active:scale-95">GET STARTED</button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link href="/shop" className="bg-blue-600 text-white px-12 py-6 rounded-[2.5rem] font-black flex items-center gap-3 shadow-xl shadow-blue-100 transition-all hover:scale-105 italic text-lg uppercase"><ShoppingBag /> Shop Now</Link>
              <Link href="/my-library" className="bg-white border-2 border-slate-100 text-slate-800 px-12 py-6 rounded-[2.5rem] font-black flex items-center gap-3 transition-all hover:scale-105 italic text-lg uppercase shadow-sm"><BookCopy /> Library</Link>
            </div>
          )}
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-slate-300"
        >
          <p className="text-[10px] font-black uppercase tracking-widest mb-2">Scroll Down</p>
          <div className="w-[2px] h-10 bg-slate-100 mx-auto" />
        </motion.div>
      </section>

      {/* --- Apple-Style Featured Section (จุดเริ่ม Animation) --- */}
      <section ref={featuredRef} className="w-full py-32 bg-slate-50/30">
        <div className="max-w-7xl mx-auto px-8 mb-16 flex justify-between items-end">
          <motion.div 
            initial={{ x: -50, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            className="text-left"
          >
            <h2 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter italic uppercase">What's <span className="text-blue-600 underline decoration-8 decoration-blue-100 underline-offset-4">New</span></h2>
            <p className="text-slate-400 text-[11px] font-bold uppercase tracking-[0.4em] mt-4">อัปเดตสรุปใหม่ล่าสุดประจำสัปดาห์</p>
          </motion.div>
          <Link href="/shop" className="bg-white p-4 rounded-full shadow-sm text-blue-600 hover:bg-blue-600 hover:text-white transition-all">
            <ChevronRight size={24} />
          </Link>
        </div>

        <div className="flex gap-10 overflow-x-auto px-8 pb-16 snap-x snap-mandatory scrollbar-hide">
          {featuredProducts.map((item, idx) => (
            <motion.div 
              key={item.id} 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="min-w-[340px] md:min-w-[450px] h-[600px] bg-white rounded-[4rem] snap-center relative overflow-hidden group shadow-2xl transition-all duration-700 hover:-translate-y-4 border border-white"
            >
              <img 
                src={item.imageUrl && item.imageUrl !== "" ? item.imageUrl : "https://via.placeholder.com/800x1000?text=CapiStudy"} 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                alt={item.title}
                onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/800x1000?text=Course+Image"; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
              
              <div className="absolute bottom-0 left-0 p-12 w-full text-left">
                <span className="bg-blue-600 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 inline-block shadow-lg">
                  {item.category || "Hot Pick"}
                </span>
                <h3 className="text-4xl font-black text-white leading-tight mb-8 drop-shadow-2xl">
                  {item.title}
                </h3>
                <div className="flex items-center justify-between bg-white/10 backdrop-blur-xl p-4 rounded-[2.5rem] border border-white/20">
                  <p className="text-3xl font-black text-blue-400 italic ml-4">฿{item.price}</p>
                  <button onClick={() => router.push('/shop')} className="bg-white text-black px-10 py-4 rounded-[2rem] font-black text-[11px] uppercase hover:bg-blue-600 hover:text-white transition-all shadow-xl">Buy Now</button>
                </div>
              </div>
            </motion.div>
          ))}
          
          <Link href="/shop" className="min-w-[280px] h-[600px] bg-slate-900 rounded-[4rem] snap-center flex flex-col items-center justify-center gap-8 group transition-all shadow-2xl">
             <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center shadow-xl group-hover:scale-125 transition-transform duration-500">
                <ChevronRight size={40} className="text-white" />
             </div>
             <div className="text-center">
                <span className="font-black text-white uppercase text-lg tracking-widest italic block">Explore More</span>
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-[0.3em]">Go to all shop</span>
             </div>
          </Link>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="py-24 text-center bg-white border-t border-slate-50">
          <h2 className="text-2xl font-black text-slate-200 italic mb-4 tracking-tighter uppercase">Capistudy</h2>
          <p className="text-slate-300 text-[10px] font-black uppercase tracking-[0.6em]">© 2026 - BUILT FOR GRADE 7 ROOM 1.6</p>
      </footer>

      {/* --- Auth Modal --- */}
      <AnimatePresence>
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-2xl">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white w-full max-w-sm rounded-[4rem] p-12 shadow-2xl relative overflow-hidden"
          >
            <button onClick={() => setShowAuthModal(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-600 transition-colors"><X /></button>
            <h2 className="text-4xl font-black italic uppercase text-center mb-10 tracking-tighter text-slate-900">
                {authMode === 'signup' ? 'Join Us' : 'Sign In'}
            </h2>

            {authMode !== 'signup' && !pendingVerify && (
              <div 
                className={`flex items-center justify-center gap-3 mb-10 py-4 rounded-3xl border-2 transition-all cursor-pointer ${rememberMe ? 'border-blue-600 bg-blue-50/50' : 'border-slate-50 bg-slate-50'}`}
                onClick={() => setRememberMe(!rememberMe)}
              >
                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${rememberMe ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-200'}`}>
                  {rememberMe && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                </div>
                <span className={`text-[11px] font-black uppercase select-none ${rememberMe ? 'text-blue-600' : 'text-slate-400'}`}>Remember Me</span>
              </div>
            )}

            {pendingVerify ? (
              <div className="text-center space-y-6">
                <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full mx-auto flex items-center justify-center shadow-inner animate-bounce"><Mail size={48} /></div>
                <p className="text-sm font-bold text-slate-500 leading-relaxed">Verification link sent to <br/><span className="text-slate-900 font-black">{email}</span></p>
                <button onClick={() => { setPendingVerify(false); setAuthMode('login'); }} className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase shadow-xl">Back to Login</button>
              </div>
            ) : authMode === 'select' ? (
              <div className="space-y-4">
                <button onClick={() => handleSocialLogin('google')} className="w-full flex items-center justify-center gap-4 py-5 border-2 border-slate-50 rounded-3xl font-black text-xs hover:bg-slate-50 transition-all uppercase"><img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6" /> Google</button>
                <button onClick={() => handleSocialLogin('facebook')} className="w-full flex items-center justify-center gap-4 py-5 bg-[#1877F2] text-white rounded-3xl font-black text-xs hover:bg-blue-700 transition-all uppercase shadow-lg shadow-blue-200"><Facebook size={20} fill="white" /> Facebook</button>
                <div className="relative my-10">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                    <div className="relative flex justify-center"><span className="bg-white px-4 text-[10px] font-black text-slate-300 tracking-[0.3em]">OR</span></div>
                </div>
                <button onClick={() => setAuthMode('login')} className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-xs hover:bg-blue-600 uppercase shadow-xl">Email Login</button>
                <button onClick={() => setAuthMode('signup')} className="w-full py-5 text-blue-600 font-black text-xs uppercase hover:bg-blue-50 rounded-3xl transition-all">Create New Account</button>
              </div>
            ) : (
              <form onSubmit={handleEmailAuth} className="space-y-5">
                <input type="email" placeholder="EMAIL ADDRESS" required className="w-full px-8 py-5 rounded-3xl bg-slate-50 text-xs font-black focus:outline-blue-600" value={email} onChange={e => setEmail(e.target.value)} />
                <input type="password" placeholder="PASSWORD" required className="w-full px-8 py-5 rounded-3xl bg-slate-50 text-xs font-black focus:outline-blue-600" value={password} onChange={e => setPassword(e.target.value)} />
                <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-3xl font-black uppercase text-xs shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all">Confirm</button>
                <button type="button" onClick={() => setAuthMode('select')} className="w-full text-[10px] font-black text-slate-300 uppercase mt-4 hover:text-slate-900 transition-colors italic">← Back to Options</button>
              </form>
            )}
          </motion.div>
        </div>
      )}
      </AnimatePresence>
    </div>
  );
}