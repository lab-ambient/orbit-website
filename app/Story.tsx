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
  const src = (name: string) => BASE + "/images/" + name + ".webp";
  return (
    <div className={s.shell}>
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={BASE + "/"} contact={BASE + "/#contact"} current={BASE + "/story/"} className="plain" />
      <main className={s.page}>
        <header className={s.cover}>
          <img src={src("hero")} fetchPriority="high" alt="" />
          <div>
            <small>ORBIT　/　{t("Our story", "我们的故事")}</small>
            <h1>{t("What we carry", "随身之物")}</h1>
          </div>
          <a href="#beginning" aria-label={t("Start reading","开始阅读")}>↓</a>
        </header>

        <article id="beginning" className={s.opening}>
          <h2>{t("It began with a conversation about memory.", "一开始，我们聊的是记忆。")}</h2>
          <p>{t("We were talking about personal agents. How much would one have to know about you before a conversation on Tuesday could pick up where you left off on Friday?", "那次聊起个人智能体，我们说到一件很平常的事。上周五聊到一半的话，到了这个星期二，还能不能接着往下说？")}</p>
          <p>{t("Think of someone who remembers you have a long journey coming up. When they ask how the packing is going, you can tell them about the book you’re still trying to squeeze in. You get to skip the part about where you’re going, when you leave and why.", "比如，一个知道你要出远门的朋友，问你行李收好了没。你可以直接跟他说，还有一本书，怎么都塞不进去。至于要去哪儿，哪天走，为什么去，都不用从头讲起。")}</p>
          <p>{t("That was the part we wanted to understand. All the things you get to leave unsaid because someone was there the first time.", "我们感兴趣的，正是这一大段可以省去的话。因为上一次，他也在。")}</p>
        </article>

        <section className={s.spread}>
          <img src={src("ring/desk-notes")} alt={t("A person writing by a window","窗边写字的人")} />
          <div>
            <h2>{t("Between conversations", "两次交谈之间")}</h2>
            <p>{t("A lot can change between Friday and Tuesday. The trip gets moved. You sleep badly. A long walk clears your head. By the time you open a chat again, the question you had on Friday might feel beside the point.", "从周五到周二，能发生很多事。行程改了，夜里没睡好，出去走了一大圈，心里又轻松了些。等你再打开对话框，周五还在纠结的那个问题，可能已经没那么重要了。")}</p>
            <p>{t("As we talked, we kept drifting away from the chat window. We started looking at the things that stay with us after we put the phone down.", "聊着聊着，话题渐渐离开了对话框。我们开始留意，放下手机以后，还有什么东西一直跟着人走。")}</p>
          </div>
        </section>

        <section className={s.center}>
          <h2>{t("A watch you’d rather keep", "一块舍不得换的表")}</h2>
          <p>{t("In November, reading through public discussions about wearables, we came across people who had little interest in a new watch. They liked the one they wore.", "十一月，翻看大家聊穿戴设备的帖子时，有个很朴素的理由让我们停了下来。有人对换一块新表兴致不高，因为手上那块就很喜欢。")}</p>
          <p>{t("We’d been thinking of the wrist as a convenient place to put something. We’d given very little thought to what we were asking someone to take off.", "在那之前，我们总觉得手腕是个很方便的地方。想了很久能往上添点什么，却很少想过，要先请人家摘下什么。")}</p>
        </section>
        <figure className={s.detail}>
          <img src={src("soft-materials")} alt={t("Woven fabric meeting a curved link","织物与弧形表节相接的细节")} />
          <figcaption>{t("ORBIT　 /　 Material study", "ORBIT　 /　 材质探索")}</figcaption>
        </figure>

        <section className={s.spread}>
          <div>
            <h2>{t("Around the wrist", "沿着表带，绕到另一面")}</h2>
            <p>{t("In our early drawings, the most interesting space was a few centimetres away from the dial. Follow the strap around the wrist and there’s a whole stretch of material that spends the day against your skin.", "再看早期的图纸，最让我们好奇的地方，离表盘还有几厘米。顺着表带绕到手腕内侧，有一小段材料，从早到晚都贴着皮肤。")}</p>
            <p>{t("In the November models we could take the band apart, link by link. Seeing the gaps made us think about what happens there. A wrist bends to button a cuff. It turns to open a door. It rests against the edge of a desk for hours.", "十一月留下的三维模型里，表带可以一节节拆开。看着那些细小的空隙，很容易想起手腕平常的动作。扣袖扣时弯一下，开门时转半圈，伏案时，抵着桌沿一放就是几个钟头。")}</p>
            <p>{t("A drawing can tell us how closely two pieces fit. We still have to learn how they feel at the end of a long day.", "两节之间能贴得多紧，图纸上量得出来。到了晚上，手腕会不会想早点卸下这点分量，还得戴过才知道。")}</p>
          </div>
          <img src={src("wear-study")} alt={t("A band resting against the wrist","腕带贴合手腕的概念图")} />
        </section>

        <div className={s.pair}>
          <img src={src("ring/morning-sleep")} alt={t("Early sunlight on a pillow","晨光落在枕边")} />
          <img src={src("ring/meadow-hike")} alt={t("A walker on a mountain trail","走在山间小路上的人")} />
        </div>
        <footer className={s.center}>
          <h2>{t("Back to Friday", "再回到那个星期五")}</h2>
          <p>{t("In December we began sketching days as well as objects. A slow morning. A weekend in the hills. Looking at those scenes brought us back to the friend who knew about the trip.", "十二月，我们开始把一天里的片段也画下来。一个醒得很慢的早晨，一个在山里度过的周末。把这些画面放到一起，又想起了开头那个知道你要出远门的朋友。")}</p>
          <p>{t("They might remember to ask about the book. They’d also know to let you finish the chapter. We’re still working out how much of that quiet consideration can fit around a wrist.", "他或许还记得问，那本书最后带上了吗？要是看见你正读得入神，大概也会等你读完这一章。这样的分寸，能有多少藏进一条腕带里，是我们做 ORBIT 到今天，仍在琢磨的事。")}</p>
          <a href={BASE+"/#contact"}>{t("Write to us","给我们写信")}　↗</a>
          <small>{t("Images are concept renderings.","文中图像均为概念渲染图。")}</small>
        </footer>
      </main>
    </div>
  );
}
