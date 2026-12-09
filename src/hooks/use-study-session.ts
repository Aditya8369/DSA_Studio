import { useState } from "react";
import { parseStudySession, studySessionKey, type StudySession } from "@/lib/study-session";

export function useStudySession(owner: string) {
  const key = studySessionKey(owner);
  const [session, setSession] = useState(() => {
    try {
      return parseStudySession(window.sessionStorage.getItem(key));
    } catch {
      return null;
    }
  });
  const [storageError, setStorageError] = useState(false);

  function save(next: StudySession | null) {
    setSession(next);
    try {
      if (next) window.sessionStorage.setItem(key, JSON.stringify(next));
      else window.sessionStorage.removeItem(key);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  return { session, save, storageError };
}
