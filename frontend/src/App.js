import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation, Outlet } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Services from "@/pages/Services";
import Talent from "@/pages/Talent";
import Events from "@/pages/Events";
import Contact from "@/pages/Contact";
import Login from "@/pages/Login";

import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/context/ProtectedRoute";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Overview from "@/pages/dashboard/Overview";
import DashArtists from "@/pages/dashboard/Artists";
import DashEvents from "@/pages/dashboard/Events";
import CalendarPage from "@/pages/dashboard/CalendarPage";
import DashContacts from "@/pages/dashboard/Contacts";
import Documents from "@/pages/dashboard/Documents";
import Reports from "@/pages/dashboard/Reports";
import DashSettings from "@/pages/dashboard/Settings";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

// Public marketing shell (Navbar + Footer)
function PublicShell() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function App() {
  return (
    <div className="App min-h-screen bg-[--ll-bg] text-[--ll-ink]">
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public marketing site */}
            <Route element={<PublicShell />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/talent" element={<Talent />} />
              <Route path="/events" element={<Events />} />
              <Route path="/contact" element={<Contact />} />
            </Route>

            {/* Auth */}
            <Route path="/login" element={<Login />} />

            {/* Private operations dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Overview />} />
              <Route path="artists" element={<DashArtists />} />
              <Route path="events" element={<DashEvents />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="contacts" element={<DashContacts />} />
              <Route path="documents" element={<Documents />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<DashSettings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<PublicShell />}>
              <Route index element={<Home />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
