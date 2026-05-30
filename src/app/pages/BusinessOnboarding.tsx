import { useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  Utensils, Dumbbell, Scissors, Sparkles, Package,
  ChevronRight, ChevronLeft, Check, Sun, Coffee, Moon, Star,
} from "lucide-react";
import { saveBusinessProfile } from "../utils/businessStore";
import { BusinessSearch } from "../components/BusinessSearch";
import type { BusinessSearchResult } from "../components/BusinessSearch";

// ── Types ─────────────────────────────────────────────────────────────────────
interface WizardData {
  // Step 1 — business identity
  name: string;
  address: string;
  phone: string;
  photoUrl: string;
  lat: number | null;
  lng: number | null;
  openingHours: string[];
  googleRating: number | null;
  googleTotalRatings: number | null;
  // Step 2 — type
  type: string;
  subType: "usage" | "product";
  // Step 3 — availability
  openDays: string[];
  openFrom: number;
  openTo: number;
  peakSlots: string[];
  daysOff: number;
  // Step 4 — capacity
  maxSubscribers: number;
}

const INITIAL: WizardData = {
  name: "", address: "", phone: "", photoUrl: "",
  lat: null, lng: null, openingHours: [],
  googleRating: null, googleTotalRatings: null,
  type: "", subType: "usage",
  openDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  openFrom: 9, openTo: 22, peakSlots: ["lunch", "evening"], daysOff: 0,
  maxSubscribers: 50,
};

const TOTAL_STEPS = 5;

