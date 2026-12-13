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
          <h1>{zh ? <>从上次聊到的<br/>地方说起</> : <>Where we<br/>left off</>}</h1>
          <p>{t("ORBIT began with a conversation about personal AI. We wanted an assistant that could pick up where we left off, even after we put our phones away.", "ORBIT 始于一次关于个人智能体的闲聊。我们想做一个能接得上话的 AI 助手。哪怕放下手机，过了好几天，也不用每次都从头讲起。")}</p>
          <a href="#beginning">{t("Read our story","往下读")}　↓</a>
        </header>
        <img className={s.pen} src={photo("1455390582262-044cdead277a")} fetchPriority="high" alt={t("A fountain pen touching paper","钢笔尖落在纸上")}/>
        <article id="beginning">
          <h2>{t("The part you remember on the way home", "回家路上，才想起来的那句话")}</h2>
          <p>{t("Think about the last time you made a promise over dinner. You’d send a friend the name of a book. You knew the title. You could even picture the cover. Then someone else joined in and the conversation moved on.", "想想看，有没有过这样的时刻。吃饭时聊起一本书，你答应回去把书名发给朋友。那时候你连封面是什么颜色都记得。旁边的人接了句话，话题就这么岔开了。")}</p>
          <p>{t("On the way home you remember the promise. By then you’ve forgotten the title. You open your phone, but there’s nothing to search. The conversation happened across a table.", "回家的路上，你突然想起来，还欠人家一个书名。偏偏这时想不起名字了。习惯性地打开手机，才发现无从搜起。刚才那段话，是隔着一张饭桌说的。")}</p>
          <p>{t("That gap interested us. An assistant can find a sentence in a document in seconds. A passing remark can matter just as much, yet it may never make it into a document at all.", "这正是我们觉得有意思的地方。让 AI 在几十页文档里找一句话，几秒钟就够了。可生活里有些值得记住的话，根本不会被写进任何一份文档。")}</p>
        </article>
        <img className={s.table} src={photo("1517457373958-b7bdd4587205")} alt={t("People talking around tables under strings of lights","灯下围坐交谈的人们")}/>
        <article>
          <h2>{t("One line would have been enough", "其实，只想记下那一行")}</h2>
          <p>{t("The obvious way to recover a sentence is to record the conversation. At a dinner table that means keeping everyone else’s stories too. A friend might have told you something in confidence five minutes earlier.", "要找回那句话，最直接的办法是把整顿饭的谈话录下来。可这样一来，同桌其他人的故事也被留下了。也许就在五分钟前，朋友才跟你说了一件只想让你知道的事。")}</p>
          <p>{t("We kept coming back to the small gesture of writing something down. You choose the line. The rest of the conversation can stay at the table.", "于是我们又想到随手记一笔这个动作。拿起笔的时候，你已经选好了要留下的那一行。其余的话，留在饭桌上就好。")}</p>
          <p>{t("That gave us a much harder question to work on. How could someone make that choice in the middle of a conversation without losing the thread?", "随之而来的问题难得多。正聊到兴头上，怎样才能把那一行留下，又不打断眼前的谈话？")}</p>
        </article>
        <section className={s.notes}>
          <img src={photo("1450101499163-c8848c66ca85")} alt={t("A hand writing on a sheet of paper","在纸上写字的手")}/>
          <div>
            <small>{t("From our research notes", "翻开我们的调研笔记")}　 /　 2026.11</small>
            <h2>{t("Why we started looking at the wrist", "后来，为什么想到了手腕")}</h2>
            <p>{t("In November we looked at what it takes to use a separate recorder. Remember to charge it. Put it in your bag. Bring it out at the right moment. Afterwards, find the sentence you wanted in an hour of audio.", "十一月，我们梳理了一遍用独立录音设备记事的过程。前一天记得充电，出门记得装包，需要的时候拿出来。等事情忙完，再回到一小时的录音里找那一句。")}</p>
            <p>{t("There was an irony in that list. We wanted to take something off people’s minds, and here we were giving them another thing to remember every morning.", "把这几件事写在一起，我们发现了一个矛盾。原本想让人少操一点心，结果早上出门，又多了一件不能忘的事。")}</p>
            <p>{t("A watch seemed like a natural place to start. Then we read comments from people who had no intention of giving up a watch they loved. What if they could keep it? That question drew our attention away from the dial and towards the small stretch of space beside it.", "戴表恰好是很多人早就有的习惯。可翻看公开讨论时，我们读到，有人舍不得换掉自己喜欢的表。能不能把原来的表留下？带着这个疑问，我们的目光从表盘移到了旁边那一小段地方。")}</p>
          </div>
        </section>
        <article>
          <h2>{t("The moment after you remember", "想起来之后呢？")}</h2>
          <p>{t("In December, as we laid out scenes for the website, we put a day of back-to-back meetings next to a weekend in the hills. It was easy to write a helpful reminder for either day. Choosing the right minute to deliver it was another matter.", "十二月做网站时，我们把连续开会的工作日和走进山里的周末并排放在一起。给这两天各写一条有用的提醒很容易。要说清楚在哪一分钟把它送到人面前，却很难。")}</p>
          <p>{t("Take the book. A reminder while your friend is still talking might pull you out of the conversation. The same line on the train home could be exactly what you need.", "还是那本书。朋友还在说话时，低头看一眼提醒，你可能刚好错过他下一句话。等坐上回家的地铁，同样一行字，来得正好。")}</p>
          <p>{t("This is the part of ORBIT we’re still working out. How do you tell it what matters, change your mind about what it keeps, and trust it to wait? We’ll learn more from an evening at a real table than we can from another sketch.", "这是 ORBIT 还在摸索的地方。怎样让人随手决定记下什么，过后也能反悔？又怎样让助手知道，什么时候该再等一会儿？这些问题，还得带回真实的饭桌上去试。")}</p>
          <a href={BASE+"/#contact"}>{t("What would you have wanted to remember?","你最想记住哪句话？")}　↗</a>
          <small>{t("Illustrative photography via ","场景摄影来自 ")}<a href="https://unsplash.com/license">Unsplash</a></small>
        </article>
      </main>
    </div>
  );
}
