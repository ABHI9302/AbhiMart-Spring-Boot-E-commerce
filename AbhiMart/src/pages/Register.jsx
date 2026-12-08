import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await registerUser(form.name, form.email, form.password);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto my-16 grid gap-3">
      <h2 className="text-3xl font-bold">Register</h2>
      <input className="border rounded-lg px-3 py-2" placeholder="Name" required
        value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="border rounded-lg px-3 py-2" type="email" placeholder="Email" required
        value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="border rounded-lg px-3 py-2" type="password" minLength={6} placeholder="Password" required
        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      {error && <p className="text-red-600">{error}</p>}
      <button className="bg-[#088178] text-white py-2 rounded-lg">Create account</button>
      <p>Already registered? <Link to="/login" className="text-green-700 underline">Login</Link></p>
    </form>
  );
}
