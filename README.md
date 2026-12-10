<p align="center">
  <img src="public/favicon.png" alt="DSA Studio logo" width="112" height="112">
</p>

<h1 align="center">DSA Studio</h1>

<p align="center"><strong>See the algorithm. Practice the pattern. Keep track of what you learn.</strong></p>

<p align="center">
  <a href="https://dsa-studio-nine.vercel.app/">Open DSA Studio</a> ·
  <a href="#interactive-visualizations">Explore the Visualization Lab</a> ·
  <a href="#getting-started">Run it locally</a> ·
  <a href="#contributing">Contribute</a>
</p>

DSA Studio brings visual lessons, 835 practice problems, and progress tracking into one browser workspace. Every one of the 23 topics has an interactive visualization. Start with a worked example, try your own input, then take the pattern into practice.

![DSA Studio Visualization Lab showing a growth-rates lesson, a live operation count, and highlighted pseudocode](docs/assets/readme/visualization-lab.webp)

## See DSA Studio in action

- [Practice dashboard](docs/assets/readme/dashboard.webp) · Pick up the next unsolved problem or check your progress.
- [Practice to revision demo](docs/assets/readme/practice-and-revision.mp4) · Solve, bookmark, take notes, and revisit a problem.
- [Algorithm playback demo](docs/assets/readme/algorithm-playback.mp4) · Watch Bubble Sort compare values and BFS explore a queue.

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

The problem catalog also covers techniques such as merge sort, shortest paths, backtracking, dynamic programming, and range queries. Use the Visualization Lab to explore an example for each topic.

## Interactive visualizations

Every topic includes a playable lesson. The Lab supports step-by-step playback, custom inputs, shareable links for steps in the default example, and 3D controls for selected algorithms. Guided lessons keep the current explanation, operation counts or algorithm state, and active pseudocode line in view.

| Start with                                                                                          | What you can see                                                           |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [Compare Growth Rates](https://dsa-studio-nine.vercel.app/visualizations/growth-rates)              | Double the input and compare four operation counts on a shared scale.      |
| [Binary Search](https://dsa-studio-nine.vercel.app/visualizations/binary-search)                    | See the midpoint, the shrinking candidate range, and the comparison count. |
| [Trie Word Lookup](https://dsa-studio-nine.vercel.app/visualizations/trie-lookup)                   | Follow shared prefixes and recognize a complete word.                      |
| [Fenwick Tree Prefix Query](https://dsa-studio-nine.vercel.app/visualizations/fenwick-prefix-query) | Jump across disjoint ranges to sum a prefix.                               |

Each lesson links to its topic in the Problem Library so you can practice the pattern you just explored.

## Architecture and project structure

DSA Studio uses React 19 and TypeScript. TanStack Start and TanStack Router handle the server-rendered app and file-based routes. Vite builds the client and the Nitro server output. Tailwind CSS v4 and Radix UI provide styling and accessible controls. Supabase supplies optional GitHub sign-in and authenticated profiles.

Routes read topics and problem data from `src/data/`. The problem tables, dashboard, and progress views share the progress store. It uses local browser storage for guests and an account-scoped cache with Supabase synchronization for signed-in users. Visualization definitions select a pure step generator, while the player controls which step is displayed.

| Path                                                              | Responsibility                                                                                                             |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [`src/routes/`](src/routes/README.md)                             | Dashboard, practice, topic pages, progress, bookmarks, revision, visualization routes, login, and the protected workspace. |
| [`src/data/`](src/data/)                                          | Problem catalogs, topic definitions, learning order, and supplemental practice.                                            |
| [`src/components/`](src/components/)                              | App shell, problem rows, notes, authentication controls, and visualization UI.                                             |
| [`src/lib/progress-store.ts`](src/lib/progress-store.ts)          | Progress state, browser storage, and updates across tabs.                                                                  |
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
