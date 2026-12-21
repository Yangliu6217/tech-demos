import { isIP } from "node:net";

/**
 * SSRF 防护:只允许公网 http(s) 目标。
 * 纯函数部分(协议/主机名/IP 字面量判断)便于单元测试;
 * DNS 解析校验在 assertPublicDns 中单独进行。
 */

export class UnsafeUrlError extends Error {}

/** 判断 IPv4 地址是否属于私有/保留网段 */
export function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true; // 非法 IPv4 一律视为不安全
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 169 && b === 254) return true; // link-local / 云 metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 192 && b === 0) return true; // 192.0.0.0/24 + 192.0.2.0/24 文档网段
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmark
  if (a === 198 && b === 51) return true; // 198.51.100.0/24 文档网段
  if (a === 203 && b === 0) return true; // 203.0.113.0/24 文档网段
  if (a >= 224) return true; // 组播 + 保留
  return false;
}

/** 判断 IPv6 地址是否属于私有/保留网段(含 IPv4 映射地址) */
export function isPrivateIPv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === "::" || lower === "::1") return true; // unspecified / loopback
  // IPv4 映射地址:点分形式 ::ffff:127.0.0.1 或十六进制形式 ::ffff:7f00:1
  const v4Match = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (v4Match) return isPrivateIPv4(v4Match[1]);
  const v4HexMatch = lower.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (v4HexMatch) {
    const hi = parseInt(v4HexMatch[1], 16);
    const lo = parseInt(v4HexMatch[2], 16);
    return isPrivateIPv4(`${hi >> 8}.${hi & 0xff}.${lo >> 8}.${lo & 0xff}`);
  }
  if (lower.startsWith("fe80:")) return true; // link-local
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // ULA fc00::/7
  if (lower.startsWith("ff")) return true; // 组播
  if (lower.startsWith("64:ff9b")) return true; // NAT64
  if (lower.startsWith("2001:db8")) return true; // 文档网段
  return false;
}

export function isPrivateIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return isPrivateIPv4(ip);
  if (version === 6) return isPrivateIPv6(ip);
  return true; // 不是合法 IP 一律视为不安全
}

const BLOCKED_HOSTNAMES = new Set(["localhost", "localhost.localdomain", "ip6-localhost"]);

/**
 * 规范化并校验用户输入的 URL(不含 DNS 解析)。
 * - 自动补全 https://
 * - 只允许 http/https
 * - 拒绝 localhost、.local/.internal 域名、内嵌凭据、IP 字面量的私有地址
 */
export function validateTargetUrl(input: string): URL {
  const raw = input.trim();
  if (!raw) throw new UnsafeUrlError("请输入网址");
  if (raw.length > 2048) throw new UnsafeUrlError("网址过长");

  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) ? raw : `https://${raw}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    throw new UnsafeUrlError("网址格式不正确");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError(`不支持的协议 ${url.protocol} ,仅支持 http/https`);
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError("不支持带用户名密码的网址");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!hostname) throw new UnsafeUrlError("网址缺少主机名");
  if (BLOCKED_HOSTNAMES.has(hostname)) {
    throw new UnsafeUrlError("不允许检测本机地址");
  }
  if (
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".localhost")
  ) {
    throw new UnsafeUrlError("不允许检测内网域名");
  }
  if (!hostname.includes(".") && isIP(hostname) === 0) {
    throw new UnsafeUrlError("请输入完整域名");
  }
  if (isIP(hostname) !== 0 && isPrivateIp(hostname)) {
    throw new UnsafeUrlError("不允许检测内网或保留 IP 地址");
  }
  // 纯数字等非常规主机名(如 2130706433 代表 127.0.0.1)一律拒绝
  if (/^\d+$/.test(hostname) || /^0x[0-9a-f]+$/.test(hostname)) {
    throw new UnsafeUrlError("不允许使用数字形式的主机地址");
  }

  return url;
}

/** DNS 解析校验:确保域名不会解析到内网地址(服务端调用) */
export async function assertPublicDns(hostname: string): Promise<void> {
  const bare = hostname.replace(/^\[|\]$/g, "");
  if (isIP(bare) !== 0) {
    if (isPrivateIp(bare)) throw new UnsafeUrlError("不允许检测内网或保留 IP 地址");
    return;
  }
  const { lookup } = await import("node:dns/promises");
  let addresses: { address: string }[];
  try {
    addresses = await lookup(bare, { all: true, verbatim: true });
  } catch {
    throw new UnsafeUrlError(`无法解析域名 ${bare}`);
  }
  if (addresses.length === 0) {
    throw new UnsafeUrlError(`无法解析域名 ${bare}`);
  }
  for (const { address } of addresses) {
    if (isPrivateIp(address)) {
      throw new UnsafeUrlError("该域名解析到内网地址,已拒绝访问");
    }
  }
}
