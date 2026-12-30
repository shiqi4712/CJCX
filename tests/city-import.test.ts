import assert from "node:assert/strict";
import test from "node:test";
import { matchCityPolicy } from "../lib/city-policy";
import { toStudentRows, validateStudentSheetRows } from "../lib/sheets";
import catalog from "../lib/city-policies.json";
import { existsSync } from "node:fs";

test("import parses growth dates and checks calendar limits", () => {
  const row = { 学生姓名: "测试学生", 成绩: "A+", 开营月份: "3月", 开营日: 15, 赛考点1月份: "05", 赛考点2月份: 7, 赛考点3月份: 9 };
  const [student] = toStudentRows([row]);
  assert.deepEqual(student.growth, {month:3, day:15, first:5, second:7, third:9});
  assert.equal(validateStudentSheetRows([{...row, 开营月份: 2, 开营日: 30}]).length, 1);
  assert.equal(validateStudentSheetRows([{...row, 赛考点2月份: 13}]).length, 1);
});

test("city import preserves district information independently of the viewer", () => {
  const [row] = toStudentRows([{ 学生姓名: "示例", 成绩: "A+", 城市: "广东省深圳市南山区" }]);
  const match = matchCityPolicy(row.region)!;
  assert.equal(match.selected.area, "南山区");
  assert.equal(match.selected.year, 2026);
  assert.equal(matchCityPolicy("深圳")?.city, "深圳");
  assert.equal(matchCityPolicy("广东省 广州市")?.selected.area, "");
  assert.equal(matchCityPolicy("山东省青岛市市北区")?.selected.area, "市北区");
  assert.equal(matchCityPolicy("广东省"), null);
});

test("every policy city resolves and each published page has preview and full images", () => {
  for (const [city, groups] of Object.entries(catalog)) {
    assert.equal(matchCityPolicy(city + "市")?.city, city);
    for (const group of groups) {
      assert.equal(matchCityPolicy(city + "市" + group.area)?.selected.area, group.area);
      for (const page of group.pages) {
        for (const suffix of ["", "-hd"]) assert.ok(existsSync("public/city-policies/" + page.id + suffix + ".webp"));
      }
    }
  }
});
