import { describe, expect, test } from "bun:test";
import { redactSecret, scanForSecrets } from "./secrets";

// 测试用的假密钥在运行时拼接,避免被仓库的密钥扫描工具误报
const FAKE = {
  openai: "sk-" + "proj-" + "Abcdefghijklmnop1234567890XYZ_test",
  stripeLive: "sk_live_" + "a1B2c3D4e5F6g7H8i9J0k1L2",
  aws: "AKIA" + "IOSFODNN7EXAMPLE",
  github: "ghp_" + "abcdefghijklmnopqrstuvwxyz0123456789",
  google: "AIza" + "SyA1234567890abcdefghijklmnopqrstuv",
  anthropic: "sk-ant-" + "api03-abcdefghijklmnopqrstuvwxyz",
};

describe("scanForSecrets", () => {
  test("检测 HTML 中的 OpenAI key", () => {
    const findings = scanForSecrets(`const key = "${FAKE.openai}";`, "页面 HTML");
    expect(findings).toHaveLength(1);
    expect(findings[0].patternId).toBe("openai");
    expect(findings[0].source).toBe("页面 HTML");
  });

  test("检测 Stripe live secret key", () => {
    const findings = scanForSecrets(`fetch(url, { auth: "${FAKE.stripeLive}" })`, "js");
    expect(findings.some((f) => f.patternId === "stripe-secret")).toBe(true);
  });

  test("检测 AWS Access Key ID", () => {
    const findings = scanForSecrets(`AWS_KEY=${FAKE.aws}`, "js");
    expect(findings.some((f) => f.patternId === "aws")).toBe(true);
  });

  test("检测 GitHub token", () => {
    const findings = scanForSecrets(`token: '${FAKE.github}'`, "js");
    expect(findings.some((f) => f.patternId === "github")).toBe(true);
  });

  test("检测 Google API key", () => {
    const findings = scanForSecrets(`key=${FAKE.google}`, "html");
    expect(findings.some((f) => f.patternId === "google")).toBe(true);
  });

  test("检测 PEM 私钥头", () => {
    const findings = scanForSecrets("-----BEGIN RSA PRIVATE KEY-----", "html");
    expect(findings.some((f) => f.patternId === "private-key")).toBe(true);
  });

  test("anthropic key 不会同时按 openai 规则重复上报", () => {
    const findings = scanForSecrets(`"${FAKE.anthropic}"`, "js");
    expect(findings.filter((f) => f.patternId === "openai")).toHaveLength(0);
    expect(findings.some((f) => f.patternId === "anthropic")).toBe(true);
  });

  test("正常文案不会误报", () => {
    const html = `
      <p>联系我们 sk@example.com,skill 页面,AKIAK 不够长。</p>
      <a href="/pricing">sk_live 定价(不含 key)</a>
      <script>const publishable = "pk_live_abc123def456ghi789";</script>
    `;
    expect(scanForSecrets(html, "html")).toHaveLength(0);
  });

  test("同一密钥出现多次只上报一次", () => {
    const content = `${FAKE.openai}\n${FAKE.openai}\n${FAKE.openai}`;
    const findings = scanForSecrets(content, "js");
    expect(findings.filter((f) => f.patternId === "openai")).toHaveLength(1);
  });
});

describe("redactSecret(脱敏)", () => {
  test("只保留前 6 个字符", () => {
    const redacted = redactSecret(FAKE.stripeLive);
    expect(redacted.startsWith("sk_liv")).toBe(true);
    expect(redacted).toContain("已脱敏");
    expect(redacted).not.toContain(FAKE.stripeLive);
  });

  test("扫描结果中不包含完整密钥原文", () => {
    const findings = scanForSecrets(`"${FAKE.openai}"`, "html");
    for (const f of findings) {
      expect(f.redacted).not.toContain(FAKE.openai);
      expect(JSON.stringify(f)).not.toContain(FAKE.openai);
    }
  });
});
