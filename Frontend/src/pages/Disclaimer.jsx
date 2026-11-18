import React from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import "../styles/content-pages.css";

export default function Disclaimer() {
  return (
    <main className="content-page">
      <Seo
        title="Disclaimer | StyleMyLook"
        description="StyleMyLook provides general grooming guidance, not professional or medical advice."
        path="/disclaimer"
      />
      <div className="content-container content-legal">
        <span className="content-eyebrow">Important</span>
        <h1 className="content-title">Disclaimer</h1>
        <div className="content-legal-copy">
          <p>
            StyleMyLook provides general hairstyle, beard, and grooming guidance
            for informational purposes only. Recommendations are not medical,
            dermatological, or professional advice.
          </p>
          <p>
            Face-shape estimates and style matches are approximate. Hair texture,
            density, growth pattern, hairline, skin sensitivity, and personal
            preference can change what works best. A qualified barber or stylist
            should confirm the final approach in person.
          </p>
          <p>
            We do not guarantee a particular result, product performance, or
            suitability for your specific hair or skin. Use the tool at your own
            discretion and stop any product or treatment that causes irritation.
          </p>
          <p>
            Some guides may reference third-party products or techniques. Those
            references are general and do not constitute an endorsement.
          </p>
        </div>
        <div className="content-actions">
          <Link className="content-btn content-btn-primary" to="/">
            Back to the consultation
          </Link>
          <Link className="content-btn content-btn-ghost" to="/privacy-policy">
            Privacy Policy
          </Link>
          <Link className="content-btn content-btn-ghost" to="/terms">
            Terms of Use
          </Link>
        </div>
      </div>
    </main>
  );
}
