"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getProgramResultName,
  getProgramWelcomeNote,
  normalizeProgramType
} from "@/lib/programs";
import { normalizeCoursePlanLine, type CoursePlanPayload } from "@/lib/course-plan-config";
import { fixedCampScore, getResultSummary, isCampGrade } from "@/lib/result-scoring";
import { bClassName, planViews } from "@/lib/plan-journey";
import styles from "./AdmissionResult.module.css";

export type QueryResult = {
  entry?: string;
  region?: string;
  growth?: CoursePlanPayload["growth"];
  studentId: string;
  studentName: string;
  score: string;
  overallScore?: string | null;
  programType?: string;
  courseLine?: string;
  admissionResult: string;
  recommendedClass: string;
  admissionDetail: string;
  advice: string;
  preferredCourseTime: string | null;
  homeworkLessonCount?: number;
  videoCount?: number;
  messageCount?: number;
  queryDate: string;
};

function encodePlanPayload(payload: CoursePlanPayload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function AdmissionResult({ result }: { result: QueryResult }) {
  const admitted = result.admissionResult === "已录取";
  const programType = normalizeProgramType(result.programType ?? result.recommendedClass);
  const bClass = bClassName(result.entry);
  const programName = bClass ?? getProgramResultName(result.recommendedClass, programType, result.entry);
  const emphasizeName = Boolean(bClass) || programName === "英才班" || programName === "英才训练营";
  const simulated = isCampGrade(result.score);
  const overall = simulated ? fixedCampScore(result.studentId, result.overallScore) : result.overallScore;
  const summary = getResultSummary(result.score, overall);
  const planPayload: CoursePlanPayload = {
    entry: result.entry,
    region: result.region,
    growth: result.growth,
    studentId: result.studentId,
    student: result.studentName,
    score: result.score,
    courseLine: normalizeCoursePlanLine(result.courseLine),
    targetClass: bClass || result.recommendedClass || result.programType,
    preferredCourseTime: result.preferredCourseTime,
    showPrice: true
  };

  return (
    !admitted ? (
      <section className="certificate not-admitted">
        <div className="certificate-frame">
          <header className="certificate-title"><span /><h2>查询结果</h2><span /></header>
          <article className="invitation">
            <div className="invitation-head">
              <img src="/images/lab-logo-white.png" alt="北大-点猫科技人工智能教育联合实验室" />
              <div className="program-line"><strong>编程猫学习建议</strong></div>
              <h4>继续加油</h4>
            </div>
            <div className="invitation-body">
              <p>{result.admissionDetail}</p>
              <strong>期待下一次突破</strong>
              <p>{result.advice}</p>
            </div>
          </article>
          <footer className="certificate-footer">
            <p>{getProgramWelcomeNote(result.entry)}</p>
            <span>{result.queryDate}</span>
          </footer>
        </div>
      </section>
    ) : (
      <div className={styles.page}>
        <article className={styles.letter}>
          <svg aria-hidden="true" className={styles.watermark} viewBox="0 0 400 400">
            {Array.from({ length: 36 }, (_, i) => (
              <ellipse key={i} cx="200" cy="200" rx="197" ry="74" transform={`rotate(${i * 5} 200 200)`} />
            ))}
          </svg>
          <img className={styles.labLogo} src="/images/lab-logo-color.webp" alt="北大-点猫科技人工智能教育联合实验室" />
          <h1><img className={styles.header} src="/images/admission-header.svg" alt="录取通知书" width="507" height="234" /></h1>
          <p className={styles.name}>亲爱的 <strong>{result.studentName}</strong> 同学：</p>
          <p className={styles.message}>经综合评估，你凭借出色的学习表现与综合能力，在众多优秀学员中脱颖而出，现正式录取你进入</p>
          <h2 className={emphasizeName ? styles.elite : undefined}>
            {emphasizeName ? programName : `“${programName}”`}
          </h2>
          <p className={styles.message}>期待你在进阶的源码世界中持续突破，开启属于你自己的编程世界进阶之旅。</p>
          <section className={styles.standards} aria-label="录取成绩">
            <h3>录取达成情况</h3>
            <p>依据综合评估结果，已达到录取标准，予以录取</p>
            <div className={styles.row}>
              <span className={styles.medal} aria-hidden="true">01</span>
              <dl className={styles.scores}>
                {summary.score !== null && <div><dt>综合得分</dt><dd>{summary.score}</dd></div>}
                {summary.grade && <div><dt>能力等级</dt><dd>{summary.grade}</dd></div>}
                {simulated && <div><dt>学员排名</dt><dd>前10%</dd></div>}
              </dl>
              <strong className={styles.stamp}>已达成</strong>
            </div>
          </section>
          <footer>
            {simulated && result.queryDate && <span className={styles.sample}>综合得分与排名为模拟值</span>}
            {result.queryDate && <span>{result.queryDate}</span>}
            <strong>愿你勇攀高峰，在源码世界不断突破！</strong>
          </footer>
        </article>
        <Link
          className={styles.action}
          href={`/course-plan#p=${encodePlanPayload(planPayload)}`}
        >
          <span>{planViews(planPayload)[0] === "talent" ? "查看编程与升学" : "查看学员成长路径"}</span>
          <ArrowRight aria-hidden="true" size={17} strokeWidth={2.4} />
        </Link>
      </div>
    )
  );
}
