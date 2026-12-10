"use client";
import { useEffect, useRef, useState } from "react";

/*
  Where ORBIT is going: the body for a personal agent, in one loop of three steps. The band (drawn upright, in
  the site's block language) senses through its modules; the agent puts that together with your day and
  decides something is worth asking; it asks through Core's light, and one press is a yes. Each step is a
  state of one stage (data-step), so the parts move between states rather than swapping pictures. The steps
  advance on their own while the section is in view, and stop once the reader picks one (or asks for less
  motion). The section's words come in as children, laid out with the stage the way Health is.
  A direction, not a feature: the section says so, and the scene is illustrative.
*/
const DUR = 7000;

export default function Agent({ zh, children }: { zh: boolean; children?: React.ReactNode }) {
  const t = (en: string, cn: string) => (zh ? cn : en);
  const box = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const [seen, setSeen] = useState(false);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setSeen(e.isIntersecting);
        if (e.isIntersecting) setLive(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Pausing keeps the time already run: the next step comes after what is left, and the bar under the tab holds
  // where it is. Each new step starts a full count (the reset runs between the old count's cleanup and the new one).
  const run = auto && seen && !hover && !still;
  const left = useRef(DUR);
  useEffect(() => {
    left.current = DUR;
  }, [i]);
  useEffect(() => {
    if (!run) return;
    const t0 = performance.now();
    const id = setTimeout(() => setI((k) => (k + 1) % 3), left.current);
    return () => {
      clearTimeout(id);
      left.current = Math.max(0, left.current - (performance.now() - t0));
    };
  }, [run, i]);
  // Only a mouse resting on the picture pauses it, and only after a moment, so passing over it doesn't count.
  const rest = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onStage = {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(rest.current);
      rest.current = setTimeout(() => setHover(true), 600);
    },
    onPointerLeave: () => {
      clearTimeout(rest.current);
      setHover(false);
    },
  };
  useEffect(() => () => clearTimeout(rest.current), []);

  // The band from wrist to hand: Core (two places, its two lights), then one module per sense, then power.
  // Names only: what each one senses is the section above (Sensing).
  const mods = [
    { k: "core", n: 2, name: "Core" },
    { k: "health", n: 1, name: "Health" },
    { k: "rec", n: 1, name: "Recorder" },
    { k: "out", n: 1, name: "Outdoor" },
    { k: "bat", n: 1, name: t("Battery", "电池") },
  ];
  const steps = [
    {
      id: "sense",
      tab: t("It senses", "感知"),
      line: t("Every module you add is one more sense.", "多一块模块，就多一种感知。"),
    },
    {
      id: "think",
      tab: t("It thinks", "判断"),
      line: t("It stays quiet until something is worth asking.", "没有值得问的事，它就不出声。"),
    },
    {
      id: "ask",
      tab: t("It asks", "询问"),
      line: t("Core lights up. One press is a yes.", "Core 亮起，按一下就是同意。"),
    },
  ] as const;

  return (
    <div
      ref={box}
      className={"hl ag" + (live ? " live" : "") + (run ? " run" : "") + (auto && !still ? " auto" : "")}
    >
      {children}
      <div {...onStage} className="hl-stage ag-stage" data-step={steps[i].id} data-reveal>
        <div className="ag-in">
          <div className="ag-band" aria-hidden="true">
            {mods.map((m, k) => (
              <div key={m.k} className={`ag-mod ${m.k}`} style={{ "--k": k, "--n": m.n } as React.CSSProperties}>
                <b>{m.k === "core" ? <><i /><i /></> : m.k === "rec" ? <i /> : null}</b>
                <span>
                  <strong>{m.name}</strong>
                </span>
              </div>
            ))}
          </div>
          <div className="ag-flow" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          {/* keyed by step, so its parts play in again each time */}
          <div className="ag-card" key={i}>
            <p className="ag-who">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="5.6" />
              </svg>
              {t("Your agent", "你的智能体")}
            </p>
            {i === 0 ? (
              <div className="ag-wait">
                <span className="ag-dots">
                  <i />
                  <i />
                  <i />
                </span>
                {t("Listening", "聆听中")}
              </div>
            ) : (
              <p className="ag-say">
                {t("Short night, and your heart rate is up. Move today's run to tomorrow?", "昨晚睡得少，心率偏高。今天的跑步挪到明天？")}
              </p>
            )}
            {i === 2 && (
              <div className="ag-ask">
                <span className="ag-chip">
                  <span className="ag-core" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                  {t("Press Core to say yes", "按一下 Core 同意")}
                </span>
                <span className="ag-done">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                  {t("Moved to tomorrow", "已挪到明天")}
                </span>
              </div>
            )}
            <p className="hl-ill">{t("Illustrative", "示意")}</p>
          </div>
        </div>
        {/* along the picture's foot, the same count as the tab's bar: one segment per step, the ones gone by full */}
        <div className="hl-prog" aria-hidden="true">
          {[0, 1, 2].map((k) => (
            <i key={k === i ? `on-${i}` : k} className={k < i ? "done" : k === i ? "on" : undefined} />
          ))}
        </div>
      </div>

      <div className="hl-foot" data-reveal>
        {/* all three lines share one cell, so the tabs keep their place whichever line is longest */}
        <div className="hl-lines" aria-live="polite">
          {steps.map((s, k) => (
            <p key={k === i ? `on-${s.id}` : s.id} className={"hl-line" + (k === i ? " on" : "")} aria-hidden={k !== i}>
              {s.line}
            </p>
          ))}
        </div>
        <div className="hl-tabs" role="tablist" aria-label={t("ORBIT and your agent, in three steps", "ORBIT 与你的智能体：三个步骤")}>
          {steps.map((s, k) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === k}
              className={i === k ? "on" : undefined}
              onClick={() => {
                setI(k);
                setAuto(false);
              }}
            >
              <span className="ag-n">{k + 1}</span>
              {s.tab}
              <i key={i} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
