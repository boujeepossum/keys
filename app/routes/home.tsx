import { useState, useEffect, useMemo } from "react";
import type { Route } from "./+types/home";
import {
  KEYS,
  getScale,
  TUNING_PRESETS,
  DEFAULT_TUNING_ID,
  MAX_STRINGS,
  getTuningById,
  DEGREE_COLORS,
  findDegree,
  type ScaleNote,
  type TuningPreset,
} from "../lib/music";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Keys \u2014 Nashville Number Reference" },
    {
      name: "description",
      content: "Quick guitar reference for Nashville numbers and scale degrees",
    },
  ];
}

/* ─── Safe localStorage helpers ─── */

function readStr(key: string, fallback: string): string {
  try {
    const v = localStorage.getItem(key);
    return typeof v === "string" ? v : fallback;
  } catch {
    return fallback;
  }
}

function readBool(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    if (v === "true") return true;
    if (v === "false") return false;
    return fallback;
  } catch {
    return fallback;
  }
}

function writeStr(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* quota or private browsing */
  }
}

/* ─── Fretboard geometry (static) ─── */

const TOTAL_FRETS = 24;
const NUT_X = 72;
const SCALE_LEN = 1800;
const STR_TOP = 70;
const STR_GAP = 37;
const MARKER_FRETS = [3, 5, 7, 9, 15, 17, 19, 21];
const DOUBLE_MARKER = [12, 24];
const LABELED_FRETS = [1, 3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
const VIEW_W = 1460;
const LAST_FRET_X = NUT_X + SCALE_LEN * (1 - Math.pow(2, -TOTAL_FRETS / 12));

// Fixed height based on the max string count so the container never jumps
const FIXED_STR_BOT = STR_TOP + (MAX_STRINGS - 1) * STR_GAP;
const VIEW_H = FIXED_STR_BOT + 55;

const TRANSITION = "all 0.35s cubic-bezier(0.32, 0.72, 0, 1)";

function fx(f: number) {
  return NUT_X + SCALE_LEN * (1 - Math.pow(2, -f / 12));
}
function ncx(f: number) {
  return f === 0 ? NUT_X - 24 : (fx(f - 1) + fx(f)) / 2;
}

const GUITAR_PRESETS = TUNING_PRESETS.filter((p) => p.group === "guitar");
const BASS_PRESETS = TUNING_PRESETS.filter((p) => p.group === "bass");

/* ─── Geometry per tuning (positions within fixed viewBox) ─── */

function useGeometry(preset: TuningPreset) {
  return useMemo(() => {
    const count = preset.tuning.length;
    const strBot = STR_TOP + (count - 1) * STR_GAP;
    const midY = (STR_TOP + strBot) / 2;

    const widths = Array.from({ length: count }, (_, i) => {
      const t = count === 1 ? 0 : i / (count - 1);
      return +(3.2 - t * 2.4).toFixed(2);
    });

    const sy = (i: number) => strBot - i * STR_GAP;

    return { strBot, midY, widths, sy };
  }, [preset]);
}

/* ─── Main Page ─── */

export default function Home() {
  const [selectedKey, setSelectedKey] = useState(() => readStr("selectedKey", "C"));
  const [showLetters, setShowLetters] = useState(() => readBool("showLetters", false));
  const [tuningId, setTuningId] = useState(() => readStr("tuningId", DEFAULT_TUNING_ID));

  useEffect(() => { writeStr("selectedKey", selectedKey); }, [selectedKey]);
  useEffect(() => { writeStr("showLetters", String(showLetters)); }, [showLetters]);
  useEffect(() => { writeStr("tuningId", tuningId); }, [tuningId]);

  const preset = getTuningById(tuningId);
  const scale = getScale(selectedKey);
  const geo = useGeometry(preset);

  return (
    <div className="min-h-[100dvh] relative">
      {/* Film grain */}
      <div
        className="fixed inset-0 z-50 pointer-events-none"
        style={{ opacity: 0.045 }}
      >
        <svg className="w-full h-full" aria-hidden="true">
          <filter id="grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </div>

      <div className="max-w-[1400px] mx-auto px-3 sm:px-4 md:px-8 py-6 sm:py-10 md:py-16 relative z-10">
        {/* Header */}
        <header className="mb-6 md:mb-14">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-[-0.04em] leading-none">
            KEYS
          </h1>
          <p className="text-muted font-mono text-[10px] sm:text-xs md:text-sm tracking-[0.15em] uppercase mt-2 md:mt-3">
            Nashville Numbers / Guitar Reference
          </p>
        </header>

        {/* Key Selector */}
        <section className="mb-6 md:mb-12">
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 sm:gap-2 md:gap-2.5">
            {KEYS.map((key) => {
              const active = selectedKey === key.name;
              return (
                <button
                  key={key.name}
                  onClick={() => setSelectedKey(key.name)}
                  className={[
                    "py-2.5 sm:py-2.5 md:py-3 rounded-lg font-mono text-xs sm:text-sm md:text-base tracking-wide text-center",
                    "cursor-pointer select-none",
                    "active:scale-[0.97]",
                    active
                      ? "bg-accent text-void font-semibold"
                      : "bg-surface text-muted hover:text-bone border border-white/[0.06] hover:border-white/[0.1]",
                  ].join(" ")}
                  style={{
                    transition: TRANSITION,
                    boxShadow: active
                      ? "0 0 28px rgba(201,168,76,0.14)"
                      : "none",
                  }}
                >
                  <span>{key.name}</span>
                  {key.altName && (
                    <span
                      className={`hidden sm:inline text-xs ml-1 ${active ? "opacity-60" : "opacity-40"}`}
                    >
                      / {key.altName}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Nashville Numbers */}
        <section className="mb-6 md:mb-12">
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2 md:gap-3">
            {scale.map((note, i) => (
              <div
                key={note.degree}
                className="rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-5 text-center"
                style={{
                  backgroundColor: `${DEGREE_COLORS[i]}12`,
                  borderBottom: `2px solid ${DEGREE_COLORS[i]}`,
                  transition: TRANSITION,
                }}
              >
                <div
                  className="font-mono text-xl sm:text-2xl md:text-3xl font-bold leading-none"
                  style={{ color: DEGREE_COLORS[i] }}
                >
                  {note.degree}
                  {note.quality && (
                    <span className="text-[10px] sm:text-sm md:text-base font-medium opacity-70 ml-0.5">
                      {note.quality === "dim" ? "\u00B0" : note.quality}
                    </span>
                  )}
                </div>
                <div
                  className="font-mono text-base sm:text-xl md:text-2xl font-semibold mt-1 sm:mt-1.5 tracking-wide"
                  style={{ color: DEGREE_COLORS[i], opacity: 0.7 }}
                >
                  {note.name}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Fretboard */}
        <section>
          {/* Controls bar */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3 md:mb-4">
            {/* Numbers / Notes toggle */}
            <div className="flex items-center gap-2">
              <span className="text-muted font-mono text-[10px] sm:text-xs tracking-[0.1em] uppercase">
                Neck
              </span>
              <TogglePill
                active={!showLetters}
                onClick={() => setShowLetters(false)}
                label="Numbers"
              />
              <TogglePill
                active={showLetters}
                onClick={() => setShowLetters(true)}
                label="Notes"
              />
            </div>

            <div className="w-px h-5 bg-white/[0.08] hidden sm:block" />

            {/* Guitar tunings */}
            <div className="flex items-center gap-2">
              <span className="text-muted font-mono text-[10px] sm:text-xs tracking-[0.1em] uppercase">
                Guitar
              </span>
              {GUITAR_PRESETS.map((tp) => (
                <TogglePill
                  key={tp.id}
                  active={preset.id === tp.id}
                  onClick={() => setTuningId(tp.id)}
                  label={tp.shortName}
                  title={tp.name}
                />
              ))}
            </div>

            <div className="w-px h-5 bg-white/[0.08] hidden sm:block" />

            {/* Bass tunings */}
            <div className="flex items-center gap-2">
              <span className="text-muted font-mono text-[10px] sm:text-xs tracking-[0.1em] uppercase">
                Bass
              </span>
              {BASS_PRESETS.map((tp) => (
                <TogglePill
                  key={tp.id}
                  active={preset.id === tp.id}
                  onClick={() => setTuningId(tp.id)}
                  label={tp.shortName}
                  title={tp.name}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl sm:rounded-2xl border border-white/[0.06] p-2 sm:p-3 md:p-5 overflow-x-auto bg-surface/50 -mx-2 sm:mx-0">
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="w-full min-w-[700px] sm:min-w-[900px]"
              aria-label="Fretboard"
            >
              <defs>
                <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#1E1C16" />
                  <stop offset="100%" stopColor="#1A1812" />
                </linearGradient>
              </defs>

              {/* Fretboard wood */}
              <rect
                x={NUT_X - 2}
                y={STR_TOP - 18}
                width={LAST_FRET_X - NUT_X + 4}
                height={geo.strBot - STR_TOP + 36}
                rx="3"
                fill="url(#wood)"
                style={{ transition: "height 0.4s cubic-bezier(0.32, 0.72, 0, 1)" }}
              />

              {/* Fret inlay dots */}
              {MARKER_FRETS.map((f) => (
                <circle
                  key={f} cx={ncx(f)} cy={geo.midY} r="5" fill="#3A3830"
                  style={{ transition: "cy 0.4s cubic-bezier(0.32, 0.72, 0, 1)" }}
                />
              ))}
              {DOUBLE_MARKER.map((f) => (
                <g key={f}>
                  <circle
                    cx={ncx(f)} cy={STR_TOP + (geo.strBot - STR_TOP) * 0.3} r="5" fill="#3A3830"
                    style={{ transition: "cy 0.4s cubic-bezier(0.32, 0.72, 0, 1)" }}
                  />
                  <circle
                    cx={ncx(f)} cy={STR_TOP + (geo.strBot - STR_TOP) * 0.7} r="5" fill="#3A3830"
                    style={{ transition: "cy 0.4s cubic-bezier(0.32, 0.72, 0, 1)" }}
                  />
                </g>
              ))}

              {/* Fret markers ABOVE the neck */}
              {MARKER_FRETS.map((f) => (
                <g key={`ma-${f}`}>
                  <circle cx={ncx(f)} cy={STR_TOP - 32} r="4" fill="#6B6A65" />
                  <text x={ncx(f)} y={STR_TOP - 45} fill="#6B6A65" fontSize="9" fontFamily="'JetBrains Mono', monospace" fontWeight="500" textAnchor="middle">
                    {f}
                  </text>
                </g>
              ))}
              {DOUBLE_MARKER.map((f) => (
                <g key={`mad-${f}`}>
                  <circle cx={ncx(f) - 7} cy={STR_TOP - 32} r="4" fill="#6B6A65" />
                  <circle cx={ncx(f) + 7} cy={STR_TOP - 32} r="4" fill="#6B6A65" />
                  <text x={ncx(f)} y={STR_TOP - 45} fill="#6B6A65" fontSize="9" fontFamily="'JetBrains Mono', monospace" fontWeight="600" textAnchor="middle">
                    {f}
                  </text>
                </g>
              ))}

              {/* Fret wires */}
              {Array.from({ length: TOTAL_FRETS }, (_, i) => i + 1).map((f) => (
                <line
                  key={f}
                  x1={fx(f)} y1={STR_TOP - 18}
                  x2={fx(f)} y2={geo.strBot + 18}
                  stroke="#3C3A32"
                  strokeWidth={f === 12 || f === 24 ? 2.5 : 1.5}
                  style={{ transition: "y2 0.4s cubic-bezier(0.32, 0.72, 0, 1)" }}
                />
              ))}

              {/* Nut */}
              <rect
                x={NUT_X - 3} y={STR_TOP - 18}
                width={6} height={geo.strBot - STR_TOP + 36}
                fill="#C8C0AE" rx="1"
                style={{ transition: "height 0.4s cubic-bezier(0.32, 0.72, 0, 1)" }}
              />

              {/* Strings — render MAX_STRINGS slots, hide unused ones */}
              {Array.from({ length: MAX_STRINGS }, (_, i) => {
                const visible = i < preset.tuning.length;
                return (
                  <line
                    key={i}
                    x1={NUT_X} y1={geo.sy(i)}
                    x2={LAST_FRET_X} y2={geo.sy(i)}
                    stroke="#9A9486"
                    strokeWidth={visible ? geo.widths[i] ?? 1 : 0}
                    opacity={visible ? 0.4 : 0}
                    style={{ transition: "y1 0.4s cubic-bezier(0.32,0.72,0,1), y2 0.4s cubic-bezier(0.32,0.72,0,1), opacity 0.3s ease" }}
                  />
                );
              })}

              {/* String labels — render MAX_STRINGS slots */}
              {Array.from({ length: MAX_STRINGS }, (_, i) => {
                const visible = i < preset.labels.length;
                return (
                  <text
                    key={i}
                    x={16} y={geo.sy(i) + 4}
                    fill="#5A5850"
                    fontSize="11"
                    fontFamily="'JetBrains Mono', monospace"
                    fontWeight="500"
                    opacity={visible ? 1 : 0}
                    style={{ transition: "y 0.4s cubic-bezier(0.32,0.72,0,1), opacity 0.3s ease" }}
                  >
                    {visible ? preset.labels[i] : ""}
                  </text>
                );
              })}

              {/* Fret numbers (below neck) */}
              {LABELED_FRETS.map((f) => (
                <text
                  key={f}
                  x={ncx(f)} y={geo.strBot + 32}
                  fill="#5A5850"
                  fontSize="10"
                  fontFamily="'JetBrains Mono', monospace"
                  textAnchor="middle"
                  style={{ transition: "y 0.4s cubic-bezier(0.32, 0.72, 0, 1)" }}
                >
                  {f}
                </text>
              ))}

              {/* Scale notes */}
              <ScaleNotes
                scale={scale}
                preset={preset}
                geo={geo}
                showLetters={showLetters}
              />
            </svg>
          </div>
        </section>

        <p className="text-muted/50 font-mono text-[10px] tracking-[0.2em] uppercase mt-6 text-center">
          Select a key above to see Nashville numbers on the neck
        </p>
      </div>
    </div>
  );
}

/* ─── Toggle pill ─── */

function TogglePill({
  active,
  onClick,
  label,
  title,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={[
        "px-2.5 py-1.5 rounded-md font-mono text-[11px] tracking-wide cursor-pointer select-none whitespace-nowrap",
        "active:scale-[0.97]",
        active
          ? "bg-accent text-void font-semibold"
          : "bg-surface text-muted border border-white/[0.06] hover:text-bone",
      ].join(" ")}
      style={{ transition: TRANSITION }}
    >
      {label}
    </button>
  );
}

/* ─── Fretboard Scale Notes ─── */

interface Geo {
  strBot: number;
  sy: (i: number) => number;
  [k: string]: unknown;
}

function ScaleNotes({
  scale,
  preset,
  geo,
  showLetters,
}: {
  scale: ScaleNote[];
  preset: TuningPreset;
  geo: Geo;
  showLetters: boolean;
}) {
  // Render a fixed grid: MAX_STRINGS * (TOTAL_FRETS+1) so elements persist across tuning changes
  return (
    <>
      {Array.from({ length: MAX_STRINGS }, (_, strIdx) =>
        Array.from({ length: TOTAL_FRETS + 1 }, (__, fret) => {
          const stringActive = strIdx < preset.tuning.length;
          const open = stringActive ? preset.tuning[strIdx] : 0;
          const noteIdx = (open + fret) % 12;
          const degree = stringActive ? findDegree(noteIdx, scale) : undefined;
          const active = stringActive && !!degree;
          const cx = ncx(fret);
          const cy = geo.sy(strIdx);
          const color = degree ? DEGREE_COLORS[degree.degree - 1] : "#222";
          const isRoot = degree?.degree === 1;
          const r = isRoot ? 16 : 13;
          const label = showLetters
            ? (degree?.name ?? "")
            : String(degree?.degree ?? "");

          return (
            <g
              key={`${strIdx}-${fret}`}
              style={{
                opacity: active ? 1 : 0,
                transition: "opacity 0.4s cubic-bezier(0.32, 0.72, 0, 1)",
              }}
            >
              {isRoot && (
                <circle
                  cx={cx} cy={cy} r={24}
                  fill={color}
                  style={{
                    opacity: active ? 0.12 : 0,
                    transition: "opacity 0.4s, fill 0.4s, cy 0.4s cubic-bezier(0.32,0.72,0,1)",
                  }}
                />
              )}
              <circle
                cx={cx} cy={cy} r={r}
                fill={color}
                style={{ transition: "fill 0.4s cubic-bezier(0.32,0.72,0,1), cy 0.4s cubic-bezier(0.32,0.72,0,1)" }}
              />
              <text
                x={cx}
                y={cy + (isRoot ? 4.5 : 3.5)}
                fill="#0C0C0A"
                fontSize={isRoot ? "13" : label.length > 1 ? "10" : "12"}
                fontWeight="700"
                fontFamily="'JetBrains Mono', monospace"
                textAnchor="middle"
                style={{ transition: "y 0.4s cubic-bezier(0.32,0.72,0,1)" }}
              >
                {label}
              </text>
            </g>
          );
        }),
      )}
    </>
  );
}
