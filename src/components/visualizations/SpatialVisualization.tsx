import {
  useEffect,
  useId,
  useRef,
  type Dispatch,
  type PointerEvent,
  type SetStateAction,
} from "react";
import {
  DEFAULT_SCENE_CAMERA,
  ORBIT_LIMITS,
  orbitCamera,
  type SceneCamera,
} from "@/lib/visualizations/camera";
import { graphNodes } from "@/lib/visualizations/graph";
import { treeLevel } from "@/lib/visualizations/tree";
import { useTheme } from "@/lib/theme";
import { arrayLegend, arrayMark } from "@/lib/visualizations/array-mark";
import type { GraphInput, GraphStep, SortingStep } from "@/lib/visualizations/types";

type Scene =
  { kind: "graph"; input: GraphInput; step: GraphStep } | { kind: "array"; step: SortingStep };
type Point = [x: number, y: number, z: number];

const arrayColors = {
  ordinary: "--muted-foreground",
  compared: "--warning",
  swapped: "--primary",
  complete: "--success",
  outside: "--border",
  pending: "--spatial-pending",
} as const;

const graphColors = {
  Current: "--warning",
  Visited: "--primary",
  Frontier: "--spatial-pending",
  Unvisited: "--muted-foreground",
} as const;

type SceneColor = (variable: string) => string;

function shade(color: string, percent: number, background: string) {
  return `color-mix(in srgb, ${color} ${percent}%, ${background})`;
}

const WIDTH = 680;
const HEIGHT = 270;
function getProjection({ yaw, pitch, zoom }: SceneCamera) {
  const turn = (yaw * Math.PI) / 180;
  const tilt = (pitch * Math.PI) / 180;
  return ([x, y, z]: Point) => {
    const horizontal = x * Math.cos(turn) - z * Math.sin(turn);
    const rotatedDepth = x * Math.sin(turn) + z * Math.cos(turn);
    const vertical = y * Math.cos(tilt) - rotatedDepth * Math.sin(tilt);
    const depth = y * Math.sin(tilt) + rotatedDepth * Math.cos(tilt);
    const factor = (950 / (950 - depth)) * (zoom / 100);
    return { x: WIDTH / 2 + horizontal * factor, y: HEIGHT / 2 - vertical * factor, depth, factor };
  };
}

type Projection = ReturnType<typeof getProjection>;

