"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Bridge from "./Bridge";
import Configurator, { nameOf, type BuildSummary, type Cfg } from "./Configurator";
import Health from "./Health";
import Agent from "./Agent";
const asset = (name: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/${name}.webp`;
function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d={diagonal ? "M5 19 19 5M5 5h14v14" : "M4 12h16m-6-6 6 6-6 6"} />
    </svg>
  );
}
function Logo({ header = false }: { header?: boolean }) {
  return (
    <img
      className="official-logo"
      src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/brand/${header ? "orbit-logo-header" : "orbit-logo"}.svg`}
      alt="ORBIT"
      width={header ? 130 : 136}
      height="40"
    />
  );
}
// Text in phrases: each run up to a comma, enumeration mark or full stop is kept on one line where it fits,
// so a narrow screen breaks lines at the punctuation rather than mid-phrase (see .phr).
function Phrases({ text }: { text: string }) {
  const parts = text.split(/(?<=[,，、;；:：。！？!?.])(\s*)(?=\S)/);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    out.push(
      <span className="phr" key={i}>
        {parts[i]}
      </span>,
    );
    if (parts[i + 1]) out.push(" ");
  }
  return <>{out}</>;
}
function Mark() {
  return (
    <img
      src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/brand/orbit-symbol.svg`}
      alt=""
      width="30"
      height="30"
    />
  );
}
// The ring's size and card spacing are set for this many slots (CSS --n matches). The
// cards fill only WALL_CARDS of them in a continuous loop: each card jumps across the
// empty stretch while it is turned away at the back, so no gap ever shows.
const WALL_SLOTS = 20;
const WALL_SLICES = 6;
// Each card fills this share of its slot; the rest is the gap between cards.
const WALL_FILL = 1 / 1.08;
// Card images from public/images/ring/, by ring position: 0 faces the viewer first,
// positive numbers go to the right, negative numbers to the left. Positions must be
// consecutive; the card at the highest position is followed by the one at the lowest.
const WALL_IMAGES: Record<number, string> = {
  [-5]: "ring/road-cycle",
  [-4]: "ring/desk-notes",
  [-3]: "ring/sky-hands",
  [-2]: "ring/morning-sleep",
  [-1]: "ring/coast-run",
  0: "ring/tennis-serve",
  1: "ring/track-run",
  2: "ring/meadow-hike",
  3: "ring/yoga-stretch",
  4: "ring/golf-fairway",
  5: "ring/meadow-run",
  6: "ring/alpine-belay",
  7: "ring/forest-run",
  8: "ring/surf-dive",
};
const WALL_POSITIONS = Object.keys(WALL_IMAGES)
  .map(Number)
  .sort((a, b) => a - b);
const WALL_CARDS = WALL_POSITIONS.length;
function OrbitWall() {
  const wall = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = wall.current,
      track = ring.current;
    if (!box || !track) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    // Auto-turn speed in degrees per millisecond (about 4° a second).
    const AUTO = -0.004;
    let angle = 0,
      auto = 0,
      fling = 0,
      hovering = false,
      visible = false,
      resumeAt = 0,
      drag: { x: number; angle: number; t: number; v: number } | null = null,
      last = performance.now(),
      frame = 0;
    const panels = Array.from(track.querySelectorAll<HTMLElement>(".orbit-panel")),
      shifts = panels.map(() => NaN);
    const degPerPx = () => {
      const slice = track.querySelector<HTMLElement>(".orbit-slice");
      const cardWidth = slice ? (slice.offsetWidth - 2) * WALL_SLICES : 300;
      return (360 * WALL_FILL) / (WALL_SLOTS * cardWidth);
    };
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const paused = hovering || drag || now < resumeAt || reduce.matches;
      // Ease the auto-turn in and out instead of stopping dead.
      auto += ((paused ? 0 : AUTO) - auto) * Math.min(1, dt / 450);
      if (!drag) {
        angle += (auto + fling) * dt;
        fling *= Math.pow(0.995, dt);
        if (Math.abs(fling) < 0.0005) fling = 0;
      }
      track.style.setProperty("--spin", `${angle}deg`);
      // Keep every card within half a loop of the front; the jump happens at the back.
      const slot = 360 / WALL_SLOTS,
        loop = WALL_CARDS * slot;
      panels.forEach((panel, i) => {
        const shift = -loop * Math.round((WALL_POSITIONS[i] * slot + angle) / loop);
        if (shifts[i] !== shift) {
          shifts[i] = shift;
          panel.style.transform = shift ? `rotateY(${shift}deg)` : "";
        }
      });
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    seen.observe(box);
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = true;
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = false;
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drag = { x: e.clientX, angle, t: performance.now(), v: 0 };
      fling = 0;
      box.setPointerCapture(e.pointerId);
      box.classList.add("dragging");
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const next = drag.angle + (e.clientX - drag.x) * degPerPx(),
        now = performance.now(),
        dt = Math.max(1, now - drag.t);
      // Smooth the release velocity over the last few moves.
      drag.v = drag.v * 0.6 + ((next - angle) / dt) * 0.4;
      drag.t = now;
      angle = next;
    };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      if (e.type === "pointerup") fling = Math.max(-0.6, Math.min(0.6, drag.v));
      drag = null;
      resumeAt = performance.now() + 1200;
      box.classList.remove("dragging");
    };
    // Two-finger horizontal swipes on a trackpad turn the ring; vertical scrolling stays with the page.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const px = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      angle -= px * degPerPx();
      fling = 0;
      resumeAt = performance.now() + 1200;
    };
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("wheel", wheel, { passive: false });
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      box.removeEventListener("pointerenter", enter);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("wheel", wheel);
    };
  }, []);
  return (
    <div className="orbit-wall" ref={wall} aria-hidden="true">
      <div className="orbit-ring" ref={ring}>
        {WALL_POSITIONS.map((i) => {
          const slot = 360 / WALL_SLOTS,
            span = slot * WALL_FILL;
          const image = WALL_IMAGES[i];
          return (
            <span
              key={i}
              className="orbit-panel"
              style={
                image
                  ? ({ "--img": `url(${asset(image)})`, "--c": "transparent" } as React.CSSProperties)
                  : undefined
              }
            >
              {Array.from({ length: WALL_SLICES }, (_, j) => (
                <span
                  key={j}
                  className="orbit-slice"
                  style={
                    {
                      "--a": `${i * slot - span / 2 + ((j + 0.5) * span) / WALL_SLICES}deg`,
                      "--j": j,
                    } as React.CSSProperties
                  }
                />
              ))}
            </span>
          );
        })}
      </div>
    </div>
  );
}
/*
  One story, section by section: your day is not anyone else's → so ORBIT is made of modules (the film)
  → build yours (the configurator, folded in under the film) → every build starts with health → the
  app → what you wear is what your agent knows (each module, its sensors) → it changes with you → it looks
  like yours → questions, contact. Each section is a centred head and its picture in a rounded card;
  cards marked "placeholder" wait for imagery (renders from the 3D model, app screens).
*/
// A stand-in for imagery still to come: what will go there, written on a hatched ground.
function Placeholder({ label }: { label: string }) {
  return (
    <div className="ph" aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}
// Module names, as the configurator and the band call them.
const MOD = {
  core: ["Core", "Core"],
  health: ["Health", "Health"],
  hpro: ["Health Pro", "Health Pro"],
  rec: ["Recorder", "Recorder"],
  out: ["Outdoor", "Outdoor"],
  bat: ["Battery", "电池"],
} as const;
type Mod = keyof typeof MOD;
// Three people, three days, three builds (photos from public/images/ring).
const DAYS: { img: string; line: [string, string]; mods: Mod[] }[] = [
  { img: "ring/desk-notes", line: ["Back-to-back meetings.", "会一个接一个。"], mods: ["core", "health", "rec", "bat"] },
  { img: "ring/meadow-hike", line: ["Weekends on the trail.", "周末在山路上。"], mods: ["core", "health", "out", "bat"] },
  { img: "ring/morning-sleep", line: ["Nights that tell you more.", "想更懂自己的每一夜。"], mods: ["core", "hpro", "bat"] },
];
// Sensing: the same band seen from outside and from the skin side. Each module whose sensors show from that side
// is pointed out as in the configurator: a leader from x, y (% of the picture, projected from the 3D model the
// renders come from) runs up or down to ly, then out to a label left of the band. Lower labels go to the modules
// further left, so leaders never cross. One module is always shown seen through: `open` first on each side.
// Health and Health Pro never share a band, so the skin side has both: Health Pro (`swap`) stands in for Health
// only while it is shown, on a render of a band built with it (same camera). A `link` under a label goes to it.
// Concept components, not final.
type Mark = {
  mod: Mod;
  x: number;
  y: number;
  ly: number;
  parts: [string, string];
  swap?: Mod;
  link?: { to: Mod; text: [string, string] };
};
const SIDES: { key: string; name: [string, string]; open: Mod; marks: Mark[] }[] = [
  {
    key: "front",
    name: ["Outside", "外侧"],
    open: "core",
    marks: [
      { mod: "out", x: 19.3, y: 54.4, ly: 42, parts: ["Dual-band GPS · barometer · compass", "双频定位 · 气压计 · 指南针"] },
      { mod: "core", x: 34, y: 37.5, ly: 22, parts: ["A press to say yes · motion · a gentle tap", "按一下表示同意 · 运动 · 轻轻震动"] },
      { mod: "rec", x: 83, y: 16.5, ly: 1, parts: ["Two microphones · storage", "两个麦克风 · 存储"] },
    ],
  },
  {
    key: "back",
    name: ["Skin side", "贴肤侧"],
    open: "health",
    marks: [
      {
        mod: "health",
        x: 49.8,
        y: 25.9,
        ly: 50,
        parts: ["Green, red and infrared light · skin temperature · motion", "绿光、红光和红外光 · 皮肤温度 · 运动"],
        link: { to: "hpro", text: ["Health Pro adds ECG and EDA →", "Health Pro 多了 ECG 和 EDA →"] },
      },
      {
        mod: "hpro",
        swap: "health",
        x: 55.2,
        y: 26.9,
        ly: 50,
        parts: [
          "Health's sensors · ECG and EDA electrodes · for ECG, a finger on the top",
          "Health 的全部传感器 · ECG 和 EDA 电极 · 测 ECG 时手指搭在顶盖上",
        ],
        link: { to: "health", text: ["← Back to Health", "← 回到 Health"] },
      },
    ],
  },
];
// Finishes: the module finishes, shown under the heading as small renders (public/images/finish/sw-*.webp).
const FIN_MODS = [
  { k: "alu", name: ["Anodised aluminium", "阳极铝"] },
  { k: "cw", name: ["White ceramic", "白陶瓷"] },
  { k: "cb", name: ["Black ceramic", "黑陶瓷"] },
] as const;
// A card's modules as a configurator build.
const cfgOf = (mods: readonly Mod[]): Cfg => ({
  pro: mods.includes("hpro"),
  rec: mods.includes("rec"),
  out: mods.includes("out"),
  bat: mods.filter((k) => k === "bat").length,
});
export default function Home() {
  const [zh, setZh] = useState(false),
    [menu, setMenu] = useState(false),
    [build, setBuild] = useState(false),
    [subscribed, setSubscribed] = useState(false),
    [hdr, setHdr] = useState({ top: true, bg: "", dark: false });
  // At the very top the header has no ground of its own, so it and the hero read as one picture. As soon as
  // the page moves it frosts over, tinted with the ground of whatever section is passing under it, and its
  // words and logo turn light over a dark section.
  useEffect(() => {
    const read = () => {
      const y = 26;
      const under = [...document.querySelectorAll<HTMLElement>("#main > *, .foot")].find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= y && r.bottom > y;
      });
      let el: HTMLElement | null = under ?? document.body,
        rgb = [245, 243, 238];
      while (el) {
        const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number);
        if (m && (m.length < 4 || m[3] > 0.5)) {
          rgb = m.slice(0, 3);
          break;
        }
        el = el.parentElement;
      }
      const [r, g, b] = rgb;
      const next = {
        top: scrollY < 2,
        bg: `rgba(${r}, ${g}, ${b}, 0.62)`,
        dark: 0.2126 * r + 0.7152 * g + 0.0722 * b < 110,
      };
      setHdr((p) => (p.top === next.top && p.bg === next.bg && p.dark === next.dark ? p : next));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, []);
  const t = (en: string, cn: string) => (zh ? cn : en);
  const m = (k: Mod) => MOD[k][zh ? 1 : 0];
  useEffect(() => {
    const saved = localStorage.getItem("orbit-language");
    if (saved === "zh") setZh(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
  }, [zh]);
  const toggle = () =>
    setZh((v) => {
      localStorage.setItem("orbit-language", v ? "en" : "zh");
      return !v;
    });
  // The configurator lives folded under the film. Opening it (from the film's end, the hero, the header or
  // the footer) brings it into view and unfolds it; closing it first returns to the end of the film, so the
  // page does not jump as it folds away. From close by (the film's own button) it unfolds and the page
  // glides to it. From further off the page glides down to where it will open, past everything between
  // (so it is clear there is more above), with the film held at its end (hold) rather than racing through
  // its steps, and it unfolds as the page comes to rest.
  const filmEnd = useRef<HTMLDivElement>(null);
  const [hold, setHold] = useState(false);
  // The build as it stands, and whether the configurator has been opened: once it has, folding it away
  // leaves the build at the end of the film as a small band (Bridge), kept for the next unfold.
  const [summary, setSummary] = useState<BuildSummary | null>(null);
  const [built, setBuilt] = useState(false);
  // A "Your day" card's build, handed to the configurator as it opens.
  const [preset, setPreset] = useState<{ cfg: Cfg; n: number } | null>(null);
  // "What you wear is what it knows": which side of the band shows, the module seen through (there is always
  // one, Core to begin with), and the one under the pointer (previewed while hovered).
  const [side, setSide] = useState(0);
  const [inside, setInside] = useState<Mod>(SIDES[0].open);
  const [peek, setPeek] = useState<Mod | null>(null);
  // Until the visitor points at or chooses anything, the band shows itself: while the section is on screen it
  // steps from module to module, outside then skin side, every few seconds. Any hover, tap or switch hands it
  // over for good; reduced motion keeps it on Core.
  const senseRef = useRef<HTMLElement>(null);
  const [tour, setTour] = useState(true);
  useEffect(() => {
    if (!tour || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const steps = SIDES.flatMap((v, i) => v.marks.map((k) => ({ i, mod: k.mod })));
    let n = steps.findIndex((x) => x.i === 0 && x.mod === SIDES[0].open),
      timer: ReturnType<typeof setInterval> | undefined;
    const step = () => {
      n = (n + 1) % steps.length;
      setSide(steps[n].i);
      setInside(steps[n].mod);
    };
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(step, 2600);
    }, { threshold: 0.4 });
    if (senseRef.current) io.observe(senseRef.current);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [tour]);
  const handOver = () => setTour(false);
  const shownMod = peek ?? inside;
  const shownMark = SIDES[side].marks.find((k) => k.mod === shownMod);
  // the side's marks as drawn: a `swap` mark only while it is shown, and then instead of the one it stands in for
  const marks = SIDES[side].marks.filter((k) =>
    k.swap ? k === shownMark : !(shownMark?.swap === k.mod),
  );
  const follow = (to: Mod) => {
    handOver();
    setPeek(null);
    setInside(to);
  };
  useEffect(() => {
    if (build) setBuilt(true);
  }, [build]);
  const openBuild = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    setMenu(false);
    const el = document.getElementById("system");
    if (!el) return;
    const far = Math.abs(el.getBoundingClientRect().top) > 1.5 * innerHeight;
    if (!far) {
      setBuild(true);
      requestAnimationFrame(() => requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth" })));
      return;
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches,
      hdr = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0,
      from = scrollY,
      to = el.getBoundingClientRect().top + scrollY - hdr;
    if (still) {
      scrollTo({ top: to, behavior: "instant" });
      setBuild(true);
      return;
    }
    // One even glide (slow out, fast through the middle, slow in), its length growing gently with the
    // distance; the configurator starts unfolding over the last stretch, so arriving and opening are one
    // movement. Any wheel, touch or key from the reader ends the glide where it is.
    setHold(true);
    const dist = to - from,
      dur = Math.min(1100, 650 + Math.abs(dist) * 0.06),
      ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
      t0 = performance.now();
    let opened = false,
      live = true;
    const open = () => {
      if (!opened) setBuild(true);
      opened = true;
    };
    const stop = () => {
      live = false;
      open();
      removeEventListener("wheel", stop);
      removeEventListener("touchstart", stop);
      removeEventListener("keydown", stop);
      setTimeout(() => setHold(false), 700);
    };
    addEventListener("wheel", stop, { passive: true });
    addEventListener("touchstart", stop, { passive: true });
    addEventListener("keydown", stop);
    const step = (now: number) => {
      if (!live) return;
      const x = Math.min(1, (now - t0) / dur);
      scrollTo({ top: from + dist * ease(x), behavior: "instant" });
      if (x > 0.72) open();
      if (x < 1) requestAnimationFrame(step);
      else stop();
    };
    requestAnimationFrame(step);
  }, []);
  const closeBuild = useCallback(() => {
    const end = filmEnd.current;
    if (end) scrollTo({ top: end.getBoundingClientRect().top + scrollY - innerHeight, behavior: "instant" });
    setBuild(false);
  }, []);
  useEffect(() => {
    if (location.hash === "#system") openBuild();
  }, [openBuild]);
  // Headings and cards rise into place the first time they come into view.
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const nav: [string, string, string][] = [
    ["#system", "Build", "组合"],
    ["#health", "Health", "健康"],
    ["#app", "App", "App"],
    ["#sensing", "Sensing", "传感"],
    ["#agent", "Agent", "智能体"],
    ["#materials", "Materials", "材质"],
  ];
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content", "跳至正文")}
      </a>
      <header
        className={"header" + (menu ? " open" : "") + (hdr.top ? " on-hero" : "") + (hdr.dark && !hdr.top ? " on-dark" : "")}
        style={{ "--hdr-bg": hdr.bg } as React.CSSProperties}
      >
        <a className="brand" href="#" aria-label="ORBIT home">
          <Logo header />
        </a>
        <nav className="nav" aria-label={t("Main navigation", "主导航")}>
          {nav.map(([href, en, cn]) => (
            <a key={href} href={href} onClick={href === "#system" ? openBuild : () => setMenu(false)}>
              {t(en, cn)}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="language" onClick={toggle} aria-label={t("Switch to Chinese", "切换到英文")}>
            {zh ? "EN" : "中文"}
          </button>
          <a className="contact-small" href="#contact">
            {t("Get in touch", "联系团队")}
            <Arrow diagonal />
          </a>
          <button
            className="menu"
            aria-label={t("Toggle navigation", "切换导航")}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>
      <main id="main">
        {/* 1 · The promise: the heading at the left, the hand reaching in on the right */}
        <section className="hero" id="concept">
          <div className="hero-media">
            <img
              className="hero-img"
              src={asset("hero")}
              fetchPriority="high"
              alt={t(
                "A slender backlit hand reaches in from the right, wearing the ORBIT concept band on its wrist",
                "一只纤细的逆光手臂从右侧伸入画面，手腕上戴着 ORBIT 概念手环",
              )}
            />
            {/* phones: softened copies at both edges, each blurrier and narrower than the last, so the
                cropped fingers and forearm fall gradually out of focus */}
            {[1, 2, 3].map((n) => (
              <img key={n} className={`hero-img hero-img-soft s${n}`} src={asset("hero")} alt="" aria-hidden="true" />
            ))}
          </div>
          <div className="hero-copy" data-reveal>
            <h1 className="t-hero">
              {t("Intelligence,", "智能，")}
              <br />
              {t("in a new form.", "以新的形态。")}
            </h1>
            <p className="lede"><Phrases text={t("A wearable you build from modules, around your own day.", "一件由模块组成、按你的日子来搭配的穿戴设备。")} /></p>
            <div className="btns hero-btns-wide">
              <a className="btn solid" href="#days">
                {t("Learn more", "了解更多")}
              </a>
              <a className="more" href="#system" onClick={openBuild}>
                {t("Build yours", "组合你的")}
              </a>
            </div>
          </div>
          {/* the same buttons under the picture, for the stacked (phone) layout; only one pair shows */}
          <div className="btns hero-btns-stack" data-reveal>
            <a className="btn solid" href="#days">
              {t("Learn more", "了解更多")}
            </a>
            <a className="more" href="#system" onClick={openBuild}>
              {t("Build yours", "组合你的")}
            </a>
          </div>
          <span className="hero-note">{t("A concept in progress · Concept visualization", "概念研究进行中 · 概念视觉呈现")}</span>
        </section>

        {/* 2 · Why build your own */}
        <section className="sec split stack" id="days" aria-labelledby="days-title">
          <div className="split-text" data-reveal>
            <p className="eyebrow">{t("Made for your day", "为你的日子而做")}</p>
            <h2 className="t-xl" id="days-title">
              {t("Your day isn’t anyone else’s.", "你的一天，和别人不一样。")}
            </h2>
            <p className="lede">
              <Phrases text={t(
                "One person wants every meeting remembered. Another wants every trail on the map. ORBIT is built from modules, so each band fits the day of the person wearing it.",
                "有人想记住每一场会议，有人想把每条山路留在地图上。ORBIT 由模块组成，所以每一条，都贴合戴它的那个人的日子。",
              )} />
            </p>
          </div>
          <div className="split-visual grid-3 scroller">
            {DAYS.map((d) => (
              <figure
                className="card photo"
                key={d.img}
                data-reveal
                style={{ "--img": `url("${asset(d.img)}")` } as React.CSSProperties}
              >
                <img src={asset(d.img)} loading="lazy" alt="" />
                <figcaption>
                  {/* the day, then in grey the name its build has in the configurator */}
                  <span className="t-card">
                    {d.line[zh ? 1 : 0]}
                    {zh ? "" : " "}
                    <span className="day-name">{nameOf(cfgOf(d.mods))[zh ? 1 : 0]}</span>
                  </span>
                  <span className="chips">
                    {d.mods.map((k) => (
                      <i key={k}>{m(k)}</i>
                    ))}
                  </span>
                  {/* opens the configurator with this card's build, to start from */}
                  <a
                    className="day-build"
                    href="#system"
                    onClick={(e) => {
                      setPreset((p) => ({ cfg: cfgOf(d.mods), n: (p?.n ?? 0) + 1 }));
                      openBuild(e);
                    }}
                  >
                    {t("Start with this", "从这一套开始")}
                    <span className="bridge-ic" aria-hidden="true">
                      <svg viewBox="0 0 12 12">
                        <path d="M6 1.5v9M1.5 6h9" />
                      </svg>
                    </span>
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 3 · How: modules. The film, with the configurator folded in under it. */}
        <Bridge zh={zh} onBuild={openBuild} open={build} hold={hold} saved={built ? summary : null} />
        <div ref={filmEnd} aria-hidden="true" />
        <div className={build ? "build open" : "build"} id="system">
          <div className="build-inner" inert={!build}>
            {/* a card set into the film's ground: it unfolds out of the film, rather than starting a new section */}
            <div className="build-card">
              {/* folds the build back into the film: the "−" to the film button's "+" */}
              <button className="build-close" type="button" onClick={closeBuild} aria-label={t("Fold away", "收起")}>
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M1.5 6h9" />
                </svg>
              </button>
              <Configurator zh={zh} onChange={setSummary} preset={preset} />
            </div>
          </div>
        </div>

        {/* 4 · Health, on every build: what it learns over a night, a day and a month (app/Health.tsx) */}
        <section className="sec white hl-sec" id="health" aria-labelledby="health-title">
          <Health zh={zh}>
            <div className="split-text" data-reveal>
              <p className="eyebrow">{t("Health", "健康")}</p>
              <h2 className="t-xl" id="health-title">
                {t("It learns your normal.", "它会学会你的常态。")}
              </h2>
              <p className="lede">
                <Phrases text={t(
                  "Health comes on every ORBIT. Night by night it learns your sleep, heart rate, blood oxygen and temperature, and shows how today compares with your usual.",
                  "每一条 ORBIT 都带着 Health。它一夜一夜地学你的睡眠、心率、血氧和体温，再告诉你今天和平常比怎么样。",
                )} />
              </p>
            </div>
          </Health>
        </section>

        {/* 5 · The app */}
        <section className="sec app-stage" id="app" aria-labelledby="app-title">
          <div className="split-text" data-reveal>
            <p className="eyebrow">{t("ORBIT app", "ORBIT App")}</p>
            <h2 className="t-xl" id="app-title">
              {t("All in one place.", "都在一个地方。")}
            </h2>
            <p className="lede">
              <Phrases text={t(
                "Health trends, your recordings and the moments you marked, what your agent wants to ask, and the battery of every module.",
                "健康趋势、录音和你记下的时刻、agent 想问你的事，还有每块模块的电量。",
              )} />
            </p>
          </div>
          <div className="app-photo" data-reveal>
            <img
              src={asset("app/health-hand")}
              alt={t(
                "A hand holding a phone open to ORBIT Health: last night's sleep, heart rate, blood oxygen, temperature, steps and your usual range.",
                "一只手拿着手机，打开的是 ORBIT Health：昨晚的睡眠、心率、血氧、体温、步数和你的常态范围。",
              )}
              loading="lazy"
            />
          </div>
        </section>

        {/* 6 · What you wear is what it knows, after the app: what the agent can understand comes from the modules worn. The words on the left, one band on the right, outside or skin side,
            its modules pointed out as in the configurator. Choosing one shows it seen through, with what it senses
            under its name. */}
        <section className="sec split dark sense" id="sensing" aria-labelledby="sensing-title" ref={senseRef}>
          <div className="sense-head" data-reveal>
            <p className="eyebrow">{t("Sensing", "传感")}</p>
            <h2 className="t-xl" id="sensing-title">
              {t("What you wear is what it knows.", "你戴上什么，它就懂什么。")}
            </h2>
          </div>
          <p className="lede sense-lede" data-reveal>
            <Phrases text={t(
              "Each module adds its own sensors, and something new your agent can understand.",
              "每块模块都带着自己的传感器，也让你的 agent 多懂一样东西。",
            )} />
          </p>
          <p className="fine sense-fine">
            {t("Concept components, not final.", "元件为概念布局，并非最终方案。")}
          </p>
          <div className="sense-view" data-reveal>
            <div className="sense-stage">
              <div className={`sense-art${tour ? " sense-pulse" : ""}`}>
                {SIDES.flatMap((v) => v.marks.map((k) => k.mod)).map((mod) => {
                  const on = mod === (shownMark?.mod ?? SIDES[side].open);
                  const alt = t(`The band, ${m(mod)} seen through`, `手环，透视 ${m(mod)}`);
                  return <img key={mod} className={on ? "on" : undefined} src={asset(`sense/x-${mod}`)} alt={on ? alt : ""} />;
                })}
                {/* Core's two lights and the Recorder's light breathe once someone opens that module themselves (not on the tour) */}
                {(["core", "rec"] as const).map((g) => (
                  <img
                    key={`glow-${g}`}
                    className={`sense-glow${!tour && shownMark?.mod === g ? " on" : ""}`}
                    src={asset(`sense/glow-${g}`)}
                    alt=""
                    aria-hidden="true"
                  />
                ))}
                <svg className="sense-leads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {marks.map((k) => (
                    <path key={k.mod} className={k === shownMark ? "on" : undefined} d={`M${k.x},${k.y}V${k.ly}H0`} />
                  ))}
                </svg>
                {marks.map((k) => {
                  const pick = {
                    onClick: () => {
                      handOver();
                      setInside(k.mod);
                    },
                    onMouseEnter: () => {
                      handOver();
                      setPeek(k.mod);
                    },
                    onMouseLeave: () => setPeek(null),
                  };
                  return (
                    <span key={k.mod}>
                      <button
                        type="button"
                        className={`sense-dot${k === shownMark ? " on" : ""}`}
                        style={{ left: `${k.x}%`, top: `${k.y}%` }}
                        aria-pressed={inside === k.mod}
                        aria-label={t(`${m(k.mod)}: see inside`, `${m(k.mod)}：看看里面`)}
                        {...pick}
                      />
                      {/* the label works like its dot for the mouse; the keyboard has the dot and the link */}
                      <div className={`sense-call${k === shownMark ? " on" : ""}`} style={{ top: `${k.ly}%` }} {...pick}>
                        <span className="sense-name">{m(k.mod)}</span>
                        <small>{k.parts[zh ? 1 : 0]}</small>
                        {k.link && (
                          <button
                            type="button"
                            className="sense-more"
                            onClick={(e) => {
                              e.stopPropagation();
                              follow(k.link!.to);
                            }}
                          >
                            {k.link.text[zh ? 1 : 0]}
                          </button>
                        )}
                      </div>
                    </span>
                  );
                })}
              </div>
            </div>
            {/* on phones the labels carry names only; what the shown module senses goes under the switch */}
            <p className="sense-cap" aria-live="polite">
              {shownMark ? (
                <>
                  <b>{m(shownMark.mod)}</b> {shownMark.parts[zh ? 1 : 0]}
                  {shownMark.link && (
                    <button type="button" className="sense-more" onClick={() => follow(shownMark.link!.to)}>
                      {shownMark.link.text[zh ? 1 : 0]}
                    </button>
                  )}
                </>
              ) : (
                "\u00a0"
              )}
            </p>
            <div className="sense-sides" role="group" aria-label={t("Side of the band", "手环的哪一面")}>
              {SIDES.map((v, i) => (
                <button
                  key={v.key}
                  type="button"
                  aria-pressed={i === side}
                  onClick={() => {
                    handOver();
                    setSide(i);
                    setInside(v.open);
                  }}
                >
                  {v.name[zh ? 1 : 0]}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7 · Where it is going, straight after what the modules sense: ORBIT as the body for a personal agent; a direction, not a feature */}
        <section className="sec dark hl-sec ag-sec" id="agent" aria-labelledby="agent-title">
          <Agent zh={zh}>
            <div className="split-text" data-reveal>
              <p className="eyebrow">{t("Agent", "智能体")}</p>
              <h2 className="t-xl" id="agent-title">
                {t("Built for the agent that comes next.", "为将来的 agent 而做。")}
              </h2>
              <p className="fine">{t("A direction we are exploring, not a feature yet.", "探索中的方向，尚非现有功能。")}</p>
            </div>
          </Agent>
        </section>

        {/* 8 · It changes with you */}
        <section className="sec split" id="change" aria-labelledby="change-title">
          <div className="split-text" data-reveal>
            <p className="eyebrow">{t("Over time", "随时间")}</p>
            <h2 className="t-xl" id="change-title">
              {t("When your days change, it can too.", "日子变了，它也能变。")}
            </h2>
            <p className="lede">
              <Phrases text={t(
                "Taking up hiking? Take it to a store and have an Outdoor module added. When a battery ages, only that battery is replaced, not the band.",
                "开始爬山了？送去门店，加一块 Outdoor。电池老了，只换那一块电池，不用换整条。",
              )} />
            </p>
          </div>
          <div className="split-visual grid-2">
            <figure className="card band" data-reveal>
              <img src={asset("config/h1")} loading="lazy" alt={t("ORBIT with Core, Health and one battery", "装着 Core、Health 和一块电池的 ORBIT")} />
              <figcaption>
                <b>{t("Today", "现在")}</b>
                {[m("core"), m("health"), m("bat")].join(" · ")}
              </figcaption>
            </figure>
            <figure className="card band" data-reveal>
              <img src={asset("config/h1o")} loading="lazy" alt={t("The same ORBIT with an Outdoor module added", "加了一块 Outdoor 的同一条 ORBIT")} />
              <figcaption>
                <b>{t("Later", "以后")}</b>+ {m("out")}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* 9 · It looks like yours: many finishes at once, worn and unrolled, seen from different sides (one
            composite of renders from the 3D model). On the same paper ground as the section above, so the two read as
            one chapter. On wide screens the words sit in the picture's empty corner. */}
        <section className="sec fin" id="materials" aria-labelledby="materials-title">
          <div className="fin-copy" data-reveal>
            <p className="eyebrow">{t("Finishes", "外观")}</p>
            <h2 className="t-xl" id="materials-title">
              {t("Make it look like yours.", "连样子，都是你的。")}
            </h2>
            {/* the module finishes, shown rather than told: one module in each, rendered from the 3D model. Straps are
                left out here: more strap materials are coming. */}
            <div className="fin-kit">
              <div className="fin-row">
                <span className="fin-lbl">{t("Modules", "模块")}</span>
                <div className="fin-items">
                  {FIN_MODS.map((o) => (
                    <figure key={o.k} className="fin-mod">
                      <img src={asset(`finish/sw-${o.k}`)} alt="" />
                      <figcaption>{t(o.name[0], o.name[1])}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
            <p className="fine">{t("More finishes are on the way. Concept materials, not final.", "更多外观还在路上。材料为概念，并非最终方案。")}</p>
          </div>
          <picture className="fin-art">
            <source media="(max-width: 960px), (max-aspect-ratio: 5/4)" srcSet={asset("finish/collage-tall")} />
            <img
              src={asset("finish/collage-wide")}
              loading="lazy"
              alt={t(
                "ORBIT bands in different finishes, some worn, some unrolled: ceramic and aluminium modules on woven and silicone straps.",
                "不同外观的 ORBIT，有的合着，有的展开：陶瓷和铝的模块，配编织和硅胶表带。",
              )}
            />
          </picture>
        </section>

        {/* 10 · Questions and contact */}
        <section className="sec split faq" id="faq" aria-labelledby="faq-title">
          <div className="split-text" data-reveal>
            <h2 className="t-xl" id="faq-title">
              {t("Questions you might have.", "你可能想了解的事。")}
            </h2>
          </div>
          <div className="split-visual faq-list">
            {[
              [
                t("Can I buy ORBIT today?", "现在可以买到 ORBIT 吗？"),
                t(
                  "Not yet. ORBIT is in concept and structural research. There is no confirmed release date or price.",
                  "还不能。ORBIT 目前处于概念与结构研究阶段，尚未确定发售时间或价格。",
                ),
              ],
              [
                t("Does it replace my watch?", "它会取代我的手表吗？"),
                t(
                  "It doesn’t have to. ORBIT can be your only band, or sit on the other wrist and look after your health while you keep the watch you love.",
                  "不一定。ORBIT 可以是你唯一的手环，也可以戴在另一只手上专心照看健康，你喜欢的表照戴。",
                ),
              ],
              [
                t("Can I change the modules myself?", "我可以自己换模块吗？"),
                t(
                  "Modules are fitted at the factory. To add or replace one later, you take ORBIT to a store. Changing the strap needs no tools.",
                  "模块出厂时装好。以后想加或换，送去门店完成。换表带不需要工具。",
                ),
              ],
              [
                t("Is this a medical device?", "这是医疗设备吗？"),
                t(
                  "No medical capabilities are claimed. Sensing concepts require engineering validation and are not intended for diagnosis or treatment.",
                  "我们不宣称任何医疗能力。感知功能构想仍需工程验证，不用于诊断或治疗。",
                ),
              ],
              [
                t("How can we collaborate?", "如何参与合作？"),
                t(
                  "We welcome conversations with potential users and partners in hardware, materials, sensing and personal AI. Get in touch with the team below.",
                  "欢迎潜在用户，以及硬件、材料、传感与个人 AI 领域的合作伙伴交流。通过下方邮箱联系团队。",
                ),
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span className="plus" aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="contact connect" id="contact">
          <div className="connect-top">
            <div className="connect-head" data-reveal>
              <span className="eyebrow">{t("Join the orbit", "加入 ORBIT")}</span>
              <h2 className="t-xl">{t("Let’s shape what comes next.", "一起塑造下一种可能。")}</h2>
            </div>
            <div className="connect-actions">
            <form
              className="subscribe"
              onSubmit={(e) => {
                e.preventDefault();
                setSubscribed(true);
              }}
            >
              <label className="visually-hidden" htmlFor="subscribe-email">
                {t("Email address", "邮箱地址")}
              </label>
              <input
                id="subscribe-email"
                type="email"
                required
                autoComplete="email"
                placeholder={t("Email address", "邮箱地址")}
                onChange={() => setSubscribed(false)}
              />
              <button type="submit">{t("Subscribe", "订阅")}</button>
            </form>
            <div className="connect-meta">
              {/* Empty until someone submits: the form is visual only, so it says nothing was sent. */}
              <p className="subscribe-note" aria-live="polite">
                {subscribed && t("Not open yet, so nothing was sent.", "订阅尚未开放，内容没有被发送。")}
              </p>
            </div>
              <a className="connect-mail" href="mailto:yiliu.li@outlook.com" title="yiliu.li@outlook.com">
                {t("Talk to the team", "与团队交流")}
                <Arrow diagonal />
              </a>
            </div>
          </div>
          <OrbitWall />
        </section>
      </main>
      {/* Footer: the brand and the fine print at the left, the site map at the right; one quiet row underneath */}
      <footer className="foot">
        <div className="foot-top">
          <div className="foot-brand">
            <a className="brand" href="#" aria-label="ORBIT home">
              <Logo />
            </a>
            <p className="foot-line">{t("Intelligence, in a new form.", "智能，以新的形态。")}</p>
            <p className="foot-fine">
              {t(
                "ORBIT is a concept in development. Images are renders; modules, features and specifications may change before release. Health features are for general wellness, not medical use.",
                "ORBIT 仍在开发中。图片为渲染图，模块、功能与规格在发布前可能调整。健康功能仅用于日常健康参考，不用于医疗用途。",
              )}
            </p>
          </div>
          <nav className="foot-map" aria-label={t("Site map", "网站地图")}>
            {(
              [
                [
                  t("Build", "组合"),
                  [
                    ["#days", t("Your day", "你的一天")],
                    ["#system", t("Build yours", "组合你的 ORBIT")],
                    ["#change", t("Add a module later", "以后加模块")],
                    ["#materials", t("Materials", "材质")],
                  ],
                ],
                [
                  t("Inside", "里面"),
                  [
                    ["#health", t("Health", "健康")],
                    ["#app", t("App", "App")],
                    ["#sensing", t("Sensing", "传感")],
                    ["#agent", t("Agent", "智能体")],
                  ],
                ],
                [
                  t("ORBIT", "ORBIT"),
                  [
                    ["#faq", t("Questions", "常见问题")],
                    ["#contact", t("Join the orbit", "加入 ORBIT")],
                    ["mailto:yiliu.li@outlook.com", t("Talk to the team", "与团队交流")],
                  ],
                ],
              ] as [string, [string, string][]][]
            ).map(([head, links]) => (
              <div className="foot-col" key={head}>
                <h3>{head}</h3>
                <ul>
                  {links.map(([href, label]) => (
                    <li key={href}>
                      <a href={href} onClick={href === "#system" ? openBuild : undefined}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="foot-bottom">
          <span>
            © {new Date().getFullYear()} ORBIT · {t("By Ambient Interactive Intelligence", "由 Ambient Interactive Intelligence 出品")}
          </span>
          <button className="foot-lang" onClick={toggle}>
            {zh ? "English" : "简体中文"}
          </button>
        </div>
      </footer>
    </>
  );
}
