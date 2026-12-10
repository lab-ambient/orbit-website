"use client";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { COPY, Cells, DESC, Icon, aboutOf, MAX_BAT, NAME, ROOM, days, used, fitBat, fits, ghostAt, gpsHours, previewOf, recHours, typesOf, type Cfg } from "./Configurator";
import OUTLINES from "./studio-outlines.json";
import SiteHeader, { siteNav } from "./SiteHeader";

/*
  The Build page (once called the Studio): a page of its own for putting a band together, the way a watch studio
  works, and where buying one will start.
  One picture in the middle, always the whole build; under it the build's name and what it is made of; at the
  foot five steps, one open at a time, taken in order: Health, Extras and Battery fill the band's seven places
  (a bar of the seven shows what each choice takes and what is left), then Material (what the modules are made
  of) and Band (the strap, by kind, then colour).

  Material and Band work like a carousel: the part being chosen slides sideways under (or over) the part that stays,
  and whichever lands in the middle is chosen. Every picture is a render from the ORBIT 3D model with one camera,
  in two layers that stack: the band (by its length, kind and colour) and the modules (by build and material).
*/

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
// width / height of every layer picture
const ASPECT = 1000 / 690;

type T2 = [string, string];
type Kind = "sil" | "nato" | "mag" | "rib" | "mesh";
type Fin = "alu" | "ti" | "cw" | "cb";

const KINDS: { id: Kind; name: T2; line: T2; cols: string[] }[] = [
  {
    id: "sil",
    name: ["Silicone", "硅胶"],
    line: ["Soft silicone that closes with a steel stud.", "柔软硅胶，钢钉扣合。"],
    cols: ["sand", "ink", "slate", "sage", "clay", "rose", "sky", "lavender", "forest", "brick"],
  },
  {
    id: "nato",
    name: ["Woven", "编织"],
    line: ["Woven fabric with a hook-and-loop close.", "编织面料，魔术贴固定。"],
    cols: ["sand", "taupe", "navy", "olive", "ochre", "teal", "stone", "plum"],
  },
  {
    id: "mag",
    name: ["Magnetic", "磁吸"],
    line: ["Two halves held together by magnets inside.", "两段靠内置磁铁吸合。"],
    cols: ["ink", "stone", "olive", "sky", "clay", "plum"],
  },
  {
    id: "rib",
    name: ["Ribbed", "波纹"],
    line: ["Frosted, see-through ribs with a metal buckle.", "磨砂半透明波纹，金属扣。"],
    cols: ["slate", "sand", "sky", "rose", "sage"],
  },
  {
    id: "mesh",
    name: ["Mesh", "金属网"],
    line: ["Fine metal mesh with a quick clasp.", "细密金属网，配快扣。"],
    cols: ["silver", "graphite", "gold", "bronze"],
  },
];
// each colour: its name and the swatch, [outer] or [outer, inner] for a two-tone band
const COLS: Record<string, { name: T2; sw: string[] }> = {
  sand: { name: ["Sand", "沙色"], sw: ["#e6e0d4"] },
  ink: { name: ["Ink", "墨黑"], sw: ["#1b1c1f"] },
  slate: { name: ["Slate", "石板蓝"], sw: ["#3d4a55"] },
  sage: { name: ["Sage", "鼠尾草绿"], sw: ["#9ba890"] },
  clay: { name: ["Clay", "陶土"], sw: ["#b0603e"] },
  rose: { name: ["Rose", "玫瑰粉"], sw: ["#d6a39a"] },
  sky: { name: ["Sky", "天蓝"], sw: ["#8fb0c9"] },
  lavender: { name: ["Lavender", "薰衣草紫"], sw: ["#a49cc4"] },
  forest: { name: ["Forest", "森林绿"], sw: ["#2c4536"] },
  brick: { name: ["Brick", "砖红"], sw: ["#8a3a2c"] },
  taupe: { name: ["Taupe and orange", "灰褐配橙"], sw: ["#8a8079", "#e2703a"] },
  navy: { name: ["Navy", "海军蓝"], sw: ["#1f2b45"] },
  olive: { name: ["Olive", "橄榄绿"], sw: ["#5a5c38"] },
  ochre: { name: ["Ochre", "赭黄"], sw: ["#c08a3e", "#e2703a"] },
  teal: { name: ["Teal", "青绿"], sw: ["#2d6466"] },
  stone: { name: ["Stone", "岩灰"], sw: ["#b7afa1"] },
  plum: { name: ["Plum", "梅紫"], sw: ["#5a1f2e"] },
  silver: { name: ["Silver", "银色"], sw: ["#c9c6c0"] },
  graphite: { name: ["Graphite", "石墨色"], sw: ["#55585d"] },
  gold: { name: ["Gold", "金色"], sw: ["#b59a68"] },
  bronze: { name: ["Bronze", "古铜色"], sw: ["#7a5b3e"] },
};
const FINS: { id: Fin; name: T2; sw: string }[] = [
  { id: "alu", name: ["Aluminium", "铝"], sw: "#c9c6bf" },
  { id: "ti", name: ["Titanium", "钛"], sw: "#6c6e72" },
  { id: "cw", name: ["White ceramic", "白陶瓷"], sw: "#efede8" },
  { id: "cb", name: ["Black ceramic", "黑陶瓷"], sw: "#2a2b2e" },
];

const keyOf = (c: Cfg) => `${c.pro ? "p" : "h"}${c.bat}${c.rec ? "r" : ""}${c.out ? "o" : ""}`;
const cfgOf = (k: string): Cfg | null => {
  const m = /^([hp])([1-4])(r?)(o?)$/.exec(k);
  if (!m) return null;
  const c = { pro: m[1] === "p", bat: +m[2], rec: !!m[3], out: !!m[4] };
  return fits(c) ? c : null;
};
const places = (c: Cfg) => 2 + (c.pro ? 2 : 1) + c.bat + (c.rec ? 1 : 0) + (c.out ? 1 : 0);
// the band layer depends only on the build's length (and whether Health Pro sits on it)
const bandSrc = (c: Cfg, k: Kind, col: string) => `${BASE}/images/studio/b/${c.pro ? "p" : "h"}${places(c)}-${k}-${col}.webp`;
// the woven band sits the modules a little differently from the others
const modSrc = (c: Cfg, f: Fin, k: Kind) => `${BASE}/images/studio/m/${keyOf(c)}-${f}-${k === "nato" ? "n" : "t"}.webp`;
// the shadows the modules throw on the band: drawn only where the two are together
const shadowSrc = (c: Cfg, k: Kind) => `${BASE}/images/studio/s/${keyOf(c)}-${k === "nato" ? "n" : "t"}.webp`;
// the modules whole, off the band (nothing of them hidden by the strap): a material to either side of the middle
const freeSrc = (c: Cfg, f: Fin, k: Kind) => `${BASE}/images/studio/f/${keyOf(c)}-${f}-${k === "nato" ? "n" : "t"}.webp`;
// the modules again, Core's two lights on (warm orange, the light the model gives them): laid over the modules and faded in
// and out now and then, so the band breathes
const litSrc = (c: Cfg, f: Fin, k: Kind) => `${BASE}/images/studio/l/${keyOf(c)}-${f}-${k === "nato" ? "n" : "t"}.webp`;

