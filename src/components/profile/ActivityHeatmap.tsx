import { useMemo } from "react";

import type { ProgressMap } from "@/lib/progress-store";

const WEEKS = 52;
const CELL_SIZE = 13; // px — matches GitHub's heatmap cell
const CELL_GAP = 3;  // px
const DAY_LABEL_WIDTH = 28; // px reserved for Mon/Wed/Fri labels

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function levelClass(count: number): string {
  if (count === 0) return "bg-muted";
  if (count === 1) return "bg-primary/30";
  if (count === 2) return "bg-primary/50";
  if (count <= 4) return "bg-primary/75";
  return "bg-primary";
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                     "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface Cell {
  key: string;
  count: number;
  future: boolean;
  date: Date;
}

export function ActivityHeatmap({ progress }: { progress: ProgressMap }) {
  const { columns, total, monthLabels } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of Object.values(progress)) {
      if (entry.completed && entry.completedAt) {
        const key = dayKey(new Date(entry.completedAt));
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Grid starts on the Sunday that is (WEEKS-1) weeks before this week.
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() - (WEEKS - 1) * 7);

    // Build columns (each column = one week, Sun→Sat)
    const columns: Cell[][] = [];
    let total = 0;

    for (let w = 0; w < WEEKS; w++) {
      const col: Cell[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const key = dayKey(date);
        const count = counts.get(key) ?? 0;
        const future = date > today;
        if (!future) total += count;
        col.push({ key, count, future, date });
      }
      columns.push(col);
    }

    // Month labels: show label at the first column where the month changes.
    // We track which column each month-change occurs at.
    const monthLabels: { colIndex: number; label: string }[] = [];
    let lastMonth = -1;
    for (let w = 0; w < columns.length; w++) {
      const firstDay = columns[w][0].date;
      const month = firstDay.getMonth();
      if (month !== lastMonth) {
        // Don't show a label in the very last column — it would overflow.
        if (w < WEEKS - 1) {
          monthLabels.push({ colIndex: w, label: MONTH_NAMES[month] });
        }
        lastMonth = month;
      }
    }

    return { columns, total, monthLabels };
  }, [progress]);

  const colStep = CELL_SIZE + CELL_GAP;
  const gridWidth = WEEKS * colStep - CELL_GAP;
  const gridHeight = 7 * colStep - CELL_GAP;

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{total}</span> problems solved in the last 52 weeks.
      </p>

      <div className="overflow-x-auto pb-2">
        <div style={{ paddingLeft: DAY_LABEL_WIDTH }}>
          {/* Month labels row */}
          <div
            className="relative mb-1"
            style={{ width: gridWidth, height: 16 }}
          >
            {monthLabels.map(({ colIndex, label }) => (
              <span
                key={label + colIndex}
                className="absolute text-xs text-muted-foreground"
                style={{ left: colIndex * colStep }}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Day labels + grid */}
        <div className="flex gap-0" style={{ alignItems: "flex-start" }}>
          {/* Day-of-week labels (Mon, Wed, Fri) */}
          <div
            className="flex flex-col text-xs text-muted-foreground select-none shrink-0"
            style={{ width: DAY_LABEL_WIDTH, gap: CELL_GAP }}
          >
            {/* Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6 */}
            {["", "Mon", "", "Wed", "", "Fri", ""].map((label, i) => (
              <div
                key={i}
                style={{ height: CELL_SIZE, lineHeight: `${CELL_SIZE}px` }}
                className="text-right pr-1"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Heatmap grid */}
          <div
            style={{
              display: "grid",
              gridTemplateRows: `repeat(7, ${CELL_SIZE}px)`,
              gridAutoFlow: "column",
              gridAutoColumns: CELL_SIZE,
              gap: CELL_GAP,
              width: gridWidth,
              height: gridHeight,
            }}
          >
            {columns.flat().map((cell) =>
              cell.future ? (
                <div key={cell.key} style={{ width: CELL_SIZE, height: CELL_SIZE }} />
              ) : (
                <div
                  key={cell.key}
                  title={`${cell.count} solved on ${cell.key}`}
                  className={`rounded-sm ${levelClass(cell.count)}`}
                  style={{ width: CELL_SIZE, height: CELL_SIZE }}
                />
              ),
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
        <span>Less</span>
        {[0, 1, 2, 3, 5].map((n) => (
          <div
            key={n}
            className={`rounded-sm ${levelClass(n)}`}
            style={{ width: CELL_SIZE, height: CELL_SIZE }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
