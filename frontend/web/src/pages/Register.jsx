import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import client from "../client";

const InputField = ({ label, id, type = "text", value, onChange, placeholder, required, minLength }) => (
  <div>
    <label htmlFor={id} style={{ fontFamily: "var(--font-mono)", fontSize: "13px", fontWeight: "700", color: "var(--text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
      {label}
    </label>
    <input
      id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} minLength={minLength}
      style={{
        width: "100%", background: "var(--bg-input)", border: "2px solid var(--border)",
        padding: "16px 20px", fontFamily: "var(--font-mono)", fontSize: "15px",
        color: "var(--text-primary)", transition: "all 0.1s", boxSizing: "border-box",
      }}
      onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "4px 4px 0px var(--accent)"; }}
      onBlur={e => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
    />
  </div>
);

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: "", lastName: "", username: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    if (form.password !== form.confirmPassword) { setError("Şifreler eşleşmiyor."); return; }
    setIsLoading(true);
    try {
      await client.post("/api/auth/register", {
        firstName: form.firstName,
        lastName: form.lastName,
        username: form.username,
        email: form.email,
        password: form.password,
        passwordConfirmation: form.confirmPassword,
      });
      alert("Kaydınız başarıyla tamamlandı! Lütfen giriş yapın.");
      navigate("/login");
    } catch (err) {
      const errorMessage =
        err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(", ")
          : typeof err?.response?.data === "string"
            ? err.response.data
            : err?.message || "Kayıt işlemi başarısız oldu.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "var(--bg-base)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "60px 16px",
      position: "relative",
    }}>

      <style>{`
        .auth-card { padding: 48px; }
        .auth-title { font-size: 40px; }
        .name-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media (max-width: 600px) {
          .auth-card { padding: 24px !important; }
          .auth-title { font-size: 32px !important; }
          .name-grid { grid-template-columns: 1fr; gap: 24px; }
        }
      `}</style>

      <div style={{ width: "100%", maxWidth: "540px", animation: "fadeUp 0.3s ease-out both", position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: "56px", height: "56px", background: "var(--bg-input)", border: "2px solid var(--accent)",
            marginBottom: "20px", color: "var(--accent)", boxShadow: "4px 4px 0px var(--accent)",
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <h1 className="auth-title" style={{ fontFamily: "var(--font-display)", fontWeight: "800", color: "var(--text-primary)", margin: "0 0 8px", textTransform: "uppercase" }}>Üye Ol</h1>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-secondary)", margin: 0 }}>> netfilter Shield'a katılın</p>
        </div>

        {/* Card */}
        <div className="auth-card" style={{ background: "var(--bg-card)", border: "2px solid var(--border)", boxShadow: "6px 6px 0px var(--border)" }}>
          {error && (
            <div style={{
              background: "rgba(255,0,60,0.1)", border: "2px solid var(--danger)", padding: "16px 20px",
              marginBottom: "24px", display: "flex", gap: "16px", alignItems: "center",
            }}>
              <div style={{ width: "12px", height: "12px", background: "var(--danger)", flexShrink: 0 }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--danger)", fontWeight: "700", lineHeight: 1.4 }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div className="name-grid">
              <InputField label="Ad" id="firstName" value={form.firstName} onChange={set("firstName")} placeholder="Adınız" required />
              <InputField label="Soyad" id="lastName" value={form.lastName} onChange={set("lastName")} placeholder="Soyadınız" required />
            </div>

            <InputField label="Kullanıcı Adı" id="username" value={form.username} onChange={set("username")} placeholder="kullaniciadi" required />
            <InputField label="E-posta" id="email" type="email" value={form.email} onChange={set("email")} placeholder="ornek@netfilter.tech" required />
            <InputField label="Şifre" id="password" type="password" value={form.password} onChange={set("password")} placeholder="En az 6 karakter" required minLength={6} />
            <InputField label="Şifre Tekrar" id="confirmPassword" type="password" value={form.confirmPassword} onChange={set("confirmPassword")} placeholder="Şifrenizi tekrar girin" required />

            <button
              type="submit" disabled={isLoading}
              style={{
                width: "100%", padding: "18px",
                background: isLoading ? "var(--border)" : "var(--accent)", border: isLoading ? "2px solid var(--border)" : "2px solid var(--accent)",
                cursor: isLoading ? "not-allowed" : "pointer", fontFamily: "var(--font-mono)", fontWeight: "700",
                fontSize: "15px", letterSpacing: "0.05em", color: isLoading ? "var(--text-muted)" : "#000",
                textTransform: "uppercase", boxShadow: isLoading ? "none" : "6px 6px 0px var(--border)", transition: "all 0.1s", marginTop: "8px",
              }}
              onMouseDown={e => { if (!isLoading) { e.currentTarget.style.transform = "translate(6px, 6px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}}
              onMouseUp={e => { if (!isLoading) { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}}
              onMouseLeave={e => { if (!isLoading) { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}}
            >
              {isLoading ? "Kayıt yapılıyor…" : "Hesap Oluştur _"}
            </button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", margin: "28px 0" }}>
            <div style={{ flex: 1, height: "2px", background: "var(--border)" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-muted)", letterSpacing: "0.15em", fontWeight: "700" }}>VEYA</span>
            <div style={{ flex: 1, height: "2px", background: "var(--border)" }} />
          </div>

          <p style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-secondary)", textAlign: "center", margin: 0 }}>
            Zaten hesabın var mı?{" "}
            <Link to="/login" style={{ color: "var(--text-primary)", textDecoration: "none", fontWeight: "700", borderBottom: "2px solid var(--accent)", paddingBottom: "2px", marginLeft: "8px" }}
              onMouseEnter={e => { e.target.style.background = "var(--accent)"; e.target.style.color = "#000"; }}
              onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "var(--text-primary)"; }}
            >GİRİŞ YAP</Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Register;
