import { ChevronUp } from "lucide-react";
import styles from "./TalentPlan.module.css";

export function TalentPlan({ onNext, program = "英才班" }: { onNext: () => void; program?: string }) {
  return (
    <article className={styles.plan}>
      <header>
        <p>编程猫{program}<span>升学路径</span></p>
        <h1>编程特长，<br /><em>如何助力升学？</em></h1>
        <img src="/images/kete-journey.svg" width="210" height="200" alt="" />
      </header>
      <ol className={styles.route} aria-label="不同学段的升学准备与报考机会">
        <li>
          <p className={styles.stage}>小升初</p>
          <h2>选好初中的<strong>科创方向</strong></h2>
          <p>做编程作品、参加<strong>白名单赛事</strong>，帮孩子找到兴趣。升入初中后，喜欢创作可选科创社团，喜欢解题可尝试<strong>信息学竞赛</strong>。</p>
        </li>
        <li>
          <p className={styles.stage}>中考</p>
          <h2>多一条路：<strong>科技特长生</strong></h2>
          <p>部分高中面向有编程特长的学生开展<strong>信息学专项选拔</strong>。平时的算法解题训练，能帮助孩子准备专项测试。</p>
          <p className={styles.prep}><b>报考前</b>先查目标高中的报名条件、测试内容和<strong>中考成绩要求</strong>。</p>
        </li>
        <li>
          <p className={styles.stage}>高考</p>
          <h2>信息学奥赛与<strong>高校选拔</strong></h2>
          <dl>
            <dt>强基计划</dt>
            <dd><strong>全国决赛奖项</strong>符合部分高校要求，可申请破格入围校测，仍须参加高考。</dd>
            <dt>竞赛保送</dt>
            <dd>入选信息学奥赛<strong>国家集训队</strong>，可申请保送，须通过高校考核。</dd>
          </dl>
        </li>
      </ol>
      <p className={styles.consult}>
        <span>了解当地科技特长生政策，</span><strong>请咨询班主任老师。</strong>
        <small>具体报考条件以当地和目标学校<span>当年招生简章为准。</span></small>
      </p>
      <button className={styles.next} type="button" onClick={onNext}>
        <ChevronUp size={17} aria-hidden="true" />查看{program === "英才班" ? program : "编程猫"}优秀学员
      </button>
    </article>
  );
}
