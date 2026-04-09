import React, { useEffect, useState } from 'react';
import { useAuth } from "../context/AuthContext";
import { DataGrid } from '@mui/x-data-grid';
import { CircularProgress } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import client from "../client";

const buildDescription = (isPhishing) =>
  isPhishing
    ? "Yüksek risk tespit edildi — bu URL'e girmeyin."
    : "Düşük risk görünüyor — yine de dikkatli olun.";

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
};

const RiskMeter = ({ score }) => {
  const pct = Math.min(100, Math.max(0, score));
  const color = pct > 70 ? "var(--danger)" : pct > 40 ? "var(--warning)" : "var(--safe)";
  return (
    <div style={{ width: "100%", marginTop: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-secondary)", letterSpacing: "0.1em", fontWeight: "700" }}>RİSK SEVİYESİ</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color, fontWeight: "800" }}>{pct}%</span>
      </div>
      <div style={{ height: "12px", background: "var(--bg-input)", border: "2px solid var(--border)", position: "relative" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, transition: "width 0.4s cubic-bezier(0.4,0,0.2,1)" }} />
      </div>
    </div>
  );
};

const Analysis = () => {
  const { isLoggedIn } = useAuth();
  const [urlInput, setUrlInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyRows, setHistoryRows] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const columns = [
    { field: 'url', headerName: 'URL', flex: 1, minWidth: 200, renderCell: (params) => (<span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--sky)", fontWeight: "700" }}>{params.value}</span>) },
    { field: 'isPhishing', headerName: 'Durum', width: 140, renderCell: (params) => (<span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: "700", padding: "4px 8px", border: "2px solid", ...(params.value ? { background: "rgba(255,0,60,0.1)", color: "var(--danger)", borderColor: "var(--danger)" } : { background: "rgba(0,230,118,0.1)", color: "var(--safe)", borderColor: "var(--safe)" }) }}><span style={{ display: "inline-block", width: "6px", height: "6px", background: "currentColor", marginRight: "6px" }}/>{params.value ? "PHISHING" : "GÜVENLİ"}</span>) },
    { field: 'riskScore', headerName: 'Risk', width: 100, renderCell: (params) => { const v = params.value ?? 0; const c = v > 70 ? "var(--danger)" : v > 40 ? "var(--warning)" : "var(--safe)"; return <span style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: c, fontWeight: "800" }}>%{v}</span>; } },
    { field: 'createdAtLabel', headerName: 'Tarih', width: 150, renderCell: (params) => (<span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-secondary)" }}>{params.value}</span>) },
  ];

  const fetchHistory = async () => {
    if (!isLoggedIn) return;
    setHistoryLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await client.get("/api/scan", { headers: { Authorization: `Bearer ${token}` } });
      setHistoryRows(response.data.map((item) => ({ ...item, id: item.requestId, createdAtLabel: formatDateTime(item.createdAt) })));
    } catch {
      toast.error("Tarama geçmişi yüklenemedi.");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, [isLoggedIn]);

  const handleAnalyze = async () => {
    if (!isLoggedIn) { toast.warning("Bu özelliği kullanmak için giriş yapınız."); return; }
    if (!urlInput) { toast.info("Lütfen bir URL giriniz."); return; }
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await client.post("/api/scan", { url: urlInput }, { headers: { Authorization: `Bearer ${token}` } });
      const data = response.data;
      setResult({ riskScore: data.riskScore, isPhishing: data.isPhishing, description: buildDescription(data.isPhishing), details: data.details ? [data.details] : [] });
      toast.success("Analiz tamamlandı!");
      fetchHistory();
    } catch (error) {
      toast.error(error?.message || "Analiz başarısız.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleAnalyze(); };

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg-base)", padding: "0", position: "relative", zIndex: 1 }}>
      <ToastContainer theme="dark" position="top-right" />

      <style>{`
        .analysis-header { padding: 48px 24px; }
        .analysis-container { padding: 56px 24px; }
        .analysis-grid { display: grid; grid-template-columns: 1fr 400px; gap: 40px; align-items: start; }
        .input-card, .history-card, .result-card { padding: 40px; }
        .input-group { display: flex; gap: 16px; align-items: center; }
        .history-title-wrap { display: flex; align-items: flex-end; justify-content: space-between; }

        @media (max-width: 900px) {
          .analysis-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .analysis-header { padding: 32px 16px; }
          .analysis-container { padding: 32px 16px; }
          .input-card, .history-card, .result-card { padding: 24px !important; }
          .input-group { flex-direction: column; align-items: stretch; }
          .input-group button { justify-content: center; }
          .history-title-wrap { flex-direction: column; align-items: flex-start; gap: 16px; }
        }
      `}</style>

      {/* Page header */}
      <div className="analysis-header" style={{ borderBottom: "2px solid var(--border)", background: "var(--bg-card)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--accent)",
            letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "8px",
            fontWeight: "700", marginLeft: "28px", opacity: 0.8
          }}>
            [SYS_MOD] // ANALİZ_MODÜLÜ
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <div style={{ width: "12px", height: "12px", background: "var(--accent)", flexShrink: 0 }} />
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px, 6vw, 42px)", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>URL Analizi</h1>
          </div>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "15px", color: "var(--text-secondary)", margin: 0, marginLeft: "28px" }}>Şüpheli URL'leri gerçek zamanlı tarayın.</p>
        </div>
      </div>

      <div className="analysis-container" style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div className="analysis-grid">
          {/* Input section */}
          <div>
            <div className="input-card" style={{
              background: "var(--bg-card)", border: "2px solid var(--border)",
              marginBottom: "32px", boxShadow: "4px 4px 0px var(--border)",
            }}>
              <div style={{ marginBottom: "24px" }}>
                <div style={{
                  fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-primary)",
                  letterSpacing: "0.1em", marginBottom: "8px",
                  fontWeight: "700", marginLeft: "20px", opacity: 0.7
                }}>
                  root/system/analysis/input/
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "8px", height: "8px", background: "var(--text-primary)", flexShrink: 0 }} />
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "24px", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>URL GİRİŞİ</h2>
                </div>
              </div>

              <div className="input-group">
                <div style={{ flex: 1, position: "relative" }}>
                  <div style={{
                    position: "absolute", left: "20px", top: "50%", transform: "translateY(-50%)",
                    fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-muted)",
                    pointerEvents: "none", fontWeight: "700"
                  }}>https://</div>
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="example.com/path"
                    style={{
                      width: "100%", background: "var(--bg-input)", border: "2px solid var(--border)",
                      padding: "16px 20px 16px 88px", fontFamily: "var(--font-mono)", fontSize: "15px",
                      color: "var(--text-primary)", transition: "all 0.1s", boxSizing: "border-box",
                    }}
                    onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "4px 4px 0px var(--accent)"; }}
                    onBlur={e => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <button
                  onClick={handleAnalyze} disabled={loading}
                  style={{
                    padding: "16px 32px", background: loading ? "var(--border)" : "var(--accent)",
                    border: loading ? "2px solid var(--border)" : "2px solid var(--accent)",
                    cursor: loading ? "not-allowed" : "pointer", fontFamily: "var(--font-mono)",
                    fontWeight: "700", fontSize: "15px", color: loading ? "var(--text-muted)" : "#000",
                    textTransform: "uppercase", boxShadow: loading ? "none" : "6px 6px 0px var(--border)",
                    transition: "all 0.1s", display: "flex", alignItems: "center", gap: "10px",
                  }}
                  onMouseDown={e => { if (!loading) { e.currentTarget.style.transform = "translate(6px, 6px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}}
                  onMouseUp={e => { if (!loading) { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}}
                  onMouseLeave={e => { if (!loading) { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}}
                >
                  {loading ? <CircularProgress size={16} style={{ color: "var(--text-muted)" }} /> : "Tara_"}
                </button>
              </div>

              {!isLoggedIn && (
                <p style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-secondary)", margin: "20px 0 0", display: "flex", alignItems: "center", gap: "8px" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  Tarama için <a href="/login" style={{ color: "var(--text-primary)", textDecoration: "none", fontWeight: "700", borderBottom: "2px solid var(--accent)" }}>giriş yapın</a>
                </p>
              )}
            </div>

            {/* History table */}
            {isLoggedIn && (
              <div className="history-card" style={{ background: "var(--bg-card)", border: "2px solid var(--border)", boxShadow: "4px 4px 0px var(--border)" }}>
                <div className="history-title-wrap" style={{ paddingBottom: "20px", borderBottom: "2px solid var(--border)", marginBottom: "20px" }}>
                  <div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-primary)", letterSpacing: "0.1em", marginBottom: "8px", fontWeight: "700", marginLeft: "20px", opacity: 0.7 }}>
                      root/system/analysis/history/
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "8px", height: "8px", background: "var(--text-primary)", flexShrink: 0 }} />
                      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "24px", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>Tarama Geçmişi</h2>
                    </div>
                  </div>
                  <button onClick={fetchHistory} style={{ background: "var(--bg-input)", border: "2px solid var(--border)", padding: "8px 16px", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "13px", cursor: "pointer", fontWeight: "700", textTransform: "uppercase", boxShadow: "2px 2px 0px var(--border)", transition: "all 0.1s" }}
                    onMouseDown={e => { e.currentTarget.style.transform = "translate(2px, 2px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}
                    onMouseUp={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "2px 2px 0px var(--border)"; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "2px 2px 0px var(--border)"; e.currentTarget.style.borderColor = "var(--border)"; }}
                  >Yenile</button>
                </div>
                <div style={{ height: "400px" }}>
                  <DataGrid
                    rows={historyRows} columns={columns} loading={historyLoading} pageSize={5} rowsPerPageOptions={[5]} disableSelectionOnClick
                    sx={{
                      border: 'none', fontFamily: 'var(--font-mono)',
                      '& .MuiDataGrid-cell': { borderBottom: '2px solid var(--border)', color: 'var(--text-primary)', fontSize: '14px' },
                      '& .MuiDataGrid-columnHeaders': { backgroundColor: 'var(--bg-input)', borderBottom: '2px solid var(--border)', color: 'var(--text-secondary)' },
                      '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700, fontSize: '12px', letterSpacing: '0.05em', textTransform: 'uppercase' },
                      '& .MuiDataGrid-footerContainer': { backgroundColor: 'var(--bg-input)', borderTop: '2px solid var(--border)', color: 'var(--text-secondary)' },
                      '& .MuiDataGrid-virtualScroller': { backgroundColor: 'var(--bg-card)' },
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Result card — sticky sidebar */}
          <div style={{ position: "sticky", top: "100px" }}>
            {result ? (
              <div className="result-card" style={{
                background: "var(--bg-card)", border: "2px solid", borderColor: result.isPhishing ? "var(--danger)" : "var(--safe)",
                boxShadow: result.isPhishing ? "6px 6px 0px var(--danger)" : "6px 6px 0px var(--safe)", animation: "fadeUp 0.3s ease-out both",
              }}>
                <div style={{ marginBottom: "24px" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--text-primary)", marginBottom: "8px", fontWeight: "700", marginLeft: "16px", opacity: 0.7 }}>
                    [OUTPUT] // SONUÇ
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "8px", height: "8px", background: "var(--text-primary)", flexShrink: 0 }} />
                    <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: "800", color: "var(--text-primary)", margin: 0, textTransform: "uppercase", lineHeight: 1 }}>Sonuç Kartı</h2>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
                  <div style={{
                    width: "56px", height: "56px", background: "var(--bg-input)", border: "2px solid",
                    borderColor: result.isPhishing ? "var(--danger)" : "var(--safe)", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "24px", color: result.isPhishing ? "var(--danger)" : "var(--safe)", flexShrink: 0
                  }}>
                    {result.isPhishing ? "⚠" : "✓"}
                  </div>
                  <div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: "800", color: result.isPhishing ? "var(--danger)" : "var(--safe)", letterSpacing: "0.02em", textTransform: "uppercase", lineHeight: 1, marginBottom: "4px" }}>
                      {result.isPhishing ? "Tehlikeli" : "Güvenli"}
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-secondary)" }}>Risk: {result.riskScore}%</div>
                  </div>
                </div>

                <RiskMeter score={result.riskScore} />

                <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-primary)", marginTop: "24px", lineHeight: "1.6", borderTop: "2px solid var(--border)", paddingTop: "20px" }}>
                  > {result.description}
                </p>

                {result.details?.length > 0 && (
                  <div style={{ marginTop: "20px" }}>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-secondary)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "10px", fontWeight: "700" }}>root/system/details/</div>
                    {result.details.map((d, i) => (
                      <div key={i} style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-primary)", padding: "12px", background: "var(--bg-input)", border: "2px solid var(--border)", borderLeft: `4px solid ${result.isPhishing ? "var(--danger)" : "var(--safe)"}`, marginBottom: "8px", wordBreak: "break-word" }}>{d}</div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="result-card" style={{ background: "var(--bg-card)", border: "2px solid var(--border)", textAlign: "center", boxShadow: "4px 4px 0px var(--border)" }}>
                <div style={{ width: "64px", height: "64px", background: "var(--bg-input)", border: "2px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "var(--text-muted)", boxShadow: "4px 4px 0px var(--border)" }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
                    <rect x="3" y="3" width="18" height="18"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
                  </svg>
                </div>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: "800", color: "var(--text-secondary)", margin: "0 0 10px", textTransform: "uppercase" }}>Analiz Bekliyor</p>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-muted)", margin: 0, lineHeight: "1.6" }}>Bir URL girerek güvenlik analizini başlatın.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Analysis;