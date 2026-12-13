"use client";
import s from "./journey.module.css";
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
  const photo = (id: string) => BASE + "/story/essay/" + id + ".webp";
  return (
    <div className={s.shell}>
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={BASE + "/"} contact={BASE + "/#contact"} current={BASE + "/story/"} className="plain" />
      <main className={s.page}>
        <header>
          <small>ORBIT　 /　 {t("Our story", "我们的故事")}</small>
          <h1>{zh ? <>手腕上，<br/>还有多少位置？</> : <>How much room<br/>on a wrist?</>}</h1>
          <p>{t("ORBIT began with a conversation about personal AI and a very physical problem. There’s only so much room on a wrist. So we began designing a band you could build from the pieces you need for the day.", "最早聊起个人智能体时，我们没想到，最后会为手腕上的几厘米费这么多心思。ORBIT 就从这里开始。我们想做一条能自己搭配的腕带，把每天值得带上的东西，留给戴它的人选。")}</p>
          <a href="#beginning">{t("Read our story","往下读")}　↓</a>
        </header>
        <section id="beginning" className={s.notes}>
          <img src={photo("1450101499163-c8848c66ca85")} alt={t("Writing on paper","在纸上写字的手")}/>
          <div>
            <small>{t("The first question","最初的问题")}</small>
            <h2>{t("What happens when the screen goes dark?", "放下手机以后呢？")}</h2>
            <p>{t("We were talking about what it would take for a personal agent to get to know someone. A calendar can tell it you’re going hiking on Saturday. It can’t tell it that you barely slept on Friday, or that you turned back halfway up the trail.", "那次聊天，我们说起一个人得告诉智能体多少事，它才算了解你。日历上写着周六去爬山。可前一晚没睡好，走到半山腰就折返了，这些事，日历里没有。")}</p>
            <p>{t("You could fill in the gaps yourself. But who wants to spend the walk home writing a report on their day? That’s how our conversation moved from software to the things people already wear.", "当然可以回家再讲给它听。可谁愿意每天专门抽出时间，向一个助手汇报自己是怎么过的？话题就这样从软件转到了每天戴在身上的东西。")}</p>
            <p>{t("The wrist interested us because it goes along for the walk and, for some people, stays covered by the same band through the night.", "手腕有个特别的地方。白天走了多远，夜里睡了多久，借助戴在同一个地方的传感器，就有机会把这两段生活联系起来。")}</p>
          </div>
        </section>
        <article>
          <small>{t("ORBIT project notes · November 2026","ORBIT 项目笔记 · 2026 年 11 月")}</small>
          <h2>{t("“There are more and more wearables, and only so much room to wear them.”", "「智能穿戴设备层出不穷，而人的佩戴空间有限。」")}</h2>
          <p>{t("That line is in our early notes. A few lines above it is a list of places we thought ORBIT might go. We considered a necklace, a pin, a band worn on its own, even a way to wear it alongside a mechanical watch.", "这句话写在早期的项目笔记里。往上翻几行，还有一份现在看起来有点意外的清单。我们想过项链、胸针、单独戴的腕带，也想过让 ORBIT 和一块机械表戴在一起。")}</p>
          <p>{t("The mechanical watch stayed with us. In public discussions, people talked about wanting to track their health and still wear a watch they loved. Put a fitness band next to it and you’ve asked them to wear two things. Replace it and you’ve taken away the one they chose.", "让我们反复想起的，是那块机械表。翻看公开讨论时，有人想了解自己的健康状况，也舍不得换下喜欢的表。在旁边加一条手环，手腕上就挤了两样东西。换掉它，又偏偏拿走了人家最想留下的那件。")}</p>
          <p>{t("We started looking at the stretch of strap beside the dial. If we could divide that space into small, interchangeable parts, how much could we leave up to the wearer?", "目光沿着表盘往旁边移，落在了表带上。如果把这几厘米分成可以替换的小段，哪些选择就能交还给戴它的人？")}</p>
        </article>
        <section className={s.days}>
          <small>{t("Three days from our design sketches · December 2026","设计里的三种日常 · 2026 年 12 月")}</small>
          <h2>{t("Friday’s meeting ends. Saturday’s trail begins.", "周五的会开完了，周六要进山。")}</h2>
          <p>{t("In December we laid three scenes side by side for the ORBIT website. Try reading them as three moments in one person’s week. Notice what stays and what changes.", "十二月做网站时，我们把三个场景排在了一起。把它们想成同一个人的一周，就能看出，为什么我们想把 ORBIT 做成可以换模块的腕带。")}</p>
          <dl>
            <div><dt>{t("Friday · At work","周五 · 开会")}</dt><dd>{t("The meetings run together. With everyone’s agreement, you want a record of the decisions. Today you make room for audio.", "几场会连在一起，散会后还得整理决定。征得大家同意，今天给录音留个位置。")}</dd></div>
            <div><dt>{t("Saturday · Outside","周六 · 进山")}</dt><dd>{t("Leave the recorder at home. The part of the day you want to keep is the route you took through the hills.", "录音模块留在家里，换上户外模块。这一天想留下的，是沿着山脊绕回来的那条路。")}</dd></div>
            <div><dt>{t("Sunday · Waking up","周日 · 醒来")}</dt><dd>{t("You’re curious about the night after that long walk. The route can wait. You’d like a closer look at your sleep.", "走了那么远，昨晚睡得怎么样？这回，比起路线，你更想仔细看看一夜的睡眠变化。")}</dd></div>
          </dl>
          <p>{t("In all three sketches, the core, basic health sensing and battery stay put. Only one part changes. That small difference is the reason ORBIT comes in pieces.", "三份草图里，核心、基础健康和电池模块都留在原位，变的只有一节。我们想把这一节留给你的生活。")}</p>
        </section>
        <article>
          <h2>{t("Back to the conversation that started ORBIT", "再回到最初那次聊天")}</h2>
          <p>{t("Imagine asking on Sunday why the usual climb felt harder. If you chose to share your sleep and route history, a future agent could look at both with you. It would still need to ask how you felt and why you turned back.", "假如周日你问，为什么这次走熟悉的山路格外吃力？如果你愿意分享睡眠和路线记录，未来的智能体或许可以陪你把两者放在一起看。至于当时的感受，为什么决定折返，仍然得听你自己讲。")}</p>
          <p>{t("That agent is still an idea we’re exploring. A more immediate question is waiting for us on Saturday morning. Before heading out, would you actually take the time to change that one piece? That’s what we need to learn from people wearing ORBIT.", "这样的智能体还在探索中。眼前有个更具体的问题，得靠真实佩戴来回答。周六早上赶着出门，你到底愿不愿意花时间，换上那一节？")}</p>
          <a href={BASE+"/build/"}>{t("Choose what you’d wear","看看你会怎么搭配")}　↗</a>
          <small>{t("Illustrative photograph via ","场景摄影来自 ")}<a href="https://unsplash.com/license">Unsplash</a></small>
        </article>
      </main>
    </div>
  );
}
