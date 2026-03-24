"use client"
import { useState } from 'react'
import { auth } from "../../lib/firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleAction = async (type: 'login' | 'signup') => {
    try {
      if (type === 'signup') await createUserWithEmailAndPassword(auth, email, password)
      else await signInWithEmailAndPassword(auth, email, password)
      window.location.href = '/' // เข้าสำเร็จให้กลับหน้าแรก
    } catch (err: any) {
      alert("เกิดข้อผิดพลาด: " + err.message)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-blue-50">
      <div className="p-8 bg-white rounded-2xl shadow-lg w-96">
        <h2 className="text-2xl font-bold text-blue-600 mb-6 text-center">ยินดีต้อนรับสู่ CAPISTUDY</h2>
        <input type="email" placeholder="อีเมล" className="w-full p-3 mb-3 border rounded" onChange={e => setEmail(e.target.value)} />
        <input type="password" placeholder="รหัสผ่าน" className="w-full p-3 mb-6 border rounded" onChange={e => setPassword(e.target.value)} />
        <button onClick={() => handleAction('login')} className="w-full bg-blue-600 text-white py-3 rounded mb-2 hover:bg-blue-700">เข้าสู่ระบบ</button>
        <button onClick={() => handleAction('signup')} className="w-full text-blue-600 py-2">ยังไม่มีบัญชี? สมัครสมาชิก</button>
      </div>
    </div>
  )
}