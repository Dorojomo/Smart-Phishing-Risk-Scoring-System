import React, { useState, useEffect } from "react";
import client from "../client";

const StatCard = ({ label, value, color, icon }) => (
  <div className="stat-card" style={{
    background: "var(--bg-card)",
    border: "2px solid var(--border)",
    padding: "32px",
    position: "relative",
    transition: "all 0.2s ease",
    boxShadow: "4px 4px 0px var(--border)",
  }}
  onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = "translate(-2px, -2px)"; e.currentTarget.style.boxShadow = `6px 6px 0px ${color}`; }}
  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translate(0, 0)"; e.currentTarget.style.boxShadow = "4px 4px 0px var(--border)"; }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 12px", fontWeight: "700" }}>{label}</p>
        <p style={{ fontFamily: "var(--font-display)", fontSize: "48px", fontWeight: "800", color: "var(--text-primary)", margin: 0, lineHeight: 1 }}>{value}</p>
      </div>
      <div style={{ color }}>{icon}</div>
    </div>
  </div>
);

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await client.get("/api/scan", { headers: { Authorization: `Bearer ${token}` } });
        setHistory(data.map(item => ({
          url: item.url,
          riskScore: item.riskScore,
          status: item.isPhishing ? "Zararlı" : "Güvenli",
          date: new Date(item.createdAt).toLocaleDateString("tr-TR"),
          details: item.details ? [item.details] : [],
        })));
      } catch (err) {
        setError("Veriler yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const totalCount = history.length;
  const harmfulCount = history.filter(i => i.status === "Zararlı").length;
  const safeCount = history.filter(i => i.status === "Güvenli").length;
  const safeRate = totalCount > 0 ? Math.round((safeCount / totalCount) * 100) : 0;

  if (loading) return (
    <main style={{ minHeight: "100vh", background: "var(--bg-base)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: "48px", height: "48px", border: "4px solid var(--border)", borderTopColor: "var(--accent)", animation: "spin 0.6s linear infinite", margin: "0 auto 24px" }} />
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "16px", color: "var(--text-primary)", letterSpacing: "0.1em", fontWeight: "700" }}>VERİLER YÜKLENİYOR_</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  );

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg-base)", position: "relative", zIndex: 1 }}>

      <style>{`
        .dashboard-header-flex { display: flex; align-items: flex-end; justify-content: space-between; }
        .dashboard-padding { padding: 48px 24px; }
        .table-responsive { overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .modal-box { padding: 40px; }
        .history-title-wrap { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 24px; border-bottom: 2px solid var(--border); padding-bottom: 16px; }

        @media (max-width: 768px) {
          .dashboard-header-flex { flex-direction: column; align-items: flex-start; gap: 20px; }
          .dashboard-padding { padding: 32px 16px; }
          .stat-card { padding: 24px !important; }
          .modal-box { padding: 24px !important; }
          .history-title-wrap { flex-direction: column; align-items: flex-start; gap: 16px; }
        }
      `}</style>

      {/* Page header */}
      <div style={{ borderBottom: "2px solid var(--border)", background: "var(--bg-card)" }} className="dashboard-padding">
        <div className="dashboard-header-flex" style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div>
            <div style={{
              fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--accent)",
              letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "8px",
              fontWeight: "700", marginLeft: "28px", opacity: 0.8
            }}>
              [SYS_MOD] // KONTROL_PANELİ
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px" }}>
              <div style={{ width: "12px", height: "12px", background: "var(--accent)", flexShrink: 0 }} />
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px, 6vw, 42px)", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>Dashboard</h1>
            </div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "15px", color: "var(--text-secondary)", margin: 0, marginLeft: "28px" }}>URL tarama özetleriniz ve analiz geçmişiniz.</p>
          </div>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: "700",
            color: safeRate > 70 ? "var(--safe)" : safeRate > 40 ? "var(--warning)" : "var(--danger)",
            background: "var(--bg-input)",
            border: `2px solid ${safeRate > 70 ? "var(--safe)" : safeRate > 40 ? "var(--warning)" : "var(--danger)"}`,
            padding: "10px 20px",
            letterSpacing: "0.05em",
            display: totalCount > 0 ? "block" : "none",
            boxShadow: `4px 4px 0px ${safeRate > 70 ? "var(--safe)" : safeRate > 40 ? "var(--warning)" : "var(--danger)"}`,
            marginLeft: "28px"
          }}>
            {safeRate}% GÜVENLİ ORAN
          </div>
        </div>
      </div>

      <div className="dashboard-padding" style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px", marginBottom: "56px" }}>
          <StatCard label="Toplam Tarama" value={totalCount} color="var(--sky)"
            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><rect x="3" y="3" width="18" height="18"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>} />
          <StatCard label="Zararlı URL" value={harmfulCount} color="var(--danger)"
            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><polygon points="12 2 22 20 2 20 12 2"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>} />
          <StatCard label="Güvenli URL" value={safeCount} color="var(--safe)"
            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>} />
        </div>

        {/* History table */}
        <div>
          <div className="history-title-wrap">
            <div>
              <div style={{
                fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--accent)",
                letterSpacing: "0.1em", marginBottom: "8px",
                fontWeight: "700", marginLeft: "20px", opacity: 0.8
              }}>
                root/system/dashboard/history/
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "8px", height: "8px", background: "var(--accent)", flexShrink: 0 }} />
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(24px, 5vw, 28px)", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>Analiz Geçmişi</h2>
              </div>
            </div>
            {totalCount > 0 && (
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", fontWeight: "700", color: "var(--text-primary)", background: "var(--bg-input)", border: "2px solid var(--border)", padding: "8px 16px", marginLeft: "20px" }}>
                KAYIT: {totalCount}
              </span>
            )}
          </div>

          <div className="table-responsive" style={{
            background: "var(--bg-card)",
            border: "2px solid var(--border)",
            boxShadow: "4px 4px 0px var(--border)",
          }}>
            <table style={{ width: "100%", minWidth: "600px", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--bg-input)", borderBottom: "2px solid var(--border)" }}>
                  {["URL", "Risk Skoru", "Durum", "Tarih"].map((h) => (
                    <th key={h} style={{ padding: "16px 20px", textAlign: "left", fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-secondary)", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: "700" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: "48px 24px", textAlign: "center", background: "var(--bg-card)" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-muted)", letterSpacing: "0.06em", fontWeight: "700" }}>
                        {error ? error : "> HENÜZ TARAMA YAPILMADI"}
                      </div>
                    </td>
                  </tr>
                ) : history.map((item, index) => {
                  const isHarmful = item.status === "Zararlı";
                  const riskColor = item.riskScore > 70 ? "var(--danger)" : item.riskScore > 40 ? "var(--warning)" : "var(--safe)";
                  return (
                    <tr
                      key={`${item.url}-${index}`}
                      style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-card)", transition: "background 0.1s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-input)"}
                      onMouseLeave={e => e.currentTarget.style.background = "var(--bg-card)"}
                    >
                      <td style={{ padding: "16px 20px", maxWidth: "300px" }}>
                        <button
                          type="button"
                          onClick={() => setSelectedAnalysis(item)}
                          style={{
                            background: "none", border: "none", cursor: "pointer", padding: 0,
                            fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--sky)",
                            textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            maxWidth: "100%", display: "block", fontWeight: "700",
                          }}
                          onMouseEnter={e => e.target.style.textDecoration = "underline"}
                          onMouseLeave={e => e.target.style.textDecoration = "none"}
                        >
                          {item.url}
                        </button>
                      </td>
                      <td style={{ padding: "16px 20px" }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "15px", fontWeight: "800", color: riskColor }}>
                          {item.riskScore}%
                        </span>
                      </td>
                      <td style={{ padding: "16px 20px" }}>
                        <span style={{
                          fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: "700",
                          padding: "6px 10px", border: "2px solid", letterSpacing: "0.06em",
                          ...(isHarmful
                            ? { background: "rgba(255,0,60,0.1)", color: "var(--danger)", borderColor: "var(--danger)" }
                            : { background: "rgba(0,230,118,0.1)", color: "var(--safe)", borderColor: "var(--safe)" }
                          )
                        }}>
                          <span style={{ display: "inline-block", width: "6px", height: "6px", background: "currentColor", marginRight: "6px" }}/>
                          {isHarmful ? "ZARАРLI" : "GÜVENLİ"}
                        </span>
                      </td>
                      <td style={{ padding: "16px 20px" }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-secondary)" }}>{item.date}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {selectedAnalysis && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", background: "rgba(15,17,21,0.9)" }}
          onClick={e => { if (e.target === e.currentTarget) setSelectedAnalysis(null); }}
        >
          <div className="modal-box" style={{
            width: "100%", maxWidth: "560px", maxHeight: "90vh", overflowY: "auto",
            background: "var(--bg-card)", border: "2px solid var(--accent)",
            boxShadow: "8px 8px 0px var(--accent)", animation: "fadeUp 0.2s ease-out both",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "24px", borderBottom: "2px solid var(--border)", paddingBottom: "20px" }}>
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: "700",
                  color: "var(--text-secondary)", letterSpacing: "0.15em", textTransform: "uppercase",
                  margin: "0 0 8px", marginLeft: "20px", opacity: 0.8
                }}>
                  [MODAL_VIEW] // DETAY
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "8px", height: "8px", background: "var(--text-secondary)", flexShrink: 0 }} />
                  <h3 style={{
                    fontFamily: "var(--font-mono)", fontSize: "15px", color: "var(--text-primary)",
                    margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1
                  }}>
                    {selectedAnalysis.url}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedAnalysis(null)}
                style={{
                  background: "var(--bg-input)", border: "2px solid var(--border)",
                  width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", color: "var(--text-primary)", flexShrink: 0, transition: "all 0.1s",
                  fontFamily: "var(--font-mono)", fontSize: "16px", fontWeight: "700", boxShadow: "2px 2px 0px var(--border)"
                }}
              >✕</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "12px", marginBottom: "24px" }}>
              {[
                { label: "Skor", value: `${selectedAnalysis.riskScore}%`, color: selectedAnalysis.riskScore > 70 ? "var(--danger)" : selectedAnalysis.riskScore > 40 ? "var(--warning)" : "var(--safe)" },
                { label: "Durum", value: selectedAnalysis.status, color: selectedAnalysis.status === "Zararlı" ? "var(--danger)" : "var(--safe)" },
              ].map((m, i) => (
                <div key={i} style={{ background: "var(--bg-input)", border: "2px solid var(--border)", padding: "16px", textAlign: "center" }}>
                  <p style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 8px", fontWeight: "700" }}>{m.label}</p>
                  <p style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: "800", color: m.color, margin: 0 }}>{m.value}</p>
                </div>
              ))}
            </div>

            {selectedAnalysis.details?.length > 0 && (
              <div style={{ marginBottom: "24px" }}>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-secondary)", letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 12px", fontWeight: "700" }}>DETAYLAR_</p>
                {selectedAnalysis.details.map((d, i) => (
                  <div key={i} style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-primary)", padding: "12px", background: "var(--bg-input)", border: "2px solid var(--border)", borderLeft: "4px solid var(--accent)", lineHeight: "1.5", wordBreak: "break-word" }}>{d}</div>
                ))}
              </div>
            )}

            <button
              onClick={() => setSelectedAnalysis(null)}
              style={{
                width: "100%", padding: "16px",
                background: "var(--bg-card)", border: "2px solid var(--text-secondary)",
                fontFamily: "var(--font-mono)", fontWeight: "700", fontSize: "15px",
                color: "var(--text-primary)", cursor: "pointer", textTransform: "uppercase",
                boxShadow: "4px 4px 0px var(--text-secondary)"
              }}
            >Kapat</button>
          </div>
        </div>
      )}
    </main>
  );
};

export default Dashboard;