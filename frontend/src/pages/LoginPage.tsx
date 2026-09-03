import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/60 p-10 w-full max-w-md relative overflow-hidden">
        
        {/* Decorative Background Blur */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="text-center mb-8 relative z-10">
          <div className="text-4xl mb-3">🩺</div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Note Insight</h1>
          <p className="text-sm text-slate-500 mt-2 font-medium">
            Clinical Documentation Improvement
          </p>
        </div>

        {error && (
          <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-700 text-xs p-3 rounded-lg mb-6 shadow-sm relative z-10">
            <span className="font-semibold">Error:</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
              Clinician Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="doctor@clinic.org"
              className="w-full px-4 py-2.5 bg-white/50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-white/50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all shadow-sm"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-xl text-sm transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {busy ? "Authenticating..." : isRegistering ? "Create Clinician Account" : "Sign In to Workspace"}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-500 font-medium relative z-10">
          {isRegistering ? "Already have an account?" : "Need account access?"}{" "}
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError(null);
            }}
            className="text-blue-600 font-bold hover:text-blue-700 hover:underline transition-colors ml-1"
          >
            {isRegistering ? "Sign In" : "Register here"}
          </button>
        </div>
      </div>
    </div>
  );
};
