
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import FindMyStyle from "./pages/FindMyStyle.jsx";
import Favorites from "./pages/Favorites.jsx";
import Celebrities from "./pages/Celebrities.jsx";
import Hairstyles from "./pages/Hairstyles.jsx";
import BeardStyles from "./pages/BeardStyles.jsx";
import FaceShapeGuide from "./pages/FaceShapeGuide.jsx";
import StyleGuideDetail from "./pages/StyleGuideDetail.jsx";
import Disclaimer from "./pages/Disclaimer.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import Terms from "./pages/Terms.jsx";
import NotFound from "./pages/NotFound.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { PremiumProvider } from "./context/PremiumContext.jsx";
import AppDialogs from "./components/AppDialogs.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PremiumProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<FindMyStyle />} />
              <Route path="find-my-style" element={<FindMyStyle />} />
              <Route path="recommendations" element={<FindMyStyle />} />
              <Route path="hairstyles" element={<Hairstyles />} />
              <Route
                path="hairstyles/:slug"
                element={<StyleGuideDetail type="hairstyle" />}
              />
              <Route path="beard-styles" element={<BeardStyles />} />
              <Route
                path="beard-styles/:slug"
                element={<StyleGuideDetail type="beard" />}
              />
              <Route path="face-shapes" element={<FaceShapeGuide />} />
              <Route path="celebrities" element={<Celebrities />} />
              <Route path="favorites" element={<Favorites />} />
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy-policy" element={<PrivacyPolicy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="disclaimer" element={<Disclaimer />} />
              <Route
                path="face-shape"
                element={<Navigate to="/face-shapes" replace />}
              />
              <Route
                path="photo-analysis"
                element={<Navigate to="/" replace />}
              />
              <Route
                path="barber-instructions"
                element={<Navigate to="/hairstyles" replace />}
              />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          <AppDialogs />
        </PremiumProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
