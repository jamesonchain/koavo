import "dotenv/config";
import { defineConfig, env } from "prisma/config";

/**
 * Prisma reads the connection string from here rather than from the schema,
 * so the schema file holds no secret. DATABASE_URL comes from .env, which is
 * never committed.
 */
export default defineConfig({
  schema: "apps/api/prisma/schema.prisma",
  migrations: { path: "apps/api/prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
