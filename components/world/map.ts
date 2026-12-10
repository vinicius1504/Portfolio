import type { StopId } from "@/content/world";

export type Tile = { x: number; z: number; model: string; rot: number };

const SQ = 0.8660254;
const R60 = Math.PI / 3;

export const hexToWorld = (q: number, r: number) => ({ x: q + r / 2, z: r * SQ });
const dist = (q: number, r: number) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export type Spot = {
  id: StopId;
  model: string;
  q: number;
  r: number;
  rot: number;
  /** altura da bolinha acima do chão */
  orb: number;
};

/** Casinhas clicáveis = seções do portfólio. */
export const spots: Spot[] = [
  { id: "welcome", model: "building-port", q: 2, r: -3, rot: 0, orb: 0.95 },
  { id: "about", model: "building-village", q: 3, r: 0, rot: 0, orb: 1.0 },
  { id: "tech", model: "building-wizard-tower", q: -1, r: 3, rot: 0, orb: 1.55 },
  { id: "exp", model: "building-market", q: -4, r: 2, rot: 0, orb: 0.9 },
  { id: "projects", model: "building-castle", q: 4, r: 2, rot: 0, orb: 1.3 },
  { id: "edu", model: "building-cabin", q: -3, r: -3, rot: 0, orb: 0.95 },
  { id: "contact", model: "building-tower", q: -2, r: 5, rot: 0, orb: 1.5 },
];

const spotKey = new Set(spots.map((s) => `${s.q},${s.r}`));

/** Decoração (não clicável). */
const decor: Record<string, string> = {
  "2,2": "building-farm",
  "-3,2": "building-sheep",
  "4,-1": "building-house",
  "5,-3": "building-archery",
  "0,2": "building-house",
  "-4,1": "building-mill",
  "-3,4": "building-mine",
  "-2,2": "building-smelter",
  "-5,4": "stone-mountain",
  "-4,4": "stone-hill",
  "-5,3": "stone-hill",
  "1,-1": "building-house",
  "6,-2": "building-walls",
  "0,5": "grass-hill",
  "2,4": "grass-hill",
};

const riverTiles: Record<string, { model: string; rot: number }> = {
  "-7,0": { model: "river-straight", rot: 0 },
  "-6,0": { model: "river-straight", rot: 0 },
  "-4,0": { model: "river-straight", rot: 0 },
  "-3,0": { model: "river-straight", rot: 0 },
  "-2,0": { model: "river-corner", rot: 0 },
  "-1,-1": { model: "river-straight", rot: R60 },
  "0,-2": { model: "river-straight", rot: R60 },
  "1,-3": { model: "river-corner", rot: 3 * R60 },
};

function build() {
  const rand = rng(7);
  const tiles: Tile[] = [];
  const R = 12;
  for (let q = -R; q <= R; q++) {
    for (let r = -R; r <= R; r++) {
      const d = dist(q, r);
      if (d > R) continue;
      const k = `${q},${r}`;
      const { x, z } = hexToWorld(q, r);
      const rot = Math.floor(rand() * 6) * R60;
      let model: string;
      let rotation = 0;
      if (spotKey.has(k)) continue; // spots são renderizados à parte
      if (riverTiles[k]) {
        model = riverTiles[k].model;
        rotation = riverTiles[k].rot;
      } else if (d > 7) {
        const p = rand();
        model = d === 8 && p < 0.06 ? "water-island" : p < 0.1 ? "water-rocks" : "water";
        rotation = rot;
      } else if (d === 7) {
        model = rand() < 0.3 ? "sand-rocks" : "sand";
        rotation = rot;
      } else if (decor[k]) {
        model = decor[k];
        rotation = rot;
      } else {
        const p = rand();
        model = d <= 5 && p < 0.26 ? "grass-forest" : p < 0.32 ? "grass-hill" : "grass";
        rotation = rot;
      }
      tiles.push({ x, z, model, rot: rotation });
    }
  }
  return tiles;
}

export const tiles = build();

export const modelNames = Array.from(
  new Set([...tiles.map((t) => t.model), ...spots.map((s) => s.model), "unit-ship", "unit-ship-large"]),
);

/** Rota do barco: do mar, pelo rio, até o porto. */
export const boatPath: [number, number][] = [
  [-11, 0],
  [-8, 0],
  [-5.5, 0],
  [-3, 0],
  [-2, 0],
  [-1.5, -0.87],
  [-1, -1.73],
  [-0.5, -2.6],
  [0.1, -2.6],
];