// ── UI Helpers ────────────────────────────────────────────────────────────────
function StepBar({ current }: { current: number }) {
  return (
    <div className="flex gap-2 mb-8">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
          i + 1 < current ? "bg-green-500" : i + 1 === current ? "bg-indigo-600" : "bg-gray-200"
        }`} />
      ))}
    </div>
  );
}

function NavRow({ onBack, onNext, nextLabel = "Continue", showBack = true, disabled = false }: {
  onBack?: () => void; onNext: () => void; nextLabel?: string; showBack?: boolean; disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between mt-6">
      {showBack
        ? <Button variant="outline" onClick={onBack} className="gap-2"><ChevronLeft size={16} /> Back</Button>
        : <span />}
      <button onClick={onNext} disabled={disabled}
        className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition hover:-translate-y-px disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: "#6366F1", boxShadow: "0 0 20px rgba(99,102,241,0.3)" }}>
        {nextLabel} <ChevronRight size={15} />
      </button>
    </div>
  );
}

// ── Step 1: Find or add business ──────────────────────────────────────────────
function Step1({ data, setData, onNext }: any) {
  const [mode, setMode] = useState<"search" | "manual">("search");

  const handleSearchSelect = (biz: BusinessSearchResult) => {
    setData({
      ...data,
      name: biz.name,
      address: biz.address ?? "",
      phone: biz.phone ?? "",
      photoUrl: biz.photoUrl ?? "",
      lat: biz.lat ?? null,
      lng: biz.lng ?? null,
      openingHours: biz.openingHours ?? [],
      googleRating: biz.rating ?? null,
      googleTotalRatings: biz.totalRatings ?? null,
    });
    onNext();
  };

  if (mode === "search") {
    return (
      <BusinessSearch
        onSelect={handleSearchSelect}
        onManual={() => setMode("manual")}
      />
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">Step 1 of {TOTAL_STEPS}</p>
      <h2 className="text-2xl font-bold mb-1">Add your business</h2>
      <p className="text-gray-500 text-sm mb-5">Fill in your details manually.</p>
      <div className="space-y-4 mb-2">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Business name *</label>
          <input type="text" placeholder="e.g. The Wing House" value={data.name}
            onChange={e => setData({ ...data, name: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-400" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Address</label>
          <input type="text" placeholder="e.g. 14 Brick Lane, London E1" value={data.address}
            onChange={e => setData({ ...data, address: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-400" />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Phone number</label>
          <input type="tel" placeholder="e.g. 020 7123 4567" value={data.phone}
            onChange={e => setData({ ...data, phone: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-400" />
        </div>
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={() => setMode("search")}
          className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition">
          ← Back to search
        </button>
        <button
          onClick={() => { if (!data.name.trim()) { alert("Please enter your business name"); return; } onNext(); }}
          className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition"
          style={{ background: "#6366F1" }}>
          Continue →
        </button>
      </div>
    </div>
  );
}

// ── Step 2: Business type ─────────────────────────────────────────────────────
function Step2({ data, setData, onBack, onNext }: any) {
  const types = [
    { key: "restaurant", label: "Restaurant / Cafe", desc: "Food & drink experiences", Icon: Utensils },
    { key: "gym", label: "Gym / Fitness", desc: "Classes, training, wellness", Icon: Dumbbell },
    { key: "salon", label: "Salon / Beauty", desc: "Hair, nails, treatments", Icon: Scissors },
    { key: "experience", label: "Experience / Other", desc: "Events & services", Icon: Sparkles },
  ];

  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">Step 2 of {TOTAL_STEPS}</p>
      <h2 className="text-2xl font-bold mb-1">What type of business?</h2>
      <p className="text-gray-500 text-sm mb-5">This helps us tailor your subscription options.</p>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {types.map(({ key, label, desc, Icon }) => (
          <button key={key} onClick={() => setData({ ...data, type: key })}
            className={`p-4 rounded-xl border-2 transition text-left ${
              data.type === key ? "border-indigo-500 bg-indigo-50" : "border-gray-200 hover:border-gray-300"
            }`}>
            <Icon size={22} className={`mb-2 ${data.type === key ? "text-indigo-600" : "text-gray-400"}`} />
            <p className="font-semibold text-sm">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
          </button>
        ))}
      </div>

      <p className="text-sm font-semibold text-gray-700 mb-3">How will your subscription work?</p>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button onClick={() => setData({ ...data, subType: "usage" })}
          className={`p-4 rounded-xl border-2 transition text-left ${
            data.subType === "usage" ? "border-indigo-500 bg-indigo-50" : "border-gray-200 hover:border-gray-300"
          }`}>
          <Sparkles size={18} className={`mb-2 ${data.subType === "usage" ? "text-indigo-600" : "text-gray-400"}`} />
          <p className="font-semibold text-sm">Visit-based</p>
          <p className="text-xs text-gray-400 mt-0.5">Customers book visits or sessions</p>
        </button>
        <button onClick={() => setData({ ...data, subType: "product" })}
          className={`p-4 rounded-xl border-2 transition text-left ${
            data.subType === "product" ? "border-indigo-500 bg-indigo-50" : "border-gray-200 hover:border-gray-300"
          }`}>
          <Package size={18} className={`mb-2 ${data.subType === "product" ? "text-indigo-600" : "text-gray-400"}`} />
          <p className="font-semibold text-sm">Product-based</p>
          <p className="text-xs text-gray-400 mt-0.5">Recurring supply or deliveries</p>
        </button>
      </div>

      <NavRow onBack={onBack} onNext={() => {
        if (!data.type) { alert("Please select a business type"); return; }
        onNext();
      }} />
    </div>
  );
}

// ── Step 3: Availability ──────────────────────────────────────────────────────
const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PEAK_OPTIONS = [
  { key: "morning", label: "Morning", desc: "8am – 12pm", Icon: Sun },
  { key: "lunch", label: "Lunch", desc: "12pm – 3pm", Icon: Coffee },
  { key: "evening", label: "Evening", desc: "5pm – 9pm", Icon: Star },
  { key: "late", label: "Late night", desc: "9pm – close", Icon: Moon },
];
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6);
const fmtHour = (h: number) => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "pm" : "am"}`;

function Step3({ data, setData, onBack, onNext }: any) {
  const toggleDay = (day: string) => {
    if (data.openDays.includes(day)) {
      if (data.openDays.length === 1) return;
      setData({ ...data, openDays: data.openDays.filter((d: string) => d !== day) });
    } else {
      setData({ ...data, openDays: [...data.openDays, day] });
    }
  };

  const togglePeak = (slot: string) => {
    if (data.peakSlots.includes(slot))
      setData({ ...data, peakSlots: data.peakSlots.filter((s: string) => s !== slot) });
    else
      setData({ ...data, peakSlots: [...data.peakSlots, slot] });
  };

  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">Step 3 of {TOTAL_STEPS}</p>
      <h2 className="text-2xl font-bold mb-1">When are you open?</h2>
      <p className="text-gray-500 text-sm mb-5">
        {data.openingHours?.length > 0
          ? "We've pre-filled your hours from your listing. Adjust if needed."
          : "Set your typical opening days and hours."}
      </p>

      <label className="block text-sm text-gray-600 mb-2">Open days</label>
      <div className="grid grid-cols-7 gap-1.5 mb-5">
        {ALL_DAYS.map(day => (
          <button key={day} onClick={() => toggleDay(day)}
            className={`py-2.5 rounded-lg border-2 text-xs font-semibold transition ${
              data.openDays.includes(day)
                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                : "border-gray-200 text-gray-400 hover:border-gray-300"
            }`}>
            {day}
          </button>
        ))}
      </div>

      <label className="block text-sm text-gray-600 mb-2">Opening hours</label>
      <div className="flex items-center gap-3 mb-5">
        <select value={data.openFrom}
          onChange={e => setData({ ...data, openFrom: parseInt(e.target.value) })}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-400">
          {HOURS.map(h => <option key={h} value={h}>{fmtHour(h)}</option>)}
        </select>
        <span className="text-gray-400 text-sm">to</span>
        <select value={data.openTo}
          onChange={e => setData({ ...data, openTo: parseInt(e.target.value) })}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-400">
          {HOURS.map(h => <option key={h} value={h}>{fmtHour(h)}</option>)}
        </select>
      </div>

      <label className="block text-sm text-gray-600 mb-2">Your busiest times</label>
      <div className="grid grid-cols-2 gap-3 mb-5">
        {PEAK_OPTIONS.map(({ key, label, desc, Icon }) => (
          <button key={key} onClick={() => togglePeak(key)}
            className={`p-3 rounded-xl border-2 transition text-left ${
              data.peakSlots.includes(key)
                ? "border-indigo-500 bg-indigo-50"
                : "border-gray-200 hover:border-gray-300"
            }`}>
            <div className="flex items-center gap-2 mb-0.5">
              <Icon size={13} className={data.peakSlots.includes(key) ? "text-indigo-600" : "text-gray-400"} />
              <p className="font-semibold text-sm">{label}</p>
            </div>
            <p className="text-xs text-gray-400">{desc}</p>
          </button>
        ))}
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm text-gray-600">Typical days off per month</label>
          <span className="text-sm font-semibold text-indigo-600">{data.daysOff} days</span>
        </div>
        <input type="range" min={0} max={10} step={1} value={data.daysOff}
          onChange={e => setData({ ...data, daysOff: parseInt(e.target.value) })}
          className="w-full accent-indigo-600" />
      </div>

      <NavRow onBack={onBack} onNext={onNext} />
    </div>
  );
}

