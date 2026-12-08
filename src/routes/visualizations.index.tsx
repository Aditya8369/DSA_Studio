import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Network } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { VISUALIZATIONS } from "@/lib/visualizations/registry";

export const Route = createFileRoute("/visualizations/")({
  head: () => ({
    meta: [
      { title: "Visualizations — DSA Studio" },
      { name: "description", content: "Explore sorting and graph algorithms step by step." },
    ],
  }),
  component: VisualizationsPage,
});

const groups = [
  { kind: "graph", title: "Graph traversal", icon: Network },
  { kind: "sorting", title: "Sorting", icon: BarChart3 },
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
            Step through an algorithm, change its input, and see how each decision changes the
            result.
          </p>
        </header>
        {groups.map(({ kind, title, icon: Icon }) => (
          <section key={kind} aria-labelledby={kind} className="space-y-3">
            <h2 id={kind} className="flex items-center gap-2 text-lg font-semibold">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              {title}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {VISUALIZATIONS.filter((item) => item.kind === kind).map((item) => (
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