// Each module's outline in the pictures' frame (1000 × 690), by build and strap family, then by its place on the band.
// Traced from the 3D model with the Studio's camera (a flat colour per module).
const OUT = OUTLINES as Record<string, Record<string, string>>;
// a label's width in its own type (13px, the page's face), measured once per text
const widths = new Map<string, number>();
let pen: CanvasRenderingContext2D | null = null;
const textW = (s: string, weight: number) => {
  const k = weight + s;
  if (!widths.has(k)) {
    pen ??= document.createElement("canvas").getContext("2d");
    if (!pen) return s.length * 7.5;
    pen.font = `${weight} 13px ${getComputedStyle(document.body).fontFamily}`;
    widths.set(k, pen.measureText(s).width);
  }
  return widths.get(k)!;
};
// Each module's own pixels in the module layer, by build, strap family and place (studio/k): cut from the layer
// itself, neighbours split on the seam between them. Several, laid as one mask, leave just those modules of the layer.
const maskSrc = (c: Cfg, k: Kind, mm: string) => `${BASE}/images/studio/k/${keyOf(c)}-${k === "nato" ? "n" : "t"}-${mm}.webp`;
const keepMask = (c: Cfg, k: Kind, mms: string[]) => {
  const m = mms.map((mm) => `url("${maskSrc(c, k, mm)}")`).join(", ");
  return { WebkitMaskImage: m, maskImage: m };
};
// the modules each module step is about
const FOCUS: Partial<Record<Tab, string[]>> = { hp: ["health", "hpro"], add: ["rec", "out"], bat: ["bat"] };

// an outline's points, and the one furthest along a direction (top: [0, -1]; outer edge: [±1, 0])
const ptsOf = (d: string) => {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
};
const most = (d: string, dx: number, dy: number) =>
  ptsOf(d).reduce((a, b) => (b[0] * dx + b[1] * dy > a[0] * dx + a[1] * dy ? b : a));
const topOf = (d: string) => most(d, 0, -1);

type Tab = "hp" | "add" | "bat" | "fin" | "band";
// the steps in the order they are taken; the first three put modules on the band
const TABS: Tab[] = ["hp", "add", "bat", "fin", "band"];
const MOD_TABS: Tab[] = ["hp", "add", "bat"];
const TAB_NAME: Record<Tab, T2> = {
  hp: ["Health", "健康"],
  add: ["Extras", "附加功能"],
  bat: ["Battery", "电池"],
  fin: ["Material", "材质"],
  band: ["Band", "表带"],
};

/*
  The band's seven places, in the order the steps fill them: Core (always on, two places), the health module,
  the extras, the batteries, then what is free. A module the hovered choice would add is drawn dashed; the
  places the open step is about are lit, the rest stay quiet.
*/
// How full the band is: a thin bar of its seven places under the choices, read only. Each module is one
// segment as wide as the places it takes; the ones the open step is about are brighter, and one the hovered
// choice would add is striped.
function Slots({ cfg, shown, tab, zh }: { cfg: Cfg; shown: Cfg; tab: Tab; zh: boolean }) {
  const pick = (p: T2) => (zh ? p[1] : p[0]);
  const list = (c: Cfg) => [
    { type: "core", w: 2 },
    { type: c.pro ? "hpro" : "health", w: c.pro ? 2 : 1 },
    ...(c.rec ? [{ type: "rec", w: 1 }] : []),
    ...(c.out ? [{ type: "out", w: 1 }] : []),
    ...Array.from({ length: c.bat }, () => ({ type: "bat", w: 1 })),
  ];
  const now = list(shown);
  const had = list(cfg).map((b) => b.type);
  // a block is new when the shown build has more of its type than the build as it stands
  const seen: Record<string, number> = {};
  const blocks = now.map((b) => {
    seen[b.type] = (seen[b.type] || 0) + 1;
    return { ...b, fresh: seen[b.type] > had.filter((x) => x === b.type).length };
  });
  const free = ROOM - used(shown);
  const about = (type: string) =>
    (tab === "hp" && (type === "health" || type === "hpro")) || (tab === "add" && (type === "rec" || type === "out")) || (tab === "bat" && type === "bat");
  const n = used(shown);
  return (
    <div className="st-slots" aria-hidden="true">
      <div className="st-slot-row">
        {blocks.map((b, i) => (
          <span key={i} className={`st-slot ${b.type}${about(b.type) ? " on" : ""}${b.fresh ? " fresh" : ""}`} style={{ gridColumn: `span ${b.w}` }} />
        ))}
        {Array.from({ length: free }, (_, i) => (
          <span key={`f${i}`} className="st-slot free" />
        ))}
      </div>
      <span className="st-slot-count">{zh ? `已用 ${n} / ${ROOM} 格` : `${n} of ${ROOM} places used`}</span>
    </div>
  );
}
// the main navigation, as on the main page; Build is this page
const NAV = siteNav(`${BASE}/build/`, `${BASE}/`);
// Why a battery count doesn't fit, and what would make room for it (an extra off, or Health for Health Pro)
const roomFor = (c: Cfg, bat: number, zh: boolean) => {
  const short = used({ ...c, bat }) - ROOM;
  const off = [...(c.rec ? [NAME.rec] : []), ...(c.out ? [NAME.out] : [])].map((n) => n[zh ? 1 : 0]);
  const fix = off.length
    ? zh
      ? `去掉 ${off.join(" 或 ")} 可以腾出位置。`
      : `Take off ${off.join(" or ")} to make room.`
    : c.pro
      ? zh
        ? "换成 Health 可以腾出 1 格。"
        : "Health instead of Health Pro frees one."
      : "";
  return zh
    ? `放不下 ${bat} 块电池：还差 ${short} 格。${fix}`
    : `No room for ${bat} batteries: ${short} place${short > 1 ? "s" : ""} short. ${fix}`;
};
// the build a plain /build/ link opens on: the same one studioHref() gives (Health, one battery, aluminium, sand woven band)
const DEF = { cfg: { pro: false, bat: 1, rec: false, out: false } as Cfg, fin: "alu" as Fin, kind: "nato" as Kind, col: "sand" };

