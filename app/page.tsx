"use client";
import { useEffect, useRef, useState } from "react";
import Bridge from "./Bridge";
import Configurator from "./Configurator";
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
export default function Home() {
  const [zh, setZh] = useState(false),
    [finish, setFinish] = useState(0),
    [menu, setMenu] = useState(false),
    [scrolled, setScrolled] = useState(false),
    [subscribed, setSubscribed] = useState(false);
  const t = (en: string, cn: string) => (zh ? cn : en);
  useEffect(() => {
    const saved = localStorage.getItem("orbit-language");
    if (saved === "zh") setZh(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
  }, [zh]);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const toggle = () =>
    setZh((v) => {
      localStorage.setItem("orbit-language", v ? "en" : "zh");
      return !v;
    });
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content", "跳至正文")}
      </a>
      <header className={scrolled || menu ? "header solid" : "header"}>
        <a className="brand" href="#" aria-label="ORBIT home">
          <Logo header />
        </a>
        <nav
          className={menu ? "nav open" : "nav"}
          aria-label={t("Main navigation", "主导航")}
        >
          <a href="#concept" onClick={() => setMenu(false)}>
            {t("Concept", "概念")}
          </a>
          <a href="#system" onClick={() => setMenu(false)}>
            {t("System", "系统")}
          </a>
          <a href="#materials" onClick={() => setMenu(false)}>
            {t("Materials", "材质")}
          </a>
        </nav>
        <div className="header-actions">
          <button
            className="language"
            onClick={toggle}
            aria-label={t("Switch to Chinese", "切换到英文")}
          >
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
        <section className="hero" id="concept">
          <div className="hero-copy">
            <h1>
              {t("Intelligence,", "智能，")}
              <br />
              {t("in a new form.", "以新的形态。")}
            </h1>
            <p>
              {t("A modular wearable concept.", "一个模块化可穿戴概念。")}
              <br />
              {t(
                "An exploration of personal intelligence.",
                "一次对个人智能的探索。",
              )}
            </p>
            <a className="button" href="#system">
              {t("Explore the concept", "探索概念")}
              <Arrow />
            </a>
            <a
              className="connect-mail hero-mail"
              href="mailto:yiliu.li@outlook.com"
              title="yiliu.li@outlook.com"
            >
              {t("Talk to the team", "与团队交流")}
              <Arrow diagonal />
            </a>
          </div>
          <img
            className="campaign-hero"
            src={asset("hero")}
            fetchPriority="high"
            alt={t(
              "A slender backlit hand reaches in from the right, wearing the ORBIT concept band on its wrist",
              "一只纤细的逆光手臂从右侧伸入画面，手腕上戴着 ORBIT 概念手环",
            )}
          />
          <div className="concept-note hero-note">
            <span />
            {t("A concept in progress", "概念研究进行中")}
          </div>
          <span className="campaign-disclosure">
            {t("Concept visualization", "概念视觉呈现")}
          </span>
        </section>
        <Bridge zh={zh} />
        <Configurator zh={zh} />
        <section
          className="material-campaign"
          aria-labelledby="material-campaign-title"
        >
          <img
            src={asset("soft-materials")}
            loading="lazy"
            width="1672"
            height="941"
            alt={t(
              "Concept macro rendering exploring matte ceramic and woven textile module surfaces",
              "探索哑光陶瓷和织物模块表面的概念微距渲染",
            )}
          />
          <div>
            <h2 id="material-campaign-title">
              {t("Feel the possibility.", "触摸一种可能。")}
            </h2>
            <p>
              {t(
                "Ceramic. Textile. A softer expression.",
                "陶瓷、织物。更温柔的科技表达。",
              )}
            </p>
          </div>
        </section>
        <section
          className="wear-campaign"
          aria-label={t("Design in context", "佩戴概念")}
        >
          <img
            src={asset("wear-sky")}
            loading="lazy"
            width="2400"
            height="1340"
            alt={t(
              "A woman holds a side stretch against a clear blue sky, the ORBIT concept band on the wrist resting on her knee",
              "一位女性在晴朗蓝天下做侧向伸展，搭在膝上的手腕戴着 ORBIT 概念手环",
            )}
          />
          <div>
            <h2>{t("At ease. In your orbit.", "从容，融入你的日常。")}</h2>
            <p>
              {t(
                "A quieter presence. A personal connection.",
                "安静的存在，个人化的连接。",
              )}
            </p>
            <small>
              {t(
                "Wear concept · not prototype photography",
                "佩戴概念 · 非实物摄影",
              )}
            </small>
          </div>
        </section>
        <section className="materials" id="materials">
          <div className="material-stage">
            <img
              key={finish}
              src={asset(finish === 0 ? "graphite-study" : "porcelain-hero")}
              alt={t(
                finish === 0
                  ? "Soft graphite finish study"
                  : "Warm white ceramic and textile concept",
                finish === 0 ? "柔雾石墨外观研究" : "暖白陶瓷与织物概念",
              )}
            />
            <span className="image-caption">
              {t("Concept finish exploration", "概念外观探索")}
            </span>
          </div>
          <div className="material-copy">
            <h2>
              {t("Precision.", "精密。")}
              <br />
              {t("With a softer side.", "也有温柔的一面。")}
            </h2>
            <p>
              {t(
                "A considered balance of sculpted surfaces, soft edges and tactile finishes. Technology that feels like something you want to wear.",
                "雕塑般的曲面、柔和的边缘、富有触感的表面。让科技成为愿意贴身佩戴的物件。",
              )}
            </p>
            <div
              className="finish-options"
              aria-label={t("Finish studies", "外观研究")}
            >
              {["Soft graphite", "Warm white"].map((f, i) => (
                <button
                  key={f}
                  aria-pressed={finish === i}
                  onClick={() => setFinish(i)}
                >
                  <span className={`swatch swatch-${i}`} />
                  {zh ? ["柔雾石墨", "温润暖白"][i] : f}
                </button>
              ))}
            </div>
            <small>
              {t(
                "Visual studies only. Final materials and finishes are not confirmed.",
                "仅为视觉研究。最终材料与表面处理尚未确定。",
              )}
            </small>
          </div>
        </section>
        <section className="vision section">
          <div className="vision-title">
            <h2>
              {t("A small object.", "小小的物件。")}
              <br />
              {t("An open possibility.", "开放的可能。")}
            </h2>
            <p>
              {t(
                "We’re exploring a physical interface for personal AI — one that can listen to context and respond with subtlety.",
                "我们正在探索个人 AI 的物理界面——理解情境，以细微的方式回应。",
              )}
            </p>
          </div>
          <div
            className="connection"
            aria-label={t(
              "The concept connects you, ORBIT and a personal agent",
              "概念连接你、ORBIT 与个人智能体",
            )}
          >
            <span>{t("You", "你")}</span>
            <i />
            <div>
              <Logo />
            </div>
            <i />
            <span>{t("Personal agent", "个人智能体")}</span>
          </div>
          <p className="vision-note">
            {t(
              "A direction for exploration, not a current integration promise.",
              "这是一个探索方向，并非现有集成能力的承诺。",
            )}
          </p>
        </section>
        <section className="faq section">
          <h2>
            {t("A few things", "你可能")}
            <br />
            {t("you might wonder.", "想了解的事。")}
          </h2>
          <div>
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
                  "The concept is designed to work as a standalone bracelet or alongside an existing watch. We want to make space for the things you already enjoy wearing.",
                  "概念上，它可以作为独立手环佩戴，也可以与现有腕表一起使用，保留你已经喜爱的佩戴方式。",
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
          <div className="connect-head">
            <span className="eyebrow">{t("Join the orbit", "加入 ORBIT")}</span>
            <h2>
              {t("Let’s shape", "一起塑造")}
              <br />
              {t("what comes next.", "下一种可能。")}
            </h2>
          </div>
          <OrbitWall />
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
                {subscribed &&
                  t("Not open yet, so nothing was sent.", "订阅尚未开放，内容没有被发送。")}
              </p>
            </div>
            <a
              className="connect-mail"
              href="mailto:yiliu.li@outlook.com"
              title="yiliu.li@outlook.com"
            >
              {t("Talk to the team", "与团队交流")}
              <Arrow diagonal />
            </a>
          </div>
        </section>
      </main>
      <footer>
        <a className="brand" href="#">
          <Logo />
        </a>
        <span>
          {t(
            "By Ambient Interactive Intelligence",
            "由 Ambient Interactive Intelligence 出品",
          )}
        </span>
        <span>© {new Date().getFullYear()} ORBIT</span>
      </footer>
    </>
  );
}
