import { arrayMark } from "@/lib/visualizations/array-mark";
import type { SortingStep } from "@/lib/visualizations/types";

const colors = {
  ordinary: "bg-muted-foreground/65",
  compared: "bg-warning",
  swapped: "bg-primary",
  complete: "bg-success",
  outside: "bg-muted-foreground/20",
  pending: "bg-sky-500",
};

export function SortingVisualization({
  step,
  spatial,
}: {
  step: SortingStep;
  spatial?: React.ReactNode;
}) {
  const maxMagnitude = Math.max(1, ...step.array.map((value) => Math.abs(value)));
  const baseline = step.array.some((value) => value < 0) ? 50 : 0;

  return (
    <div className="space-y-3">
      {spatial || (
        <div className="overflow-x-auto rounded-lg border border-border/70 bg-surface p-3">
          <div
            className="flex h-52 justify-center gap-1.5 sm:h-64 sm:gap-2"
            style={{ minWidth: `${step.array.length * 34}px` }}
            role="img"
            aria-label={`Array: ${step.array.join(", ")}. ${step.message}`}
          >
            {step.array.map((value, index) => {
              const height = (Math.abs(value) / maxMagnitude) * (100 - baseline);
              const color = colors[arrayMark(step, index)];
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
      )}
      {!spatial && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {step.search ? (
            <>
              <LegendItem className={colors.ordinary} label="In range" />
              <LegendItem className={colors.outside} label="Outside range" />
              <LegendItem className={colors.compared} label="Midpoint" />
              <LegendItem className={colors.complete} label="Found" />
            </>
          ) : step.monotonic ? (
            <>
              <LegendItem className={colors.pending} label="Stack" />
              <LegendItem className={colors.compared} label="Current" />
              <LegendItem className={colors.complete} label="Resolved" />
            </>
          ) : (
            <>
              <LegendItem className={colors.ordinary} label="Unsorted" />
              <LegendItem className={colors.compared} label="Comparing" />
              <LegendItem className={colors.swapped} label="Swapped" />
              <LegendItem className={colors.complete} label="Sorted" />
            </>
          )}
        </div>
      )}
      <div className="space-y-1 rounded-lg border border-border/60 bg-surface-muted/50 p-2.5 font-mono text-xs break-words">
        <p>[{step.array.join(", ")}]</p>
        {step.search && (
          <p>
            Target {step.search.target} ·{" "}
            {step.search.left <= step.search.right
              ? `Range ${step.search.left}–${step.search.right}`
              : "Empty range"}
          </p>
        )}
        {step.monotonic && (
          <>
            <p>Stack indices [{step.monotonic.stack.join(", ")}]</p>
            <p>Next values [{step.monotonic.next.map((value) => value ?? "–").join(", ")}]</p>
          </>
        )}
      </div>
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
