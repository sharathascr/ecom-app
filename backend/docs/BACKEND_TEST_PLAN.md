# Backend test plan

Run `npm test` from `backend/`. API tests use Supertest and an ephemeral `mongodb-memory-server` database; they do not use the configured development database.

Current automated coverage:

- Registration success, normalized email, no password hash in responses, duplicate email, and invalid input.
- Login success/failure, authenticated profile access, invalid tokens, and token revocation at logout.
- Product search, category/price filters, pagination, detail lookup, invalid query parameters, admin create, and customer access denial.
- Cart add/update/remove/clear, server-side discounted totals, stock-limit rejection, and unauthenticated access.

Before production, expand coverage for refresh-token expiry/replay policy, profile/email conflicts, password updates, product update/delete, concurrent cart writes, MongoDB outage behavior, CORS/rate limits, and full deployment smoke tests.
