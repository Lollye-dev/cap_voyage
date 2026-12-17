import React from "react";
import ReactDOM from "react-dom/client";

import "./styles/reset.css";
import "./styles/global.css";
import App from "./App.tsx";

const container = document.getElementById("root");

if (!container) {
  throw new Error("Impossible de trouver l'élément root dans le HTML");
}

const root = ReactDOM.createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
