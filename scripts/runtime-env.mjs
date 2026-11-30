// Keep local runtime state inside this application, without hosted Sites tooling.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
process.env.WRANGLER_SEND_METRICS ??= 'false';
process.env.CLOUDFLARE_CF_FETCH_ENABLED ??= 'false';
process.env.WRANGLER_REGISTRY_PATH ??= resolve('.runtime/dev-registry');
process.env.MINIFLARE_REGISTRY_PATH ??= resolve('.runtime/registry');
for (const directory of [process.env.WRANGLER_REGISTRY_PATH, process.env.MINIFLARE_REGISTRY_PATH]) {
  mkdirSync(directory, { recursive: true });
}
