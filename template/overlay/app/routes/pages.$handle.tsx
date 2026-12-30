import { Cache, gql, withStorefrontRateLimit } from "@shopify/hydrogen";

import { PageHeading, PageShell } from "~/components/PageShell";
import { pageMeta } from "~/lib/seo";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/pages.$handle";

const PAGE_QUERY = gql(`
  query Page($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    page(handle: $handle) {
      title
      body
      bodySummary
      seo {
        title
        description
      }
    }
  }
`);

/** Any page made in Shopify → Online Store → Pages. */
export const loader = withStorefrontRateLimit(async ({ context, params }: Route.LoaderArgs) => {
  const { data } = await context.get(storefrontClientContext).graphql(PAGE_QUERY, {
    variables: { handle: params.handle },
    cache: Cache.short(),
  });
  if (!data?.page) throw new Response("Not Found", { status: 404 });
  return { page: data.page };
});

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  const page = loaderData?.page;
  return pageMeta({
    matches,
    location,
    title: page?.seo?.title || page?.title,
    description: page?.seo?.description || page?.bodySummary,
  });
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const { page } = loaderData;
  return (
    <PageShell narrow>
      <PageHeading title={page.title} />
      <div className="richtext" dangerouslySetInnerHTML={{ __html: page.body }} />
    </PageShell>
  );
}
