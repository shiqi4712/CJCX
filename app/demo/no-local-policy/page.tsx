import { CoursePlanViewer } from "@/components/CoursePlanViewer";
import "../../course-plan/course-plan.css";

export const metadata = { title: "暂无当地政策资料 · 页面预览" };

export default function NoLocalPolicyDemo() {
  return <CoursePlanViewer initialPayload={{ student: "示例学员", score: "A+", courseLine: "python", targetClass: "英才班", region: "示例地区", growth: { month: 3, day: 15, first: 5, second: 7, third: 9 }, showPrice: true }} />;
}
