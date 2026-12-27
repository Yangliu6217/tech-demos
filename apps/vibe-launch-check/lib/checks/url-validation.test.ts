import { describe, expect, test } from "bun:test";
import { isPrivateIp, UnsafeUrlError, validateTargetUrl } from "./url-validation";

describe("validateTargetUrl", () => {
  test("接受标准 https 网址", () => {
    expect(validateTargetUrl("https://example.com").href).toBe("https://example.com/");
  });

  test("接受 http 网址与路径", () => {
    expect(validateTargetUrl("http://example.com/path?q=1").href).toBe(
      "http://example.com/path?q=1",
    );
  });

  test("没有协议时自动补全 https", () => {
    expect(validateTargetUrl("example.com").href).toBe("https://example.com/");
  });

  test("去除首尾空白", () => {
    expect(validateTargetUrl("  example.com  ").href).toBe("https://example.com/");
  });

  test.each(["", "   ", "not a url", "https://"])("拒绝非法输入 %j", (input) => {
    expect(() => validateTargetUrl(input)).toThrow(UnsafeUrlError);
  });

  test.each([
    "ftp://example.com",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "gopher://example.com",
    "data:text/html,hi",
  ])("拒绝非 http(s) 协议 %s", (input) => {
    expect(() => validateTargetUrl(input)).toThrow(UnsafeUrlError);
  });

  test.each([
    "http://localhost",
    "http://localhost:3000",
    "https://LOCALHOST",
    "http://foo.localhost",
    "http://router.local",
    "http://db.internal",
  ])("拒绝本机与内网域名 %s", (input) => {
    expect(() => validateTargetUrl(input)).toThrow(UnsafeUrlError);
  });

  test.each([
    "http://127.0.0.1",
    "http://127.1.2.3:8080",
    "http://0.0.0.0",
    "http://10.0.0.5",
    "http://172.16.0.1",
    "http://172.31.255.254",
    "http://192.168.1.1",
    "http://169.254.169.254", // 云厂商 metadata
    "http://100.64.1.1",
    "http://[::1]",
    "http://[fe80::1]",
    "http://[fd00::1]",
    "http://[::ffff:127.0.0.1]",
  ])("拒绝私有/保留 IP %s", (input) => {
    expect(() => validateTargetUrl(input)).toThrow(UnsafeUrlError);
  });

  test("拒绝十进制形式的 IP(2130706433 = 127.0.0.1)", () => {
    expect(() => validateTargetUrl("http://2130706433")).toThrow(UnsafeUrlError);
  });

  test("拒绝带用户名密码的网址", () => {
    expect(() => validateTargetUrl("https://user:pass@example.com")).toThrow(UnsafeUrlError);
  });

  test("允许公网 IP 字面量", () => {
    expect(validateTargetUrl("http://93.184.216.34").hostname).toBe("93.184.216.34");
  });
});

describe("isPrivateIp", () => {
  test.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.20.0.1",
    "192.168.0.1",
    "169.254.169.254",
    "0.0.0.0",
    "100.100.1.1",
    "224.0.0.1",
    "::1",
    "fe80::abcd",
    "fd12::1",
    "::ffff:192.168.1.1",
  ])("%s 是私有/保留地址", (ip) => {
    expect(isPrivateIp(ip)).toBe(true);
  });

  test.each(["93.184.216.34", "8.8.8.8", "1.1.1.1", "2606:4700::1111"])(
    "%s 是公网地址",
    (ip) => {
      expect(isPrivateIp(ip)).toBe(false);
    },
  );

  test("非法字符串视为不安全", () => {
    expect(isPrivateIp("not-an-ip")).toBe(true);
  });
});
