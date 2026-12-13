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
  const chapters = [
    {
      label: t("Memory", "记忆"),
      title: t("The part you have to tell twice", "那些要讲第二遍的事"),
      body: [
        t("Imagine leaving a meeting with a promise to send someone a drawing. On the way out, you remember exactly which drawing, who asked for it and why. By evening, the only thing left in your notes is “send the file”.", "想象一下，散会前你答应给人发一张图。走出会议室时，你还清楚地记得是哪张图、谁要的、要拿去做什么。到了晚上，翻开笔记，只剩四个字，记得发图。"),
        t("That little gap is what interested us about personal agents. You can ask one to draft the message in seconds. Explaining which of six nearly identical drawings belongs in it can take longer than writing the message yourself.", "最初聊起 Personal Agent 时，吸引我们的就是这段空白。请它写封邮件，几秒就好。可要把六张几乎一样的图摊开，跟它解释该发哪一张，花的时间可能都够自己写完邮件了。"),
        t("One tempting answer was to let it remember the whole meeting. That brought everyone else at the table into the story. Who gets to decide what stays in the room?", "很容易想到一个办法，把整场会都记下来。可这样一来，坐在桌边的其他人也都被卷进了这个故事。哪些话应该留在会议室里，谁来决定？")
      ]
    },
    {
      label: t("The wrist", "手腕"),
      date: "2026.11.04",
      title: t("A place already taken", "手腕上，早就有东西了"),
      image: "wear-study",
      caption: t("An idea for the wrist · concept rendering", "佩戴方式探索 · 概念渲染图"),
      body: [
        t("Our November research notes put two very different objects side by side. One was a recorder you might bring to a meeting. The other was a watch you put on without thinking.", "翻回十一月的调研笔记，有两样东西摆在了一起。一件是开会时可能会带上的录音设备，另一件是早上出门前顺手就戴上的表。"),
        t("A recorder adds a small ritual. Charge it, remember it on the way out, then find the recording when you need it. We wrote down a suspicion. Perhaps a useful device could still end up in a drawer because of those few extra steps.", "一台录音设备，会给人添上一小串事。晚上充电，早上记得带，散会后还要知道去哪儿找那段录音。我们在笔记里记下一个猜想，一件确实有用的东西，会不会就因为多了这几步，最后还是被收进抽屉？"),
        t("The wrist seemed like a shortcut until we read comments from people who loved their watches. That habit we hoped to borrow was already attached to something they wanted to keep. Could the watch stay?", "看起来，借用戴表的习惯就能省去几步。直到读到有人在公开讨论里说，舍不得换掉喜欢的表。我们想借用的那个习惯，恰好和一件人家想留下的东西连在一起。那就让表留下来呢？")
      ]
    },
    {
      label: t("Drawings", "图纸"),
      date: "2026.11.05",
      title: t("What fits between two links?", "两节表带之间，能放下什么？"),
      image: "ceramic-assembly",
      caption: t("Assembly detail · concept rendering", "结构细节 · 概念渲染图"),
      body: [
        t("The next day’s archive contains Blender files. The question had moved from a conversation about memory to the curve on the underside of a wrist. In a model, it takes a moment to pull two pieces apart and make room for a third.", "第二天的存档里，出现了一批 Blender 文件。一个关于记忆的问题，就这样绕到了手腕内侧的那道弧线上。在模型里，把两块零件拉开，给第三块腾个位置，只要动一动鼠标。"),
        t("Now picture resting that wrist on a desk to type. Where does the hard edge land? What happens when you bend your hand back? Every little space we filled in the drawing was somewhere the band might need to flex.", "再想象一下，手腕搁在桌上打字，硬边会硌在哪里？手掌向后弯的时候呢？图上每一处看似可以塞进东西的空隙，都可能正是表带需要弯折的地方。"),
        t("That’s why we keep this close-up. It shows the pieces beautifully. The missing picture is the mark they might leave on skin after eight hours.", "我们留下了这张细节图。零件之间的关系在这里看得很清楚。还缺的那张图，是戴上八小时后，手腕上会留下怎样的印子。")
      ]
    },
    {
      label: t("A day", "一天"),
      date: "2026.12.10",
      title: t("Putting time back into the drawings", "给静止的图纸加上一天"),
      body: [
        t("By December we had another way to think out loud. We laid out scenes from an imagined day on the website. One card shows meetings running into each other. Look at that card for a moment and the original question about the missing drawing comes back.", "到了十二月，网站上多了一组日常场景卡片。其中一张写着，会议一个接一个。把目光停在这张卡片上，开头那张差点忘了发的图，又回来了。"),
        t("Try moving a reminder through that day. Just before you leave the room, it might prompt you to check the file with a colleague. Ten minutes later, you’re presenting in the next meeting. The same words on your wrist are now an interruption.", "试着把同一条提醒沿着这一天挪一挪。刚要离开会议室，它或许能让你回头跟同事确认一下文件。十分钟后，下一场会已经轮到你发言了。手腕上亮起一模一样的几个字，这时候就成了打扰。"),
        t("A scripted day lets us move that moment back and forth. In a real day we don’t get a second try. How would we know when to stay quiet?", "在模拟的一天里，我们可以把那个瞬间来回拖动。真的过这一天的人，没法把它重来一遍。我们怎么知道，哪一刻应该安静？")
      ]
    },
    {
      label: t("Tomorrow", "明天"),
      title: t("The morning after", "再往后想一个早晨"),
      image: "soft-materials",
      caption: t("A study in texture · concept rendering", "触感与材质探索 · 概念渲染图"),
      body: [
        t("There’s a scene we’d like to add to the end of that sequence. It’s the following morning. The watch is on the table, next to the things you emptied from your pockets last night. You’re late. What do you reach for?", "我们还想给这组卡片补上最后一幕。第二天早上，表放在桌上，旁边散着昨晚从口袋里掏出来的东西。出门已经有点晚了。你会顺手拿起什么？"),
        t("The sketches can’t answer that. We still want to see what gets left behind after a week, which reminders people turn off, and whether a note on a phone would have served them just as well.", "这件事，草图给不了答案。我们想知道，过了一星期，什么会被留在桌上？哪些提醒会被关掉？当初那张图，在手机备忘录里多写几个字，会不会也一样管用？"),
        t("If something you once carried every day is sitting in a drawer now, we’d love to hear about the last day you took it with you.", "如果你的抽屉里也躺着一件曾经天天带出门的东西，我们很想听听，最后一次带它出门的那天，发生了什么。")
      ]
    }
  ];
  const [later, setLater] = useState(false);
  return (
    <div className="story">
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={BASE + "/"} contact={BASE + "/#contact"} current={BASE + "/story/"} className="plain" />
      <main className={s.page}>
        <header className={s.hero}>
          <div>
            <small>ORBIT　/　{t("Our story","我们的故事")}</small>
            <h1>{t("What stays with us?","什么会留下来？")}</h1>
            <p>{t("ORBIT began with a conversation about personal agents. We wondered what they ought to remember. A few weeks later, we were wondering why someone keeps wearing the same watch for years.", "ORBIT 的起点，是一次关于个人智能体的闲聊。起初聊的是它该记住什么。几周后，我们琢磨的却是，为什么有人会把同一块表戴上许多年。")}</p>
          </div>
          <svg viewBox="0 0 500 380" aria-hidden="true">
            {Array.from({length:28},(_,i)=><ellipse key={i} cx="250" cy="190" rx={210-i*3} ry={82+i} transform={`rotate(${i*3-34} 250 190)`} fill="none" stroke="currentColor" strokeWidth=".85"/>)}
          </svg>
        </header>
        <nav aria-label={t("Chapters","章节")}>{chapters.map((c,i)=><a key={i} href={"#chapter-"+i}>0{i+1} <span>{c.label}</span></a>)}</nav>
        {chapters.map((c,i)=><section key={i} id={"chapter-"+i}>
          <div>
            <small>0{i+1}　/　{c.label}　{c.date}</small>
            <h2>{c.title}</h2>
            {c.body.map((p,j)=><p key={j}>{p}</p>)}
            {i===4 && <a href={BASE+"/#contact"}>{t("Share your story","讲讲你的故事")} ↗</a>}
          </div>
          {c.image && <figure><img src={BASE+"/images/"+c.image+".webp"} alt="" loading="lazy"/><figcaption>{c.caption}</figcaption></figure>}
          {i===3 && <aside>
            <small>{t("A thought experiment · same reminder","情境设想 · 同一条提醒")}</small>
            <h2>{t("Send the drawing","记得发图")}</h2>
            <button aria-pressed={!later} onClick={()=>setLater(false)}>{t("At the door","走到门口")}</button>
            <button aria-pressed={later} onClick={()=>setLater(true)}>{t("10 minutes later","十分钟后")}</button>
            <p aria-live="polite">{later?t("You have the floor. The screen lights up mid-sentence.","轮到你发言。话说到一半，屏幕亮了。"):t("Your colleague is still here. You can check which version to send.","同事还在，正好可以确认该发哪个版本。")}</p>
          </aside>}
        </section>)}
      </main>
    </div>
  );
}
