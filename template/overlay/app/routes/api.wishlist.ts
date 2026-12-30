import { gql, withStorefrontRateLimit } from "@shopify/hydrogen";

import { PRODUCT_CARD_FRAGMENT, type ProductCardData } from "~/components/ProductCard";
import { envContext } from "~/lib/env";
import { shouldUseMockShop } from "~/lib/shop";
import { storefrontClientContext } from "~/lib/storefront";
import { WISHLIST_LIMIT } from "~/lib/wishlist";

import type { Route } from "./+types/api.wishlist";

const WISHLIST_QUERY = gql(
  `
    query Wishlist($ids: [ID!]!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      nodes(ids: $ids) {
        __typename
        ... on Product {
          ...ProductCard
        }
      }
    }
  `,
  [PRODUCT_CARD_FRAGMENT],
);

const DEMO_PRODUCT_QUERY = gql(
  `
    query WishlistProduct($id: ID!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      product(id: $id) {
        ...ProductCard
      }
    }
  `,
  [PRODUCT_CARD_FRAGMENT],
);

/** The saved products (?ids=1,2,3), fresh from Shopify. */
export const loader = withStorefrontRateLimit(async ({ context, url }: Route.LoaderArgs) => {
  const ids = (url.searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => /^\d+$/.test(id))
    .slice(0, WISHLIST_LIMIT)
    .map((id) => `gid://shopify/Product/${id}`);
  if (ids.length === 0) return { products: [] };

  const client = context.get(storefrontClientContext);
  // mock.shop has no `nodes`: one request per product.
  if (shouldUseMockShop(context.get(envContext))) {
    const results = await Promise.all(
      ids.map((id) => client.graphql(DEMO_PRODUCT_QUERY, { variables: { id } })),
    );
    return { products: results.flatMap(({ data }) => data?.product ?? []) };
  }

  const { data } = await client.graphql(WISHLIST_QUERY, { variables: { ids } });
  const products = data?.nodes.filter((node) => node?.__typename === "Product") ?? [];
  return { products: products as ProductCardData[] };
});
