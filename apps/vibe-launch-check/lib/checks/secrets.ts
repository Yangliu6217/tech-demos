/**
 * 密钥 / API Key 泄露扫描。
 * 所有匹配值在输出前必须经过 redactSecret 脱敏。
 */

export interface SecretPattern {
  id: string;
  label: string;
  regex: RegExp;
}

export interface SecretFinding {
  patternId: string;
  label: string;
  /** 脱敏后的值,如 sk-proj…(48 位) */
  redacted: string;
  /** 来源:html 或具体 JS 文件名 */
  source: string;
}

export const SECRET_PATTERNS: SecretPattern[] = [
  { id: "openai", label: "OpenAI API Key", regex: /\bsk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,}\b/g },
  { id: "stripe-secret", label: "Stripe Secret Key", regex: /\b[sr]k_live_[A-Za-z0-9]{16,}\b/g },
  { id: "stripe-test-secret", label: "Stripe 测试 Secret Key", regex: /\bsk_test_[A-Za-z0-9]{16,}\b/g },
  { id: "aws", label: "AWS Access Key ID", regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: "github", label: "GitHub Token", regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/g },
  { id: "github-pat", label: "GitHub Fine-grained PAT", regex: /\bgithub_pat_[A-Za-z0-9_]{36,}\b/g },
  { id: "google", label: "Google API Key", regex: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: "slack", label: "Slack Token", regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  { id: "anthropic", label: "Anthropic API Key", regex: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g },
  { id: "supabase-service", label: "JWT 形态密钥(疑似 service key)", regex: /\beyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{40,}\.[A-Za-z0-9_-]{20,}\b/g },
  { id: "private-key", label: "PEM 私钥", regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g },
];

/** 脱敏:只保留前 6 个字符,其余用 … 替代并标注长度 */
export function redactSecret(value: string): string {
  const head = value.slice(0, 6);
  return `${head}…(共 ${value.length} 位,已脱敏)`;
}

export function scanForSecrets(content: string, source: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  const seen = new Set<string>();
  for (const pattern of SECRET_PATTERNS) {
    pattern.regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    let count = 0;
    while ((match = pattern.regex.exec(content)) !== null && count < 5) {
      const value = match[0];
      // anthropic 的 sk-ant- 前缀会同时命中 openai 规则,按更具体的规则去重
      if (pattern.id === "openai" && value.startsWith("sk-ant-")) continue;
      const key = `${pattern.id}:${value}`;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({
        patternId: pattern.id,
        label: pattern.label,
        redacted: redactSecret(value),
        source,
      });
      count++;
    }
  }
  return findings;
}
