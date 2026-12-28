import type { CSSProperties } from "react";
import type { ThemeId, ThemeTokens } from "@/lib/themes";

const FEATURES = [
  {
    kicker: "01",
    title: "实时纪要",
    body: "会议进行中同步整理发言要点，散会时已经有一份可编辑草稿。",
  },
  {
    kicker: "02",
    title: "行动项追踪",
    body: "从对话里抽出负责人和截止日期，第二天还能对上进度。",
  },
  {
    kicker: "03",
    title: "会后一页纸",
    body: "把结论、分歧和下一步压成一页，方便转给没到场的同事。",
  },
];

const METRICS = [
  { value: "12 分钟", label: "平均出纪要" },
  { value: "98%", label: "行动项闭环" },
  { value: "4.2 小时", label: "每周节省" },
];

export function ProductPreview({
  themeId,
  tokens,
}: {
  themeId: ThemeId;
  tokens: ThemeTokens;
}) {
  return (
    <article
      className="preview-root"
      data-theme={themeId}
      style={tokens as CSSProperties}
      aria-label="同一内容的产品页预览"
    >
      <div className="preview-glow" aria-hidden="true" />
      <div className="preview-orb preview-orb-a" aria-hidden="true" />
      <div className="preview-orb preview-orb-b" aria-hidden="true" />

      <header className="preview-nav">
        <div className="preview-brand">
          <span className="preview-mark" aria-hidden="true" />
          澄观
        </div>
        <nav className="preview-nav-links" aria-label="产品导航">
          <span>产品</span>
          <span>纪要样例</span>
          <span>定价</span>
        </nav>
        <span className="preview-nav-cta">登录</span>
      </header>

      <section className="preview-hero">
        <div className="preview-hero-copy">
          <div className="preview-badges">
            <span>AI 驱动</span>
            <span>下一代协作</span>
            <span>革命性体验</span>
          </div>
          <p className="preview-kicker">会议纪要</p>
          <h2>
            <span className="preview-hero-line">把会议里真正要做的事</span>
            <span className="preview-hero-line">留下来</span>
          </h2>
          <p className="preview-lead">
            澄观在会中记下结论和分工，会后交出一页能执行的纪要。内容保持不变，变的是视觉身份。
          </p>
          <div className="preview-hero-actions">
            <button type="button" className="preview-cta">
              开始试用
            </button>
            <button type="button" className="preview-cta-secondary">
              查看样例
            </button>
          </div>
        </div>
        <aside className="preview-hero-aside" aria-hidden="true">
          <p className="preview-aside-label">本周纪要</p>
          <p className="preview-aside-title">产品评审 · 周四</p>
          <ul>
            <li>冻结结算页文案</li>
            <li>周五前提交空状态稿</li>
            <li>指标口径与数据组对齐</li>
          </ul>
        </aside>
      </section>

      <section className="preview-features">
        {FEATURES.map((feature) => (
          <article key={feature.title} className="preview-card">
            <p className="preview-card-kicker">{feature.kicker}</p>
            <h3>{feature.title}</h3>
            <p>{feature.body}</p>
          </article>
        ))}
      </section>

      <section className="preview-metrics">
        {METRICS.map((metric) => (
          <div key={metric.label} className="preview-metric">
            <strong>{metric.value}</strong>
            <span>{metric.label}</span>
          </div>
        ))}
      </section>

      <footer className="preview-foot">
        <p>同一段产品文案，五种工艺。先看模板感，再看被约束之后的差别。</p>
        <button type="button" className="preview-cta">
          开始试用
        </button>
      </footer>
    </article>
  );
}
