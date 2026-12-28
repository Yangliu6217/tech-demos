"use client";

import { forwardRef } from "react";
import type { LayoutNode, LayoutResult, StyleOptions } from "@/lib/types";

const FONT_STACK =
  '"Noto Sans SC", "WenQuanYi Micro Hei", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

type InfographicSvgProps = {
  layout: LayoutResult;
  style: StyleOptions;
};

function trapezoidPoints(node: LayoutNode): string {
  const topWidth = node.topWidth ?? node.width;
  const bottomWidth = node.bottomWidth ?? node.width;
  const topX = node.x + (node.width - topWidth) / 2;
  const bottomX = node.x + (node.width - bottomWidth) / 2;
  return [
    `${topX},${node.y}`,
    `${topX + topWidth},${node.y}`,
    `${bottomX + bottomWidth},${node.y + node.height}`,
    `${bottomX},${node.y + node.height}`,
  ].join(" ");
}

function NodeShape({ node }: { node: LayoutNode }) {
  if (node.shape === "trapezoid") {
    return <polygon points={trapezoidPoints(node)} fill={node.fill} />;
  }

  const rx = node.shape === "pill" ? node.height / 2 : node.rx;
  return (
    <rect
      x={node.x}
      y={node.y}
      width={node.width}
      height={node.height}
      rx={rx}
      ry={rx}
      fill={node.fill}
    />
  );
}

function NodeLabel({
  node,
  showNumbers,
}: {
  node: LayoutNode;
  showNumbers: boolean;
}) {
  const cx = node.x + node.width / 2;
  const titleBlock = node.titleLines.length * 18;
  const descBlock = node.descriptionLines.length * 16;
  const contentHeight = titleBlock + (descBlock ? 8 + descBlock : 0);
  const titleStart =
    node.shape === "trapezoid"
      ? node.y + node.height / 2 - contentHeight / 2 + 14
      : node.y + Math.max(28, (node.height - contentHeight) / 2 + 14);
  const descStart = titleStart + node.titleLines.length * 18 + 6;

  return (
    <g>
      {showNumbers && node.shape !== "trapezoid" ? (
        <g>
          <circle
            cx={node.x + 16}
            cy={node.y + 16}
            r={10}
            fill={node.accent}
            opacity={0.92}
          />
          <text
            x={node.x + 16}
            y={node.y + 20}
            textAnchor="middle"
            fill={node.fill}
            fontSize={11}
            fontWeight={600}
            fontFamily={FONT_STACK}
          >
            {node.index + 1}
          </text>
        </g>
      ) : null}
      {node.titleLines.map((line, index) => (
        <text
          key={`${node.id}-title-${index}`}
          x={showNumbers && node.shape !== "trapezoid" ? node.x + 32 : cx}
          y={titleStart + index * 18}
          textAnchor={
            showNumbers && node.shape !== "trapezoid" ? "start" : "middle"
          }
          fill={node.text}
          fontSize={15}
          fontWeight={600}
          fontFamily={FONT_STACK}
        >
          {line}
        </text>
      ))}
      {node.descriptionLines.map((line, index) => (
        <text
          key={`${node.id}-desc-${index}`}
          x={showNumbers && node.shape !== "trapezoid" ? node.x + 32 : cx}
          y={descStart + index * 16}
          textAnchor={
            showNumbers && node.shape !== "trapezoid" ? "start" : "middle"
          }
          fill={node.muted}
          fontSize={12}
          fontFamily={FONT_STACK}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export const InfographicSvg = forwardRef<SVGSVGElement, InfographicSvgProps>(
  function InfographicSvg({ layout, style }, ref) {
    return (
      <svg
        ref={ref}
        role="img"
        aria-label={layout.title}
        data-bg={layout.background}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        width={layout.width}
        height={layout.height}
        className="block h-auto w-full"
      >
        <rect
          x={0}
          y={0}
          width={layout.width}
          height={layout.height}
          fill={layout.background}
        />
        <text
          x={layout.titleX}
          y={layout.titleY + 18}
          textAnchor="middle"
          fill={layout.titleFill}
          fontSize={26}
          fontWeight={650}
          fontFamily={FONT_STACK}
        >
          {layout.title}
        </text>

        {layout.edges.map((edge) => (
          <path
            key={edge.id}
            d={edge.path}
            fill="none"
            stroke={edge.color}
            strokeWidth={edge.kind === "line" ? 2 : 2.2}
            strokeLinecap="round"
            markerEnd={edge.kind === "line" ? undefined : "url(#arrowhead)"}
          />
        ))}

        {layout.markers.map((marker) => (
          <circle
            key={marker.id}
            cx={marker.cx}
            cy={marker.cy}
            r={marker.r}
            fill={marker.fill}
          />
        ))}

        {layout.extras.map((extra) =>
          extra.kind === "circle" ? (
            <circle
              key={extra.id}
              cx={extra.x}
              cy={extra.y}
              r={extra.r ?? 16}
              fill={extra.fill}
            />
          ) : (
            <text
              key={extra.id}
              x={extra.x}
              y={extra.y}
              textAnchor="middle"
              fill={extra.fill}
              fontSize={extra.id === "vs-label" ? 12 : 15}
              fontWeight={extra.id === "vs-label" ? 650 : 500}
              fontFamily={FONT_STACK}
            >
              {extra.text}
            </text>
          ),
        )}

        <defs>
          <marker
            id="arrowhead"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M 0 0 L 8 4 L 0 8 z" fill={layout.edges[0]?.color ?? "#86868b"} />
          </marker>
        </defs>

        {layout.nodes.map((node) => (
          <g key={node.id}>
            <NodeShape node={node} />
            <NodeLabel node={node} showNumbers={style.showNumbers} />
          </g>
        ))}
      </svg>
    );
  },
);
