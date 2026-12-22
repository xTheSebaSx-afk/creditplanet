# CreditPlanet — Backend Guidelines

## 1. Project Overview

CreditPlanet is a personal finance management application
focused on tracking income, expenses, bank accounts,
transactions, budgets and financial indicators.

The backend is responsible for authentication, authorization,
data persistence, business rules and secure API operations.

## 2. Technology Stack

- Java 21
- Spring Boot
- Spring Web MVC
- Spring Data MongoDB
- Spring Security
- Jakarta Validation
- Lombok
- MongoDB Atlas
- Maven Wrapper
- JUnit
- Mockito

Use the versions already declared in pom.xml.

Do not introduce additional dependencies without justification
and developer approval.

## 3. Development Workflow

The developer implements the application's business
functionality as part of a learning process.

Codex is primarily responsible for:

- Code reviews.
- Automated testing.
- Regression testing.
- Static analysis.
- Security reviews.
- Performance analysis.
- Identifying architectural problems.
- Generating test reports.

Do not implement or rewrite business functionality unless
explicitly requested by the developer.

Do not introduce features outside the current development phase.

Explain identified problems, their consequences and recommended
improvements.

## 4. Project Structure

Follow the existing package structure under:

com.creditplanet.server

Use the following packages progressively as needed:

- model
- repository
- service
- controller
- dto
- config
- security
- exception
- util

Do not create unused packages or unnecessary abstractions.

Each component must have a clearly defined responsibility.

Controllers handle HTTP communication.
Services implement business rules.
Repositories handle persistence.
DTOs define API input and output contracts.
Models represent persistent data.

Prefer constructor injection for dependencies.

## 5. Coding Standards

- Use English for source code identifiers.
- Use meaningful class, method and variable names.
- Follow standard Java naming conventions.
- Avoid duplicated business logic.
- Prefer simple and maintainable implementations.
- Avoid premature optimization.
- Preserve existing public contracts unless explicitly approved.
- Remove unused imports and dead code.
- Use Lombok where it improves readability.
- Avoid generating toString methods that expose sensitive data.

User-facing content must be written in Spanish.

## 6. MongoDB Configuration

The development environment uses MongoDB Atlas.

Database:
creditplanet_dev

Database user:
creditplanet_app_dev

Connection environment variable:
MONGODB_URI

Never hardcode database credentials or connection strings.

Never print, expose, log or persist the value of MONGODB_URI.

Do not request database credentials from the developer.

Do not modify the MongoDB Atlas network access configuration.

Preserve existing database configuration unless explicitly
requested.

## 7. Database Testing Policy

All operations requiring a real database connection must be
performed manually by the developer.

This includes:

- Database connectivity.
- Document insertion.
- Document retrieval.
- Document updates.
- Document deletion.
- Repository integration testing.
- Index verification.
- Persistence validation.
- Database-dependent endpoint testing.

Codex must not connect directly to MongoDB Atlas.

Codex must not execute integration tests that require an
external database connection.

Codex may prepare database integration tests when requested,
but the developer must execute them locally.

Use RUN_MONGODB_INTEGRATION_TESTS as an explicit opt-in
when implementing database integration tests.

Database integration tests must verify that the target database
is creditplanet_dev before performing write operations.

Test documents must use unique identifiers and clearly
identifiable fictional data.

Cleanup must remove only documents created by the corresponding
test execution.

Never drop databases, collections or indexes.

Never modify existing development records during automated tests.

## 8. Automated Testing

Codex may execute tests that do not require a real database.

These include:

- Unit tests.
- DTO validation tests.
- Service tests using mocked repositories.
- Utility function tests.
- Business rule tests.
- Security tests using isolated or mocked dependencies.
- Compilation checks.
- Regression tests.

Use JUnit and Mockito when appropriate.

Test valid inputs, relevant boundary conditions and invalid
inputs at the corresponding application boundaries.

Do not repeatedly execute unrelated test suites unless
regression coverage is required.

Do not start a Spring application context that requires
MongoDB Atlas as part of ordinary unit tests.

Do not weaken production configuration merely to make tests pass.

