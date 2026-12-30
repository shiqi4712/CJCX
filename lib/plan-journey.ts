import { isYingcaiClass, type CoursePlanPayload } from "./course-plan-config";
import { QUERY_ENTRIES } from "./query-scope";

const V2 = ["roadmap", "talent", "showcase", "seat"] as const;
const ROCKET = ["talent", "showcase", "seat"] as const;
const STANDARD = ["roadmap", "consensus", "seat"] as const;
export type ViewId = (typeof V2 | typeof STANDARD)[number];

export function bClassName(entry?: string) {
  if (!entry?.startsWith("b")) return undefined;
  const scope = QUERY_ENTRIES[`${entry}.bcmty.cn`];
  if (!scope) return undefined;
  return scope.yingcai ? "英才班" : "科特班";
}

export function planViews({ entry, targetClass }: Pick<CoursePlanPayload, "entry" | "targetClass">): readonly ViewId[] {
  if (entry === "brocket") return ROCKET;
  // pykete is the legacy Python entry for the Kete class, but its public
  // experience is now the same Yingcai training-camp 2.0 journey.
  return entry === "pykete" || bClassName(entry) || isYingcaiClass(targetClass) ? V2 : STANDARD;
}

export function planStep(pages: readonly ViewId[], current: ViewId, step: number) {
  const index = pages.indexOf(current);
  if (index < 0 || Math.abs(step) !== 1) return;
  const destination = index + step;
  if (destination < 0 || destination >= pages.length) return "certificate";
  return pages[destination];
}

export function certificateSource(referrer: string, origin: string) {
  if (!referrer) return;
  const source = new URL(referrer);
  if (source.origin !== origin) return;
  if (["/result", "/demo/admission", "/score-generator/result", "/water-army/result"].includes(source.pathname)) {
    return source.pathname + source.search;
  }
}
