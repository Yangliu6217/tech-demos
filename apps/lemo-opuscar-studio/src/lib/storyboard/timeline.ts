import type { Shot } from "./types";

export interface ShotLocation {
  index: number;
  shot: Shot;
  localTime: number;
  progress: number;
  start: number;
  end: number;
}

export function totalDuration(shots: Shot[]): number {
  return shots.reduce((sum, shot) => sum + Math.max(0, shot.duration), 0);
}

export function shotStartTimes(shots: Shot[]): number[] {
  const starts: number[] = [];
  let t = 0;
  for (const shot of shots) {
    starts.push(t);
    t += Math.max(0, shot.duration);
  }
  return starts;
}

export function locateShot(shots: Shot[], time: number): ShotLocation | null {
  if (shots.length === 0) return null;
  const duration = totalDuration(shots);
  const clamped = Math.min(Math.max(0, time), Math.max(0, duration - 1e-6));
  let cursor = 0;
  for (let index = 0; index < shots.length; index += 1) {
    const shot = shots[index]!;
    const start = cursor;
    const end = cursor + Math.max(0, shot.duration);
    const isLast = index === shots.length - 1;
    if (clamped < end || isLast) {
      const localTime = Math.min(shot.duration, Math.max(0, clamped - start));
      const progress = shot.duration <= 0 ? 1 : localTime / shot.duration;
      return { index, shot, localTime, progress, start, end };
    }
    cursor = end;
  }
  return null;
}

export function transitionWindow(shot: Shot, next: Shot | undefined): number {
  if (!next) return 0;
  if (shot.transition === "cut") return 0;
  return Math.min(0.55, shot.duration * 0.22, next.duration * 0.22);
}

export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  const f = Math.floor((safe % 1) * 24);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
}
