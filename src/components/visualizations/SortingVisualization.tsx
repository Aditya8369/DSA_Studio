import type { SortingStep } from "@/lib/visualizations/types";

export function SortingVisualization({ step }: { step: SortingStep }) {
  const maxMagnitude = Math.max(1, ...step.array.map((value) => Math.abs(value)));
  const baseline = step.array.some((value) => value < 0) ? 50 : 0;
  const comparing = new Set(step.comparing ?? []);
  const sorted = new Set(step.sortedIndices);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border/70 bg-surface p-3">
        <div
          className="flex h-52 justify-center gap-1.5 sm:h-64 sm:gap-2"
          style={{ minWidth: `${step.array.length * 34}px` }}
          role="img"
          aria-label={`Array: ${step.array.join(", ")}. ${step.message}`}
        >
          {step.array.map((value, index) => {
            const height = (Math.abs(value) / maxMagnitude) * (100 - baseline);
            const color = comparing.has(index)
              ? step.swapped
                ? "bg-primary"
                : "bg-warning"
              : sorted.has(index)
                ? "bg-success"
                : "bg-muted-foreground/65";
            return (
              <div key={index} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="text-xs font-medium tabular-nums text-foreground">{value}</span>
                <div className="relative w-full flex-1">
                  <div
                    className="absolute inset-x-0 border-t border-muted-foreground/60"
                    style={{ bottom: `${baseline}%` }}
                  />
                  <div
                    className={`absolute inset-x-0 mx-auto min-h-0.5 max-w-10 rounded-sm transition-all duration-200 motion-reduce:transition-none ${color}`}
                    style={{
                      height: `${height}%`,
                      bottom: `${value < 0 ? baseline - height : baseline}%`,
                    }}
                  />
                </div>
                <span className="text-[10px] tabular-nums text-muted-foreground">{index}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <LegendItem className="bg-muted-foreground/65" label="Unsorted" />
        <LegendItem className="bg-warning" label="Comparing" />
        <LegendItem className="bg-primary" label="Swapped" />
        <LegendItem className="bg-success" label="Sorted" />
      </div>
      <p className="rounded-lg border border-border/60 bg-surface-muted/50 p-2.5 font-mono text-xs break-words">
        [{step.array.join(", ")}]
      </p>
    </div>
  );
}

function LegendItem({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-sm ${className}`} />
      {label}
    </span>
  );
}
