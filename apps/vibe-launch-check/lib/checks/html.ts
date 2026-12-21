/** 轻量 HTML 解析辅助(MVP 用正则分析初始 HTML,不做完整 DOM 解析) */

export function extractTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1].trim()) : null;
}

/** 提取 <meta name="..."> 或 <meta property="..."> 的 content */
export function extractMeta(html: string, key: string): string | null {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:name|property)\\s*=\\s*["']${escaped}["'][^>]*content\\s*=\\s*["']([^"']*)["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content\\s*=\\s*["']([^"']*)["'][^>]*(?:name|property)\\s*=\\s*["']${escaped}["']`,
      "i",
    ),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m) return decodeEntities(m[1].trim());
  }
  return null;
}

export function hasFaviconLink(html: string): boolean {
  return /<link[^>]+rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(html);
}

export interface ImgAltStats {
  total: number;
  withAlt: number;
}

export function imgAltStats(html: string): ImgAltStats {
  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  let withAlt = 0;
  for (const tag of imgs) {
    if (/\balt\s*=\s*["'][^"']+["']/i.test(tag)) withAlt++;
  }
  return { total: imgs.length, withAlt };
}

/** 提取页面中的链接(href),返回原始值 */
export function extractLinks(html: string): { href: string; text: string }[] {
  const results: { href: string; text: string }[] = [];
  const re = /<a\b[^>]*href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null && results.length < 300) {
    results.push({ href: m[1].trim(), text: stripTags(m[2]).trim().slice(0, 80) });
  }
  return results;
}

/** 提取 <script src> 地址 */
export function extractScriptSrcs(html: string): string[] {
  const srcs: string[] = [];
  const re = /<script\b[^>]*src\s*=\s*["']([^"']+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null && srcs.length < 50) {
    srcs.push(m[1].trim());
  }
  return srcs;
}

export function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}
