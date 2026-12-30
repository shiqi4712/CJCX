import { CoursePlanViewer } from "@/components/CoursePlanViewer";
import "../../course-plan/course-plan.css";

export const metadata = {
  title: "编程如何助力升学 · 编程猫英才班",
  robots: { index: false, follow: false }
};

export default function KetePlanDemo() {
  return <CoursePlanViewer previewTalent initialPayload={{
    student: "示例学员", courseLine: "python", targetClass: "英才班",
    growth: { month: 3, day: 15, first: 5, second: 7, third: 9 }
  }} />;
}
