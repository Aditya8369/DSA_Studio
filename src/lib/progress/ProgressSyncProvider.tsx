import { useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import { AuthContext } from "../auth/auth-context";

import { attachCloudProgress, ProgressAccessContext } from "../progress-store";

import {
  createBrowserProgressRepository,
  type BrowserProgressRepository,
  type BrowserProgressSnapshot,
} from "./browser-repository";

import { supabaseProgressTransport } from "./progress-transport";

interface Binding {
  userId: string;
  repository: BrowserProgressRepository;
}

interface ProgressSyncProviderProps {
  children: ReactNode;
}

function subscribeEmpty(): () => void {
  return () => {};
}

function getEmptySnapshot(): null {
  return null;
}

interface SyncStatusProps {
  repository: BrowserProgressRepository | null;
  state: BrowserProgressSnapshot | null;
}

function SyncStatus({ repository, state }: SyncStatusProps) {
  const auth = useContext(AuthContext);

  const [signOutError, setSignOutError] = useState<string | null>(null);

  const busy = state?.status === "syncing";

  async function signOut() {
    setSignOutError(null);

    try {
      await auth?.signOut();
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : "Unable to sign out.");
    }
  }

  const message = !state?.ready
    ? state?.offline
      ? "Offline: no saved account progress is available on this device."
      : (state?.error ?? "Loading account progress...")
    : (state.error ??
      (state.offline
        ? "Offline: changes will sync when you reconnect."
        : state.pending > 0
          ? `${state.pending} pending progress change(s).`
          : busy
            ? "Synchronizing progress..."
            : null));

  if (!message && !state?.storageWarning && !signOutError) {
    return null;
  }

  return (
    <section
      aria-label="Progress synchronization"
      className="border-b bg-background px-4 py-2 text-sm"
    >
      {message && <p role="status">{message}</p>}

      {!state?.ready && (
        <p className="mt-1 text-muted-foreground">
          Learning pages remain available. Progress editing will become available when account
          progress loads.
        </p>
      )}

      {state?.storageWarning && <p role="alert">{state.storageWarning}</p>}

      <div className="flex flex-wrap gap-2">
        {(!state?.ready || state.error || state.pending > 0 || state.storageWarning) && (
          <button
            type="button"
            className="mt-2 rounded border px-3 py-1"
            disabled={!repository || busy || state?.offline}
            onClick={() => void repository?.sync()}
          >
            Retry sync
          </button>
        )}

        {!state?.ready && (
          <button
            type="button"
            className="mt-2 rounded border px-3 py-1"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        )}
      </div>

      {signOutError && <p role="alert">{signOutError}</p>}
    </section>
  );
}

export function ProgressSyncProvider({ children }: ProgressSyncProviderProps) {
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error("ProgressSyncProvider requires AuthProvider.");
  }

  const userId = auth.status === "authenticated" ? (auth.user?.id ?? null) : null;

  const [binding, setBinding] = useState<Binding | null>(null);

  useEffect(() => {
    if (!userId) {
      setBinding(null);
      return;
    }

    const repository = createBrowserProgressRepository({
      userId,
      transport: supabaseProgressTransport,
    });

    const detach = attachCloudProgress(repository);

    repository.start();

    setBinding({
      userId,
      repository,
    });

    return () => {
      detach();
      repository.dispose();
    };
  }, [userId]);

  // Do not expose the previous account's repository
  // during an authentication transition.
  const repository = userId && binding?.userId === userId ? binding.repository : null;

  const state = useSyncExternalStore<BrowserProgressSnapshot | null>(
    repository?.subscribe ?? subscribeEmpty,
    repository?.getSnapshot ?? getEmptySnapshot,
    getEmptySnapshot,
  );

  const isGuest = !userId && auth.status !== "loading" && auth.status !== "authenticated";

  const ready = isGuest || Boolean(repository && state?.ready);

  const owner = isGuest ? "guest" : userId ? `account:${userId}` : "loading";

  return (
    <ProgressAccessContext.Provider
      value={{
        owner,
        ready,
        repository,
      }}
    >
      {!isGuest && <SyncStatus key={owner} repository={repository} state={state} />}

      {children}
    </ProgressAccessContext.Provider>
  );
}
