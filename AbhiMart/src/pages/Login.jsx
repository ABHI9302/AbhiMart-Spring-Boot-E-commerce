import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await loginUser(form.email, form.password); // -> { token, user }
      localStorage.setItem("token", data.token);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto my-16 grid gap-3">
      <h2 className="text-3xl font-bold">Login</h2>
      <input className="border rounded-lg px-3 py-2" type="email" placeholder="Email" required
        value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="border rounded-lg px-3 py-2" type="password" placeholder="Password" required
        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      {error && <p className="text-red-600">{error}</p>}
      <button className="bg-[#088178] text-white py-2 rounded-lg">Login</button>
      <p>New here? <Link to="/register" className="text-green-700 underline">Register</Link></p>
    </form>
  );
}
