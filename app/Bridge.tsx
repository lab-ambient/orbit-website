"use client";
import { useEffect, useRef } from "react";
import { Cells, type BuildSummary } from "./Configurator";

/*
  Between the hero and "Made of possibilities": a short film of ORBIT coming together, pre-rendered from the
  ORBIT 3D model (frames in public/images/bridge and bridge-p, see DIR; frame i at film time i/180). Scrolling plays it,
  scrolling back rewinds it. It is a section of its own: it ends on the closed band, holds a moment and scrolls
  away, and the configurator below never depends on it (someone who has built their band can scroll back and
  watch again without losing it).
    0–0.45      the modules drop into a row one by one (Core first, from the first frame; the film starts before the
                section pins, see PRE); the joints and end pieces close up
    0.45–0.65   the strap rises and the group drops into its slot
    0.65–1      the strap wraps, the tail threads the ring and folds back; from 0.8 the camera eases round (45° about
                the vertical, 15° higher) to face the module row, and from 0.9 a faint floor reflection fades in under
                the band (baked into the frames and the turn videos)
  Once the film has played to its end, the closed band turns slowly in place on its own (a pre-rendered turntable
  video, see CROP), until the page scrolls back into the film; then it turns back to the film's angle, and the film
  carries on from there.
  The film fills the screen under the header (globals.css, .bridge-stick). The product keeps one size through all
  three steps; one line per step is the heading, each held for its whole step: at the left on the vertical middle
  on wide screens (the product centred in the space to its right, see SIDE), centred at the top otherwise. At the end a
  button unfolds the configurator under the film (onBuild; see page.tsx).
*/
const N = 181;
// Share of the scroll that plays the film; the rest holds the end, where the band turns.
const PLAY = 0.9;
// The turn at the end is a looping video with alpha (<set>/turn.mov, HEVC, for Safari; <set>/turn.webm, VP9, for the
// rest): one full turn in 12 s at 30 fps, its first frame the film's last frame, cut to CROP (the part of the film frame
// the band ever reaches, as [left, top, right, bottom] shares of it). When the page scrolls back into the film, the band
// turns back to the film's angle the short way, in video too: on through the rest of the turn if it is past halfway,
// otherwise back the way it came, with <set>/back.(mov|webm) (the same turn, frames in reverse order). Quickly at first
// (up to BACK_MAX × speed), slowing into the last few degrees; the film waits for it.
const BACK_MAX = 5;
const CROP: Record<"d" | "p", [number, number, number, number]> = {
  d: [0.27833, 0.14133, 0.75583, 0.948],
  p: [0.08, 0.18429, 0.97905, 0.91714],
};
type Step = { a: number; b: number; line: [string, string] };
const STEPS: Step[] = [
  { a: 0, b: 0.45, line: ["A few small modules, each doing one thing.", "几个小模块，各管一件事。"] },
  { a: 0.45, b: 0.65, line: ["One soft strap to hold them.", "一条软表带，把它们托住。"] },
  { a: 0.65, b: 1, line: ["Around your wrist, and you're done.", "绕上手腕，就戴好了。"] },
];
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
// Two frame sets from the same film: landscape (2400×1500, for screens wider than about 3:4) and portrait
// (1050×1400, phones). Each folder has edges.json: per frame, how strongly the product runs into the
// [left, right, top, bottom] edge (worked out from the frames' alpha), so the page fades it out there.
type SetKey = "d" | "p";
const DIR: Record<SetKey, string> = { d: "bridge", p: "bridge-p" };
const frameSrc = (k: SetKey, i: number) => `${base}/images/${DIR[k]}/f${String(i).padStart(3, "0")}.webp`;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
// Wide screens: the captions sit at the left, on the vertical middle, and the product moves right to clear them
// (keep in step with globals.css).
const SIDE = "(min-width: 961px) and (min-aspect-ratio: 5/4)";
// The film starts a little before the section pins: once its top is PRE of the screen height from the top, so Core
// is already falling as the film arrives.
const PRE = 0.45;

