export const KEYS: { name: string; altName?: string; index: number }[] = [
  { name: "C", index: 0 },
  { name: "C#", altName: "Db", index: 1 },
  { name: "D", index: 2 },
  { name: "Eb", altName: "D#", index: 3 },
  { name: "E", index: 4 },
  { name: "F", index: 5 },
  { name: "F#", altName: "Gb", index: 6 },
  { name: "G", index: 7 },
  { name: "Ab", altName: "G#", index: 8 },
  { name: "A", index: 9 },
  { name: "Bb", altName: "A#", index: 10 },
  { name: "B", index: 11 },
];

const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];

const SCALE_SPELLINGS: Record<string, string[]> = {
  C: ["C", "D", "E", "F", "G", "A", "B"],
  "C#": ["C#", "D#", "E#", "F#", "G#", "A#", "B#"],
  D: ["D", "E", "F#", "G", "A", "B", "C#"],
  Eb: ["Eb", "F", "G", "Ab", "Bb", "C", "D"],
  E: ["E", "F#", "G#", "A", "B", "C#", "D#"],
  F: ["F", "G", "A", "Bb", "C", "D", "E"],
  "F#": ["F#", "G#", "A#", "B", "C#", "D#", "E#"],
  G: ["G", "A", "B", "C", "D", "E", "F#"],
  Ab: ["Ab", "Bb", "C", "Db", "Eb", "F", "G"],
  A: ["A", "B", "C#", "D", "E", "F#", "G#"],
  Bb: ["Bb", "C", "D", "Eb", "F", "G", "A"],
  B: ["B", "C#", "D#", "E", "F#", "G#", "A#"],
};

export const QUALITIES = ["", "m", "m", "", "", "m", "dim"] as const;

export interface ScaleNote {
  name: string;
  degree: number;
  chromaticIndex: number;
  quality: string;
}

export function getScale(keyName: string): ScaleNote[] {
  const key = KEYS.find((k) => k.name === keyName);
  const spellings = SCALE_SPELLINGS[keyName];
  if (!key || !spellings) return [];

  return MAJOR_INTERVALS.map((interval, i) => ({
    name: spellings[i],
    degree: i + 1,
    chromaticIndex: (key.index + interval) % 12,
    quality: QUALITIES[i],
  }));
}

/* ─── Tuning presets ─── */

export interface TuningPreset {
  id: string;
  name: string;
  shortName: string;
  group: "guitar" | "bass";
  tuning: number[];
  labels: string[];
}

export const TUNING_PRESETS: TuningPreset[] = [
  // Guitar
  {
    id: "standard",
    name: "Standard 6-String",
    shortName: "Standard",
    group: "guitar",
    tuning: [4, 9, 2, 7, 11, 4],
    labels: ["E", "A", "D", "G", "B", "e"],
  },
  {
    id: "7string",
    name: "7-String Standard",
    shortName: "7-Str",
    group: "guitar",
    tuning: [11, 4, 9, 2, 7, 11, 4],
    labels: ["B", "E", "A", "D", "G", "B", "e"],
  },
  {
    id: "7string-dropa",
    name: "7-String Drop A",
    shortName: "7-Str Drop A",
    group: "guitar",
    tuning: [9, 4, 9, 2, 7, 11, 4],
    labels: ["A", "E", "A", "D", "G", "B", "e"],
  },
  // Bass
  {
    id: "bass-4",
    name: "Bass 4-String Standard",
    shortName: "4-Str",
    group: "bass",
    tuning: [4, 9, 2, 7],
    labels: ["E", "A", "D", "G"],
  },
  {
    id: "bass-5",
    name: "Bass 5-String Standard",
    shortName: "5-Str",
    group: "bass",
    tuning: [11, 4, 9, 2, 7],
    labels: ["B", "E", "A", "D", "G"],
  },
  {
    id: "bass-5-dropa",
    name: "Bass 5-String Drop A",
    shortName: "5-Str Drop A",
    group: "bass",
    tuning: [9, 4, 9, 2, 7],
    labels: ["A", "E", "A", "D", "G"],
  },
];

export const DEFAULT_TUNING_ID = "standard";

export function getTuningById(id: string): TuningPreset {
  return (
    TUNING_PRESETS.find((t) => t.id === id) ??
    TUNING_PRESETS.find((t) => t.id === DEFAULT_TUNING_ID)!
  );
}

export const MAX_STRINGS = Math.max(
  ...TUNING_PRESETS.map((p) => p.tuning.length),
);

export const DEGREE_COLORS = [
  "#D4A843", // 1 - gold (root)
  "#6B9E8A", // 2 - sage
  "#C47D5E", // 3 - copper
  "#7898B5", // 4 - steel
  "#C46B6B", // 5 - rose
  "#8AAB68", // 6 - olive
  "#A08B6C", // 7 - tan
];

export function findDegree(
  chromaticIdx: number,
  scale: ScaleNote[],
): ScaleNote | undefined {
  return scale.find((n) => n.chromaticIndex === chromaticIdx);
}
