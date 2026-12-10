"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import DATA from "./configurator-data.json";

/*
  "Made of possibilities": build your own ORBIT.
  The product is the hero: the band on a very light hand, each kind of module named by a thin
  leader. Under it, the build's name and battery life, then two rows of choices: what it does
  (Health or Health Pro, Recorder, Outdoor) and battery life. The band holds at most 7 places
  (Core and Health Pro take two, every other module one), so functions and batteries share
  the same room: a battery tier that does not fit is disabled, and adding a function that
  does not fit removes a battery to make room, and says so.

  Every combination is pre-rendered from the ORBIT 3D model with one fixed camera (above
  the back of the left wrist, looking toward the hand). Each image is only the band and its
  modules; the hand underneath is a separate layer that never changes. Module order follows
  the model's arrangement rule, so nobody arranges anything.

  Hovering (or focusing) a choice previews it on the band: the module that would be added
  or removed is drawn dashed, in the layout the band would have afterwards.
*/

type Data = {
  W: number;
  H: number;
  crop: [number, number, number, number];
  hand: [number, number][][];
  configs: Record<
    string,
    {
      types: Record<string, string>;
      anchors: Record<string, [number, number]>;
      // mm is one module, or several for a jump of more than one battery tier (bat2, bat3).
      ghosts: Record<string, { mm: number | number[]; paths: [number, number][][] }>;
    }
  >;
};
const D = DATA as unknown as Data;

export type Cfg = { pro: boolean; bat: number; rec: boolean; out: boolean };
export type Ghost = "rec" | "out" | "bat" | "bat2" | "bat3" | "health";
export type Preview = { cfg: Cfg; ghost?: Ghost; mode?: "add" | "remove" | "swap"; trimmed?: boolean };
// A build's name, [English, Chinese] (the "Your day" cards use it too, after their line).
export const nameOf = (c: Cfg) => COPY[`${c.pro ? "p" : "h"}${c.rec ? "r" : ""}${c.out ? "o" : ""}`].head;
// The corner mark a tile shows on hover: what choosing it does to the band.
const ACT: Record<"add" | "remove" | "swap", string> = {
  add: "M6 2v8M2 6h8",
  remove: "M2 6h8",
  swap: "M2 4.2h7.6M7.8 2.2l1.9 2-1.9 2M10 7.8H2.4M4.2 5.8l-1.9 2 1.9 2",
};
const Act = ({ mode }: { mode?: Preview["mode"] }) =>
  mode ? (
    <span className="cf-act" aria-hidden="true">
      <svg viewBox="0 0 12 12">
        <path d={ACT[mode]} />
      </svg>
    </span>
  ) : null;

