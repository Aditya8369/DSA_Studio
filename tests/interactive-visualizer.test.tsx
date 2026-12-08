import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { InteractiveVisualizer } from "@/components/visualizations/InteractiveVisualizer";
import { getVisualization } from "@/lib/visualizations/registry";

afterEach(cleanup);

describe("InteractiveVisualizer", () => {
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
