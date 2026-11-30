import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export function getDb() {
  if (!env.DB) {
    throw new Error(
      "Cloudflare D1 binding `DB` is unavailable. Start the app with Docker Compose to initialize the local DB binding and migrations."
    );
  }

  return drizzle(env.DB, { schema });
}
