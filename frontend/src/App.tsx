import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Home";
import Collection from "./pages/Collection";
import NotFound from "./pages/NotFound";
import UploadPage from "./components/UploadImage";
import ResultsPage from "./pages/Results";
import FavouritesPage from "./pages/Favourites";
import LoginPage from "./pages/Login";
import Navigation from "./components/Navigation";
import AdminLayout from "./components/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAnalysisPage from "./pages/admin/AnalysisPage";
import AdminJewelleryPage from "./pages/admin/JewelleryPage";
import AdminFavouritesAnalyticsPage from "./pages/admin/FavouritesAnalyticsPage";
import AdminHelpdeskPage from "./pages/admin/HelpdeskPage";
import AdminProfile from "./pages/admin/AdminProfile";
import ProfilePage from "./pages/Profile";
import HelpDesk from "./pages/HelpDesk";
import { AuthProvider } from "./contexts/AuthContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Admin routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="analysis" element={<AdminAnalysisPage />} />
              <Route path="jewellery" element={<AdminJewelleryPage />} />
              <Route path="favourites" element={<AdminFavouritesAnalyticsPage />} />
              <Route path="helpdesk" element={<AdminHelpdeskPage />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>

            {/* Public routes */}
            <Route
              path="*"
              element={
                <>
                  <Navigation />
                  <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/collection" element={<Collection />} />
                    <Route path="/upload" element={<UploadPage />} />
                    <Route path="/results" element={<ResultsPage />} />
                    <Route path="/favourites" element={<FavouritesPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/helpdesk" element={<HelpDesk />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </>
              }
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
