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

type Cfg = { pro: boolean; bat: number; rec: boolean; out: boolean };
type Ghost = "rec" | "out" | "bat" | "bat2" | "bat3" | "health";
type Preview = { cfg: Cfg; ghost?: Ghost; mode?: "add" | "remove" | "swap"; trimmed?: boolean };

const keyOf = (c: Cfg) => `${c.pro ? "p" : "h"}${c.bat}${c.rec ? "r" : ""}${c.out ? "o" : ""}`;
const src = (k: string, g?: Ghost) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/config/${k}${g ? `-${g}` : ""}.webp`;

// The modules drawn dashed for a preview, as a set of module positions.
const ghostMms = (g: Ghost | undefined, c: Data["configs"][string]) => {
  const mm = g && c.ghosts[g] ? c.ghosts[g].mm : [];
  return new Set(Array.isArray(mm) ? mm : [mm]);
};

// The band holds 7 places. Core and Health Pro take two, every other module one.
const ROOM = 7;
const MAX_BAT = 4;
const used = (c: Cfg) => 2 + (c.pro ? 2 : 1) + c.bat + (c.rec ? 1 : 0) + (c.out ? 1 : 0);
const fits = (c: Cfg) => used(c) <= ROOM;
// Functions come first: when one does not fit, batteries make room (at least one stays).
const fitBat = (c: Cfg): Cfg => ({ ...c, bat: Math.max(1, Math.min(c.bat, ROOM - used({ ...c, bat: 0 }))) });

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
const days = (c: Cfg) => Math.round(usable(c) / (idle(c) * 24));
const recHours = (c: Cfg) => Math.max(1, Math.round(usable(c) / (3.5 + idle(c))));
const gpsHours = (c: Cfg) => Math.max(1, Math.round(usable(c) / (17.5 + idle(c))));

const NAME: Record<string, [string, string]> = {
  core: ["Core", "Core"],
  health: ["Health", "Health"],
  hpro: ["Health Pro", "Health Pro"],
  bat: ["Battery", "电池"],
  rec: ["Recorder", "Recorder"],
  out: ["Outdoor", "Outdoor"],
};

// One line for the module being previewed, shown under its label.
const DESC: Record<string, [string, string]> = {
  health: ["Sleep, heart rate, blood oxygen.", "睡眠、心率、血氧。"],
  hpro: ["Adds ECG and stress.", "加入心电和压力。"],
  rec: ["Two mics. Hold Core to record.", "两颗麦克风，按住 Core 录音。"],
  out: ["GPS, altitude and compass.", "定位、海拔和指南针。"],
};

/*
  What each build is for, written for each combination rather than pieced together.
  Key: h/p (Health or Health Pro), then r (Recorder) and o (Outdoor). Battery count does not
  change the words. "Our pick" is our recommendation; there is no sales data to say what
  people choose most.
*/
const COPY: Record<string, { tag: [[string, string], [string, string]]; head: [string, string]; line: [string, string] }> = {
  h: {
    // Who it is for: a short badge and a line. [English, Chinese] pairs.
    tag: [["Essential", "Where everyone starts."], ["基础款", "从这里开始。"]],
    head: ["Knows you by heart.", "把你记在心上。"],
    line: [
      "Sleep, heart rate, blood oxygen and temperature, learned night by night.",
      "睡眠、心率、血氧和体温，一夜一夜，越来越懂你。",
    ],
  },
  p: {
    tag: [["Our pick", "For anyone who wants to know their heart."], ["推荐", "适合想更了解自己心脏的人。"]],
    head: ["Closer to the heart.", "更懂你的心。"],
    line: ["Adds ECG and stress, so you see more of what's going on inside.", "加入心电和压力，看见身体里更多的变化。"],
  },
  hr: {
    tag: [["For work", "For meetings, ideas and promises."], ["职场", "适合会议多、想法多的人。"]],
    head: ["Never miss a word.", "一句也不漏。"],
    line: ["Hold Core to keep a thought, a meeting, a promise.", "按住 Core，留下一个想法、一场会议、一句承诺。"],
  },
  ho: {
    tag: [["Outdoors", "For walkers and weekend hikers."], ["户外", "适合爱走路和周末徒步的人。"]],
    head: ["Every step, on the map.", "每一步，都在地图上。"],
    line: ["GPS, altitude and compass log the route, the climb and the way home.", "定位、海拔和指南针，记下路线、爬升和回家的路。"],
  },
  hro: {
    tag: [["On the move", "For people who work on the go."], ["奔波", "适合常在路上工作的人。"]],
    head: ["Out there. On the record.", "走出去，也记下来。"],
    line: ["Your health, your voice and your route, from one band.", "你的健康、你的声音和你的路线，都在一条表带上。"],
  },
  pr: {
    tag: [["For professionals", "For long days under pressure."], ["专业人士", "适合长时间高压工作的人。"]],
    head: ["Head and heart.", "心中有数，言犹在耳。"],
    line: ["ECG and stress on one side, every word worth keeping on the other.", "一边是心电和压力，一边是值得留下的每句话。"],
  },
  po: {
    tag: [["For athletes", "For people who train seriously."], ["运动", "适合认真训练的人。"]],
    head: ["Built for the climb.", "为攀登而生。"],
    line: ["Heart, effort and altitude, measured all the way up.", "心率、体力消耗和海拔，一路量到山顶。"],
  },
  pro: {
    tag: [["Full set", "Every function in the first version."], ["全功能", "第一版的全部功能。"]],
    head: ["Leave nothing out.", "一样都不落下。"],
    line: ["Everything this band can sense, hear and find.", "它能感知、能听、能找路的一切，都在腕上。"],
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
const Icon = ({ id }: { id: string }) => (
  <svg className={`cf-ico ${id}`} viewBox="0 0 16 16" aria-hidden="true">
    {ICON[id]}
  </svg>
);
// A battery with one bar per Battery module, so the tiers read as battery life at a glance.
const Cells = ({ n }: { n: number }) => (
  <svg className="cf-cells" viewBox="0 0 23 12" aria-hidden="true">
    <rect x="0.7" y="0.7" width="19.6" height="10.6" rx="2.6" />
    <rect className="nub" x="20.9" y="4" width="1.5" height="4" rx="0.6" />
    {Array.from({ length: MAX_BAT }, (_, i) => (
      // Even gaps all round: 1.2 between bars and to the inside of the case.
      <rect key={i} className={i < n ? "bar on" : "bar"} x={2.45 + i * 4.325} y="2.6" width="3.125" height="6.8" rx="0.9" />
    ))}
  </svg>
);

export default function Configurator({ zh }: { zh: boolean }) {
  const t = (en: string, cn: string) => (zh ? cn : en);
  const pick = (p: [string, string]) => p[zh ? 1 : 0];

  const [cfg, setCfg] = useState<Cfg>({ pro: false, bat: 1, rec: false, out: false });
  const [notice, setNotice] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const shown = preview ? preview.cfg : cfg;
  const shownKey = keyOf(shown);
  const ghost = preview?.ghost;
  const data = D.configs[shownKey];
  const image = src(shownKey, ghost);

  // Stage width, for placing the labels in screen pixels.
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / VB.w));
    ro.observe(el);
    setScale(el.clientWidth / VB.w);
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
  const previewFor = (next: Cfg): Preview | null => {
    if (keyOf(next) === keyOf(cfg)) return null;
    const trimmed = next.bat < cfg.bat && (next.pro !== cfg.pro || next.rec !== cfg.rec || next.out !== cfg.out);
    if (next.pro !== cfg.pro) return { cfg: next, ghost: "health", mode: "swap", trimmed };
    if (next.rec !== cfg.rec)
      return next.rec ? { cfg: next, ghost: "rec", mode: "add", trimmed } : { cfg, ghost: "rec", mode: "remove" };
    if (next.out !== cfg.out)
      return next.out ? { cfg: next, ghost: "out", mode: "add", trimmed } : { cfg, ghost: "out", mode: "remove" };
    // Batteries added show dashed on the build they lead to; batteries removed, on this one.
    const d = next.bat - cfg.bat;
    const batGhost = (k: number) => (k === 1 ? "bat" : (`bat${k}` as Ghost));
    if (d > 0) return { cfg: next, ghost: batGhost(d), mode: "add" };
    if (d < 0) return { cfg, ghost: batGhost(-d), mode: "remove" };
    return { cfg: next };
  };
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
  const bind = (next: Cfg) => ({
    onMouseEnter: () => setPreview(previewFor(next)),
    onMouseLeave: () => setPreview(null),
    onFocus: () => setPreview(previewFor(next)),
    onBlur: () => setPreview(null),
    onClick: () => {
      const p = previewFor(next);
      setNotice(!!p?.trimmed);
      setCfg(next);
      setPreview(null);
    },
  });

  /*
    Labels: one per kind of module on each side of the wrist ("Battery ×2"), plus the previewed
    module on its own, dashed. Leaders rise from the far edge of a module's cap, then run out
    to a column beyond the outermost module on that side; outer modules get the lower labels,
    so leaders never cross.
  */
  const labels = useMemo(() => {
    if (!scale) return [];
    const ghostSet = ghostMms(ghost, data);
    type G = { key: string; name: string; mms: string[]; ghost: boolean; right: boolean };
    const groups: Record<string, G> = {};
    for (const [mm, type] of Object.entries(data.types)) {
      const isGhost = ghostSet.has(Number(mm));
      const right = data.anchors[mm][0] > CX;
      const key = isGhost ? "ghost" : `${type}-${right}`;
      if (!groups[key]) groups[key] = { key, name: pick(NAME[type]), mms: [], ghost: isGhost, right };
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
            ? t(`About ${n} more days.`, `多用约 ${n} 天。`)
            : t(`About ${n} fewer days.`, `少用约 ${n} 天。`),
        );
      } else if (preview.mode !== "remove" && DESC[type]) desc.push(pick(DESC[type]));
      if (preview.trimmed) desc.push(t("One battery fewer, to make room.", "为腾出位置，少一块电池。"));
    }
    const placed = Object.values(groups).map((g) => {
      const mm = g.mms.reduce((a, b) => (Math.abs(data.anchors[b][0] - CX) > Math.abs(data.anchors[a][0] - CX) ? b : a));
      const [x, y] = data.anchors[mm];
      return {
        ...g,
        text: (g.ghost ? sign : "") + g.name + (g.mms.length > 1 ? ` ×${g.mms.length}` : ""),
        desc: g.ghost ? desc : [],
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
      const col = side[0].ax + (right ? 28 : -28);
      let prev = Infinity;
      for (const p of side) {
        // A label with lines under it sits higher, clear of its module and the label below.
        const extra = p.desc.length * 16;
        const ty = Math.min(p.ay - 26 - extra, prev - 24 - extra);
        prev = ty;
        out.push({ ...p, ty, col });
      }
    }
    return out;
    // pick depends on zh only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, ghost, preview, data, zh, cfg]);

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
    .map(([mm, type]) => ({ mm: Number(mm), size: type === "core" || type === "hpro" ? 2 : 1 }))
    .sort((a, b) => a.mm - b.mm)
    .map((m) => ({ id: `m${m.mm}`, size: m.size, ghost: ghostSet.has(m.mm) }));
  const free = ROOM - used(shown);

  const copy = COPY[`${cfg.pro ? "p" : "h"}${cfg.rec ? "r" : ""}${cfg.out ? "o" : ""}`];
  // Hours of recording and GPS on a charge, shown under the battery tiers when those modules are on.
  const hours = [
    ...(cfg.rec ? [t(`up to ${recHours(cfg)} hours of recording`, `录音最长约 ${recHours(cfg)} 小时`)] : []),
    ...(cfg.out ? [t(`up to ${gpsHours(cfg)} hours of GPS`, `定位最长约 ${gpsHours(cfg)} 小时`)] : []),
  ];
  const tag = copy.tag[zh ? 1 : 0];

  return (
    <section className="cf" aria-label={t("Build yours", "组合你的 ORBIT")}>
      <div className="cf-head">
        <h2 className="t-xl">{t("Build yours.", "组合你的 ORBIT。")}</h2>
        <p>{t("Choose what it does, then how long it lasts.", "先选它能做什么，再选能用多久。")}</p>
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
        </div>
      </div>

      <div className="cf-summary" aria-live="polite">
        <h3>{pick(copy.head)}</h3>
        <p>{pick(copy.line)}</p>
        <p className="cf-tag">
          <b>{tag[0]}</b>
          {tag[1]}
        </p>
      </div>

      <div className="cf-controls">
        <div className="cf-row" role="group" aria-label={t("What it does", "它能做什么")}>
          <div className="cf-seg">
            {[false, true].map((pro) => (
              <button key={String(pro)} type="button" aria-pressed={cfg.pro === pro} {...bind(nextFor.pro(pro))}>
                <Icon id={pro ? "hpro" : "health"} />
                {pro ? "Health Pro" : "Health"}
              </button>
            ))}
          </div>
          {(["rec", "out"] as const).map((id) => (
            <button key={id} type="button" className="cf-pill" aria-pressed={cfg[id]} {...bind(nextFor[id])}>
              <Icon id={id} />
              {pick(NAME[id])}
            </button>
          ))}
        </div>

        <div className="cf-row cf-battery" role="group" aria-label={t("Battery life", "续航")}>
          <div className="cf-seg">
            {Array.from({ length: MAX_BAT }, (_, i) => i + 1).map((bat) => {
              const next = nextFor.bat(bat);
              const ok = fits(next);
              return (
                <button
                  key={bat}
                  type="button"
                  aria-pressed={cfg.bat === bat}
                  disabled={!ok}
                  title={ok ? undefined : t("No room left on the band", "表带上放不下了")}
                  {...(ok ? bind(next) : {})}
                >
                  <Cells n={bat} />
                  <span>{t(`${days(next)} days`, `${days(next)} 天`)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {(hours.length > 0 || notice) && (
          <p className="cf-hours">
            {[...hours, ...(notice ? [t("one battery fewer, to make room", "为腾出位置，少了一块电池")] : [])]
              .join(" · ")
              .replace(/^./, (c) => c.toUpperCase())}
          </p>
        )}

        <div className="cf-room">
          <span className="cf-places" aria-hidden="true">
            {Array.from({ length: Math.floor(free / 2) }, (_, i) => (
              <i key={`l${i}`} className="free" />
            ))}
            {blocks.map((b) => (
              <i key={b.id} className={`${b.ghost ? "ghost" : ""}${b.size > 1 ? " wide" : ""}`} />
            ))}
            {Array.from({ length: free - Math.floor(free / 2) }, (_, i) => (
              <i key={`r${i}`} className="free" />
            ))}
          </span>
          <span>{free > 0 ? t(`Room for ${free} more`, `还能放 ${free} 格`) : t("Full", "已满")}</span>
        </div>
      </div>

      <p className="cf-note">
        {t(
          "Estimates for a proposed first version, subject to the final product. Modules are fitted at the factory; later changes are made by a service partner.",
          "第一版拟定方案的估算，一切以最终产品为准。模块出厂时装好，以后更换由服务网点完成。",
        )}
      </p>
    </section>
  );
}
