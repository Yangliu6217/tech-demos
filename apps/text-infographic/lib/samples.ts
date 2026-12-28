export type SampleText = {
  id: string;
  label: string;
  title: string;
  body: string;
  suggestedLayout: "process" | "timeline" | "cycle" | "compare" | "pyramid";
};

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: "launch",
    label: "产品上线",
    title: "产品上线四步",
    suggestedLayout: "process",
    body: [
      "对齐目标 | 确认用户、场景和成功标准",
      "做出原型 | 用最小界面验证主路径",
      "小范围试用 | 收集真实反馈并修补缺口",
      "公开发布 | 准备说明、监测和回滚方案",
    ].join("\n"),
  },
  {
    id: "week",
    label: "一周节奏",
    title: "一周工作循环",
    suggestedLayout: "cycle",
    body: [
      "周一规划 | 排出本周最重要的三件事",
      "深度工作 | 每天留出不被打断的时段",
      "周五回顾 | 记下完成、拖延与原因",
      "周末休整 | 恢复精力，准备下一轮",
    ].join("\n"),
  },
  {
    id: "remote",
    label: "办公对照",
    title: "远程与坐班",
    suggestedLayout: "compare",
    body: [
      "远程办公 | 通勤少，时间更自主",
      "远程协作 | 依赖文档和异步沟通",
      "坐班办公 | 偶遇讨论更多，节奏同步",
      "坐班协作 | 白板和面对面更容易对齐",
    ].join("\n"),
  },
];

export function getSample(id: string): SampleText | undefined {
  return SAMPLE_TEXTS.find((sample) => sample.id === id);
}
