import { useId, useMemo, useState } from "react";
import { ChevronDown, RotateCcw, Sparkles } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useStepPlayer } from "@/hooks/use-step-player";
import { DEFAULT_SCENE_CAMERA } from "@/lib/visualizations/camera";
import { GraphVisualization } from "./GraphVisualization";
import { SortingVisualization } from "./SortingVisualization";
import { SpatialVisualization } from "./SpatialVisualization";
import { VisualizationControls } from "./VisualizationControls";
import type {
  GraphInput,
  GraphStep,
  SortingInput,
  SortingStep,
  VisualizationDefinition,
} from "@/lib/visualizations/types";

export function InteractiveVisualizer(props: {
  definition: VisualizationDefinition;
  className?: string;
}) {
  return <VisualizationPlayer key={props.definition.id} {...props} />;
}

function VisualizationPlayer({
  definition,
  className = "",
}: {
  definition: VisualizationDefinition;
  className?: string;
}) {
  const [input, setInput] = useState<GraphInput | SortingInput>(definition.defaultInput);
  const [raw, setRaw] = useState(definition.defaultValueText);
  const [error, setError] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const [view, setView] = useState<"2D" | "3D">("2D");
  const [camera, setCamera] = useState(DEFAULT_SCENE_CAMERA);
  const [customOpen, setCustomOpen] = useState(false);
  const inputId = useId();

  const steps = useMemo(() => {
    if (definition.kind === "graph") {
      return definition.generateSteps(input as GraphInput) as GraphStep[];
    }
    return definition.generateSteps(input as SortingInput) as SortingStep[];
  }, [definition, input]);

  const player = useStepPlayer(steps.length, speed);
  const step = steps[Math.min(player.index, steps.length - 1)];

  const applyCustomInput = () => {
    const result = definition.parseInput(raw);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    player.reset();
    setInput(result.input);
    setCustomOpen(false);
  };

  const restoreDefault = () => {
    player.reset();
    setInput(definition.defaultInput);
    setRaw(definition.defaultValueText);
    setError(null);
  };

  return (
    <div className={`space-y-3.5 ${className}`}>
      <div role="group" aria-label="Visualization view" className="flex justify-end gap-1">
        {(["2D", "3D"] as const).map((mode) => (
          <Button
            key={mode}
            type="button"
            size="sm"
            variant={mode === view ? "secondary" : "ghost"}
            aria-pressed={mode === view}
            onClick={() => setView(mode)}
          >
            {mode}
          </Button>
        ))}
      </div>
      {definition.kind === "graph" && step ? (
        <GraphVisualization
          input={input as GraphInput}
          step={step as GraphStep}
          spatial={
            view === "3D" && (
              <SpatialVisualization
                scene={{ kind: "graph", input: input as GraphInput, step: step as GraphStep }}
                camera={camera}
                setCamera={setCamera}
              />
            )
          }
        />
      ) : step ? (
        <SortingVisualization
          step={step as SortingStep}
          spatial={
            view === "3D" && (
              <SpatialVisualization
                scene={{ kind: "array", step: step as SortingStep }}
                camera={camera}
                setCamera={setCamera}
              />
            )
          }
        />
      ) : null}

      {/* Step Explanation Status Banner */}
      <div
        className="rounded-lg border border-border/80 bg-surface-muted/80 px-3.5 py-2.5 text-sm text-foreground shadow-xs"
        role="status"
        aria-live="polite"
      >
        <span className="font-semibold text-primary mr-1.5">Step {player.index + 1}:</span>
        {step?.message}
      </div>

      {/* Playback Controls */}
      <VisualizationControls
        index={player.index}
        total={steps.length}
        playing={player.playing}
        speed={speed}
        atStart={player.atStart}
        atEnd={player.atEnd}
        onToggle={player.toggle}
        onNext={player.next}
        onPrev={player.prev}
        onReset={player.reset}
        onSeek={player.seek}
        onSpeedChange={setSpeed}
      />

      {/* Custom Input Accordion */}
      <Collapsible
        open={customOpen}
        onOpenChange={setCustomOpen}
        className="rounded-lg border border-border/70 bg-surface/80 p-3"
      >
        <CollapsibleTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-between text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Custom input
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 transition-transform ${customOpen ? "rotate-180" : ""}`}
            />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3">
          <div className="space-y-2">
            <label htmlFor={inputId} className="text-xs font-medium text-foreground">
              {definition.inputHint}
            </label>
            <Textarea
              id={inputId}
              value={raw}
              onChange={(e) => {
                setRaw(e.target.value);
                if (error) setError(null);
              }}
              rows={3}
              className="font-mono text-xs bg-surface border-border text-foreground"
              aria-invalid={!!error}
              aria-describedby={error ? `${inputId}-error` : undefined}
            />
            {error && (
              <p
                id={`${inputId}-error`}
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="button" size="sm" onClick={applyCustomInput}>
                Apply input
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={restoreDefault}>
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Restore default
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