const keyOf = (c: Cfg) => `${c.pro ? "p" : "h"}${c.bat}${c.rec ? "r" : ""}${c.out ? "o" : ""}`;
const src = (k: string, g?: Ghost) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/config/${k}${g ? `-${g}` : ""}.webp`;

// The modules drawn dashed for a preview, as a set of module positions.
const ghostMms = (g: Ghost | undefined, c: Data["configs"][string]) => {
  const mm = g && c.ghosts[g] ? c.ghosts[g].mm : [];
  return new Set(Array.isArray(mm) ? mm : [mm]);
};
// The module places a preview draws dashed, on a given build (the Studio draws them on its own pictures).
export const ghostAt = (key: string, g?: Ghost) => [...ghostMms(g, D.configs[key])];
// Which module sits in each place of a build, place by place.
export const typesOf = (key: string) => D.configs[key].types;

// What choosing `next` does to the build `cfg`, and its preview: added modules show dashed on the build they lead
// to, removed ones on this one; Health and Health Pro swap in place.
export const previewOf = (cfg: Cfg, next: Cfg): Preview | null => {
  if (keyOf(next) === keyOf(cfg)) return null;
  const trimmed = next.bat < cfg.bat && (next.pro !== cfg.pro || next.rec !== cfg.rec || next.out !== cfg.out);
  if (next.pro !== cfg.pro) return { cfg: next, ghost: "health", mode: "swap", trimmed };
  if (next.rec !== cfg.rec)
    return next.rec ? { cfg: next, ghost: "rec", mode: "add", trimmed } : { cfg, ghost: "rec", mode: "remove" };
  if (next.out !== cfg.out)
    return next.out ? { cfg: next, ghost: "out", mode: "add", trimmed } : { cfg, ghost: "out", mode: "remove" };
  const d = next.bat - cfg.bat;
  const batGhost = (k: number) => (k === 1 ? "bat" : (`bat${k}` as Ghost));
  if (d > 0) return { cfg: next, ghost: batGhost(d), mode: "add" };
  if (d < 0) return { cfg, ghost: batGhost(-d), mode: "remove" };
  return { cfg: next };
};

// The band holds 7 places. Core and Health Pro take two, every other module one.
export const ROOM = 7;
export const MAX_BAT = 4;
export const used = (c: Cfg) => 2 + (c.pro ? 2 : 1) + c.bat + (c.rec ? 1 : 0) + (c.out ? 1 : 0);
export const fits = (c: Cfg) => used(c) <= ROOM;
// Functions come first: when one does not fit, batteries make room (at least one stays).
export const fitBat = (c: Cfg): Cfg => ({ ...c, bat: Math.max(1, Math.min(c.bat, ROOM - used({ ...c, bat: 0 }))) });

/*
  Estimates. Capacity comes from the 3D model (cell volume × ~70 mAh/cm³): a Battery module
  ≈ 24.5 mAh, Health ≈ 23 mAh, Health Pro ≈ 33 mAh, 80% usable. Draw comes from the module
  discussion record: everyday use (health tracking, Core) ≈ 0.15 mA, Health Pro ≈ 0.05 mA more
  (our guess); recording ≈ 3.5 mA and GPS ≈ 17.5 mA only while in use. Recorder and Outdoor are
  assumed to draw almost nothing when idle, so days are for everyday use, and recording and
  GPS are given as hours on a full charge, the way watches quote workout time.
*/
const usable = (c: Cfg) => ((c.pro ? 33 : 23) + c.bat * 24.5) * 0.8;
const idle = (c: Cfg) => 0.15 + (c.pro ? 0.05 : 0);
export const days = (c: Cfg) => Math.round(usable(c) / (idle(c) * 24));
export const recHours = (c: Cfg) => Math.max(1, Math.round(usable(c) / (3.5 + idle(c))));
export const gpsHours = (c: Cfg) => Math.max(1, Math.round(usable(c) / (17.5 + idle(c))));

export const NAME: Record<string, [string, string]> = {
  core: ["Core", "Core"],
  health: ["Health", "Health"],
  hpro: ["Health Pro", "Health Pro"],
  bat: ["Battery", "电池"],
  rec: ["Recorder", "Recorder"],
  out: ["Outdoor", "Outdoor"],
};

// One line for the module being previewed, shown under its label (and under any module's label while it or its
// leader is hovered).
export const DESC: Record<string, [string, string]> = {
  core: ["Brain, haptics and two lights.", "主控、振动和两颗指示灯。"],
  health: ["Sleep, heart rate, blood oxygen.", "睡眠、心率、血氧。"],
  hpro: ["Adds ECG and stress.", "增加心电和压力监测。"],
  rec: ["Two mics. Hold Core to record.", "两颗麦克风，按住 Core 录音。"],
  out: ["GPS, altitude and compass.", "定位、海拔和指南针。"],
};

// The line for a module already on the band, shown while its label or leader is hovered: what it does, or for
// batteries what each one gives this build.
export const aboutOf = (type: string, c: Cfg, zh: boolean) => {
  if (type === "bat") {
    const n = days(c) - days({ ...c, bat: Math.max(0, c.bat - 1) });
    return zh ? `每块约可用 ${n} 天。` : `About ${n} days each.`;
  }
  return DESC[type]?.[zh ? 1 : 0] || "";
};

/*
  What each build is for, written for each combination rather than pieced together.
  Key: h/p (Health or Health Pro), then r (Recorder) and o (Outdoor). Battery count does not
  change the words. "Our pick" is our recommendation; there is no sales data to say what
  people choose most.
*/
export const COPY: Record<string, { head: [string, string]; line: [string, string] }> = {
  h: {
    // Who it is for: a short badge and a line. [English, Chinese] pairs.
    head: ["Knows you by heart.", "越戴越懂你。"],
    line: [
      "Sleep, heart rate, blood oxygen and temperature, learned night by night.",
      "睡眠、心率、血氧和体温，每晚都在熟悉你的常态。",
    ],
  },
  p: {
    head: ["Closer to the heart.", "离你的心，更近一步。"],
    line: ["Adds ECG and stress, so you see more of what's going on inside.", "加入心电和压力监测，看到身体更多的变化。"],
  },
  hr: {
    head: ["Never miss a word.", "一字不落。"],
    line: ["Hold Core to keep a thought, a meeting, a promise.", "按住 Core，留下一个想法、一场会议、一句承诺。"],
  },
  ho: {
    head: ["Every step, on the map.", "每一步，都在地图上。"],
    line: ["GPS, altitude and compass log the route, the climb and the way home.", "定位、海拔和指南针，记下路线、爬升和回家的路。"],
  },
  hro: {
    head: ["Out there. On the record.", "走出去，也记下来。"],
    line: ["Your health, your voice and your route, from one band.", "健康、声音和路线，一条表带全记下。"],
  },
  pr: {
    head: ["Head and heart.", "心中有数，言犹在耳。"],
    line: ["ECG and stress on one side, every word worth keeping on the other.", "一边是心电和压力，一边是值得留下的每句话。"],
  },
  po: {
    head: ["Built for the climb.", "为攀登而生。"],
    line: ["Heart, effort and altitude, measured all the way up.", "心率、体力消耗和海拔，一路量到山顶。"],
  },
  pro: {
    head: ["Leave nothing out.", "一样都不落下。"],
    line: ["Everything this band can sense, hear and find.", "能感知的、能听的、能找的，全都在腕上。"],
  },
};

// The part of the full render frame that the stage shows (render pixels): the band spans
// y 1453–2294; some hand shows above it and a little forearm below.
const VB = { x: 0, y: 637, w: 2400, h: 2021 };
// Fades of the hand (render pixels): in from the top, out toward the elbow, out to the right.
const FADE = { in0: 637, in1: 997, out0: 2108, out1: 2640, right0: 1850, right1: 2350 };
const CX = 1200;

// Small line icons for the choices, drawn on a 16-unit grid in the text colour.
const ICON: Record<string, React.ReactNode> = {
  // Core is the one every ORBIT has: the ORBIT mark (the logo's six arcs, from app/icon.svg, scaled to 16).
  core: (
    <path transform="scale(0.02)" strokeWidth={80}
      d="M589.057 193.463C633.214 233.883 661.45 285.198 673.417 339.533M484.357 667.039C429.687 684.253 370.608 684.385 315.635 667.058M210.943 606.537C166.786 566.117 138.55 514.802 126.583 460.467M315.643 132.961C370.314 115.747 429.392 115.615 484.365 132.942M126.561 339.524C138.883 283.564 168.751 232.148 210.936 193.447M673.439 460.476C661.117 516.436 631.249 567.851 589.064 606.553" />
  ),
  // A bed: Health's everyday job is sleep and recovery, like a smart ring.
  health: (
    <>
      <path className="f" d="M1.4 3.6a.9.9 0 0 1 1.8 0V9h11.5a.9.9 0 0 1 .9.9v3.6a.9.9 0 0 1-1.8 0V12H3.2v1.5a.9.9 0 0 1-1.8 0Z" />
      <rect className="f" x="4" y="6.1" width="3.3" height="2.3" rx="1.15" />
      <path className="f" d="M8.1 5.9h5.1a1.7 1.7 0 0 1 1.7 1.7v.8H8.1Z" />
    </>
  ),
  // A heart: Health Pro adds ECG and stress.
  hpro: <path className="f" d="M8 14S1.8 10.4 1.8 6A3.2 3.2 0 0 1 8 4.6 3.2 3.2 0 0 1 14.2 6C14.2 10.4 8 14 8 14Z" />,
  // A microphone.
  rec: (
    <>
      <rect className="f" x="5.4" y="1.2" width="5.2" height="8.6" rx="2.6" />
      <path d="M3.4 7.6a4.6 4.6 0 0 0 9.2 0M8 12.2v2.4M5.6 14.6h4.8" />
    </>
  ),
  // A route from a start point to an end point: Outdoor logs where you went.
  out: (
    <>
      <circle className="f" cx="3" cy="12.8" r="2" />
      <path d="M4.6 12.8H9.2a2.4 2.4 0 0 0 0-4.8H6.8a2.4 2.4 0 0 1 0-4.8h4.6" />
      <circle className="f" cx="13" cy="3.2" r="2" />
    </>
  ),
};
export const Icon = ({ id }: { id: string }) => (
  <svg className={`cf-ico ${id}`} viewBox="0 0 16 16" aria-hidden="true">
    {ICON[id]}
  </svg>
);
// The band's places for a build, as the configurator's head draws them (no preview): the modules in band order,
// the free places split between the two ends (or left out, once the modules are chosen). The Studio's Modules
// button wears it.
export const Places = ({ cfg, room = true }: { cfg: Cfg; room?: boolean }) => {
  const free = room ? ROOM - used(cfg) : 0;
  const blocks = Object.entries(D.configs[keyOf(cfg)].types)
    .map(([mm, type]) => ({ mm: Number(mm), type }))
    .sort((a, b) => a.mm - b.mm);
  return (
    <span className="cf-places" aria-hidden="true">
      {Array.from({ length: Math.floor(free / 2) }, (_, i) => (
        <i key={`l${i}`} className="free" />
      ))}
      {blocks.map((b) => (
        <i key={b.mm} className={b.type} />
      ))}
      {Array.from({ length: free - Math.floor(free / 2) }, (_, i) => (
        <i key={`r${i}`} className="free" />
      ))}
    </span>
  );
};
// A battery with one bar per Battery module, so the tiers read as battery life at a glance.
// solid: one full battery, the inside filled in one piece (no bars to count)
export const Cells = ({ n = MAX_BAT, solid = false }: { n?: number; solid?: boolean }) => (
  <svg className="cf-cells" viewBox="0 0 23 12" aria-hidden="true">
    <rect x="0.7" y="0.7" width="19.6" height="10.6" rx="2.6" />
    <rect className="nub" x="20.9" y="4" width="1.5" height="4" rx="0.6" />
    {solid ? (
      <rect className="bar on" x="2.45" y="2.6" width="16.1" height="6.8" rx="1.1" />
    ) : (
      Array.from({ length: MAX_BAT }, (_, i) => (
        // Even gaps all round: 1.2 between bars and to the inside of the case.
        <rect key={i} className={i < n ? "bar on" : "bar"} x={2.45 + i * 4.325} y="2.6" width="3.125" height="6.8" rx="0.9" />
      ))
    )}
  </svg>
);

// What the film shows once the build is folded away: its name, battery life in days and its modules' types in
// band order ("core", "hpro", "health", "rec", "out", "bat").
export type BuildSummary = { name: string; days: number; blocks: string[]; cfg: Cfg };
// The Build page (app/Studio.tsx), opened on its first step with a build: aluminium modules on the sand woven band,
// the look the main page starts from, so a link from here lands on the same band.
export const studioHref = (c: Cfg = { pro: false, bat: 1, rec: false, out: false }) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/build/?b=${keyOf(c)}&f=alu&s=nato-sand`;

