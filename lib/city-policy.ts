import catalog from "./city-policies.json";
import { isYingcaiClass, type CoursePlanPayload } from "./course-plan-config";

export function hasLocalPolicy(payload: Pick<CoursePlanPayload, "targetClass" | "region">) {
  return isYingcaiClass(payload.targetClass) && !!matchCityPolicy(payload.region);
}

type Group = { area: string; year: number; pages: { id: string; width: number; height: number }[] };
const cities: Record<string, Group[]> = catalog;

export function matchCityPolicy(region?: string) {
  if (typeof region !== "string") return null;
  const place = region.replace(/[\s·,，、/\\-]/g, "")
    .replace(/^中国/, "").replace(/^.+?(省|自治区)/, "");
  if (!place) return null;
  const city = Object.keys(cities).find(name =>
    place === name || place.startsWith(name + "市") ||
    cities[name].some(group => group.area && place === name + group.area)
  );
  if (!city) return null;
  const district = place.slice(city.length).replace(/^市/, "");
  const groups = [...cities[city]].sort((a,b) => Number(!!a.area) - Number(!!b.area) || b.year - a.year);
  const local = district && (groups.find(g => g.area === district) ??
    groups.find(g => g.area && (district.startsWith(g.area) || district === g.area.replace(/[区县市]$/, ""))));
  const selected = local || (district ? groups.find(g => !g.area) : groups[0]);
  return selected ? { city, groups, selected } : null;
}
