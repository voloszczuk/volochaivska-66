import { createFileRoute } from "@tanstack/react-router";
import { GameApp, GameBoundary } from "@/components/GameApp";

function Page() {
  return (
    <GameBoundary>
      <GameApp />
    </GameBoundary>
  );
}

export const Route = createFileRoute("/")({ component: Page });
