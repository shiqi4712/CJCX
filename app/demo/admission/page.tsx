import { AdmissionResult } from "@/components/AdmissionResult";
import { bClassName } from "@/lib/plan-journey";
import { QUERY_ENTRIES } from "@/lib/query-scope";

export default async function AdmissionDemo({ searchParams }: {
  searchParams: Promise<{ city?: string; entry?: string }>;
}) {
  const { city, entry: requested } = await searchParams;
  const local = city === "qingdao";
  const entry = typeof requested === "string" && Object.hasOwn(QUERY_ENTRIES, requested + ".bcmty.cn") ? requested : undefined;
  const scope = entry ? QUERY_ENTRIES[entry + ".bcmty.cn"] : undefined;
  return (
    <main className="result-page">
      <AdmissionResult result={{
        entry, studentId: "", studentName: "演示学员", score: "A+", courseLine: scope?.courseLine ?? "python",
        recommendedClass: bClassName(entry) ?? (entry === "tykete" || entry === "pykete" ? "科特班" : "英才班"), admissionResult: "已录取", admissionDetail: "",
        advice: "", preferredCourseTime: null, queryDate: "",
        region: local ? "山东省青岛市" : "",
        growth: local ? { month: 3, day: 15, first: 5, second: 7, third: 9 }
          : { month: 11, day: 16, first: 12, second: 2, third: 4 }
      }} />
    </main>
  );
}
