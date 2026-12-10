"use client";
import { useEffect, useRef, useState } from "react";

/*
  Health, in three scenes: a night, a day, and your normal over a month. Each scene is a photo whose blurred
  continuation fills the rest of the stage, with a frosted panel of (illustrative) readings that draw themselves
  in when the scene comes up. With the stage, a line about the scene and three tabs; the scenes advance on their
  own while the section is in view, and stop once the reader picks one (or asks for less motion). The section's
  words come in as children, so on wide screens they, the tabs and the line can share a column beside the stage.
*/
const asset = (name: string) => `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/${name}.webp`;
const DUR = 7000;

// Sleep stages through the night, [lane, minutes]: 0 awake, 1 REM, 2 light, 3 deep. Asleep 444 min (7h 24m).
const NIGHT: [number, number][] = [
  [2, 20], [3, 45], [2, 30], [1, 15], [2, 25], [3, 40], [2, 35], [1, 25], [0, 4],
  [2, 52], [3, 32], [2, 35], [1, 30], [2, 40], [1, 20], [0, 10],
];
// Heart rate through a day with a run in the evening, [hour, bpm].
const DAY: [number, number][] = [
  [6, 62], [7, 70], [8, 78], [9, 72], [10, 68], [11, 70], [12, 84], [13, 74], [14, 70], [15, 72], [16, 76],
  [17, 96], [17.5, 142], [18, 148], [18.5, 120], [19, 88], [20, 76], [21, 70], [22, 64],
];
// Resting heart rate over 30 nights; night 23 sits above the usual range (52–58).
const MONTH = [55, 54, 56, 55, 53, 54, 56, 57, 55, 54, 53, 55, 56, 54, 55, 57, 56, 55, 54, 53, 55, 56, 63, 57, 55, 54, 55, 56, 54, 55];
const ODD = 22;

// A number that counts up to its value when `run` turns on.
function Count({ to, run, fmt }: { to: number; run: boolean; fmt: (n: number) => string }) {
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!run || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const x = Math.min(1, (t - t0) / 1100);
      setN(Math.round(to * (1 - Math.pow(1 - x, 3))));
      if (x < 1) raf = requestAnimationFrame(step);
    };
    setN(0);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return <>{fmt(n)}</>;
}

const ICON = {
  night: <path d="M13.5 10.6A5.6 5.6 0 0 1 6.4 3.5a5.6 5.6 0 1 0 7.1 7.1Z" />,
  day: <path d="M1.5 9h3l2-4.5 3 9 2-4.5h3" />,
  normal: (
    <>
      <path d="M1.5 6.2h13M1.5 10.8h13" opacity=".45" />
      <path d="M1.5 9c2-1 3.5-.2 5 0s3-1.6 4.5-1.2 2.5 1 3.5.6" />
    </>
  ),
};

