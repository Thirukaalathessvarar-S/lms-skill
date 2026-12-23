---
name: backend-copy
description: Readable NestJS + TypeScript backend code in this team's style, with the company response format. Load before writing, editing or reviewing backend code in any NestJS project (modules, controllers, services, entities, DTOs, guards, utils, tests), and when asked to "review", "clean up" or "make readable" backend code.
---

# backend-copy

Many people read this code: developers, teammates and the founders. Write it so that someone new understands a file on the first read. When two versions both work, pick the one that is easier to read, not the shorter or cleverer one.

## How to use this skill

- **Writing or editing:** open the matching file in `example/` first and copy its shape. It is a complete `course` module, plus the shared `common/` pieces, that compiles and passes its tests.
- **Reviewing:** check the code against every rule below. Report each violation as `file:line`, rule number, and the fixed code. Do not change the code unless asked.
- Rules apply to code you write or touch. Do not rewrite unrelated files.
- The rules fit any NestJS project; the `course` example only shows the shape. Take product rules, roles and database details from the project itself.
- In an existing project keep its ORM, validation library, formatting and module system (ESM or CommonJS). For a new project use TypeORM with Postgres and `yup`, unless the user says otherwise.

## 1. Folders and files

```
src/
├── course/
│   ├── dto/createCourse.dto.ts, updateCourse.dto.ts, courseResponse.dto.ts
│   ├── entity/course.entity.ts
│   ├── course.controller.ts
│   ├── course.module.ts
│   ├── course.service.ts
│   └── course.service.spec.ts
└── common/
    ├── constants/    role.ts
    ├── decorators/   roles.decorator.ts, responseMessage.decorator.ts
    ├── dto/          pageQuery.dto.ts
    ├── guards/       jwt-auth.guard.ts, roles.guard.ts
    ├── interceptors/ response.interceptor.ts
    ├── schema/       idSchema.ts
    └── utils/        makeSlug.ts, pagedResult.ts
```

- **1.1** One folder per feature, singular name. Never top-level `controllers/` or `services/` folders.
- **1.2** `common/` holds only code used by two or more features. Otherwise keep it in the feature.
- **1.3** `common/utils/`: one function per file, and the file has the function's name. No `helpers.ts` or `utils.ts` that collects everything.
- **1.4** No `index.ts` files that only re-export. In an ESM project relative imports end in `.js`.

## 2. Names

- **2.1** Use full words: `course`, `enrollment`, `lastPositionSeconds`. Not `crs`, `enr`, `data`, `res`, `obj`, `temp`, `item`.
- **2.2** Functions start with a verb and say what they act on: `submitForReview`, `findLiveCourses`. Not `process`, `handle`, `doCourse`.
- **2.3** Booleans read as yes/no questions: `isApproved`, `hasStaffReply`, `canEdit`. Never negative: `isEnrolled`, not `isNotEnrolled`.
- **2.4** Put the unit in the name: `durationSeconds`, `priceInRupees`, `expiresInDays`.
- **2.5** One word per idea across the project. Reading is always `find...`, never a mix of `get`, `fetch` and `load`. `find...OrFail` throws when nothing is found.
- **2.6** The same thing has the same name everywhere: `courseId` in the route, the controller, the service and the DTO.

## 3. Functions

- **3.1** One function does one job. If you need "and" to describe it, split it.
- **3.2** Aim for 25 lines or fewer. A longer one is fine only if splitting makes it harder to follow.
- **3.3** Handle the bad cases first and leave early. The normal path stays at the left edge, with no `else` after a `return` or `throw`. At most two levels of nesting.
- **3.4** At most three parameters. Beyond that, pass one object with named fields.
- **3.5** No boolean parameters that switch behaviour. Write two functions.
- **3.6** Give a complex condition a name before using it:
  ```ts
  // Bad
  if (course.teacherId !== user.id && user.role !== Role.Admin) { ... }

  // Good
  const isOwner = course.teacherId === user.id;
  const isAdmin = user.role === Role.Admin;
  if (!isOwner && !isAdmin) { ... }
  ```
- **3.7** One step per line. No nested ternaries, no long method chains, no `await` buried inside another expression.
- **3.8** Order in a class: constructor, public methods, then private helpers in the order they are called.

## 4. Controllers

- **4.1** HTTP only: read the input, call one service method, return its result. No `if`, no queries, no business rules.
- **4.2** Every handler has a return type.
- **4.3** Every route states its access: `@Public()`, `@Roles(...)`, or logged-in by default. The role check never lives inside the method.
- **4.4** Declare fixed routes (`/courses/mine`) above routes with parameters (`/courses/:courseId`).
- **4.5** Validate ids with a pipe: `@Param('courseId', { schema: idSchema })`.

## 5. Services

- **5.1** All business rules live here, and nothing about HTTP requests or responses.
- **5.2** A public method reads like a list of steps: find, check, change, save, return.
- **5.3** Throw Nest exceptions (`NotFoundException`, `ForbiddenException`, `ConflictException`) with a message a user can understand. Never return `null` or `false` to signal an error.
- **5.4** One service, one subject. Split it when its methods share nothing.
- **5.5** Checks about a specific record ("only your own course") live in the service, after loading the record.

## 6. DTOs and responses