// A row of pictures that scrolls sideways and snaps; the one that settles in the middle is chosen. Fixed
// pictures (the part that stays) sit over or under it. The shadows the modules throw on the band sit between
// the two and only fall once the middle one has come into place: they leave as it slides off.
function Carousel({
  items,
  sel,
  onSel,
  fixed,
  fixedOver,
  shade,
  label,
}: {
  // whole: what a picture becomes away from the middle, faded in over it as it leaves
  items: { id: string; src: string; lit?: string; whole?: string; name: string }[];
  sel: string;
  onSel: (id: string) => void;
  fixed: string[];
  fixedOver: boolean;
  shade: string;
  label: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const settle = useRef(0);
  const glide = useRef(0);
  const still = useRef<HTMLDivElement>(null);
  const ids = items.map((i) => i.id).join();
  // the one in the middle stands out: the further a picture is from the middle, the smaller it is,
  // shrinking towards the middle so the gap between them stays put. Follows the scroll frame by frame.
  const paint = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let near = Infinity,
      w = 0;
    for (const it of Array.from(el.children) as HTMLElement[]) {
      w = it.offsetWidth;
      const off = (it.offsetLeft + it.offsetWidth / 2 - mid) / it.offsetWidth;
      const d = Math.min(1, Math.abs(off)), e = d * d * (3 - 2 * d); // smoothstep: halfway, both are half way
      it.style.setProperty("--o", off < 0 ? "100% 50%" : "0% 50%");
      it.style.setProperty("--s", String(1 - 0.2 * e));
      it.style.setProperty("--away", String(e));
      near = Math.min(near, Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid));
    }
    // the shadows: a picture's shadow starts to settle in (blurred, faint, sharpening) once it is within a
    // sixteenth of its width of its place, about a tenth of a second before a glide stops, so it lands into a
    // shadow already forming; the moment it moves further away it's gone
    if (still.current) still.current.dataset.shade = near < Math.max(1.5, w / 16) ? "on" : "off";
  }, []);
  // slide to a picture: an eased glide of our own (the browser's smooth scroll is abrupt and differs between
  // browsers); snapping waits until it lands. A touch or a wheel takes over at once.
  const stop = () => {
    cancelAnimationFrame(glide.current);
    glide.current = 0;
    if (track.current) track.current.style.scrollSnapType = "";
  };
  const centre = (id: string, smooth: boolean) => {
    const el = track.current;
    const it = el?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (!el || !it) return;
    const to = it.offsetLeft - (el.clientWidth - it.offsetWidth) / 2, from = el.scrollLeft;
    stop();
    if (!smooth || Math.abs(to - from) < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollTo({ left: to, behavior: "instant" });
      paint();
      return;
    }
    const t0 = performance.now(), dur = Math.min(720, 420 + Math.abs(to - from) * 0.12);
    el.style.scrollSnapType = "none";
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      el.scrollLeft = from + (to - from) * e;
      if (p < 1) glide.current = requestAnimationFrame(tick);
      else stop();
    };
    glide.current = requestAnimationFrame(tick);
  };
  useEffect(() => {
    const on = () => paint();
    const el = track.current;
    window.addEventListener("resize", on);
    // the last step of a snap may not raise a scroll of its own: the shadows must still fall the moment it lands
    el?.addEventListener("scrollend", on);
    return () => (window.removeEventListener("resize", on), el?.removeEventListener("scrollend", on), stop());
  }, [paint]);
  // a new set (another kind of band, another build) opens on the chosen one, without sliding there
  useLayoutEffect(() => centre(sel, false), [ids]); // eslint-disable-line react-hooks/exhaustive-deps
  // chosen from outside (a swatch): slide there
  const last = useRef(sel);
  useEffect(() => {
    if (sel !== last.current) centre(sel, true);
    last.current = sel;
  }, [sel]);
  const onScroll = () => {
    paint(); // in the same frame as the scroll, so the shadows never trail behind
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const el = track.current;
      if (!el) return;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = items[0].id,
        d = Infinity;
      el.querySelectorAll<HTMLElement>("[data-id]").forEach((it) => {
        const dd = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid);
        if (dd < d) {
          d = dd;
          best = it.dataset.id!;
        }
      });
      if (best !== last.current) {
        last.current = best;
        onSel(best);
      }
    }, 90);
  };
  const step = (dir: number) => {
    const i = items.findIndex((x) => x.id === sel);
    const n = items[Math.max(0, Math.min(items.length - 1, i + dir))];
    if (n && n.id !== sel) {
      last.current = n.id;
      centre(n.id, true);
      onSel(n.id);
    }
  };
  const i = items.findIndex((x) => x.id === sel);
  return (
    <div className={"st-car" + (fixedOver ? " over" : " under")}>
      <div className="st-fixed" ref={still} aria-hidden="true">
        {(fixedOver ? [shade, ...fixed] : [...fixed, shade]).map((src) => (
          <img key={src} className={src === shade ? "st-shade" : src.includes("/studio/l/") ? "st-lit" : undefined} src={src} alt="" />
        ))}
      </div>
      <div className="st-track" ref={track} onScroll={onScroll} role="listbox" aria-label={label} tabIndex={0}
        onPointerDown={() => glide.current && stop()} onWheel={() => glide.current && stop()}
        onTouchStart={() => glide.current && stop()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") (e.preventDefault(), step(1));
          if (e.key === "ArrowLeft") (e.preventDefault(), step(-1));
        }}>
        {items.map((it, j) => (
          <div key={it.id} className="st-item" data-id={it.id} role="option" aria-selected={it.id === sel} aria-label={it.name}
            onClick={() => it.id !== sel && (last.current = it.id, centre(it.id, true), onSel(it.id))}>
            <img key={it.src} src={it.src} alt="" loading={Math.abs(j - i) <= 1 ? "eager" : "lazy"} decoding="async" draggable={false} />
            {it.lit && (
              <img key={it.lit} className="st-lit" src={it.lit} alt="" loading={Math.abs(j - i) <= 1 ? "eager" : "lazy"} decoding="async" draggable={false} />
            )}
            {it.whole && (
              <img key={it.whole} className="st-whole" src={it.whole} alt="" loading={Math.abs(j - i) <= 1 ? "eager" : "lazy"} decoding="async" draggable={false} />
            )}
          </div>
        ))}
      </div>
      <button type="button" className="st-arrow prev" aria-label="Previous" disabled={i <= 0} onClick={() => step(-1)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
      </button>
      <button type="button" className="st-arrow next" aria-label="Next" disabled={i >= items.length - 1} onClick={() => step(1)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
      </button>
    </div>
  );
}

