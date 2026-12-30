import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CoursePlanViewer } from "../components/CoursePlanViewer";
import { AdmissionResult } from "../components/AdmissionResult";
import { bClassName, certificateSource, planStep, planViews } from "../lib/plan-journey";
import { queryScopeForEntry } from "../lib/query-scope";
import { getProgramQueryTitle } from "../lib/programs";

test("return navigation preserves the original certificate URL but never follows external referrers", () => {
  const origin = "https://bcmty.cn";
  for (const path of ["/result?name=test&entry=brocket", "/demo/admission?entry=bcpp", "/water-army/result?score=A%2B"]) {
    assert.equal(certificateSource(origin + path, origin), path);
  }
  assert.equal(certificateSource("https://other.example/result", origin), undefined);
  assert.equal(certificateSource(origin + "/admin", origin), undefined);
  assert.equal(certificateSource("", origin), undefined);
});

test("the certificate brackets each journey without skipping intermediate views", () => {
  for (const entry of ["brocket", "bpython", "bcpp", "pykete"]) {
    const pages = planViews({ entry, targetClass: bClassName(entry) ?? "科特班" });
    for (const [index, view] of pages.entries()) {
      assert.equal(planStep(pages, view, -1), pages[index - 1] ?? "certificate");
      assert.equal(planStep(pages, view, 1), pages[index + 1] ?? "certificate");
      assert.equal(planStep(pages, view, 0), undefined);
    }
  }
});

test("both Kete training-camp entries use the current 2.0 journey", () => {
  for (const entry of ["pykete", "tykete"]) {
    assert.deepEqual(planViews({ entry, targetClass: "科特班" }), ["roadmap", "talent", "showcase", "seat"]);
    const html = renderToStaticMarkup(createElement(CoursePlanViewer, {
      initialPayload: { entry, student: "测试学生", courseLine: entry === "tykete" ? "moon" : "python", targetClass: "科特班" }
    }));
    assert.match(html, /英才班学员能力进阶地图/);
    assert.doesNotMatch(html, /共识|感谢您.*信任编程猫的课程/);
    const talentHtml = renderToStaticMarkup(createElement(CoursePlanViewer, {
      previewTalent: true,
      initialPayload: { entry, student: "测试学生", courseLine: entry === "tykete" ? "moon" : "python", targetClass: "科特班" }
    }));
    assert.match(talentHtml, /查看英才班优秀学员/);
  }
});

test("the dated certificate labels generated metrics in the score row, not the footer", () => {
  const result = renderToStaticMarkup(createElement(AdmissionResult, {
    result: { entry: "brocket", studentId: "demo", studentName: "测试学生", score: "A+", recommendedClass: "英才班",
      admissionResult: "已录取", admissionDetail: "", advice: "", preferredCourseTime: null, queryDate: "2026年12月30日" }
  }));
  assert.match(result, /模拟得分.*能力等级.*模拟排名.*前10%/);
  assert.match(result, /<footer>.*2026年12月30日/);
  assert.doesNotMatch(result, /综合得分与排名为模拟值/);
});

