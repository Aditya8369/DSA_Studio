import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Layers, Network, Search, TreePine } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { VISUALIZATIONS } from "@/lib/visualizations/registry";

export const Route = createFileRoute("/visualizations/")({
  head: () => ({
    meta: [
      { title: "Visualizations — DSA Studio" },
      {
        name: "description",
        content: "Explore graph, tree, search, stack, and sorting algorithms in 2D and 3D.",
      },
    ],
  }),
  component: VisualizationsPage,
});

const groups = [
  { topic: "graphs", title: "Graph traversal", icon: Network },
  { topic: "trees", title: "Trees", icon: TreePine },
  { topic: "sorting", title: "Sorting", icon: BarChart3 },
  { topic: "binary-search", title: "Binary search", icon: Search },
  { topic: "stack-queue", title: "Stacks", icon: Layers },
] as const;

function VisualizationsPage() {
  return (
    <AppShell title="Visualizations">
      <div className="mx-auto w-full max-w-5xl space-y-8 pb-8">
        <header className="rounded-xl border border-border/70 bg-card px-5 py-6 shadow-sm sm:px-7">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Algorithm visualizations
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Play each trace in 2D or rotate and tilt the 3D view. Try your own input to see how the
            algorithm responds.
          </p>
        </header>
        {groups.map(({ topic, title, icon: Icon }) => (
          <section key={topic} aria-labelledby={topic} className="space-y-3">
            <h2 id={topic} className="flex items-center gap-2 text-lg font-semibold">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              {title}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {VISUALIZATIONS.filter((item) => item.topicSlug === topic).map((item) => (
                <Link
                  key={item.id}
                  to="/visualizations/$id"
                  params={{ id: item.id }}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-card p-4 shadow-sm transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <div>
                    <h3 className="font-semibold group-hover:text-primary">{item.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
