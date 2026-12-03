"use client";
import { useEffect, useRef } from "react";

/*
  "Made of possibilities": the band drawn as a flat row of modules (top view, true
  proportions: 18 wide across the wrist, 9 along the strap), told in three scroll states.
    A  the base every ORBIT starts with: Battery, Health, Core (2 slots)
    B  optional modules join the row: Recorder, a second Battery, Outdoor
    C  the strap curls into a closed loop with the modules on top
  The order follows the 3D model's arrangement rule: Health in the middle, Core next to it
  on the thumb side, Outdoor beyond Core, batteries and Recorder on the other side.
  All modules share one aluminium finish, so they look alike; only Core's two caps and the
  Recorder carry a light. Labels name what each one does.
*/

type Key = "rec" | "bat2" | "bat1" | "health" | "core1" | "core2" | "out";
const ROW: { k: Key; base: boolean; dot?: boolean }[] = [
  { k: "rec", base: false, dot: true },
  { k: "bat2", base: false },
  { k: "bat1", base: true },
  { k: "health", base: true },
  { k: "core1", base: true, dot: true },
  { k: "core2", base: true, dot: true },
  { k: "out", base: false },
];
type Group = {
  id: string;
  members: Key[];
  side: "above" | "below";
  name: [string, string];
  line: [string, string];
  extra?: [string, string];
};
const GROUPS: Group[] = [
  {
    id: "rec",
    members: ["rec"],
    side: "above",
    name: ["Recorder", "Recorder"],
    line: ["Two microphones. Hold to record.", "两颗麦克风，按住录音。"],
  },
  {
    id: "bat",
    members: ["bat1", "bat2"],
    side: "below",
    name: ["Battery", "电池"],
    line: ["Power. Add more for longer.", "供电。多加一块，续航更久。"],
  },
  {
    id: "health",
    members: ["health"],
    side: "above",
    name: ["Health", "Health"],
    line: ["Heart rate, blood oxygen, temperature.", "心率、血氧、体温。"],
    extra: ["Or Health Pro, for ECG and stress.", "或换成 Health Pro，加入心电和压力监测。"],
  },
  {
    id: "core",
    members: ["core1", "core2"],
    side: "below",
    name: ["Core", "Core"],
    line: ["Brain, haptics and two lights.", "主控、振动和两颗指示灯。"],
  },
  {
    id: "out",
    members: ["out"],
    side: "above",
    name: ["Outdoor", "Outdoor"],
    line: ["GPS, altitude and compass.", "定位、海拔和指南针。"],
  },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};

// Sizes in "u" (1u = 1 mm of the module, scaled to the screen).
const TW = 9, // along the strap
  TH = 18, // across the wrist
  GAP = 0.35,
  PITCH = TW + GAP,
  STRAP_W = 18, // drawn as wide as the modules
  RING_R = 26, // loop radius once closed
  STRAP_L = 2 * Math.PI * RING_R,
  RING_SQUASH = 0.5; // tiles and strap read as a thin ring once closed

