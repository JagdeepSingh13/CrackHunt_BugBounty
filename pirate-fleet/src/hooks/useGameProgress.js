import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

/**
 * Shared hook for level-aware game logic. Provides the current level id, helpers
 * to persist progress to the backend, and utilities for navigation.
 */
const useGameProgress = (fallbackLevel = 1) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const parsed = Number.parseInt(id, 10);
  const currentLevel = Number.isFinite(parsed) ? parsed : fallbackLevel;

  const updateProgress = useCallback(
    async ({ completionTime = 0, moves = 0, score = 0, isCompleted = true } = {}) => {
      try {
        await api.post("/games/update-progress", {
          levelId: currentLevel,
          completionTime,
          moves,
          score,
          isCompleted,
        });
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("Failed to update game progress", error);
        }
      }
    },
    [currentLevel]
  );

  const goToNextLevel = useCallback(() => {
    navigate(`/game/${currentLevel + 1}`);
  }, [navigate, currentLevel]);

  const goBackToMap = useCallback(() => {
    navigate("/games");
  }, [navigate]);

  return {
    currentLevel,
    updateProgress,
    goToNextLevel,
    goBackToMap,
  };
};

export default useGameProgress;
