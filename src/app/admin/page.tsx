"use client"
import React, { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { 
  collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy 
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { 
  Plus, Trash2, Edit3, Package, Users, Loader2, X, CheckCircle, Lock, LogOut, Save, Image as ImageIcon 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State สำหรับ Modal (Add & Edit)
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  const [formData, setFormData] = useState({
    title: '', price: '', category: 'วิทยาศาสตร์', imageUrl: '', description: ''
  });

  const ALLOWED_ADMIN = "ueajirawanit2012@gmail.com";
  const categories = ["วิทยาศาสตร์", "คณิตศาสตร์", "ภาษาอังกฤษ", "ภาษาไทย", "สังคม"];

  // --- 1. ระบบตรวจสอบสิทธิ์ (Verify Admin) ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email === ALLOWED_ADMIN) {
        setIsAdmin(true);
        fetchData();
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      if (res.user.email !== ALLOWED_ADMIN) {
        await signOut(auth);
        alert("คุณไม่มีสิทธิ์เข้าถึงหน้านี้!");
      }
    } catch (err: any) {
      alert("รหัสผ่านไม่ถูกต้อง หรือเกิดข้อผิดพลาด");
    }
  };

  // --- 2. การดึงข้อมูล ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const pSnap = await getDocs(collection(db, "products"));
      const oSnap = await getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc")));
      setProducts(pSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setOrders(oSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  // --- 3. การจัดการสินค้า (Add / Edit / Delete) ---
  const openAddModal = () => {
    setIsEditing(false);
    setFormData({ title: '', price: '', category: 'วิทยาศาสตร์', imageUrl: '', description: '' });
    setShowModal(true);
  };

  const openEditModal = (product: any) => {
    setIsEditing(true);
    setCurrentId(product.id);
    setFormData({
      title: product.title,
      price: product.price.toString(),
      category: product.category,
      imageUrl: product.imageUrl,
      description: product.description || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = { ...formData, price: Number(formData.price) };
      if (isEditing) {
        await updateDoc(doc(db, "products", currentId), data);
      } else {
        await addDoc(collection(db, "products"), { ...data, createdAt: new Date() });
      }
      setShowModal(false);
      fetchData();
    } catch (err) { alert("เกิดข้อผิดพลาดในการบันทึก"); }
  };

  const handleDelete = async (id: string) => {
    if (confirm("คุณแน่ใจนะว่าจะลบสรุปนี้?")) {
      await deleteDoc(doc(db, "products", id));
      fetchData();
    }
  };

  // --- หน้า Login สำหรับ Admin ---
  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;
  
  if (!isAdmin) return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white p-12 rounded-[3.5rem] shadow-2xl max-w-md w-full border border-white text-center">
        <div className="w-20 h-20 bg-slate-900 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl"><Lock size={32} /></div>
        <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-2">Admin Access</h2>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-10">Restricted to: {ALLOWED_ADMIN}</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" placeholder="ADMIN EMAIL" required className="w-full px-8 py-5 rounded-3xl bg-slate-50 text-xs font-black outline-none focus:ring-2 focus:ring-blue-600" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="PASSWORD" required className="w-full px-8 py-5 rounded-3xl bg-slate-50 text-xs font-black outline-none focus:ring-2 focus:ring-blue-600" value={password} onChange={e => setPassword(e.target.value)} />
          <button type="submit" className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-xs uppercase italic tracking-widest shadow-xl hover:bg-blue-600 transition-all">Verify & Login</button>
        </form>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FBFBFD] flex font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-100 flex flex-col p-8 sticky top-0 h-screen">
        <div className="mb-12">
          <h1 className="text-2xl font-black text-slate-900 italic tracking-tighter uppercase">CAPI<span className="text-blue-600">PANEL</span></h1>
          <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1">Logged in as {ALLOWED_ADMIN}</p>
        </div>
        <nav className="space-y-2 flex-1">
          <button onClick={() => setActiveTab('products')} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-[11px] uppercase transition-all italic ${activeTab === 'products' ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' : 'text-slate-400 hover:bg-slate-50'}`}><Package size={18} /> Manage Products</button>
          <button onClick={() => setActiveTab('orders')} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-[11px] uppercase transition-all italic ${activeTab === 'orders' ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' : 'text-slate-400 hover:bg-slate-50'}`}><Users size={18} /> Sales & Orders</button>
        </nav>
        <button onClick={() => signOut(auth)} className="text-[10px] font-black text-red-400 hover:text-red-600 transition-colors uppercase italic tracking-widest flex items-center gap-2 mt-8"><LogOut size={16} /> Logout</button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex justify-between items-end mb-12">
          <h2 className="text-4xl font-black text-slate-900 italic tracking-tighter uppercase">{activeTab === 'products' ? 'Summaries' : 'Orders'}</h2>
          {activeTab === 'products' && (
            <button onClick={openAddModal} className="bg-blue-600 text-white flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-xs uppercase italic shadow-lg hover:bg-slate-900 transition-all"><Plus size={18} /> Add New</button>
          )}
        </header>

        {loading ? <div className="h-96 flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div> : (
          <div className="grid gap-6">
            {activeTab === 'products' ? (
              <div className="bg-white rounded-[2.5rem] border border-slate-50 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 border-b border-slate-50">
                    <tr>
                      <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 italic">Preview</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 italic">Title</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 italic">Price</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 italic text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/30 transition-colors group">
                        <td className="px-8 py-6"><img src={p.imageUrl || "https://via.placeholder.com/150"} className="w-14 h-14 rounded-2xl object-cover shadow-sm border border-white" /></td>
                        <td className="px-8 py-6"><p className="font-bold text-slate-800 text-sm uppercase">{p.title}</p><span className="text-[9px] font-black text-blue-600 uppercase italic bg-blue-50 px-2 py-0.5 rounded-md">{p.category}</span></td>
                        <td className="px-8 py-6 font-black text-slate-900 italic">฿{p.price}</td>
                        <td className="px-8 py-6 text-right space-x-2">
                          <button onClick={() => openEditModal(p)} className="p-3 text-slate-300 hover:text-blue-600 transition-colors"><Edit3 size={18} /></button>
                          <button onClick={() => handleDelete(p.id)} className="p-3 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-8 rounded-[2rem] border border-slate-50 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-green-50 text-green-500 rounded-full flex items-center justify-center"><CheckCircle size={24} /></div>
                      <div>
                        <p className="font-black text-slate-900 uppercase text-xs italic">Order ID: #{order.id.slice(-6)}</p>
                        <p className="text-slate-400 font-bold text-[11px]">{order.email}</p>
                      </div>
                    </div>
                    <p className="text-2xl font-black text-slate-900 italic tracking-tighter">฿{order.amount}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* --- Modal สำหรับ Add/Edit --- */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-lg rounded-[3.5rem] p-12 shadow-2xl relative">
              <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900"><X /></button>
              <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-8">{isEditing ? 'Edit Summary' : 'Add New Summary'}</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <input required type="text" placeholder="ชื่อบทเรียน..." className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold text-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                <div className="grid grid-cols-2 gap-4">
                  <select className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold text-sm" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input required type="number" placeholder="ราคา (฿)" className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold text-sm" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
                </div>
                <input required type="text" placeholder="IMAGE URL..." className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold text-sm" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
                <button type="submit" className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-xs uppercase italic shadow-xl hover:bg-blue-600 transition-all flex items-center justify-center gap-3">
                  <Save size={18} /> {isEditing ? 'Update Changes' : 'Save Summary'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}