import {
  ALL_PLACEMENTS,
  getProblem,
  getTopic,
  type Difficulty,
  type Placement,
  type Platform,
  type Problem,
} from "@/data/problems";
import type { ProgressMap } from "@/lib/progress-store";

export const LIBRARY_DIFFICULTIES = ["Easy", "Medium", "Hard", "Unverified"] as const;
export const LIBRARY_PLATFORMS = ["LeetCode", "GFG", "CSES", "AtCoder"] as const;
export const LIBRARY_STATUSES = ["unsolved", "solved", "revision", "bookmarked"] as const;
export const LIBRARY_SORTS = ["title", "difficulty"] as const;
export const LIBRARY_PAGE_SIZE = 20;

export interface LibrarySearch {
  q?: string;
  topic?: string;
  difficulty?: Difficulty;
  platform?: Platform;
  status?: (typeof LIBRARY_STATUSES)[number];
  sort?: (typeof LIBRARY_SORTS)[number];
  page?: number;
  problem?: string;
}

const catalog = new Map<string, { problem: Problem; placements: Placement[] }>();
for (const placement of ALL_PLACEMENTS) {
  const entry = catalog.get(placement.problemId);
  if (entry) {
    entry.placements.push(placement);
  } else {
    const problem = getProblem(placement.problemId);
    if (problem) catalog.set(problem.id, { problem, placements: [placement] });
  }
}

function option<T extends string>(options: readonly T[], value: unknown): T | undefined {
  return options.find((entry) => entry === value);
}

export function validateLibrarySearch(search: Record<string, unknown>): LibrarySearch {
  const q = typeof search.q === "string" ? search.q.trim().slice(0, 100) : "";
  return {
    q: q || undefined,
    topic:
      typeof search.topic === "string" && ALL_PLACEMENTS.some((p) => p.topicSlug === search.topic)
        ? getTopic(search.topic)?.slug
        : undefined,
    difficulty: option(LIBRARY_DIFFICULTIES, search.difficulty),
    platform: option(LIBRARY_PLATFORMS, search.platform),
    status: option(LIBRARY_STATUSES, search.status),
    sort: option(LIBRARY_SORTS, search.sort),
    page:
      typeof search.page === "number" && Number.isSafeInteger(search.page) && search.page > 1
        ? search.page
        : undefined,
    problem:
      typeof search.problem === "string" && catalog.has(search.problem)
        ? search.problem
        : undefined,
  };
}

export function findLibraryProblems(search: LibrarySearch, progress: ProgressMap = {}) {
  const terms = search.q?.toLowerCase().split(/\s+/) ?? [];
  const results: { problem: Problem; placement: Placement }[] = [];
  for (const { problem, placements } of catalog.values()) {
    if (search.problem && search.problem !== problem.id) continue;
    if (search.difficulty && search.difficulty !== problem.difficulty) continue;
    if (search.platform && search.platform !== problem.platform) continue;
    const entry = progress[problem.id];
    if (search.status === "solved" && !entry?.completed) continue;
    if (search.status === "unsolved" && entry?.completed) continue;
    if (search.status === "revision" && !entry?.needsRevision) continue;
    if (search.status === "bookmarked" && !entry?.bookmarked) continue;

    const placement = placements.find((item) => {
      if (search.topic && item.topicSlug !== search.topic) return false;
      if (!terms.length) return true;
      const searchable = [
        problem.title,
        problem.id,
        problem.platform,
        problem.difficulty,
        item.topicName,
        item.levelTitle,
        item.partTitle,
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => searchable.includes(term));
    });
    if (placement) results.push({ problem, placement });
  }

  const byTitle = (a: Problem, b: Problem) => a.title.localeCompare(b.title, "en");
  if (search.sort === "title") results.sort((a, b) => byTitle(a.problem, b.problem));
  if (search.sort === "difficulty") {
    results.sort(
      (a, b) =>
        LIBRARY_DIFFICULTIES.indexOf(a.problem.difficulty) -
          LIBRARY_DIFFICULTIES.indexOf(b.problem.difficulty) || byTitle(a.problem, b.problem),
    );
  }
  return results;
}
