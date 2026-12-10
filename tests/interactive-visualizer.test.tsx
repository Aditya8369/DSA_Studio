import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { InteractiveVisualizer } from "@/components/visualizations/InteractiveVisualizer";
import { TOPICS } from "@/data/problems";
import { getVisualization, getVisualizationsForTopic } from "@/lib/visualizations/registry";

afterEach(cleanup);

describe("InteractiveVisualizer", () => {
  it("provides a playable lesson for every catalog topic", () => {
    for (const topic of TOPICS) {
      expect(getVisualizationsForTopic(topic.slug).length, topic.name).toBeGreaterThan(0);
    }
  });

  it("keeps the Binary Search comparison count and pseudocode in sync with keyboard navigation", () => {
    const definition = getVisualization("binary-search")!;
    render(<InteractiveVisualizer definition={definition} initialStep={2} />);
    const region = screen.getByRole("region", { name: "Binary Search player" });
    expect(screen.getByText("Compare the midpoint", { selector: "h3" })).toBeDefined();
    expect(screen.getByText("Comparisons").nextElementSibling?.textContent).toBe("1");
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(screen.getByText("Discard the left half", { selector: "h3" })).toBeDefined();
    expect(
      screen
        .getByText("if array[mid] < target: left = mid + 1")
        .parentElement?.getAttribute("aria-current"),
    ).toBe("step");
  });

  it("derives the Fenwick result from custom input and rejects an oversized prefix", () => {
    const definition = getVisualization("fenwick-prefix-query");
    if (definition?.kind !== "trace") throw new Error("Missing Fenwick lesson");
    expect(definition.parseInput("1, 4, 2 | 4").ok).toBe(false);
    const parsed = definition.parseInput("1, 4, 2 | 2");
    if (!parsed.ok) throw new Error(parsed.error);
    expect(definition.generateSteps(parsed.input).at(-1)?.facts).toEqual([
      { label: "Prefix sum", value: 5 },
    ]);
  });

  it("seeks, restarts playback, and resets when applying an equally long trace", () => {
    const definition = getVisualization("selection-sort");
    if (!definition) throw new Error("Missing selection sort");
    render(<InteractiveVisualizer definition={definition} />);

    const timeline = screen.getByRole<HTMLInputElement>("slider", { name: "Step timeline" });
    const length = timeline.max;
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(timeline.value).toBe("1");

    fireEvent.click(screen.getByRole("button", { name: "Custom input" }));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "90, 12, 41, -15, 32, 81, 22" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply input" }));
    expect(timeline.max).toBe(length);
    expect(timeline.value).toBe("0");
    expect(screen.getByRole("img", { name: /Array: 90, 12, 41, -15/ })).toBeDefined();

    fireEvent.change(timeline, { target: { value: timeline.max } });
    expect(screen.getByRole("status").textContent).toContain("Array sorted.");
    fireEvent.click(screen.getByRole("button", { name: "Replay execution" }));
    expect(timeline.value).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Pause execution" }));
    expect(screen.getByRole("button", { name: "Play execution" })).toBeDefined();
  });
});