- **6.1** One DTO per use: create, update, response. Never use an entity as a request or response type.
- **6.2** Validate with `yup`, never `class-validator`. A DTO file holds the class and its schema side by side, and the schema is typed with the class, so TypeScript complains when they differ:
  ```ts
  export class RequestChangesDto {
    reviewNote: string;
  }

  export const requestChangesSchema: yup.ObjectSchema<RequestChangesDto> = yup
    .object({ reviewNote: yup.string().trim().required() })
    .noUnknown();
  ```
  Pass it in the controller: `@Body({ schema: requestChangesSchema }) requestChangesDto: RequestChangesDto`. The same works for `@Query` and `@Param`. **An input without a `schema` is not checked at all**, so every one needs it.
- **6.3** Register the pipe once in `app.module.ts`: `{ provide: APP_PIPE, useClass: StandardSchemaValidationPipe }`. Every object schema ends with `.noUnknown()`, which drops fields the client should not send.
- **6.4** An update schema has the same rules with every field optional and no defaults, so a missing field stays as it is. Rules shared by create and update live in one object and are not copied.
- **6.5** Build responses in one place: `CourseResponseDto.fromEntity(course)`.
- **6.6** Never spread a request body into an entity. List the fields, so nobody can set `role` or `status` from outside.

## 7. Response format (company standard)

Every success response has this shape:

```json
{ "success": true, "statusCode": 201, "data": {}, "message": "course created" }
```

- **7.1** `message` is sent on create, update, delete and actions such as login. Plain reads leave it out. Write it short and in lowercase: `address saved`.
- **7.2** `data` is left out when there is nothing to return, such as logout.
- **7.3** "Load more" lists add `total` and `hasMore` next to `data`. Numbered pages add `total`, `page` and `totalPages`.
- **7.4** Errors keep Nest's default shape, with no `success` field: `{ "message": "Course not found", "error": "Not Found", "statusCode": 404 }`. For validation errors `message` is a list.
- **7.5** Never write the wrapper by hand. The global `ResponseInterceptor` adds it, so a service returns only its data, a route sets its message with `@ResponseMessage('course created')`, and a list returns `PagedResult`. Register it once in `app.module.ts`:
  ```ts
  { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor }
  ```
- **7.6** `statusCode` is always the real HTTP status. A `@Post()` that creates nothing, such as login, needs `@HttpCode(HttpStatus.OK)`.
- **7.7** An existing project that already writes the wrapper by hand keeps doing so. Do not add the interceptor there, or responses get wrapped twice.

## 8. Database (TypeORM)

- **8.1** Use `find` options first. Use the query builder only for what they cannot do, such as sums and grouping.
- **8.2** No query inside a loop. Load relations in the same query, or use `In([...])`.
- **8.3** Two or more writes that must succeed together go in `dataSource.transaction(async (manager) => ...)`. Inside it use only `manager`, never an injected repository.
- **8.4** Let the database guarantee uniqueness, and turn the violation into a `ConflictException` (see `isUniqueViolation`). "Check first, then insert" fails when two requests arrive together.
- **8.5** No `eager: true` and no lazy relations. The query should show what it loads.
- **8.6** `synchronize` stays `false`. Every table change is a migration.
- **8.7** Every list that can grow has a limit.

## 9. Types and constants

- **9.1** No `any`. For something unknown use `unknown` and check it.
- **9.2** Avoid `as` and `!`. Write a real check instead. Test doubles are the exception.
- **9.3** Fixed sets of values are enums (`CourseStatus.Approved`), never loose strings.
- **9.4** No unexplained numbers: `const REQUIRED_WATCHED_PERCENT = 50;`.
- **9.5** Read configuration through `ConfigService`, never `process.env` in a feature.
- **9.6** Keep types simple. If a teammate must stop to decode a type, write it out in full.

## 10. Comments, errors and logs

- **10.1** Comment **why**, never what. If a comment explains what the code does, rename or split the code.
- **10.2** No commented-out code, no banner lines, no change history. Git has it.
- **10.3** Keep `try` blocks small, and catch only to handle something. Never swallow an error or catch only to log and rethrow.
- **10.4** Use Nest's `Logger`, never `console.log`. Never log passwords, tokens or connection strings.

## 11. Keep it simple

- **11.1** Start with module, controller, service and entity. No CQRS, base classes, generic CRUD services or extra repository layer unless the user asks.
- **11.2** Extract shared code on the third copy, or on the second when it is a business rule.
- **11.3** No code for "maybe later". No new package without asking the user.
- **11.4** No `forwardRef`. Two modules that need each other mean the boundary is wrong: move the shared part out.
- **11.5** Guards, interceptors and decorators never hide business rules.

## 12. Tests

- **12.1** Test the rules in the service: the normal case, and each reason it can refuse.
- **12.2** The test name is a plain sentence: `stops a teacher from submitting a course they do not own`.
- **12.3** One behaviour per test, laid out as set up, act, check.

## Before saying "done"

1. From the backend folder run the project's build, lint, tests and format check. Report any failure.
2. Read each changed file top to bottom once, as a new teammate would. Fix whatever made you stop.
3. Check these common violations again: logic in a controller (4.1), an entity returned (6.1), a vague name (2.1), deep nesting (3.3), an input without a schema (6.2), a hand-written response wrapper (7.5), a query in a loop (8.2), `any` (9.1), a "what" comment (10.1).

## Where the rules come from

NestJS docs and the official `nestjs/agent-skills`, `clean-code-typescript`, and the Google TypeScript Style Guide. The response format is the company's own. The folder layout and file names are the team's own; where they differ from Nest's defaults (kebab-case DTO files, plural folders), the team's choice wins.
