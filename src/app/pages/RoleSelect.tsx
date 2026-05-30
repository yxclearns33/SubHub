import { useState } from "react";
import { useNavigate } from "react-router";
import { ShoppingBag, Building2, ArrowRight } from "lucide-react";
import { supabase } from "../utils/supabase";
import { useAuth } from "../utils/AuthContext";

export function RoleSelectPage() {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [selected, setSelected] = useState<"customer" | "business" | null>(null);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!selected || !user) return;
    setLoading(true);

    try {
      await supabase
        .from("profiles")
        .update({ role: selected })
        .eq("id", user.id);

      await refreshProfile();

      if (selected === "customer") {
        navigate("/setup-profile");
      } else {
        navigate("/business/onboarding");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#09090B" }}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full" style={{ background: "radial-gradient(circle,rgba(99,102,241,0.15),transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-[-20%] right-[-5%] w-[400px] h-[400px] rounded-full" style={{ background: "radial-gradient(circle,rgba(139,92,246,0.1),transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#6366F1,#8B5CF6)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>S</span>
            </div>
            <span style={{ color: "#fff", fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>SubHub</span>
          </div>
          <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>
            Welcome! What brings you here?
          </h1>
          <p style={{ color: "#71717A", fontSize: 14 }}>
            This helps us personalise your experience
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {/* Customer */}
          <button
            onClick={() => setSelected("customer")}
            className="w-full p-6 rounded-2xl border-2 transition-all duration-200 text-left"
            style={{
              background: selected === "customer" ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.04)",
              borderColor: selected === "customer" ? "#6366F1" : "rgba(255,255,255,0.08)",
              boxShadow: selected === "customer" ? "0 0 24px rgba(99,102,241,0.2)" : "none",
            }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: selected === "customer" ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.06)" }}>
                <ShoppingBag size={22} color={selected === "customer" ? "#818CF8" : "#52525B"} />
              </div>
              <div>
                <p className="font-bold text-base mb-1" style={{ color: "#fff" }}>
                  I'm here to discover deals
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "#71717A" }}>
                  Browse and subscribe to lifestyle deals near me — restaurants, gyms, salons and more.
                </p>
              </div>
            </div>
          </button>

          {/* Business */}
          <button
            onClick={() => setSelected("business")}
            className="w-full p-6 rounded-2xl border-2 transition-all duration-200 text-left"
            style={{
              background: selected === "business" ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.04)",
              borderColor: selected === "business" ? "#6366F1" : "rgba(255,255,255,0.08)",
              boxShadow: selected === "business" ? "0 0 24px rgba(99,102,241,0.2)" : "none",
            }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: selected === "business" ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.06)" }}>
                <Building2 size={22} color={selected === "business" ? "#818CF8" : "#52525B"} />
              </div>
              <div>
                <p className="font-bold text-base mb-1" style={{ color: "#fff" }}>
                  I run a business
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "#71717A" }}>
                  List my business on Subhub and create subscription deals for my customers.
                </p>
              </div>
            </div>
          </button>
        </div>

        <button
          onClick={handleContinue}
          disabled={!selected || loading}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-base font-semibold text-white transition hover:-translate-y-px disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: "#6366F1", boxShadow: selected ? "0 0 28px rgba(99,102,241,0.4)" : "none" }}
        >
          {loading ? "Setting up..." : "Continue"} <ArrowRight size={18} />
        </button>

        <p className="text-center text-xs mt-4" style={{ color: "#3F3F46" }}>
          You can always do both later from your profile
        </p>
      </div>
    </div>
  );
}