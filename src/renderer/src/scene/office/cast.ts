// Apex agent cast — roster metadata + sprite frames.
//
// Both the static portraits (cards / picker) and the in-scene walking sprites are
// fully custom-drawn from the same per-character recipes in portraitArt.ts:
// the scene sprite reuses the portrait's exact head/face/clothing and adds legs,
// so an agent on the floor looks identical to its card. See assets/ATTRIBUTION.md.

import { Texture } from 'pixi.js';
import { paintPortrait, sceneFrameBufs, SCENE_W, SCENE_H } from './portraitArt';

// Internal keys kept stable for backward compat with stored agent configs.
export type AgentCharacterName =
  | 'legend' | 'jim' | 'pam' | 'dwight' | 'kevin' | 'angela'
  | 'oscar' | 'stanley' | 'phyllis' | 'andy' | 'kelly' | 'ryan'
  | 'toby' | 'creed' | 'meredith';

/** @deprecated use AgentCharacterName */
export type OfficeCharacterName = AgentCharacterName;

export interface CastMember {
  name: AgentCharacterName;
  displayName: string;
  /** Signature accent color (hex) — used for the in-scene selection glow. */
  shirt: string;
  /** Blurb shown when this character is picked / has no description yet. */
  blurb: string;
}

/** Selectable roster, in display order. */
export const AGENT_CAST: CastMember[] = [
  { name: 'legend',  displayName: 'Apex',  shirt: '#5a6b8c', blurb: 'Fleet orchestrator' },
  { name: 'jim',      displayName: 'Alex',   shirt: '#6fa8dc', blurb: 'Full-stack engineer' },
  { name: 'pam',      displayName: 'Sam',    shirt: '#9caf88', blurb: 'Design & UX' },
  { name: 'dwight',   displayName: 'Max',    shirt: '#b89b3e', blurb: 'DevOps' },
  { name: 'kevin',    displayName: 'Kai',    shirt: '#4a7ab5', blurb: 'Data engineer' },
  { name: 'angela',   displayName: 'Vera',   shirt: '#8a86a6', blurb: 'Backend engineer' },
  { name: 'oscar',    displayName: 'Leo',    shirt: '#7a4b6b', blurb: 'Architect' },
  { name: 'stanley',  displayName: 'Reed',   shirt: '#8c5a4b', blurb: 'Systems engineer' },
  { name: 'phyllis',  displayName: 'Uma',    shirt: '#b08bbf', blurb: 'Product manager' },
  { name: 'andy',     displayName: 'Flynn',  shirt: '#6fae6f', blurb: 'Frontend engineer' },
  { name: 'kelly',    displayName: 'Zoe',    shirt: '#d16ba5', blurb: 'Growth' },
  { name: 'ryan',     displayName: 'Dex',    shirt: '#3a3a44', blurb: 'Infrastructure' },
  { name: 'toby',     displayName: 'Cole',   shirt: '#9a8c5a', blurb: 'QA engineer' },
  { name: 'creed',    displayName: 'Ash',    shirt: '#6b7a4b', blurb: 'Security' },
  { name: 'meredith', displayName: 'Ruby',   shirt: '#b5544a', blurb: 'ML engineer' },
];

/** @deprecated use AGENT_CAST */
export const OFFICE_CAST = AGENT_CAST;

export const CAST_BY_NAME: Record<AgentCharacterName, CastMember> =
  Object.fromEntries(AGENT_CAST.map((c) => [c.name, c])) as Record<AgentCharacterName, CastMember>;

export const AGENT_BY_NAME = CAST_BY_NAME;

export const DEFAULT_CHARACTER: AgentCharacterName = 'jim';

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

// ─── scene frames ────────────────────────────────────────────────────────────
const frameCache = new Map<AgentCharacterName, Texture[][]>();

function bufToTexture(buf: Uint8ClampedArray): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE_W; canvas.height = SCENE_H;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(SCENE_W, SCENE_H);
  img.data.set(buf);
  ctx.putImageData(img, 0, 0);
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/**
 * Frame grid CharacterSprite expects: 3 rows (down, up, right) × 7 frames
 * [walk1, walk2, walk3, type1, type2, read1, read2].
 */
export async function getCastFrames(name: AgentCharacterName): Promise<Texture[][]> {
  const cached = frameCache.get(name);
  if (cached) return cached;
  const { front, back } = sceneFrameBufs(name);
  const toRow = (bufs: Uint8ClampedArray[]): Texture[] => {
    const [stand, stepL, stepR] = bufs.map(bufToTexture);
    return [stand, stepL, stepR, stand, stand, stand, stand];
  };
  const frontRow = toRow(front);
  const frames: Texture[][] = [frontRow, toRow(back), frontRow]; // down, up, right
  frameCache.set(name, frames);
  return frames;
}

/**
 * Paint a character's static portrait for cards / the picker.
 */
export async function paintCastPortrait(
  ctx: CanvasRenderingContext2D,
  name: AgentCharacterName,
  scale = 2,
): Promise<void> {
  paintPortrait(ctx, name, scale);
}
