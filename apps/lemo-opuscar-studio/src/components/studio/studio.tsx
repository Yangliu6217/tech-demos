"use client";

import { ExportDialog } from "@/components/studio/export-dialog";
import { SettingsDialog } from "@/components/studio/settings-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { canvasToPng, downloadBlob, pickWebmMimeType } from "@/lib/export/download";
import { canvasSizeForAspect, filmDuration, renderFilmFrame } from "@/lib/render/engine";
import { EMPTY_SETTINGS, hasApiKey, loadSettings, saveSettings, type ApiSettings } from "@/lib/settings";
import { generateLocalStoryboard } from "@/lib/storyboard/local-director";
import { SAMPLE_FILMS } from "@/lib/storyboard/samples";
import { formatTimecode, locateShot, shotStartTimes, totalDuration } from "@/lib/storyboard/timeline";
import {
  ASPECT_RATIOS,
  CAMERA_LABELS,
  CAMERA_MOVES,
  DEFAULT_CONTROLS,
  MOTIF_LABELS,
  MOTIFS,
  TRANSITION_LABELS,
  TRANSITIONS,
  clampDuration,
  createShotId,
  type AspectRatio,
  type CameraMove,
  type Film,
  type Motif,
  type Shot,
  type StyleControls,
  type StyleId,
  type Transition,
} from "@/lib/storyboard/types";
import { STYLE_CATALOG } from "@/lib/styles/catalog";
import {
  Clapperboard,
  Download,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Settings2,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

const SHOT_COLORS = ["#f4c7a1", "#9ad7d0", "#f2a0b8", "#b7c4ff", "#e8d27a"];
const SETTINGS_EVENT = "lemo-opuscar-settings";

function subscribeSettings(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SETTINGS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SETTINGS_EVENT, onStoreChange);
  };
}

function sliderNumber(value: number | readonly number[]): number {
  return typeof value === "number" ? value : (value[0] ?? 0);
}

