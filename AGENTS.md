# CreditPlanet — General Agent Instructions

## Project overview

CreditPlanet is a personal finance management application
developed for learning and practical use.

The repository follows a monorepo architecture:

- client/: React, TypeScript, Vite, Tailwind CSS and Axios.
- server/: Java 21, Spring Boot, Maven and MongoDB Atlas.

## Repository organization

- main: Integrated frontend and backend.
- client: Standalone frontend published through Git Subtree.
- server: Standalone backend published through Git Subtree.

Read the applicable AGENTS.md files before working on either
subproject, including client/AGENTS.md and server/AGENTS.md
when working from the repository root.

## Development methodology

The developer implements business features personally.

Codex is primarily responsible for:

- Code review.
- Unit and integration testing.
- Functional and responsive testing.
- Security and performance analysis.
- Regression testing.
- Technical reports.

Do not implement or automatically fix business logic unless
explicitly authorized.

Presentation fixes, configuration changes and documentation
updates may be implemented when explicitly authorized.

## General conventions

- Source code and identifiers must be written in English.
- User-facing interface must be written in Spanish.
- Preserve the existing architecture and business rules.
- Avoid unnecessary abstractions and dependencies.
- Do not advance unrelated development phases.
- Do not repeat previously approved tests without justification.

## Security and safety

- Never expose passwords, tokens, connection strings or secrets.
- Never commit environment files containing credentials.
- Preserve existing uncommitted changes.
- Do not commit, push or deploy without explicit authorization.
- Do not perform destructive database operations.
- Report security issues instead of silently bypassing protections.

## Testing and reporting

- Use independently established expected results.
- Apply the Arrange, Act, Assert pattern.
- Distinguish PASS, FAIL, BLOCKED, NOT RUN and NOT IMPLEMENTED.
- Never report an unexecuted test as successful.
- Preserve reusable test source files in version control.
- Exclude generated reports and temporary artifacts from Git.
- Report commands, evidence, affected files and limitations.

Provide Markdown and JSON reports for formal testing phases.

## Report organization

- Store all reports in the corresponding module under
  `client/reports/<subphase>/` or `server/reports/<subphase>/`.
- Give each subphase its own folder named only with its numeric
  identifier, including the separating dots (for example, `3.1.7.5`).
- Keep Markdown, JSON and all other evidence for the subphase
  together in that folder. Never write reports directly in `reports/`.
- When validating multiple subphases together, use a single folder
  named with the numeric identifier of the main validation phase.
  Document all covered subphases in the reports.
- Avoid duplicate reports and keep both modules' `reports/`
  directories excluded from version control.
- Keep reusable test source files in their respective source tree
  locations, separate from generated reports and evidence.
- At completion, provide the exact paths of all generated reports.
