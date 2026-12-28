"use client";

import { ArrowLeft, ArrowRight, ExternalLink, MapPin, Sparkles } from "lucide-react";

const schools = [
  { name: "青岛二中", tag: "信息学与人工智能", text: "从编程算法，到人工智能探索", topics: ["信息学奥赛（NOI）", "人工智能", "量子信息"], practice: "资料提及 C++ 编程、算法与组合数学，以及科技问题论述。", connection: "编程关联：算法思维、数学基础与科技表达。", detail: "2026年自主招生方案设置国防科技育英班。报考范围、应届生要求与选拔安排，请以学校当年方案为准。", source: "10556675" },
  { name: "青岛三十九中", tag: "海洋科技与机器人", text: "用编程理解海洋，驱动真实项目", topics: ["水下机器人", "卫星遥感应用", "3D生物打印"], practice: "资料提及水下机器人目标识别、遥感图像数据分析，以及海洋科技作品。", connection: "编程关联：机器人控制、数据分析与项目实践。", detail: "2026年自主招生方案面向符合条件的初中毕业生，关注学生综合素质与创新潜质。具体报名条件和选拔方式，请查看官方方案。", source: "10556681" },
  { name: "青岛五十八中", tag: "机器人与智慧城市", text: "把代码变成能运行的创新方案", topics: ["FRC机器人", "无人机集群算法", "智慧城市"], practice: "资料提及机器人自动投篮系统调试，以及未来社区物联网系统设计。", connection: "编程关联：自动控制、算法应用与系统设计。", detail: "2026年方案包含自招班、生命科学实验班与强基班等培养方向，综合测试关注科学素养、科学思维和实践创新等能力。不同班型要求有所区别。", source: "10556778" }
];

export function QingdaoPolicy({ student, onBack, onNext }: { student: string; onBack: () => void; onNext: () => void }) {
  return (
    <section className="qd-policy">
      <div className="qd-location"><span><MapPin size={14} /> 山东 · 青岛</span><span>2026 政策参考</span></div>
      <header className="qd-hero">
        <p className="qd-kicker">英才班培养 · 科技特长方向</p>
        <h1>从英才班出发<br />积累孩子的<span>科创竞争力</span></h1>
        <p className="qd-hero-copy">为{student}连接当下学习与科特方向，<br />从编程基础，走向项目实践与创新表达。</p>
        <div className="qd-orbit" aria-hidden="true"><span>探索</span><b>科创<br />成长力</b><span>创造</span></div>
        <div className="qd-hero-footer"><Sparkles size={15} /> 从兴趣出发，把能力一步步积累起来</div>
      </header>

      <section className="qd-section">
        <div className="qd-section-label">01 / 看见本地机会</div>
        <h2>编程与科创，可以走向哪些方向？</h2>
        <p className="qd-intro">从本地学校资料中，看看编程能力如何与信息学、机器人和科技创新相连接。</p>
        <p className="qd-material-note">历史资料摘读 · 以下方向提炼自青岛升学参考资料，含2023、2024年信息，具体项目与要求需按当年官方公告核实。</p>
        <div className="qd-schools">
          {schools.map((school, index) => <article className="qd-school qd-school--material" key={school.name}>
            <div className="qd-school-heading"><span className="qd-school-number">0{index + 1}</span><div className="qd-school-title"><strong>{school.name}</strong><small>{school.tag}</small><span>{school.text}</span></div></div>
            <div className="qd-topics">{school.topics.map((topic) => <span key={topic}>{topic}</span>)}</div>
            <p className="qd-practice">{school.practice}</p>
            <p className="qd-connection">{school.connection}</p>
            <details className="qd-official"><summary>查看2026年官方方案参考 <span className="qd-expand" aria-hidden="true">+</span></summary><div className="qd-school-detail"><p>{school.detail}</p><a href={`https://www.qingdao.gov.cn/ywdt/zwzl/gkzs/gzjdygzxxzs/202604/t20260410_${school.source}.shtml`} target="_blank" rel="noreferrer">打开官方招生方案 <ExternalLink size={13} /></a></div></details>
          </article>)}
        </div>
        <p className="qd-source-note">科创方向与实践示例来源于历史升学参考资料；“编程关联”为学习解读，不代表招生条件。展开部分另列2026年官方方案参考，两者不作等同。2027年及以后请以当年公告为准。</p>
      </section>

      <aside className="qd-insight"><span>英才班与科特方向的连接</span><h2>英才班的学习，<br />如何为科特方向做准备？</h2><p>信息学、机器人与科技创新，涉及编程、逻辑和实践能力。英才班的培养规划，可以围绕这些能力安排学习目标，让兴趣逐步转化为项目经验与作品积累。</p><div className="qd-class-bridge"><span>英才班学习</span><ArrowRight size={14} /><span>科创能力积累</span><ArrowRight size={14} /><span>探索科特方向</span></div><small>这是培养方向的衔接建议。英才班属于课程班型，不是学校认定的科技特长生资格，也不承诺升学录取。</small></aside>

      <section className="qd-section qd-prepare">
        <div className="qd-section-label">02 / 从现在开始准备</div>
        <h2>英才班培养，落到三个能力目标</h2>
        <p className="qd-intro">以下为学习建议，并非学校招生条件。</p>
        <ol className="qd-steps">
          <li><span>1</span><div><h3>打牢编程与逻辑基础</h3><p>理解知识、主动思考，建立持续学习的习惯。</p></div></li>
          <li><span>2</span><div><h3>完成属于自己的项目</h3><p>把想法变成作品，练习解决真实问题。</p></div></li>
          <li><span>3</span><div><h3>学会展示与复盘</h3><p>讲清创作过程，记录作品与每一次进步。</p></div></li>
        </ol>
      </section>

      <section className="qd-next"><span>03 / 孩子的下一步</span><h2>科特方向有目标，<br />英才培养有规划。</h2><p>查看编程猫为孩子准备的英才班六个月培养规划，<br />把编程、实践与表达目标落实到每一个阶段。</p><small>具体升学资格与路径，建议结合孩子学段联系老师一对一咨询。课程录取结果不代表取得学校招生资格。</small></section>
      <div className="qd-actions"><button className="qd-back" onClick={onBack} type="button" aria-label="返回录取结果"><ArrowLeft size={19} /></button><button className="qd-primary" type="button" onClick={onNext}>查看孩子的6个月培养规划 <ArrowRight size={17} /></button></div>
    </section>
  );
}
