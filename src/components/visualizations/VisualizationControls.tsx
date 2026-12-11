import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VisualizationControls({
  index,
  total,
  playing,
  speed,
  atStart,
  atEnd,
  onToggle,
  onNext,
  onPrev,
  onReset,
  onSeek,
  onSpeedChange,
}: {
  index: number;
  total: number;
  playing: boolean;
  speed: number;
  atStart: boolean;
  atEnd: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  onSeek: (step: number) => void;
  onSpeedChange: (speed: number) => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border border-border/70 bg-surface-muted/60 p-3">
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={Math.max(1, total - 1)}
          value={index}
          className="min-w-0 flex-1 accent-primary"
          onChange={(event) => onSeek(event.currentTarget.valueAsNumber)}
          disabled={total < 2}
          aria-label="Step timeline"
          aria-valuetext={`Step ${index + 1} of ${total}`}
        />
        <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
          {index + 1} / {total}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={onToggle}
            disabled={total < 2}
            aria-label={playing ? "Pause execution" : atEnd ? "Replay execution" : "Play execution"}
          >
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Pause" : atEnd ? "Replay" : "Play"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onPrev}
            disabled={atStart}
            aria-label="Previous step"
          >
            <SkipBack aria-hidden="true" />
            Prev
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onNext}
            disabled={atEnd}
            aria-label="Next step"
          >
            Next
            <SkipForward aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onReset}
            disabled={atStart && !playing}
            aria-label="Reset visualization"
          >
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        </div>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Speed
          <input
            type="range"
            value={speed}
            min={0.5}
            max={3}
            step={0.5}
            onChange={(event) => onSpeedChange(event.currentTarget.valueAsNumber)}
            className="w-20 accent-primary"
            aria-valuetext={`${speed} times normal speed`}
          />
          <span className="w-8 shrink-0 font-medium tabular-nums">{speed}×</span>
        </label>
      </div>
    </div>
  );
}
export function MobilePlaybackBar({
  index,
  total,
  playing,
  atStart,
  atEnd,
  onToggle,
  onNext,
  onPrev,
}: {
  index: number;
  total: number;
  playing: boolean;
  atStart: boolean;
  atEnd: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  return (
    <div
      className="sticky bottom-0 z-20 rounded-lg border border-border/80 bg-card/95 px-2.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-lg backdrop-blur-sm md:hidden"
    >
      <div className="flex items-center justify-between gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onPrev}
          disabled={atStart}
          aria-label="Previous step"
          className="px-2.5"
        >
          <SkipBack aria-hidden="true" />
          Prev
        </Button>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            onClick={onToggle}
            disabled={total < 2}
            aria-label={playing ? "Pause execution" : atEnd ? "Replay execution" : "Play execution"}
            className="px-2.5"
          >
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Pause" : atEnd ? "Replay" : "Play"}
          </Button>
          <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
            {index + 1} / {total}
          </span>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onNext}
          disabled={atEnd}
          aria-label="Next step"
          className="px-2.5"
        >
          Next
          <SkipForward aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}