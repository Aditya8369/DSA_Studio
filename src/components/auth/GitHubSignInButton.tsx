import { useState } from "react";
import { Github, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

interface GitHubSignInButtonProps {
  next?: string;
}

export function GitHubSignInButton({ next = "/" }: GitHubSignInButtonProps) {
  const { signInWithGitHub, status } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setLoading(true);
    setError(null);

    try {
      await signInWithGitHub(next);
    } catch {
      setError("Unable to sign in with GitHub. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-3">
      <Button
        type="button"
        className="w-full gap-2"
        size="lg"
        onClick={handleSignIn}
        disabled={loading || status === "unavailable"}
        aria-busy={loading}
      >
        {loading ? <Loader2 className="size-4 animate-spin" /> : <Github className="size-4" />}

        {loading ? "Redirecting to GitHub..." : "Continue with GitHub"}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {status === "unavailable" && (
        <p className="text-sm text-muted-foreground">
          Authentication is currently unavailable. You can continue as a guest.
        </p>
      )}
    </div>
  );
}
