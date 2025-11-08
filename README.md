## Backend API (Node.js + TypeScript)

This backend exposes a mock user directory API powered by Express and MySQL. It mirrors the structure of `https://dummyjson.com/users` and serves the data from a relational database.

### Prerequisites

- Node.js 18+
- npm 9+
- MySQL 8 (or compatible)

### Environment & Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `env.example` to `.env` (or another file referenced by `ENV_FILE`) and update the values for your MySQL instance:
   ```bash
   cp env.example .env
   ```
   | Variable     | Description                            |
   | ------------ | -------------------------------------- |
   | `PORT`       | HTTP port for the Express server       |
   | `DB_HOST`    | MySQL host (e.g. `127.0.0.1`)          |
   | `DB_PORT`    | MySQL port (default `3306`)            |
   | `DB_USER`    | Database user                          |
   | `DB_PASSWORD`| Database password                      |
   | `DB_NAME`    | Target database (e.g. `user_directory`)|

3. Ensure the database defined in `DB_NAME` exists:
   ```bash
   mysql -u <user> -p -e "CREATE DATABASE IF NOT EXISTS user_directory;"
   ```

4. Run database migrations (see next section) or optionally run the legacy seed script (`scripts/seed.sql`) if you prefer raw SQL seeding.

### Available Scripts

- `npm run dev` – start the API with `ts-node-dev`.
- `npm run build` – compile TypeScript to JavaScript in `dist/`.
- `npm start` – run the compiled server.
- `npm run migrate:make <name>` – scaffold a new Knex migration.
- `npm run migrate:latest` – apply all pending migrations.
- `npm run migrate:rollback` – roll back the last migration batch.

### Database Migrations (Knex)

Migrations are powered by [Knex](https://knexjs.org/). A `knexfile.ts` is already configured to reuse the environment variables loaded in `src/config/env.ts`.

**Create a migration:**
```bash
npm run migrate:make create_users_table
```
This generates `backend/migrations/<timestamp>_create_users_table.ts`. Edit the file to describe the schema changes. Example content:
```ts
import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("users", (table) => {
    table.increments("id").primary();
    table.string("first_name", 100).notNullable();
    table.string("last_name", 100).notNullable();
    table.string("company_name", 150).notNullable();
    table.string("role", 150).notNullable();
    table.string("country", 100).notNullable();
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("users");
}
```

**Apply migrations:**
```bash
npm run migrate:latest
```

**Rollback (optional):**
```bash
npm run migrate:rollback
```

Once migrations succeed, the API can access the `users` table without manual SQL.

### Running the API

With dependencies installed, `.env` configured, and migrations applied:
```bash
npm run dev
```
The server listens on `http://localhost:4000` by default. Health check: `GET /health`. Users endpoint: `GET /users`.

### API

- `GET /health` – simple health check.
- `GET /users` – fetch the complete list of users:
  ```json
  {
    "users": [
      {
        "id": 1,
        "firstName": "John",
        "lastName": "Doe",
        "companyName": "Example Inc.",
        "role": "Software Engineer",
        "country": "United States"
      }
    ]
  }
  ```
- `POST /users` – create a new user (expects `firstName`, `lastName`, `companyName`, `role`, `country` in the JSON body).
- `PUT /users/:id` – update an existing user.
- `DELETE /users/:id` – remove a user.

### Error Handling

- If the database connection cannot be established at startup the server exits with an error message.
- Validation issues return HTTP 400; missing users return HTTP 404; unexpected failures return HTTP 500 with a JSON error payload.

### Next Steps

- Add pagination and filtering support to the `GET /users` endpoint.
- Secure database credentials using a secret manager in production.
- Implement authentication/authorization before exposing mutating endpoints publicly.
