import { useState, type FormEvent } from "react";
import { LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { adminAuthUrl } from "../../api";

type AdminLoginProps = {
  onAuthenticated: () => void;
};

type APIResponse = {
  challenge_token?: unknown;
  error?: unknown;
  success?: unknown;
};

function isAPIResponse(value: unknown): value is APIResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    ("challenge_token" in value || "error" in value || "success" in value)
  );
}

export default function AdminLogin({ onAuthenticated }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submitCredentials = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch(`${adminAuthUrl}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const result: unknown = await response.json();
      if (!isAPIResponse(result)) {
        setError("The server returned an invalid sign-in response.");
        return;
      }

      if (!response.ok) {
        setError(
          typeof result.error === "string" ? result.error : "Unable to sign in.",
        );
        return;
      }
      if (typeof result.challenge_token !== "string") {
        setError("The server returned an invalid sign-in challenge.");
        return;
      }

      setChallengeToken(result.challenge_token);
      setPassword("");
    } catch (error) {
      setError(
        error instanceof TypeError
          ? "Could not reach the sign-in service. Try again."
          : "The sign-in service returned an invalid response.",
      );
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch(`${adminAuthUrl}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ challenge_token: challengeToken, code }),
      });
      const result: unknown = await response.json();
      if (!isAPIResponse(result)) {
        setError("The server returned an invalid verification response.");
        return;
      }

      if (!response.ok || result.success !== true) {
        setError(
          typeof result.error === "string"
            ? result.error
            : "The verification code was not accepted.",
        );
        return;
      }

      const sessionResponse = await fetch(`${adminAuthUrl}/me`, {
        credentials: "include",
      });
      if (!sessionResponse.ok) {
        setError("The administrator session could not be established.");
        return;
      }

      onAuthenticated();
    } catch (error) {
      setError(
        error instanceof TypeError
          ? "Could not reach the verification service. Try again."
          : "The verification service returned an invalid response.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          {challengeToken ? <ShieldCheck size={24} /> : <LockKeyhole size={24} />}
        </div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          Simbatech Home Services
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {challengeToken ? "Verify your sign-in" : "Administrator sign-in"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {challengeToken
            ? "Enter the 6-digit code sent to your verified administrator email."
            : "Sign-in requires your password and a one-time email verification code."}
        </p>

        {challengeToken ? (
          <form className="mt-6 space-y-4" onSubmit={submitCode}>
            <label className="block text-sm font-medium text-slate-700">
              Verification code
              <input
                autoComplete="one-time-code"
                autoFocus
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]{6}"
                required
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 text-center text-xl tracking-[0.35em] outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              disabled={busy || code.length !== 6}
              className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Verifying..." : "Verify and sign in"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setChallengeToken("");
                setCode("");
                setError("");
              }}
              className="w-full rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Back to password
            </button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submitCredentials}>
            <label className="block text-sm font-medium text-slate-700">
              Administrator email
              <span className="mt-2 flex items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
                <Mail size={18} className="text-slate-400" />
                <input
                  autoComplete="username"
                  className="w-full py-3 outline-none"
                  maxLength={255}
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </span>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <input
                autoComplete="current-password"
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              disabled={busy}
              className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Signing in..." : "Continue"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
