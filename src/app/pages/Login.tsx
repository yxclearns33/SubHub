import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { supabase, setAuthToken } from "../utils/supabase";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.session) {
        setAuthToken(data.session.access_token);
        toast.success("Welcome back!");
        navigate("/");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) throw error;
      if (data.session) {
        setAuthToken(data.session.access_token);
        toast.success("Account created!");
        navigate("/onboarding");
      } else {
        toast.success("Check your email to confirm your account!");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) { toast.error("Enter your email first"); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) toast.error(error.message);
    else toast.success("Password reset email sent!");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#09090B" }}>
      <style>{`@keyframes hs{0%{background-position:0% 50%}100%{background-position:200% 50%}}`}</style>

      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full" style={{ background: "radial-gradient(circle,rgba(99,102,241,0.15),transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-[-20%] right-[-5%] w-[400px] h-[400px] rounded-full" style={{ background: "radial-gradient(circle,rgba(139,92,246,0.1),transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#6366F1,#8B5CF6)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}>
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>S</span>
            </div>
            <span style={{ color: "#fff", fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>SubHub</span>
          </div>
          <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 6 }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ color: "#71717A", fontSize: 14 }}>
            {mode === "login" ? "Sign in to access your lifestyle subscriptions" : "Join thousands saving every month"}
          </p>
        </div>

        <Card className="p-6 border-0" style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.08)" }}>

          {/* Tab switcher */}
          <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: "rgba(255,255,255,0.05)" }}>
            {["login", "signup"].map(m => (
              <button key={m} onClick={() => setMode(m as any)}
                className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{
                  background: mode === m ? "#6366F1" : "transparent",
                  color: mode === m ? "#fff" : "#71717A",
                  boxShadow: mode === m ? "0 0 20px rgba(99,102,241,0.3)" : "none",
                }}>
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Login form */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm mb-1.5" style={{ color: "#A1A1AA" }}>Email</label>
                <input
                  type="email" placeholder="you@example.com" value={email} required
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}
                />
              </div>
              <div>
                <label className="block text-sm mb-1.5" style={{ color: "#A1A1AA" }}>Password</label>
                <input
                  type="password" placeholder="••••••••" value={password} required
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}
                />
              </div>
              <button type="button" onClick={handleForgotPassword}
                className="text-xs" style={{ color: "#6366F1" }}>
                Forgot password?
              </button>
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white transition hover:-translate-y-px"
                style={{ background: "#6366F1", boxShadow: "0 0 24px rgba(99,102,241,0.35)", opacity: loading ? 0.7 : 1 }}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          )}

          {/* Signup form */}
          {mode === "signup" && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm mb-1.5" style={{ color: "#A1A1AA" }}>Full name</label>
                <input
                  type="text" placeholder="John Doe" value={name} required
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}
                />
              </div>
              <div>
                <label className="block text-sm mb-1.5" style={{ color: "#A1A1AA" }}>Email</label>
                <input
                  type="email" placeholder="you@example.com" value={email} required
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}
                />
              </div>
              <div>
                <label className="block text-sm mb-1.5" style={{ color: "#A1A1AA" }}>Password</label>
                <input
                  type="password" placeholder="••••••••" value={password} required minLength={6}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}
                />
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white transition hover:-translate-y-px"
                style={{ background: "#6366F1", boxShadow: "0 0 24px rgba(99,102,241,0.35)", opacity: loading ? 0.7 : 1 }}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
            <span className="text-xs" style={{ color: "#52525B" }}>or continue with</span>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
          </div>

          {/* Google OAuth */}
          <button
            onClick={async () => {
              await supabase.auth.signInWithOAuth({
                provider: "google",
                options: { redirectTo: window.location.origin + "/" },
              });
            }}
            className="w-full py-3 rounded-xl text-sm font-medium transition hover:-translate-y-px flex items-center justify-center gap-3"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-xs mt-5" style={{ color: "#52525B" }}>
            By continuing you agree to our{" "}
            <button className="underline" style={{ color: "#6366F1" }}>Terms</button>{" "}and{" "}
            <button className="underline" style={{ color: "#6366F1" }}>Privacy Policy</button>
          </p>
        </Card>
      </div>
    </div>
  );
}