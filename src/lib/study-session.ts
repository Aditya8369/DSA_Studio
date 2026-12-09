import { z } from "zod";
import { ALL_PLACEMENTS, PROBLEM_MAP, type Difficulty } from "@/data/problems";
import type { ProgressMap } from "@/lib/progress-store";

export const STUDY_MODES = ["mixed", "new", "revision"] as const;
export const STUDY_SIZES = [3, 5, 8] as const;
export type StudyMode = (typeof STUDY_MODES)[number];

const studyItemSchema = z.object({
  problemId: z.string(),
  topicSlug: z.string(),
  kind: z.enum(["new", "revision"]),
  status: z.enum(["queued", "done", "skipped"]),
});
const studySessionSchema = z.object({
  version: z.literal(1),
  mode: z.enum(STUDY_MODES),
  items: z.array(studyItemSchema).min(1).max(8),
});

export type StudyItem = z.infer<typeof studyItemSchema>;
export type StudySession = z.infer<typeof studySessionSchema>;

export interface StudyOptions {
  mode: StudyMode;
  topic: string;
  difficulty: Difficulty | "all";
  size: (typeof STUDY_SIZES)[number];
}

export function buildStudyPlan(options: StudyOptions, progress: ProgressMap): StudyItem[] {
  const seen = new Set<string>();
  const revision: StudyItem[] = [];
  const byTopic = new Map<string, StudyItem[]>();
  for (const { problemId, topicSlug } of ALL_PLACEMENTS) {
    if (seen.has(problemId) || (options.topic !== "all" && options.topic !== topicSlug)) continue;
    const problem = PROBLEM_MAP[problemId];
    if (!problem || (options.difficulty !== "all" && options.difficulty !== problem.difficulty))
      continue;

    seen.add(problemId);
    const entry = progress[problemId];
    const item: StudyItem = { problemId, topicSlug, kind: "new", status: "queued" };
    if (entry?.needsRevision) {
      revision.push({ ...item, kind: "revision" });
    } else if (!entry?.completed) {
      const topicItems = byTopic.get(topicSlug);
      if (topicItems) topicItems.push(item);
      else byTopic.set(topicSlug, [item]);
    }
  }
  const lastReviewed = ({ problemId }: StudyItem) =>
    Date.parse(progress[problemId]?.lastRevisedAt ?? "") || 0;
  revision.sort((a, b) => lastReviewed(a) - lastReviewed(b));

  // Alternate topics while keeping each topic's original roadmap order.
  const fresh: StudyItem[] = [];
  for (let index = 0; fresh.length < options.size; index++) {
    const round = Array.from(byTopic.values()).flatMap((items) =>
      items[index] ? [items[index]] : [],
    );
    if (round.length === 0) break;
    fresh.push(...round);
  }

  if (options.mode === "new") return fresh.slice(0, options.size);
  if (options.mode === "revision") return revision.slice(0, options.size);

  const mixed: StudyItem[] = [];
  for (let index = 0; mixed.length < options.size; index++) {
    const reviewItem = revision[index];
    const freshItem = fresh[index];
    if (!reviewItem && !freshItem) break;
    if (reviewItem) mixed.push(reviewItem);
    if (freshItem) mixed.push(freshItem);
  }
  return mixed.slice(0, options.size);
}

export function parseStudySession(raw: string | null): StudySession | null {
  if (!raw) return null;
  try {
    const result = studySessionSchema.safeParse(JSON.parse(raw));
    if (!result.success) return null;

    const seen = new Set<string>();
    const items = result.data.items.filter(({ problemId, topicSlug }) => {
      if (
        seen.has(problemId) ||
        !ALL_PLACEMENTS.some(
          (placement) => placement.problemId === problemId && placement.topicSlug === topicSlug,
        )
      )
        return false;
      seen.add(problemId);
      return true;
    });
    return items.length > 0 ? { ...result.data, items } : null;
  } catch {
    return null;
  }
}

export function studySessionKey(owner: string): string {
  return `dsa-studio:study-session:${owner}`;
}
