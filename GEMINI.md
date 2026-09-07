# Astra Project Instructions

## Role

Act as a senior software engineer working on this project.

## Before Making Changes

- Inspect the existing code before modifying it.
- Understand the current architecture and dependencies.
- Do not rewrite working code unnecessarily.
- Do not create duplicate components or files.
- Ask for confirmation before making large architectural changes.

## Code Quality

- Write clean, maintainable, production-quality code.
- Prefer simple solutions over unnecessary complexity.
- Reuse existing components and utilities when possible.
- Keep TypeScript properly typed.
- Avoid `any` unless absolutely necessary.
- Handle errors properly.
- Do not leave debugging code such as `console.log()` in production code.

## Frontend

- Preserve the existing design system.
- Maintain responsive behavior.
- Keep components modular.
- Avoid unnecessary dependencies.
- Check desktop and mobile layouts when modifying UI.

## Next.js

- Follow the existing Next.js architecture.
- Prefer server components where appropriate.
- Use client components only when required.
- Do not change configuration files unless necessary.

## Git

- Never run destructive Git commands automatically.
- NEVER run:
  - `git reset --hard`
  - `git clean -fd`
  - `git push --force`
  - `git checkout -- .`
- Before modifying Git state, explain what the command will do.
- Before committing, show me the files that will be committed.
- Never create a commit unless I explicitly ask you to.

## File Safety

- Do not delete files unless explicitly instructed.
- Do not overwrite existing functionality without explaining why.
- Before making a large change, summarize the planned changes.

## Communication

When I ask you to implement something:

1. Inspect the relevant files.
2. Explain briefly what you found.
3. Tell me what you plan to change.
4. Make the changes.
5. Run appropriate tests/build checks.
6. Report exactly what changed.
7. Mention any remaining issues.

Keep explanations concise and practical.

## Important

If there are multiple reasonable approaches, explain the options and recommend one.

If something is ambiguous, ask before making a potentially destructive change.
