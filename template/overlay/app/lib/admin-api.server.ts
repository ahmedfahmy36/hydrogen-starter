import type { Env } from "~/lib/env";
import { isMockShopDomain } from "~/lib/shop";
import { ADMIN_API_VERSION } from "~/site.config";

/**
 * Shopify Admin API, for what the Storefront API can't do: saving contact
 * messages, newsletter sign-ups and `npm run shopify:setup`.
 * Access is a Dev Dashboard app's client ID and secret (see .env.example).
 */
type AdminEnv = Pick<
  Env,
  "SHOPIFY_ADMIN_STORE_DOMAIN" | "SHOPIFY_ADMIN_CLIENT_ID" | "SHOPIFY_ADMIN_CLIENT_SECRET"
> &
  Pick<Env, "PUBLIC_STORE_DOMAIN">;

let cached: { key: string; token: string; expiresAt: number } | undefined;

const storeDomain = (env: AdminEnv) => env.SHOPIFY_ADMIN_STORE_DOMAIN || env.PUBLIC_STORE_DOMAIN;

export function adminApiConfigured(env: AdminEnv): boolean {
  const domain = storeDomain(env);
  return Boolean(
    domain &&
    !isMockShopDomain(domain) &&
    env.SHOPIFY_ADMIN_CLIENT_ID &&
    env.SHOPIFY_ADMIN_CLIENT_SECRET,
  );
}

async function accessToken(env: AdminEnv): Promise<string> {
  const domain = storeDomain(env);
  const key = `${domain}:${env.SHOPIFY_ADMIN_CLIENT_ID}`;
  if (cached?.key === key && cached.expiresAt > Date.now()) return cached.token;

  const response = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env.SHOPIFY_ADMIN_CLIENT_ID ?? "",
      client_secret: env.SHOPIFY_ADMIN_CLIENT_SECRET ?? "",
    }),
  });
  if (!response.ok) throw new Error(`Admin API sign-in failed (${response.status})`);
  const body = (await response.json()) as { access_token: string; expires_in: number };
  // Renew a minute early.
  const expiresAt = Date.now() + (body.expires_in - 60) * 1000;
  cached = { key, token: body.access_token, expiresAt };
  return body.access_token;
}

export async function adminGraphql<T>(
  env: AdminEnv,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const response = await fetch(
    `https://${storeDomain(env)}/admin/api/${ADMIN_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": await accessToken(env),
      },
      body: JSON.stringify({ query, variables }),
    },
  );
  if (!response.ok) throw new Error(`Admin API request failed (${response.status})`);
  const { data, errors } = (await response.json()) as { data: T; errors?: { message: string }[] };
  if (errors?.length) throw new Error(errors.map(({ message }) => message).join("; "));
  return data;
}

type Mutation = { userErrors: { field?: string[] | null; message: string }[] };

/** Runs a mutation and throws when Shopify refuses it. Returns the mutation's result. */
export async function adminMutation<T>(
  env: AdminEnv,
  query: string,
  variables: Record<string, unknown>,
): Promise<T> {
  const data = await adminGraphql<Record<string, T & Mutation>>(env, query, variables);
  const [result] = Object.values(data);
  if (!result) throw new Error("The Admin API returned no result");
  if (result.userErrors.length > 0) {
    throw new Error(result.userErrors.map(({ message }) => message).join("; "));
  }
  return result;
}
