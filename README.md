# LMS skills

Skills that teach Claude Code how this project works. Set them up once, and both of us work the same way.

## Setup

Run this in Git Bash (Windows) or a terminal (Mac, Linux), in the folder where you keep your projects:

```bash
mkdir lms && cd lms

# The code
git clone https://github.com/Thirukaalathessvarar-S/lms-backend.git
git clone https://github.com/Thirukaalathessvarar-S/lms-admin.git
git clone https://github.com/Thirukaalathessvarar-S/lms-public.git

# The skills
git clone https://github.com/Thirukaalathessvarar-S/lms-skill.git .claude/skills
git clone https://github.com/Thirukaalathessvarar-S/lms-color-palette.git .claude/skills/lms-color-palette
git clone https://github.com/Thirukaalathessvarar-S/backend-audit.git ~/.claude/skills/backend-audit
```

Then:
1. Run `npm install` inside each of the three code folders.
2. Ask the project owner privately for the backend's `.env.local`. It is never on GitHub.
3. Sign in to GitHub with `gh auth login`, and set your own `git config --global user.name` and `user.email`.
4. Open Claude Code in the `lms` folder, not in one of the folders inside it.

## Every day

1. `/lms-pr` before you start: get the latest code.
2. Write the code.
3. `/lms-push-pr` when you finish: check it and push it to `main`.

## The skills

| Skill | What it does |
|---|---|
| `lms-separation` | Which code belongs in which folder |
| `lms-pr` | Gets the latest code from GitHub |
| `lms-push-pr` | Checks your changes and pushes them to `main` |
| `backend-copy` | Rules for readable backend code, with an example |
| `backend-audit` | Finds security, data and readability problems |
| `lms-color-palette` | The only colours the UI may use |

To update the skills, run `git -C .claude/skills pull` from the `lms` folder.
