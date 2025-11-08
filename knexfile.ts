import type { Knex } from "knex";
import { env } from "./src/config/env";

const config: Knex.Config = {
  client: "mysql2",
  connection: {
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPassword,
    database: env.dbName,
  },
  migrations: {
    tableName: "knex_migrations",
    directory: "./migrations",
    extension: "ts",
  },
};

export default config;
