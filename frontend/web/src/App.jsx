import React from "react";
// Sayfalar arasi gecis icin gerekli React Router bilesenlerini ice aktaririz.
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Kimlik dogrulama verilerini tum uygulamaya dagitan katman.
import { AuthProvider, useAuth } from "./context/AuthContext";

// Uygulamada kullanacagimiz sayfa ve bilesenleri ice aktaririz.
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Analysis from "./pages/Analysis";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Global stilleri ekleriz.
import "./index.css";

// Route'lari ayri bir bilesende tanimlayip burada erisim kontrolu uygulariz.
const AppRoutes = () => {
  // isLoggedIn degerini AuthContext'ten aliriz.
  const { isLoggedIn } = useAuth();

  return (
    // Routes icindeki eslesen Route ekrana basilir.
    <div className="min-h-screen">
      <Routes>
        {/* Ana Sayfa */}
        <Route path="/" element={<Home />} />
        {/* Analiz Sayfasi */}
        <Route path="/analiz" element={<Analysis />} />

        {/* Access Control: Dashboard route'u sadece giris varsa tanimlanir. */}
        {/* Boylece kullanici /dashboard yazsa bile sayfa hic yokmus gibi gorunur. */}
        {isLoggedIn && <Route path="/dashboard" element={<Dashboard />} />}

        {/* Giris Sayfasi */}
        <Route path="/login" element={<Login />} />
        {/* Uye Ol Sayfasi */}
        <Route path="/register" element={<Register />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    // Tum uygulamayi AuthProvider ile sarmalariz ki giris bilgisi her yerde kullanilsin.
    <AuthProvider>
      {/* Router, URL'e gore hangi sayfanin gosterilecegini yonetir. */}
      <Router>
        {/* Navbar her sayfada ustte sabit kalir. */}
        <Navbar />
        {/* Route'lari ayri bir bilesende tutup erisim kontrolunu burada uygulariz. */}
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
