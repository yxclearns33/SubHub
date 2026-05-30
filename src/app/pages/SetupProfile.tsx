import { useState } from "react";
import { useNavigate } from "react-router";
import { MapPin, Utensils, Dumbbell, Scissors, Car, PartyPopper, Gem, ArrowRight, Check } from "lucide-react";
import { supabase } from "../utils/supabase";
import { useAuth } from "../utils/AuthContext";

const INTERESTS = [
  { key: "Food & Drink", icon: Utensils, color: "#F97316" },
  { key: "Fitness", icon: Dumbbell, color: "#22C55E" },
  { key: "Beauty", icon: Scissors, color: "#EC4899" },
  { key: "Automotive", icon: Car, color: "#3B82F6" },
  { key: "Experiences", icon: PartyPopper, color: "#8B5CF6" },
  { key: "Luxury", icon: Gem, color: "#EAB308" },
];

const LOCATIONS = [
  "Shoreditch, London",
  "Camden, London",
  "Canary Wharf, London",
  "Brixton, London",
  "Notting Hill, London",
  "Greenwich, London",
];

export function SetupProfilePage() {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleInterest = (key: string) => {
    if (interests.includes(key)) setInterests(interests.filter(i => i !== key));
    else setInterests([...interests, key]);
  };

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);
    const finalLocation = location === "custom" ? customLocation : location;

    try {
      await supabase.from("profiles").update({
        name,
        location: finalLocation,
        interests,
        profile_complete: true,
      }).eq("id", user.id);

      await refreshProfile();
      navigate("/");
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
      </div>

      <div className="relative w-full max-w-md">
        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex-1 h-1 rounded-full transition-all"
              style={{ background: i <= step ? "#6366F1" : "rgba(255,255,255,0.1)" }} />
          ))}
        </div>

        {/* Step 1 — Name */}
        {step === 1 && (
          <div>
            <div className="mb-8">
              <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>
                What's your name?
              </h1>
              <p style={{ color: "#71717A", fontSize: 14 }}>
                This is how you'll appear on Subhub
              </p>
            </div>

            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none mb-6"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}
              autoFocus
            />

            <button
              onClick={() => { if (name.trim()) setStep(2); }}
              disabled={!name.trim()}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold text-white transition hover:-translate-y-px disabled:opacity-40"
              style={{ background: "#6366F1", boxShadow: "0 0 24px rgba(99,102,241,0.35)" }}>
              Continue <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Step 2 — Location */}
        {step === 2 && (
          <div>
            <div className="mb-8">
              <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>
                Where are you based?
              </h1>
              <p style={{ color: "#71717A", fontSize: 14 }}>
                We'll show you deals near you
              </p>
            </div>

            <div className="space-y-2 mb-4">
              {LOCATIONS.map(loc => (
                <button key={loc} onClick={() => setLocation(loc)}
                  className="w-full flex items-center gap-3 p-4 rounded-xl border transition text-left"
                  style={{
                    background: location === loc ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.04)",
                    borderColor: location === loc ? "#6366F1" : "rgba(255,255,255,0.08)",
                    color: "#fff",
                  }}>
                  <MapPin size={16} color={location === loc ? "#818CF8" : "#52525B"} />
                  <span className="text-sm">{loc}</span>
                  {location === loc && <Check size={14} className="ml-auto" color="#818CF8" />}
                </button>
              ))}

              <button onClick={() => setLocation("custom")}
                className="w-full flex items-center gap-3 p-4 rounded-xl border transition text-left"
                style={{
                  background: location === "custom" ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.04)",
                  borderColor: location === "custom" ? "#6366F1" : "rgba(255,255,255,0.08)",
                  color: "#fff",
                }}>
                <MapPin size={16} color={location === "custom" ? "#818CF8" : "#52525B"} />
                <span className="text-sm">Enter my location</span>
              </button>

              {location === "custom" && (
                <input type="text" placeholder="e.g. Manchester, Birmingham..."
                  value={customLocation} onChange={e => setCustomLocation(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }} />
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)}
                className="flex-1 py-3.5 rounded-xl text-sm font-medium transition"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#A1A1AA" }}>
                Back
              </button>
              <button onClick={() => setStep(3)} disabled={!location || (location === "custom" && !customLocation)}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold text-white transition hover:-translate-y-px disabled:opacity-40"
                style={{ background: "#6366F1" }}>
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Interests */}
        {step === 3 && (
          <div>
            <div className="mb-8">
              <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 8 }}>
                What are you into?
              </h1>
              <p style={{ color: "#71717A", fontSize: 14 }}>
                Select all that apply — we'll personalise your feed
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {INTERESTS.map(({ key, icon: Icon, color }) => {
                const active = interests.includes(key);
                return (
                  <button key={key} onClick={() => toggleInterest(key)}
                    className="flex items-center gap-3 p-4 rounded-xl border-2 transition text-left"
                    style={{
                      background: active ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.04)",
                      borderColor: active ? "#6366F1" : "rgba(255,255,255,0.08)",
                    }}>
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: active ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.06)" }}>
                      <Icon size={18} color={active ? "#818CF8" : color} />
                    </div>
                    <span className="text-sm font-medium" style={{ color: active ? "#fff" : "#A1A1AA" }}>{key}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)}
                className="flex-1 py-3.5 rounded-xl text-sm font-medium transition"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#A1A1AA" }}>
                Back
              </button>
              <button onClick={handleComplete} disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold text-white transition hover:-translate-y-px disabled:opacity-40"
                style={{ background: interests.length > 0 ? "#16a34a" : "#6366F1", boxShadow: "0 0 24px rgba(99,102,241,0.35)" }}>
                {loading ? "Setting up..." : interests.length > 0 ? "Let's go! 🎉" : "Skip for now"} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}