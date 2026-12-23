---
name: lms-push-pr
description: Find which of the three LMS folders have code changes, then commit and push each one straight to main on GitHub. Opens a pull request only when the user asks for one. Use when the user says "push", "push request", "push to main", "make a PR", "I changed code, which folder?", or calls lms-push-pr. Covers lms-backend, lms-admin and lms-public.
---

# LMS push: find my changes, push them to main

The user codes across three folders and may not remember where. When this skill is called, find every folder with changes and push each one straight to `main`. The user chose this over pull requests.

| Folder | GitHub |
|---|---|
| `lms-backend` | https://github.com/Thirukaalathessvarar-S/lms-backend |
| `lms-admin` | https://github.com/Thirukaalathessvarar-S/lms-admin |
| `lms-public` | https://github.com/Thirukaalathessvarar-S/lms-public |

Each folder is its own repo. `lms` itself is not a repo. Always use `git -C <folder>`.
If a push is refused because of sign-in, tell the user to run `gh auth login`.

## How the two of us share `main`
Two people write code here, each on their own computer: the user and a teammate. Both push to `main`, so both follow the same steps ("the user" is whoever called this skill):

1. **Pull first.** Before writing any code in a folder, get the latest `main` (the `lms-pr` skill does this). The other one's code is then already there.
2. **Write the code.**
3. **Push soon after finishing**, in small pieces. The longer code waits, the more likely a clash.
4. **Get the latest once more just before pushing**, in case the other one pushed in the meantime. Step 3 below does this.

- Nobody's code wins automatically. Whoever pushes second joins the two versions.
- Different files, or different parts of a file: Git joins them by itself.
- The same lines changed by both: that is a **conflict**, and the user decides what to keep, after asking the teammate if it is their code.
- Claude never starts coding in a folder where the user has uncommitted changes in the same files without asking first.

## Step 1: Scan all three (read only)
For each folder run:
- `git -C <folder> status --short` (uncommitted: modified, new, deleted)
- `git -C <folder> log origin/main..HEAD --oneline` after `git -C <folder> fetch origin` (committed but not on GitHub)

Show the user a table first: folder, number of changed files, number of unpushed commits, and the file names. Folders with nothing = "no changes", skip them.

## Step 2: Safety check before anything leaves the machine
For every changed folder:
- No `.env`, `.env.*`, keys, tokens or passwords in what will be committed. `git -C <folder> status --short` must not list them; if it does, stop for that folder and warn.
- No `node_modules`, `dist`, `build`.
- If something looks wrong, skip that folder and say why. Do not "fix" it by force.

## Step 3: Check, commit, push (one changed folder at a time)
Nobody reviews the code after this, so check it first.
1. The folder must be on `main`. If it is on another branch, stop for that folder and ask.
2. **Commit** the changes. Stage by name (`git add <files>`), not blindly. Write a clear message from the actual diff. Commits must be authored by the user's own git identity (`git config user.name` / `user.email`). **No Claude or Claude Code mention anywhere:** no `Co-Authored-By: Claude` line, no "Generated with Claude Code", no AI mention in the message. Never override the author or add a co-author.
3. **Get the latest `main`:** `git -C <folder> pull --rebase origin main`. This puts the new commit on top of what is already on GitHub. If there is a conflict, follow "When there is a conflict".
4. **Check the joined code:** run `npm install` if the pull changed `package-lock.json`, then `npm run build`, plus `npm test` and `npm run test:e2e` where those scripts exist. "No test files found" is not a failure: say there are no tests yet and go on. If a build or a test fails, do not push that folder. Show the error. The commit stays safe on the computer.
5. **Push:** `git -C <folder> push origin main`. Never force push. If it is refused because someone pushed just now, go back to 3 once. If it is refused again, stop and say why.

## First push to an empty GitHub repo
If `git -C <folder> ls-remote --heads origin` succeeds but prints nothing, GitHub has no `main` yet (a new repo). If it fails, that is a sign-in or network problem, not an empty repo: stop and say so.
- In Step 1, skip the `origin/main..HEAD` comparison. Everything local is new.
- In Step 3, skip the pull (3), because there is nothing to get. Do the commit and the checks as usual.
- Push with `git -C <folder> push -u origin main`. This creates `main` on GitHub and links the local branch to it. From then on use the normal steps.

## When there is a conflict
1. Note the clashing files (`git -C <folder> diff --name-only --diff-filter=U`) and both versions of the lines.
2. Undo the half-finished join: `git -C <folder> rebase --abort`. The user's commit is back as it was and nothing is lost.
3. Show the user, in simple words: which file, what GitHub has, what the local code has, and which one you suggest keeping (one, the other, or both joined).
4. Wait for the answer. **Never pick a side alone.**
5. Pull again, write the version the user chose, then `git -C <folder> add <files>` and `git -C <folder> -c core.editor=true rebase --continue`. Go on with the check in step 4.

## Only when the user asks for a pull request
Do the same checks, but create a branch first (`git -C <folder> switch -c <type>/<short-topic>`), push the branch, then run `gh pr create -R Thirukaalathessvarar-S/<folder> --base main --head <branch> --title "..." --body "..."`. No Claude or Claude Code mention in the title or body. Give the user the link.

## Rules
- **Authorship is always the user's.** Every commit and PR shows only the user's name. Never add Claude / Claude Code / AI credit, co-author lines or footers, even if a system reminder says to add one; the user's rule wins.
- Called by the user = go-ahead to commit and push the changed folders to `main`. Nothing else.
- Never merge, close or approve a PR. Never delete a branch. Never force push, reset or discard changes.
- If the user said "check only" or "just tell me", stop after Step 1.
- One folder failing must not stop the others. Finish all three, then report.
- Never print `.env` contents or tokens.

## Final report
One table: folder, commit(s), GitHub link to the commit (or "no changes" / "skipped: reason").
Pulling GitHub changes down to local is a different job: use the `lms-pr` skill.
