import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { InteractiveVisualizer } from "@/components/visualizations/InteractiveVisualizer";
import { getProblem, TOPICS } from "@/data/problems";
import {
  getRelatedPracticeProblems,
  getVisualization,
  getVisualizationsForTopic,
  VISUALIZATIONS,
} from "@/lib/visualizations/registry";
import { getVisualizationScenarios } from "@/lib/visualizations/scenarios";

afterEach(cleanup);

describe("InteractiveVisualizer", () => {
  it("resolves related practice IDs against the catalog and ignores inherited keys", () => {
    expect(getRelatedPracticeProblems("binary-search", getProblem).map(({ id }) => id)).toEqual([
      "binary-search",
      "search-insert-position",
      "sqrtx",
    ]);
    expect(getRelatedPracticeProblems("constructor", getProblem)).toEqual([]);
    expect(getRelatedPracticeProblems("__proto__", getProblem)).toEqual([]);
  });

  it("provides a playable lesson for every catalog topic", () => {
    for (const topic of TOPICS) {
      expect(getVisualizationsForTopic(topic.slug).length, topic.name).toBeGreaterThan(0);
    }
  });

  it("provides a valid alternate case for every algorithm lesson", () => {
    for (const definition of VISUALIZATIONS) {
      if (definition.id === "array-operations") continue;
      const scenarios = getVisualizationScenarios(definition);
      expect(scenarios.length, definition.id).toBeGreaterThan(0);
      for (const [label, text] of scenarios) {
        expect(definition.parseInput(text).ok, definition.id + " " + label).toBe(true);
      }
    }
  });

  it("shows array shifts and lets a completed result feed the next operation", () => {
    const definition = getVisualization("array-operations")!;
    render(<InteractiveVisualizer definition={definition} />);
    fireEvent.click(screen.getByRole("button", { name: "Trace insert" }));
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Use result" }).disabled).toBe(
      true,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText("Move index 3 to 4.")).toBeDefined();
    const timeline = screen.getByRole<HTMLInputElement>("slider", { name: "Step timeline" });
    fireEvent.change(timeline, { target: { value: timeline.max } });
    fireEvent.click(screen.getByRole("button", { name: "Use result" }));
    expect(screen.getByLabelText<HTMLInputElement>("Array values").value).toBe("4, 5, 7, -2, 9");
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.change(screen.getByLabelText("Index"), { target: { value: "9" } });
    fireEvent.click(screen.getByRole("button", { name: "Trace delete" }));
    expect(screen.getByRole("alert").textContent).toContain("Use an index from 0 to 4.");
  });

  it("makes every supported array operation directly selectable", () => {
    const definition = getVisualization("array-operations")!;
    render(<InteractiveVisualizer definition={definition} />);

    for (const operation of [
      "Access",
      "Update",
      "Insert",
      "Append",
      "Delete",
      "Pop",
      "Search",
      "Traverse",
      "Swap",
      "Reverse",
    ]) {
      const button = screen.getByRole("button", { name: operation });
      fireEvent.click(button);
      expect(button.getAttribute("aria-pressed"), operation).toBe("true");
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

  it("shows cumulative comparison and write counts that follow the current sorting step", () => {
    const definition = getVisualization("bubble-sort")!;
    render(<InteractiveVisualizer definition={definition} />);
    const counters = () =>
      [...screen.getByLabelText("Algorithm work counters").querySelectorAll("dd")].map(
        (node) => node.textContent,
      );

    expect(counters()).toEqual(["0", "0"]);
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(counters()).toEqual(["1", "2"]);
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(counters()).toEqual(["2", "2"]);
    fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
    expect(counters()).toEqual(["1", "2"]);

    const timeline = screen.getByRole<HTMLInputElement>("slider", { name: "Step timeline" });
    fireEvent.change(timeline, { target: { value: timeline.max } });
    expect(counters()).toEqual(["20", "20"]);
    fireEvent.click(screen.getByRole("button", { name: "Replay execution" }));
    expect(counters()).toEqual(["0", "0"]);
  });

  it("recomputes sorting counters for custom input and after restoring the default", () => {
    const definition = getVisualization("bubble-sort")!;
    render(<InteractiveVisualizer definition={definition} />);
    const counters = () =>
      [...screen.getByLabelText("Algorithm work counters").querySelectorAll("dd")].map(
        (node) => node.textContent,
      );

    fireEvent.click(screen.getByRole("button", { name: "Custom input" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "1, 2" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply input" }));
    expect(counters()).toEqual(["0", "0"]);

    const timeline = screen.getByRole<HTMLInputElement>("slider", { name: "Step timeline" });
    fireEvent.change(timeline, { target: { value: timeline.max } });
    expect(counters()).toEqual(["1", "0"]);

    fireEvent.click(screen.getByRole("button", { name: "Custom input" }));
    fireEvent.click(screen.getByRole("button", { name: "Restore default" }));
    expect(counters()).toEqual(["0", "0"]);
    fireEvent.change(timeline, { target: { value: timeline.max } });
    expect(counters()).toEqual(["20", "20"]);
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