export function Studio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef<Film>(SAMPLE_FILMS[0]!);
  const controlsRef = useRef<StyleControls>(DEFAULT_CONTROLS);
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const loopRef = useRef(true);
  const recordingRef = useRef(false);

  const [film, setFilm] = useState<Film>(SAMPLE_FILMS[0]!);
  const [selectedShotId, setSelectedShotId] = useState(SAMPLE_FILMS[0]!.shots[0]!.id);
  const [playing, setPlaying] = useState(true);
  const [loop, setLoop] = useState(true);
  const [time, setTime] = useState(0);
  const [aspect, setAspect] = useState<AspectRatio>("16:9");
  const [controls, setControls] = useState<StyleControls>(DEFAULT_CONTROLS);
  const [idea, setIdea] = useState("");
  const [generating, setGenerating] = useState(false);
  const [directorMode, setDirectorMode] = useState<"local" | "remote" | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const settings = useSyncExternalStore(subscribeSettings, loadSettings, () => EMPTY_SETTINGS);
  const [draftSettings, setDraftSettings] = useState<ApiSettings>(EMPTY_SETTINGS);
  const [recording, setRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);

  const duration = useMemo(() => totalDuration(film.shots), [film.shots]);
  const selectedShot = film.shots.find((shot) => shot.id === selectedShotId) ?? film.shots[0];
  const location = locateShot(film.shots, time);
  const keyed = hasApiKey(settings);

  useEffect(() => {
    filmRef.current = film;
  }, [film]);
  useEffect(() => {
    controlsRef.current = controls;
  }, [controls]);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const size = canvasSizeForAspect(aspect);
    canvas.width = size.width;
    canvas.height = size.height;
  }, [aspect]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const currentFilm = filmRef.current;
      const total = filmDuration(currentFilm);
      if (playingRef.current || recordingRef.current) {
        let next = timeRef.current + dt * controlsRef.current.pacing;
        if (next >= total) {
          if (loopRef.current && !recordingRef.current) next = 0;
          else {
            next = total;
            playingRef.current = false;
            setPlaying(false);
          }
        }
        timeRef.current = next;
        setTime(next);
        if (recordingRef.current) setRecordProgress(total <= 0 ? 1 : next / total);
      }
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        renderFilmFrame(ctx, currentFilm, timeRef.current, controlsRef.current);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  function updateFilm(next: Film) {
    setFilm(next);
    filmRef.current = next;
    if (!next.shots.some((shot) => shot.id === selectedShotId)) {
      setSelectedShotId(next.shots[0]?.id ?? "");
    }
  }

  function updateShot(patch: Partial<Shot>) {
    if (!selectedShot) return;
    updateFilm({
      ...film,
      shots: film.shots.map((shot) => (shot.id === selectedShot.id ? { ...shot, ...patch } : shot)),
    });
  }

  function seek(next: number) {
    const clamped = Math.min(duration, Math.max(0, next));
    timeRef.current = clamped;
    setTime(clamped);
    const located = locateShot(filmRef.current.shots, clamped);
    if (located) setSelectedShotId(located.shot.id);
  }

  async function generateStoryboard() {
    const clean = idea.trim();
    if (!clean) {
      toast.error("请先写一句创意。");
      return;
    }
    setGenerating(true);
    try {
      if (!keyed) {
        const local = generateLocalStoryboard(clean);
        updateFilm(local);
        setSelectedShotId(local.shots[0]!.id);
        seek(0);
        setPlaying(true);
        setDirectorMode("local");
        toast.success("已用本地导演生成分镜");
        return;
      }
      const response = await fetch("/api/generate-storyboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: clean,
          styleId: film.styleId,
          baseUrl: settings.baseUrl,
          apiKey: settings.apiKey,
          model: settings.model,
        }),
      });
      const data = (await response.json()) as { film?: Film; error?: string };
      if (!response.ok || !data.film) {
        throw new Error(data.error || "生成失败");
      }
      updateFilm(data.film);
      setSelectedShotId(data.film.shots[0]!.id);
      seek(0);
      setPlaying(true);
      setDirectorMode("remote");
      toast.success("AI 分镜已生成");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "生成失败");
    } finally {
      setGenerating(false);
    }
  }

  async function exportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await canvasToPng(canvas, `${film.title || "lemo"}-frame.png`);
    toast.success("已导出当前帧 PNG");
  }

  async function exportWebm() {
    const canvas = canvasRef.current;
    if (!canvas || recording) return;
    if (typeof canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
      toast.error("当前浏览器不支持 WebM 录制。");
      return;
    }
    const mimeType = pickWebmMimeType();
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    const finished = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || "video/webm" }));
    });

    setRecording(true);
    recordingRef.current = true;
    setRecordProgress(0);
    seek(0);
    setPlaying(true);
    playingRef.current = true;
    recorder.start(200);

    const total = filmDuration(filmRef.current);
    await new Promise<void>((resolve) => {
      const check = () => {
        if (timeRef.current >= total - 0.05) resolve();
        else requestAnimationFrame(check);
      };
      check();
    });
    recorder.stop();
    const blob = await finished;
    recordingRef.current = false;
    setRecording(false);
    setPlaying(false);
    downloadBlob(blob, `${film.title || "lemo"}-short.webm`);
    toast.success("已导出短片 WebM");
  }

  const aspectClass =
    aspect === "9:16"
      ? "h-[min(62vh,720px)] w-auto max-w-full"
      : aspect === "1:1"
        ? "h-[min(58vh,560px)] w-auto max-w-full"
        : "h-auto w-full max-h-[62vh]";

  return (
    <div className="flex min-h-dvh flex-col bg-[#07080b] text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-white/8">
            <Clapperboard className="size-4" />
          </div>
          <div>
            <p className="text-[11px] tracking-[0.22em] text-white/45 uppercase">Lemo-Opuscar</p>
            <h1 className="text-lg font-medium tracking-tight">代码短片风格导演台</h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            data-testid="sample-select"
            className="h-8 rounded-lg border border-white/10 bg-white/5 px-2 text-sm"
            value={SAMPLE_FILMS.some((sample) => sample.id === film.id) ? film.id : ""}
            onChange={(event) => {
              const sample = SAMPLE_FILMS.find((item) => item.id === event.target.value);
              if (!sample) return;
              updateFilm(sample);
              setSelectedShotId(sample.shots[0]!.id);
              seek(0);
              setPlaying(true);
            }}
          >
            <option value="" disabled>
              样片
            </option>
            {SAMPLE_FILMS.map((sample) => (
              <option key={sample.id} value={sample.id}>
                {sample.title}
              </option>
            ))}
          </select>
          <Button type="button" variant="outline" size="sm" data-testid="export-png" onClick={exportPng}>
            <Download className="size-3.5" />
            导出 PNG
          </Button>
          <Button type="button" variant="outline" size="sm" data-testid="export-webm" onClick={exportWebm} disabled={recording}>
            {recording ? `录制中 ${Math.round(recordProgress * 100)}%` : "导出 WebM"}
          </Button>
          <Button type="button" variant="outline" size="sm" data-testid="export-style" onClick={() => setExportOpen(true)}>
            STYLE.md
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="open-settings"
            onClick={() => {
              setDraftSettings(loadSettings());
              setSettingsOpen(true);
            }}
          >
            <Settings2 className="size-3.5" />
            模型接口设置
          </Button>
        </div>
      </header>

      <div className="grid flex-1 gap-4 p-4 lg:grid-cols-[220px_minmax(0,1fr)_300px]">
        <aside className="rounded-2xl border border-white/8 bg-white/3 p-3">
          <p className="mb-3 px-1 text-xs tracking-[0.18em] text-white/40 uppercase">视觉风格</p>
          <div className="grid gap-1.5">
            {STYLE_CATALOG.map((style) => (
              <button
                key={style.id}
                type="button"
                data-testid={`style-${style.id}`}
                onClick={() => updateFilm({ ...film, styleId: style.id as StyleId })}
                className={`rounded-xl px-3 py-2 text-left transition ${
                  film.styleId === style.id ? "bg-white text-zinc-950" : "hover:bg-white/6"
                }`}
              >
                <div className="text-sm font-medium">{style.name}</div>
                <div className={`text-[11px] ${film.styleId === style.id ? "text-zinc-600" : "text-white/40"}`}>
                  {style.tagline}
                </div>
              </button>
            ))}
          </div>
        </aside>

        <main className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-white/8 bg-black/40 p-4">
            <canvas
              ref={canvasRef}
              data-testid="stage-canvas"
              className={`rounded-xl bg-black object-contain shadow-[0_30px_80px_rgba(0,0,0,0.45)] ${aspectClass}`}
            />
          </div>

          <section className="rounded-2xl border border-white/8 bg-white/3 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" data-testid="play-toggle" onClick={() => setPlaying((value) => !value)}>
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                {playing ? "暂停" : "播放"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid="restart"
                onClick={() => {
                  seek(0);
                  setPlaying(true);
                }}
              >
                <RotateCcw className="size-3.5" />
                重来
              </Button>
              <Button
                type="button"
                size="sm"
                variant={loop ? "default" : "outline"}
                data-testid="loop-toggle"
                onClick={() => setLoop((value) => !value)}
              >
                <Repeat className="size-3.5" />
                循环
              </Button>
              <span className="ml-auto font-mono text-xs text-white/55" data-testid="timecode">
                {formatTimecode(time)} / {formatTimecode(duration)}
              </span>
            </div>

            <div
              data-testid="timeline"
              className="relative mb-3 h-10 cursor-pointer overflow-hidden rounded-lg bg-white/6"
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                seek(((event.clientX - rect.left) / rect.width) * duration);
              }}
            >
              {film.shots.map((shot, index) => {
                const start = shotStartTimes(film.shots)[index] ?? 0;
                return (
                  <div
                    key={shot.id}
                    className="absolute top-1 bottom-1 rounded-md px-2 text-[11px] leading-8 text-zinc-950"
                    style={{
                      left: `${(start / duration) * 100}%`,
                      width: `${(shot.duration / duration) * 100}%`,
                      background: SHOT_COLORS[index % SHOT_COLORS.length],
                    }}
                  >
                    {shot.title}
                  </div>
                );
              })}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white"
                style={{ left: `${duration ? (time / duration) * 100 : 0}%` }}
              />
            </div>
            <input
              data-testid="timeline-scrubber"
              type="range"
              min={0}
              max={duration || 1}
              step={0.01}
              value={time}
              onChange={(event) => seek(Number(event.target.value))}
              className="mb-4 w-full"
            />

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <label className="grid gap-1 text-xs text-white/55">
                颗粒感 {controls.grain.toFixed(2)}
                <Slider
                  min={0}
                  max={1}
                  step={0.01}
                  value={[controls.grain]}
                  onValueChange={(value) => setControls((prev) => ({ ...prev, grain: sliderNumber(value) }))}
                />
              </label>
              <label className="grid gap-1 text-xs text-white/55">
                节奏速度 {controls.pacing.toFixed(2)}
                <Slider
                  min={0.4}
                  max={2}
                  step={0.05}
                  value={[controls.pacing]}
                  onValueChange={(value) => setControls((prev) => ({ ...prev, pacing: sliderNumber(value) }))}
                />
              </label>
              <label className="grid gap-1 text-xs text-white/55">
                光效强度 {controls.glow.toFixed(2)}
                <Slider
                  min={0}
                  max={1}
                  step={0.01}
                  value={[controls.glow]}
                  onValueChange={(value) => setControls((prev) => ({ ...prev, glow: sliderNumber(value) }))}
                />
              </label>
              <div className="flex items-center justify-between gap-3 text-xs text-white/55">
                <span>字幕显示</span>
                <Switch
                  data-testid="subtitle-toggle"
                  checked={controls.showSubtitles}
                  onCheckedChange={(checked) => setControls((prev) => ({ ...prev, showSubtitles: Boolean(checked) }))}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <Button
                  key={ratio}
                  type="button"
                  size="sm"
                  variant={aspect === ratio ? "default" : "outline"}
                  data-testid={`aspect-${ratio.replace(":", "-")}`}
                  onClick={() => setAspect(ratio)}
                >
                  {ratio}
                </Button>
              ))}
              {location ? (
                <Badge variant="outline" className="ml-auto">
                  当前镜头 {location.index + 1} · {location.shot.title}
                </Badge>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-white/8 bg-white/3 p-4">
            <div className="flex flex-col gap-3 md:flex-row">
              <Input
                data-testid="idea-input"
                value={idea}
                onChange={(event) => setIdea(event.target.value)}
                placeholder="一句话创意，例如：雨夜便利店的灯管一盏盏亮起"
                className="bg-white/5"
              />
              <Button type="button" data-testid="generate-storyboard" onClick={generateStoryboard} disabled={generating}>
                <Sparkles className="size-3.5" />
                {generating ? "生成中…" : "AI 生成分镜"}
              </Button>
            </div>
            {!keyed || directorMode === "local" ? (
              <p className="mt-2 text-xs text-white/45" data-testid="local-director-badge">
                本地导演模式 · 可在右上角配置 API Key
              </p>
            ) : (
              <p className="mt-2 text-xs text-white/45">已配置 API Key，生成将走你的 OpenAI 兼容接口。</p>
            )}
          </section>
        </main>

        <aside className="rounded-2xl border border-white/8 bg-white/3 p-3">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs tracking-[0.18em] text-white/40 uppercase">分镜</p>
            <div className="flex gap-1">
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={film.shots.length >= 5}
                onClick={() => {
                  const shot: Shot = {
                    id: createShotId(),
                    title: `镜头 ${film.shots.length + 1}`,
                    prompt: film.idea || "新的画面",
                    subtitle: "",
                    camera: "static",
                    duration: 4,
                    motifs: ["geometry"],
                    transition: "cut",
                  };
                  updateFilm({ ...film, shots: [...film.shots, shot] });
                  setSelectedShotId(shot.id);
                }}
              >
                加一镜
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={film.shots.length <= 3}
                onClick={() => {
                  if (!selectedShot) return;
                  const shots = film.shots.filter((shot) => shot.id !== selectedShot.id);
                  updateFilm({ ...film, shots });
                  setSelectedShotId(shots[0]!.id);
                }}
              >
                删此镜
              </Button>
            </div>
          </div>
          <ScrollArea className="h-[28vh] pr-2">
            <div className="grid gap-1.5">
              {film.shots.map((shot, index) => (
                <button
                  key={shot.id}
                  type="button"
                  data-testid={`shot-${index}`}
                  onClick={() => {
                    setSelectedShotId(shot.id);
                    seek(shotStartTimes(film.shots)[index] ?? 0);
                  }}
                  className={`rounded-xl px-3 py-2 text-left text-sm ${
                    selectedShot?.id === shot.id ? "bg-white text-zinc-950" : "bg-white/4 hover:bg-white/8"
                  }`}
                >
                  {index + 1}. {shot.title}
                </button>
              ))}
            </div>
          </ScrollArea>

          {selectedShot ? (
            <div className="mt-3 grid gap-2">
              <Label>标题</Label>
              <Input
                data-testid="shot-title"
                value={selectedShot.title}
                onChange={(event) => updateShot({ title: event.target.value })}
              />
              <Label>画面描述</Label>
              <Textarea
                data-testid="shot-prompt"
                value={selectedShot.prompt}
                onChange={(event) => updateShot({ prompt: event.target.value })}
              />
              <Label>字幕 / 旁白</Label>
              <Input
                data-testid="shot-subtitle"
                value={selectedShot.subtitle}
                onChange={(event) => updateShot({ subtitle: event.target.value })}
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>运镜</Label>
                  <select
                    data-testid="shot-camera"
                    className="mt-1 h-8 w-full rounded-lg border border-white/10 bg-white/5 px-2 text-sm"
                    value={selectedShot.camera}
                    onChange={(event) => updateShot({ camera: event.target.value as CameraMove })}
                  >
                    {CAMERA_MOVES.map((move) => (
                      <option key={move} value={move}>
                        {CAMERA_LABELS[move]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>转场</Label>
                  <select
                    data-testid="shot-transition"
                    className="mt-1 h-8 w-full rounded-lg border border-white/10 bg-white/5 px-2 text-sm"
                    value={selectedShot.transition}
                    onChange={(event) => updateShot({ transition: event.target.value as Transition })}
                  >
                    {TRANSITIONS.map((transition) => (
                      <option key={transition} value={transition}>
                        {TRANSITION_LABELS[transition]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <Label>时长（秒）</Label>
              <Input
                data-testid="shot-duration"
                type="number"
                min={2}
                max={12}
                step={0.5}
                value={selectedShot.duration}
                onChange={(event) => updateShot({ duration: clampDuration(Number(event.target.value)) })}
              />
              <Label>视觉元素</Label>
              <div className="flex flex-wrap gap-1.5">
                {MOTIFS.map((motif) => {
                  const active = selectedShot.motifs.includes(motif);
                  return (
                    <button
                      key={motif}
                      type="button"
                      data-testid={`motif-${motif}`}
                      onClick={() => {
                        const motifs = active
                          ? selectedShot.motifs.filter((item) => item !== motif)
                          : [...selectedShot.motifs, motif];
                        updateShot({ motifs: motifs as Motif[] });
                      }}
                      className={`rounded-full px-2 py-1 text-[11px] ${
                        active ? "bg-white text-zinc-950" : "bg-white/8 text-white/70"
                      }`}
                    >
                      {MOTIF_LABELS[motif]}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={draftSettings}
        onChange={setDraftSettings}
        onSave={() => {
          saveSettings(draftSettings);
          setSettingsOpen(false);
          toast.success("接口设置已保存到本机");
        }}
      />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} film={film} />
    </div>
  );
}
