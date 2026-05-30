import { useState, useRef, useEffect, useCallback } from "react";
import { Search, MapPin, Star, ChevronRight, Plus, X, Loader2 } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface BusinessSearchResult {
  placeId: string;
  name: string;
  address: string;
  phone?: string;
  rating?: number;
  totalRatings?: number;
  photoUrl?: string;
  category?: string;
  openingHours?: string[];
  lat?: number;
  lng?: number;
  priceLevel?: number;
}

interface Props {
  onSelect: (business: BusinessSearchResult) => void;
  onManual: () => void;
}

// ── Google Maps loader ────────────────────────────────────────────────────────
declare global {
  interface Window {
    google: typeof google;
    initGoogleMaps?: () => void;
  }
}

let mapsLoaded = false;
let mapsLoading = false;
const mapsCallbacks: Array<() => void> = [];

function loadGoogleMaps(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (mapsLoaded && window.google?.maps?.places) { resolve(); return; }
    mapsCallbacks.push(resolve);
    if (mapsLoading) return;
    mapsLoading = true;
    window.initGoogleMaps = () => {
      mapsLoaded = true;
      mapsLoading = false;
      mapsCallbacks.forEach(cb => cb());
      mapsCallbacks.length = 0;
    };
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=initGoogleMaps`;
    script.async = true;
    script.defer = true;
    script.onerror = () => reject(new Error("Failed to load"));
    document.head.appendChild(script);
  });
}

function priceLabel(level?: number): string {
  if (!level) return "";
  return "£".repeat(level);
}

// ── Component ─────────────────────────────────────────────────────────────────
export function BusinessSearch({ onSelect, onManual }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BusinessSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState("");
  const [apiReady, setApiReady] = useState(false);
  const [selected, setSelected] = useState<BusinessSearchResult | null>(null);

  const serviceRef = useRef<any>(null);
  const mapDivRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
  const key = import.meta.env.VITE_GOOGLE_PLACES_KEY ?? "";
  console.log("Google Places key:", key ? "found ✅" : "missing ❌");
  console.log("Key length:", key.length);

    loadGoogleMaps(key)
      .then(() => {
        if (!mapDivRef.current) return;
        const map = new window.google.maps.Map(mapDivRef.current, {
          center: { lat: 51.5074, lng: -0.1278 },
          zoom: 12,
        });
        serviceRef.current = new window.google.maps.places.PlacesService(map);
        setApiReady(true);
      })
      .catch(() => setError("Search unavailable. Please add your business manually."));
  }, []);

  const doSearch = useCallback((q: string) => {
    if (!q.trim() || !serviceRef.current) return;
    setLoading(true);
    setError("");
    setResults([]);

    serviceRef.current.textSearch(
      {
        query: q,
        location: new window.google.maps.LatLng(51.5074, -0.1278),
        radius: 50000,
      },
      (res: any, status: any) => {
        setLoading(false);
        if (status === "OK" && res) {
          setResults(
            res.slice(0, 6).map((p: any) => ({
              placeId: p.place_id ?? "",
              name: p.name ?? "",
              address: p.formatted_address ?? "",
              rating: p.rating,
              totalRatings: p.user_ratings_total,
              category: p.types?.[0]?.replace(/_/g, " "),
              lat: p.geometry?.location?.lat(),
              lng: p.geometry?.location?.lng(),
              priceLevel: p.price_level,
              photoUrl: p.photos?.[0]?.getUrl({ maxWidth: 400, maxHeight: 300 }),
            }))
          );
        } else if (status !== "ZERO_RESULTS") {
          setError("Search failed. Try again or add your business manually.");
        }
      }
    );
  }, []);

  const handleInput = (val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.length < 2) { setResults([]); return; }
    debounceRef.current = setTimeout(() => doSearch(val), 500);
  };

  const handleSelect = (biz: BusinessSearchResult) => {
    if (!serviceRef.current) return;
    setLoadingDetails(true);

    serviceRef.current.getDetails(
      {
        placeId: biz.placeId,
        fields: [
          "name", "formatted_address", "formatted_phone_number",
          "rating", "user_ratings_total", "photos", "types",
          "opening_hours", "geometry", "price_level",
        ],
      },
      (place: any, status: any) => {
        setLoadingDetails(false);
        if (status === "OK" && place) {
          setSelected({
            placeId: biz.placeId,
            name: place.name ?? biz.name,
            address: place.formatted_address ?? biz.address,
            phone: place.formatted_phone_number,
            rating: place.rating,
            totalRatings: place.user_ratings_total,
            category: place.types?.[0]?.replace(/_/g, " "),
            openingHours: place.opening_hours?.weekday_text,
            lat: place.geometry?.location?.lat(),
            lng: place.geometry?.location?.lng(),
            priceLevel: place.price_level,
            photoUrl: place.photos?.[0]?.getUrl({ maxWidth: 800, maxHeight: 400 }),
          });
        } else {
          setSelected(biz);
        }
      }
    );
  };

  // ── Confirmation ──────────────────────────────────────────────────────────
  if (selected) {
    return (
      <div>
        <p className="text-sm text-gray-500 mb-1">Step 1 of 7</p>
        <h2 className="text-2xl font-bold mb-1">Is this your business?</h2>
        <p className="text-gray-500 text-sm mb-5">Confirm your details before we set up your profile.</p>

        <div className="rounded-2xl border border-gray-100 overflow-hidden mb-5">
          {selected.photoUrl && (
            <img src={selected.photoUrl} alt={selected.name} className="w-full h-40 object-cover" />
          )}
          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-bold">{selected.name}</h3>
              {selected.priceLevel && (
                <span className="text-sm text-gray-400 font-medium">{priceLabel(selected.priceLevel)}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
              <MapPin size={13} /><span>{selected.address}</span>
            </div>
            {selected.rating && (
              <div className="flex items-center gap-1.5 text-sm mb-2">
                <Star size={13} className="fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{selected.rating}</span>
                <span className="text-gray-400">({selected.totalRatings?.toLocaleString()} reviews)</span>
              </div>
            )}
            {selected.phone && <p className="text-sm text-gray-500 mb-2">📞 {selected.phone}</p>}
            {selected.category && (
              <span className="inline-block text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-full capitalize">
                {selected.category}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => setSelected(null)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition">
            <X size={15} /> Not this one
          </button>
          <button onClick={() => onSelect(selected)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition hover:-translate-y-px"
            style={{ background: "#6366F1", boxShadow: "0 0 20px rgba(99,102,241,0.3)" }}>
            Yes, that's us <ChevronRight size={15} />
          </button>
        </div>
      </div>
    );
  }

  // ── Search ────────────────────────────────────────────────────────────────
  return (
    <div>
      <div ref={mapDivRef} style={{ display: "none", width: 1, height: 1 }} />

      <p className="text-sm text-gray-500 mb-1">Step 1 of 7</p>
      <h2 className="text-2xl font-bold mb-1">Find your business</h2>
      <p className="text-gray-500 text-sm mb-5">Search for your business to auto-fill your profile instantly.</p>

      <div className="relative mb-4">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          {loading
            ? <Loader2 size={16} className="text-gray-400 animate-spin" />
            : <Search size={16} className="text-gray-400" />}
        </div>
        <input
          type="text"
          placeholder="Search your business name..."
          value={query}
          onChange={e => handleInput(e.target.value)}
          disabled={!apiReady && !error}
          className="w-full pl-9 pr-9 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
        />
        {query && (
          <button onClick={() => { setQuery(""); setResults([]); }}
            className="absolute right-3 top-1/2 -translate-y-1/2">
            <X size={15} className="text-gray-400" />
          </button>
        )}
      </div>

      {error && <p className="text-sm text-red-500 mb-3">{error}</p>}

      {loadingDetails && (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-400">
          <Loader2 size={16} className="animate-spin" />
          Loading business details...
        </div>
      )}

      {!loadingDetails && results.length > 0 && (
        <div className="space-y-2 mb-5">
          {results.map(biz => (
            <button key={biz.placeId} onClick={() => handleSelect(biz)}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition text-left group">
              {biz.photoUrl ? (
                <img src={biz.photoUrl} alt={biz.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                  <MapPin size={18} className="text-gray-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 truncate">{biz.name}</p>
                <p className="text-xs text-gray.500 truncate mt-0.5">{biz.address}</p>
                {biz.rating && (
                  <div className="flex items-center gap-1 mt-1">
                    <Star size={11} className="fill-yellow-400 text-yellow-400" />
                    <span className="text-xs font-medium">{biz.rating}</span>
                    <span className="text-xs text-gray-400">({biz.totalRatings?.toLocaleString()})</span>
                  </div>
                )}
              </div>
              <ChevronRight size={15} className="text-gray-300 group-hover:text-indigo-400 transition shrink-0" />
            </button>
          ))}
        </div>
      )}

      {!loading && !loadingDetails && query.length >= 2 && results.length === 0 && !error && (
        <div className="text-center py-6 text-sm text-gray-400 mb-4">
          No results found for "{query}"
        </div>
      )}

      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-gray-100" />
        <span className="text-xs text-gray-400">or</span>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      <button onClick={onManual}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition">
        <Plus size={15} /> Add my business manually
      </button>
    </div>
  );
}