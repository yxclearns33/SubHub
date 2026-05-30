import { useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { categories } from "../data/deals";
import { MapPin, Utensils, Scissors, Car, Dumbbell, PartyPopper, Gem, Home as HomeIcon } from "lucide-react";

const categoryIcons: Record<string, any> = {
  "Food & Drink": Utensils,
  "Beauty & Grooming": Scissors,
  "Automotive": Car,
  "Fitness & Wellness": Dumbbell,
  "Nightlife & Entertainment": PartyPopper,
  "Luxury Experiences": Gem,
  "Home & Services": HomeIcon,
};

export function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [location, setLocation] = useState("");

  const handleCategoryToggle = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const handleComplete = () => {
    localStorage.setItem("onboardingComplete", "true");
    localStorage.setItem("userCategories", JSON.stringify(selectedCategories));
    localStorage.setItem("userLocation", location);
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-600 p-4">
      <Card className="w-full max-w-2xl p-8">
        {step === 1 && (
          <div>
            <h1 className="text-3xl mb-2">Welcome! 👋</h1>
            <p className="text-gray-600 mb-8">
              Let's personalize your experience. What are you interested in?
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
              {categories.map((cat) => {
                const Icon = categoryIcons[cat.name] || Utensils;
                const isSelected = selectedCategories.includes(cat.name);

                return (
                  <button
                    key={cat.name}
                    onClick={() => handleCategoryToggle(cat.name)}
                    className={`p-4 rounded-lg border-2 transition text-left ${
                      isSelected
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Icon className={`mb-2 ${isSelected ? "text-blue-600" : "text-gray-600"}`} size={24} />
                    <p className="font-semibold text-sm">{cat.name}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                {selectedCategories.length} selected
              </p>
              <Button
                onClick={() => setStep(2)}
                disabled={selectedCategories.length === 0}
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="text-3xl mb-2">Where are you based? 📍</h1>
            <p className="text-gray-600 mb-8">
              We'll show you deals near you
            </p>

            <div className="space-y-4 mb-8">
              <button
                onClick={() => setLocation("Shoreditch, London")}
                className={`w-full p-4 rounded-lg border-2 transition text-left flex items-center gap-3 ${
                  location === "Shoreditch, London"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <MapPin className="text-blue-600" size={20} />
                <div>
                  <p className="font-semibold">Shoreditch, London</p>
                  <p className="text-sm text-gray-600">East London</p>
                </div>
              </button>

              <button
                onClick={() => setLocation("Camden, London")}
                className={`w-full p-4 rounded-lg border-2 transition text-left flex items-center gap-3 ${
                  location === "Camden, London"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <MapPin className="text-blue-600" size={20} />
                <div>
                  <p className="font-semibold">Camden, London</p>
                  <p className="text-sm text-gray-600">North London</p>
                </div>
              </button>

              <button
                onClick={() => setLocation("Canary Wharf, London")}
                className={`w-full p-4 rounded-lg border-2 transition text-left flex items-center gap-3 ${
                  location === "Canary Wharf, London"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <MapPin className="text-blue-600" size={20} />
                <div>
                  <p className="font-semibold">Canary Wharf, London</p>
                  <p className="text-sm text-gray-600">East London</p>
                </div>
              </button>

              <button
                onClick={() => setLocation("Custom Location")}
                className={`w-full p-4 rounded-lg border-2 transition text-left flex items-center gap-3 ${
                  location === "Custom Location"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <MapPin className="text-blue-600" size={20} />
                <div>
                  <p className="font-semibold">Enter custom location</p>
                </div>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={() => setStep(3)} disabled={!location}>
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl mb-2">You're all set! 🎉</h1>
            <p className="text-gray-600 mb-8">
              Start exploring deals tailored to your interests
            </p>

            <div className="bg-blue-50 p-6 rounded-lg mb-8">
              <h3 className="font-semibold mb-3">Your Preferences</h3>
              <div className="flex flex-wrap gap-2 mb-4 justify-center">
                {selectedCategories.map((cat) => (
                  <Badge key={cat}>{cat}</Badge>
                ))}
              </div>
              <p className="text-sm text-gray-600">📍 {location}</p>
            </div>

            <Button onClick={handleComplete} size="lg" className="w-full">
              Start Exploring
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
