import { isStyleId, type StyleId } from "@/lib/storyboard/types";

export interface GenerateStoryboardRequest {
  idea: string;
  styleId?: StyleId;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export class GenerateRequestError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "GenerateRequestError";
    this.status = status;
  }
}

function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  );
}

export function validateGenerateRequest(body: unknown): GenerateStoryboardRequest {
  if (!body || typeof body !== "object") {
    throw new GenerateRequestError("请求格式不正确。");
  }
  const input = body as Record<string, unknown>;
  const idea = typeof input.idea === "string" ? input.idea.trim() : "";
  const baseUrl = typeof input.baseUrl === "string" ? input.baseUrl.trim().replace(/\/$/, "") : "";
  const apiKey = typeof input.apiKey === "string" ? input.apiKey.trim() : "";
  const model = typeof input.model === "string" ? input.model.trim() : "";
  const styleId = isStyleId(input.styleId) ? input.styleId : undefined;

  if (!idea) throw new GenerateRequestError("请先写一句创意。");
  if (!apiKey) throw new GenerateRequestError("尚未配置 API Key。");
  if (!baseUrl) throw new GenerateRequestError("请填写 Base URL。");
  if (!model) throw new GenerateRequestError("请填写模型名称。");

  let url: URL;
  try {
    url = new URL(baseUrl);
  } catch {
    throw new GenerateRequestError("Base URL 不是合法地址。");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new GenerateRequestError("Base URL 只支持 http 或 https。");
  }
  if (isPrivateHost(url.hostname) && url.protocol !== "http:") {
    throw new GenerateRequestError("出于安全考虑，不能请求该地址。");
  }
  if (isPrivateHost(url.hostname)) {
    throw new GenerateRequestError("出于安全考虑，不能请求内网地址。");
  }

  return { idea, styleId, baseUrl, apiKey, model };
}

export function completionsUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/$/, "")}/chat/completions`;
}
