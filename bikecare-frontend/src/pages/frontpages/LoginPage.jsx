import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../utils/apiClient";
import { useServices } from "../../utils/ServiceContext";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { saveLogin } = useServices();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegister) {
        await apiClient.post("/register", { name, email, password });
        toast.success("Registrasi berhasil, silakan login!");
        setIsRegister(false);
      } else {
        const res = await apiClient.post("/login", { email, password });
        saveLogin(res.data.user, res.data.token);
        toast.success("Login berhasil!");
        navigate(res.data.user.role === "admin" ? "/admin/dashboard" : "/");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Autentikasi gagal");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl max-w-sm w-full space-y-4">
        <h1 className="text-xl font-bold">{isRegister ? "Daftar Akun" : "Login BikeCare"}</h1>
        <p className="text-xs text-slate-500">Admin Demo: admin@bikecare.id / admin123</p>
        {isRegister && <input required placeholder="Nama Lengkap" className="w-full border rounded p-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} />}
        <input required type="email" placeholder="Email" className="w-full border rounded p-2 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input required type="password" placeholder="Password" className="w-full border rounded p-2 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-2 rounded text-sm">{isRegister ? "Daftar" : "Masuk"}</button>
        <button type="button" onClick={() => setIsRegister(!isRegister)} className="w-full text-xs underline text-slate-600">
          {isRegister ? "Sudah punya akun? Login" : "Belum punya akun? Daftar"}
        </button>
      </form>
    </div>
  );
}