"use client";

import type { ControlId } from "@/lib/catalog";
import type { SakugaElement } from "@/types/sakuga";
import { forwardRef } from "react";

type Props = {
  id: ControlId;
  instanceKey: string;
};

export const SakugaControl = forwardRef<SakugaElement, Props>(
  function SakugaControl({ id, instanceKey }, ref) {
    switch (id) {
      case "button":
        return (
          <sakuga-button key={instanceKey} ref={ref}>
            确认
          </sakuga-button>
        );
      case "toggle":
        return (
          <sakuga-toggle key={instanceKey} ref={ref} label="通知开关" />
        );
      case "slider":
        return (
          <sakuga-slider
            key={instanceKey}
            ref={ref}
            value="30"
            label="音量"
          />
        );
      case "checkbox":
        return (
          <sakuga-checkbox key={instanceKey} ref={ref}>
            记住这次试玩
          </sakuga-checkbox>
        );
      case "tabs":
        return (
          <sakuga-tabs key={instanceKey} ref={ref} label="分区">
            <option>首页</option>
            <option>原画</option>
            <option>特效</option>
          </sakuga-tabs>
        );
      case "hold-button":
        return (
          <sakuga-hold-button
            key={instanceKey}
            ref={ref}
            label="按住确认"
            done-label="已确认"
          />
        );
      case "star-rating":
        return <sakuga-star-rating key={instanceKey} ref={ref} />;
      case "segmented":
        return (
          <sakuga-segmented
            key={instanceKey}
            ref={ref}
            options="全部,特效,原画,界面"
            value="全部"
          />
        );
    }
  },
);
