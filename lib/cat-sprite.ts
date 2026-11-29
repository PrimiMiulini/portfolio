/**
 * Sprite kucing 8-bit, disusun dari potongan-potongan (kepala, badan, kaki, ekor)
 * menjadi grid karakter. Satu karakter = satu piksel; "." = transparan.
 */
export const PALETTE: Record<string, string> = {
  K: "#2b1d2e", // garis luar
  O: "#f39a4a", // bulu
  D: "#c9672a", // belang
  L: "#ffe0b5", // perut & kaki
  P: "#ff8fb0", // telinga dalam, pipi, hidung
  W: "#ffffff", // kilau mata
  V: "#7c4dff", // kalung
  Y: "#ffd24a", // lonceng
  R: "#ff5a7a", // mulut terbuka
  B: "#9cc3ff", // piyama
  b: "#6d8fe8", // garis piyama
  N: "#fff6d8", // pompom & renda topi tidur
};

export const SPRITE_W = 33;
export const SPRITE_H = 20;

export type Face = "normal" | "blink" | "happy" | "angry" | "sleep";
export type Pose = "stand" | "walk" | "point" | "angry" | "sleep" | "jump";
/** pajamas: baju tidur + topi tidur (dipakai saat malam sungguhan, 20.00–06.00). */
export type FrameOpts = { pose: Pose; face: Face; step?: number; tail?: number; pajamas?: boolean };

const HEAD_TOP = [
  ".KK.....KK.",
  ".KPK...KPK.",
  ".KOPKKKPOK.",
  "KOOOODOOOOK",
];
const HEAD_BOTTOM = [
  ".KOOOOOOOK.",
  "..KKKKKKK..",
];
const FACES: Record<Face, string[]> = {
  //      mata 1          mata 2          pipi+hidung      mulut
  normal: ["KOWKOOOWKOK", "KOKKOOOKKOK", "KPOOOPOOOPK", "KOOOKOKOOOK"],
  blink: ["KOOOOOOOOOK", "KOKKOOOKKOK", "KPOOOPOOOPK", "KOOOKOKOOOK"],
  sleep: ["KOOOOOOOOOK", "KOKKOOOKKOK", "KOOOOPOOOOK", "KOOOOKOOOOK"],
  happy: ["KOOKOOOKOOK", "KOKOKOKOKOK", "KPPOOPOOPPK", "KOOOKRKOOOK"],
  angry: ["KOKOOOOOKOK", "KOOKKOKKOOK", "KOOOOPOOOOK", "KOOOKKKOOOK"],
};

const BODY = [
  ".KKKKKKKKKKKK.",
  "KOODOODOODOOOK",
  "KOODOODOODOOOK",
  "KOOOOOOOOOOOOK",
  "KOOOOOOOOOOOOK",
  "KOOOLLLLLLLOOK",
  ".KOLLLLLLLLOK.",
  "..KKKKKKKKKK..",
];
const BODY_PUFF = [
  "K.K.K.K.K.K.K.",
  ".KKKKKKKKKKKK.",
  "KOODOODOODOOOK",
  "KOOOOOOOOOOOOK",
  "KOOOOOOOOOOOOK",
  "KOOOLLLLLLLOOK",
  ".KOLLLLLLLLOK.",
  "..KKKKKKKKKK..",
];
const LEG = ["KOK", "KOK", "KLK", "KKK"];
const LEG_UP = ["KOK", "KLK", "KKK"];

const TAILS = [
  [
    "..KK..",
    ".KOOK.",
    "KOKK..",
    "KOK...",
    "KOK...",
    "KOOK..",
    ".KOOKK",
    "..KOOO",
  ],
  [
    "......",
    ".KK...",
    "KOOK..",
    "KOKK..",
    "KOK...",
    "KOOK..",
    ".KOOKK",
    "..KOOO",
  ],
];
const TAIL_PUFF = [
  "K.K...",
  ".KOK..",
  "KOOOK.",
  ".KOK..",
  "KOOOK.",
  ".KOOK.",
  "..KOOK",
  "...KOO",
];
const TAIL_SLEEP = [
  "..KKKK",
  ".KOOOO",
  "KOKKKK",
  "KOK...",
  ".KOOKK",
  "..KOOO",
];
const PAW_UP = [
  ".....KK",
  "....KLK",
  "...KOK.",
  "..KOK..",
  ".KOK...",
  "KOK....",
];

