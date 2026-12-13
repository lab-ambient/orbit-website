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
      label: t("The drawer", "抽屉"),
      title: t("How things end up in a drawer", "一件东西是怎么进了抽屉的"),
      body: [
        t("In our first research notes, a meeting recorder appears twice. Once as a promising way to catch the details that slip away in conversation. Then again, under things people might give up using.", "翻开早期的调研笔记，同一台会议录音设备在里面扮演了两个角色。前面写它能帮人留住谈话里容易忘掉的细节。往下翻，它又成了一件我们担心会被闲置的东西。"),
        t("A meeting lasts an hour. The work of owning the recorder starts the night before, when you plug it in. It follows you out of the house in the morning and back to your desk afterwards, when you have to find the one sentence you needed.", "会只开一个小时。可要用上这台设备，头天晚上就得把充电线插上。第二天早上，得记得把它装进包里。开完会，回到电脑前，还得从一个小时的录音里找出那句有用的话。"),
        t("We wrote down a question for the research. When someone goes back to using their phone, which of those little chores tipped the balance? We didn’t know. We could already see that our own idea came with much the same list.", "有人用了一阵子，又换回手机。究竟是哪一步让人嫌麻烦了？我们把它写成了一个待验证的问题。答案还没找到，倒先发现，给 ORBIT 列一张清单，列出来的事也差不多。")
      ]
    },
    {
      label: t("The wrist", "手腕"),
      date: "2026.11.04",
      title: t("A place already taken", "手腕上，早就有东西了"),
      image: "wear-study",
      caption: t("An idea for the wrist · concept rendering", "佩戴方式探索 · 概念渲染图"),
      body: [
        t("A watch offered a lovely loophole. Plenty of people already reach for one every morning. There was a place for electronics, right there on the wrist.", "手表看起来是条近路。很多人早上自然而然就会把它戴上。手腕上，现成就有个放电子设备的位置。"),
        t("Except the place was taken. In public discussions about wearables, we kept coming across a perfectly good reason to pass on a new watch. People liked the one they had.", "只是那个位置已经有人坐了。翻看关于穿戴设备的公开讨论，我们读到一个很难反驳的理由。有人不想换新表，就因为喜欢手上那块。"),
        t("That turned the drawing around. Leave the face and the hands exactly where they are. Follow the strap around the wrist. How much room is there on the other side?", "于是，试着把画面翻个面。表盘和指针都留在原处，目光顺着表带，绕到手腕另一侧。这里还剩多少地方？")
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
      label: t("The cut", "取舍"),
      date: "2026.12.10",
      title: t("The easiest thing to draw is one more piece", "最容易画的，是再加一节"),
      body: [
        t("There’s a rather stern line in our November notes about an earlier modular watch. We’d been looking at what happened to projects that tried to build a watch, a family of accessories and a whole software platform at once. Our advice to ourselves was to start small.", "十一月的调研笔记里，有一段写的是一款早年的模块化手表。我们在看，同时做一块表、一系列配件和一套软件系统，会把一个团队带到哪里。写给自己的那句提醒，口气很重。"),
        t("By December, our website sketches showed just how hard that advice was to follow. A day of meetings made a case for a recorder. A weekend on the trail made a case for GPS. Put every good idea on the same wrist and we’d have built the very thing we worried about.", "到了十二月，把网站上的日常场景排在一起，就知道这句提醒有多难照做。会议排满的一天，录音有用。周末去山里，定位也有用。每个想法单独看都说得通。全戴到同一只手上，最初担心的麻烦就回来了。"),
        t("Even a piece you leave at home needs a place to live. A little collection of clever parts could fill that drawer all over again.", "哪怕今天用不到的那一节可以拆下来，它也得有个去处。绕了一圈，那个抽屉里，可能又多了一小堆精巧的零件。")
      ]
    },
    {
      label: t("Tomorrow", "明天"),
      title: t("Tomorrow morning, in a hurry", "明早，赶着出门的时候"),
      image: "soft-materials",
      caption: t("A study in texture · concept rendering", "触感与材质探索 · 概念渲染图"),
      body: [
        t("Picture the following morning. The watch is on the table, next to the things you emptied from your pockets last night. You’re late. What do you reach for?", "想象一下，第二天早上，表放在桌上，旁边散着昨晚从口袋里掏出来的东西。出门已经有点晚了。你会顺手拿起什么？"),
        t("This is the test we still owe ORBIT. After a week, which pieces would still be on your wrist? Would you take the time to swap one out? Or would you leave the whole thing behind and take your phone?", "这是 ORBIT 还欠的一次验证。过了一星期，手上还戴着哪几节？赶时间的时候，你会停下来换掉其中一节吗？还是干脆把它搁在桌上，拿起手机就走？"),
        t("If something you once carried every day is sitting in a drawer now, we’d love to hear about the last day you took it with you.", "如果你的抽屉里也躺着一件曾经天天带出门的东西，我们很想听听，最后一次带它出门的那天，发生了什么。")
      ]
    }
  ];
  const [later, setLater] = useState(false);
  return (
    <div className={s.shell}>
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={BASE + "/"} contact={BASE + "/#contact"} current={BASE + "/story/"} className="plain" />
      <main className={s.page}>
        <header className={s.hero}>
          <div>
            <small>ORBIT　/　{t("Our story","我们的故事")}</small>
            <h1>{t("The watch stays.", "那块表，留下。")}</h1>
            <a href="#chapter-0">{t("Read the story","开始阅读")}　↓</a>
          </div>
          <img src={BASE+"/images/ring/desk-notes.webp"} alt="" fetchPriority="high"/>
          <small>{t("Concept rendering","概念渲染图")}</small>
        </header>
        <nav aria-label={t("Chapters","章节")}>{chapters.map((c,i)=><a key={i} href={"#chapter-"+i}>0{i+1} <span>{c.label}</span></a>)}</nav>
        {chapters.map((c,i)=><section key={i} id={"chapter-"+i}>
          <div>
            <small>0{i+1}　/　{c.label}　{c.date}</small>
            <h2>{c.title}</h2>
          </div>
          <div className={s.copy}>
            {i===0 && <p>{t("We started ORBIT talking about what a personal agent could remember for us. Then we ran into a small irony. We were designing one more thing we’d have to remember to take with us.", "最早聊起 ORBIT，我们想让个人智能体帮忙记住一些事。可聊到要做一件硬件，事情就有点好笑了。每天出门，我们又得多记着带一样东西。")}</p>}
            {c.body.map((p,j)=><p key={j}>{p}</p>)}
            {i===4 && <a href={BASE+"/#contact"}>{t("Share your story","讲讲你的故事")} ↗</a>}
          </div>
          {c.image && <figure><img src={BASE+"/images/"+c.image+".webp"} alt="" loading="lazy"/><figcaption>{c.caption}</figcaption></figure>}
          {i===3 && <aside>
            <span aria-hidden="true">“</span>
            <small>{t("From our notes · November 2026", "调研笔记摘录 · 2026 年 11 月")}</small>
            <h2 aria-live="polite">{later?t("Changing a part has to be quick enough that people will actually do it.","更换必须足够快，否则用户不会真的换。"):t("Keep the first release very narrow. Don’t count on partners to supply the missing pieces.","首代范围必须极窄，不能依赖伙伴填充模块。")}</h2>
            <button aria-pressed={!later} onClick={()=>setLater(false)}>01　Blocks</button>
            <button aria-pressed={later} onClick={()=>setLater(true)}>02　LG G5</button>
            <p>{t("Our own design notes, translated from Chinese.", "摘自我们对两款模块化设备的复盘。")}</p>
          </aside>}
        </section>)}
      </main>
    </div>
  );
}
