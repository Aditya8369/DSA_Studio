import { useRef, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, CreditCard, FlaskConical, Gift, Link2, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ProgressBar";

const plans = [
  {
    id: "plus",
    name: "Plus",
    price: 199,
    goal: 5,
    description: "For regular practice.",
    features: ["Larger study queues", "More custom sheets"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 399,
    goal: 10,
    description: "For a more intensive study routine.",
    features: ["More publishing options", "In-depth progress reports"],
  },
] as const;

export const Route = createFileRoute("/pricing")({
  validateSearch: (search): { ref?: string } => ({
    ref:
      typeof search.ref === "string" && /^demo-[a-f0-9-]{36}$/.test(search.ref)
        ? search.ref
        : undefined,
  }),
  head: () => ({ meta: [{ title: "Pricing Sandbox | DSA Studio" }] }),
  component: Pricing,
});

function Pricing() {
  const { ref } = Route.useSearch();
  const demoHeading = useRef<HTMLHeadingElement>(null);
  const [selection, setSelection] = useState<(typeof plans)[number]["id"]>("plus");
  const [referral, setReferral] = useState("");
  const [invites, setInvites] = useState(0);
  const [paid, setPaid] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState("");
  const selected = plans.find((plan) => plan.id === selection) ?? plans[0];
  const unlocked = Boolean(paid[selected.id] || invites >= selected.goal);

  async function shareLink() {
    const link =
      referral || new URL(`/pricing?ref=demo-${crypto.randomUUID()}`, window.location.origin).href;
    setReferral(link);
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Sample referral link copied.");
    } catch {
      setMessage("Select the sample URL to copy it manually.");
    }
  }

  return (
    <AppShell title="Pricing">
      <div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
        <header className="rounded-xl border border-border bg-card p-5 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <FlaskConical aria-hidden="true" className="size-4" /> Sandbox
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Choose how you’d unlock a plan
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Try a sample checkout or unlock a plan through demo invitations. No money is collected
            and your real access stays the same.
          </p>
          {ref && (
            <p role="status" className="mt-3 text-sm font-medium text-primary">
              You opened a sample referral link.
            </p>
          )}
        </header>
        <div className="grid gap-4 md:grid-cols-3">
          <section className="flex flex-col rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold">Free</h2>
            <p className="mt-1 text-sm text-muted-foreground">Start learning at your own pace.</p>
            <p className="my-4 text-3xl font-semibold">₹0</p>
            <ul className="mb-5 flex-1 space-y-2 text-sm">
              <Feature text="Practice catalog and visualizations" />
              <Feature text="Study sessions and saved notes" />
            </ul>
            <Button asChild variant="outline">
              <Link to="/practice">Browse practice</Link>
            </Button>
          </section>
          {plans.map((plan) => (
            <section
              key={plan.id}
              className={`flex flex-col rounded-xl border bg-card p-5 ${selection === plan.id ? "border-primary shadow-sm" : "border-border"}`}
            >
              <h2 className="text-lg font-semibold">{plan.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              <div className="my-4">
                <p className="text-3xl font-semibold">
                  ₹{plan.price}{" "}
                  <span className="text-sm font-normal text-muted-foreground">/ month</span>
                </p>
                <p className="mt-1 text-sm font-medium text-primary">
                  Or invite {plan.goal} people
                </p>
              </div>
              <ul aria-label="Example plan features" className="mb-5 flex-1 space-y-2 text-sm">
                {plan.features.map((feature) => (
                  <Feature key={feature} text={feature} />
                ))}
              </ul>
              <Button
                type="button"
                aria-pressed={selection === plan.id}
                variant={selection === plan.id ? "default" : "outline"}
                onClick={() => {
                  setSelection(plan.id);
                  setMessage("");
                  demoHeading.current?.focus();
                }}
              >
                Try {plan.name}
              </Button>
            </section>
          ))}
        </div>
        <section
          className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6"
          aria-labelledby="pricing-demo"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="pricing-demo"
              ref={demoHeading}
              tabIndex={-1}
              className="scroll-mt-24 text-lg font-semibold"
            >
              {selected.name} demo
            </h2>
            {unlocked && (
              <span className="text-sm font-medium text-success" role="status">
                Demo plan unlocked
              </span>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-lg border border-border bg-surface-muted/60 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <CreditCard className="size-4 text-primary" /> Sample checkout
              </h3>
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(paid[selected.id])}
                onClick={() => {
                  setPaid({ ...paid, [selected.id]: true });
                  setMessage(`Simulated ₹${selected.price} checkout complete.`);
                }}
              >
                {paid[selected.id] ? "Simulation complete" : `Simulate paying ₹${selected.price}`}
              </Button>
            </div>
            <div className="space-y-3 rounded-lg border border-border bg-surface-muted/60 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Users className="size-4 text-primary" /> Sample invitations
              </h3>
              <ProgressBar label="Demo invitations" value={(invites / selected.goal) * 100} />
              <p className="text-xs text-muted-foreground">
                {Math.min(invites, selected.goal)} of {selected.goal} demo sign-ups
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={shareLink}>
                  <Link2 /> Copy sample link
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={invites >= selected.goal}
                  onClick={() => setInvites((count) => count + 1)}
                >
                  <Gift /> Simulate a sign-up
                </Button>
              </div>
              {referral && (
                <Input
                  readOnly
                  aria-label="Sample referral URL"
                  value={referral}
                  onFocus={(e) => e.target.select()}
                />
              )}
            </div>
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
        </section>
      </div>
    </AppShell>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2">
      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /> {text}
    </li>
  );
}