// Topi tidur: menutupi telinga kiri, ujungnya terkulai ke belakang dengan pompom.
const NIGHTCAP = [
  "........KKKK.....",
  "......KKBbBBK....",
  "...KKKBbBbBbBK...",
  "..KBbKNNNNNNNNNK.",
  ".KNNK............",
  "KNNNK............",
  ".KKK.............",
];

function blank(): string[][] {
  return Array.from({ length: SPRITE_H }, () => Array(SPRITE_W).fill("."));
}
function stamp(g: string[][], part: string[], x: number, y: number) {
  part.forEach((row, dy) => {
    [...row].forEach((c, dx) => {
      const yy = y + dy, xx = x + dx;
      if (c !== "." && yy >= 0 && yy < SPRITE_H && xx >= 0 && xx < SPRITE_W) g[yy][xx] = c;
    });
  });
}

/** Satu frame kucing menghadap kanan. */
export function catFrame({ pose, face, step = 0, tail = 0, pajamas = false }: FrameOpts): string[] {
  const g = blank();
  const sleeping = pose === "sleep";
  // Langkah jalan: 4 frame, badan naik 1px saat kaki terangkat.
  const s = pose === "walk" ? step % 4 : 0;
  const bob = (pose === "walk" && (s === 1 || s === 3)) || pose === "jump" ? -1 : 0;
  const by = (sleeping ? 11 : 8) + bob; // atas badan
  const bx = 5;
  const hx = bx + 10;
  const hy = sleeping ? by - 3 : by - 6 + (pose === "point" ? -1 : 0);

  // Ekor
  if (sleeping) stamp(g, TAIL_SLEEP, bx - 4, by + 2);
  else if (pose === "angry") stamp(g, TAIL_PUFF, bx - 5, by - 7);
  else stamp(g, TAILS[tail % 2], bx - 5, by - 6);

  // Kaki (bergantian saat jalan)
  if (!sleeping) {
    const legY = by + 7;
    const a = s === 1, b = s === 3; // pasangan kaki yang terangkat
    const legs: [number, boolean, number][] = [
      [bx + 1, a, a ? 1 : b ? -1 : 0],
      [bx + 4, b, b ? 1 : a ? -1 : 0],
      [bx + 8, b, b ? 1 : a ? -1 : 0],
      [bx + 11, a, a ? 1 : b ? -1 : 0],
    ];
    legs.forEach(([x, up, dx], i) => {
      if (pose === "point" && i === 3) return;
      stamp(g, up || pose === "jump" ? LEG_UP : LEG, x + dx, legY);
    });
  }

  // Badan
  const bodyY = pose === "angry" ? by - 1 : by;
  stamp(g, pose === "angry" ? BODY_PUFF : BODY, bx, bodyY);

  // Piyama: bulu badan jadi kain bergaris, pangkal kaki jadi celana.
  if (pajamas) {
    for (let y = bodyY; y < by + 9 && y < SPRITE_H; y++) for (let x = bx; x < bx + 15 && x < SPRITE_W; x++) {
      const c = g[y][x];
      if (c === "O" || c === "D" || c === "L") g[y][x] = (x - bx) % 3 === 1 ? "b" : "B";
    }
  }

  // Kepala, kalung, lonceng
  const f = FACES[face];
  stamp(g, [...HEAD_TOP, f[0], f[1], f[2], f[3], ...HEAD_BOTTOM], hx, hy);
  if (pajamas) {
    stamp(g, ["..NNNNNNN.."], hx, hy + 9); // kerah piyama
    stamp(g, ["KNK", ".K."], hx + 4, hy + 10); // kancing
    stamp(g, NIGHTCAP, hx - 6, hy - 1);
  } else {
    stamp(g, ["..VVVVVVV.."], hx, hy + 9);
    stamp(g, ["KYK", ".K."], hx + 4, hy + 10);
  }

  // Kaki depan terangkat menunjuk
  if (pose === "point") stamp(g, PAW_UP, hx + 9, by - 2);

  return g.map((r) => r.join(""));
}
