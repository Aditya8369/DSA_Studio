import { useEffect, useRef, useState } from "react";
import { graphNodes } from "@/lib/visualizations/graph";
import { treeLevel } from "@/lib/visualizations/tree";
import { arrayMark } from "@/lib/visualizations/array-mark";
import type { GraphInput, GraphStep, SortingStep } from "@/lib/visualizations/types";

type Scene =
  { kind: "graph"; input: GraphInput; step: GraphStep } | { kind: "array"; step: SortingStep };
type Point = [x: number, y: number, z: number];

const WIDTH = 680;
const HEIGHT = 270;
const defaultYaw = -22;
const defaultPitch = 17;

function getProjection(yaw: number, pitch: number) {
  const turn = (yaw * Math.PI) / 180;
  const tilt = (pitch * Math.PI) / 180;
  return ([x, y, z]: Point) => {
    const horizontal = x * Math.cos(turn) - z * Math.sin(turn);
    const rotatedDepth = x * Math.sin(turn) + z * Math.cos(turn);
    const vertical = y * Math.cos(tilt) - rotatedDepth * Math.sin(tilt);
    const depth = y * Math.sin(tilt) + rotatedDepth * Math.cos(tilt);
    const factor = 950 / (950 - depth);
    return { x: WIDTH / 2 + horizontal * factor, y: HEIGHT / 2 - vertical * factor, depth, factor };
  };
}

type Projection = ReturnType<typeof getProjection>;

