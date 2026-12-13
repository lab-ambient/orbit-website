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
  const src = (name: string) => BASE + "/story/photos/" + name + ".webp";
  return (
    <div className={s.shell}>
      <SiteHeader zh={zh} onLang={toggleLang} nav={NAV} menu={menu} setMenu={setMenu} home={BASE + "/"} contact={BASE + "/#contact"} current={BASE + "/story/"} className="plain" />
      <main className={s.page}>
        <header className={s.cover}>
          <img src={src("street-1519501025264-65ba15a82390")} alt={t("Evening light between city buildings","城市楼宇间的暮色")} fetchPriority="high" />
          <div>
            <small>ORBIT　/　{t("Our story", "我们的故事")}</small>
            <h1>{t("Between conversations", "两次交谈之间")}</h1>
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
          <img src={src("cafe-1517248135467-4c7edcad34c4")} alt={t("Window light falling across empty tables","窗光落在空桌上")} loading="lazy" />
          <div>
            <h2>{t("The last table by the window", "靠窗的那张桌子")}</h2>
            <p>{t("Imagine it’s Friday evening. The tables around you have emptied. A friend draws a route on the back of a receipt, circles a bend in the river and folds the paper into your book.", "不妨想象一下那个周五的傍晚。邻桌的人都走了，朋友翻过一张小票，在背面画了一条路。他在河流拐弯的地方画了个圈，把纸折起来，夹进你那本书里。")}</p>
            <p>{t("On Tuesday, a message arrives. Did you make it to the bend? Those words carry the whole evening back to you. The pencilled line. The window seat. The little detour you were told would be worth it.", "星期二，手机上来了一条消息。走到那个拐弯的地方了吗？读到这几个字，你又想起那天的窗边，那条歪歪扭扭的线，还有他说过的，多绕这段路，很值。")}</p>
            <p>{t("When we first talked about personal agents, the word memory seemed straightforward. An exchange like this makes it harder. You might want the directions again. You might also want the rest of the evening to belong to the two of you.", "最初我们聊个人智能体，记忆听起来像一件很简单的事。放到这样的场景里，就难了。你或许希望有人能帮忙记下那条路，可那个晚上的其他谈话，你想留给彼此。")}</p>
          </div>
        </section>

        <section className={s.center}>
          <h2>{t("What we ask people to carry", "出门时，随身带些什么")}</h2>
          <p>{t("In November, our research took a very practical turn. We were looking at devices people use to keep a record of a meeting. We followed the work beyond the meeting room, from remembering to charge something the night before to finding a single sentence in an hour of conversation afterwards.", "到了十一月，我们的调研落在一件很具体的事情上。一个人想记住开会时说过的话，从头到尾得做些什么？顺着这件事往前找，头一天晚上就得记着充电。往后看，散会了，还要从一个小时的谈话里找出那一句。")}</p>
          <p>{t("We wrote down a possibility we still need to test. Perhaps what sends a useful object to the back of a drawer is the small daily effort of owning it.", "笔记里留下了一个还需要验证的猜想。有些东西明明挺好用，最后却进了抽屉，会不会是因为每天照料它，也要分出一点心思？")}</p>
          <p>{t("Then, in public discussions about wearables, we came across people who loved their old watches. A detail we had missed suddenly seemed obvious. Before we asked anyone to make room for something new, we ought to understand what they wanted to keep.", "后来翻看大家聊穿戴设备的帖子，读到有人舍不得换掉喜欢的旧表。我们才意识到，想请一个人给新东西腾点地方，得先知道他舍不得放下什么。")}</p>
        </section>
        <figure className={s.detail}>
          <img src={src("woods-1473448912268-2022ce9509d8")} alt={t("A quiet stretch of water through the trees","林间平静的水面")} loading="lazy" />

        </figure>

        <section className={s.spread}>
          <div>
            <h2>{t("The long way round", "多绕的那段路")}</h2>
            <p>{t("By December, we were putting scenes from ordinary days side by side. In one, meetings run into each other. In another, someone is spending the weekend in the hills. We’d started out trying to understand what an agent should remember. These scenes made us think about when it should speak.", "十二月，做网站时，我们把一些日常片段并排放在一起。一边是会议紧挨着会议的工作日，另一边是走进山里的周末。起初聊的是该记住什么，看到这些画面，又开始琢磨，该在什么时候开口。")}</p>
            <p>{t("Go back to the route on the receipt. At the fork in the path, one quiet reminder might save you a long walk in the wrong direction. Ten minutes later you’re at the water. You sit down, take out the book and leave it unopened on your knees.", "再想想小票背面那条路。走到岔路口，轻轻提醒一句，或许能让你少走半小时冤枉路。十分钟后，你到了河边，找块地方坐下来，把书拿出来，搁在膝盖上，一页也没翻。")}</p>
            <p>{t("The directions have done their job. The next half hour is yours.", "路已经找到了。接下来的半小时，你想自己待着。")}</p>
          </div>
          <img src={src("lake-1470770841072-f978cf4d019e")} alt={t("A cabin beside a mountain lake","山间湖边的小屋")} loading="lazy" />
        </section>

        <div className={s.night}>
          <img src={src("night-1519681393784-d120267933ba")} alt={t("Stars above a mountain ridge","山脊上的星空")} loading="lazy" />

        </div>
        <footer className={s.center}>
          <h2>{t("On Tuesday", "到了星期二")}</h2>
          <p>{t("When your friend asks about the bend, you could send a pin on a map. Or you could tell them how still the water was, and how the book you almost left at home came all that way for nothing.", "朋友问起那个拐弯的地方，你可以发一个地图定位过去。也可以跟他说，水面特别静，那本差点没装进行李的书，跟着你白跑了一趟。")}</p>
          <p>{t("That’s where our first conversation about ORBIT has taken us so far. We’d like a little help finding our way there. What we choose to tell a friend afterwards is ours to decide.", "最初那场关于 ORBIT 的聊天，一路聊到了这里。去的路上，有人记得在哪儿拐弯，就很好。回来以后，想把哪一段讲给朋友听，留给自己选。")}</p>
          <a href={BASE+"/#contact"}>{t("Write to us","给我们写信")}　↗</a>
          <small>{t("Illustrative photography from ","场景配图来自 ")}<a href="https://unsplash.com/license">Unsplash</a></small>
        </footer>
      </main>
    </div>
  );
}
