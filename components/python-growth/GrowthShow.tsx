"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, Code2, Pause, Play, RotateCcw, Sparkles, BookOpen, Compass, Shapes, Orbit } from "lucide-react";
import s from "./show.module.css";

import { introEnd, units } from "./units";

const stages = [...units.map((unit, i) => "L" + (i + 1)), "总览"];

const topics = ["水车", "问答", "转盘", "路线", "时钟", "总览"];
type Exhibit = typeof import("./Exhibit").default;

export default function GrowthShow({embedded = false, onFinish}: {embedded?: boolean; onFinish?: () => void}) {
  const Container = embedded ? "section" : "main";
  const stage = useRef<HTMLElement>(null);
  const [Scene, setScene] = useState<Exhibit | null>(null);
  const [visible, setVisible] = useState(!embedded);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const touch = useRef<{x:number;y:number;atTop:boolean;atEnd:boolean} | null>(null);
  const elapsed = useRef(0);
  const wheel = useRef({time: -Infinity, distance: 0, consumed: false});
  const top = useRef<HTMLElement>(null);
  const unit = units[index];
  const last = index === stages.length - 1;
  const staged = embedded && !last;
  const duration = staged ? 8000 : 5600;
  const complete = !staged || progress >= introEnd;
  const outcome = !last && <section className={s.outcome}>
    <b><Sparkles size={15}/>成长收获</b>
    <h2>{unit.skill}</h2>
    <p>{unit.outcome}</p>
  </section>;

  function show(next: number, replay = false) {
    if (next === stages.length && embedded) return onFinish?.();
    if (next < 0 || next >= stages.length) return;
    elapsed.current = 0;
    setProgress(0);
    setPaused(false);
    setIndex(next);
    setRound(n => n + 1);
    if (!replay && !embedded) window.scrollTo(0, 0);
    if (embedded) window.scrollTo({top:0, behavior:"instant"});
  }

  useEffect(() => {
    let active = true;
    const load = () => import("./Exhibit").catch(() => import("./Scene")).then(module => {
      if (active) setScene(() => module.default);
    });
    if (!embedded || !("IntersectionObserver" in window)) {
      setVisible(true);
      void load();
      return () => { active = false; };
    }
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        preload.disconnect();
        void load();
      }
    }, {rootMargin:"200px"});
    const playback = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= .45);
    }, {rootMargin:"-100px 0px -80px",threshold:.45});
    preload.observe(stage.current!);
    playback.observe(stage.current!);
    return () => { active = false; preload.disconnect(); playback.disconnect(); };
  },[embedded]);

  useEffect(() => {
    if (!Scene || !visible || paused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elapsed.current = duration;
      setProgress(1);
      return;
    }
    let previous = performance.now();
    let frame: number;
    function tick(time: number) {
      elapsed.current += Math.max(0, Math.min(80, time - previous));
      previous = time;
      const p = Math.min(1, elapsed.current / duration);
      setProgress(p);
      if (p < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [round, paused, Scene, visible, duration]);

  useEffect(() => {
    const container = top.current;
    if (!container || !embedded || !complete) return;
    function handleWheel(e: WheelEvent) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      // A scroll that reaches the bottom should not immediately skip the last lines.
      const gesture = wheel.current;
      if (e.timeStamp - gesture.time > 180) {
        gesture.distance = 0;
        gesture.consumed = e.deltaY > 0
          ? scrollY + innerHeight < document.documentElement.scrollHeight - 4
          : scrollY > 4;
      }
      gesture.time = e.timeStamp;
      if (gesture.consumed) return;
      e.preventDefault();
      gesture.distance += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      if (Math.abs(gesture.distance) >= 45) {
        gesture.consumed = true;
        show(index + Math.sign(gesture.distance));
      }
    }
    // Read the boundary before the browser applies the wheel delta.
    container.addEventListener("wheel", handleWheel, {passive:false});
    return () => container.removeEventListener("wheel", handleWheel);
  }, [embedded, complete, index, onFinish]);

  return <Container className={embedded ? s.shell + " " + s.inline : s.shell} ref={top}
    onTouchCancel={() => { touch.current = null; }}
    onTouchStart={e => {
      touch.current = complete && e.touches.length === 1 && !(e.target as Element).closest("canvas") ? {
        x:e.touches[0].clientX, y:e.touches[0].clientY, atTop:scrollY<=4,
        atEnd:embedded ? scrollY + innerHeight >= document.documentElement.scrollHeight - 4
          : top.current!.getBoundingClientRect().bottom<=innerHeight+3
      } : null;
    }}
    onTouchEnd={e => {
      if (!touch.current) return;
      const {x, y, atTop, atEnd} = touch.current;
      touch.current = null;
      const dx = x - e.changedTouches[0].clientX;
      const dy = y - e.changedTouches[0].clientY;
      const horizontal = Math.abs(dx) > Math.abs(dy);
      const delta = horizontal ? dx : dy;
      if (Math.abs(delta) < 50) return;
      if (!horizontal && !(dy > 0 ? atEnd : atTop)) return;
      show(index + Math.sign(delta));
    }}>
    <div className={s.wrap}>
      <header className={s.bar}><b><Orbit size={21}/>{embedded ? "每个阶段学什么" : "探月 Python 进阶班"}</b><span>5 个单元 · 50 个项目</span></header>
      <nav className={s.steps} aria-label="选择成长阶段">
        {(embedded ? topics : stages).map((label, i) => <button type="button" key={label} aria-current={i === index ? "step" : undefined}
          onClick={() => show(i)}>{label}</button>)}
      </nav>
      <div className={s.title} aria-live="polite">
        <h1>{last ? "课程成长总览" : embedded ? unit.projects[unit.featured] : unit.title}</h1>
        <span>{last ? "五个单元回顾" : embedded ? "L"+(index+1)+" · "+unit.title : "本单元 10 个项目"}</span>
      </div>
      <section ref={stage} className={s.stage} aria-label={last ? "课程回顾" : unit.projects[unit.featured] + "动画演示"}>
        <b>{last ? "学习目标" : "课程案例展示"}</b>
        {Scene ? <Scene index={index} p={progress} spotlight={staged} onSkipIntro={() => {
          elapsed.current = duration * introEnd;
          setProgress(introEnd);
        }}/> : <div className={s.loading}>正在准备课堂演示…</div>}
        <div className={s.player}>
          <button disabled={!Scene} aria-label={progress === 1 ? "重播" : paused ? "播放" : "暂停"}
            onClick={() => progress === 1 ? show(index, true) : setPaused(!paused)}>
            {progress === 1 ? <RotateCcw size={17}/> : paused ? <Play size={17}/> : <Pause size={17}/>}
          </button>
          <strong>{last ? "综合创作" : unit.projects[unit.featured]}</strong>
          {complete && <span className={s.reveal}>{["12 片 × 30° = 360°",progress < .5 ? "你好 → 你好，朋友！" : "早上好 → 请再说一次","11 % 8 = 3","A → B → C → D","65 秒 → 01:05","50 个项目"][index]}</span>}
        </div>
        <div className={s.progress} style={{transform: "scaleX(" + progress + ")"}}/>
      </section>
      {staged && <div key={round} aria-live="polite">
        {complete && <div className={s.breakdown + " " + s.reveal}>
          <b>{unit.concept}</b>
          <p>{index === 0 ? "先画一片叶片，再转 30°。用循环重复这两步 12 次，叶片就能均匀排满一圈。" : unit.example}</p>
        </div>}
        {!complete && <button className={s.skip} type="button" onClick={() => {
          elapsed.current = duration;
          setProgress(1);
          setPaused(true);
        }}>直接看本阶段内容 <ArrowRight size={14}/></button>}
      </div>}
      {!last ? complete && <div key={"details-" + round} className={embedded ? s.reveal : undefined}>
        {!embedded && <p className={s.caption}>{unit.example}</p>}
        {!embedded && <div className={s.gallery} aria-label="项目示例">
          {unit.projects.map((name,i)=><figure key={name}>
            <img src={"/images/python-demo/"+(index*3+i)+".webp"} width={224} height={124} alt=""/>
            <figcaption>{name}</figcaption>
          </figure>)}
        </div>}
        {!embedded && outcome}
        <section className={s.details}>
          <h2><Code2 size={19}/>编程知识目标</h2>
          <ol>{unit.goals.map(goal=><li key={goal}>{goal}</li>)}</ol>
          <h2><BookOpen size={18}/>{embedded ? "跨学科学习" : "跨学科知识拓展"}</h2>
          <dl>
            <dt><Shapes size={17}/>数学</dt><dd>{unit.math}</dd>
            <dt><Orbit size={17}/>生活与科学</dt><dd>{unit.science}</dd>
          </dl>
          <h2><Compass size={18}/>生活场景应用</h2>
          <p>{unit.use}</p>
        </section>
        {embedded && outcome}
        {unit.milestone && <p className={s.note}>阶段建议 · {unit.milestone}</p>}
      </div> : <>
        <section className={s.outcome}>
          <h2><Sparkles size={17}/>从模仿作品到独立解决问题</h2>
          <p>试着给送货小车加一个倒计时：用列表规划站点，用循环和判断控制行程，用字符串显示剩余时间，最后讲清设计理由。</p>
        </section>
        <section className={s.details}>
          <h2><BookOpen size={18}/>课程培养目标</h2>
          <dl>
            <dt>会编程</dt><dd>打牢 Python 基础，完成 50 个编程创作项目。</dd>
            <dt>提思维</dt><dd>把数学与科学知识用在作品里，练习拆解问题、计算推理和自主调试。</dd>
            <dt>冲赛考</dt><dd>根据学习进度考虑 NCT Python 一级、二级考试和国家级白名单赛事。</dd>
          </dl>
          <h2><RotateCcw size={16}/>课程案例回看</h2>
          {units.map((u,i)=><button className={s.review} key={u.title} onClick={()=>show(i)}>L{i+1}　{u.title}<span>{u.projects[u.featured]}</span><ArrowRight size={14}/></button>)}
        </section>
      </>}
      {complete && <small>课程演示 · 实际学习进度因人而异</small>}
      {embedded && complete && <button type="button" className={s.skip} onClick={() => show(index + 1)}>
        上滑继续 · {last ? "查看上课时间" : topics[index + 1]} <ArrowRight size={14}/>
      </button>}
      {!embedded && <footer className={s.footer}>
        {index > 0 && <button aria-label="上一阶段" onClick={() => show(index - 1)}><ChevronLeft/></button>}
        <button onClick={() => show(last ? 0 : index + 1)}>{last ? "重新体验" : units[index+1] ? "下一单元 · " + units[index+1].title : "查看课程成长总览"} <ArrowRight size={18}/></button>
      </footer>}
    </div>
  </Container>;
}
