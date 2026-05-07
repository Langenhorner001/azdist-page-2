import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import Analytics from "./components/Analytics";
import SEOHead from "./components/SEOHead";
import Home from "./pages/Home";
import AdminLogin from "./pages/AdminLogin";
import AdminPanel from "./pages/AdminPanel";
import "./App.css";

const AdminRoute = () => {
  const [isAuth, setIsAuth] = useState(() => !!localStorage.getItem("az-admin-token"));
  return isAuth
    ? <AdminPanel onLogout={() => setIsAuth(false)} />
    : <AdminLogin onLogin={() => setIsAuth(true)} />;
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Analytics />
        <SEOHead />
        <div className="App">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/admin" element={<AdminRoute />} />
            </Routes>
          </BrowserRouter>
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
