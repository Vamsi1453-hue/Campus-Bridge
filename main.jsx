import React from "react";
import { createRoot } from "react-dom/client";
import PlacementDashboard from "./PlacementDashboard.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PlacementDashboard />
  </React.StrictMode>,
);
