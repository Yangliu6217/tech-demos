export const CONTROL_IDS = [
  "button",
  "toggle",
  "slider",
  "checkbox",
  "tabs",
  "hold-button",
  "star-rating",
  "segmented",
] as const;

export type ControlId = (typeof CONTROL_IDS)[number];

export type SakugaControl = {
  id: ControlId;
  name: string;
  tag: string;
  file: string;
  summary: string;
  hint: string;
  sfx: string;
  replayLabel: string;
};

export const CONTROLS: SakugaControl[] = [
  {
    id: "button",
    name: "冲击按钮",
    tag: "sakuga-button",
    file: "button.js",
    summary: "按下压扁，松开时反色一帧、爆裂冲击与 ドン！",
    hint: "点击按钮，或用舞台上的「重播」触发 impact()。",
    sfx: "ドン！",
    replayLabel: "重播冲击",
  },
  {
    id: "toggle",
    name: "水花开关",
    tag: "sakuga-toggle",
    file: "toggle.js",
    summary: "旋钮拖尾滑过轨道，砸到尽头溅起水花。",
    hint: "拨动开关，看手绘水花与 カチッ。",
    sfx: "カチッ",
    replayLabel: "重播拨动",
  },
  {
    id: "slider",
    name: "弹簧滑杆",
    tag: "sakuga-slider",
    file: "slider.js",
    summary: "滑块拉成泪滴并滞后弹簧；快拖会卷起积云。",
    hint: "快速左右拖动滑杆，松手时看月牙飞出。",
    sfx: "シュッ",
    replayLabel: "重播快拖",
  },
  {
    id: "checkbox",
    name: "斩击复选",
    tag: "sakuga-checkbox",
    file: "checkbox.js",
    summary: "勾选时双月牙绕框、水晶飞溅，勾号自己画完。",
    hint: "勾选「记住这次试玩」。",
    sfx: "ズザッ",
    replayLabel: "重播勾选",
  },
  {
    id: "tabs",
    name: "滑动标签",
    tag: "sakuga-tabs",
    file: "tabs.js",
    summary: "活动标签拉伸滑过去，落地时冒出楔形与烟尘。",
    hint: "点另一个标签，看滑块拉伸落地。",
    sfx: "落地烟尘",
    replayLabel: "重播切换",
  },
  {
    id: "hold-button",
    name: "蓄力确认",
    tag: "sakuga-hold-button",
    file: "hold-button.js",
    summary: "按住蓄力：吸入速度线、悬浮岩石、裂纹，松手碎裂。",
    hint: "按住按钮直到蓄满，或点控件自带的模拟蓄力。",
    sfx: "ズバァン!!",
    replayLabel: "重播蓄力",
  },
  {
    id: "star-rating",
    name: "连击星级",
    tag: "sakuga-star-rating",
    file: "star-rating.js",
    summary: "悬停蓄风，点击打出 Z 字斩；五星触发十字新星。",
    hint: "点星星评分，五星会打出 キラァン!!。",
    sfx: "シャキン!",
    replayLabel: "重播五星",
  },
  {
    id: "segmented",
    name: "闪步分段",
    tag: "sakuga-segmented",
    file: "segmented.js",
    summary: "活动胶囊瞬步冲刺，留下残影后刹车扬尘。",
    hint: "点另一个分段，看闪步与急停尘土。",
    sfx: "シュンッ!",
    replayLabel: "重播闪步",
  },
];

export const SCRIPT_FILES = CONTROLS.map((control) => control.file);

export function isControlId(value: string): value is ControlId {
  return (CONTROL_IDS as readonly string[]).includes(value);
}

export function getControl(id: string): SakugaControl {
  const control = CONTROLS.find((item) => item.id === id);
  if (!control) {
    throw new Error(`未知控件：${id}`);
  }
  return control;
}

export function listControls(): SakugaControl[] {
  return CONTROLS;
}