test("B 2.0 retains course identity and skips the growth map only for B rocket", () => {
  for (const entry of ["bpython", "bmoon", "brocket", "bpreschool", "bhighage", "bcpp"]) {
    const { courseLine } = queryScopeForEntry(entry);
    const targetClass = entry === "bcpp" ? "科特班" : "英才班";
    assert.equal(bClassName(entry), targetClass);
    const result = renderToStaticMarkup(createElement(AdmissionResult, {
      result: { entry, courseLine, studentId: "demo", studentName: "测试学生", score: "A+", recommendedClass: targetClass,
        admissionResult: "已录取", admissionDetail: "", advice: "", preferredCourseTime: null, queryDate: "" }
    }));
    assert.match(result, /admission-header\.svg/);
    assert.ok(result.includes(targetClass));
    assert.doesNotMatch(result, /英才训练营/);
    const encoded = result.match(/course-plan#p=([\w-]+)/)?.[1];
    assert.ok(encoded);
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    assert.equal(payload.entry, entry);
    assert.equal(payload.courseLine, courseLine);
    assert.equal(payload.targetClass, targetClass);
    const html = renderToStaticMarkup(createElement(CoursePlanViewer, { initialPayload: payload }));
    const steps = ["talent", "showcase", "seat"];
    if (entry === "brocket") {
      assert.deepEqual(planViews(payload), steps);
      assert.match(result, /查看编程与升学/);
      assert.match(html, /如何助力升学/);
      assert.doesNotMatch(result + html, /查看学员成长路径|growth-map\.webp/);
    } else {
      assert.deepEqual(planViews(payload), ["roadmap", ...steps]);
      assert.match(result, /查看学员成长路径/);
      assert.ok(html.includes(targetClass + "学员能力进阶地图"));
      assert.equal(html.includes("kete-map-title.svg"), entry === "bcpp");
    }
  }
  assert.equal(planViews({entry: "yucai", targetClass: "育才班"})[0], "roadmap");
});

test("only existing training entries override the imported class as 英才训练营", () => {
  for (const entry of ["tykete", "pykete"]) {
    assert.equal(getProgramQueryTitle("科特班", entry), "英才训练营录取结果查询");
    const html = renderToStaticMarkup(createElement(AdmissionResult, {
      result: { entry, studentId: "demo", studentName: "测试学生", score: "A+", recommendedClass: "科特班",
        admissionResult: "已录取", admissionDetail: "", advice: "", preferredCourseTime: null, queryDate: "" }
    }));
    assert.match(html, /英才训练营/);
    assert.doesNotMatch(html, /英才特训营|科特班/);
  }
});

test("admitted students start on the growth map regardless of local materials", () => {
  for (const region of ["青岛市", "广东省深圳市未知区", undefined]) {
    const result = renderToStaticMarkup(createElement(AdmissionResult, {
      result: { studentId: "demo", studentName: "测试学生", score: "A+", recommendedClass: "英才班",
        admissionResult: "已录取", admissionDetail: "", advice: "", preferredCourseTime: null, queryDate: "", region }
    }));
    assert.match(result, /查看学员成长路径/);
    assert.doesNotMatch(result, /查看政策/);
    const html = renderToStaticMarkup(createElement(CoursePlanViewer, {
      initialPayload: { student: "测试学生", courseLine: "python", targetClass: "英才班", region }
    }));
    assert.match(html, /英才班学员能力进阶地图/);
    assert.doesNotMatch(html, /city-policies|政策|优秀学员|助力升学|确认时间 锁定学位/);
  }
});

test("the admissions timeline leads to the showcase and omits the policy gallery", () => {
  const html = renderToStaticMarkup(createElement(CoursePlanViewer, {
    previewTalent: true,
    initialPayload: { student: "测试学生", courseLine: "python", targetClass: "英才班" }
  }));
  assert.match(html, /小升初[\s\S]*中考[\s\S]*高考[\s\S]*查看英才班优秀学员/);
  assert.doesNotMatch(html, /city-policies|查看报考条件与政策来源|查看六个月成长路径/);
});

test("other classes still use the original course plan", () => {
  const html = renderToStaticMarkup(createElement(CoursePlanViewer, {
    initialPayload: { student: "测试学生", courseLine: "python", targetClass: "科特班", region: "青岛市" }
  }));
  assert.match(html, /六个月学习规划[\s\S]*查看上课模式/);
  assert.doesNotMatch(html, /英才班学员能力进阶地图|助力升学|优秀学员/);
});

test("missing region opens the growth map with imported months, without a policy tab", () => {
  const growth = { month: 3, day: 15, first: 5, second: 7, third: 9 };
  const html = renderToStaticMarkup(createElement(CoursePlanViewer, {
    initialPayload: { student: "测试学生", courseLine: "python", targetClass: "英才班", growth }
  }));
  assert.match(html, /开营3月15日，赛考点依次为5月、7月、9月/);
  assert.equal((html.match(/data-growth-stop=/g) ?? []).length, 5);
  assert.match(html, /英才班学员能力进阶地图/);
  assert.doesNotMatch(html, /科技特长生政策/);
  assert.doesNotMatch(html, /学员成长路径/);
  assert.doesNotMatch(html, /预约学位|bottom-action/);
  assert.doesNotMatch(html, />课程<|每个阶段学什么|水车动画演示|编程知识目标|跨学科学习|共识|查看上课模式/);
  assert.doesNotMatch(html, /政策咨询|报告章节|确认时间 锁定学位|>政策<|个性化成长路径|competition-plan-image|monthly-plan-section|plan-detail-image/);
});

test("growth map shows complete date and level labels, even with partial schedules", () => {
  function renderMap(growth: {month?: number; day?: number; first?: number}) {
    const html = renderToStaticMarkup(createElement(CoursePlanViewer, {
      initialPayload: { student: "示例", courseLine: "python", targetClass: "英才班", growth }
    }));
    return Array.from(html.matchAll(/<text [^>]*>([^<]*)<\/text>/g), match => match[1]);
  }
  assert.deepEqual(renderMap({month: 12, day: 31, first: 11}), ["12月31日", "11月", "1级", "待定", "2级", "待定"]);
  assert.equal(renderMap({month: 10})[0], "10月（日待定）");
  assert.equal(renderMap({})[0], "待定");
});
