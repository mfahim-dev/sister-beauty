import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SiteMetadata from "./components/SiteMetadata";

const Home = lazy(() => import("./pages/Home"));
const Services = lazy(() => import("./pages/Services"));
const Booking = lazy(() => import("./pages/booking/Booking"));
const ManageBooking = lazy(() => import("./pages/booking/ManageBooking"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminAnalytics = lazy(() => import("./pages/AdminAnalytics"));
const Privacy = lazy(() => import("./pages/Privacy"));

function SkipLink() {
  const { t } = useTranslation();
  return (
    <a
      href="#main-content"
      className="sr-only rounded-control bg-lash px-4 py-2 text-step-0 font-semibold text-surface focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200]"
    >
      {t("nav.skip")}
    </a>
  );
}

function PageLoading() {
  const { t } = useTranslation();
  return <div className="mx-auto max-w-page px-5 py-20 text-lash-soft md:px-10">{t("common.loading")}</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <SiteMetadata />
        <div className="flex min-h-screen flex-col bg-porcelain text-lash">
          <SkipLink />
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            <Suspense fallback={<PageLoading />}>
              <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/booking" element={<Booking />} />
              <Route path="/booking/manage" element={<ManageBooking />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/login" element={<AdminLogin />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute>
                    <AdminAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
