import { useState } from "react";
import { X, Link, Sparkles, ChevronRight, AlertCircle, CheckCircle } from "lucide-react";
import { parseGrouponText } from "../utils/grouponParser";
import type { ParsedDeal } from "../utils/grouponParser";

interface Props {
  onImport: (deal: ParsedDeal) => void;
  onClose: () => void;
}

export function GrouponImportModal({ onImport, onClose }: Props) {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedDeal | null>(null);
  const [step, setStep] = useState<"paste" | "review">("paste");
  const [error, setError] = useState("");

  const handleAnalyse = () => {
    if (text.trim().length < 20) {
      setError("Please paste more text — at least the deal title and price.");
      return;
    }
    setError("");
    const result = parseGrouponText(text);
    setParsed(result);
    setStep("review");
  };

  const handleImport = () => {
    if (parsed) { onImport(parsed); onClose(); }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>

      <div style={{ background: "#fff", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 560, maxHeight: "85vh", overflowY: "auto", padding: 24, boxShadow: "0 -8px 40px rgba(0,0,0,0.15)" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Link size={18} color="#6366F1" />
            </div>
            <div>
              <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", margin: 0 }}>Import from Groupon</p>
              <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>Paste your listing text to auto-fill</p>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "#F5F5F5", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={16} color="#374151" />
          </button>
        </div>

        {/* Steps */}
        <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {["Paste deal text", "Review & import"].map((label, i) => (
            <div key={label} style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 20, height: 20, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: (i === 0 && step === "paste") || (i === 1 && step === "review") ? "#6366F1" : i === 0 && step === "review" ? "#16A34A" : "#E5E7EB" }}>
                {i === 0 && step === "review"
                  ? <CheckCircle size={12} color="#fff" />
                  : <span style={{ fontSize: 10, color: "#fff", fontWeight: 600 }}>{i + 1}</span>}
              </div>
              <span style={{ fontSize: 11, color: step === (i === 0 ? "paste" : "review") ? "#09090B" : "#9CA3AF", fontWeight: step === (i === 0 ? "paste" : "review") ? 500 : 400 }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Step 1 — Paste */}
        {step === "paste" && (
          <div>
            <div style={{ padding: 14, borderRadius: 12, background: "#EEF2FF", border: "1px solid #C7D2FE", marginBottom: 16 }}>
              <p style={{ fontSize: 12, color: "#4F46E5", lineHeight: 1.6, margin: 0 }}>
                <strong>How to import:</strong><br />
                1. Go to your Groupon listing page<br />
                2. Select all the deal text (title, description, price)<br />
                3. Copy and paste it below<br />
                4. We'll extract the details and suggest a monthly price
              </p>
            </div>
            <label style={{ display: "block", fontSize: 12, color: "#374151", fontWeight: 500, marginBottom: 8 }}>Paste your Groupon deal text</label>
            <textarea value={text} onChange={e => setText(e.target.value)}
              placeholder={"Example:\n\nWash, Cut & Blowdry at Inspired Hair\nWas: £56  Now: £19.95\n\nIncludes full wash, cut and blowdry with senior stylist\n• Choice of style\n• Suitable for all hair types"}
              style={{ width: "100%", height: 200, border: "1px solid #E5E7EB", borderRadius: 12, padding: 14, fontSize: 13, lineHeight: 1.6, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit", color: "#09090B" }}
              onFocus={e => (e.currentTarget as HTMLElement).style.borderColor = "#6366F1"}
              onBlur={e => (e.currentTarget as HTMLElement).style.borderColor = "#E5E7EB"} />

            {error && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, padding: "8px 12px", borderRadius: 8, background: "#FEF2F2", border: "1px solid #FECACA" }}>
                <AlertCircle size={14} color="#EF4444" />
                <p style={{ fontSize: 12, color: "#991B1B", margin: 0 }}>{error}</p>
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "1px solid #E5E7EB", background: "#fff", fontSize: 13, color: "#374151", cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={handleAnalyse} disabled={text.trim().length < 10}
                style={{ flex: 2, padding: "10px", borderRadius: 10, background: text.trim().length >= 10 ? "#6366F1" : "#E5E7EB", color: text.trim().length >= 10 ? "#fff" : "#9CA3AF", fontSize: 13, fontWeight: 500, border: "none", cursor: text.trim().length >= 10 ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Sparkles size={14} /> Analyse deal <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Review */}
        {step === "review" && parsed && (
          <div>
            <div style={{ padding: 12, borderRadius: 12, background: "#F0FDF4", border: "1px solid #BBF7D0", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <CheckCircle size={16} color="#16A34A" />
              <p style={{ fontSize: 12, color: "#15803D", margin: 0 }}>Deal analysed! All fields are editable after importing.</p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 11, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase" as any, letterSpacing: "0.05em" }}>Deal title</label>
                <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", padding: "8px 12px", background: "#F9FAFB", borderRadius: 8, margin: 0 }}>{parsed.title || "—"}</p>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 11, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase" as any, letterSpacing: "0.05em" }}>Category</label>
                <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: 99, background: "#EEF2FF", color: "#4F46E5", fontSize: 12, fontWeight: 500 }}>{parsed.category}</span>
              </div>

              {parsed.whatYouGet && (
                <div>
                  <label style={{ display: "block", fontSize: 11, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase" as any, letterSpacing: "0.05em" }}>What subscribers get</label>
                  <p style={{ fontSize: 13, color: "#374151", padding: "8px 12px", background: "#F9FAFB", borderRadius: 8, margin: 0, lineHeight: 1.5 }}>{parsed.whatYouGet}</p>
                </div>
              )}

              <div style={{ background: "#F9FAFB", borderRadius: 12, padding: 14, border: "1px solid #F0F0F0" }}>
                <p style={{ fontSize: 11, fontWeight: 500, color: "#9CA3AF", textTransform: "uppercase" as any, letterSpacing: "0.05em", marginBottom: 10 }}>Pricing analysis</p>
                {parsed.originalPrice && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "#9CA3AF" }}>Original price</span>
                    <span style={{ color: "#09090B", fontWeight: 500 }}>£{parsed.originalPrice}</span>
                  </div>
                )}
                {parsed.grouponPrice && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "#9CA3AF" }}>Groupon price</span>
                    <span style={{ color: "#09090B", fontWeight: 500 }}>£{parsed.grouponPrice}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ color: "#9CA3AF" }}>Suggested visit cap</span>
                  <span style={{ color: "#09090B", fontWeight: 500 }}>{parsed.suggestedCap}x per month</span>
                </div>
                {parsed.estimatedCostPerVisit && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "#9CA3AF" }}>Est. cost per visit</span>
                    <span style={{ color: "#09090B", fontWeight: 500 }}>£{parsed.estimatedCostPerVisit}</span>
                  </div>
                )}
                <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: 8, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: "#09090B" }}>Suggested monthly price</span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: "#6366F1" }}>£{parsed.suggestedMonthlyPrice}/mo</span>
                </div>
              </div>

              <div style={{ padding: "10px 14px", borderRadius: 10, background: "#FFFBEB", border: "1px solid #FDE68A" }}>
                <p style={{ fontSize: 12, color: "#92400E", margin: 0, lineHeight: 1.6 }}>
                  💡 <strong>{parsed.category}</strong> · {parsed.suggestedCap}x/month × £{parsed.grouponPrice} × 75% = <strong>£{parsed.suggestedMonthlyPrice}/month</strong>. Adjust anything in the form after importing.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={() => setStep("paste")} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "1px solid #E5E7EB", background: "#fff", fontSize: 13, color: "#374151", cursor: "pointer" }}>
                ← Back
              </button>
              <button onClick={handleImport}
                style={{ flex: 2, padding: "10px", borderRadius: 10, background: "#16A34A", color: "#fff", fontSize: 13, fontWeight: 500, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <CheckCircle size={14} /> Import & fill form
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
