---
name: lms-pr
description: Pull request check and local sync for the three LMS repos. Use when the user says "PR", "pull request", "check PRs", "sync", "update local" or calls lms-pr. Checks lms-backend, lms-admin and lms-public on GitHub for PRs and new merged code, and updates any local folder that is behind.
---

# LMS PR: check GitHub, keep local in sync

Each time this skill is called, check **all three** repos, one by one. Never skip one.
Each folder is its own git repo inside `lms`; `lms` itself is not a repo.

| Folder | GitHub |
|---|---|
| `lms-backend` | https://github.com/Thirukaalathessvarar-S/lms-backend |
| `lms-admin` | https://github.com/Thirukaalathessvarar-S/lms-admin |
| `lms-public` | https://github.com/Thirukaalathessvarar-S/lms-public |

## Steps (for each folder)

1. **Fetch:** `git -C <folder> fetch origin` (changes no files).
2. **PRs on GitHub:** list open PRs and PRs merged since the last check.
   - Use `gh pr list -R Thirukaalathessvarar-S/<folder> --state all --limit 10` if `gh` is installed.
   - Otherwise: `curl -s "https://api.github.com/repos/Thirukaalathessvarar-S/<folder>/pulls?state=all&per_page=10"`. Read only number, title, state, merged and branch. If the API says rate limit or not found, say so and go on.
3. **Compare** local branch with `origin/<branch>` (usually `main`):
   - GitHub repo has no commits (empty) → say "empty", skip.
   - Local has no commits yet but GitHub does → `git -C <folder> pull origin main`. If uncommitted local files clash, stop and report.
   - Same commit → "up to date".
   - GitHub ahead (a merged PR or push is missing locally) → update local: `git -C <folder> pull --ff-only`.
   - Local ahead (unpushed commits) → report only. **Do not push.**
   - Diverged → report only. Do not merge or rebase unasked.
4. **Uncommitted changes:** if a pull would touch the same files, do not pull that folder. Report it. Never stash, reset or discard on your own.
5. After a pull that changed `package.json` or `package-lock.json`, tell the user to run `npm install` in that folder (or run it if asked).

## Rules
- Only update local from GitHub. Never push, force-pull, reset, delete, merge or close a PR, or create one, unless the user asks for that in the same message.
- Run git with `git -C <folder>`, never from the parent `lms` folder.
- A failure in one folder (no network, no access) must not stop the other two. Finish all three, then report.
- Never print `.env` contents or tokens.

## Final report
One short table, one row per folder: folder, open PRs, status (updated / up to date / empty / local ahead / diverged / blocked), commits pulled. Name any folder that needs the user's decision.
