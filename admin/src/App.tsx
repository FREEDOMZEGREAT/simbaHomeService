import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { adminAuthUrl } from "./api";
import AdminLogin from "./components/auth/AdminLogin";
import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Providers from "./pages/Providers";
import Bookings from "./pages/Bookings";
import Services from "./pages/Services";
import ServiceListings from "./pages/ServiceListings";
import Disputes from "./pages/Disputes";
import Payments from "./pages/Payments";
import Commissions from "./pages/Commissions";
import Refunds from "./pages/Refunds";
import Earnings from "./pages/Earnings";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8">
      <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
      <p className="mt-2 text-slate-500">
        This management page is being prepared.
      </p>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<
    "checking" | "authenticated" | "unauthenticated" | "unavailable"
  >("checking");
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${adminAuthUrl}/me`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then((response) => {
        if (response.status === 401) {
          setSession("unauthenticated");
          return;
        }
        if (!response.ok) {
          throw new Error("The authentication service is unavailable.");
        }
        setSession("authenticated");
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setSessionError("Could not check the administrator session.");
        setSession("unavailable");
      });

    return () => controller.abort();
  }, []);

  const signOut = async () => {
    try {
      const response = await fetch(`${adminAuthUrl}/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        setSessionError("Unable to sign out. Please try again.");
        return;
      }
      setSessionError("");
      setSession("unauthenticated");
    } catch {
      setSessionError("Could not reach the sign-out service.");
    }
  };

  if (session === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Checking administrator session...
      </main>
    );
  }

  if (session === "unavailable") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-center text-white">
        <div>
          <h1 className="text-xl font-bold">Sign-in service unavailable</h1>
          <p className="mt-2 text-sm text-slate-300">{sessionError}</p>
        </div>
      </main>
    );
  }

  if (session === "unauthenticated") {
    return (
      <AdminLogin
        onAuthenticated={() => {
          setSessionError("");
          setSession("authenticated");
        }}
      />
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AdminLayout onSignOut={signOut} />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/services" element={<Services />} />
          <Route path="/service-listings" element={<ServiceListings />} />
          <Route path="/disputes" element={<Disputes />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/commissions" element={<Commissions />} />
          <Route path="/refunds" element={<Refunds />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}