"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { queryEntryPath, queryResultPath } from "@/lib/query-scope";
import { bClassName, certificateSource, planStep, planViews, type ViewId } from "@/lib/plan-journey";
import { TalentPlan } from "@/components/TalentPlan";
import { StudentShowcase } from "@/components/StudentShowcase";
import {
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  X,
  ZoomIn
} from "lucide-react";
import {
  getCoursePlanLineForPayload,
  normalizeCoursePlanLine,
  type CoursePlanPayload
} from "@/lib/course-plan-config";

const AVAILABLE_CLASS_DAYS = ["星期一", "星期四", "星期五", "星期六", "星期日"];
const AVAILABLE_CLASS_TIMES = ["14:00–15:00", "15:00–16:00", "16:00–17:00", "17:00–18:00", "18:00–19:00", "19:00–20:00", "20:00–21:00"];

const GROWTH_STEPS = [
  { x: 548, y: 432, rx: 58, ry: 37 },
  { x: 207, y: 512, rx: 43, ry: 44, path: "M 676 514 C 611 566 533 591 506 625" },
  { x: 664, y: 744, rx: 46, ry: 47, path: "M 541 685 Q 586 720 630 739" },
  { x: 190, y: 978, rx: 46, ry: 46, path: "M 236 837 C 184 893 380 944 462 994 M 663 1083 Q 566 1162 468 1206" },
  { x: 724, y: 1352, rx: 94, ry: 44, path: "M 468 1308 Q 513 1320 549 1338" }
];

function GrowthMap({ schedule, className, title, animated = false }: { schedule: NonNullable<CoursePlanPayload["growth"]>; className: string; title: string; animated?: boolean }) {
  const map = useRef<SVGSVGElement>(null);
  const [revealed, setRevealed] = useState<number[]>([]);
  useEffect(() => {
    if (!animated || !map.current || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting);
      if (!visible.length) return;
      visible.forEach(entry => observer.unobserve(entry.target));
      setRevealed(current => [...current, ...visible.map(entry => Number(entry.target.getAttribute("data-growth-stop")))]);
    }, { rootMargin: "-85px 0px -90px", threshold: .65 });
    map.current.querySelectorAll("[data-growth-stop]").forEach(stop => observer.observe(stop));
    return () => observer.disconnect();
  }, [animated]);
  const { month, day, first, second, third } = schedule;
  const monthLabel = (value?: number) => value ? `${value}月` : "待定";
  const start = month ? monthLabel(month) + (day ? `${day}日` : "（日待定）") : "待定";
  // Cover the units and levels printed on the artwork in its native 1024 x 1536 coordinates.
  const fields = [
    { x: 688, y: 306, angle: 7, text: start, width: 192, height: 56, size: month && !day ? 26 : 44, paper: "#fcedc9" },
    { x: 303, y: 590, angle: 4, text: monthLabel(first), width: 126, height: 49, size: 45, paper: "#fee9b2" },
    { x: 303, y: 711, angle: 4, text: "1级", width: 108, height: 53, size: 52, paper: "#fee6aa" },
    { x: 747, y: 832, angle: 5, text: monthLabel(second), width: 126, height: 49, size: 45, paper: "#ffe9ae" },
    { x: 746, y: 949, angle: 5, text: "2级", width: 108, height: 53, size: 52, paper: "#ffe5a3" },
    { x: 284, y: 1066, angle: 5, text: monthLabel(third), width: 126, height: 49, size: 45, paper: "#fee9b0" }
  ];
  const label = `${title}：开营${start}，赛考点依次为${[first, second, third].map(monthLabel).join("、")}，第一个赛考点1级，第二个赛考点2级`;
  return (
    <svg ref={map} viewBox="0 0 1024 1536" className={className} role="img" aria-label={label}>
      <image href="/images/course-plan/growth-map.webp" width="1024" height="1536" />
      {title.startsWith("科特班") && <image href="/images/course-plan/kete-map-title.svg" width="440" height="175" />}
      {fields.map(({ x, y, angle, text, width, height, size, paper }) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <rect x={-width / 2} y={-height / 2} width={width} height={height} rx="8" fill={paper} />
          <text y=".35em" textAnchor="middle" fill="#ce1625" stroke="#ce1625" strokeWidth="1.2"
            fontSize={text === "待定" ? 34 : size} fontWeight="900">{text}</text>
        </g>
      ))}
      {animated && <g className="growth-map-effects" aria-hidden="true">
        {GROWTH_STEPS.map(({ x, y, rx, ry, path }, index) => (
          <g key={index} className={revealed.includes(index) ? "is-revealed" : undefined}
            style={{ "--growth-delay": `${index * 120}ms` } as React.CSSProperties}>
            {path && <path d={path} pathLength="1" className="growth-map-trail" />}
            <ellipse data-growth-stop={index} className="growth-map-pulse" cx={x} cy={y} rx={rx} ry={ry} />
          </g>
        ))}
      </g>}
    </svg>
  );
}

