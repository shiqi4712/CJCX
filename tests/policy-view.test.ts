import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PolicyView } from "../components/CoursePlanViewer";

test("Qingdao shows local school references and official sources", () => {
  const html = renderToStaticMarkup(createElement(PolicyView, {
    payload: { student: "示例学员", courseLine: "python", region: "山东省青岛市", targetClass: "英才班" },
    onBack() {}, onNext() {}
  }));
  assert.match(html, /青岛二中/);
  assert.match(html, /青岛三十九中/);
  assert.match(html, /青岛五十八中/);
  assert.equal((html.match(/<details/g) ?? []).length, 3);
  assert.equal((html.match(/https:\/\/www.qingdao.gov.cn/g) ?? []).length, 3);
  assert.match(html, /查看孩子的6个月培养规划/);
  assert.match(html, /并非学校招生条件/);
  assert.match(html, /信息学奥赛（NOI）/);
  assert.match(html, /水下机器人/);
  assert.match(html, /FRC机器人/);
  assert.match(html, /历史资料摘读/);
  assert.match(html, /英才班与科特方向的连接/);
  assert.match(html, /不是学校认定的科技特长生资格/);
  assert.match(html, /2023、2024年信息/);
  assert.doesNotMatch(html, /335分|254分|92%|90%/);
  assert.doesNotMatch(html, /<select|<input|当地具体政策资料待补充/);
});

test("missing region shows consultation copy and an action to continue to the plan", () => {
  const html = renderToStaticMarkup(createElement(PolicyView, {
    payload: { student: "测试学生", courseLine: "python", targetClass: "英才班" },
    onBack() {}, onNext() {}
  }));
  assert.match(html, /编程特长可助力科技特长生升学，为孩子开辟多元升学路径/);
  assert.match(html, /各地政策差异较大且动态调整/);
  assert.match(html, /联系老师一对一咨询/);
  assert.match(html, /查看六个月培养规划/);
  assert.doesNotMatch(html, /归属地区：/);
});

test("region from the student record is displayed without inventing local policy", () => {
  const html = renderToStaticMarkup(createElement(PolicyView, {
    payload: { student: "测试学生", courseLine: "python", region: "广东省深圳市", targetClass: "英才班" },
    onBack() {}, onNext() {}
  }));
  assert.match(html, /广东省深圳市政策咨询/);
  assert.match(html, /当地具体政策资料待补充/);
  assert.doesNotMatch(html, /<select|<input/);
});
