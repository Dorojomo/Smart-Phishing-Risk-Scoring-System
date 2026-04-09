// React kutuphanesinden gerekli ozellikleri ice aktarir.
import React, { createContext, useContext, useState, useEffect } from "react";

// Kimlik dogrulama verilerini paylasmak icin bir context olusturur.
const AuthContext = createContext(null);

const EXTENSION_AUTH_MESSAGE_TYPE = "NETFILTER_EXTENSION_AUTH";

const syncTokenToExtension = (token) => {
  if (typeof window === "undefined") {
    return;
  }

  window.postMessage(
    {
      source: "netfilter-web-app",
      type: EXTENSION_AUTH_MESSAGE_TYPE,
      payload: {
        token: token || null,
      },
    },
    window.location.origin
  );
};

// Tum uygulamayi saran ve auth bilgisini dagitan provider bilesenini tanimlar.
export const AuthProvider = ({ children }) => {
  // Kullanici giris yapti mi bilgisini tutan state'i baslatir.
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Sayfa yüklendiğinde localStorage kontrolü yap
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      syncTokenToExtension(token);
      return;
    }

    syncTokenToExtension(null);
  }, []);

  // Giris yapma islemi icin state'i true yapan fonksiyonu tanimlar.
  const login = (data) => {
    setIsLoggedIn(true);
    if (data) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data));
      syncTokenToExtension(data.token);
    }
  };

  // Cikis yapma islemi
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    syncTokenToExtension(null);
  };

  // Context uzerinden paylasilacak degerleri bir nesnede toplar.
  const value = { isLoggedIn, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Context verilerine erismek icin kullanilacak ozel hook'u tanimlar.
export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;