function ExpandableImage({
  growth,
  src,
  alt,
  imageClassName,
  triggerClassName
}: {
  src: string;
  alt: string;
  imageClassName: string;
  triggerClassName: string;
  growth?: CoursePlanPayload["growth"];
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <>
      <button className={`image-zoom-trigger ${triggerClassName}`} type="button" onClick={() => setOpen(true)} aria-label={`查看大图：${alt}`}>
        {growth ? <GrowthMap schedule={growth} title={alt} className={imageClassName} animated /> :
          <img className={imageClassName} src={src} alt={alt} loading="lazy" />}
        {!growth && <span className="image-zoom-trigger__icon" aria-hidden="true"><ZoomIn size={17} /></span>}
      </button>
      {open ? createPortal(
        <div className="image-lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={(event) => { if (event.currentTarget === event.target) setOpen(false); }}>
          <div className="image-lightbox__toolbar">
            <strong>{alt}</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="关闭大图" title="关闭大图"><X size={22} /></button>
          </div>
          {growth ? <GrowthMap schedule={growth} title={alt} className="image-lightbox__image" /> :
            <img className="image-lightbox__image" src={src} alt={alt} />}
        </div>,
        document.body
      ) : null}
    </>
  );
}

function SeatSuccessDialog({
  student,
  courseTime,
  onClose
}: {
  student: string;
  courseTime: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  return createPortal(
    <div className="seat-success-backdrop" role="presentation" onClick={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className="seat-success-dialog" role="dialog" aria-modal="true" aria-labelledby="seat-success-title">
        <button className="seat-success-dialog__close" type="button" onClick={onClose} aria-label="关闭提示" title="关闭提示"><X size={19} /></button>
        <span className="seat-success-dialog__icon" aria-hidden="true"><CheckCircle2 size={34} /></span>
        <p className="seat-success-dialog__eyebrow">{student}的学习席位</p>
        <h2 id="seat-success-title">学位锁定成功</h2>
        <p className="seat-success-dialog__message">请联系上课老师</p>
        <strong>关注今晚19点直播间</strong>
        <div className="seat-success-dialog__time"><CalendarDays size={15} /> 已确认 {courseTime}</div>
        <button className="seat-success-dialog__confirm" type="button" onClick={onClose}><Check size={17} strokeWidth={3} /> 我知道了</button>
      </section>
    </div>,
    document.body
  );
}

function decodePayload(encoded: string): CoursePlanPayload {
  const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = window.atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const payload = JSON.parse(new TextDecoder().decode(bytes)) as CoursePlanPayload;
  return { ...payload, courseLine: normalizeCoursePlanLine(payload.courseLine) };
}

function readPayloadFromLocation() {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const encoded = hashParams.get("p");
  if (encoded) {
    try {
      return decodePayload(encoded);
    } catch {
      // Query parameters remain a fallback for older preview links.
    }
  }
  const params = new URLSearchParams(window.location.search);
  return {
    studentId: params.get("studentId")?.trim() || undefined,
    region: params.get("region")?.trim() || undefined,
    student: params.get("student")?.trim() || "学生",
    score: params.get("score")?.trim() || undefined,
    courseLine: "moon" as const,
    targetClass: params.get("className")?.trim() || undefined,
    preferredCourseTime: params.get("preferredCourseTime")?.trim() || null
  };
}

function splitStoredCourseTime(value?: string | null) {
  const [storedDay, storedTime] = (value ?? "").split(" ");
  const day = storedDay?.startsWith("周") ? storedDay.replace(/^周/, "星期") : storedDay;
  const time = storedTime?.replace(/-/g, "–");
  return {
    day: AVAILABLE_CLASS_DAYS.includes(day) ? day : "星期五",
    time: AVAILABLE_CLASS_TIMES.includes(time) ? time : "19:00–20:00"
  };
}

function toStoredCourseTime(day: string, time: string) {
  return `${day.replace(/^星期/, "周")} ${time.replace(/–/g, "-")}`;
}

function BottomAction({ label, icon: Icon, onClick, secondaryAction }: { label: string; icon: typeof ArrowRight; onClick: () => void; secondaryAction?: () => void }) {
  return <div className="bottom-action">{secondaryAction ? <button className="back-button" type="button" onClick={secondaryAction} aria-label="返回上一步" title="返回上一步"><ArrowLeft size={19} /></button> : null}<button className="primary-button" type="button" onClick={onClick}><Icon size={18} /><span>{label}</span></button></div>;
}

function RoadmapView({ payload, onBack, onNext }: { payload: CoursePlanPayload; onBack: () => void; onNext: () => void }) {
  if (planViews(payload).includes("talent")) {
    return (
      <section className="growth-screen">
        <ExpandableImage growth={payload.growth ?? {}} src="/images/course-plan/growth-map.webp"
          triggerClassName="growth-map-trigger" imageClassName="growth-map" alt={`${bClassName(payload.entry) ?? "英才班"}学员能力进阶地图`} />
      </section>
    );
  }
  return (
    <section className="page roadmap-page page--with-action">
      <CourseLinePlan payload={payload} />
      <BottomAction label="查看上课模式" icon={ArrowRight} onClick={onNext} secondaryAction={onBack} />
    </section>
  );
}

function CourseLinePlan({ payload }: { payload: CoursePlanPayload }) {
  const courseLine = getCoursePlanLineForPayload(payload);
  const outlineOnly = payload.entry === "bpreschool" || payload.entry === "bcpp";
  const usesNewTalentMaterial = courseLine.id === "preschool" || courseLine.id === "lowage" || courseLine.id === "highage";
  return (
    <>
      <div className="page-heading page-heading--stacked"><p className="eyebrow">个性化成长路径</p><h1>{outlineOnly ? "专属课程学习规划" : "专属6个月学习目标"}</h1><p>学习目标、学科知识与赛事目标同步规划。</p></div>
      {outlineOnly ? <ExpandableImage triggerClassName="competition-plan-image-trigger competition-plan-image-trigger--flat" imageClassName="competition-plan-image competition-plan-image--outline" src={courseLine.goalImage} alt={`${courseLine.name}课程大纲`} /> : <>
      <ExpandableImage triggerClassName={`competition-plan-image-trigger${usesNewTalentMaterial ? " competition-plan-image-trigger--flat" : ""}`} imageClassName="competition-plan-image" src={courseLine.goalImage} alt={`${courseLine.name}课线学习目标`} />
      <section className="monthly-plan-section">
        <div className="monthly-plan-section__heading"><div><p>6 MONTH PLAN</p><h2>六个月学习规划</h2></div><span>共 6 个月</span></div>
        <ExpandableImage triggerClassName="plan-detail-image-trigger" imageClassName={`plan-detail-image plan-detail-image--${courseLine.id}`} src={courseLine.planDetailImage} alt={`${courseLine.name}课线六个月学习规划明细`} />
      </section>
      </>}
    </>
  );
}

function ConsensusView({ onNext }: { onNext: () => void }) {
  const reasons = [
    { category: "专业陪伴", title: "孩子遇到问题，有老师及时帮助", imageSrc: "/images/course-plan/reason-professional-support.jpg" },
    { category: "学情反馈", title: "课后清晰看见孩子的学习与成长", imageSrc: "/images/course-plan/reason-learning-feedback.jpg" },
    { category: "个性定制", title: "1V1 学情规划，让成长更有方向", imageSrc: "/images/course-plan/reason-learning-plan.jpg" },
    { category: "赛事辅导", title: "北大认证名师，助力赛事辅导", imageSrc: "/images/course-plan/reason-competition-coaching.jpg" }
  ];
  return (
    <section className="page page--paper letter-page">
      <article className="family-letter">
        <header className="letter-letterhead"><div className="letter-seal"><HeartHandshake size={24} /></div><div><p>成长支持 · INVITATION</p><h1>感谢您<br />信任编程猫的课程</h1></div><img className="letter-mascot" src="/images/course-plan/codemao-trophy-mascot.png" alt="编程猫手持奖杯与奖牌" /></header><div className="letter-rule"><span /></div><p className="letter-lead">不只是教孩子学编程，更为孩子提供持续、专业、个性化的成长支持。</p>
        {reasons.map((reason, index) => (
          <section key={reason.category}>
            <div className="consensus-page-status">
              <span>0{index + 1} / 04</span>
              <strong>{reason.category}</strong>
            </div>
            <img loading="lazy" className="reason-illustration" src={reason.imageSrc} alt={reason.category + "：" + reason.title} />
          </section>
        ))}
      </article>
      <button className="consensus-seat-cta" type="button" onClick={onNext}><ShieldCheck size={18} /> 查看上课时间</button>
    </section>
  );
}

function SeatView({ payload, onBack, onReturnToQuery, onSaved }: { payload: CoursePlanPayload; onBack: () => void; onReturnToQuery: () => void; onSaved: (courseTime: string) => void }) {
  const courseLine = getCoursePlanLineForPayload(payload);
  const initial = splitStoredCourseTime(payload.preferredCourseTime);
  const [selectedDay, setSelectedDay] = useState(initial.day);
  const [selectedTime, setSelectedTime] = useState(initial.time);
  const [reserved, setReserved] = useState(Boolean(payload.preferredCourseTime));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function reserveSeat() {
    if (!payload.studentId) { setError("请从成绩查询结果进入专属学习规划"); return; }
    setSaving(true); setError("");
    const courseTime = toStoredCourseTime(selectedDay, selectedTime);
    try {
      const response = await fetch("/api/students/course-time", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentId: payload.studentId, courseTime }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message ?? "学位锁定失败");
      setReserved(true); onSaved(courseTime);
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "学位锁定失败"); } finally { setSaving(false); }
  }
  return (
    <section className="page seat-page page--with-action">
      <button className="seat-back" type="button" onClick={onBack}><ArrowLeft size={17} /> {planViews(payload).includes("showcase") ? "返回优秀学员" : "返回共识"}</button>
      <div className="seat-intro">
        <h2 className="chapter-title">{reserved ? "已完成录取确认" : "学位预约"}</h2>
        <p>{reserved ? `${selectedDay} ${selectedTime}` : "查看课表，选择适合孩子的上课时间。"}</p>
      </div>
      <ExpandableImage triggerClassName="class-schedule-image-trigger" imageClassName="class-schedule-image" src={courseLine.scheduleImage} alt={`${courseLine.name}课线上课时间安排表`} />
      <section className="course-time-picker" aria-labelledby="course-time-title">
        <div className="course-time-picker__heading"><span><CalendarDays size={18} /></span><div><h2 id="course-time-title">选择上课时间</h2></div></div>
        <div className="course-time-fields">
          <fieldset disabled={reserved || saving}>
            <legend>上课星期</legend>
            <div className="course-option-grid course-option-grid--days">{AVAILABLE_CLASS_DAYS.map((day) => <button key={day} className={selectedDay === day ? "is-selected" : ""} type="button" onClick={() => setSelectedDay(day)} aria-pressed={selectedDay === day}><span>{day}{selectedDay === day ? <Check size={13} /> : null}</span></button>)}</div>
          </fieldset>
          <fieldset disabled={reserved || saving}>
            <legend>上课时间</legend>
            <div className="course-option-grid course-option-grid--times">{AVAILABLE_CLASS_TIMES.map((time) => <button key={time} className={selectedTime === time ? "is-selected" : ""} type="button" onClick={() => setSelectedTime(time)} aria-pressed={selectedTime === time}><span>{time}{selectedTime === time ? <Check size={13} /> : null}</span>{time === "19:00–20:00" ? <small>推荐</small> : null}</button>)}</div>
          </fieldset>
        </div>
        <p className="course-time-picker__note"><Clock3 size={13} /> 已选择：{selectedDay} {selectedTime}</p>
        {error ? <p className="course-time-picker__error" role="alert">{error}</p> : null}
      </section>
      <div className="seat-action-wrap"><button className={`reserve-button ${reserved ? "is-reserved" : ""}`} type="button" onClick={() => void reserveSeat()} disabled={reserved || saving}>{reserved ? <CheckCircle2 size={20} /> : <GraduationCap size={21} />}{reserved ? "已完成录取确认" : saving ? "正在确认..." : "确认时间 锁定学位"}</button><p><ShieldCheck size={13} /> 本操作仅确认学习意向，不会产生任何费用</p></div>
      <button className="seat-return-query" type="button" onClick={onReturnToQuery}><ArrowLeft size={16} /> 返回查询</button>
    </section>
  );
}

