import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ShieldIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const Navbar = () => {
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false); // Close menu on route change
  }, [location.pathname]);

  const handleLogout = () => { logout(); navigate("/"); };
  const isActive = (path) => location.pathname === path;

  const NavLink = ({ to, children }) => (
    <Link
      to={to}
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "14px",
        fontWeight: isActive(to) ? "700" : "500",
        color: isActive(to) ? "var(--accent)" : "var(--text-secondary)",
        textDecoration: "none",
        padding: "8px 16px",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        border: "2px solid",
        borderColor: isActive(to) ? "var(--accent)" : "transparent",
        background: isActive(to) ? "rgba(34,183,199,0.05)" : "transparent",
        transition: "all 0.1s",
        textAlign: "center"
      }}
      onMouseEnter={e => { if (!isActive(to)) { e.currentTarget.style.color = "var(--text-primary)"; e.currentTarget.style.borderColor = "var(--border)"; }}}
      onMouseLeave={e => { if (!isActive(to)) { e.currentTarget.style.color = "var(--text-secondary)"; e.currentTarget.style.borderColor = "transparent"; }}}
    >
      {children}
    </Link>
  );

  return (
    <>
      <style>{`
        .desktop-nav { display: flex; align-items: center; gap: 8px; }
        .mobile-toggle { display: none; }
        .mobile-menu { display: none; }

        @media (max-width: 850px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: flex !important; }
          .mobile-menu.open {
            display: flex;
            flex-direction: column;
            gap: 12px;
            position: absolute;
            top: 100%;
            left: 0;
            width: 100%;
            background: var(--bg-card);
            border-bottom: 2px solid var(--accent);
            padding: 24px;
            box-shadow: 0px 12px 0px rgba(0,0,0,0.5);
            z-index: 99;
          }
        }
      `}</style>

      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "var(--bg-base)",
          borderBottom: "2px solid var(--border)",
          transition: "all 0.2s ease",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px", height: "80px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              width: "44px", height: "44px",
              background: "var(--bg-input)",
              border: "2px solid var(--accent)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--accent)",
              boxShadow: "4px 4px 0px var(--accent)",
            }}>
              <ShieldIcon />
            </div>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: "800", fontSize: "24px", letterSpacing: "0.04em", color: "var(--text-primary)", lineHeight: 1 }}>
                netfilter
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: "4px", display: "block" }}>
                Phishing Shield
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="desktop-nav">
            <NavLink to="/">ANA SAYFA</NavLink>
            <NavLink to="/analiz">ANALİZ</NavLink>
            {isLoggedIn && <NavLink to="/dashboard">Dashboard</NavLink>}

            <div style={{ width: "2px", height: "24px", background: "var(--border)", margin: "0 16px" }} />

            {isLoggedIn ? (
              <div style={{ display: "flex", gap: "12px" }}>
                <Link to="/dashboard" style={{
                  textDecoration: "none", fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: "700",
                  color: "var(--text-primary)", padding: "10px 20px", border: "2px solid var(--border)",
                  background: "var(--bg-card)", textTransform: "uppercase", letterSpacing: "0.05em",
                  boxShadow: "3px 3px 0px var(--border)", transition: "all 0.1s",
                }}
                onMouseDown={e => { e.currentTarget.style.transform = "translate(3px, 3px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}
                onMouseUp={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "3px 3px 0px var(--border)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "3px 3px 0px var(--border)"; e.currentTarget.style.borderColor = "var(--border)"; }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "var(--text-secondary)"}
                >PROFİLİM</Link>

                <button onClick={handleLogout} style={{
                  fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: "700", color: "var(--danger)",
                  padding: "10px 20px", border: "2px solid var(--danger)", background: "var(--bg-base)",
                  cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.05em",
                  boxShadow: "3px 3px 0px var(--danger)", transition: "all 0.1s",
                }}
                onMouseDown={e => { e.currentTarget.style.transform = "translate(3px, 3px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--danger)"; }}
                onMouseUp={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "3px 3px 0px var(--danger)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "3px 3px 0px var(--danger)"; }}
                >ÇIKIŞ YAP</button>
              </div>
            ) : (
              <Link to="/login" style={{
                textDecoration: "none", fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: "700",
                color: "#000", padding: "10px 24px", border: "2px solid var(--accent)",
                background: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.05em",
                boxShadow: "4px 4px 0px var(--border)", transition: "all 0.1s",
              }}
              onMouseDown={e => { e.currentTarget.style.transform = "translate(4px, 4px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}
              onMouseUp={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "4px 4px 0px var(--border)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "4px 4px 0px var(--border)"; }}
              >GİRİŞ YAP</Link>
            )}
          </nav>

          {/* Mobile Toggle Button */}
          <button
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: mobileMenuOpen ? "var(--bg-input)" : "var(--bg-card)",
              border: "2px solid",
              borderColor: mobileMenuOpen ? "var(--accent)" : "var(--border)",
              width: "44px", height: "44px", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: mobileMenuOpen ? "var(--accent)" : "var(--text-primary)",
              boxShadow: mobileMenuOpen ? "2px 2px 0px var(--accent)" : "4px 4px 0px var(--border)",
              transition: "all 0.1s"
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
              {mobileMenuOpen ? (
                <> <line x1="18" y1="6" x2="6" y2="18" /> <line x1="6" y1="6" x2="18" y2="18" /> </>
              ) : (
                <> <line x1="4" y1="12" x2="20" y2="12" /> <line x1="4" y1="6" x2="20" y2="6" /> <line x1="4" y1="18" x2="20" y2="18" /> </>
              )}
            </svg>
          </button>

          {/* Mobile Dropdown Menu */}
          <div className={`mobile-menu ${mobileMenuOpen ? "open" : ""}`}>
            <NavLink to="/">ANA SAYFA</NavLink>
            <NavLink to="/analiz">ANALİZ</NavLink>
            {isLoggedIn && <NavLink to="/dashboard">Dashboard</NavLink>}

            <div style={{ height: "2px", width: "100%", background: "var(--border)", margin: "8px 0" }} />

            {isLoggedIn ? (
              <>
                <Link to="/dashboard" style={{
                  textDecoration: "none", fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: "700",
                  color: "var(--text-primary)", padding: "12px", border: "2px solid var(--border)",
                  background: "var(--bg-card)", textTransform: "uppercase", textAlign: "center",
                }}>PROFİLİM</Link>
                <button onClick={handleLogout} style={{
                  fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: "700", color: "var(--danger)",
                  padding: "12px", border: "2px solid var(--danger)", background: "var(--bg-base)",
                  cursor: "pointer", textTransform: "uppercase", textAlign: "center",
                }}>ÇIKIŞ YAP</button>
              </>
            ) : (
              <Link to="/login" style={{
                textDecoration: "none", fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: "700",
                color: "#000", padding: "12px", border: "2px solid var(--accent)",
                background: "var(--accent)", textTransform: "uppercase", textAlign: "center",
              }}>GİRİŞ YAP</Link>
            )}
          </div>

        </div>
      </header>
    </>
  );
};

export default Navbar;
