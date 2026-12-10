import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Boxes, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TOPICS } from "@/data/problems";
import { getVisualizationsForTopic, VISUALIZATIONS } from "@/lib/visualizations/registry";

export const Route = createFileRoute("/visualizations/")({
  head: () => ({
    meta: [
      { title: "Visualization Lab | DSA Studio" },
      {
        name: "description",
        content: "Explore an interactive algorithm lesson for every DSA Studio topic.",
      },
    ],
  }),
  component: VisualizationsPage,
});

const topicLessons = TOPICS.map((topic) => ({
  topic,
  items: getVisualizationsForTopic(topic.slug),
})).filter(({ items }) => items.length > 0);

function VisualizationsPage() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return topicLessons.flatMap(({ topic: group, items }) => {
      if (topic && group.slug !== topic) return [];
      const matching = items.filter(
        (item) =>
          !term ||
          [item.name, item.description, group.name].some((text) =>
            text.toLowerCase().includes(term),
          ),
      );
      return matching.length ? [{ topic: group, items: matching }] : [];
    });
  }, [query, topic]);
  const resultCount = results.reduce((total, { items }) => total + items.length, 0);

  return (
    <AppShell title="Visualization Lab">
      <div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
        <header className="visualization-stage overflow-hidden rounded-xl border border-border/70 p-5 sm:p-8">
          <div className="max-w-2xl">
            <div className="mb-4 grid size-11 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Boxes aria-hidden="true" className="size-6" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Visualization Lab</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Step through an algorithm, change its input, and see how each decision changes the
              result.
            </p>
            <p className="mt-4 text-sm font-medium text-foreground">
              {VISUALIZATIONS.length} interactive lessons across {topicLessons.length} topics
            </p>
          </div>
        </header>

        <div className="grid gap-3 rounded-xl border border-border/70 bg-card p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
          <label className="grid min-w-0 gap-1.5 text-sm font-medium">
            Find a visualization
            <span className="relative block">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by algorithm or topic"
                className="h-11 bg-background pl-9 text-base sm:text-sm"
              />
            </span>
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-medium">
            Topic
            <select
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="h-11 min-w-0 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All topics</option>
              {topicLessons.map(({ topic }) => (
                <option key={topic.slug} value={topic.slug}>
                  {topic.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p role="status" className="text-sm text-muted-foreground">
          {resultCount} {resultCount === 1 ? "lesson" : "lessons"}
        </p>
        {results.length === 0 && (
          <EmptyState
            title="No matching visualizations"
            description="Try another search or choose All topics."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setTopic("");
                }}
              >
                Clear filters
              </Button>
            }
          />
        )}
        {results.map(({ topic, items }) => (
          <section key={topic.slug} aria-labelledby={"lab-" + topic.slug} className="space-y-2">
            <h2 id={"lab-" + topic.slug} className="text-base font-semibold">
              {topic.name}
            </h2>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <Link
                  key={item.id}
                  to="/visualizations/$id"
                  params={{ id: item.id }}
                  className="group flex min-w-0 items-start justify-between gap-3 rounded-xl border border-border/70 bg-card p-4 shadow-sm transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold group-hover:text-primary">{item.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
