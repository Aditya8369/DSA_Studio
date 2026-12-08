import type { SortingStep } from "./types";

export function arrayMark(
  step: SortingStep,
  index: number,
): "ordinary" | "compared" | "swapped" | "complete" | "outside" | "pending" {
  if (step.search) {
    if (step.search.mid === index) return step.search.found ? "complete" : "compared";
    return index < step.search.left || index > step.search.right ? "outside" : "ordinary";
  }
  if (step.monotonic) {
    if (step.monotonic.current === index) return "compared";
    if (step.monotonic.next[index] !== null) return "complete";
    return step.monotonic.stack.includes(index) ? "pending" : "ordinary";
  }
  if (step.comparing?.includes(index)) return step.swapped ? "swapped" : "compared";
  return step.sortedIndices.includes(index) ? "complete" : "ordinary";
}
