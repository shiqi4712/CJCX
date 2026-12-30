"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronUp, Pause, Play, X } from "lucide-react";
import styles from "./StudentShowcase.module.css";

const stories = [
  { id: "16", title: "从编程猫到清华园，一名强基计划学员的10年编程路" },
  { id: "13", title: "数学95分以上，还能给AI挑刺" },
  { id: "14", title: "在编程猫学习2年，成为国内外竞赛金牌选手" },
  { id: "15", title: "9岁男孩学编程，养出满分学习习惯" },
  { id: "17", title: "5岁启蒙，9岁晋级全国大赛" },
  { id: "18", title: "12岁少年探索科技世界" },
  { id: "19", title: "五年级男孩用编程搭出26个游戏世界" },
  { id: "12", title: "从编程学习到科技特长生录取" },
  { id: "09", title: "从 Python 零基础到全国赛金牌" },
  { id: "11", title: "学习编程15个月，获得 AILD 双金" },
  { id: "10", title: "13岁的信奥选手，CSP-J 第一轮满分" },
  { id: "08", title: "12岁的编程学员，两年进阶六级" },
  { id: "07", title: "编程猫优秀学员遍布全国" }
];

const cases = stories.filter(story => story.id !== "07");

function asset(id: string, size: "card" | "detail") {
  return `/images/course-plan/showcase/${id}-${size}.webp`;
}

function Filmstrip({ bottom = false, onOpen }: { bottom?: boolean; onOpen: (index: number) => void }) {
  const interval = bottom ? 3 : 5.5;
  return (
    <div aria-hidden="true" className={bottom ? styles.bottom : styles.top}>
      {cases.map((story, i) => (
        <button key={story.id} type="button" tabIndex={-1} onClick={() => onOpen(stories.indexOf(story))}
          style={{ animationDuration: `${cases.length * interval}s`, animationDelay: `-${(i + (bottom ? 6.7 : .7)) * interval}s` }}>
          <img alt="" src={asset(story.id, "card")} decoding="async" />
        </button>
      ))}
    </div>
  );
}

export function StudentShowcase({ program = "英才班" }: { program?: string }) {
  const showcaseName = program === "英才班" ? program : "编程猫";
  const [paused, setPaused] = useState(false);
  const [posterIndex, setPosterIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = posterIndex === null ? null : stories[posterIndex];
  const stopped = paused || current !== null;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  function openPoster(next: number) {
    setZoomed(false);
    setPosterIndex((next + stories.length) % stories.length);
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }

  return (
    <section className={styles.screen} aria-label={`${showcaseName}优秀学员`} data-paused={stopped}>
      <Filmstrip onOpen={openPoster} />
      <h1 className={styles.intro}>{showcaseName}·优秀学员</h1>
      <button type="button" className={styles.leap} onClick={() => openPoster(0)} aria-label="查看学员故事">
        <img src="/images/course-plan/showcase/codemao.webp" alt="编程猫" />
      </button>
      <h2 className={styles.headline}>
        <span><strong>7名</strong>英才班毕业生被<strong>北大、清华</strong>录取</span>
        <span><strong>1万余名</strong>优秀毕业生考入当地重点初高中</span>
        <span>2026年，<strong>200余名</strong>学生考入<b>省市重点</b>学校</span>
      </h2>
      <p className={styles.invitation}>
        点击海报，了解学员故事<br />
        欢迎你，成为其中一员！
      </p>
      <Filmstrip bottom onOpen={openPoster} />
      <ChevronUp className={styles.hint} aria-label="上滑预约学位" size={23} />
      <button type="button" className={styles.pause} onClick={() => setPaused(value => !value)}
        aria-label={paused ? "播放轮播" : "暂停轮播"}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
      <dialog className={styles.viewer} ref={dialog} aria-modal={current ? true : undefined}
        aria-label="学员资料" onClose={() => { setPosterIndex(null); setZoomed(false); }}>
        <button type="button" aria-label="关闭学员资料" onClick={() => dialog.current?.close()}><X size={22} /></button>
        {current && (
          <button type="button" className={styles.poster} aria-label={zoomed ? "缩小海报" : "放大海报"}
            aria-pressed={zoomed} onClick={() => setZoomed(value => !value)}>
            <img key={current.id} src={asset(current.id, "detail")} alt={current.title} />
          </button>
        )}
        {posterIndex !== null && !zoomed && (
          <div className={styles.pager}>
            <button type="button" aria-label="上一张" onClick={() => openPoster(posterIndex - 1)}><ChevronLeft /></button>
            <span aria-live="polite">{posterIndex + 1} / {stories.length} · 点击图片放大</span>
            <button type="button" aria-label="下一张" onClick={() => openPoster(posterIndex + 1)}><ChevronRight /></button>
          </div>
        )}
      </dialog>
    </section>
  );
}