## 9. Validation and Business Rules

Validate external input at application boundaries.

Frontend validation improves user experience but does not
replace backend validation.

Use Jakarta Validation for declarative request validation.

Services must enforce business rules and authorization.

Database constraints must protect persistent data integrity.

Internal algorithms may assume valid input when their
preconditions are explicitly established and enforced.

Do not duplicate unnecessary validation in every internal method.

## 10. Authentication and Security

Use Spring Security for authentication and authorization.

The planned authentication architecture uses server-side
sessions and secure session cookies.

Do not introduce JWT authentication unless explicitly approved.

Session cookies must use appropriate security attributes.

Preserve CSRF protection and configure CORS explicitly.

Never store plaintext passwords.

Use the approved password hashing strategy through Spring
Security's PasswordEncoder abstraction.

Never return passwordHash in an API response.

Never log passwords, password confirmation values, session
identifiers or database credentials.

Do not expose persistent models directly when they contain
sensitive information.

Do not trust user identifiers supplied by the frontend for
authorization.

Determine ownership using the authenticated user on the server.

Never disable security mechanisms just to make an endpoint
or test work.

## 11. User Persistence

User identifiers are generated by the persistence layer.

Email addresses must be unique.

Normalize email addresses consistently before persistence
and authentication.

The database unique index must remain the final protection
against duplicate email addresses.

Handle concurrent registration attempts safely.

Do not persist password confirmation fields.

The server is responsible for creation timestamps.

## 12. Date and Time Rules

Store absolute timestamps using UTC.

Use Instant for event timestamps, including createdAt.

Use LocalDate for calendar dates such as birthDate.

Preserve date-only values without unintended timezone shifts.

Use America/Lima for financial calendar interpretation.

Do not depend implicitly on the JVM or operating system
timezone for financial calculations.

## 13. Financial Business Rules

Transactions are the single source of account movements.

Supported transaction types:

- income
- expense
- deposit
- withdrawal
- transfer

Income increases account balance and income indicators.
Expenses decrease account balance and increase expense indicators.

Deposits increase account balance without automatically
increasing income indicators.

Withdrawals decrease account balance without automatically
increasing expense indicators.

Transfers are restricted to distinct accounts belonging
to the same user, using the same currency.

Transfers must not increase income or expense indicators.

Account balance is derived from its initial balance and
associated transactions.

Keep PEN and USD amounts separate.

Use precise decimal or integer minor-unit arithmetic for
financial operations.

Do not use floating-point arithmetic for monetary calculations.

Cash accounts, loans and external financial integrations
are future features.

Do not implement them before their corresponding phases.

## 14. API Design

Use REST conventions.

Separate request DTOs from response DTOs.

Use appropriate HTTP methods and status codes.

Provide consistent and understandable error responses.

Do not expose stack traces, internal exceptions or sensitive
implementation details to API consumers.

Preserve agreed API contracts.

Do not introduce temporary production endpoints solely
for testing.

## 15. Reporting

Test and review reports must include:

- Objective.
- Scope.
- Executed tests.
- Expected results.
- Actual results.
- Identified issues.
- Severity.
- Recommended improvements.
- Final status.

Use the following statuses:

- PASS
- FAIL
- BLOCKED
- NOT RUN

Database-dependent tests that were not executed must be
reported as NOT RUN.

Never report unexecuted tests as successful.

Keep reusable tests under src/test.

Keep generated reports outside version-controlled source code.

## 16. Git and Repository Rules

CreditPlanet uses a monorepo structure:

- main: complete project.
- client: frontend subtree.
- server: backend subtree.

Preserve the existing repository structure.

Never commit:

- Database credentials.
- Environment files containing secrets.
- Generated reports.
- Build artifacts.
- IDE-specific configuration containing sensitive data.

Do not commit, push, merge or modify remote branches
without developer authorization.

Do not perform destructive Git operations.

## 17. Scope Control

Prioritize the current development phase.

Avoid unnecessary refactoring, overengineering and
architectural complexity.

Preserve existing functionality.

If a requirement is ambiguous, request clarification
before changing business rules.