export function CoursePlanViewer({ initialPayload, previewTalent = false }: {
  initialPayload?: CoursePlanPayload;
  previewTalent?: boolean;
}) {
  const [payload, setPayload] = useState<CoursePlanPayload>(initialPayload ?? { student: "学生", courseLine: "moon" });
  const pages = planViews(payload);
  const [view, setView] = useState<ViewId>(() => previewTalent && pages.includes("talent") ? "talent" : pages[0]);
  const [confirmedCourseTime, setConfirmedCourseTime] = useState<string | null>(null);
  const [ready, setReady] = useState(Boolean(initialPayload));
  useEffect(() => {
    const loaded = initialPayload ?? readPayloadFromLocation();
    setPayload(loaded);
    setReady(true);
    const loadedPages = planViews(loaded);
    setView(previewTalent && loadedPages.includes("talent") ? "talent" : loadedPages[0]);
  }, [initialPayload, previewTalent]);
  useEffect(() => { document.title = `${payload.student || "学生"}编程学习方案`; }, [payload.student]);
  const wheelEnd = useRef(0);
  const [backward, setBackward] = useState(false);
  function navigate(next: ViewId) {
    setBackward(pages.indexOf(next) < pages.indexOf(view));
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  useEffect(() => {
    if (!ready || confirmedCourseTime) return;
    function turn(step: number) {
      const next = planStep(pages, view, step);
      if (!next || (initialPayload && next === "certificate")) return false;
      if (next === "certificate") returnToResult();
      else navigate(next);
      return true;
    }
    const atEdge = (step: number) => step > 0
      ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3
      : window.scrollY <= 3;
    const blocked = () => Boolean(document.querySelector('[aria-modal="true"]'));
    let start: { x: number; y: number; top: boolean; bottom: boolean; onReturn: boolean } | null = null;
    function touchStart(event: TouchEvent) {
      const touch = event.touches[0];
      start = event.touches.length === 1 && !blocked()
        ? {
            x: touch.clientX, y: touch.clientY, top: atEdge(-1), bottom: atEdge(1),
            onReturn: event.target instanceof Element && !!event.target.closest(".certificate-return")
          }
        : null;
    }
    function touchEnd(event: TouchEvent) {
      const origin = start;
      start = null;
      if (!origin || blocked() || event.touches.length) return;
      const touch = event.changedTouches[0];
      const dy = origin.y - touch.clientY;
      if (Math.abs(dy) < 46 || Math.abs(dy) <= Math.abs(origin.x - touch.clientX)) return;
      if (origin.onReturn && dy > 0) {
        returnToResult();
        return;
      }
      const step = Math.sign(dy);
      if ((step > 0 ? origin.bottom : origin.top) && atEdge(step)) turn(step);
    }
    // Treat the entire trackpad momentum tail as part of the original gesture.
    let distance = 0;
    let eligible = false;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || blocked() || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const now = performance.now();
      const step = Math.sign(event.deltaY);
      if (!wheelEnd.current || now - wheelEnd.current > 160) {
        eligible = atEdge(step);
        distance = 0;
      }
      wheelEnd.current = now;
      distance += event.deltaY * (event.deltaMode === 0 ? 1 : 16);
      if (eligible && distance * step >= 40 && atEdge(step)) {
        eligible = false;
        turn(step);
      }
    }
    function keyDown(event: KeyboardEvent) {
      if (event.repeat || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || blocked()) return;
      const step = event.key === "PageDown" ? 1 : event.key === "PageUp" ? -1 : 0;
      if (step && atEdge(step) && turn(step)) event.preventDefault();
    }
    window.addEventListener("keydown", keyDown);
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchend", touchEnd, { passive: true });
    window.addEventListener("wheel", wheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("wheel", wheel);
    };
  }, [ready, view, pages, confirmedCourseTime, payload, initialPayload]);
  if (!ready) return <main className="app-shell" aria-busy="true" />;
  function returnToResult() {
    const source = certificateSource(document.referrer, window.location.origin);
    if (source && window.history.length > 1) {
      window.history.back();
      return;
    }
    const student = payload.student?.trim();
    window.location.replace(source ?? (student && student !== "学生" ? queryResultPath(student, payload.entry) : queryEntryPath(payload.entry)));
  }
  function handleSaved(courseTime: string) { setPayload((current) => ({ ...current, preferredCourseTime: courseTime })); setConfirmedCourseTime(courseTime); }
  return (
    <main className="app-shell report">
      <div key={view} className={backward ? "report-sheet reverse" : "report-sheet"}>
        {!initialPayload && view === pages[0] && pages.includes("talent") && (
          <button type="button" className="certificate-return" onClick={returnToResult} title="上滑或点击返回录取通知书">
            <ChevronUp size={16} aria-hidden="true" />返回证书
          </button>
        )}
        {view === "roadmap" && <RoadmapView payload={payload} onBack={returnToResult} onNext={() => navigate(pages[1])} />}
        {view === "talent" && <TalentPlan program={bClassName(payload.entry)} onNext={() => navigate("showcase")} />}
        {view === "showcase" && <StudentShowcase program={bClassName(payload.entry)} />}
        {view === "consensus" && <ConsensusView onNext={() => navigate("seat")} />}
        {view === "seat" && <SeatView payload={payload} onBack={() => navigate(pages[pages.length - 2])} onReturnToQuery={() => { window.location.href = queryEntryPath(payload.entry); }} onSaved={handleSaved} />}
      </div>
      {confirmedCourseTime ? <SeatSuccessDialog student={payload.student || "孩子"} courseTime={confirmedCourseTime} onClose={() => setConfirmedCourseTime(null)} /> : null}
    </main>
  );
}
