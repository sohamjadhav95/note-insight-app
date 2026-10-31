import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { IconCheckCircle, IconShield, IconSparkle, IconSpinner, LogoMark } from "../components/icons";

export const LoginPage: React.FC = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      if (isRegistering) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas p-3 sm:p-4 flex">
      <div className="mx-auto grid w-full max-w-[1200px] flex-1 overflow-hidden rounded-[28px] bg-white shadow-card lg:grid-cols-[1.1fr_1fr]">
        {/* Brand panel */}
        <div className="silk hidden flex-col justify-between p-10 text-white lg:flex">
          <div className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
            <LogoMark /> Note Insight
          </div>

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[13px] text-white/90 backdrop-blur">
              Clinical Documentation Improvement
            </span>
            <h2 className="mt-5 max-w-sm text-[38px] font-semibold leading-[1.1] tracking-tight">
              Every finding, grounded in the note.
            </h2>
            <ul className="mt-8 space-y-3 text-sm text-white/75">
              <li className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
                <IconSparkle size={18} className="text-brand-300" /> AI extracts conditions and ICD-10 codes
              </li>
              <li className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
                <IconCheckCircle size={18} className="text-mint-200" /> Every quote verified against the source
              </li>
              <li className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
                <IconShield size={18} className="text-peach-200" /> Clinician sign-off with a full audit trail
              </li>
            </ul>
          </div>

          <div className="text-xs text-white/40">&nbsp;</div>
        </div>

        {/* Form panel */}
        <div className="flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <div className="mb-6 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white lg:hidden">
                <LogoMark size={22} />
              </div>
              <h1 className="text-[28px] font-semibold tracking-tight text-neutral-900">Note Insight</h1>
              <p className="mt-1.5 text-sm text-neutral-500">Clinical Documentation Improvement</p>
            </div>

            {error && (
              <div className="mb-6 rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-600">
                <span className="font-semibold">Error:</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="field-label">Clinician Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="doctor@clinic.org"
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="field"
                />
              </div>

              <button type="submit" disabled={busy} className="btn-primary w-full py-3">
                {busy ? (
                  <>
                    <IconSpinner /> Authenticating...
                  </>
                ) : isRegistering ? (
                  "Create Clinician Account"
                ) : (
                  "Sign In to Workspace"
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-xs text-neutral-500">
              {isRegistering ? "Already have an account?" : "Need account access?"}{" "}
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError(null);
                }}
                className="ml-1 font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
              >
                {isRegistering ? "Sign In" : "Register here"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
