"use client";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { COPY, Cells, Icon, MAX_BAT, NAME, Places, ROOM, days, used, fitBat, fits, gpsHours, recHours, type Cfg } from "./Configurator";

/*
  ORBIT Studio: a page of its own for putting a band together, the way a watch studio works.
  One picture in the middle, always the whole build; under it the build's name and what it is made of; at the
  foot three choices, one open at a time: Modules (what it does), Material (what the modules are made of) and Band
  (the strap, by kind, then colour).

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
    line: ["Woven fabric with a hook-and-loop close.", "编织面料，魔术贴闭合。"],
    cols: ["sand", "taupe", "navy", "olive", "ochre", "teal", "stone", "plum"],
  },
  {
    id: "mag",
    name: ["Magnetic", "磁吸"],
    line: ["Two halves held together by magnets inside.", "两段之间靠内嵌的磁铁吸合。"],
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
    line: ["Fine metal mesh with a quick clasp.", "细密金属网，快扣对接。"],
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
  stone: { name: ["Stone", "石灰"], sw: ["#b7afa1"] },
  plum: { name: ["Plum", "梅子红"], sw: ["#5a1f2e"] },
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

type Tab = "mod" | "fin" | "band";
const DEF = { cfg: { pro: false, bat: 2, rec: true, out: false } as Cfg, fin: "alu" as Fin, kind: "sil" as Kind, col: "sage" };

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
  items: { id: string; src: string; whole?: string; name: string }[];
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
    let near = Infinity;
    for (const it of Array.from(el.children) as HTMLElement[]) {
      const off = (it.offsetLeft + it.offsetWidth / 2 - mid) / it.offsetWidth;
      const d = Math.min(1, Math.abs(off)), e = d * d * (3 - 2 * d); // smoothstep: halfway, both are half way
      it.style.setProperty("--o", off < 0 ? "100% 50%" : "0% 50%");
      it.style.setProperty("--s", String(1 - 0.2 * e));
      it.style.setProperty("--away", String(e));
      near = Math.min(near, Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid));
    }
    // the shadows: only once a picture is fully in place (then they fall softly); the moment it moves they're gone
    if (still.current) still.current.dataset.shade = near < 1.5 ? "on" : "off";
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
          <img key={src} className={src === shade ? "st-shade" : undefined} src={src} alt="" />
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
  const [tab, setTab] = useState<Tab>("band");
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);

  // language as on the main page; the build from the link, if it carries one
  useEffect(() => {
    if (localStorage.getItem("orbit-language") === "zh") setZh(true);
    const q = new URLSearchParams(location.search);
    const c = cfgOf(q.get("b") || "");
    if (c) setCfg(c);
    const f = q.get("f") as Fin;
    if (FINS.some((x) => x.id === f)) setFin(f);
    const [k, cl] = (q.get("s") || "").split("-");
    const K = KINDS.find((x) => x.id === k);
    if (K) {
      setKind(K.id);
      setCol(K.cols.includes(cl) ? cl : K.cols[0]);
    }
    setReady(true);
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
  const shadow = shadowSrc(cfg, kind);
  const copy = COPY[`${cfg.pro ? "p" : "h"}${cfg.rec ? "r" : ""}${cfg.out ? "o" : ""}`];
  const finName = pick(FINS.find((x) => x.id === fin)!.name);
  const colName = pick(COLS[col].name);
  const bandName = zh ? `${colName}${K.name[1]}表带` : `${colName} ${K.name[0].toLowerCase()} band`;
  const modList = [
    cfg.pro ? "Health Pro" : "Health",
    ...(cfg.rec ? [pick(NAME.rec)] : []),
    ...(cfg.out ? [pick(NAME.out)] : []),
    zh ? `${cfg.bat} 块电池` : `${cfg.bat} ${cfg.bat > 1 ? "batteries" : "battery"}`,
  ];

  const pickKind = (k: Kind) => {
    const n = KINDS.find((x) => x.id === k)!;
    setKind(k);
    if (!n.cols.includes(col)) setCol(n.cols[0]);
  };
  const setFn = (c: Cfg) => setCfg(fitBat(c));

  const bandItems = useMemo(
    () => K.cols.map((c) => ({ id: c, src: bandSrc(cfg, kind, c), name: pick(COLS[c].name) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, cfg, zh],
  );
  const finItems = useMemo(
    () => FINS.map((f) => ({ id: f.id, src: modSrc(cfg, f.id, kind), whole: freeSrc(cfg, f.id, kind), name: pick(f.name) })),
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

  const hours = [
    ...(cfg.rec ? [t(`${recHours(cfg)} h recording`, `录音约 ${recHours(cfg)} 小时`)] : []),
    ...(cfg.out ? [t(`${gpsHours(cfg)} h GPS`, `定位约 ${gpsHours(cfg)} 小时`)] : []),
  ];

  return (
    <div className="st" style={{ "--ar": ASPECT } as React.CSSProperties}>
      <header className="st-bar">
        <a className="st-home" href={`${BASE}/`} aria-label={t("ORBIT home", "ORBIT 首页")}>
          <img src={`${BASE}/brand/orbit-logo-header.svg`} alt="ORBIT" width="130" height="40" />
        </a>
        <span className="st-title">{t("Studio", "选配")}</span>
        <div className="st-actions">
          <button type="button" className="st-lang" onClick={toggleLang} aria-label={t("Switch to Chinese", "切换到英文")}>
            {zh ? "EN" : "中文"}
          </button>
          <button type="button" className="st-share" onClick={share}>
            {copied ? t("Link copied", "已复制链接") : t("Share", "分享")}
          </button>
        </div>
      </header>

      <main className="st-main">
        {/* the build, always whole; in Material and Band the part being chosen slides past the part that stays */}
        <div className="st-stage" role="img" aria-label={`ORBIT · ${modList.join(", ")} · ${finName} · ${bandName}`}>
          {tab === "band" ? (
            <Carousel key="band" items={bandItems} sel={col} onSel={setCol} fixed={[mods]} fixedOver shade={shadow} label={t("Band colour", "表带颜色")} />
          ) : tab === "fin" ? (
            <Carousel key="fin" items={finItems} sel={fin} onSel={(f) => setFin(f as Fin)} fixed={[band]} fixedOver={false} shade={shadow} label={t("Module material", "模块材质")} />
          ) : (
            <div className="st-still">
              <img key={band} src={band} alt="" />
              <img key={shadow} className="st-shade" src={shadow} alt="" />
              <img key={mods} src={mods} alt="" />
            </div>
          )}
        </div>

        <div className="st-name" aria-live="polite">
          <p className="st-eyebrow">ORBIT</p>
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

        <nav className="st-tabs" aria-label={t("Choose", "选择")}>
          {(
            [
              ["mod", ["Modules", "模块"]],
              ["fin", ["Material", "材质"]],
              ["band", ["Band", "表带"]],
            ] as [Tab, T2][]
          ).map(([id, name]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
              {/* Modules carries the band's places, live, so how full it is stays in view under every choice */}
              {id === "mod" ? <Places cfg={cfg} room={tab === "mod"} /> : <span className={`st-ico ${id}`} aria-hidden="true"><i /></span>}
              {pick(name)}
            </button>
          ))}
        </nav>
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
          </div>
          <div className="st-panel" inert={tab !== "fin"}>
              <div className="st-swatches big" role="radiogroup" aria-label={t("Module material", "模块材质")}>
                {FINS.map((f) => (
                  <button key={f.id} type="button" role="radio" aria-checked={f.id === fin} title={pick(f.name)} aria-label={pick(f.name)}
                    onClick={() => setFin(f.id)} style={{ "--a": f.sw, "--b": f.sw } as React.CSSProperties} />
                ))}
              </div>
              <p className="st-note">{t("Every module in one material.", "所有模块，同一种材质。")}</p>
          </div>
          <div className="st-panel" inert={tab !== "mod"}>
            <div className="st-mods">
              <div className="cf-tiles" role="group" aria-label={t("What it does", "它能做什么")}>
                {[false, true].map((pro) => (
                  <button key={String(pro)} type="button" className="cf-tile" aria-pressed={cfg.pro === pro} onClick={() => setFn({ ...cfg, pro })}>
                    <Icon id={pro ? "hpro" : "health"} />
                    <span>{pro ? "Health Pro" : "Health"}</span>
                  </button>
                ))}
                {(["rec", "out"] as const).map((id) => (
                  <button key={id} type="button" className="cf-tile" aria-pressed={cfg[id]} onClick={() => setFn({ ...cfg, [id]: !cfg[id] })}>
                    <Icon id={id} />
                    <span>{pick(NAME[id])}</span>
                  </button>
                ))}
              </div>
              <div className="cf-tiles cf-battery" role="group" aria-label={t("Battery life", "续航")}>
                {Array.from({ length: MAX_BAT }, (_, i) => i + 1).map((bat) => {
                  const next = { ...cfg, bat };
                  const ok = fits(next);
                  return (
                    <button key={bat} type="button" className="cf-tile" aria-pressed={cfg.bat === bat} disabled={!ok}
                      title={ok ? undefined : t("No room left on the band", "表带上放不下了")} onClick={() => ok && setCfg(next)}>
                      <Cells n={bat} />
                      <span>{t(`${days(next)} days`, `${days(next)} 天`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="st-note" aria-live="polite">
              {ROOM - used(cfg) > 0 ? t(`Room for ${ROOM - used(cfg)} more on the band.`, `表带上还能放 ${ROOM - used(cfg)} 格。`) : t("The band is full.", "表带已经放满了。")}
            </p>
          </div>
        </div>

        <p className="st-fine">{t("A concept. Renders from the 3D model; estimates for a first version.", "概念设计。图片由 3D 模型渲染，续航为第一版估算。")}</p>
      </main>
    </div>
  );
}
