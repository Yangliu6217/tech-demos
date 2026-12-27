import {
  extractLinks,
  extractMeta,
  extractScriptSrcs,
  extractTitle,
  hasFaviconLink,
  imgAltStats,
  stripTags,
} from "./html";
import { scanForSecrets, type SecretFinding } from "./secrets";
import type { CheckItem, CheckReport } from "./types";
import { assertPublicDns, UnsafeUrlError, validateTargetUrl } from "./url-validation";

const UA =
  "Mozilla/5.0 (compatible; VibeLaunchCheck/0.1; +https://github.com/vibe-launch-check)";

const MAIN_TIMEOUT_MS = 10_000;
const SUB_TIMEOUT_MS = 5_000;
const MAX_BODY_BYTES = 3 * 1024 * 1024; // 单个响应最多读 3MB
const MAX_REDIRECTS = 5;
const MAX_JS_SAMPLES = 3;
const MAX_LINK_SAMPLES = 8;

interface FetchResult {
  ok: boolean;
  status: number;
  finalUrl: string;
  body: string;
  bytes: number;
  durationMs: number;
  contentType: string;
  error?: string;
}

/** 带 SSRF 校验与手动重定向跟随的安全 fetch */
async function safeFetch(
  rawUrl: string,
  opts: { timeoutMs?: number; method?: string; readBody?: boolean } = {},
): Promise<FetchResult> {
  const { timeoutMs = SUB_TIMEOUT_MS, method = "GET", readBody = true } = opts;
  const started = Date.now();
  let current = rawUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let url: URL;
    try {
      url = validateTargetUrl(current);
      await assertPublicDns(url.hostname);
    } catch (e) {
      return {
        ok: false,
        status: 0,
        finalUrl: current,
        body: "",
        bytes: 0,
        durationMs: Date.now() - started,
        contentType: "",
        error: e instanceof UnsafeUrlError ? e.message : "地址校验失败",
      };
    }

    let res: Response;
    try {
      res = await fetch(url.toString(), {
        method,
        redirect: "manual",
        headers: {
          "user-agent": UA,
          accept: "text/html,application/xhtml+xml,*/*;q=0.8",
          "accept-language": "zh-CN,zh;q=0.9,en;q=0.8",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (e) {
      const msg = e instanceof Error && e.name === "TimeoutError" ? "请求超时" : "连接失败";
      return {
        ok: false,
        status: 0,
        finalUrl: url.toString(),
        body: "",
        bytes: 0,
        durationMs: Date.now() - started,
        contentType: "",
        error: msg,
      };
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      res.body?.cancel().catch(() => {});
      if (!location || hop === MAX_REDIRECTS) {
        return {
          ok: false,
          status: res.status,
          finalUrl: url.toString(),
          body: "",
          bytes: 0,
          durationMs: Date.now() - started,
          contentType: "",
          error: "重定向次数过多或缺少 Location",
        };
      }
      current = new URL(location, url).toString();
      continue;
    }

    let body = "";
    let bytes = 0;
    if (readBody && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8", { fatal: false });
      try {
        while (bytes < MAX_BODY_BYTES) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          body += decoder.decode(value, { stream: true });
        }
      } catch {
        // 读取中断时使用已读部分
      } finally {
        reader.cancel().catch(() => {});
      }
    } else {
      res.body?.cancel().catch(() => {});
    }

    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      finalUrl: url.toString(),
      body,
      bytes,
      durationMs: Date.now() - started,
      contentType: res.headers.get("content-type") ?? "",
    };
  }

  throw new Error("unreachable");
}

function item(partial: CheckItem): CheckItem {
  return partial;
}

function resolveUrl(href: string, base: string): string | null {
  try {
    return new URL(href, base).toString();
  } catch {
    return null;
  }
}

const ANALYTICS_SIGNATURES: { name: string; pattern: RegExp }[] = [
  { name: "Google Analytics / gtag", pattern: /googletagmanager\.com|google-analytics\.com|gtag\(/i },
  { name: "百度统计", pattern: /hm\.baidu\.com/i },
  { name: "Plausible", pattern: /plausible\.io\/js/i },
  { name: "Umami", pattern: /umami/i },
  { name: "PostHog", pattern: /posthog/i },
  { name: "Microsoft Clarity", pattern: /clarity\.ms/i },
  { name: "Matomo", pattern: /matomo|piwik/i },
  { name: "Vercel Analytics", pattern: /va\.vercel-scripts\.com|\/_vercel\/insights/i },
  { name: "Cloudflare Analytics", pattern: /static\.cloudflareinsights\.com/i },
];

const PRIVACY_PATTERNS = /隐私|privacy/i;
const TERMS_PATTERNS = /条款|协议|terms|legal|服务协议/i;

/** 执行完整审计。调用前 URL 已通过 validateTargetUrl。 */
export async function runAudit(inputUrl: string): Promise<CheckReport> {
  const startedAt = Date.now();
  const normalized = validateTargetUrl(inputUrl);
  await assertPublicDns(normalized.hostname);

  const main = await safeFetch(normalized.toString(), { timeoutMs: MAIN_TIMEOUT_MS });
  if (main.status === 0 || (!main.ok && !main.body)) {
    throw new Error(main.error ? `无法访问该网址:${main.error}` : `无法访问该网址(HTTP ${main.status})`);
  }

  const html = main.body;
  const finalUrl = new URL(main.finalUrl);
  const origin = finalUrl.origin;
  const items: CheckItem[] = [];

  // ---------- 安全与合规 ----------
  const isHttps = finalUrl.protocol === "https:";
  items.push(
    item({
      id: "https",
      category: "security",
      label: "HTTPS 加密",
      status: isHttps ? "pass" : "fail",
      evidence: isHttps ? `最终地址为 ${finalUrl.origin},已启用 HTTPS` : `最终地址 ${finalUrl.origin} 仍为明文 HTTP`,
      tip: isHttps ? "" : "为域名配置 TLS 证书(Vercel/Netlify/Cloudflare 均免费),并将 HTTP 301 到 HTTPS。",
    }),
  );

  // 密钥扫描:HTML + 抽样同源 JS
  const findings: SecretFinding[] = scanForSecrets(html, "页面 HTML");
  const scriptSrcs = extractScriptSrcs(html)
    .map((src) => resolveUrl(src, main.finalUrl))
    .filter((u): u is string => !!u)
    .filter((u) => {
      try {
        return new URL(u).origin === origin;
      } catch {
        return false;
      }
    })
    .slice(0, MAX_JS_SAMPLES);

  const jsResults = await Promise.all(scriptSrcs.map((src) => safeFetch(src)));
  jsResults.forEach((res, i) => {
    if (res.ok && res.body) {
      const name = scriptSrcs[i].split("/").pop()?.split("?")[0] ?? "script.js";
      findings.push(...scanForSecrets(res.body, `JS 文件 ${name}`));
    }
  });

  items.push(
    item({
      id: "secrets",
      category: "security",
      label: "API 密钥 / 敏感信息泄露",
      status: findings.length > 0 ? "fail" : "pass",
      evidence:
        findings.length > 0
          ? findings
              .slice(0, 5)
              .map((f) => `${f.label}: ${f.redacted} — 来源: ${f.source}`)
              .join(";")
          : `已扫描页面 HTML 及 ${jsResults.filter((r) => r.ok).length} 个同源 JS 文件,未发现已知密钥特征`,
      tip:
        findings.length > 0
          ? "立即吊销并更换泄露的密钥!把密钥移到服务端环境变量,前端永远不要内联 Secret Key。"
          : "",
    }),
  );

  // 隐私 / 条款链接提示
  const links = extractLinks(html);
  const hasPrivacy = links.some((l) => PRIVACY_PATTERNS.test(l.text) || PRIVACY_PATTERNS.test(l.href));
  const hasTerms = links.some((l) => TERMS_PATTERNS.test(l.text) || TERMS_PATTERNS.test(l.href));
  items.push(
    item({
      id: "privacy-links",
      category: "security",
      label: "隐私政策 / 服务条款链接",
      status: hasPrivacy && hasTerms ? "pass" : hasPrivacy || hasTerms ? "warn" : "warn",
      evidence:
        hasPrivacy && hasTerms
          ? "页面中同时检测到隐私政策与条款相关链接"
          : hasPrivacy
            ? "检测到隐私政策链接,未发现服务条款链接"
            : hasTerms
              ? "检测到条款链接,未发现隐私政策链接"
              : "未在页面中检测到隐私政策或服务条款链接",
      tip:
        hasPrivacy && hasTerms
          ? "请在下方人工清单中确认条款内容的完整性。"
          : "在页脚加上隐私政策与服务条款页面链接,收集任何用户数据时这是合规底线。",
    }),
  );

  // ---------- SEO 与分享 ----------
  const title = extractTitle(html);
  const description = extractMeta(html, "description");
  let titleStatus: CheckItem["status"] = "pass";
  const titleEvidence: string[] = [];
  if (!title) {
    titleStatus = "fail";
    titleEvidence.push("缺少 <title>");
  } else {
    titleEvidence.push(`标题「${title.slice(0, 40)}${title.length > 40 ? "…" : ""}」(${title.length} 字符)`);
    if (title.length < 5 || title.length > 60) titleStatus = "warn";
  }
  if (!description) {
    titleStatus = titleStatus === "fail" ? "fail" : "warn";
    titleEvidence.push("缺少 meta description");
  } else {
    titleEvidence.push(`描述 ${description.length} 字符`);
    if (description.length < 30 || description.length > 200) {
      if (titleStatus === "pass") titleStatus = "warn";
    }
  }
  items.push(
    item({
      id: "title-desc",
      category: "seo",
      label: "页面标题与描述",
      status: titleStatus,
      evidence: titleEvidence.join(";"),
      tip:
        titleStatus === "pass"
          ? ""
          : "补全 <title>(5–60 字符)和 <meta name=\"description\">(30–200 字符),这是搜索结果的门面。",
    }),
  );

  const ogTitle = extractMeta(html, "og:title");
  const ogDesc = extractMeta(html, "og:description");
  const ogImage = extractMeta(html, "og:image");
  const twitterCard = extractMeta(html, "twitter:card");
  const ogMissing = [
    !ogTitle && "og:title",
    !ogDesc && "og:description",
    !ogImage && "og:image",
    !twitterCard && "twitter:card",
  ].filter(Boolean) as string[];
  items.push(
    item({
      id: "social-share",
      category: "seo",
      label: "社交分享预览 (OG / Twitter Card)",
      status: ogMissing.length === 0 ? "pass" : ogMissing.length >= 3 ? "fail" : "warn",
      evidence:
        ogMissing.length === 0
          ? "og:title / og:description / og:image / twitter:card 全部就绪"
          : `缺少 ${ogMissing.join(", ")}`,
      tip:
        ogMissing.length === 0
          ? ""
          : "补全 Open Graph 与 twitter:card 标签,否则分享到微信 / X / Slack 时只有一条裸链接。",
    }),
  );

  // favicon、robots、sitemap、404 并行检测
  const faviconInHtml = hasFaviconLink(html);
  const randomPath = `/vlc-missing-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const [faviconRes, robotsRes, sitemapRes, notFoundRes] = await Promise.all([
    faviconInHtml
      ? Promise.resolve(null)
      : safeFetch(`${origin}/favicon.ico`, { readBody: false }),
    safeFetch(`${origin}/robots.txt`),
    safeFetch(`${origin}/sitemap.xml`, { readBody: false }),
    safeFetch(`${origin}${randomPath}`),
  ]);

  const faviconOk = faviconInHtml || (faviconRes?.ok ?? false);
  items.push(
    item({
      id: "favicon",
      category: "seo",
      label: "网站图标 (Favicon)",
      status: faviconOk ? "pass" : "warn",
      evidence: faviconInHtml
        ? "HTML 中声明了 <link rel=\"icon\">"
        : faviconOk
          ? "/favicon.ico 可访问"
          : "未声明 icon 且 /favicon.ico 不可访问",
      tip: faviconOk ? "" : "加一个 favicon,浏览器标签页里的空白图标会显得很不专业。",
    }),
  );

  const robotsOk = robotsRes.ok && !/<html/i.test(robotsRes.body.slice(0, 500));
  const sitemapInRobots = robotsOk && /sitemap\s*:/i.test(robotsRes.body);
  const sitemapOk = sitemapRes.ok || sitemapInRobots;
  items.push(
    item({
      id: "robots-sitemap",
      category: "seo",
      label: "robots.txt 与 sitemap.xml",
      status: robotsOk && sitemapOk ? "pass" : robotsOk || sitemapOk ? "warn" : "fail",
      evidence: `robots.txt ${robotsOk ? "正常" : `异常 (HTTP ${robotsRes.status || "无法访问"})`};sitemap ${
        sitemapOk ? (sitemapRes.ok ? "正常" : "已在 robots.txt 中声明") : `异常 (HTTP ${sitemapRes.status || "无法访问"})`
      }`,
      tip:
        robotsOk && sitemapOk
          ? ""
          : "提供 robots.txt 与 sitemap.xml 并在 Google Search Console 提交,让搜索引擎尽快收录。",
    }),
  );

  // ---------- 体验与性能 ----------
  const viewport = extractMeta(html, "viewport");
  items.push(
    item({
      id: "viewport",
      category: "experience",
      label: "移动端 viewport 标签",
      status: viewport ? "pass" : "fail",
      evidence: viewport ? `viewport="${viewport.slice(0, 60)}"` : "缺少 <meta name=\"viewport\">",
      tip: viewport ? "" : '加上 <meta name="viewport" content="width=device-width, initial-scale=1">,否则手机上会缩成一团。',
    }),
  );

  const timeMs = main.durationMs;
  const weightKb = Math.round(main.bytes / 1024);
  const timeStatus = timeMs <= 1000 ? "pass" : timeMs <= 2500 ? "warn" : "fail";
  const weightStatus = weightKb <= 500 ? "pass" : weightKb <= 1500 ? "warn" : "fail";
  const perfStatus = timeStatus === "fail" || weightStatus === "fail" ? "fail" : timeStatus === "warn" || weightStatus === "warn" ? "warn" : "pass";
  items.push(
    item({
      id: "performance",
      category: "experience",
      label: "首屏响应时间与页面体积",
      status: perfStatus,
      evidence: `初始 HTML 响应 ${timeMs}ms,体积 ${weightKb}KB${main.bytes >= MAX_BODY_BYTES ? "(超过 3MB 采样上限)" : ""}`,
      tip:
        perfStatus === "pass"
          ? ""
          : "目标:HTML 响应 ≤1s、体积 ≤500KB。启用 CDN / 压缩,把大依赖改为按需加载。",
    }),
  );

  const altStats = imgAltStats(html);
  const altRatio = altStats.total === 0 ? 1 : altStats.withAlt / altStats.total;
  items.push(
    item({
      id: "img-alt",
      category: "experience",
      label: "图片 alt 属性覆盖率",
      status: altStats.total === 0 ? "pass" : altRatio >= 0.9 ? "pass" : altRatio >= 0.5 ? "warn" : "fail",
      evidence:
        altStats.total === 0
          ? "初始 HTML 中未发现 <img> 标签"
          : `${altStats.total} 张图片中 ${altStats.withAlt} 张有 alt(${Math.round(altRatio * 100)}%)`,
      tip: altRatio >= 0.9 ? "" : "为每张有意义的图片写 alt 描述,既利于 SEO 也照顾读屏用户。",
    }),
  );

  // 抽样死链检测
  const candidateLinks = Array.from(
    new Set(
      links
        .map((l) => resolveUrl(l.href, main.finalUrl))
        .filter((u): u is string => !!u && /^https?:/i.test(u))
        .filter((u) => u !== main.finalUrl),
    ),
  ).slice(0, MAX_LINK_SAMPLES);

  const linkResults = await Promise.all(
    candidateLinks.map(async (link) => {
      let res = await safeFetch(link, { method: "HEAD", readBody: false, timeoutMs: 4000 });
      if (!res.ok && (res.status === 405 || res.status === 403 || res.status === 0)) {
        res = await safeFetch(link, { method: "GET", readBody: false, timeoutMs: 4000 });
      }
      return { link, ok: res.ok || (res.status >= 200 && res.status < 400), status: res.status, error: res.error };
    }),
  );
  const broken = linkResults.filter((r) => !r.ok && !r.error?.includes("内网"));
  items.push(
    item({
      id: "broken-links",
      category: "experience",
      label: `死链抽查(抽样 ${linkResults.length} 条)`,
      status: linkResults.length === 0 ? "warn" : broken.length === 0 ? "pass" : broken.length <= 1 ? "warn" : "fail",
      evidence:
        linkResults.length === 0
          ? "页面中没有可抽查的站内外链接"
          : broken.length === 0
            ? `抽查 ${linkResults.length} 条链接全部可访问`
            : broken
                .slice(0, 3)
                .map((b) => `${b.link.slice(0, 60)} → ${b.status ? `HTTP ${b.status}` : b.error}`)
                .join(";"),
      tip: broken.length === 0 ? "" : "修复或移除失效链接,死链会同时伤害用户信任和搜索排名。",
    }),
  );

  // 自定义 404
  const nf = notFoundRes;
  const nfTextLen = stripTags(nf.body).length;
  let nfStatus: CheckItem["status"];
  let nfEvidence: string;
  if (nf.status === 404) {
    const helpful = nfTextLen > 150 || /返回|首页|home|back|404/i.test(nf.body);
    nfStatus = helpful ? "pass" : "warn";
    nfEvidence = helpful
      ? `随机路径正确返回 HTTP 404,且页面包含引导内容(约 ${nfTextLen} 字符)`
      : "返回了 HTTP 404,但页面内容过于简陋(疑似服务器默认页)";
  } else if (nf.status === 200) {
    nfStatus = "warn";
    nfEvidence = "随机不存在的路径返回了 HTTP 200(软 404),搜索引擎可能误收录";
  } else {
    nfStatus = "warn";
    nfEvidence = nf.status ? `随机路径返回 HTTP ${nf.status}` : `无法完成 404 检测(${nf.error ?? "未知错误"})`;
  }
  items.push(
    item({
      id: "custom-404",
      category: "experience",
      label: "自定义 404 页面",
      status: nfStatus,
      evidence: nfEvidence,
      tip: nfStatus === "pass" ? "" : "做一个带「返回首页」链接的 404 页,并确保返回真实的 404 状态码。",
    }),
  );

  // ---------- 转化与细节 ----------
  const analyticsHits = ANALYTICS_SIGNATURES.filter((sig) => sig.pattern.test(html)).map((s) => s.name);
  items.push(
    item({
      id: "analytics",
      category: "conversion",
      label: "访问统计脚本",
      status: analyticsHits.length > 0 ? "pass" : "warn",
      evidence:
        analyticsHits.length > 0
          ? `检测到:${analyticsHits.join(", ")}`
          : "未检测到常见统计脚本(GA / 百度统计 / Plausible / Umami 等)",
      tip:
        analyticsHits.length > 0
          ? ""
          : "接入一个轻量统计(如 Plausible / Umami / GA4),否则上线后你不知道有没有人来。",
    }),
  );

  return {
    inputUrl: normalized.toString(),
    finalUrl: main.finalUrl,
    checkedAt: new Date().toISOString(),
    durationMs: Date.now() - startedAt,
    items,
  };
}
