import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DatabaseInstance = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  bdcaPgClient?: ReturnType<typeof postgres>;
  bdcaDb?: DatabaseInstance;
};

function createDb(): DatabaseInstance {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Set DATABASE_URL in your environment."
    );
  }

  const client =
    globalForDb.bdcaPgClient ??
    postgres(connectionString, {
      prepare: false,
      max: 1,
      idle_timeout: 10,
      connect_timeout: 10,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.bdcaPgClient = client;
  }

  return drizzle(client, { schema });
}

export function getDb(): DatabaseInstance {
  if (process.env.NODE_ENV !== "production") {
    return createDb();
  }
  if (!globalForDb.bdcaDb) {
    globalForDb.bdcaDb = createDb();
  }
  return globalForDb.bdcaDb;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}
