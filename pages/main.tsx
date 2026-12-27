import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GameApp, GameBoundary } from "@/components/GameApp";
import "@/styles.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <GameBoundary>
        <GameApp />
      </GameBoundary>
    </StrictMode>,
  );
}
