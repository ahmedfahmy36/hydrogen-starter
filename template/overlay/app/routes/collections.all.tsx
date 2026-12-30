import { gql, withStorefrontRateLimit } from "@shopify/hydrogen";

import { Breadcrumbs } from "~/components/Breadcrumbs";
import { LoadMore, useLoadMore } from "~/components/CollectionBrowse";
import { PageHeading, PageShell } from "~/components/PageShell";
import { ProductCard, PRODUCT_CARD_FRAGMENT } from "~/components/ProductCard";
import { fill, loadPage } from "~/lib/content";
import { pageMeta } from "~/lib/seo";
import { useTexts } from "~/lib/site";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/collections.all";

const PAGE_SIZE = 24;
const ALL_PRODUCTS_QUERY = gql(
  `
    query AllProducts($first: Int!, $after: String, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      products(first: $first, after: $after, sortKey: BEST_SELLING) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          ...ProductCard
        }
      }
    }
  `,
  [PRODUCT_CARD_FRAGMENT],
);

export const loader = withStorefrontRateLimit(async ({ context, url }: Route.LoaderArgs) => {
  const client = context.get(storefrontClientContext);
  const [page, { data }] = await Promise.all([
    loadPage(client, "shop"),
    client.graphql(ALL_PRODUCTS_QUERY, {
      variables: { first: PAGE_SIZE, after: url.searchParams.get("after") },
    }),
  ]);
  return {
    page,
    products: data?.products.nodes ?? [],
    pageInfo: data?.products.pageInfo ?? { hasNextPage: false, endCursor: null },
    dataSearch: url.searchParams.toString(),
  };
});

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  const page = loaderData?.page;
  return pageMeta({
    matches,
    location,
    title: page?.top.title,
    description: page?.top.text,
    google: page?.google,
  });
}

export default function AllProducts({ loaderData }: Route.ComponentProps) {
  const texts = useTexts();
  const { page, products, pageInfo, dataSearch } = loaderData;
  const list = useLoadMore(products, pageInfo, dataSearch);

  return (
    <PageShell>
      <Breadcrumbs trail={[{ title: page.top.title, to: "/collections/all" }]} />
      <PageHeading title={page.top.title} text={page.top.text} />
      {list.nodes.length === 0 ? <p>{texts.filters.none}</p> : null}
      <ul
        role="list"
        data-testid="product-grid"
        className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4"
      >
        {list.nodes.map((product, index) => (
          <li key={product.id}>
            <ProductCard product={product} context="collection" priority={index < 4} />
          </li>
        ))}
      </ul>
      <LoadMore
        pageInfo={list.pageInfo}
        countLabel={fill(texts.card.manyProducts, { count: list.nodes.length })}
        isLoading={list.isLoading}
        onLoad={list.loadMore}
      />
    </PageShell>
  );
}
