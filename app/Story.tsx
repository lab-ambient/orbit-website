"use client";
/*
  Our Story: the page for who is making ORBIT and why. Not written yet, so for now it says so and leads on to
  building one or getting in touch. It has the site's header and language, as every page does.
*/
import { useEffect, useState } from "react";
import SiteHeader, { siteNav } from "./SiteHeader";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const NAV = siteNav(`${BASE}/build/`, `${BASE}/`);

export default function Story() {
  const [zh, setZh] = useState(false);
  const [menu, setMenu] = useState(false);
  const t = (en: string, cn: string) => (zh ? cn : en);
  useEffect(() => {
    if (localStorage.getItem("orbit-language") === "zh") setZh(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
  }, [zh]);
  const toggleLang = () =>
    setZh((v) => {
      localStorage.setItem("orbit-language", v ? "en" : "zh");
      return !v;
    });
  return (
    <div className="story">
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={`${BASE}/`} contact={`${BASE}/#contact`}
        current={`${BASE}/story/`} className="plain" />
      <main className="story-main">
        <span className="eyebrow">{t("Our story", "我们的故事")}</span>
        <h1 className="t-xl">{t("Still being written.", "还在撰写中。")}</h1>
        <p>
          {t(
            "Who we are, why ORBIT is made of modules, and how it came to be: it is on its way here.",
            "我们是谁，ORBIT 为什么由模块组成，它是怎么来的——这些很快会写在这里。",
          )}
        </p>
        <div className="story-links">
          <a className="more" href={`${BASE}/build/`}>{t("Build your ORBIT", "选配你的 ORBIT")}</a>
          <a className="more" href={`${BASE}/#contact`}>{t("Get in touch", "联系团队")}</a>
        </div>
      </main>
    </div>
  );
}
