"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_PRESET_ID,
  applyPreset,
  clampParam,
  clampSpring,
  matchPresetId,
  type FeelMode,
  type SpringParams,
  type SpringPresetId,
} from "@/lib/spring";
import type { DemoId } from "@/lib/code-snippet";

type SpringContextValue = {
  spring: SpringParams;
  mode: FeelMode;
  presetId: SpringPresetId | null;
  activeDemo: DemoId;
  setActiveDemo: (id: DemoId) => void;
  setParam: (key: keyof SpringParams, value: number) => void;
  selectPreset: (id: SpringPresetId) => void;
  reset: () => void;
};

const SpringContext = createContext<SpringContextValue | null>(null);

export function SpringProvider({ children }: { children: ReactNode }) {
  const initial = applyPreset(DEFAULT_PRESET_ID);
  const [spring, setSpring] = useState<SpringParams>(initial.spring);
  const [mode, setMode] = useState<FeelMode>(initial.mode);
  const [presetId, setPresetId] = useState<SpringPresetId | null>(
    initial.presetId,
  );
  const [activeDemo, setActiveDemo] = useState<DemoId>("expandable-card");

  const setParam = useCallback(
    (key: keyof SpringParams, value: number) => {
      const next = clampSpring({ ...spring, [key]: clampParam(key, value) });
      setSpring(next);
      setMode("spring");
      setPresetId(matchPresetId("spring", next));
    },
    [spring],
  );

  const selectPreset = useCallback((id: SpringPresetId) => {
    const applied = applyPreset(id);
    setSpring(applied.spring);
    setMode(applied.mode);
    setPresetId(applied.presetId);
  }, []);

  const reset = useCallback(() => {
    const applied = applyPreset(DEFAULT_PRESET_ID);
    setSpring(applied.spring);
    setMode(applied.mode);
    setPresetId(applied.presetId);
  }, []);

  const value = useMemo(
    () => ({
      spring,
      mode,
      presetId,
      activeDemo,
      setActiveDemo,
      setParam,
      selectPreset,
      reset,
    }),
    [spring, mode, presetId, activeDemo, setParam, selectPreset, reset],
  );

  return (
    <SpringContext.Provider value={value}>{children}</SpringContext.Provider>
  );
}

export function useSpringFeel() {
  const context = useContext(SpringContext);
  if (!context) {
    throw new Error("useSpringFeel must be used within SpringProvider");
  }
  return context;
}
