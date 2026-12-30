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
  return bClassName(entry) || isYingcaiClass(targetClass) ? V2 : STANDARD;
}
