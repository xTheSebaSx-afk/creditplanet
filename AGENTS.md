# CreditPlanet — Agent Instructions

## 1. Project overview

CreditPlanet is a personal finance web application developed for learning and practical use.

Frontend:
- React
- TypeScript
- Vite
- Tailwind CSS
- Axios
- Day.js

Future backend:
- Java Spring Boot
- MongoDB

The current development stage uses mock data.

## 2. Development methodology

The developer implements the main application features personally.

The agent is primarily responsible for:
- Code review.
- Unit testing.
- Algorithm testing.
- Integration testing.
- Functional testing.
- Responsive testing.
- End-to-end testing.
- Regression testing.
- Technical reports.

Do not implement new business features unless explicitly authorized.

Do not automatically fix business logic errors. Report them with their causes, evidence, expected behavior and suggested approaches.

Responsive and presentation fixes may be implemented when explicitly authorized.

## 3. Project conventions

- Source code and identifiers in English.
- User interface in Spanish.
- Preserve the existing project architecture.
- Avoid unnecessary abstractions.
- Reuse existing components and utilities.
- Use `@icons` for shared SVG icon imports.
- Use `@pages/*` for page imports across modules.
- Use `@/*` for other cross-module imports.
- Prefer relative imports within the same module.
- Do not introduce new aliases unless necessary.
- Keep import resolution consistent across TypeScript, Vite, and test environments.
- Do not introduce dependencies without authorization.
- Do not redesign the application unnecessarily.

## 4. Financial rules

Transaction types:

- income: increases account balance and reported income.
- expense: decreases account balance and increases reported expenses.
- deposit: increases account balance without generating reported income.
- withdrawal: decreases account balance without generating reported expenses.
- transfer: decreases the source account balance and increases the destination account balance.

Internal transfers must involve distinct accounts belonging to the same user and using the same currency.

Internal transfers must not increase income or expenses.

PEN and USD balances must remain independent.

User data must remain isolated.

Account balances must be derived from initial balances and applicable transactions.

Do not implement unapproved financial rules. Report unclear requirements separately.

## 5. Date and time conventions

- Store transaction dates as ISO 8601 UTC timestamps.
- Use America/Lima as the current financial timezone.
- Monthly filtering must use the financial timezone.
- Monthly function parameters use months from 1 to 12.
- Recent transactions must be ordered by timestamp descending.
- Equal timestamps must be resolved using descending transaction ID.
- Preserve input arrays.
- Display dates and times in Spanish according to the existing design.

## 6. Testing standards

Use independently established expected results.

Apply the Arrange, Act, Assert pattern.

Cover relevant:
- Normal cases.
- Boundary cases.
- Empty inputs.
- Invalid inputs.
- Extreme values.
- Decimal precision.
- Financial invariants.
- User isolation.
- Timezone and calendar boundaries.
- Regression scenarios.

Do not change expected results to match incorrect implementation behavior.

When invalid-input behavior has not been defined, report the missing requirement rather than inventing it.

Do not claim full coverage of every possible input.

## 7. Responsive testing

Required viewports:
- 320 × 568
- 390 × 844
- 430 × 932
- 768 × 1024
- 1024 × 768
- 1366 × 768
- 1920 × 1080

Verify:
- No unintended horizontal overflow.
- Long names and descriptions.
- Large, zero and negative monetary values.
- Empty states.
- Mobile cards and desktop tables.
- Visible and readable monetary amounts.

Preserve intentional horizontal navigation scrolling and table scrolling.

Never hide monetary digits using truncation.

## 8. Functional testing

Test only implemented functionality.

Distinguish:
- Passed.
- Failed.
- Blocked.
- Not implemented.
- Not executed.

Do not simulate successful authentication, persistence or backend integration when these features are not implemented.

## 9. Safety and change restrictions

- Preserve the developer's existing uncommitted changes.
- Do not commit or push without authorization.
- Do not permanently modify the original mocks during tests.
- Do not modify production source code during a testing-only task.
- Test files may be created when authorized.
- Restore temporary test data after execution.
- Do not advance unrelated development phases.

## 10. Required report

For each test report, include:

- Phase and objective.
- Tested files and functions.
- Commands executed.
- Test environment.
- Test case ID.
- Input data.
- Expected result.
- Actual result.
- Pass/fail status.
- Error messages.
- Relevant source file and line.
- Proposed correction.
- Screenshots for visual tests.
- Files created or modified.
- Build and lint results.
- Limitations and pending requirements.

Provide a Markdown report and a structured JSON report.

Never report an unexecuted test as successful.

## Financial calculation contracts and validation boundaries

The current development stage uses trusted mock data and does not include transaction registration forms, persistence, or backend validation.

### Calculation functions

Financial calculation utilities operate on valid domain data.

Their responsibilities are calculation, classification, filtering, aggregation, and preservation of financial invariants.

Do not introduce duplicated input validation into calculation functions unless explicitly authorized.

### Preconditions

Valid transactions must satisfy:

- Amounts must be finite positive numbers.
- Transaction types must be supported.
- Source accounts must exist.
- Transaction identifiers must be unique.
- Internal transfers must have an existing destination account.
- Source and destination accounts must be different.
- Both transfer accounts must belong to the same user.
- Both transfer accounts must use the same currency.

### Testing policy

Unit tests for financial calculation functions must primarily use data that satisfies their documented preconditions.

Cover valid normal cases, boundary cases, empty collections, decimal precision, large values, relevant combinations, and financial invariants.

Invalid inputs may be examined separately as observations, but must not be classified as calculation failures when they violate documented preconditions.

When validation functionality is implemented, invalid inputs must be tested against the corresponding validation boundary.

Do not invent requirements for overdrafts, maximum monetary amounts, or monetary precision policies that have not yet been defined.

### Future validation architecture

Client-side forms will provide immediate feedback and reusable validation.

The future backend must independently validate incoming data, enforce financial domain rules, and verify authorization.

Client-side validation must never be considered the final authority for data integrity.

Preserve valid calculation functions without introducing unrelated responsibilities.

### Repository conventions

Version reusable test source files and fixtures in tests/.

Ignore generated reports, coverage output, temporary screenshots, and other regenerable test artifacts.

Store important architectural decisions separately from generated test reports.