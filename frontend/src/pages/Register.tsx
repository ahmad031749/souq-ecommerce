import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useApp } from "../context/AppContext";

export const Register = () => {
  const { t, setAuth } = useApp();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const nav = useNavigate();

  const submit = async () => {
    try {
      const { data } = await api.post("/auth/register", form);
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      nav("/");
    } catch (e: any) {
      setError(e.response?.data?.message ?? "Registration failed");
    }
  };

  return (
    <main className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-display text-3xl dark:text-white">{t("register")}</h1>
      {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
      <div className="mt-6 space-y-3">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name"
          className="w-full border rounded-xl px-4 py-3 dark:bg-gray-800 dark:text-gray-100" />
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" type="email"
          className="w-full border rounded-xl px-4 py-3 dark:bg-gray-800 dark:text-gray-100" />
        <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password (min 8 chars)" type="password"
          className="w-full border rounded-xl px-4 py-3 dark:bg-gray-800 dark:text-gray-100" />
        <button onClick={submit} className="w-full bg-brand hover:bg-brand-dark text-white rounded-xl py-3 transition">{t("register")}</button>
      </div>
    </main>
  );
};
