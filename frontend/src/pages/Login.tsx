import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useApp } from "../context/AppContext";

declare global {
  interface Window { google?: any; FB?: any; fbAsyncInit?: any; }
}

export const Login = () => {
  const { t, setAuth } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const nav = useNavigate();

  const finishLogin = (data: any) => {
    setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
    nav(data.data.user.role === "admin" ? "/admin" : "/");
  };

  const submit = async () => {
    try {
      const { data } = await api.post("/auth/login", { email, password });
      finishLogin(data);
    } catch (e: any) {
      setError(e.response?.data?.message ?? "Login failed");
    }
  };

  // ---- Google Identity Services ----
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId.startsWith("your_")) return;

    const init = () => {
      if (!window.google || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp: { credential: string }) => {
          try {
            const { data } = await api.post("/auth/google", { idToken: resp.credential });
            finishLogin(data);
          } catch (e: any) {
            setError(e.response?.data?.message ?? "Google login failed");
          }
        }
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline", size: "large", width: 350, text: "continue_with"
      });
    };

    if (window.google) { init(); return; }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = init;
    document.head.appendChild(script);
  }, []);

  // ---- Facebook SDK ----
  useEffect(() => {
    const appId = import.meta.env.VITE_FACEBOOK_APP_ID;
    if (!appId || appId.startsWith("your_")) return;
    if (window.FB) return;

    window.fbAsyncInit = () => {
      window.FB.init({ appId, cookie: true, xfbml: false, version: "v20.0" });
    };
    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    document.head.appendChild(script);
  }, []);

  const facebookLogin = () => {
    const appId = import.meta.env.VITE_FACEBOOK_APP_ID;
    if (!appId || appId.startsWith("your_") || !window.FB) {
      alert("Configure Facebook SDK (see README) - it returns an accessToken which is POSTed to /api/auth/facebook");
      return;
    }
    window.FB.login((resp: any) => {
      if (resp.authResponse?.accessToken) {
        api.post("/auth/facebook", { accessToken: resp.authResponse.accessToken })
          .then(({ data }) => finishLogin(data))
          .catch((e) => setError(e.response?.data?.message ?? "Facebook login failed"));
      }
    }, { scope: "public_profile,email" });
  };

  return (
    <main className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-display text-3xl dark:text-white">{t("login")}</h1>
      {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
      <div className="mt-6 space-y-3">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email"
          className="w-full border rounded-xl px-4 py-3 dark:bg-gray-800 dark:text-gray-100" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password"
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className="w-full border rounded-xl px-4 py-3 dark:bg-gray-800 dark:text-gray-100" />
        <button onClick={submit} className="w-full bg-brand hover:bg-brand-dark text-white rounded-xl py-3 transition">{t("login")}</button>
      </div>

      <div className="mt-6 space-y-2">
        <div ref={googleBtnRef} className="flex justify-center" />
        <button className="w-full border rounded-xl py-3 dark:text-gray-100 flex items-center justify-center gap-2" onClick={facebookLogin}>
          <span className="text-[#1877F2] font-bold">f</span> Continue with Facebook
        </button>
        <button className="w-full border rounded-xl py-3 dark:text-gray-100" onClick={() => alert("Configure Sign in with Apple (see README) - it returns an identityToken which is POSTed to /api/auth/apple")}>
          Continue with Apple
        </button>
      </div>

      <p className="mt-6 text-sm text-gray-500">
        {t("register")}? <Link to="/register" className="text-brand">{t("register")}</Link>
      </p>
    </main>
  );
};