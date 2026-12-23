---
name: lms-separation
description: Separation of concerns for the LMS project. Load before creating, moving or editing any file in lms-public, lms-admin or lms-backend, or when deciding where code belongs. Each folder is its own git repo.
---

# LMS: Separation of concerns

The LMS project has three folders. Each one is its own git repo. Keep them apart.

| Folder | Repo | Job |
|---|---|---|
| `lms-backend` | https://github.com/Thirukaalathessvarar-S/lms-backend | API, business rules, database (Neon Postgres) |
| `lms-admin` | https://github.com/Thirukaalathessvarar-S/lms-admin | Admin UI only |
| `lms-public` | https://github.com/Thirukaalathessvarar-S/lms-public | Public / student UI only |

> Roles above are the working assumption from the folder names. Edit this table if a folder's job is different.

## Rules

1. **Database lives only in `lms-backend`.** Neon connection, queries, migrations, schema. `DATABASE_URL` and other secrets go in the backend's env file only. Never in `lms-admin` or `lms-public`.
2. **Frontends never talk to the database.** `lms-admin` and `lms-public` call the `lms-backend` API over HTTP. Nothing else.
3. **Admin and public never import from each other.** No shared files across folders. If both need the same thing (types, helpers), copy it, or move it to the backend API. Do not link folders.
4. **Business rules live in the backend.** Validation, permissions, pricing, roles: enforced in `lms-backend`. Frontend checks are for UX only.
5. **One repo = one change.** A change inside one folder is committed in that folder's repo only. Never run git commands from the parent `lms` folder; the parent is not a repo.
6. **Cross-folder changes** (for example a new API field): do the backend first, then each frontend, as separate commits in separate repos.
7. **Each folder has its own** `package.json`, `.env`, `.gitignore`, install and run steps. Never put secrets in a repo; env files stay git-ignored.

## Before you edit
- Check which folder you are in. Say which repo the change belongs to.
- If a change seems to need two folders, say so and split it.
- Colours and UI styling: also follow the `lms-color-palette` skill.

## Neon
Setup notes are in the `lms-neon` skill. Backend only.
