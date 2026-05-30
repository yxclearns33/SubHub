import { BrowserRouter, Routes, Route } from "react-router";
import { TopNav } from "./components/TopNav";
import { BottomNav } from "./components/BottomNav";
import { AuthProvider } from "./utils/AuthContext";
import { ProtectedRoute, BusinessRoute } from "./components/ProtectedRoute";
import { Toaster } from "./components/ui/sonner";

import { HomePage } from "./pages/Home";
import { LoginPage } from "./pages/Login";
import { RoleSelectPage } from "./pages/RoleSelect";
import { SetupProfilePage } from "./pages/SetupProfile";
import { ExplorePage } from "./pages/Explore";
import { DealDetailPage } from "./pages/DealDetail";
import { SubscriptionsPage } from "./pages/Subscriptions";
import { EarningsPage } from "./pages/Earnings";
import { ProfilePage } from "./pages/Profile";
import { PaymentMethodsPage } from "./pages/PaymentMethods";
import { WalletPage } from "./pages/Wallet";
import { CheckoutPage } from "./pages/Checkout";
import { BookingPage } from "./pages/Booking";
import { BusinessOnboardingPage } from "./pages/BusinessOnboarding";
import { BusinessDashboardPage } from "./pages/BusinessDashboard";
import { CreateDealPage } from "./pages/CreateDeal";
import { BusinessProfilePage } from "./pages/BusinessProfile";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ minHeight: "100vh", background: "#F7F7F7" }}>
          <TopNav />
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/role-select" element={<RoleSelectPage />} />
            <Route path="/setup-profile" element={<SetupProfilePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/deal/:id" element={<DealDetailPage />} />
            <Route path="/business/onboarding" element={<BusinessOnboardingPage />} />
            <Route path="/business/profile/:id" element={<BusinessProfilePage />} />

            {/* Protected */}
            <Route path="/subscriptions" element={<ProtectedRoute><SubscriptionsPage /></ProtectedRoute>} />
            <Route path="/earnings" element={<ProtectedRoute><EarningsPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/payment-methods" element={<ProtectedRoute><PaymentMethodsPage /></ProtectedRoute>} />
            <Route path="/wallet" element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />
            <Route path="/checkout/:id" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/booking/:id" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />

            {/* Business */}
            <Route path="/business" element={<BusinessRoute><BusinessDashboardPage /></BusinessRoute>} />
            <Route path="/business/create-deal" element={<BusinessRoute><CreateDealPage /></BusinessRoute>} />
          </Routes>
          <BottomNav />
          <Toaster />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}