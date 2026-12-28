import { getControl, type ControlId } from "./catalog";

const SCRIPT_BASE = "/sakuga-vfx";

export function scriptSrc(file: string, base = SCRIPT_BASE): string {
  return `${base.replace(/\/$/, "")}/${file}`;
}

export function generateSnippet(
  id: ControlId | string,
  options?: { scriptBase?: string },
): string {
  const control = getControl(id);
  const src = scriptSrc(control.file, options?.scriptBase ?? SCRIPT_BASE);

  const markup = markupFor(control.id);
  return [
    "<!-- Sakuga VFX · MIT · https://github.com/finktheartist/sakuga-vfx -->",
    `<script src="${src}"></script>`,
    markup,
  ].join("\n");
}

function markupFor(id: ControlId): string {
  switch (id) {
    case "button":
      return "<sakuga-button>确认</sakuga-button>";
    case "toggle":
      return '<sakuga-toggle label="通知"></sakuga-toggle>';
    case "slider":
      return '<sakuga-slider value="30" label="音量"></sakuga-slider>';
    case "checkbox":
      return "<sakuga-checkbox>记住我</sakuga-checkbox>";
    case "tabs":
      return [
        '<sakuga-tabs label="分区">',
        "  <option>首页</option>",
        "  <option>原画</option>",
        "  <option>特效</option>",
        "</sakuga-tabs>",
      ].join("\n");
    case "hold-button":
      return '<sakuga-hold-button label="按住确认" done-label="已确认"></sakuga-hold-button>';
    case "star-rating":
      return '<sakuga-star-rating value="0"></sakuga-star-rating>';
    case "segmented":
      return '<sakuga-segmented options="全部,特效,原画,界面" value="全部"></sakuga-segmented>';
  }
}
