import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import App from "./App.jsx";

const raiz = document.getElementById("app");
const dados = JSON.parse(document.getElementById("dados").textContent);

createRoot(raiz).render(
  // Quem pede menos movimento no sistema recebe a página sem as animações.
  <MotionConfig reducedMotion="user">
    <App dados={dados} base={raiz.dataset.base} />
  </MotionConfig>
);