export function SpatialVisualization({
  scene,
  camera,
  setCamera,
}: {
  scene: Scene;
  camera: SceneCamera;
  setCamera: Dispatch<SetStateAction<SceneCamera>>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { mode, preset, isArtworkEnabled } = useTheme();
  const capture = useRef<{ id: number; x: number; y: number } | null>(null);
  const instructionsId = useId();

  function startDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    capture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLCanvasElement>) {
    const drag = capture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = (event.clientX - drag.x) * 0.65;
    const dy = event.pointerType === "touch" ? 0 : (event.clientY - drag.y) * 0.45;
    capture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setCamera((previous) => orbitCamera(previous, dx, dy));
  }

  function releaseDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (capture.current?.id === event.pointerId) capture.current = null;
  }
  const legend =
    scene.kind === "graph"
      ? Object.entries(graphColors)
      : arrayLegend(scene.step).map(([mark, label]) => [label, arrayColors[mark]]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const resolution = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(WIDTH * resolution);
    const height = Math.round(HEIGHT * resolution);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
    const project = getProjection(camera);
    const styles = getComputedStyle(canvas);
    const color: SceneColor = (variable) => styles.getPropertyValue(variable).trim() || "#64748b";
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawGrid(
      ctx,
      project,
      scene.kind === "array" && !scene.step.array.some((value) => value < 0) ? -62 : -120,
      color("--border"),
    );
    if (scene.kind === "array") drawArray(ctx, project, scene.step, color);
    else drawGraph(ctx, project, scene.input, scene.step, color);
  }, [scene, camera, mode, preset, isArtworkEnabled]);

  return (
    <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-foreground sm:p-3">
      <canvas
        ref={ref}
        width={WIDTH}
        height={HEIGHT}
        className="mx-auto block h-auto min-h-36 w-full max-w-[680px] cursor-grab touch-pan-y object-contain active:cursor-grabbing"
        aria-describedby={instructionsId}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={releaseDrag}
        onPointerCancel={releaseDrag}
        onLostPointerCapture={releaseDrag}
        role="img"
        aria-label={`3D view. ${scene.step.message}`}
      >
        {scene.step.message}
      </canvas>
      <p id={instructionsId} className="mb-2 text-center text-xs text-muted-foreground">
        Drag to orbit, or adjust the view with the controls.
      </p>
      <ul
        className="mb-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-foreground"
        aria-label="3D visual legend"
      >
        {legend.map(([label, color]) => (
          <li key={label} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full border border-border"
              style={{ backgroundColor: `var(${color})` }}
            />
            {label}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-border pt-2.5">
        <label className="flex items-center gap-2 text-xs">
          Rotate{" "}
          <input
            type="range"
            min={ORBIT_LIMITS.minYaw}
            max={ORBIT_LIMITS.maxYaw}
            value={Math.round(camera.yaw)}
            aria-valuetext={String(Math.round(camera.yaw)) + " degrees"}
            onChange={(e) => setCamera({ ...camera, yaw: e.target.valueAsNumber })}
            className="w-20 accent-primary"
          />
        </label>
        <label className="flex items-center gap-2 text-xs">
          Tilt{" "}
          <input
            type="range"
            min={ORBIT_LIMITS.minPitch}
            max={ORBIT_LIMITS.maxPitch}
            value={Math.round(camera.pitch)}
            aria-valuetext={String(Math.round(camera.pitch)) + " degrees"}
            onChange={(e) => setCamera({ ...camera, pitch: e.target.valueAsNumber })}
            className="w-20 accent-primary"
          />
        </label>
        <label className="flex items-center gap-2 text-xs">
          Zoom
          <input
            type="range"
            min={ORBIT_LIMITS.minZoom}
            max={ORBIT_LIMITS.maxZoom}
            step={5}
            value={camera.zoom}
            aria-valuetext={String(camera.zoom) + "%"}
            className="w-20 accent-primary"
            onChange={(e) => setCamera({ ...camera, zoom: e.target.valueAsNumber })}
          />
        </label>
        <button
          type="button"
          className="rounded px-2 py-1 text-xs text-primary hover:bg-accent focus-visible:outline-2"
          onClick={() => setCamera(DEFAULT_SCENE_CAMERA)}
        >
          Reset view
        </button>
      </div>
    </div>
  );
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  project: Projection,
  floor: number,
  stroke: string,
) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let x = -240; x <= 240; x += 48) {
    const front = project([x, floor, -116]);
    const back = project([x, floor, 116]);
    ctx.moveTo(front.x, front.y);
    ctx.lineTo(back.x, back.y);
  }
  for (let z = -96; z <= 96; z += 32) {
    const left = project([-260, floor, z]);
    const right = project([260, floor, z]);
    ctx.moveTo(left.x, left.y);
    ctx.lineTo(right.x, right.y);
  }
  ctx.stroke();
}

function drawArray(
  ctx: CanvasRenderingContext2D,
  project: Projection,
  step: SortingStep,
  color: SceneColor,
) {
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
    const fill = color(arrayColors[arrayMark(step, index)]);
    const palette = [shade(fill, 68, "white"), fill, shade(fill, 57, "black")];
    return { x, base, z, value, vertices, palette };
  });

  if (!bars.length) return;
  const [first, last] = [bars[0], bars[bars.length - 1]];
  const left = project([first.x - width, first.base, 0]);
  const right = project([last.x + width, last.base, 0]);
  ctx.strokeStyle = color("--muted-foreground");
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

  ctx.fillStyle = color("--foreground");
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
  color: SceneColor,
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
    ctx.strokeStyle = color(active ? "--primary" : "--muted-foreground");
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
    const state =
      id === step.current
        ? "Current"
        : step.visited.includes(id)
          ? "Visited"
          : step.frontier.includes(id)
            ? "Frontier"
            : "Unvisited";
    const fill = color(graphColors[state]);
    const gradient = ctx.createRadialGradient(
      pos.x - r * 0.35,
      pos.y - r * 0.4,
      0,
      pos.x,
      pos.y,
      r,
    );
    gradient.addColorStop(0, shade(fill, 35, "white"));
    gradient.addColorStop(0.36, fill);
    gradient.addColorStop(1, shade(fill, 55, "black"));
    ctx.fillStyle = gradient;
    ctx.strokeStyle = id === input.start ? color("--foreground") : fill;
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
