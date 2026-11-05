"use client";
import { useEffect, useState } from "react";
const asset = (name: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/${name}.webp`;
const modules = [
  {
    name: ["Core", "核心"],
    title: ["A center that brings it together.", "让一切协同的核心。"],
    body: [
      "The proposed computing and connection layer coordinates the modules around your wrist. A foundation for exploring a more personal interface to intelligence.",
      "设想中的计算与连接层，让腕间模块协同工作，为更个人化的智能交互提供基础。",
    ],
  },
  {
    name: ["Sensing", "感知"],
    title: ["Start with your own rhythm.", "从你的身体节奏开始。"],
    body: [
      "A heart-rate sensing module explores how body signals could inform a more contextual experience. Sensor performance remains to be validated.",
      "心率感知模块探索身体信号如何帮助理解情境。传感器性能仍有待验证。",
    ],
  },
  {
    name: ["Motion", "运动"],
    title: ["Understand the moments in between.", "感知日常中的每个瞬间。"],
    body: [
      "A motion module is designed to explore activity and movement context, bringing a physical dimension to personal intelligence.",
      "运动模块旨在探索活动与动作情境，为个人智能提供来自真实世界的线索。",
    ],
  },
  {
    name: ["Power", "电源"],
    title: ["Energy, built into the system.", "让能量成为系统的一部分。"],
    body: [
      "A dedicated power module is part of the proposed architecture. Battery capacity, runtime and charging behavior are still under development.",
      "独立电源模块是架构设想的一部分。电池容量、续航与充电方式仍在研究中。",
    ],
  },
  {
    name: ["Haptics", "触觉"],
    title: ["A quieter way to connect.", "一种更安静的连接方式。"],
    body: [
      "Haptic feedback explores small physical cues as an alternative to another screen demanding your attention.",
      "通过细微的触觉提示探索人与智能的连接，减少对屏幕注意力的依赖。",
    ],
  },
];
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
function Logo() {
  return (
    <img
      className="official-logo"
      src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/brand/orbit-logo.svg`}
      alt="ORBIT"
      width="136"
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
export default function Home() {
  const [zh, setZh] = useState(false),
    [active, setActive] = useState(0),
    [finish, setFinish] = useState(0),
    [menu, setMenu] = useState(false),
    [joint, setJoint] = useState(0);
  const t = (en: string, cn: string) => (zh ? cn : en);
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
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content", "跳至正文")}
      </a>
      <header className="header">
        <a className="brand" href="#" aria-label="ORBIT home">
          <Logo />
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
            <div className="concept-note">
              <span />
              {t("A concept in progress", "概念研究进行中")}
            </div>
          </div>
          <div className="hero-stage">
            <div className="stage-disc" />
            <img
              fetchPriority="high"
              className="hero-product"
              src={asset("orbit-titanium")}
              alt={t(
                "Silver ORBIT concept bracelet with individually linked modules",
                "由独立模块连接而成的银色 ORBIT 概念手环",
              )}
            />
            <a href="#structure" className="annotation annotation-top">
              <span className="dot" />
              <span>{t("Explore the connection", "探索连接结构")}</span>
            </a>
            <div className="annotation annotation-bottom">
              <span className="line" />
              <span>{t("Designed around you", "围绕你而设计")}</span>
            </div>
            <span className="stage-caption">
              ORBIT / {t("FORM STUDY", "形态研究")}
            </span>
          </div>
          <div className="hero-foot">
            <span>
              {t("Less screen. More presence.", "少一点屏幕，多一点当下。")}
            </span>
            <a href="#system">
              {t("Discover what’s inside", "探索内在构想")}
              <Arrow />
            </a>
          </div>
        </section>
        <section className="intro section">
          <h2>
            {t("Technology that finds", "让科技找到")}
            <br />
            {t("its place in your life.", "融入生活的方式。")}
          </h2>
          <div>
            <p>
              {t(
                "Intelligence is becoming personal. Its physical form should be, too.",
                "智能正在变得个人化。它的物理形态，也应该如此。",
              )}
            </p>
            <p className="muted">
              {t(
                "ORBIT explores a wearable made of connected modules. Wear it on its own or alongside the watch you already love. A quiet presence, with room to evolve.",
                "ORBIT 探索由相互连接的模块组成的可穿戴设备。独立佩戴，或与喜爱的腕表相伴。安静地存在，也为未来保留可能。",
              )}
            </p>
          </div>
        </section>
        <section
          className="joint-study"
          id="structure"
          aria-labelledby="joint-heading"
        >
          <div className="joint-copy">
            <h2 id="joint-heading">
              {t("Small connections.", "微小的连接。")}
              <br />
              {t("A different whole.", "不同的整体。")}
            </h2>
            <p>
              {t(
                "A wearable begins with the way it moves. Explore the concealed joint study — an investigation into how separate modules could move together.",
                "可穿戴的设计，从运动方式开始。探索隐藏式关节研究，看看独立模块如何构成共同运动的整体。",
              )}
            </p>
            <a className="text-link" href="#system">
              {t("Explore the modules", "继续探索模块")}
              <Arrow />
            </a>
          </div>
          <div className="joint-workbench">
            <div className="joint-frames">
              {Array.from({ length: 21 }, (_, i) => (
                <img
                  key={i}
                  src={asset(`joint/${String(i).padStart(2, "0")}`)}
                  alt={
                    i === joint
                      ? t(
                          "Interactive concealed-joint movement study",
                          "可交互的隐藏式关节运动研究",
                        )
                      : ""
                  }
                  aria-hidden={i !== joint}
                  style={{ opacity: i === joint ? 1 : 0 }}
                  loading="lazy"
                  width="800"
                  height="600"
                />
              ))}
            </div>
            <div className="joint-controls">
              <label htmlFor="joint-range">
                {t("Move the connection", "滑动，观察连接")}
                <span aria-hidden="true">
                  {String(joint + 1).padStart(2, "0")} / 21
                </span>
              </label>
              <input
                id="joint-range"
                type="range"
                min="0"
                max="20"
                step="1"
                value={joint}
                aria-valuetext={t(
                  `Frame ${joint + 1} of 21`,
                  `第 ${joint + 1} 帧，共 21 帧`,
                )}
                onChange={(e) => setJoint(Number(e.target.value))}
              />
              <div className="range-ends">
                <span>{t("Start", "起始形态")}</span>
                <span>{t("Flex", "运动形态")}</span>
              </div>
            </div>
            <p className="study-caption">
              {t(
                "Interactive structural rendering. Movement is illustrative, not a tested mechanical specification.",
                "交互式结构渲染。运动仅作示意，并非经过测试的机械规格。",
              )}
            </p>
          </div>
        </section>
        <section className="system section" id="system">
          <div className="section-heading">
            <h2>
              {t("One system.", "一个系统。")}
              <br />
              {t("Your combination.", "你的组合。")}
            </h2>
            <p>
              {t(
                "Five proposed modules. One connected idea. Explore the architecture.",
                "五种模块构想，一个相连的理念。探索它的系统架构。",
              )}
            </p>
          </div>
          <div className="system-layout">
            <div className="exploded">
              <img
                src={asset("orbit-exploded")}
                alt={t(
                  "Exploded structural study of the ORBIT modular bracelet",
                  "ORBIT 模块化手环的结构拆解研究",
                )}
              />
              <span className="image-caption">
                {t(
                  "Structural visualization · concept study",
                  "结构可视化 · 概念研究",
                )}
              </span>
            </div>
            <div className="module-panel">
              <div
                className="module-tabs"
                role="tablist"
                aria-label={t("Explore modules", "探索模块")}
              >
                {modules.map((m, i) => (
                  <button
                    key={m.name[0]}
                    role="tab"
                    id={`tab-${i}`}
                    aria-selected={active === i}
                    aria-controls="module-detail"
                    tabIndex={active === i ? 0 : -1}
                    onKeyDown={(e) => {
                      let n = i;
                      if (e.key === "ArrowRight") n = (i + 1) % 5;
                      else if (e.key === "ArrowLeft") n = (i + 4) % 5;
                      else if (e.key === "Home") n = 0;
                      else if (e.key === "End") n = 4;
                      else return;
                      e.preventDefault();
                      setActive(n);
                      document.getElementById(`tab-${n}`)?.focus();
                    }}
                    onClick={() => setActive(i)}
                  >
                    {m.name[zh ? 1 : 0]}
                  </button>
                ))}
              </div>
              <div
                id="module-detail"
                role="tabpanel"
                aria-labelledby={`tab-${active}`}
                tabIndex={0}
              >
                <h3>{modules[active].title[zh ? 1 : 0]}</h3>
                <p>{modules[active].body[zh ? 1 : 0]}</p>
              </div>
              <div className="panel-note">
                {t(
                  "Architecture under development. Functions are proposed, not validated product specifications.",
                  "架构研发中。以上为功能设想，并非经过验证的产品规格。",
                )}
              </div>
            </div>
          </div>
        </section>
        <section className="materials" id="materials">
          <div className="material-stage">
            <span className="material-watermark" aria-hidden="true">
              {finish === 0 ? "S" : "W"}
            </span>
            <img
              key={finish}
              src={asset(finish === 0 ? "orbit-titanium" : "orbit-ceramic")}
              alt={t(
                finish === 0
                  ? "Satin silver finish study"
                  : "Warm white finish study",
                finish === 0 ? "缎面银色外观研究" : "暖白色外观研究",
              )}
            />
            <span className="image-caption">
              {t("Material & finish exploration", "材质与表面处理探索")}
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
              {["Satin silver", "Warm white"].map((f, i) => (
                <button
                  key={f}
                  aria-pressed={finish === i}
                  onClick={() => setFinish(i)}
                >
                  <span className={`swatch swatch-${i}`} />
                  {zh ? ["缎面银色", "温润暖白"][i] : f}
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
        <section className="contact section" id="contact">
          <div>
            <h2>
              {t("Let’s shape", "一起塑造")}
              <br />
              {t("what comes next.", "下一种可能。")}
            </h2>
            <p>
              {t(
                "A new form of intelligence starts with a conversation.",
                "新形态的智能，从一次对话开始。",
              )}
            </p>
          </div>
          <a className="contact-link" href="mailto:yiliu.li@outlook.com">
            {t("Talk to the team", "与团队交流")}
            <Arrow diagonal />
            <span>yiliu.li@outlook.com</span>
          </a>
        </section>
      </main>
      <footer>
        <a className="brand" href="#">
          <Logo />
        </a>
        <span>
          {t(
            "An exploration by Ambient Interactive Intelligence.",
            "Ambient Interactive Intelligence 的一次探索。",
          )}
        </span>
        <span>© {new Date().getFullYear()} ORBIT</span>
      </footer>
    </>
  );
}
