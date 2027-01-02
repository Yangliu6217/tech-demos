import type { Motif, Shot } from "@/lib/storyboard/types";

export function hasMotif(shot: Shot, motif: Motif): boolean {
  return shot.motifs.includes(motif);
}

export function motifSeed(shot: Shot): number {
  return shot.motifs.reduce((sum, motif, index) => sum + (motif.charCodeAt(0) + index) * 17, shot.title.length);
}