// ── Step 4: Capacity ──────────────────────────────────────────────────────────
function Step4({ data, setData, onBack, onNext }: any) {
  const openDays = Math.round((data.openDays.length / 7) * 30) - data.daysOff;
  const hours = data.openTo - data.openFrom;

  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">Step 4 of {TOTAL_STEPS}</p>
      <h2 className="text-2xl font-bold mb-1">How many subscribers?</h2>
      <p className="text-gray-500 text-sm mb-5">
        Set a comfortable limit across all your subscription deals. You can always change this later.
      </p>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm text-gray-600">Maximum subscribers</label>
          <span className="text-2xl font-bold text-indigo-600">{data.maxSubscribers}</span>
        </div>
        <input type="range" min={10} max={500} step={5} value={data.maxSubscribers}
          onChange={e => setData({ ...data, maxSubscribers: parseInt(e.target.value) })}
          className="w-full accent-indigo-600" />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>10</span><span>500</span>
        </div>
      </div>

      {/* Simple summary */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-4">
        <p className="text-sm text-indigo-800 leading-relaxed">
          You're open <strong>{data.openDays.length} days/week</strong> for <strong>{hours} hours/day</strong> — that's roughly <strong>{openDays} trading days/month</strong>. With <strong>{data.maxSubscribers} max subscribers</strong> across all your deals, you're in full control of your capacity.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { label: "Trading days", val: `${openDays}/mo` },
          { label: "Hours/day", val: `${hours}hrs` },
          { label: "Max subs", val: data.maxSubscribers },
        ].map(({ label, val }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className="text-base font-bold text-gray-800">{val}</p>
          </div>
        ))}
      </div>

      <NavRow onBack={onBack} onNext={onNext} />
    </div>
  );
}

