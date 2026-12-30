/**
 * Creates the site's editable fields in the Shopify store set in .env.
 *
 *   npm run shopify:setup -- --dry-run   shows what it would do
 *   npm run shopify:setup
 */
import { adminApiConfigured } from "~/lib/admin-api.server";

import { setUpStore } from "./setup";

const env = process.env;

if (!adminApiConfigured(env)) {
  console.error(
    "Set SHOPIFY_ADMIN_STORE_DOMAIN, SHOPIFY_ADMIN_CLIENT_ID and SHOPIFY_ADMIN_CLIENT_SECRET in .env first (see .env.example).",
  );
  process.exit(1);
}

console.log(`Store: ${env.SHOPIFY_ADMIN_STORE_DOMAIN || env.PUBLIC_STORE_DOMAIN}\n`);
setUpStore({ env, dryRun: process.argv.includes("--dry-run") }).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
