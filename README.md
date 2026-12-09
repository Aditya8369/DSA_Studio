# DSA Studio

A practice tracker for data structures and algorithms. Follow 22 ordered topics and a supplemental graph sheet, work through curated problems, and keep bookmarks, revision flags, and notes alongside your progress. Four interactive visualizations let you step through graph traversals and sorting algorithms.

[Live demo](https://dsa-studio-nine.vercel.app/) · [GitHub repository](https://github.com/KanishJebaMathewM/DSA_Studio) · [Features](#features) · [Contribute](#contributing) · [Community](#community)

![DSA Studio dashboard with example progress, topic summaries, and recent activity](docs/assets/readme/dashboard.webp)

## See DSA Studio in action

The screenshots and recordings below show the app running with sample progress in a local browser.

- [Dashboard](docs/assets/readme/dashboard.webp). See your completion summary and recent activity. Search for a topic or problem from the top bar.
- [Practice](docs/assets/readme/practice.webp). Browse topics in learning order and use search to narrow the list. Open a topic to filter its problems by difficulty, platform, or status.
- [Topic page](docs/assets/readme/topic.webp). Open a problem on its original platform, mark it complete, or save it to revisit.
- [Progress](docs/assets/readme/progress.webp). Review completions by topic and difficulty, and see what you solved recently.
- [Bookmarks](docs/assets/readme/bookmarks.webp). Find problems you saved and narrow the list with the global search.
- [Revision](docs/assets/readme/revision.webp). Revisit flagged problems and use the topic groups and filters.
- [Visualizations](docs/assets/readme/visualizations.webp). Step through a graph traversal and see the queue, visited nodes, and traversal order update.
- [Notes](docs/assets/readme/notes.webp). Save an approach or edge case beside the problem. The editor saves as you type.

<details>
<summary>View the practice and revision screens</summary>

![Practice topics in learning order](docs/assets/readme/practice.webp)
![Graph topic with problem filters and completion controls](docs/assets/readme/topic.webp)
![Completion breakdown and recent progress](docs/assets/readme/progress.webp)
![Bookmarks showing a saved graph problem and global search](docs/assets/readme/bookmarks.webp)
![Revision queue with topic and difficulty filters](docs/assets/readme/revision.webp)
![Breadth-first search with its active graph, queue, and traversal state](docs/assets/readme/visualizations.webp)
![Saved notes for a graph problem](docs/assets/readme/notes.webp)

</details>

### Short demos

- [From practice to revision](docs/assets/readme/practice-and-revision.mp4) follows one graph problem from completion and bookmarking to notes and the revision queue.
- [Sorting and graph playback](docs/assets/readme/algorithm-playback.mp4) shows Bubble Sort comparing values and BFS exploring nodes in queue order.

## Contents

- [Features](#features)
- [Progress synchronization](#progress-synchronization)
- [Learning roadmap](#learning-roadmap)
- [Interactive visualizations](#interactive-visualizations)
- [Architecture and project structure](#architecture-and-project-structure)
- [Getting started](#getting-started)
- [Optional authentication and database setup](#optional-authentication-and-database-setup)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Community](#community)
- [License](#license)

## Features

- **Problem Library** with searchable problems, shareable filters, sorting, and a random unsolved pick.
- **Study Sessions** with practice queues, a focus timer, and an editable weekly goal on the dashboard.
- **Custom sheets** with ordered practice, unlisted published snapshots, and revocable share links.
- **Interactive visualizations** with playback controls and 3D views for selected algorithms.
- **Notes Library** for finding and editing problem notes.

Open **Practice**, choose a topic, and use the difficulty and platform filters to find a problem. The problem link opens the original judge site. After solving it, mark it complete in DSA Studio. Bookmark problems you want to keep, flag the ones you want to review again, and add notes about the approach you tried.

**Dashboard** and **Progress** summarize what you have solved. **Bookmarks** keeps saved problems together. **Revision** lets you browse flagged problems as a list or grouped by topic. On a guest session, completion, flags, bookmarks, and notes persist in the current browser. Use the same browser and site origin to keep your progress available.

## Progress synchronization

Guests keep completion, bookmarks, revision flags, and notes in the current browser. With GitHub sign-in configured, DSA Studio syncs that progress through Supabase across signed-in sessions and devices. On first sign-in, it copies this browser’s guest progress if the account has no saved cloud progress. Pending updates retry when the browser reconnects. This uses periodic refresh, so changes on another device can take time to appear.

See the [progress synchronization guide](docs/progress-sync.md) for offline limits, account isolation, local testing, and database operation details.

## Learning roadmap

The 23 learning entries include the 22 ordered topics below and the separate **Graphs — Node-Based** practice sheet. The ordered topics are organized in three tiers.

<details>
<summary>Foundation · Topics 1–8</summary>

1. Math & Number Theory
2. Arrays
3. Strings
4. Hashing
5. Two Pointers
6. Sliding Window
7. Prefix Sum
8. Sorting

</details>

<details>
<summary>Intermediate · Topics 9–15</summary>

9. Linked Lists
10. Stack & Queue
11. Binary Search
12. Recursion & Backtracking
13. Trees
14. Heap / Priority Queue
15. Greedy

</details>

<details>
<summary>Advanced · Topics 16–22</summary>

16. Graphs
17. Dynamic Programming
18. Trie (Prefix Tree)
19. Bit Manipulation
20. Matrix / 2D Grid
21. String Algorithms
22. Segment Tree & Fenwick Tree

</details>

The problem catalog also covers techniques such as merge sort, shortest paths, backtracking, dynamic programming, and range queries. The four interactive tools below have their own playback controls and input examples.

## Interactive visualizations

| Algorithm                                                                          | What the player shows                                                     |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [Breadth-First Search](https://dsa-studio-nine.vercel.app/visualizations/bfs)      | Queue order, visited nodes, and the traversal from a selected start node. |
| [Depth-First Search](https://dsa-studio-nine.vercel.app/visualizations/dfs)        | Stack-based traversal and backtracking through the graph.                 |
| [Bubble Sort](https://dsa-studio-nine.vercel.app/visualizations/bubble-sort)       | Adjacent comparisons, swaps, and the growing sorted suffix.               |
| [Selection Sort](https://dsa-studio-nine.vercel.app/visualizations/selection-sort) | The current minimum and the growing sorted prefix.                        |

Use the example input or enter your own. Play the steps, pause, move forward or back, and reset to start over. Each visualization includes an explanation and pseudocode.

## Architecture and project structure

DSA Studio uses React 19 and TypeScript. TanStack Start and TanStack Router handle the server-rendered app and file-based routes. Vite builds the client and the Nitro server output. Tailwind CSS v4 and Radix UI provide styling and accessible controls. Supabase supplies optional GitHub sign-in and authenticated profiles.

Routes read topics and problem data from `src/data/`. The problem tables, dashboard, and progress views share the progress store. It uses local browser storage for guests and an account-scoped cache with Supabase synchronization for signed-in users. Visualization definitions select a pure graph or sorting step generator, while the player controls which step is displayed.

| Path                                                              | Responsibility                                                                                                             |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [`src/routes/`](src/routes/README.md)                             | Dashboard, practice, topic pages, progress, bookmarks, revision, visualization routes, login, and the protected workspace. |
| [`src/data/`](src/data/)                                          | Problem catalogs, topic definitions, learning order, and supplemental practice.                                            |
| [`src/components/`](src/components/)                              | App shell, problem rows, notes, authentication controls, and visualization UI.                                             |
| [`src/lib/progress-store.ts`](src/lib/progress-store.ts)          | Progress state, browser storage, and updates across tabs.                                                                          |
| [`src/lib/visualizations/`](src/lib/visualizations/)              | Visualization registry, input parsing, and step generators.                                                                |
| [`src/lib/auth/`](src/lib/auth/)                                  | Supabase clients, sign-in flow, session handling, and profile initialization.                                              |
| [`src/hooks/`](src/hooks/)                                        | Hooks for interactions such as visualization playback.                                                                     |
| [`public/`](public/)                                              | Static assets and theme art.                                                                                               |
| [`supabase/migrations/`](supabase/migrations/)                    | Database schema and row-level security migrations.                                                                         |
| [`tests/`](tests/) and [`.github/workflows/`](.github/workflows/) | Regression tests and continuous integration.                                                                               |

## Getting started

You need Node.js **22.12 or newer** and npm. Guest practice runs without a Supabase account or environment file.

```bash
git clone https://github.com/KanishJebaMathewM/DSA_Studio.git
cd DSA_Studio
npm ci
npm run dev
```

Open the URL printed by Vite. Start with **Practice** or search for **Graphs** on the dashboard.

### Checks and scripts

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```

`npm test` runs data-safety checks, cross-tab progress tests, visualization tests, and authentication and profile tests. `npm run lint` runs ESLint. `npm run build` produces the client and Nitro server output. Use `npm run test:auth` to run the authentication checks alone.

## Optional authentication and database setup

GitHub sign-in adds an authenticated profile and access to the workspace. Signed-in progress sync requires the progress database migrations. Cloud Sheets and My Drafts are marked as coming soon in the workspace.

1. Create a Supabase project and copy `.env.example` to `.env.local`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Create a GitHub OAuth app and set its callback to `https://<project-ref>.supabase.co/auth/v1/callback`. Enable GitHub in Supabase and enter the OAuth app credentials there.
3. Set the Supabase Site URL to your deployment origin. Allow the application callback URL for each environment. For development on port 8080, add `http://localhost:8080/auth/callback` and `http://localhost:8080/auth/callback?**`. Use the actual port if Vite starts on a different one. The query-compatible entry lets sign-in return to the requested route.
4. [Apply the migrations to the hosted project](docs/database.md#apply-migrations-to-a-hosted-project) before testing sign-in. They create the profile and progress tables and apply the account-level Row-Level Security policies. For a local database, use the [local setup instructions](docs/database.md#local-development).

The frontend uses the public publishable key. Keep the GitHub client secret and Supabase service-role keys in their respective server settings, and keep `.env.local` out of Git.

## Deployment

The public demo runs on Vercel. Import the repository, select Node.js 22 or newer, and use `npm run build`. Deploy the server and assets together so routes and the authentication callback are available. When enabling sign-in, add the Supabase variables and production redirect, then [apply and verify the hosted database migrations](docs/database.md#apply-migrations-to-a-hosted-project) before deploying the client. This includes the progress and operation-deduplication migrations as well as any pending schema updates.

The default local production build emits a Cloudflare Worker configuration under `.output/server/`. To run that build locally with Wrangler installed, use `npx wrangler dev --local --config .output/server/wrangler.json` from the repository root. `npm run dev` is the simplest way to start the app while editing.

## Contributing

Read the [contribution guide](CONTRIBUTING.md), then look through [open issues](https://github.com/KanishJebaMathewM/DSA_Studio/issues) or [good first issues](https://github.com/KanishJebaMathewM/DSA_Studio/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22). Useful contributions include correcting a problem link, improving a practice filter, adding a visualization, making the interface more accessible, and extending documentation or tests.

- **Problems and topics.** Start in [`src/data/`](src/data/). For core problems, add the metadata to the appropriate catalog and place the ID in the matching topic level. For extra practice, add metadata to `ADDITIONAL_PROBLEMS` in [`roadmap-additions.ts`](src/data/roadmap-additions.ts) and put the ID under its topic slug in `ADDITIONAL_PLACEMENTS`. The app generates the Additional Practice level from those placements. Update [`roadmap.ts`](src/data/roadmap.ts) when changing the ordered learning path.
- **Routes and components.** Follow the [routing conventions](src/routes/README.md). Shared UI lives in [`src/components/`](src/components/).
- **Visualizations.** Use the [registry and step generators](src/lib/visualizations/) as a starting point. Add coverage in [`tests/`](tests/) for input parsing and step output.
- **Database work.** Start with the [database development guide](docs/database.md) before changing a migration or access policy.

## Community

Join the [Discord community](https://discord.gg/7MhyE48Au) for discussion. Use [GitHub Issues](https://github.com/KanishJebaMathewM/DSA_Studio/issues) for bugs and proposals. You can also [star](https://github.com/KanishJebaMathewM/DSA_Studio/stargazers) or [fork](https://github.com/KanishJebaMathewM/DSA_Studio/fork) the repository.

Thanks to the [contributors](https://github.com/KanishJebaMathewM/DSA_Studio/graphs/contributors) who have shaped the problem sets, interface, and documentation.

[![DSA Studio contributors](https://contrib.rocks/image?repo=KanishJebaMathewM/DSA_Studio&max=500)](https://github.com/KanishJebaMathewM/DSA_Studio/graphs/contributors)

## License

DSA Studio is licensed under the [GNU Affero General Public License v3.0 only](LICENSE) (`AGPL-3.0-only`).

Previous releases and copies distributed under the [MIT license](LICENSE-MIT) retain those permissions. New releases and contributions use AGPL-3.0-only. Contributors retain copyright unless they enter a separate agreement. Third-party code and assets retain their applicable licenses and notices.

If you modify DSA Studio and make the modified version available to users over a network, Section 13 requires offering those users the corresponding source. For a modified deployment, set `VITE_SOURCE_URL` to a public location containing the exact corresponding source. The unmodified app links to this repository by default.
