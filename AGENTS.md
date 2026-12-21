# CreditPlanet — Backend Agent Instructions

## Technology stack

- Java 21
- Spring Boot 4.2.1
- Maven and Maven Wrapper
- Spring Web MVC
- Spring Data MongoDB
- Spring Security
- Jakarta Validation
- Lombok
- Bouncy Castle

## Architecture

Preserve the existing Spring Boot architecture.

Use the appropriate responsibilities for:

- model: Persistent domain models.
- repository: Database access.
- service: Business logic.
- controller: HTTP endpoints.
- dto: Request and response representations.
- config: Application configuration.

Do not create unnecessary layers or packages before they are needed.

## Database environment

MongoDB Atlas is the current database provider.

Current development configuration:

- Database: creditplanet_dev.
- Database user: creditplanet_app_dev.
- Connection variable: MONGODB_URI.

Manual development and automated integration tests currently
share the same development database.

Do not create additional databases, database users or environment
variables without authorization.

## Database testing rules

- Verify the target database before starting persistence tests.
- Only execute external integration tests when explicitly enabled
  through RUN_MONGODB_INTEGRATION_TESTS=true.
- Generate unique test data using a codex-test prefix and random identifiers.
- Never assume collections are empty.
- Track the identifiers of documents created during each test run.
- Only delete documents created by the current test execution.
- Never drop databases, collections or existing indexes.
- Never modify manually created development data.
- Report incomplete cleanup.

If the connection is unavailable, report BLOCKED.

## Persistence conventions

- Use MongoDB ObjectId-compatible identifiers represented as String.
- Use LocalDate for calendar dates.
- Use Instant for absolute timestamps.
- Preserve UTC temporal conversion through MongoConfig.
- Enforce required unique indexes at the database level.
- Validate incoming data at the appropriate application boundaries.

## Authentication and authorization

- Never store plaintext passwords.
- Never expose password hashes through API responses or logs.
- Use Spring Security for authentication and authorization.
- Verify resource ownership on the backend.
- Do not trust user identifiers supplied by the frontend as proof
  of ownership.
- Never disable security protections to make tests pass.

## Testing

Use Maven Wrapper for builds and tests.

Store reusable test code in src/test/java/.

Store generated reports in reports/.

Do not modify production code during testing-only tasks.

Test only the functionality implemented in the current phase.
Report missing requirements separately instead of inventing rules.

## Git and safety

Do not commit, push, deploy, expose credentials or perform
destructive operations without authorization.

Preserve existing uncommitted changes.