
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import FindMyStyle from "./pages/FindMyStyle.jsx";
import Favorites from "./pages/Favorites.jsx";
import Celebrities from "./pages/Celebrities.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import Terms from "./pages/Terms.jsx";
import NotFound from "./pages/NotFound.jsx";
// import StyleMyLookPremium from "./components/StyleMyLookPremium.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<FindMyStyle />} />
          <Route path="find-my-style" element={<FindMyStyle />} />
          <Route path="recommendations" element={<FindMyStyle />} />
          <Route path="celebrities" element={<Celebrities />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<Terms />} />
{/* 
          <Route
            path="premium-preview"
            element={<StyleMyLookPremium />}
          /> */}

          <Route path="face-shape" element={<Navigate to="/" replace />} />
          <Route path="photo-analysis" element={<Navigate to="/" replace />} />
          <Route path="hairstyles" element={<Navigate to="/" replace />} />
          <Route path="hairstyles/:id" element={<Navigate to="/" replace />} />
          <Route path="beard-styles" element={<Navigate to="/" replace />} />
          <Route
            path="beard-styles/:id"
            element={<Navigate to="/" replace />}
          />
          <Route
            path="barber-instructions"
            element={<Navigate to="/" replace />}
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
