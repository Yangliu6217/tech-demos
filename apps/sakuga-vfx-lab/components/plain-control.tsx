"use client";

import type { ControlId } from "@/lib/catalog";
import { useState } from "react";

export function PlainControl({ id }: { id: ControlId }) {
  const [on, setOn] = useState(false);
  const [checked, setChecked] = useState(false);
  const [value, setValue] = useState(30);
  const [tab, setTab] = useState(0);
  const [stars, setStars] = useState(0);
  const [segment, setSegment] = useState("全部");
  const [held, setHeld] = useState(false);

  switch (id) {
    case "button":
      return (
        <button type="button" className="plain-btn">
          确认
        </button>
      );
    case "toggle":
      return (
        <button
          type="button"
          role="switch"
          aria-checked={on}
          className={`plain-switch ${on ? "is-on" : ""}`}
          onClick={() => setOn((current) => !current)}
        >
          <span />
        </button>
      );
    case "slider":
      return (
        <label className="plain-slider">
          <span>音量 {value}%</span>
          <input
            type="range"
            min={0}
            max={100}
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
          />
        </label>
      );
    case "checkbox":
      return (
        <label className="plain-check">
          <input
            type="checkbox"
            checked={checked}
            onChange={(event) => setChecked(event.target.checked)}
          />
          记住这次试玩
        </label>
      );
    case "tabs":
      return (
        <div className="plain-tabs" role="tablist" aria-label="普通标签">
          {["首页", "原画", "特效"].map((label, index) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={tab === index}
              className={tab === index ? "is-active" : ""}
              onClick={() => setTab(index)}
            >
              {label}
            </button>
          ))}
        </div>
      );
    case "hold-button":
      return (
        <button
          type="button"
          className="plain-btn"
          onPointerDown={() => setHeld(true)}
          onPointerUp={() => setHeld(false)}
          onPointerLeave={() => setHeld(false)}
        >
          {held ? "按住中…" : "按住确认"}
        </button>
      );
    case "star-rating":
      return (
        <div className="plain-stars" role="radiogroup" aria-label="普通评分">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} 星`}
              className={n <= stars ? "is-on" : ""}
              onClick={() => setStars(n)}
            >
              ★
            </button>
          ))}
        </div>
      );
    case "segmented":
      return (
        <div className="plain-segmented">
          {["全部", "特效", "原画", "界面"].map((label) => (
            <button
              key={label}
              type="button"
              className={segment === label ? "is-active" : ""}
              onClick={() => setSegment(label)}
            >
              {label}
            </button>
          ))}
        </div>
      );
  }
}