// saved: the build, once made and folded away; the film's button then shows it as a small band (its modules,
//   name and battery life), and opens it again.
// hold: while true the film shows its end whatever the scroll (the page gliding past it to the configurator, so the
//   film does not race through its steps on the way).
export default function Bridge({
  zh,
  onBuild,
  open,
  hold = false,
  saved = null,
}: {
  zh: boolean;
  onBuild: () => void;
  open: boolean;
  hold?: boolean;
  saved?: BuildSummary | null;
}) {
  const box = useRef<HTMLElement>(null);
  const held = useRef(hold);
  held.current = hold;
  const canvas = useRef<HTMLCanvasElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const caps = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const back = useRef<HTMLVideoElement>(null);
  const L = zh ? 1 : 0;
  const chip = !open && saved ? saved : null;

  useEffect(() => {
    const sec = box.current,
      cv = canvas.current,
      go = cta.current,
      cp = caps.current,
      vd = video.current,
      vb = back.current,
      ctx = cv?.getContext("2d");
    if (!sec || !cv || !go || !cp || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");

    // Frames load once the film is near, every 16th first, then every 4th, then the rest, so a fast scroll
    // always has a frame close by; the turntable loads after the film, the same way. Only the set the screen shape
    // needs is loaded; turning a tablet loads the other.
    type Frames = { imgs: (HTMLImageElement | undefined)[]; ready: Uint8Array };
    const frames = (n: number): Frames => ({ imgs: new Array(n), ready: new Uint8Array(n) });
    const sets: Record<SetKey, Frames & { edges: number[][] | null; started: boolean; full: boolean }> = {
      d: { ...frames(N), edges: null, started: false, full: false },
      p: { ...frames(N), edges: null, started: false, full: false },
    };
    let near = false;
    const setFor = (): SetKey => (cv.clientWidth < cv.clientHeight * 0.75 ? "p" : "d");
    // Load frames 0…n-1 of F, coarse to fine (keeping `first` early), six at a time; then call done.
    const fill = (F: Frames, n: number, src: (i: number) => string, first: number, done?: () => void) => {
      const order: number[] = [];
      const seen = new Uint8Array(n);
      for (const step of [16, 4, 1])
        for (let i = 0; i < n; i += step)
          if (!seen[i]) {
            seen[i] = 1;
            order.push(i);
          }
      order.splice(order.indexOf(first), 1);
      order.splice(1, 0, first);
      let k = 0,
        left = n;
      const settle = () => {
        if (--left === 0) done?.();
        next();
      };
      const next = () => {
        if (k >= order.length) return;
        const i = order[k++],
          im = new Image();
        im.decoding = "async";
        im.onload = () => {
          F.ready[i] = 1;
          dirty = true;
          settle();
        };
        im.onerror = settle;
        im.src = src(i);
        F.imgs[i] = im;
      };
      for (let j = 0; j < 6; j++) next();
    };
    const load = (key: SetKey) => {
      const S = sets[key];
      if (S.started) return;
      S.started = true;
      fetch(`${base}/images/${DIR[key]}/edges.json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((e) => {
          S.edges = e;
          dirty = true;
        })
        .catch(() => {});
      fill(S, N, (i) => frameSrc(key, i), N - 1, () => {
        S.full = true;
        if (key === setFor()) loadVideo(key);
      });
    };
    // The turn videos: loaded once the film's frames are in, for the set on screen; the reversed one after the
    // forward one can play through. Safari plays HEVC with alpha from a QuickTime file; other browsers say they can't
    // play that type and get the VP9 WebM, also with alpha.
    let vkey: SetKey | null = null,
      vstate: "off" | "starting" | "on" | "back" = "off";
    const ext = () => (vd && vd.canPlayType('video/quicktime; codecs="hvc1"') !== "" ? "mov" : "webm");
    const loadVideo = (key: SetKey) => {
      if (!vd || !vb || vkey === key) return;
      vkey = key;
      vd.muted = vb.muted = true;
      vd.src = `${base}/images/${DIR[key]}/turn.${ext()}`;
      vd.preload = "auto";
      vd.load();
      vb.removeAttribute("src");
      vd.addEventListener(
        "canplaythrough",
        () => {
          if (vkey !== key) return;
          vb.src = `${base}/images/${DIR[key]}/back.${ext()}`;
          vb.preload = "auto";
          vb.load();
        },
        { once: true },
      );
    };
    const nearest = (ready: Uint8Array, i: number) => {
      for (let d = 0; d < ready.length; d++) {
        if (i - d >= 0 && ready[i - d]) return i - d;
        if (i + d < ready.length && ready[i + d]) return i + d;
      }
      return -1;
    };

    let cur = -1,
      drawn = -1,
      dirty = true,
      visible = false,
      frame = 0,
      last = 0,
      // the video shows the band (the canvas stays clear under it)
      covered = false,
      vbox = "";
    const size = () => {
      const r = devicePixelRatio || 1;
      cv.width = Math.round(cv.clientWidth * r);
      cv.height = Math.round(cv.clientHeight * r);
      capR = cp.getBoundingClientRect().right - cv.getBoundingClientRect().left;
      if (near) load(setFor());
      // a turned tablet: the other set's video, once that set's film is in
      if (vkey && vkey !== setFor()) {
        stopVideo();
        if (sets[setFor()].full) loadVideo(setFor());
      }
      dirty = true;
    };
    // capR: where the captions end, from the left edge of the canvas, in CSS px (wide screens).
    const side = matchMedia(SIDE);
    let capR = 0;
    const progress = () => {
      if (held.current) return 1;
      const r = sec.getBoundingClientRect(),
        pre = PRE * innerHeight,
        span = r.height - innerHeight + pre;
      return span > 0 ? clamp((pre - r.top) / span) : 0;
    };
    const draw = (t: number) => {
      const key = setFor(),
        S = sets[key];
      const i = nearest(S.ready, Math.round(t * (N - 1))),
        im = i >= 0 ? S.imgs[i] : undefined;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!im) return;
      // Landscape: the frame takes at most 84% of the height and 96% of the width, a little below the middle.
      // Portrait: the full width, at most 62% of the height. The frames leave room around the product, so the
      // title (top left) and the button (bottom left) sit on empty frame.
      const W = cv.width,
        H = cv.height,
        fw = im.naturalWidth,
        fh = im.naturalHeight,
        port = key === "p",
        s = Math.min((W * (port ? 1 : 0.96)) / fw, (H * (port ? 0.62 : 0.84)) / fh),
        w = fw * s,
        h = fh * s,
        dpr = W / Math.max(1, cv.clientWidth),
        // Wide screens: the captions take the left, so the product is centred in the space to their right (the
        //   page's picture column), and never closer to them than a gap past its leftmost reach (about a quarter
        //   of the frame in, in any frame), nor so far right that its rightmost reach leaves the screen. One
        //   shift for the whole film, so the product never drifts.
        shift =
          !port && side.matches
            ? Math.min(
                Math.max(
                  ((capR + cv.clientWidth) / 2) * dpr / W - 0.5,
                  ((capR + 0.05 * cv.clientWidth) * dpr - (W / 2 - w / 2 + 0.25 * w)) / W,
                  0,
                ),
                (W - 0.03 * W - (W / 2 + 0.25 * w)) / W,
              )
            : 0,
        x = W * (0.5 + shift) - w / 2,
        y = H * (port ? 0.51 : 0.53) - h / 2;
      // The videos sit exactly over the part of the frame they were cut from (in CSS px; they share the canvas's box).
      if (vd && vb) {
        const C = CROP[key],
          b = [x + C[0] * w, y + C[1] * h, (C[2] - C[0]) * w, (C[3] - C[1]) * h].map((v) => (v / dpr).toFixed(2) + "px");
        if (b.join() !== vbox) {
          vbox = b.join();
          for (const v of [vd, vb]) Object.assign(v.style, { left: b[0], top: b[1], width: b[2], height: b[3] });
        }
      }
      if (covered) return;
      ctx.drawImage(im, x, y, w, h);
      // Where the product runs out of the frame (the flat strap, while it rises and starts to wrap), fade it out
      // toward that edge so it never looks cut. edges.json says which edges and how strongly, per frame; the
      // closed band never touches an edge, so it stays whole.
      const edge = (on: number, x0: number, y0: number, x1: number, y1: number) => {
        if (on <= 0) return;
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(0.5, `rgba(0,0,0,${0.3 * on})`);
        g.addColorStop(1, `rgba(0,0,0,${on})`);
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || w, Math.abs(y1 - y0) || h);
        ctx.globalCompositeOperation = "source-over";
      };
      const e = S.edges?.[i];
      if (e) {
        edge(e[0], x + w * 0.3, y, x - 1, y);
        edge(e[1], x + w * 0.7, y, x + w + 1, y);
        edge(e[2], x, y + h * 0.18, x, y - 1);
        edge(e[3], x, y + h * 0.82, x, y + h + 1);
      }
    };
    // Captions: each holds through its step and crossfades over FADE at the boundaries. Once the film has ended
    // and the band has had a moment to itself (END_CTA ms), a link to the configurator below appears under the last
    // caption.
    const FADE = 0.02,
      END_CTA = 700;
    const ps = Array.from(cp.querySelectorAll(".bridge-cap")) as HTMLElement[];
    let shown = "",
      endAt = 0;
    const ui = (t: number, now: number) => {
      if (t >= 1) endAt ||= now;
      else endAt = 0;
      const on = endAt > 0 && now - endAt > END_CTA;
      if (on !== go.classList.contains("on")) {
        go.classList.toggle("on", on);
        go.tabIndex = on ? 0 : -1;
        go.setAttribute("aria-hidden", on ? "false" : "true");
      }
      const key = t.toFixed(4);
      if (key === shown) return;
      shown = key;
      STEPS.forEach((st, k) => {
        const op = clamp(Math.min(st.a === 0 ? 1 : (t - st.a) / FADE, st.b === 1 ? 1 : (st.b - t) / FADE));
        ps[k].style.opacity = String(op);
        ps[k].style.transform = reduce.matches ? "" : `translateY(${(1 - op) * 10}px)`;
        ps[k].setAttribute("aria-hidden", op < 0.5 ? "true" : "false");
      });
    };
    const update = () => {
      const now = performance.now(),
        dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const target = Math.min(1, progress() / PLAY),
        wantEnd = target >= 1 && !reduce.matches;
      // Ease toward the scroll position; jump when motion is reduced, at either end, or on the first frame. While the
      // band turns back, the film holds at its end.
      if (vstate !== "back") {
        if (cur < 0 || reduce.matches || target >= 1 || target <= 0) cur = target;
        else cur += (target - cur) * 0.25;
        if (Math.abs(target - cur) < 0.0005) cur = target;
      }
      // At the end of the film the band starts turning (the video), gathering speed over a second or so; scrolled back
      // into the film, it turns back first (see BACK_MAX). No turning when motion is reduced.
      if (vstate === "on" && !wantEnd) beginBack();
      else if (vstate === "starting" && !wantEnd) stopVideo();
      else if (vstate === "back") {
        if (backDir === "fwd" && wantEnd && vd) {
          // back at the end while still turning on: keep turning, easing back to the normal speed
          vstate = "on";
          vd.loop = true;
          rate = vd.playbackRate;
        }
        else stepBack();
      } else if (vstate === "off" && cur >= 1 && wantEnd && vkey === setFor() && !refused) startVideo();
      if (vstate === "on" && vd && rate !== 1) {
        rate = rate < 1 ? Math.min(1, rate + dt * 0.6) : Math.max(1, rate - dt * 4);
        if (rate === 1 || Math.abs(vd.playbackRate - rate) > 0.08) vd.playbackRate = rate;
      }
      if (dirty || cur !== drawn) {
        draw(cur);
        drawn = cur;
        dirty = false;
      }
      ui(cur, now);
    };
    // Start the video on its first frame (the film's last), slowly; show it, over a clear canvas, once that frame is
    // on screen. A browser that refuses to play it (power saving) keeps the still band.
    let rate = 1,
      refused = false,
      backDir: "fwd" | "rev" = "fwd",
      backLive = false,
      prevT = 0;
    const startVideo = () => {
      if (!vd) return;
      vstate = "starting";
      rate = 0.3;
      vd.loop = true;
      vd.currentTime = 0;
      vd.playbackRate = rate;
      const show = () => {
        if (vstate !== "starting") return;
        vstate = "on";
        covered = true;
        vd.style.opacity = "1";
        dirty = true;
      };
      vd.play()
        .then(() => (vd.requestVideoFrameCallback ? vd.requestVideoFrameCallback(show) : show()))
        .catch(() => {
          if (vstate === "starting") vstate = "off";
          refused = true;
        });
    };
    // Stop the turn and hand back to the film (at its last frame, the angle the turn starts and ends on).
    const stopVideo = () => {
      vstate = "off";
      covered = false;
      for (const v of [vd, vb]) {
        if (!v) continue;
        v.pause();
        v.style.opacity = "0";
      }
      dirty = true;
    };
    // Turn back the short way: past halfway, play on to the end of the turn; before it, switch to the reversed video
    // at the same angle (once that frame is on screen) and play it to its end.
    const beginBack = () => {
      if (!vd || !vb) return stopVideo();
      const D = vd.duration || 12,
        t = vd.currentTime % D;
      if (t < 0.1 || t > D - 0.1) return stopVideo();
      vstate = "back";
      if (t > D / 2 || vb.readyState < 2) {
        backDir = "fwd";
        backLive = true;
        prevT = t;
        // stop at the end of the turn by itself, whatever the frame rate
        vd.loop = false;
        return;
      }
      backDir = "rev";
      backLive = false;
      vd.pause();
      const swap = () => {
        if (vstate !== "back" || backDir !== "rev") return;
        vb.style.opacity = "1";
        vd.style.opacity = "0";
        vb.playbackRate = BACK_MAX;
        vb.play().catch(stopVideo);
        backLive = true;
      };
      // swap once the seeked frame is on screen, or after 100 ms (not every browser reports a paused video's frame)
      vb.addEventListener(
        "seeked",
        () => {
          let done = false;
          const once = () => {
            if (done) return;
            done = true;
            swap();
          };
          vb.requestVideoFrameCallback?.(once);
          setTimeout(once, 100);
        },
        { once: true },
      );
      vb.currentTime = (vb.duration || D) - t;
    };
    const stepBack = () => {
      if (!backLive) return;
      const v = backDir === "rev" ? vb : vd;
      if (!v) return stopVideo();
      const D = v.duration || 12,
        t = v.currentTime;
      // the forward video loops: a jump back in time means it has come round to the start
      const wrapped = backDir === "fwd" && t + 0.5 < prevT;
      prevT = t;
      const left = wrapped ? 0 : D - t;
      if (left <= 1 / 30 || v.ended) return stopVideo();
      const want = Math.min(BACK_MAX, Math.max(0.8, left * 4));
      if (Math.abs(v.playbackRate - want) > 0.1) v.playbackRate = want;
    };
    const tick = () => {
      update();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const seenObs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
      if (!visible) {
        stopVideo();
        update();
      }
    });
    const nearObs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near = true;
        load(setFor());
      },
      { rootMargin: "150% 0px" },
    );
    seenObs.observe(sec);
    nearObs.observe(sec);
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    side.addEventListener("change", size);
    size();
    update();
    return () => {
      seenObs.disconnect();
      nearObs.disconnect();
      ro.disconnect();
      side.removeEventListener("change", size);
      cancelAnimationFrame(frame);
      vd?.pause();
      vb?.pause();
    };
  }, []);

  return (
    <section className="bridge" id="film" ref={box} aria-label={zh ? "ORBIT 如何组成" : "How ORBIT comes together"}>
      <div className="bridge-stick">
        <canvas ref={canvas} aria-hidden="true" />
        <video ref={video} className="bridge-turn" muted playsInline loop preload="none" aria-hidden="true" />
        <video ref={back} className="bridge-turn" muted playsInline preload="none" aria-hidden="true" />
        <div className="bridge-caps" ref={caps}>
          {STEPS.map((st, k) => (
            <p className="bridge-cap t-xl" key={k}>
              {st.line[L]}
            </p>
          ))}
        </div>
        <a
          className="bridge-cta"
          data-saved={chip ? "" : undefined}
          aria-label={
            chip
              ? zh
                ? `你的组合：${chip.name}，${chip.days} 天。展开调整`
                : `Your build: ${chip.name}, ${chip.days} days. Open to adjust`
              : undefined
          }
          href="#system"
          ref={cta}
          tabIndex={-1}
          aria-hidden="true"
          aria-expanded={open}
          onClick={(e) => {
            e.preventDefault();
            onBuild();
          }}
        >
          {chip ? (
            <>
              <span className="bridge-band" aria-hidden="true">
                {chip.blocks.map((type, i) => (
                  <i key={i} className={type} style={{ "--i": i } as React.CSSProperties} />
                ))}
              </span>
              <span className="bridge-saved">
                <b>{chip.name}</b>
                <span className="bridge-life">
                  <Cells />
                  {zh ? `${chip.days} 天` : `${chip.days} days`}
                </span>
              </span>
            </>
          ) : (
            <span>{open ? (zh ? "看看你的组合" : "See your build") : zh ? "组合你的 ORBIT" : "Build yours"}</span>
          )}
          {/* the "+" here and the configurator's "−" are one pair: unfold, fold away */}
          <span className="bridge-ic">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d={open ? "M6 1.5v8.5M2 6.5l4 4 4-4" : "M6 1.5v9M1.5 6h9"} />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
}
