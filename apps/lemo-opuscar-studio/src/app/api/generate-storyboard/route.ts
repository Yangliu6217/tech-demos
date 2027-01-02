import { NextResponse } from "next/server";
import {
  GenerateRequestError,
  completionsUrl,
  validateGenerateRequest,
} from "@/lib/api/validate-generate";
import {
  StoryboardParseError,
  buildDirectorSystemPrompt,
  parseStoryboardResponse,
} from "@/lib/storyboard/parse-openai";

export const maxDuration = 60;

function chineseUpstreamError(status: number): string {
  if (status === 401 || status === 403) return "API Key 无效或没有权限，请检查模型接口设置。";
  if (status === 404) return "接口地址不存在，请检查 Base URL 是否以 /v1 结尾。";
  if (status === 429) return "请求过于频繁，请稍后再试。";
  if (status >= 500) return "模型服务暂时不可用，请稍后重试。";
  return "模型接口返回错误，请检查设置后重试。";
}

export async function POST(request: Request) {
  let payload;
  try {
    payload = validateGenerateRequest(await request.json());
  } catch (error) {
    const message = error instanceof GenerateRequestError ? error.message : "请求格式不正确。";
    const status = error instanceof GenerateRequestError ? error.status : 400;
    return NextResponse.json({ error: message }, { status });
  }

  try {
    const response = await fetch(completionsUrl(payload.baseUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${payload.apiKey}`,
      },
      body: JSON.stringify({
        model: payload.model,
        temperature: 0.7,
        messages: [
          { role: "system", content: buildDirectorSystemPrompt() },
          {
            role: "user",
            content: `创意：${payload.idea}\n当前风格偏好：${payload.styleId ?? "由你推荐"}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: chineseUpstreamError(response.status) }, { status: 502 });
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "模型没有返回分镜内容。" }, { status: 502 });
    }

    const film = parseStoryboardResponse(content, payload.idea, payload.styleId);
    return NextResponse.json({ film, mode: "remote" });
  } catch (error) {
    if (error instanceof StoryboardParseError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    if (error instanceof Error && error.name === "TimeoutError") {
      return NextResponse.json({ error: "模型请求超时，请稍后重试。" }, { status: 504 });
    }
    return NextResponse.json({ error: "生成分镜失败，请检查网络或接口设置。" }, { status: 502 });
  }
}
