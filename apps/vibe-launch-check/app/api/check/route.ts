import { NextResponse } from "next/server";
import { runAudit } from "@/lib/checks/audit";
import { UnsafeUrlError, validateTargetUrl } from "@/lib/checks/url-validation";

export const maxDuration = 60;

export async function POST(request: Request) {
  let url: string;
  try {
    const body = (await request.json()) as { url?: unknown };
    if (typeof body.url !== "string") throw new Error();
    url = body.url;
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  try {
    validateTargetUrl(url);
  } catch (e) {
    const message = e instanceof UnsafeUrlError ? e.message : "网址校验失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const report = await runAudit(url);
    return NextResponse.json(report);
  } catch (e) {
    const message =
      e instanceof UnsafeUrlError || e instanceof Error ? e.message : "检测失败,请稍后重试";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
