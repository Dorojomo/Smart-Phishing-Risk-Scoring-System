import React from "react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><rect x="10" y="10" width="4" height="4" />
      </svg>
    ),
    label: "URL ANALİZİ",
    desc: "Linkleri hızlı tarayıp anlık risk skoru üretir.",
    color: "var(--accent)",
    tag: "SYS_FAST_SCAN",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
        <rect x="2" y="4" width="20" height="16" /> <path d="m22 4-10 8L2 4"/>
      </svg>
    ),
    label: "E-POSTA ANALİZİ",
    desc: "İçerik, başlık ve ekleri birlikte inceleyerek güvenlik sağlar.",
    color: "var(--sky)",
    tag: "SYS_DEEP_SCAN",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
        <rect x="2" y="2" width="20" height="20" /> <path d="M12 6v12M6 12h12"/>
      </svg>
    ),
    label: "LLM Tabanlı Risk Motoru",
    desc: "Gelişmiş dil modelleri ve derin analizlerle, oltalama girişimlerini skorlar.",
    color: "var(--warning)",
    tag: "ENG_AI_CORE",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
        <polyline points="3 3 3 21 21 21"/><polyline points="7 14 11 10 15 14 21 6"/>
      </svg>
    ),
    label: "GÖZLEMLENEBİLİRLİK",
    desc: "Anlık panel ve raporlarla sürekli izleme sunar.",
    color: "var(--safe)",
    tag: "ENG_ANALYTICS",
  },
];

const team = [
  { name: "OĞUZHAN ÇELİK", role: "Proje yönetimi ve entegrasyon" },
  { name: "MEHMET ALİ KESKİN", role: "Veri işleme ve model geliştirme" },
  { name: "MEHTAP SÜEDA TÜRKOĞLU", role: "Uzantı yönetimi ve test" },
  { name: "ALİ ALTIN", role: "Tehdit analizleri ve raporlama" }
];

