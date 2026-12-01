import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { WellnessProvider } from "./store.jsx";
import App from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <WellnessProvider>
        <App />
      </WellnessProvider>
    </BrowserRouter>
  </StrictMode>
);