// preset: a build to start from (a "Your day" card's), applied each time its n changes.
export default function Configurator({
  zh,
  onChange,
  preset,
}: {
  zh: boolean;
  onChange?: (s: BuildSummary) => void;
  preset?: { cfg: Cfg; n: number } | null;
}) {
  const t = (en: string, cn: string) => (zh ? cn : en);
  const pick = (p: [string, string]) => p[zh ? 1 : 0];

  const [cfg, setCfg] = useState<Cfg>({ pro: false, bat: 1, rec: false, out: false });
  useEffect(() => {
    if (preset) setCfg(fitBat(preset.cfg));
    // only a new preset (a new n) applies; the build stays the reader's after that
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset?.n]);
  const [notice, setNotice] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [hover, setHover] = useState<Cfg | null>(null);
  // the label (or leader) under the pointer: its module's line shows under it
  const [tip, setTip] = useState<string | null>(null);
  const shown = preview ? preview.cfg : cfg;
  const shownKey = keyOf(shown);
  const ghost = preview?.ghost;
  const data = D.configs[shownKey];
  const image = src(shownKey, ghost);

  // Stage width, for placing the labels in screen pixels, and the room beside the stage inside the card
  // (labels may reach into it).
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [room, setRoom] = useState({ l: 0, r: 0 });
  useLayoutEffect(() => {
    const el = stage.current;
    const sec = el?.closest("section");
    if (!el || !sec) return;
    const measure = () => {
      setScale(el.clientWidth / VB.w);
      const a = el.getBoundingClientRect(),
        b = sec.getBoundingClientRect(),
        // the site is drawn larger on a big screen (zoom on the page): measured on screen, back in its own px
        z = a.width / (el.clientWidth || a.width) || 1;
      setRoom({ l: Math.round((a.left - b.left) / z), r: Math.round((b.right - a.right) / z) });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(sec);
    measure();
    return () => ro.disconnect();
  }, []);

  // Cross-fade between band images: the newest layer shows once loaded, older ones then go.
  const [layers, setLayers] = useState<{ src: string; ready: boolean }[]>([{ src: image, ready: false }]);
  useEffect(() => {
    // Coming back to an image still on screen moves it to the top instead of adding it twice.
    setLayers((ls) =>
      ls[ls.length - 1].src === image
        ? ls
        : [
            ...ls.filter((l) => l.src !== image).slice(-2),
            { src: image, ready: ls.some((l) => l.src === image && l.ready) },
          ],
    );
  }, [image]);
  const top = layers[layers.length - 1];
  // Load through Image(): an SVG <image> may finish before hydration and never report it.
  useEffect(() => {
    if (top.ready) return;
    const im = new Image();
    let live = true;
    const done = () =>
      live && setLayers((ls) => ls.map((l) => (l.src === top.src ? { ...l, ready: true } : l)));
    im.onload = done;
    im.src = top.src;
    if (im.complete && im.naturalWidth) done();
    return () => {
      live = false;
    };
  }, [top.src, top.ready]);
  useEffect(() => {
    if (!top.ready || layers.length < 2) return;
    const id = setTimeout(() => setLayers((ls) => ls.slice(-1)), 320);
    return () => clearTimeout(id);
  }, [top.ready, layers.length]);

  // What each choice would do, and its preview.
  const previewFor = (next: Cfg): Preview | null => previewOf(cfg, next);
  const nextFor = useMemo(
    () => ({
      pro: (pro: boolean) => fitBat({ ...cfg, pro }),
      rec: fitBat({ ...cfg, rec: !cfg.rec }),
      out: fitBat({ ...cfg, out: !cfg.out }),
      bat: (bat: number) => ({ ...cfg, bat }),
    }),
    [cfg],
  );
  // Warm the cache with every image the current build can switch or preview to.
  useEffect(() => {
    const all = [nextFor.pro(!cfg.pro), nextFor.rec, nextFor.out];
    for (let b = 1; b <= MAX_BAT; b++) if (fits(nextFor.bat(b))) all.push(nextFor.bat(b));
    all.forEach((n) => {
      const p = previewFor(n);
      if (p) new Image().src = src(keyOf(p.cfg), p.ghost);
      new Image().src = src(keyOf(n));
    });
    // previewFor only depends on cfg, which nextFor already tracks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextFor]);
  // Hovering or focusing a choice previews it on the band and in the name above.
  const look = (next: Cfg | null) => {
    setPreview(next && previewFor(next));
    setHover(next);
  };
  const bind = (next: Cfg) => ({
    onMouseEnter: () => look(next),
    onMouseLeave: () => look(null),
    onFocus: () => look(next),
    onBlur: () => look(null),
    onClick: () => {
      const p = previewFor(next);
      setNotice(!!p?.trimmed);
      setCfg(next);
      setPreview(null);
      setHover(null);
    },
  });

  /*
    Labels: one per kind of module on each side of the wrist ("Battery ×2"), plus the previewed
    module on its own, dashed. Leaders rise from the far edge of a module's cap, then run out
    to a column beyond the outermost module on that side; outer modules get the lower labels,
    so leaders never cross.
  */
  // laid out with the hovered label's own line under it (tipKey), the way a preview's line sits under its label
  const lay = (tipKey: string | null) => {
    if (!scale) return [];
    const ghostSet = ghostMms(ghost, data);
    type G = { key: string; type: string; name: string; mms: string[]; ghost: boolean; right: boolean };
    const groups: Record<string, G> = {};
    for (const [mm, type] of Object.entries(data.types)) {
      const isGhost = ghostSet.has(Number(mm));
      const right = data.anchors[mm][0] > CX;
      const key = isGhost ? "ghost" : `${type}-${right}`;
      if (!groups[key]) groups[key] = { key, type, name: pick(NAME[type]), mms: [], ghost: isGhost, right };
      groups[key].mms.push(mm);
    }
    const sign = preview?.mode === "add" ? "+ " : preview?.mode === "remove" ? "− " : "";
    // What the previewed module brings (or takes away), in a line or two under its name.
    const desc: string[] = [];
    if (preview?.mode && ghostSet.size) {
      const type = data.types[[...ghostSet][0]];
      if (type === "bat") {
        const n =
          preview.mode === "add"
            ? days(preview.cfg) - days(cfg)
            : days(cfg) - days({ ...cfg, bat: cfg.bat - ghostSet.size });
        desc.push(
          preview.mode === "add"
            ? t(`About ${n} more days.`, `续航多约 ${n} 天。`)
            : t(`About ${n} fewer days.`, `续航少约 ${n} 天。`),
        );
      } else if (preview.mode !== "remove" && DESC[type]) desc.push(pick(DESC[type]));
      if (preview.trimmed) desc.push(t("One battery fewer, to make room.", "需要腾出位置，会少一块电池。"));
    }
    const placed = Object.values(groups).map((g) => {
      const mm = g.mms.reduce((a, b) => (Math.abs(data.anchors[b][0] - CX) > Math.abs(data.anchors[a][0] - CX) ? b : a));
      const [x, y] = data.anchors[mm];
      return {
        ...g,
        text: (g.ghost ? sign : "") + g.name + (g.mms.length > 1 ? ` ×${g.mms.length}` : ""),
        desc: g.ghost ? desc : g.key === tipKey ? [aboutOf(g.type, cfg, zh)].filter(Boolean) : [],
        ax: (x - VB.x) * scale,
        ay: (y - VB.y) * scale - 6,
      };
    });
    const out: ((typeof placed)[number] & { ty: number; col: number })[] = [];
    for (const right of [false, true]) {
      const side = placed
        .filter((p) => p.right === right)
        .sort((a, b) => Math.abs(b.ax - CX * scale) - Math.abs(a.ax - CX * scale));
      if (!side.length) continue;
      // Out past the outermost module, but never so far that a label (up to about 150px with its lines
      // wrapped) leaves the card; and always at least a little way out, so the leader runs away from the band.
      const W = VB.w * scale,
        ax = side[0].ax;
      const col = right
        ? Math.max(Math.min(ax + 52, W + room.r - 166), ax + 16)
        : Math.min(Math.max(ax - 52, 166 - room.l), ax - 16);
      let prev = Infinity;
      for (const p of side) {
        // A label with lines under it sits higher, clear of its module and the label below.
        const extra = p.desc.reduce((n, d) => n + (d.length > 24 ? 2 : 1) * 17, 0);
        const ty = Math.min(p.ay - 40 - extra, prev - 36 - extra);
        prev = ty;
        out.push({ ...p, ty, col });
      }
    }
    return out;
  };
  // the labels as they stand (hovering is judged against these, so a label rising to make room for its line
  // never slips out from under the pointer), and as shown, with the hovered one's line
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const base = useMemo(() => lay(null), [scale, room, ghost, preview, data, zh, cfg]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const labels = useMemo(() => (tip && !preview ? lay(tip) : base), [base, tip]);

  const [x0, y0, x1, y1] = D.crop;
  const path = (p: [number, number][], close: boolean) =>
    `M${p.map((q) => `${q[0]},${q[1]}`).join("L")}${close ? "Z" : ""}`;
  const ghostPaths = ghost && data.ghosts[ghost] ? data.ghosts[ghost].paths : [];

  /*
    The 7 places, in the same left-to-right order as the band in the picture (the shown build,
    preview included). Core and Health Pro are one block two places long; the previewed module is
    dashed. The chain sits centred on the band, so the empty places are split between the ends.
  */
  const ghostSet = ghostMms(ghost, data);
  const blocks = Object.entries(data.types)
    .map(([mm, type]) => ({ mm: Number(mm), type }))
    .sort((a, b) => a.mm - b.mm)
    .map((m) => ({ id: `m${m.mm}`, type: m.type, ghost: ghostSet.has(m.mm) }));
  const free = ROOM - used(shown);

  const copyOf = (c: Cfg) => COPY[`${c.pro ? "p" : "h"}${c.rec ? "r" : ""}${c.out ? "o" : ""}`];
  const copy = copyOf(cfg);
  const copyHead = pick(copy.head);
  // The name and line above the choices follow the hovered choice, so they read as what it would make.
  const seen = copyOf(hover ?? cfg);
  useEffect(() => {
    const blocks = Object.entries(D.configs[keyOf(cfg)].types)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([, type]) => type);
    onChange?.({ name: copyHead.replace(/[.。]$/, ""), days: days(cfg), blocks, cfg });
  }, [cfg, copyHead, onChange]);
  // Hours of recording and GPS on a charge, shown under the battery tiers when those modules are on.
  const hours = [
    ...(cfg.rec ? [t(`up to ${recHours(cfg)} hours of recording`, `录音最长约 ${recHours(cfg)} 小时`)] : []),
    ...(cfg.out ? [t(`up to ${gpsHours(cfg)} hours of GPS`, `定位最长约 ${gpsHours(cfg)} 小时`)] : []),
  ];

  return (
    <section className="cf" aria-label={t("Build your orbit", "选配你的 ORBIT")}>
      <div className="cf-head">
        <h2>{t("Build your orbit", "选配你的 ORBIT")}</h2>
        {/* how full the band is, beside the fold button */}
        <div className="cf-room">
          <span className="cf-places" aria-hidden="true">
            {Array.from({ length: Math.floor(free / 2) }, (_, i) => (
              <i key={`l${i}`} className="free" />
            ))}
            {blocks.map((b) => (
              <i key={b.id} className={`${b.type}${b.ghost ? " ghost" : ""}`} />
            ))}
            {Array.from({ length: free - Math.floor(free / 2) }, (_, i) => (
              <i key={`r${i}`} className="free" />
            ))}
          </span>
          <span>{free > 0 ? t(`Room for ${free} more`, `还剩 ${free} 格`) : t("Full", "已满")}</span>
        </div>
      </div>

      <div className="cf-stage" ref={stage} role="img" aria-label={t("ORBIT on the left wrist.", "戴在左手腕上的 ORBIT。")}>
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} aria-hidden="true">
          <defs>
            <linearGradient id="cf-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={D.H}>
              <stop offset={FADE.in0 / D.H} stopColor="#fff" stopOpacity="0" />
              <stop offset={FADE.in1 / D.H} stopColor="#fff" />
              <stop offset={FADE.out0 / D.H} stopColor="#fff" />
              <stop offset={FADE.out1 / D.H} stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cf-fade-x" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={D.W} y2="0">
              <stop offset={FADE.right0 / D.W} stopColor="#fff" />
              <stop offset={FADE.right1 / D.W} stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="cf-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={D.W} height={D.H}>
              <rect width={D.W} height={D.H} fill="url(#cf-fade)" />
            </mask>
            <mask id="cf-mask-x" maskUnits="userSpaceOnUse" x="0" y="0" width={D.W} height={D.H}>
              <rect width={D.W} height={D.H} fill="url(#cf-fade-x)" />
            </mask>
          </defs>
          <g mask="url(#cf-mask)">
            <g mask="url(#cf-mask-x)">
              <image href={src("hand")} width={D.W} height={D.H} />
              {D.hand.map((p, i) => (
                <path key={i} d={path(p, false)} className="cf-dash" />
              ))}
            </g>
            {layers.map((l) => (
              <image
                key={l.src}
                href={l.src}
                x={x0}
                y={y0}
                width={x1 - x0}
                height={y1 - y0}
                // The newest layer shows once loaded; until then the previous one stays.
                className={`cf-layer${(l === top ? l.ready : !top.ready) ? " on" : ""}`}
              />
            ))}
          </g>
          <g className="cf-ghost" key={`${shownKey}-${ghost || ""}`}>
            {ghostPaths.map((p, i) => (
              <path key={i} d={path(p, true)} />
            ))}
          </g>
        </svg>

        <div className="cf-labels" aria-hidden="true">
          <svg>
            {labels.map((l) => (
              <path key={l.key} className={l.ghost ? "ghost" : ""} d={`M${l.ax},${l.ay}V${l.ty}H${l.col}`} />
            ))}
            {/* each leader where it stands, a wider unseen stroke to hover it by */}
            {base.map((l) =>
              l.ghost ? null : (
                <path key={`hit-${l.key}`} className="cf-hit" d={`M${l.ax},${l.ay}V${l.ty}H${l.col}`}
                  onMouseEnter={() => setTip(l.key)} onMouseLeave={() => setTip(null)} />
              ),
            )}
          </svg>
          {labels.map((l) => (
            <span
              key={l.key}
              className={`cf-label${l.right ? " right" : ""}${l.ghost ? " ghost" : ""}`}
              style={l.right ? { left: l.col + 8, top: l.ty } : { right: `calc(100% - ${l.col - 8}px)`, top: l.ty }}
            >
              {l.text}
              {l.desc.map((d) => (
                <small key={d}>{d}</small>
              ))}
            </span>
          ))}
          {/* and each label where it stands, unseen, to hover it by */}
          {base.map((l) =>
            l.ghost ? null : (
              <span
                key={`hit-${l.key}`}
                className={`cf-label cf-hitlabel${l.right ? " right" : ""}`}
                style={l.right ? { left: l.col + 8, top: l.ty } : { right: `calc(100% - ${l.col - 8}px)`, top: l.ty }}
                onMouseEnter={() => setTip(l.key)}
                onMouseLeave={() => setTip(null)}
              >
                {l.text}
              </span>
            ),
          )}
        </div>
      </div>

      {/* Every build's name and line are laid out unseen in the same spot, so this block is always as tall as
          the longest of them: previewing one on hover never moves the tiles under it. */}
      <div className="cf-summary">
        {Object.entries(COPY).map(([k, c]) => (
          <div key={k} className="cf-sizer" aria-hidden="true">
            <h3>
              <span className="cf-mark" />
              {pick(c.head)}
            </h3>
            <p>{pick(c.line)}</p>
          </div>
        ))}
        <div aria-live="polite">
          <h3>
            {/* the ORBIT mark before the build's name, always slowly turning; each change to the build gives
                it a quick extra sixth of a turn (its six arcs land where they started), as if the band re-forms */}
            <span className="cf-mark" aria-hidden="true">
              <svg key={`${cfg.pro}${cfg.rec}${cfg.out}${cfg.bat}`} viewBox="0 0 800 800" fill="none">
                <path
                  d="M589.057 193.463C633.214 233.883 661.45 285.198 673.417 339.533M484.357 667.039C429.687 684.253 370.608 684.385 315.635 667.058M210.943 606.537C166.786 566.117 138.55 514.802 126.583 460.467M315.643 132.961C370.314 115.747 429.392 115.615 484.365 132.942M126.561 339.524C138.883 283.564 168.751 232.148 210.936 193.447M673.439 460.476C661.117 516.436 631.249 567.851 589.064 606.553"
                  stroke="currentColor"
                  strokeWidth="80"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            {pick(seen.head)}
          </h3>
          <p>{pick(seen.line)}</p>
        </div>
      </div>

      <div className="cf-controls">
        {/* Choices as tiles, four across: what it does (Health or Health Pro, then Recorder and Outdoor on
            or off), then battery life */}
        <div className="cf-tiles" role="group" aria-label={t("What it does", "它能做什么")}>
          {[false, true].map((pro) => (
            <button
              key={String(pro)}
              type="button"
              className="cf-tile"
              aria-pressed={cfg.pro === pro}
              {...bind(nextFor.pro(pro))}
            >
              <Icon id={pro ? "hpro" : "health"} />
              <span>{pro ? "Health Pro" : "Health"}</span>
              <Act mode={previewFor(nextFor.pro(pro))?.mode} />
            </button>
          ))}
          {(["rec", "out"] as const).map((id) => (
            <button key={id} type="button" className="cf-tile" aria-pressed={cfg[id]} {...bind(nextFor[id])}>
              <Icon id={id} />
              <span>{pick(NAME[id])}</span>
              <Act mode={previewFor(nextFor[id])?.mode} />
            </button>
          ))}
        </div>

        <div className="cf-tiles cf-battery" role="group" aria-label={t("Battery life", "续航")}>
          {Array.from({ length: MAX_BAT }, (_, i) => i + 1).map((bat) => {
            const next = nextFor.bat(bat);
            const ok = fits(next);
            return (
              <button
                key={bat}
                type="button"
                className="cf-tile"
                aria-pressed={cfg.bat === bat}
                disabled={!ok}
                title={ok ? undefined : t("No room left on the band", "表带上放不下了")}
                {...(ok ? bind(next) : {})}
              >
                <Cells n={bat} />
                <span>{t(`${days(next)} days`, `${days(next)} 天`)}</span>
                {ok && <Act mode={previewFor(next)?.mode} />}
              </button>
            );
          })}
        </div>

        {/* always there (empty when there is nothing to say), so the block keeps its height as choices change */}
        <p className="cf-hours">
          {[...hours, ...(notice ? [t("one battery fewer, to make room", "需要腾出位置，会少一块电池")] : [])]
            .join(" · ")
            .replace(/^./, (c) => c.toUpperCase()) || "\u00a0"}
        </p>
        {/* on to the Build page with this build, to choose its material and band */}
        <a className="more cf-studio" href={studioHref(cfg)}>
          {t("Pick its material and band", "挑选材质和表带")}
        </a>
      </div>

      {/* the fine print: under the band on wide screens */}
      <div className="cf-foot">
        <p className="cf-note">{t("Estimates for a first version, not final.", "按第一版估算，并非最终规格。")}</p>
      </div>
    </section>
  );
}
