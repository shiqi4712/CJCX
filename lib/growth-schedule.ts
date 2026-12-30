export type GrowthSchedule = {
  month?: number;
  day?: number;
  first?: number;
  second?: number;
  third?: number;
};

export const growthColumns = ["开营月份", "开营日", "赛考点1月份", "赛考点2月份", "赛考点3月份"];

export function readGrowthSchedule(row: Record<string, unknown>): GrowthSchedule | undefined {
  if (!growthColumns.some(key => Object.hasOwn(row, key))) return undefined;
  const [month, day, first, second, third] = growthColumns.map((key, index) => {
    const raw = String(row[key] ?? "").trim().normalize("NFKC");
    if (!raw) return undefined;
    const value = raw.replace(index === 1 ? /[日号]$/ : /月$/, "");
    const max = index === 1 ? 31 : 12;
    if (!/^\d{1,2}$/.test(value) || Number(value) < 1 || Number(value) > max) {
      throw new Error(key + "请填 1～" + max + " 的整数");
    }
    return Number(value);
  });
  if (day && (!month || day > new Date(2000, month, 0).getDate())) {
    throw new Error("请检查开营月份和开营日是否匹配");
  }
  return { month, day, first, second, third };
}