export default function ModuleStory({ zh }: { zh: boolean }) {
  const t = (en: string, cn: string) => (zh ? cn : en);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sec = section.current,
      box = stage.current;
    if (!sec || !box) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const tiles = new Map(
      [...box.querySelectorAll<HTMLElement>("[data-tile]")].map((el) => [el.dataset.tile as Key, el]),
    );
    const labels = [...box.querySelectorAll<HTMLElement>("[data-group]")];
    const brackets = [...box.querySelectorAll<HTMLElement>("[data-bracket]")];
    const beats = [...sec.querySelectorAll<HTMLElement>("[data-beat]")];
    const strap = box.querySelector<SVGPathElement>(".ms-strap path")!;
    const svg = box.querySelector<SVGSVGElement>(".ms-strap")!;
    let frame = 0;

    const draw = () => {
      frame = 0;
      const r = sec.getBoundingClientRect();
      const span = Math.max(1, r.height - innerHeight);
      const p = reduce.matches ? 0.5 : clamp(-r.top / span);
      // 0 when the section's top reaches the bottom of the window, 1 when it reaches the top:
      // the base row assembles while the section scrolls into view
      const enter = reduce.matches ? 1 : clamp(1 - r.top / innerHeight);
      const W = box.clientWidth,
        H = box.clientHeight;
      const u = Math.min(W / 84, H / 74, 9);
      const cx = W / 2,
        cy = H / 2;

      const ab = ease(0.3, 0.48, p); // base row -> row with options
      const curl = ease(0.6, 0.9, p); // row -> closed loop
      const labelOn = 1 - ease(0.56, 0.66, p);
      const squash = 1 - (1 - RING_SQUASH) * curl;

      // x of each tile in the flat row, for state A (base only) and B (all)
      const idxB = (k: Key) => ROW.findIndex((m) => m.k === k);
      const baseKeys = ROW.filter((m) => m.base).map((m) => m.k);
      const xB = (k: Key) => (idxB(k) - (ROW.length - 1) / 2) * PITCH;
      const xA = (k: Key) =>
        baseKeys.includes(k)
          ? (baseKeys.indexOf(k) - (baseKeys.length - 1) / 2) * PITCH
          : xB(k);

      // curl: arc length s along the strap, curvature k (0 = flat, 1/R = closed loop)
      const k = curl / RING_R;
      const at = (s: number) =>
        k < 1e-6
          ? { x: s, y: 0, a: 0 }
          : { x: Math.sin(k * s) / k, y: (1 - Math.cos(k * s)) / k, a: k * s };
      const half = STRAP_L / 2;
      const maxY = k < 1e-6 ? 0 : (1 - Math.cos(Math.min(k * half, Math.PI))) / k;
      const shiftY = -maxY / 2;

      const pos = new Map<Key, { x: number; y: number; a: number; o: number }>();
      ROW.forEach((m, i) => {
        const s = xA(m.k) + (xB(m.k) - xA(m.k)) * ab;
        const q = at(s);
        let o: number;
        if (m.base) o = ease(0.3 + (i - 2) * 0.08, 0.7 + (i - 2) * 0.08, enter);
        else o = ease(0.3 + i * 0.012, 0.42 + i * 0.012, reduce.matches ? 1 : p);
        pos.set(m.k, { x: q.x, y: q.y + shiftY, a: q.a, o });
        const el = tiles.get(m.k)!;
        el.style.width = `${TW * u}px`;
        el.style.height = `${TH * u}px`;
        el.style.borderRadius = `${1.8 * u}px`;
        el.style.transform = `translate(${cx + q.x * u - (TW * u) / 2}px, ${cy + (q.y + shiftY) * u - (TH * u) / 2}px) rotate(${q.a}rad) scaleY(${squash})`;
        el.style.opacity = String(o);
        el.classList.toggle("is-option", !m.base && curl < 0.5);
      });

      // strap: a thick line sampled along the same curve
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const pts: string[] = [];
      for (let n = 0; n <= 120; n++) {
        const q = at(-half + (STRAP_L * n) / 120);
        pts.push(`${(cx + q.x * u).toFixed(1)},${(cy + (q.y + shiftY) * u).toFixed(1)}`);
      }
      strap.setAttribute("d", `M${pts.join("L")}`);
      // round ends overlap where the loop closes, so no hairline shows at the join
      strap.setAttribute("stroke-linecap", curl > 0.5 ? "round" : "butt");
      strap.setAttribute("stroke-width", String(STRAP_W * u * squash));
      svg.style.opacity = String(ease(0.2, 0.6, enter));

      // labels and brackets: centred on their visible members, above or below the row
      labels.forEach((el) => {
        const g = GROUPS.find((x) => x.id === el.dataset.group)!;
        const vis = g.members.map((m) => pos.get(m)!).filter((q) => q.o > 0.02);
        const o = (vis.length ? Math.max(...vis.map((q) => q.o)) : 0) * labelOn;
        const mid = vis.length ? vis.reduce((a, q) => a + q.x, 0) / vis.length : 0;
        const y = g.side === "above" ? cy - (TH / 2) * u - 22 : cy + (TH / 2) * u + 22;
        el.style.transform = `translate(${cx + mid * u}px, ${y}px) translate(-50%, ${g.side === "above" ? "-100%" : "0"})`;
        el.style.opacity = String(o);
        el.style.maxWidth = `${Math.max(2.4 * PITCH * u, 96)}px`;
        const extra = el.querySelector<HTMLElement>("[data-extra]");
        if (extra) extra.style.opacity = String(ab);
      });
      brackets.forEach((el) => {
        const g = GROUPS.find((x) => x.id === el.dataset.bracket)!;
        const vis = g.members.map((m) => pos.get(m)!).filter((q) => q.o > 0.02);
        const o = (vis.length ? Math.max(...vis.map((q) => q.o)) : 0) * labelOn;
        if (!vis.length) return void (el.style.opacity = "0");
        const x0 = Math.min(...vis.map((q) => q.x)) - TW / 2,
          x1 = Math.max(...vis.map((q) => q.x)) + TW / 2;
        const y = g.side === "above" ? cy - (TH / 2) * u - 12 : cy + (TH / 2) * u + 8;
        el.style.width = `${(x1 - x0) * u}px`;
        el.style.transform = `translate(${cx + x0 * u}px, ${y}px)`;
        el.style.opacity = String(o);
        el.classList.toggle("below", g.side === "below");
      });

      // copy: beat 1 while the base row is shown, beat 2 once options join
      const b2 = reduce.matches ? 1 : ease(0.3, 0.38, p);
      beats.forEach((el) => {
        const o = el.dataset.beat === "1" ? 1 - b2 : b2;
        el.style.opacity = String(o);
        el.setAttribute("aria-hidden", String(o < 0.5));
      });
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    reduce.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      reduce.removeEventListener("change", request);
    };
  }, []);

  return (
    <section className="module-story" id="system" ref={section}>
      <div className="ms-sticky">
        <div className="ms-copy">
          <h2>{t("Made of possibilities.", "每一块，都是一种可能。")}</h2>
          <div className="ms-beats">
            <p data-beat="1">
              {t(
                "Each module adds one ability. Core, Health and Battery are where every ORBIT starts.",
                "每块模块带来一种能力。每一条 ORBIT 都以 Core、Health 和电池为基础。",
              )}
            </p>
            <p data-beat="2">
              {t(
                "Add Health Pro, Recorder or Outdoor when you need them. Nothing you don’t.",
                "需要时再加 Health Pro、Recorder 或 Outdoor；用不上的，一块也不必多加。",
              )}
            </p>
          </div>
        </div>
        <div
          className="ms-stage"
          ref={stage}
          role="img"
          aria-label={t(
            "Diagram: the band as a row of modules. Battery, Health and a two-slot Core form the base; Recorder, a second Battery and Outdoor can be added; the strap then closes into a loop.",
            "示意图：手环展开成一排模块。电池、Health 和占两格的 Core 是基础款；可以再加 Recorder、第二块电池和 Outdoor；最后表带合拢成一圈。",
          )}
        >
          <svg className="ms-strap" aria-hidden="true">
            <path fill="none" />
          </svg>
          {ROW.map((m) => (
            <span key={m.k} className="ms-tile" data-tile={m.k} aria-hidden="true">
              {m.dot && <i />}
            </span>
          ))}
          {GROUPS.filter((g) => g.members.length > 1).map((g) => (
            <span key={g.id} className="ms-bracket" data-bracket={g.id} aria-hidden="true" />
          ))}
          {GROUPS.map((g) => (
            <span key={g.id} className="ms-label" data-group={g.id} aria-hidden="true">
              <b>{g.name[zh ? 1 : 0]}</b>
              <span>{g.line[zh ? 1 : 0]}</span>
              {g.extra && <span data-extra>{g.extra[zh ? 1 : 0]}</span>}
            </span>
          ))}
        </div>
        <p className="ms-note">
          {t(
            "Proposed modules for the first version. Functions are not yet validated.",
            "第一版的拟定模块，功能尚未验证。",
          )}
        </p>
      </div>
    </section>
  );
}
