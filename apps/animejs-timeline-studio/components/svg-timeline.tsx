"use client";

import { useEffect, useRef, useState } from "react";
import { createTimeline, stagger, svg, utils, type Timeline } from "animejs";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { ChoreographyParams } from "@/lib/constants";
import { peakRotation, peakScale } from "@/lib/params";

type SvgTimelineProps = {
  params: ChoreographyParams;
};

export function SvgTimeline({ params }: SvgTimelineProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<Timeline | null>(null);
  const seekingRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [durationMs, setDurationMs] = useState(1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const strokes = stage.querySelectorAll(".emblem-stroke");
    const emblem = stage.querySelector(".emblem-root");
    if (!strokes.length || !emblem) return;

    utils.remove(strokes);
    utils.remove(emblem);

    const drawables = svg.createDrawable(strokes);
    const scale = peakScale(params.scaleIntensity);
    const rotate = peakRotation(params.rotationIntensity);

    const timeline = createTimeline({
      autoplay: false,
      defaults: { ease: params.easing },
      onUpdate: (self) => {
        if (seekingRef.current) return;
        const total = Math.max(self.duration, 1);
        setDurationMs(total);
        setProgress(self.currentTime / total);
        setPlaying(!self.paused && !self.completed);
      },
      onComplete: () => setPlaying(false),
    });

    timeline
      .add(drawables, {
        draw: ["0 0", "0 1"],
        duration: params.duration,
        delay: stagger(params.staggerDelay),
      })
      .add(
        emblem,
        {
          scale: [0.72, scale],
          rotate: [-rotate, 0],
          duration: params.duration * 0.9,
        },
        `-=${Math.round(params.duration * 0.35)}`,
      )
      .add(emblem, {
        scale: 1,
        duration: params.duration * 0.45,
      });

    timeline.seek(0);
    timelineRef.current = timeline;
    timeline.play();

    return () => {
      timeline.revert();
      if (timelineRef.current === timeline) {
        timelineRef.current = null;
      }
    };
  }, [
    params.duration,
    params.easing,
    params.staggerDelay,
    params.scaleIntensity,
    params.rotationIntensity,
  ]);

  const togglePlay = () => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    if (timeline.completed) {
      timeline.restart();
      return;
    }
    if (timeline.paused) {
      timeline.play();
    } else {
      timeline.pause();
      setPlaying(false);
    }
  };

  const replay = () => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    timeline.restart();
  };

  const seekTo = (ratio: number) => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    const next = Math.min(1, Math.max(0, ratio));
    seekingRef.current = true;
    timeline.pause();
    timeline.seek(next * timeline.duration);
    setProgress(next);
    setPlaying(false);
    seekingRef.current = false;
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        ref={stageRef}
        data-testid="svg-stage"
        className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-visible rounded-xl bg-[radial-gradient(circle_at_center,_oklch(0.26_0.05_250),_oklch(0.14_0.02_260))] p-3 ring-1 ring-white/10 sm:min-h-[320px] sm:p-4"
      >
        <svg
          viewBox="0 0 420 300"
          className="h-auto max-h-[380px] w-full overflow-visible text-cyan-200"
          role="img"
          aria-label="几何徽章描边动画"
        >
          <g className="emblem-root" style={{ transformOrigin: "210px 112px" }}>
            <circle
              className="emblem-stroke"
              cx="210"
              cy="112"
              r="72"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            <circle
              className="emblem-stroke"
              cx="210"
              cy="112"
              r="52"
              fill="none"
              stroke="oklch(0.82 0.12 300)"
              strokeWidth="1.8"
            />
            <polygon
              className="emblem-stroke"
              points="210,48 258,112 210,176 162,112"
              fill="none"
              stroke="oklch(0.86 0.14 85)"
              strokeWidth="2"
            />
            <polygon
              className="emblem-stroke"
              points="210,64 242,112 210,160 178,112"
              fill="none"
              stroke="oklch(0.8 0.12 200)"
              strokeWidth="1.6"
            />
            <path
              className="emblem-stroke"
              d="M210 78 L220 104 L248 104 L226 120 L234 146 L210 130 L186 146 L194 120 L172 104 L200 104 Z"
              fill="none"
              stroke="oklch(0.9 0.08 195)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="emblem-stroke" d="M78 248 L96 208 L114 248 M84 234 H108" />
            <path className="emblem-stroke" d="M132 208 V248 M132 208 L160 248 M160 208 V248" />
            <path className="emblem-stroke" d="M180 208 V248" />
            <path className="emblem-stroke" d="M204 248 V208 L226 238 L248 208 V248" />
            <path className="emblem-stroke" d="M268 208 H304 M268 208 V248 H304 M268 228 H296" />
          </g>
        </svg>
      </div>

      <div className="flex flex-col gap-3 rounded-xl bg-card/70 p-3 ring-1 ring-white/10">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            data-testid="timeline-play"
            onClick={togglePlay}
          >
            {playing ? <Pause /> : <Play />}
            {playing ? "暂停" : "播放"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="timeline-replay"
            onClick={replay}
          >
            <RotateCcw />
            重播
          </Button>
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {Math.round(progress * durationMs)} / {Math.round(durationMs)} ms
          </span>
        </div>
        <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
          时间轴进度
          <Slider
            data-testid="timeline-scrubber"
            min={0}
            max={1000}
            step={1}
            value={[Math.round(progress * 1000)]}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              seekTo(Number(next) / 1000);
            }}
          />
        </label>
      </div>
    </div>
  );
}