export default function Studio() {
  const [zh, setZh] = useState(false);
  const t = (en: string, cn: string) => (zh ? cn : en);
  const pick = (p: T2) => (zh ? p[1] : p[0]);
  const [cfg, setCfg] = useState<Cfg>(DEF.cfg);
  const [fin, setFin] = useState<Fin>(DEF.fin);
  const [kind, setKind] = useState<Kind>(DEF.kind);
  const [col, setCol] = useState(DEF.col);
  const [tab, setTab] = useState<Tab>("hp");
  const [copied, setCopied] = useState(false);
  // the end of the steps: the build put together, to send on (and a word to hear more, not yet open)
  const [done, setDone] = useState(false);
  const [sub, setSub] = useState(false);
  // the Extras' "+" marks breathe twice the first time that step opens, then never again
  const [hinted, setHinted] = useState(false);
  // the one-of choice just picked (Health, Battery): its ring fills with a tick, then fades away
  const [just, setJust] = useState<string | null>(null);
  const ring = (key: string, chosen: boolean) =>
    !chosen ? (
      <i className="st-add st-pick" aria-hidden="true" />
    ) : just === key ? (
      <i className="st-add st-pick st-ticked" aria-hidden="true">
        <svg viewBox="0 0 12 12"><path d="M2.5 6.2l2.4 2.4 4.6-5" /></svg>
      </i>
    ) : null;
  const [native, setNative] = useState(false);
  const endRef = useRef<HTMLDialogElement>(null);
  const [menu, setMenu] = useState(false);
  const [ready, setReady] = useState(false);
  // the choice under the pointer (or focus) in Modules: the build it would make is previewed
  const [look, setLook] = useState<Cfg | null>(null);
  // the label (or leader) under the pointer in Modules: its module's line shows under it
  const [tip, setTip] = useState<string | null>(null);
  // a battery count that doesn't fit, pointed at or tapped: the note under the choices says why and what makes room
  const [nope, setNope] = useState<number | null>(null);
  useEffect(() => setNope(null), [cfg, tab]);

  // language as on the main page; the build from the link, if it carries one
  useEffect(() => {
    if (localStorage.getItem("orbit-language") === "zh") setZh(true);
    const q = new URLSearchParams(location.search);
    const c = cfgOf(q.get("b") || "");
    if (c) setCfg(c);
    const f = q.get("f") as Fin;
    if (FINS.some((x) => x.id === f)) setFin(f);
    // a link may open it on a step ("mod", from older links, is the first)
    const tb = q.get("t");
    if (tb === "mod") setTab("hp");
    else if (TABS.includes(tb as Tab)) setTab(tb as Tab);
    const [k, cl] = (q.get("s") || "").split("-");
    const K = KINDS.find((x) => x.id === k);
    if (K) {
      setKind(K.id);
      setCol(K.cols.includes(cl) ? cl : K.cols[0]);
    }
    // a frame later, once the choices above have been drawn without transitions (no pill sliding to its tab)
    requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
  }, []);
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
  }, [zh]);
  // the link always holds the build, so it can be shared or come back to
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams({ b: keyOf(cfg), f: fin, s: `${kind}-${col}` });
    history.replaceState(null, "", `${location.pathname}?${q}`);
  }, [ready, cfg, fin, kind, col]);
  const toggleLang = () =>
    setZh((v) => {
      localStorage.setItem("orbit-language", v ? "en" : "zh");
      return !v;
    });

  const K = KINDS.find((x) => x.id === kind)!;
  const band = bandSrc(cfg, kind, col);
  const mods = modSrc(cfg, fin, kind);
  const lit = litSrc(cfg, fin, kind);
  const shadow = shadowSrc(cfg, kind);
  // In Modules a hovered choice is previewed: the pictures show the build with the change in place, the module
  // it touches dashed; the name and lines follow the build it would make.
  const isMod = MOD_TABS.includes(tab);
  const prev = isMod && look ? previewOf(cfg, look) : null;
  const shown = prev?.cfg ?? cfg;
  // the module a hovered choice adds, drops or swaps, picked out with a soft light round it
  const ghosts = prev?.ghost ? ghostAt(keyOf(shown), prev.ghost).map(String) : [];
  // In a module step the modules it is about stay bright and everything else in the picture dims, labels too, so
  // it is plain which part is being set, hovered or not. A previewed module is one of them, whole and bright,
  // with a soft light round it; its label says whether it comes (+) or goes (−).
  const focusTypes = FOCUS[tab] ?? [];
  const focus = (() => {
    if (!isMod) return [];
    return Object.entries(typesOf(keyOf(shown)))
      .filter(([mm, type]) => focusTypes.includes(type) || ghosts.includes(mm))
      .map(([mm]) => mm);
  })();
  // (with nothing of the step on the band yet, say no extras, all of it dims: nothing there is being set)
  const tone = (type: string, ghost: boolean) => (!isMod ? "" : ghost || focusTypes.includes(type) ? " on" : " dim");
  const seen = (isMod && look) || cfg;
  const copy = COPY[`${seen.pro ? "p" : "h"}${seen.rec ? "r" : ""}${seen.out ? "o" : ""}`];
  const finName = pick(FINS.find((x) => x.id === fin)!.name);
  const colName = pick(COLS[col].name);
  const bandName = zh ? `${colName}${K.name[1]}表带` : `${colName} ${K.name[0].toLowerCase()} band`;
  const modList = [
    seen.pro ? "Health Pro" : "Health",
    ...(seen.rec ? [pick(NAME.rec)] : []),
    ...(seen.out ? [pick(NAME.out)] : []),
    zh ? `${seen.bat} 块电池` : `${seen.bat} ${seen.bat > 1 ? "batteries" : "battery"}`,
  ];

  const pickKind = (k: Kind) => {
    const n = KINDS.find((x) => x.id === k)!;
    setKind(k);
    if (!n.cols.includes(col)) setCol(n.cols[0]);
  };

  const bandItems = useMemo(
    () => K.cols.map((c) => ({ id: c, src: bandSrc(cfg, kind, c), name: pick(COLS[c].name) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, cfg, zh],
  );
  const finItems = useMemo(
    () => FINS.map((f) => ({ id: f.id, src: modSrc(cfg, f.id, kind), lit: litSrc(cfg, f.id, kind), whole: freeSrc(cfg, f.id, kind), name: pick(f.name) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, cfg, zh],
  );

  const share = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }, []);
  // the device's own way of sending (messages, mail, AirDrop), where it has one
  useEffect(() => setNative(typeof navigator.share === "function"), []);
  const send = () => navigator.share?.({ title: "ORBIT", text: pick(copy.head), url: location.href }).catch(() => {});
  useEffect(() => {
    const d = endRef.current;
    if (!d) return;
    if (done && !d.open) d.showModal();
    else if (!done && d.open) d.close();
    if (!done) setSub(false);
  }, [done]);

  const hours = [
    ...(seen.rec ? [t(`${recHours(seen)} h recording`, `录音约 ${recHours(seen)} 小时`)] : []),
    ...(seen.out ? [t(`${gpsHours(seen)} h GPS`, `定位约 ${gpsHours(seen)} 小时`)] : []),
  ];
  // a choice in Modules previews on hover or focus and is made on click (a tap clears its own preview)
  const lookAt = (next: Cfg) => ({
    onMouseEnter: () => setLook(next),
    onMouseLeave: () => setLook(null),
    onFocus: () => setLook(next),
    onBlur: () => setLook(null),
  });
  const choose = (next: Cfg) => {
    setLook(null);
    setCfg(next);
  };
  /*
    Labels in Modules, as on the main page: one per kind of module on each side ("Battery ×2"), plus the previewed
    module on its own, dashed and marked + or −. Leaders rise from the top of a module, then run out to a column
    beside the picture; outer modules get the lower labels, so leaders never cross. Only where there is room
    beside the picture for them (not on a phone, where the name lists what it does).
  */
  const pics = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState({ s: 0, l: 0, r: 0, up: 0 });
  useLayoutEffect(() => {
    const el = pics.current;
    if (!el) return;
    const measure = () => {
      const a = el.getBoundingClientRect(), bar = document.querySelector(".header")?.getBoundingClientRect().bottom ?? 0;
      // the site is drawn larger on a big screen (zoom on the page): what is measured on screen, back in its own px
      const z = a.width / (el.offsetWidth || a.width) || 1;
      // up: how far above the picture a label may sit (to just under the bar)
      setGeo({ s: el.offsetWidth / 1000, l: Math.round(a.left / z), r: Math.round((document.documentElement.clientWidth - a.right) / z), up: Math.round((a.top - bar) / z - 10) });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    measure();
    return () => (ro.disconnect(), window.removeEventListener("resize", measure));
  }, [tab]);
  // laid out with the hovered label's own line beside it (tipKey), the way a preview's line sits beside its label
  const lay = (tipKey: string | null) => {
    const { s, l, r } = geo;
    if (!isMod || !s || l < 150 || r < 150) return [];
    const key = keyOf(shown), lines = OUT[`${key}-${kind === "nato" ? "n" : "t"}`];
    if (!lines) return [];
    const gs = new Set(prev?.ghost ? ghostAt(key, prev.ghost) : []);
    // the two sides split at the middle of the chain of modules
    const xs = Object.values(lines).map((d) => topOf(d)[0]);
    const CX = (Math.min(...xs) + Math.max(...xs)) / 2;
    type G = { key: string; type: string; name: string; mms: string[]; ghost: boolean; right: boolean };
    const groups: Record<string, G> = {};
    for (const [mm, type] of Object.entries(typesOf(key))) {
      if (!lines[mm]) continue;
      const ghost = gs.has(Number(mm)), right = topOf(lines[mm])[0] > CX;
      const k = ghost ? "ghost" : `${type}-${right}`;
      if (!groups[k]) groups[k] = { key: k, type, name: pick(NAME[type]), mms: [], ghost, right };
      groups[k].mms.push(mm);
    }
    const sign = prev?.mode === "add" ? "+ " : prev?.mode === "remove" ? "− " : "";
    // what the previewed module brings (or takes away), under its name
    const desc: string[] = [];
    if (prev?.mode && gs.size) {
      const type = typesOf(key)[[...gs][0]];
      if (type === "bat") {
        const n = prev.mode === "add" ? days(prev.cfg) - days(cfg) : days(cfg) - days({ ...cfg, bat: cfg.bat - gs.size });
        desc.push(prev.mode === "add" ? t(`About ${n} more days.`, `续航多约 ${n} 天。`) : t(`About ${n} fewer days.`, `续航少约 ${n} 天。`));
      } else if (DESC[type]) desc.push(pick(DESC[type]));
      if (prev.trimmed) desc.push(t("One battery fewer, to make room.", "需要腾出位置，会少一块电池。"));
    }
    const placed = Object.values(groups).map((g) => {
      // the group's outermost module
      const mm = g.mms.reduce((a, b) => (Math.abs(topOf(lines[b])[0] - CX) > Math.abs(topOf(lines[a])[0] - CX) ? b : a));
      return {
        ...g,
        text: (g.ghost ? sign : "") + g.name + (g.mms.length > 1 ? ` ×${g.mms.length}` : ""),
        notes: g.ghost ? desc : g.key === tipKey ? [aboutOf(g.type, cfg, zh)].filter(Boolean) : [],
        desc: "",
        line: lines[mm],
        dist: Math.abs(topOf(lines[mm])[0] - CX),
      };
    });
    // a crowded side hands its innermost label to the other (its leader runs over the middle, above the rest)
    for (;;) {
      const R = placed.filter((p) => p.right), L = placed.filter((p) => !p.right);
      const [from, to] = R.length - L.length >= 2 ? [R, L] : L.length - R.length >= 2 ? [L, R] : [null, null];
      if (!from || !to?.length) break;
      from.reduce((a, b) => (b.dist < a.dist ? b : a)).right = !from[0].right;
    }
    /*
      The pictures leave little room above the modules, so: the outermost module on a side is labelled straight out
      from its outer edge; the others rise from their tops to lanes above it, stacked upward, each lane clear of the
      modules further out. Lanes close up a little (never under 15px apart) to stay under the bar.
    */
    const out: { key: string; type: string; text: string; desc: string; ghost: boolean; right: boolean; d: string; ty: number; col: number }[] = [];
    for (const right of [false, true]) {
      const side = placed.filter((p) => p.right === right).sort((a, b) => b.dist - a.dist);
      if (!side.length) continue;
      const W = 1000 * s, dir = right ? 1 : -1;
      const edge = most(side[0].line, dir, 0);
      const ex = edge[0] * s, ey = edge[1] * s;
      // a column out past the outermost module, but never so far that the side's widest label leaves the screen
      // (measured in the labels' own type); a preview's note goes if even that can't fit
      const room = W + r;
      const est = (p: (typeof side)[number]) => textW(p.text, 500) + (p.desc ? 8 + textW(p.desc, 400) : 0) + 4;
      // clear of the screen's edge by a gutter
      const fitsAt = (w: number) => (right ? ex + 24 + w <= room - 24 : ex - 24 - w >= 24 - l);
      // both notes, else the last (a battery given up to make room matters more than what the module does), else none
      for (const pickN of [(n: string[]) => n, (n: string[]) => n.slice(-1), () => []]) {
        side.forEach((p) => (p.desc = pickN(p.notes).join(" ")));
        if (side.every((p) => fitsAt(est(p)))) break;
      }
      const wide = Math.max(...side.map((p) => est(p)));
      const col = right ? Math.max(Math.min(ex + 48, W + r - 24 - wide), ex + 16) : Math.min(Math.max(ex - 48, wide + 24 - l), ex - 16);
      for (const gap of [21, 19, 17, 15]) {
        const rows: typeof out = [];
        let last = ey, clear = Infinity;
        side.forEach((p, i) => {
          const tp = topOf(p.line), tx = tp[0] * s, tyTop = tp[1] * s - 3;
          if (i === 0) {
            rows.push({ ...p, d: `M${ex + 3 * dir},${ey}H${col}`, ty: ey, col });
          } else {
            const ty = Math.min(tyTop - 9, last - gap, clear - 6);
            rows.push({ ...p, d: `M${tx},${tyTop}V${ty}H${col}`, ty, col });
            last = ty;
          }
          clear = Math.min(clear, tyTop);
        });
        if (Math.min(...rows.map((q) => q.ty)) >= -geo.up - 0.5 || gap === 15) {
          out.push(...rows);
          break;
        }
      }
    }
    return out;
  };
  // the labels as they stand (hovering is judged against these, so a label shifting to make room for its line
  // never slips out from under the pointer), and as shown, with the hovered one's line
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const base = useMemo(() => lay(null), [geo, isMod, shown, kind, prev?.ghost, prev?.mode, cfg, zh]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  // a choice hovered that is already the build's (Health as it is, the batteries as they are) previews nothing, but
  // its module's line still shows beside its label, as when the label itself is hovered
  const lookType = isMod && look && !prev ? (tab === "hp" ? (cfg.pro ? "hpro" : "health") : tab === "bat" ? "bat" : null) : null;
  const tipKey = tip ?? (lookType ? (base.find((l) => l.type === lookType)?.key ?? null) : null);
  const labels = useMemo(() => (tipKey && !prev ? lay(tipKey) : base), [base, tipKey]);

  // warm the pictures every choice in Modules can preview or lead to
  useEffect(() => {
    if (!isMod) return;
    const all = [fitBat({ ...cfg, pro: !cfg.pro }), fitBat({ ...cfg, rec: !cfg.rec }), fitBat({ ...cfg, out: !cfg.out })];
    for (let b = 1; b <= MAX_BAT; b++) if (fits({ ...cfg, bat: b })) all.push({ ...cfg, bat: b });
    for (const n of all) {
      const p = previewOf(cfg, n);
      for (const u of [bandSrc(n, kind, col), modSrc(n, fin, kind), litSrc(n, fin, kind), shadowSrc(n, kind)]) new Image().src = u;
      for (const mm of Object.keys(typesOf(keyOf(n)))) new Image().src = maskSrc(n, kind, mm);
      if (p?.ghost) for (const u of [bandSrc(p.cfg, kind, col), modSrc(p.cfg, fin, kind), shadowSrc(p.cfg, kind)]) new Image().src = u;
    }
  }, [isMod, cfg, fin, kind, col]);

  return (
    // until the link's choices are read, nothing of the defaults shows (no other build or tab flashing past)
    <div className={"st st-dark" + (ready ? "" : " st-boot")} style={{ "--ar": ASPECT } as React.CSSProperties}>
      {/* the site's own header, as on the main page (its links lead back there), without the rule under it */}
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={`${BASE}/`} contact={`${BASE}/#contact`}
        current={`${BASE}/build/`} className="plain on-dark" />
      {/* the renders' tone on the dark ground: a curve, not a dimmer. The mid and dark tones sink (the light the
          renders were lit with, bouncing off a paper ground) while the highlights stay where they are, so the
          metal still catches the light */}
      <svg className="st-tonedef" width="0" height="0" aria-hidden="true">
        <filter id="st-tone" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" exponent="1.5" />
            <feFuncG type="gamma" exponent="1.5" />
            <feFuncB type="gamma" exponent="1.5" />
          </feComponentTransfer>
        </filter>
      </svg>

      <main className="st-main">
        {/* the build, always whole; in Material and Band the part being chosen slides past the part that stays */}
        {/* this build as a link to send: in the picture's corner, the header being the site's */}
        <button type="button" className="st-share" onClick={share}>
          {copied ? t("Link copied", "已复制链接") : t("Share", "分享")}
        </button>
        <div className="st-stage" role="img" aria-label={`ORBIT · ${modList.join(", ")} · ${finName} · ${bandName}`}>
          {tab === "band" ? (
            <Carousel key="band" items={bandItems} sel={col} onSel={setCol} fixed={[mods, lit]} fixedOver shade={shadow} label={t("Band colour", "表带颜色")} />
          ) : tab === "fin" ? (
            <Carousel key="fin" items={finItems} sel={fin} onSel={(f) => setFin(f as Fin)} fixed={[band]} fixedOver={false} shade={shadow} label={t("Module material", "模块材质")} />
          ) : (
            <div className={"st-still" + (isMod ? " st-focus" : "")}>
              {/* a preview swaps the pictures in place (no fade), shadows included */}
              <img src={bandSrc(shown, kind, col)} alt="" />
              <img className="st-shade" src={shadowSrc(shown, kind)} alt="" />
              <img src={modSrc(shown, fin, kind)} alt="" />
              <img className="st-lit" src={litSrc(shown, fin, kind)} alt="" />
              {focus.length > 0 && <img className="st-on" src={modSrc(shown, fin, kind)} alt="" style={keepMask(shown, kind, focus)} />}
              {/* the previewed module once more, with a soft light breathing round it: the one the hovered choice brings or takes */}
              {ghosts.length > 0 && (
                <div className="st-glow" key={`${keyOf(shown)}-${prev?.ghost}`} aria-hidden="true">
                  <img className="st-on" src={modSrc(shown, fin, kind)} alt="" style={keepMask(shown, kind, ghosts)} />
                </div>
              )}
              <div className="st-pics" ref={pics}>
                {labels.length > 0 && (
                  <div className="cf-labels" aria-hidden="true">
                    <svg>
                      {labels.map((l) => (
                        <path key={l.key} className={(l.ghost ? "ghost" : "") + tone(l.type, l.ghost)} d={l.d} />
                      ))}
                      {/* each leader where it stands, a wider unseen stroke to hover it by */}
                      {base.map((l) =>
                        l.ghost ? null : (
                          <path key={`hit-${l.key}`} className="cf-hit" d={l.d} onMouseEnter={() => setTip(l.key)} onMouseLeave={() => setTip(null)} />
                        ),
                      )}
                    </svg>
                    {labels.map((l) => (
                      <span key={l.key} className={`cf-label st-label${l.right ? " right" : ""}${l.ghost ? " ghost" : ""}${tone(l.type, l.ghost)}`}
                        style={l.right ? { left: l.col + 8, top: l.ty } : { right: `calc(100% - ${l.col - 8}px)`, top: l.ty }}>
                        {/* what the previewed module brings, on the same line: there is room beside, not above */}
                        {l.right ? (
                          <>
                            {l.text}
                            {l.desc && <small>{l.desc}</small>}
                          </>
                        ) : (
                          <>
                            {l.desc && <small>{l.desc}</small>}
                            {l.text}
                          </>
                        )}
                      </span>
                    ))}
                    {/* and each label where it stands, unseen, to hover it by */}
                    {base.map((l) =>
                      l.ghost ? null : (
                        <span key={`hit-${l.key}`} className={`cf-label st-label cf-hitlabel${l.right ? " right" : ""}`}
                          style={l.right ? { left: l.col + 8, top: l.ty } : { right: `calc(100% - ${l.col - 8}px)`, top: l.ty }}
                          onMouseEnter={() => setTip(l.key)} onMouseLeave={() => setTip(null)}>
                          {l.text}
                        </span>
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="st-name" aria-live="polite">
          {/* "concept" stands in for the small print: the pictures are renders and the hours estimates */}
          <p className="st-eyebrow">
            ORBIT <span>· {t("Concept", "概念设计")}</span>
          </p>
          <h1>{pick(copy.head)}</h1>
          {/* the build, then what it is made of: two lines on a phone, one on a wide screen */}
          <p className="st-spec">
            <span>
              {modList.map((m, i) => (
                <Fragment key={m}>
                  {i > 0 && <i className="st-dot"> · </i>}
                  {m}
                </Fragment>
              ))}
            </span>
            <i className="st-sep st-dot"> · </i>
            <span>{zh ? `${finName}模块，${bandName}` : `${finName} modules, ${bandName}`}</span>
          </p>
          <p className="st-life">
            {t(`Up to ${days(cfg)} days`, `续航最长约 ${days(cfg)} 天`)}
            {hours.length ? ` · ${hours.join(" · ")}` : ""}
          </p>
        </div>

        {/* the five steps in order, numbered, with a step back and a step on either side */}
        <div className="st-steps">
          <button type="button" className="st-step" disabled={TABS.indexOf(tab) === 0}
            aria-label={TABS.indexOf(tab) > 0 ? t(`Back: ${TAB_NAME[TABS[TABS.indexOf(tab) - 1]][0]}`, `上一步：${TAB_NAME[TABS[TABS.indexOf(tab) - 1]][1]}`) : undefined}
            onClick={() => TABS.indexOf(tab) > 0 && setTab(TABS[TABS.indexOf(tab) - 1])}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m10 3-5 5 5 5" /></svg>
          </button>
          <nav className="st-tabs" aria-label={t("Choose", "选择")}>
            {TABS.map((id, i) => (
              <button key={id} type="button" aria-pressed={tab === id} aria-label={`${i + 1}. ${pick(TAB_NAME[id])}`} onClick={() => setTab(id)}
                className={TABS.indexOf(tab) > i ? "done" : undefined}>
                <span className="st-num" aria-hidden="true">{i + 1}</span>
                <span className="st-tab-name">{pick(TAB_NAME[id])}</span>
              </button>
            ))}
          </nav>
          {/* past the last step, the end: the build put together */}
          <button type="button" className="st-step"
            aria-label={TABS.indexOf(tab) < TABS.length - 1 ? t(`Next: ${TAB_NAME[TABS[TABS.indexOf(tab) + 1]][0]}`, `下一步：${TAB_NAME[TABS[TABS.indexOf(tab) + 1]][1]}`) : t("Done", "完成")}
            onClick={() => (TABS.indexOf(tab) < TABS.length - 1 ? setTab(TABS[TABS.indexOf(tab) + 1]) : setDone(true))}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
        {/* what the open choice offers */}
        {/* all three stay laid out in one cell, so the stage keeps its height whichever is open */}
        <div className="st-panels">
          <div className="st-panel" inert={tab !== "band"}>
              <div className="st-kinds" role="tablist" aria-label={t("Kind of band", "表带种类")}>
                {KINDS.map((k) => (
                  <button key={k.id} type="button" role="tab" aria-selected={k.id === kind} onClick={() => pickKind(k.id)}>
                    {pick(k.name)}
                  </button>
                ))}
              </div>
              <div className="st-swatches" role="radiogroup" aria-label={t("Colour", "颜色")}>
                {K.cols.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={c === col} title={pick(COLS[c].name)} aria-label={pick(COLS[c].name)}
                    onClick={() => setCol(c)}
                    style={{ "--a": COLS[c].sw[0], "--b": COLS[c].sw[1] || COLS[c].sw[0] } as React.CSSProperties} />
                ))}
              </div>
              <p className="st-note">{pick(K.line)}</p>
              <button type="button" className="st-done" onClick={() => setDone(true)}>
                {t("Done", "完成")}
              </button>
          </div>
          <div className="st-panel" inert={tab !== "fin"}>
              <div className="st-swatches big" role="radiogroup" aria-label={t("Module material", "模块材质")}>
                {FINS.map((f) => (
                  <button key={f.id} type="button" role="radio" aria-checked={f.id === fin} title={pick(f.name)} aria-label={pick(f.name)}
                    onClick={() => setFin(f.id)} style={{ "--a": f.sw, "--b": f.sw } as React.CSSProperties} />
                ))}
              </div>
              <p className="st-note">{t("Every module in one material.", "所有模块统一材质。")}</p>
          </div>
          {/* 1 · Health: Core is always on; every build has one health module */}
          <div className="st-panel" inert={tab !== "hp"}>
            <div className="st-opts two" role="radiogroup" aria-label={t("Health module", "健康模块")}>
              {[false, true].map((pro) => {
                const next = fitBat({ ...cfg, pro });
                return (
                  <button key={String(pro)} type="button" role="radio" className="cf-tile" aria-checked={cfg.pro === pro} aria-pressed={cfg.pro === pro}
                    {...lookAt(next)} onClick={() => { setJust("hp" + pro); choose(next); }}>
                    <Icon id={pro ? "hpro" : "health"} />
                    <span>
                      {pro ? "Health Pro" : "Health"}
                      <small>{pro ? t("2 places · adds ECG and stress", "占 2 格 · 增加心电和压力") : t("1 place · sleep, heart rate, SpO₂", "占 1 格 · 睡眠、心率、血氧")}</small>
                    </span>
                    {/* an empty ring on the one not chosen says it can be picked */}
                    {ring("hp" + pro, cfg.pro === pro)}
                  </button>
                );
              })}
            </div>
            <div className="st-foot">
              <Slots cfg={cfg} shown={shown} tab={tab} zh={zh} />
              <p className="st-note">{t("The band has seven places. Core is always on and takes two.", "表带一共 7 格。Core 固定在上面，占 2 格。")}</p>
            </div>
          </div>
          {/* 2 · Extras: none, one or both, a place each */}
          <div className="st-panel" inert={tab !== "add"}>
            {/* each extra is added or taken off: a "+" at its right end says so, turning to a tick once it's on */}
            <div className={"st-opts two st-extras" + (tab === "add" && !hinted ? " hint" : "")} role="group" aria-label={t("Extras", "附加功能")}
              onAnimationEnd={(e) => e.animationName === "st-add-breathe" && !(e.target as Element).closest(".cf-tile")?.nextElementSibling && setHinted(true)}>
              {(["rec", "out"] as const).map((id) => {
                const next = fitBat({ ...cfg, [id]: !cfg[id] });
                return (
                  <button key={id} type="button" className="cf-tile" aria-pressed={cfg[id]} {...lookAt(next)} onClick={() => { setHinted(true); choose(next); }}>
                    <Icon id={id} />
                    <span>
                      {pick(NAME[id])}
                      <small>{id === "rec" ? t("1 place · two mics", "占 1 格 · 两颗麦克风") : t("1 place · GPS, altitude, compass", "占 1 格 · 定位、海拔、指南针")}</small>
                    </span>
                    <i className="st-add" aria-hidden="true">
                      <svg viewBox="0 0 12 12">{cfg[id] ? <path d="M2.5 6.2l2.4 2.4 4.6-5" /> : <path d="M6 1.5v9M1.5 6h9" />}</svg>
                    </i>
                  </button>
                );
              })}
            </div>
            <div className="st-foot">
            <Slots cfg={cfg} shown={shown} tab={tab} zh={zh} />
            <p className="st-note" aria-live="polite">
              {prev?.trimmed
                ? t("Adding it takes a battery off, to make room.", "加上它会拿掉一块电池，腾出位置。")
                : t("Tap to add. Optional, one place each.", "点一下加上。可选，每个占 1 格。")}
            </p>
            </div>
          </div>
          {/* 3 · Battery: the places left, filled with batteries */}
          <div className="st-panel" inert={tab !== "bat"}>
            <div className="st-opts four" role="radiogroup" aria-label={t("Batteries", "电池")}>
              {Array.from({ length: MAX_BAT }, (_, i) => i + 1).map((bat) => {
                const next = { ...cfg, bat };
                const ok = fits(next);
                // one that doesn't fit stays pointable (not disabled), so it can say why
                const why = ok ? {} : { onMouseEnter: () => setNope(bat), onMouseLeave: () => setNope(null), onFocus: () => setNope(bat), onBlur: () => setNope(null) };
                return (
                  <button key={bat} type="button" role="radio" className={"cf-tile" + (ok ? "" : " off")} aria-checked={cfg.bat === bat} aria-pressed={cfg.bat === bat} aria-disabled={!ok}
                    {...(ok ? lookAt(next) : why)} onClick={() => (ok ? (setJust("bat" + bat), choose(next)) : setNope(bat))}>
                    {/* one full battery for each module: how many, not how charged */}
                    <span className="st-packs" aria-hidden="true">
                      {Array.from({ length: bat }, (_, i) => (
                        <Cells key={i} solid />
                      ))}
                    </span>
                    <span>
                      {t(`${bat} ${bat > 1 ? "batteries" : "battery"}`, `${bat} 块电池`)}
                      <small>{ok ? t(`about ${days(next)} days`, `约 ${days(next)} 天`) : t("no room", "放不下")}</small>
                    </span>
                    {ok && ring("bat" + bat, cfg.bat === bat)}
                  </button>
                );
              })}
            </div>
            <div className="st-foot">
            <Slots cfg={cfg} shown={shown} tab={tab} zh={zh} />
            <p className="st-note" aria-live="polite">
              {nope !== null
                ? roomFor(cfg, nope, zh)
                : ROOM - used(cfg) > 0
                  ? t(`Batteries fill the places left: ${ROOM - used(cfg)} still free.`, `电池装在剩下的格子里，还空 ${ROOM - used(cfg)} 格。`)
                  : t("The band is full.", "表带已经装满了。")}
            </p>
            </div>
          </div>
        </div>

      </main>

      {/* The end: this build, whole, with its name, and ways to send it on. Below, a word to hear more, laid out as
          on the main page and, as there, not open yet: it says nothing was sent. A tap outside or Esc closes it. */}
      <dialog ref={endRef} className="st-end" aria-labelledby="st-end-title" onClose={() => setDone(false)}
        onClick={(e) => e.target === e.currentTarget && setDone(false)}>
        <div className="st-end-in">
          <button type="button" className="st-end-x" aria-label={t("Close", "关闭")} onClick={() => setDone(false)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
          </button>
          <div className="st-end-pic" aria-hidden="true">
            <img src={band} alt="" />
            <img className="st-shade" src={shadow} alt="" />
            <img src={mods} alt="" />
          </div>
          <p className="st-eyebrow">{t("Your ORBIT", "你的 ORBIT")}</p>
          <h2 id="st-end-title">{pick(copy.head)}</h2>
          <p className="st-end-spec">
            {modList.join(" · ")}
            <br />
            {zh ? `${finName}模块，${bandName}` : `${finName} modules, ${bandName}`}
          </p>
          <div className="st-end-acts">
            {native && (
              <button type="button" className="main" onClick={send}>
                {t("Share", "分享")}
              </button>
            )}
            <button type="button" className={native ? undefined : "main"} onClick={share}>
              {copied ? t("Link copied", "已复制链接") : t("Copy link", "复制链接")}
            </button>
          </div>
          <div className="st-end-sub">
            <p>{t("Hear when ORBIT moves forward.", "ORBIT 有新进展时，第一时间告诉你。")}</p>
            <form className="subscribe" onSubmit={(e) => { e.preventDefault(); setSub(true); }}>
              <label className="visually-hidden" htmlFor="st-end-email">
                {t("Email address", "邮箱地址")}
              </label>
              <input id="st-end-email" type="email" required autoComplete="email" placeholder={t("Email address", "邮箱地址")}
                onChange={() => setSub(false)} />
              <button type="submit">{t("Subscribe", "订阅")}</button>
            </form>
            <p className="subscribe-note" aria-live="polite">
              {sub && t("Not open yet, so nothing was sent.", "订阅还未开放，这次没有提交任何信息。")}
            </p>
          </div>
        </div>
      </dialog>
    </div>
  );
}