export function SpatialVisualization({ scene }: { scene: Scene }) {
  const [yaw, setYaw] = useState(defaultYaw);
  const [pitch, setPitch] = useState(defaultPitch);
  const ref = useRef<HTMLCanvasElement>(null);
  const legend =
    scene.kind === "graph"
      ? [
          ["Current", "#fbbf24"],
          ["Visited", "#60a5fa"],
          ["Frontier", "#a78bfa"],
          ["Unvisited", "#475569"],
        ]
      : scene.step.search
        ? [
            ["In range", "#7c68d7"],
            ["Outside range", "#334155"],
            ["Midpoint", "#d97706"],
            ["Found", "#059669"],
          ]
        : scene.step.monotonic
          ? [
              ["Current", "#d97706"],
              ["Stack", "#0369a1"],
              ["Resolved", "#059669"],
            ]
          : [
              ["Unsorted", "#7c68d7"],
              ["Comparing", "#d97706"],
              ["Swapped", "#2563eb"],
              ["Sorted", "#059669"],
            ];

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const project = getProjection(yaw, pitch);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (scene.kind === "array") drawArray(ctx, project, scene.step);
    else drawGraph(ctx, project, scene.input, scene.step);
  }, [scene, yaw, pitch]);

  return (
    <div className="rounded-lg border border-border bg-slate-950 p-2.5 text-slate-100 sm:p-3">
      <canvas
        ref={ref}
        width={WIDTH}
        height={HEIGHT}
        className="mx-auto block h-auto min-h-36 w-full max-w-[680px] object-contain"
        role="img"
        aria-label={`3D view. ${scene.step.message}`}
      >
        {scene.step.message}
      </canvas>
      <ul
        className="mb-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-slate-200"
        aria-label="3D visual legend"
      >
        {legend.map(([label, color]) => (
          <li key={label} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full border border-white/30"
              style={{ backgroundColor: color }}
            />
            {label}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-slate-700 pt-2.5">
        <label className="flex items-center gap-2 text-xs">
          Rotate{" "}
          <input
            type="range"
            min={-65}
            max={65}
            value={yaw}
            onChange={(e) => setYaw(e.target.valueAsNumber)}
            className="w-20 accent-sky-400"
          />
        </label>
        <label className="flex items-center gap-2 text-xs">
          Tilt{" "}
          <input
            type="range"
            min={-40}
            max={40}
            value={pitch}
            onChange={(e) => setPitch(e.target.valueAsNumber)}
            className="w-20 accent-sky-400"
          />
        </label>
        <button
          type="button"
          className="rounded px-2 py-1 text-xs text-sky-200 hover:bg-slate-800 focus-visible:outline-2"
          onClick={() => {
            setYaw(defaultYaw);
            setPitch(defaultPitch);
          }}
        >
          Reset view
        </button>
      </div>
    </div>
  );
}

function drawArray(ctx: CanvasRenderingContext2D, project: Projection, step: SortingStep) {
  const scale = Math.max(1, ...step.array.map((value) => Math.abs(value)));
  const spacing = Math.min(66, 530 / step.array.length);
  const width = spacing * 0.32;
  const base = step.array.some((value) => value < 0) ? 0 : -62;
  const bars = step.array.map((value, index) => {
    const x = (index - (step.array.length - 1) / 2) * spacing;
    const extent = base + (value === 0 ? 2 : (value / scale) * 105);
    const top = Math.max(base, extent);
    const bottom = Math.min(base, extent);
    const z = Math.min(width, 16);
    const vertices: Point[] = [
      [x - width, bottom, -z],
      [x + width, bottom, -z],
      [x + width, top, -z],
      [x - width, top, -z],
      [x - width, bottom, z],
      [x + width, bottom, z],
      [x + width, top, z],
      [x - width, top, z],
    ];
    const palette = {
      ordinary: ["#c4b5fd", "#7c68d7", "#312e81"],
      compared: ["#fbbf24", "#d97706", "#78350f"],
      swapped: ["#60a5fa", "#2563eb", "#172554"],
      complete: ["#6ee7b7", "#059669", "#064e3b"],
      outside: ["#475569", "#334155", "#1e293b"],
      pending: ["#7dd3fc", "#0369a1", "#0c4a6e"],
    }[arrayMark(step, index)];
    return { x, base, z, value, vertices, palette };
  });

  if (!bars.length) return;
  const [first, last] = [bars[0], bars[bars.length - 1]];
  const left = project([first.x - width, first.base, 0]);
  const right = project([last.x + width, last.base, 0]);
  ctx.strokeStyle = "#64748b";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.lineTo(right.x, right.y);
  ctx.stroke();
  ctx.setLineDash([]);

  const faceIndices = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [3, 2, 6, 7],
    [0, 3, 7, 4],
    [1, 2, 6, 5],
  ];
  const faces = bars
    .flatMap(({ vertices, palette }) =>
      faceIndices.map((face, index) => {
        const points = face.map((vertex) => project(vertices[vertex]));
        return {
          points,
          color: palette[index < 2 ? 1 : index < 4 ? 0 : 2],
          depth: points.reduce((sum, point) => sum + point.depth, 0) / points.length,
        };
      }),
    )
    .sort((a, b) => a.depth - b.depth);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "#0f172a";
  for (const { points, color } of faces) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach((point, index) =>
      index === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y),
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = "#f1f5f9";
  ctx.font = `${bars.length > 13 ? 12 : 17}px system-ui`;
  ctx.textAlign = "center";
  for (const { x, base, z, value } of bars) {
    const location = project([x, base + (value / scale) * 105, z]);
    ctx.fillText(String(value), location.x, location.y + (value < 0 ? 15 : -8));
  }
}

function drawGraph(
  ctx: CanvasRenderingContext2D,
  project: Projection,
  input: GraphInput,
  step: GraphStep,
) {
  const nodes = graphNodes(input);
  const positions = new Map(
    nodes.map((id, index) => {
      const angle = (2 * Math.PI * index) / nodes.length - Math.PI / 2;
      if (input.treeSlots) {
        const slot = input.treeSlots.indexOf(id);
        const { level, fraction } = treeLevel(slot);
        return [id, project([(fraction - 0.5) * 544, 90 - level * 55, (level - 1) * 32])] as const;
      }
      return [
        id,
        project([Math.cos(angle) * 200, Math.sin(angle) * 96, ((index % 3) - 1) * 43]),
      ] as const;
    }),
  );
  for (const [a, b] of input.edges) {
    const start = positions.get(a);
    const end = positions.get(b);
    if (!start || !end) continue;
    const active = step.activeEdge?.includes(a) && step.activeEdge.includes(b);
    ctx.strokeStyle = active ? "#38bdf8" : "#64748b";
    ctx.lineWidth = active ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }
  const ordered = [...positions].sort((a, b) => a[1].depth - b[1].depth);
  const radius = nodes.length > 17 ? 12 : 17;
  for (const [id, pos] of ordered) {
    const r = radius * pos.factor;
    const fill =
      id === step.current
        ? "#fbbf24"
        : step.visited.includes(id)
          ? "#60a5fa"
          : step.frontier.includes(id)
            ? "#a78bfa"
            : "#475569";
    const gradient = ctx.createRadialGradient(
      pos.x - r * 0.35,
      pos.y - r * 0.4,
      0,
      pos.x,
      pos.y,
      r,
    );
    gradient.addColorStop(0, "#e0f2fe");
    gradient.addColorStop(0.36, fill);
    gradient.addColorStop(1, "#172554");
    ctx.fillStyle = gradient;
    ctx.strokeStyle = id === input.start ? "#f1f5f9" : fill;
    ctx.lineWidth = id === input.start ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `700 ${radius === 12 ? 13 : id.length === 1 ? 22 : id.length < 4 ? 16 : 12}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    const label = id.length > 4 ? id.slice(0, 3) + "…" : id;
    ctx.strokeText(label, pos.x, pos.y);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(label, pos.x, pos.y);
  }
}