// ── Step 5: Review & complete ─────────────────────────────────────────────────
const TYPE_LABELS: Record<string, string> = {
  restaurant: "Restaurant / Cafe",
  gym: "Gym / Fitness",
  salon: "Salon / Beauty",
  experience: "Experience / Other",
};

function Step5({ data, onBack, onComplete }: any) {
  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">Step 5 of {TOTAL_STEPS}</p>
      <h2 className="text-2xl font-bold mb-1">You're all set! 🎉</h2>
      <p className="text-gray-500 text-sm mb-5">Review your business profile before going live.</p>

      {/* Photo */}
      {data.photoUrl && (
        <div className="rounded-2xl overflow-hidden mb-4 h-36">
          <img src={data.photoUrl} alt={data.name} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Summary card */}
      <Card className="p-5 mb-5">
        {[
          ["Business", data.name || "—"],
          ["Address", data.address || "—"],
          ["Phone", data.phone || "—"],
          ["Type", TYPE_LABELS[data.type] || "—"],
          ["Model", data.subType === "usage" ? "Visit-based" : "Product-based"],
          ["Open days", data.openDays.join(", ")],
          ["Hours", `${fmtHour(data.openFrom)} – ${fmtHour(data.openTo)}`],
          ["Peak times", data.peakSlots.length > 0 ? data.peakSlots.join(", ") : "Not set"],
          ["Max subscribers", `${data.maxSubscribers}`],
          ...(data.googleRating ? [["Google rating", `⭐ ${data.googleRating} (${data.googleTotalRatings?.toLocaleString()} reviews)`]] : []),
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between py-2 border-b border-gray-100 last:border-0 text-sm">
            <span className="text-gray-400">{k}</span>
            <span className="font-semibold text-right max-w-[60%] text-gray-800">{v}</span>
          </div>
        ))}
      </Card>

      <p className="text-xs text-gray-400 mb-5 text-center">
        After setup you'll go to your dashboard where you can create subscription deals with full pricing and profit analysis.
      </p>

      <button onClick={onComplete}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-base font-semibold text-white transition hover:-translate-y-px"
        style={{ background: "#16a34a", boxShadow: "0 0 24px rgba(22,163,74,0.3)" }}>
        <Check size={18} /> Complete Setup & Go to Dashboard
      </button>

      <div className="mt-3">
        <Button variant="outline" onClick={onBack} className="gap-2">
          <ChevronLeft size={16} /> Back & edit
        </Button>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function BusinessOnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<WizardData>(INITIAL);

  const next = () => setStep(s => Math.min(s + 1, TOTAL_STEPS));
  const back = () => setStep(s => Math.max(s - 1, 1));

  const handleComplete = () => {
    saveBusinessProfile({
      name: data.name,
      address: data.address,
      phone: data.phone,
      photoUrl: data.photoUrl,
      lat: data.lat,
      lng: data.lng,
      googleRating: data.googleRating,
      googleTotalRatings: data.googleTotalRatings,
      type: data.type,
      subType: data.subType,
      spend: 0,
      costPerVisit: 0,
      freq: 0,
      expectedUsageRate: 0.7,
      noShowRate: 0.15,
      openDays: data.openDays,
      openFrom: data.openFrom,
      openTo: data.openTo,
      peakSlots: data.peakSlots,
      daysOff: data.daysOff,
      platformFee: 12,
    });
    navigate("/business");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pb-24" style={{ background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)" }}>
      <Card className="w-full max-w-xl p-8">
        <div className="flex items-center gap-2 mb-6">
          <div style={{ width: 28, height: 28, background: "linear-gradient(135deg,#6366F1,#8B5CF6)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>S</span>
          </div>
          <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.01em" }}>SubHub for Business</span>
        </div>

        <StepBar current={step} />

        {step === 1 && <Step1 data={data} setData={setData} onNext={next} />}
        {step === 2 && <Step2 data={data} setData={setData} onBack={back} onNext={next} />}
        {step === 3 && <Step3 data={data} setData={setData} onBack={back} onNext={next} />}
        {step === 4 && <Step4 data={data} setData={setData} onBack={back} onNext={next} />}
        {step === 5 && <Step5 data={data} onBack={back} onComplete={handleComplete} />}
      </Card>
    </div>
  );
}
