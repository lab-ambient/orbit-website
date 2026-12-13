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
  const [step, select] = useState(0);
  const notes = [
    {
      date: "2026.11.04",
      title: t("The watch someone already loves", "那块舍不得换的表"),
      image: "wear-study",
      text: t("In public comments about wearables, we came across a small objection that stuck with us. Some people already had a watch they loved. We’d been thinking about what an agent might need to know. Now we had to ask what someone would have to give up to wear it.", "翻看大家对穿戴设备的公开反馈时，有个很小的顾虑让我们记了下来。有人已经有一块很喜欢的表，舍不得换。我们原本在想，智能体需要知道些什么？读到这里，问题倒了过来。为了戴上它，一个人得先摘掉什么？"),
      caption: t("Wear study · concept rendering", "佩戴设想 · 概念渲染图")
    },
    {
      date: "2026.11.05",
      title: t("Taking the drawing apart", "把图里的东西拆开"),
      image: "ceramic-assembly",
      text: t("The next day’s files are Blender models. In them, we could pull the pieces apart and look at the space between them. Could we leave the watch alone and fit just the pieces we needed alongside it? A drawing gave us a way to ask. It couldn’t tell us how a wrist would feel after eight hours.", "第二天留下的是一批 Blender 模型。我们可以把零件一件件拉开，看看彼此之间还剩多少空间。能不能把原来的表留下，只在旁边戴上需要的部分？在模型里摆得下，戴八个小时舒不舒服，图纸回答不了。"),
      caption: t("Assembly concept · rendering, not a prototype", "结构设想 · 概念渲染图，非实物")
    },
    {
      date: "2026.12.10",
      title: t("A day we made up", "我们虚构了一天"),
      image: "soft-materials",
      text: t("Chris put a day into the website, one card at a time. With a simulated day in front of us, we could finally point to a particular moment and ask each other whether we’d welcome a suggestion just then. Sometimes we’d rather have the quiet. We still need to learn where that line falls for other people.", "Chris 把一天拆成一张张卡片，放进了网站。对着这段模拟的日常，我们终于可以指着某一个具体的时刻，问彼此，这时候你希望它说句话吗？有时候，我们更想安静一会儿。换作别人，那条界线又在哪里？"),
      caption: t("Material study · concept rendering", "材质探索 · 概念渲染图")
    }
  ];
  const note = notes[step];
  return (
    <div className="story">
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={BASE + "/"} contact={BASE + "/#contact"} current={BASE + "/story/"} className="plain" />
      <main className={s.page}>
        <section className={s.hero}>
          <div>
            <small>{t("ORBIT   /   Our story", "ORBIT   /   我们的故事")}</small>
            <h1>{t("It started with a conversation.", "从一次聊天说起。")}</h1>
            <p>{t("We got talking about personal agents. How much of your day would you have to explain to one before it could help? And how much of your day would you want to keep to yourself?", "有一次，我们聊起了 Personal Agent，个人智能体。一天里发生的事，要讲给它听多少，它才能帮上忙？又有多少，你只想留给自己？")}</p>
            <a href="#people">{t("Meet the three of us", "认识我们三个")} ↓</a>
          </div>
          <svg viewBox="0 0 500 440" aria-hidden="true">
            {["Aiden","Frank","Chris"].map((name,i) => (
              <g key={name} transform={`translate(250 220) rotate(${i*120})`} color={["#a6552b","#626f5c","#393633"][i]}>
                <ellipse cy="-48" rx="103" ry="145" fill="none" stroke="currentColor"/>
                <circle cy="-193" r="7" fill="currentColor"/>
                <text transform={`translate(0 -211) rotate(${-i*120})`} textAnchor="middle" dy={i ? 14 : 6} fill="currentColor">{name}</text>
              </g>
            ))}
            <circle cx="250" cy="220" r="13" fill="#a6552b"/>
          </svg>
        </section>
        <section id="people" className={s.people}>
          <small>{t("Three ways into the same question", "我们从三个方向，走向同一个问题")}</small>
          <p>{t("Aiden came to this through computer science and research on what an agent remembers. Frank studied social data science and computer science. Chris trained in architectural design.", "Aiden 学计算机，研究智能体如何记住看过的东西。Frank 从社会数据科学走到计算机科学。Chris 学的是建筑设计。")}</p>
          <p>{t("Somewhere between memory, human habits and physical space, our conversation landed on a few centimetres of wrist.", "聊着聊着，记忆、人的习惯和空间这三个话题，最后挤到了手腕上那几厘米的地方。")}</p>
          <a href="https://arxiv.org/abs/2605.16481">{t("Read Aiden’s paper on visual memory", "读 Aiden 参与的视觉记忆研究")} ↗</a>
        </section>
        <section className={s.archive}>
          <div>
            <small>{t("From our notebooks", "翻开我们的笔记")}　 0{step+1} / 03</small>
            {notes.map((item,i) => <button key={item.date} type="button" aria-pressed={i===step} onClick={()=>select(i)}><time dateTime={item.date.replaceAll(".","-")}>{item.date}</time>{item.title}</button>)}
            <p aria-live="polite">{note.text}</p>
          </div>
          <figure><img src={BASE+"/images/"+note.image+".webp"} alt="" loading="lazy"/><figcaption>{note.caption}</figcaption></figure>
        </section>
        <section className={s.people}>
          <small>{t("An open question", "还没写完")}</small>
          <p>{t("We keep coming back to that first conversation. If you could choose one moment today when you wanted a little help, and one when you wanted to be left alone, which two would you pick?", "我们又回到了最初那次聊天。回想今天，如果要选一个希望有人搭把手的瞬间，再选一个希望不被打扰的瞬间，你会选哪两个？")}</p>
          <a href={BASE+"/#contact"}>{t("Tell us about your day", "和我们聊聊你的一天")} ↗</a>
        </section>
      </main>
    </div>
  );
}
