"use client";

import { ControlPanel } from "@/components/control-panel";
import { VfxViewport } from "@/components/vfx-viewport";
import {
  applyParamPatch,
  type EffectParamKey,
  type EffectParams,
  type PresetId,
} from "@/lib/effect-config";
import { DEFAULT_PRESET_ID, defaultsForPreset } from "@/lib/presets";
import {
  exportFilename,
  stringifyEffectConfig,
} from "@/lib/serialize-config";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function VfxEditor() {
  const [presetId, setPresetId] = useState<PresetId>(DEFAULT_PRESET_ID);
  const [params, setParams] = useState<EffectParams>(() =>
    defaultsForPreset(DEFAULT_PRESET_ID),
  );
  const [playing, setPlaying] = useState(true);
  const [restartToken, setRestartToken] = useState(0);
  const [particleCount, setParticleCount] = useState(0);
  const [engineError, setEngineError] = useState<string | null>(null);

  const config = useMemo(() => ({ presetId, params }), [presetId, params]);

  const handlePresetChange = useCallback((id: PresetId) => {
    setPresetId(id);
    setParams(defaultsForPreset(id));
    setPlaying(true);
    setRestartToken((token) => token + 1);
  }, []);

  const handleParamChange = useCallback((key: EffectParamKey, value: number) => {
    setParams((current) => applyParamPatch(current, { [key]: value }));
  }, []);

  const handleCopyJson = useCallback(async () => {
    const text = stringifyEffectConfig(config);
    try {
      await navigator.clipboard.writeText(text);
      toast.success("已复制当前效果 JSON");
    } catch {
      toast.error("复制失败，请改用下载");
    }
  }, [config]);

  const handleDownloadJson = useCallback(() => {
    const blob = new Blob([stringifyEffectConfig(config)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = exportFilename(presetId);
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("已下载当前效果 JSON");
  }, [config, presetId]);

  const handleBurst = useCallback(() => {
    toast.message("已在落点触发爆发");
  }, []);

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-[#05060c] text-white md:flex-row">
      <div className="relative min-h-[52vh] flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(56,189,248,0.12),transparent_42%),radial-gradient(circle_at_80%_80%,rgba(167,139,250,0.1),transparent_36%)]" />
        {engineError ? (
          <div className="flex h-full items-center justify-center p-6 text-sm text-rose-200">
            {engineError}
          </div>
        ) : (
          <VfxViewport
            presetId={presetId}
            params={params}
            playing={playing}
            restartToken={restartToken}
            onBurst={handleBurst}
            onParticleCount={setParticleCount}
            onEngineError={setEngineError}
          />
        )}
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[11px] text-white/70 backdrop-blur">
          拖动环绕 · 点击地面爆发
        </div>
      </div>
      <ControlPanel
        presetId={presetId}
        params={params}
        playing={playing}
        particleCount={particleCount}
        onPresetChange={handlePresetChange}
        onParamChange={handleParamChange}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onRestart={() => {
          setPlaying(true);
          setRestartToken((token) => token + 1);
        }}
        onCopyJson={handleCopyJson}
        onDownloadJson={handleDownloadJson}
      />
    </div>
  );
}
