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
          <p>{t("We were talking about what it would take for a personal agent to get to know someone. Your calendar might show three meetings tomorrow morning. It won’t tell anyone that you’ve been awake since four.", "那次聊天，我们说起一个人得告诉智能体多少事，它才算了解你。日历上写着上午有三场会。可你凌晨四点就醒了，再也没睡着，这件事，日历里没有。")}</p>
          <p>{t("You could explain it every morning. But if the first thing you had to do each day was bring your assistant up to speed, how much work would it really save you?", "当然，你可以每天早上告诉它。可如果醒来第一件事，就是跟助手交代昨晚过得怎么样，它究竟帮你省了多少心？")}</p>
          <p>{t("That’s how the conversation turned to something you could wear through the night. If you chose to share a sleep record, you could start the morning with a more useful question. Which of those meetings could wait?", "话题就这样转到了睡觉时也能戴着的东西上。如果你愿意分享睡眠记录，早上或许就能直接问一句，今天哪场会可以往后挪？")}</p>
          </div>
        </section>
        <article>
          <small>{t("ORBIT project notes · November 2026","ORBIT 项目笔记 · 2026 年 11 月")}</small>
          <h2>{t("“There are more and more wearables, and only so much room to wear them.”", "「智能穿戴设备层出不穷，而人的佩戴空间有限。」")}</h2>
          <p>{t("That line is in our early notes. A few lines above it is a list of places we thought ORBIT might go. We considered a necklace, a pin, a band worn on its own, even a way to wear it alongside a mechanical watch.", "这句话写在早期的项目笔记里。往上翻几行，还有一份现在看起来有点意外的清单。我们想过项链、胸针、单独戴的腕带，也想过让 ORBIT 和一块机械表戴在一起。")}</p>
          <p>{t("Those options made sense while we were thinking about how to carry a device. A pin could move from a jacket to a shirt. A pendant could disappear under a collar. Then we tried to follow each idea through a night’s sleep.", "只考虑怎么把它带出门，这几个想法各有道理。胸针可以从外套别到衬衫上，吊坠可以藏在衣领下面。可把时间往后推几个小时，想想晚上回到家，事情就变了。")}</p>
          <p>{t("The jacket goes on a hook. The pin goes with it. A sensor that needs skin contact can’t do much from the hallway. Where we put it had to make sense at midnight too.", "外套挂上衣架，胸针也跟着留在了玄关。需要贴着皮肤工作的传感器，一旦离开身体，就失去了记录的条件。我们选的地方，到了半夜也得合适。")}</p>
          <p>{t("The mechanical watch stayed with us. In public discussions, people talked about wanting to track their health and still wear a watch they loved. Put a fitness band next to it and you’ve asked them to wear two things. Replace it and you’ve taken away the one they chose.", "让我们反复想起的，是那块机械表。翻看公开讨论时，有人想了解自己的健康状况，也舍不得换下喜欢的表。在旁边加一条手环，手腕上就挤了两样东西。换掉它，又偏偏拿走了人家最想留下的那件。")}</p>
          <p>{t("We started looking at the stretch of strap beside the dial. If we could divide that space into small, interchangeable parts, how much could we leave up to the wearer?", "目光沿着表盘往旁边移，落在了表带上。如果把这几厘米分成可以替换的小段，哪些选择就能交还给戴它的人？")}</p>
        </article>
        <section className={s.interlude}>
          <div>
            <small>{t("November 2026 · Early drawings","2026 年 11 月 · 早期图纸")}</small>
            <h2>{t("Why six?", "为什么是六格？")}</h2>
          </div>
          <div>
            <p>{t("An early illustration of ORBIT showed six slots. Six was a useful number for a drawing. It gave every idea a neat little place of its own. But look at the note we kept alongside it and you’ll find a correction. The number of slots was never meant to be fixed.", "早期有一张 ORBIT 概念图，画了六个槽位。六格排开，每个想法都能在图上找到一个整整齐齐的位置。可翻到同一时期的项目笔记，里面专门写了一句更正。图上的六格只是示意，腕带不该固定成六格。")}</p>
            <p>{t("Take one piece away. Should you have to wear an empty space all day? Add one. Where does the extra length go on a smaller wrist? Two people could want the same features and still need very different fits.", "试着从图里拿走一节。空出来的位置，难道也要戴一整天？反过来，如果多加一节，手腕细的人怎么消化多出来的长度？哪怕两个人选了完全一样的功能，戴起来合适的松紧也可能相差很远。")}</p>
            <p>{t("In the November 3D studies we could separate the pieces and look at the joins. We considered magnets, quick releases and flexible sections. Each had to do two things that pull in opposite directions. Come apart easily on purpose. Stay together when a sleeve catches on the edge.", "十一月的三维模型里，零件可以一节节拆开看。我们考虑过磁吸、快拆，也想过在连接处留一段能弯曲的结构。它们都要应付两个方向相反的动作。你想换的时候，手指轻轻一拨就能拆开。穿外套时袖口勾到边缘，它又得牢牢待在原处。")}</p>
            <p>{t("There’s a third test we can’t do in a drawing. Rest your wrist on the edge of a desk for an afternoon. By five o’clock you’ll know exactly which corner is too sharp.", "还有一关，在图纸上过不了。把手腕搁在桌沿，坐下来写一下午东西。到了五点，哪个角硌手，才会有答案。")}</p>
          </div>
        </section>
        <section className={s.days}>
          <small>{t("A day imagined with ORBIT","佩戴设想")}</small>
          <h2>{t("What would you take off at the end of the day?", "一天结束时，你想摘下什么？")}</h2>
          <p>{t("Picture the end of a long meeting. With everyone’s permission, you recorded the decisions you’ll need tomorrow. Now you’re home. You put your keys down, take off your jacket and reach for your wrist.", "想象一下，开了一下午的会，征得大家同意后，你录下了明天要用的几项决定。回到家，放下钥匙，脱掉外套，习惯性地伸手去解腕带。")}</p>
          <p>{t("You’re done with the recorder. You’d still like to know how well you sleep tonight. If the two always come together, you have to wear both to bed or leave both on the table.", "今天已经用不着录音了。可你还想知道，今晚自己能不能睡好。如果这两件事绑在一起，你就得把它们一起戴上床，或者一起留在桌上。")}</p>
          <p>{t("That small moment helps explain why we wanted separate pieces. You could leave the recorder beside your keys and keep the part that tracks sleep on your wrist.", "这就是我们想把 ORBIT 做成可拆模块的一个理由。录音那一节可以和钥匙一起留在桌上，负责记录睡眠的部分，依然留在手腕上。")}</p>
          <p>{t("There’s a catch. By morning you have one more small thing to find, charge and remember. We still need to see whether people find the choice worth that extra step.", "可第二天早上，出门前又多了一件要找、要充电、要记着带上的小东西。多出的这一步，值不值得换来这份自由，还得让真正每天戴它的人来回答。")}</p>
        </section>
        <article>
          <h2>{t("What should stay off the record?", "哪些事，应该留在记录之外？")}</h2>
          <p>{t("Even with the recorder attached, there’s a difference between wanting to keep the last minute of a meeting and wanting a record of every conversation since breakfast.", "即使装上了录音模块，想留下散会前最后一分钟的决定，和想把从早餐开始的每一段谈话都录下来，也是两回事。")}</p>
          <p>{t("Our early notes leave a question open. What should run in the background, and what should wait for you to start it? Sleep is a good example. Having to wake up to mark the moment you fell asleep would defeat the point. A conversation involves everyone at the table. Starting a recording should be a decision they know about.", "早期笔记里，有一行一直标着待定。哪些事可以持续感知，哪些事要等人主动开始？拿睡眠来说，总不能让人醒过来标记自己刚刚睡着的那一刻。可一段谈话牵涉桌边每一个人，什么时候开始录音，大家都应该知情。")}</p>
          <p>{t("Choosing a module is only the first decision. We still need to work out how someone can see what’s active, stop it, and decide which parts, if any, a future agent may use.", "选好模块只是第一步。接下来，怎样让人一眼看清什么正在运行，随时停下来，再决定哪些记录可以交给未来的智能体使用？这些细节还需要我们逐一验证。")}</p>
        </article>
        <article>
          <h2>{t("Back to the conversation that started ORBIT", "再回到最初那次聊天")}</h2>
          <p>{t("Back to that morning with three meetings. A sleep record could give a future agent a reason to ask if you’d like to start later. It couldn’t tell it which conversation you’d been looking forward to all week.", "再回到那个排了三场会的早晨。看到昨晚的睡眠记录，未来的智能体或许会问，你想不想晚一点开始工作？但光看这份记录，它不会知道，其中有一场见面，你已经期待了整整一周。")}</p>
          <p>{t("That agent is still an idea we’re exploring. What we want from it is quite simple. Remember enough to make a useful suggestion, then leave room for your answer.", "这样的智能体仍是我们在探索的方向。我们希望它记得足够多，能给出一个有用的建议，也懂得停下来，等你回答。")}</p>
          <a href={BASE+"/build/"}>{t("Choose what you’d wear","看看你会怎么搭配")}　↗</a>
          <small>{t("Illustrative photograph via ","场景摄影来自 ")}<a href="https://unsplash.com/license">Unsplash</a></small>
        </article>
      </main>
    </div>
  );
}