export default function Health({ zh, children }: { zh: boolean; children?: React.ReactNode }) {
  const t = (en: string, cn: string) => (zh ? cn : en);
  const box = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false); // has come into view (the readings draw in from then on)
  const [seen, setSeen] = useState(false); // in view now
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setSeen(e.isIntersecting);
      if (e.isIntersecting) setLive(true);
    }, { threshold: 0.35 });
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

  const scenes = [
    {
      id: "night",
      img: "ring/night-sleep",
      tab: t("Night", "夜间"),
      line: t(
        "Overnight it follows your pulse, blood oxygen and skin temperature, then shows how long and how deeply you slept.",
        "夜里它留意你的脉搏、血氧和皮肤温度，早上告诉你睡了多久、睡得多深。",
      ),
    },
    {
      id: "day",
      img: "ring/track-run",
      tab: t("Day", "白天"),
      line: t(
        "Through the day it keeps track of your heart rate and how much you move, without you having to ask.",
        "白天，它自动记录你的心率和活动量，无需你操作。",
      ),
    },
    {
      id: "normal",
      img: "ring/yoga-stretch",
      tab: t("Your normal", "你的常态"),
      line: t(
        "After a few weeks it knows your usual range. When a night falls outside it, you see it: measured against you, not an average.",
        "戴上几周，它就了解你的正常范围。哪一晚超出了，你会看到——比较的对象是你自己，而不是平均值。",
      ),
    },
  ] as const;

  // Night: rounded bars across the night, in % of its length.
  const total = NIGHT.reduce((a, [, m]) => a + m, 0);
  let acc = 0;
  const bars = NIGHT.map(([lane, m]) => {
    const x = (acc / total) * 100;
    acc += m;
    return { lane, x, w: Math.max(0.8, (m / total) * 100 - 0.5) };
  });
  // Day: the heart-rate line.
  const dx = (h: number) => ((h - 6) / 16) * 300,
    dy = (b: number) => 90 - ((b - 50) / 110) * 84;
  const dayPath = DAY.map(([h, b], k) => `${k ? "L" : "M"}${dx(h).toFixed(1)},${dy(b).toFixed(1)}`).join("");
  // Month: points, the usual band.
  const mx = (k: number) => 6 + (k / 29) * 288,
    my = (b: number) => 86 - ((b - 48) / 18) * 76;
  const monthPath = MONTH.map((b, k) => `${k ? "L" : "M"}${mx(k).toFixed(1)},${my(b).toFixed(1)}`).join("");
  const on = (k: number) => live && i === k;

  return (
    <div
      ref={box}
      className={"hl" + (live ? " live" : "") + (run ? " run" : "") + (auto && !still ? " auto" : "")}
    >
      {children}
      <div {...onStage} className="hl-stage" data-reveal>
        {scenes.map((s, k) => (
          <div
            key={s.id}
            className={`hl-scene ${s.id}${i === k ? " on" : ""}`}
            style={{ "--img": `url("${asset(s.img)}")` } as React.CSSProperties}
            aria-hidden={i !== k}
          >
            <img className="hl-photo" src={asset(s.img)} alt="" loading="lazy" />
            <div className="hl-panel">
              {s.id === "night" && (
                <>
                  <p className="hl-k">{t("Last night", "昨晚")}</p>
                  <p className="hl-big">
                    <Count
                      to={444}
                      run={on(0)}
                      fmt={(n) => (zh ? `${Math.floor(n / 60)} 小时 ${n % 60} 分` : `${Math.floor(n / 60)}h ${n % 60}m`)}
                    />
                    <span>{t("Asleep", "睡眠")}</span>
                  </p>
                  {/* the night in four lanes, awake at the top, deep sleep at the bottom */}
                  <div className="hl-hyp" aria-hidden="true">
                    {[t("Awake", "清醒"), "REM", t("Light", "浅睡"), t("Deep", "深睡")].map((name, l) => (
                      <div key={l} className={`l${l}`}>
                        <span>{name}</span>
                        <p>
                          {bars.map((b, k) =>
                            b.lane === l ? (
                              <i
                                key={k}
                                style={{ left: `${b.x}%`, width: `${b.w}%`, "--k": k } as React.CSSProperties}
                              />
                            ) : null,
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                  <dl className="hl-rows">
                    <div>
                      <dt>{t("Blood oxygen", "血氧")}</dt>
                      <dd>97%</dd>
                    </div>
                    <div>
                      <dt>{t("Skin temperature", "皮肤温度")}</dt>
                      <dd>{t("+0.2°C vs usual", "比平常 +0.2°C")}</dd>
                    </div>
                  </dl>
                </>
              )}
              {s.id === "day" && (
                <>
                  <p className="hl-k">{t("Today", "今天")}</p>
                  <p className="hl-big">
                    <Count to={58} run={on(1)} fmt={(n) => `${n}`} />
                    <small> bpm</small>
                    <span>{t("Resting heart rate", "静息心率")}</span>
                  </p>
                  <svg className="hl-chart line" viewBox="0 0 300 96" aria-hidden="true">
                    {[0, 1, 2].map((l) => (
                      <line key={l} x1="0" x2="300" y1={6 + l * 42} y2={6 + l * 42} />
                    ))}
                    <path d={dayPath} pathLength={1} />
                  </svg>
                  <p className="hl-axis">
                    <span>06</span>
                    <span>12</span>
                    <span>18</span>
                    <span>22</span>
                  </p>
                  <dl className="hl-rows">
                    <div>
                      <dt>{t("Steps", "步数")}</dt>
                      <dd>
                        <Count to={8420} run={on(1)} fmt={(n) => n.toLocaleString("en-US")} />
                      </dd>
                    </div>
                    <div>
                      <dt>{t("Heart rate today", "今天的心率")}</dt>
                      <dd>52–148 bpm</dd>
                    </div>
                  </dl>
                </>
              )}
              {s.id === "normal" && (
                <>
                  <p className="hl-k">{t("Last 30 nights", "最近 30 晚")}</p>
                  <p className="hl-big">
                    52–58<small> bpm</small>
                    <span>{t("Your usual resting heart rate", "你平常的静息心率")}</span>
                  </p>
                  <svg className="hl-chart month" viewBox="0 0 300 96" aria-hidden="true">
                    <rect className="band" x="0" width="300" y={my(58)} height={my(52) - my(58)} rx="4" />
                    <path d={monthPath} pathLength={1} />
                    {MONTH.map((b, k) => (
                      <circle
                        key={k}
                        className={k === ODD ? "odd" : undefined}
                        cx={mx(k)}
                        cy={my(b)}
                        r={k === ODD ? 3.6 : 2.2}
                        style={{ "--k": k } as React.CSSProperties}
                      />
                    ))}
                  </svg>
                  <p className="hl-note">
                    <b>{t("Higher than usual", "比平常高")}</b>
                    {t(" · night 23, 5 bpm above your range", " · 第 23 晚，高出你的正常范围 5 bpm")}
                  </p>
                </>
              )}
              <p className="hl-ill">{t("Illustrative", "示意")}</p>
            </div>
          </div>
        ))}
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
          {scenes.map((s, k) => (
            <p key={k === i ? `on-${s.id}` : s.id} className={"hl-line" + (k === i ? " on" : "")} aria-hidden={k !== i}>
              {s.line}
            </p>
          ))}
        </div>
        <div className="hl-tabs" role="tablist" aria-label={t("Health, through a day and a month", "Health：一天与一个月")}>
          {scenes.map((s, k) => (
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
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {ICON[s.id]}
              </svg>
              {s.tab}
              {/* how long until the next scene, while they advance on their own */}
              <i key={i} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