const Home = () => {
  return (
    <main style={{ minHeight: "100vh", position: "relative", overflowX: "hidden", zIndex: 1 }}>

      <style>{`
        .hero-section { padding: 60px 24px 80px; }
        .hero-title { font-size: clamp(40px, 8vw, 92px) !important; }
        .hero-buttons { flex-direction: row; }
        .stats-container { display: flex; flex-direction: row; gap: 2px; }
        .section-padding { padding: 100px 24px; }

        @media (max-width: 768px) {
          .hero-section { padding: 40px 16px 60px; }
          .hero-buttons { flex-direction: column; width: 100%; max-width: 300px; }
          .hero-buttons a { text-align: center; }
          .stats-container { flex-direction: column; }
          .stats-container > div { border-bottom: 2px solid var(--border); }
          .section-padding { padding: 60px 16px; }
          .feature-card { padding: 20px !important; }
        }
      `}</style>

      {/* Hero */}
      <section className="hero-section" style={{
        position: "relative",
        minHeight: "75vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        textAlign: "center",
      }}>

        {/* Main Grid Graphic behind hero */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.06) 2px, transparent 2px)",
          backgroundSize: "64px 64px",
          pointerEvents: "none", zIndex: -1,
          maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 100%)",
        }} />

        {/* Status badge */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "12px",
          background: "var(--bg-input)",
          border: "2px solid var(--accent)",
          padding: "8px 24px 8px 16px",
          marginBottom: "32px",
          animation: "fadeUp 0.3s ease forwards",
          boxShadow: "4px 4px 0px var(--border)",
        }}>
          <div style={{ width: "12px", height: "12px", background: "var(--accent)" }} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-primary)", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: "700" }}>
            SİSTEM AKTİF — v1.1.0
          </span>
        </div>

        {/* Main heading */}
        <h1 className="hero-title" style={{
          fontFamily: "var(--font-display)",
          fontWeight: "800",
          lineHeight: "1",
          letterSpacing: "-0.01em",
          color: "var(--text-primary)",
          maxWidth: "1000px",
          margin: "0 0 24px",
          textTransform: "uppercase",
          animation: "fadeUp 0.3s 0.1s ease both",
        }}>
          HİBRİT MİMARİLİ <br/>
          <span style={{ color: "var(--accent)" }}>AKILLI OLTALAMA</span><br/>
          RİSK SKORLAMA SİSTEMİ
        </h1>

        <p style={{
          fontFamily: "var(--font-mono)",
          fontSize: "clamp(15px, 4vw, 18px)",
          color: "var(--text-secondary)",
          maxWidth: "700px",
          lineHeight: "1.6",
          margin: "0 0 48px",
          animation: "fadeUp 0.3s 0.2s ease both",
        }}>
          > Zero-day saldırılarına karşı gelişmiş koruma sağlayan, yapay zeka destekli analiz motoru.
        </p>

        {/* CTA buttons */}
        <div className="hero-buttons" style={{ display: "flex", gap: "20px", flexWrap: "wrap", justifyContent: "center", animation: "fadeUp 0.3s 0.3s ease both" }}>
          <Link to="/analiz" style={{
            textDecoration: "none", fontFamily: "var(--font-mono)", fontWeight: "700", fontSize: "18px",
            letterSpacing: "0.05em", color: "#000", background: "var(--accent)",
            padding: "16px 36px", border: "2px solid var(--accent)", textTransform: "uppercase",
            boxShadow: "6px 6px 0px var(--border)", transition: "all 0.1s",
          }}
          onMouseDown={e => { e.currentTarget.style.transform = "translate(6px, 6px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}
          onMouseUp={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}
          >
            URL ANALİZ ET_
          </Link>
          <Link to="/register" style={{
            textDecoration: "none", fontFamily: "var(--font-mono)", fontWeight: "700", fontSize: "18px",
            letterSpacing: "0.05em", color: "var(--text-primary)", background: "var(--bg-card)",
            padding: "16px 36px", border: "2px solid var(--border)", textTransform: "uppercase",
            boxShadow: "6px 6px 0px var(--border)", transition: "all 0.1s",
          }}
          onMouseDown={e => { e.currentTarget.style.transform = "translate(6px, 6px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}
          onMouseUp={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; e.currentTarget.style.borderColor = "var(--border)"; }}
          onMouseEnter={e => e.currentTarget.style.borderColor = "var(--text-secondary)"}
          >
            ÜYE OL
          </Link>
        </div>

        {/* Stats bar */}
        <div className="stats-container" style={{
          marginTop: "80px",
          background: "var(--border)",
          border: "2px solid var(--border)",
          animation: "fadeUp 0.3s 0.4s ease both",
          boxShadow: "6px 6px 0px var(--bg-input)",
          width: "100%", maxWidth: "1000px"
        }}>
          {[
            { val: "99.2%", label: "DOĞRULUK ORANI" },
            { val: "<50ms", label: "YANIT SÜRESİ" },
            { val: "2M+", label: "TARANAN URL" },
          ].map((stat, i) => (
            <div key={i} style={{ padding: "24px 32px", background: "var(--bg-card)", textAlign: "center", flex: 1 }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "40px", fontWeight: "800", color: "var(--text-primary)", letterSpacing: "-0.02em", lineHeight: 1 }}>{stat.val}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--accent)", letterSpacing: "0.1em", textTransform: "uppercase", marginTop: "8px", fontWeight: "700" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="section-padding" style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "40px", borderBottom: "2px solid var(--border)", paddingBottom: "20px" }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--accent)",
            letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "8px",
            fontWeight: "700", marginLeft: "28px", opacity: 0.8
          }}>
            [SECTION_01] // CORE_FEATURES
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "12px", height: "12px", background: "var(--accent)" }} />
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,5vw,56px)", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>Yetenekler</h2>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
          {features.map((f, i) => (
            <div key={i} className="feature-card" style={{
              background: "var(--bg-card)",
              border: "2px solid var(--border)",
              padding: "32px",
              position: "relative",
              transition: "all 0.2s ease",
              boxShadow: "4px 4px 0px var(--border)",
              animation: `fadeUp 0.3s ${0.1 * i}s ease both`,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = f.color; e.currentTarget.style.transform = "translate(-2px, -2px)"; e.currentTarget.style.boxShadow = `6px 6px 0px ${f.color}`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translate(0, 0)"; e.currentTarget.style.boxShadow = "4px 4px 0px var(--border)"; }}
            >
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: f.color, letterSpacing: "0.1em", marginBottom: "20px", fontWeight: "700", borderBottom: `2px solid ${f.color}`, paddingBottom: "6px", display: "inline-block" }}>[{f.tag}]</div>
              <div style={{ color: f.color, marginBottom: "16px" }}>{f.icon}</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "24px", fontWeight: "800", color: "var(--text-primary)", margin: "0 0 12px", textTransform: "uppercase" }}>{f.label}</h3>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-secondary)", margin: 0, lineHeight: "1.6" }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="section-padding" style={{ maxWidth: "1200px", margin: "0 auto", paddingBottom: "100px" }}>
        <div style={{ marginBottom: "40px", borderBottom: "2px solid var(--border)", paddingBottom: "20px" }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--accent)",
            letterSpacing: "0.1em", marginBottom: "8px",
            fontWeight: "700", marginLeft: "28px", opacity: 0.8
          }}>
            root/system/contributors/
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "12px", height: "12px", background: "var(--accent)" }} />
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,5vw,56px)", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>netfilter EKİBİ</h2>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
          {team.map((member, i) => (
            <div key={i} className="feature-card" style={{
              background: "var(--bg-card)",
              border: "2px solid var(--border)",
              padding: "20px",
              transition: "all 0.2s ease",
              boxShadow: "4px 4px 0px var(--border)",
              animation: `fadeUp 0.3s ${0.1 * i}s ease both`,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--text-secondary)"; e.currentTarget.style.transform = "translate(-2px, -2px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--text-secondary)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translate(0, 0)"; e.currentTarget.style.boxShadow = "4px 4px 0px var(--border)"; }}
            >
              <div style={{ fontFamily: "var(--font-display)", fontWeight: "800", fontSize: "24px", color: "var(--text-primary)", marginBottom: "10px", textTransform: "uppercase" }}>{member.name}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6" }}>{member.role}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Home;
