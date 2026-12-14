import {useLocation} from "react-router-dom";
import GlobalAssistantProvider from "./components/GlobalAssistant";
import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SplashScreen from "./components/SplashScreen";
const MaintenanceNotice = lazy(() => import("./components/MaintenanceNotice"));
const Home = lazy(() => import("./pages/Home"));
const Builder = lazy(() => import("./pages/Builder"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/Login"));
const AccountAccess = lazy(() => import("./pages/AccountAccess"));
const AccountSettings = lazy(
  () => import("./pages/AccountSettings")
);
const AdminDashboard = lazy(
  () => import("./pages/AdminDashboard")
);
const Dashboard = lazy(() => import("./pages/Dashboard"));
function AppContent() {
  const {pathname:neonPath}=useLocation();
  const neonAdmin=/^\/admin\/?$/i.test(neonPath);
  const [showSplash, setShowSplash] = useState(() => {
    // Only show the entrance once per browser tab; repeated visits can render immediately.
    if (window.location.pathname !== "/" || window.location.hash) return false;
    try { return sessionStorage.getItem("pg-intro-seen") !== "1"; } catch { return true; }
  });
  const [contentReady, setContentReady] = useState(!showSplash);
  const prepareContent = useCallback(() => setContentReady(true), []);
  const closeSplash = useCallback(() => {
    try { sessionStorage.setItem("pg-intro-seen", "1"); } catch { /* Storage may be blocked */ }
    setContentReady(true);
    setShowSplash(false);
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove("pg-startup-intro");
    const sync = () => document.documentElement.classList.toggle("pg-page-hidden", document.hidden);
    sync(); document.addEventListener("visibilitychange", sync);
    return () => { document.removeEventListener("visibilitychange", sync); document.documentElement.classList.remove("pg-page-hidden"); };
  }, []);
  useEffect(() => {
    if (!showSplash) return;
    document.documentElement.classList.add("pg-intro-active");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.classList.remove("pg-intro-active");
    };
  }, [showSplash]);

  return (
    <>
      {contentReady && <>
      {!neonAdmin&&<Navbar />}
      <Suspense fallback={null}><MaintenanceNotice /></Suspense>
      <Suspense fallback={<main className="pg-route-fallback" role="status" aria-live="polite" style={{ minHeight: "65vh", display: "grid", placeItems: "center", textAlign: "center", padding: "32px" }}><span>Loading your portfolio experience…</span></main>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/builder" element={<Builder />} />
        <Route path="/login" element={<Login />} />
        <Route
  path="/register"
  element={<AccountAccess key="register" mode="register" />}
/>

<Route
  path="/forgot-password"
  element={<AccountAccess key="forgot" mode="forgot" />}
/>

<Route
  path="/reset-password"
  element={<AccountAccess key="reset" mode="reset" />}
/>

<Route
  path="/verify-email"
  element={<AccountAccess key="verify" mode="verify" />}
/>
<Route path="/account" element={<AccountSettings />} />
<Route path="/dashboard" element={<Dashboard />} />
<Route path="/admin" element={<AdminDashboard />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      {!neonAdmin&&<Footer />}
      </>}
      {showSplash && <SplashScreen onPrepare={prepareContent} onComplete={closeSplash} />}
    </>
  );
}

export default function App(){return <GlobalAssistantProvider><AppContent/></GlobalAssistantProvider>;}
