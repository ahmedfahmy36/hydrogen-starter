import { Cache, gql, withStorefrontRateLimit } from "@shopify/hydrogen";

import { PageHeading, PageShell } from "~/components/PageShell";
import { pageMeta } from "~/lib/seo";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/policies.$handle";

const POLICIES_QUERY = gql(`
  query Policies($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    shop {
      privacyPolicy {
        handle
        title
        body
      }
      refundPolicy {
        handle
        title
        body
      }
      shippingPolicy {
        handle
        title
        body
      }
      termsOfService {
        handle
        title
        body
      }
      subscriptionPolicy {
        handle
        title
        body
      }
    }
  }
`);

/** Written in Shopify → Settings → Policies. */
export const loader = withStorefrontRateLimit(async ({ context, params }: Route.LoaderArgs) => {
  const { data } = await context
    .get(storefrontClientContext)
    .graphql(POLICIES_QUERY, { cache: Cache.short() });
  const policy = Object.values(data?.shop ?? {}).find(
    (value) => value !== null && typeof value === "object" && value.handle === params.handle,
  );
  if (!policy || typeof policy !== "object" || !policy.body) {
    throw new Response("Not Found", { status: 404 });
  }
  return { policy: { title: policy.title, body: policy.body } };
});

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  return pageMeta({ matches, location, title: loaderData?.policy.title });
}

export default function Policy({ loaderData }: Route.ComponentProps) {
  return (
    <PageShell narrow>
      <PageHeading title={loaderData.policy.title} />
      <div className="richtext" dangerouslySetInnerHTML={{ __html: loaderData.policy.body }} />
    </PageShell>
  );
}
