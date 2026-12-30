import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { archiveUploadedFile } from "@/lib/blob-storage";
import { isSheetFile, parseSheetFile, toStudentRows, validateStudentSheetRows } from "@/lib/sheets";
import { importStudents } from "@/lib/store";
import { importResponse } from "@/lib/import-response";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const session = await requireSession("admin");
    if (!session) {
      return NextResponse.json({ message: "无管理员权限" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!isSheetFile(file)) {
      return NextResponse.json({ message: "请上传学生成绩表" }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: "文件不能超过 5MB" }, { status: 400 });
    }

    const parsedRows = await parseSheetFile(file);
    const issues = validateStudentSheetRows(parsedRows);
    if (issues.length > 0) {
      const details = issues.slice(0, 20).map((issue) => `第${issue.row}行${issue.message}`).join("；");
      const suffix = issues.length > 20 ? `；另有 ${issues.length - 20} 行未展示` : "";
      return NextResponse.json({ message: `成绩表校验失败：${details}${suffix}` }, { status: 400 });
    }
    const rows = toStudentRows(parsedRows);
    if (rows.length === 0) {
      return NextResponse.json(
        {
          message:
            "表头为：学生姓名、成绩、老师姓名、班级类型、课线、战区、地区、综合得分、开营月份、开营日、赛考点1月份、赛考点2月份、赛考点3月份。学生姓名和成绩必填；综合得分选填；地区选填，建议填写到城市。课线可填 Python、探月、小火箭、幼儿、低龄、高龄或 C++。低龄和高龄入口分别填低龄、高龄；英才班课线的班级类型请填写英才班。"
        },
        { status: 400 }
      );
    }

    return importResponse(async () => {
      const result = await importStudents(rows);
      let archiveWarning: string | undefined;
      try {
        await archiveUploadedFile("imports/students", file);
      } catch {
        archiveWarning = "成绩已导入，但原文件备份失败";
      }
      return { ...result, archiveWarning };
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "学生成绩导入失败" },
      { status: 400 }
    );
  }
}
