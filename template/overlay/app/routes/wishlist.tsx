import { useEffect } from "react";
import { useFetcher } from "react-router";

import { Link, useLocalize } from "~/components/Link";
import { PageHeading, PageShell } from "~/components/PageShell";
import { ProductCard } from "~/components/ProductCard";
import { pageMeta } from "~/lib/seo";
import { siteFromMatch, useTexts } from "~/lib/site";
import { useWishlist } from "~/lib/wishlist";

import type { Route } from "./+types/wishlist";
import type { loader as productsLoader } from "./api.wishlist";

export function meta({ matches, location }: Route.MetaArgs) {
  const { texts } = siteFromMatch(matches[0]);
  return pageMeta({ matches, location, title: texts.wishlist.title, hidden: true });
}

export default function Wishlist() {
  const texts = useTexts();
  const localize = useLocalize();
  const { ids, ready } = useWishlist();
  const { load, data } = useFetcher<typeof productsLoader>();
  const query = ids.map((id) => id.split("/").pop()).join(",");

  useEffect(() => {
    if (query) void load(localize(`/api/wishlist?ids=${query}`));
  }, [query, load, localize]);

  const products = data?.products.filter(({ id }) => ids.includes(id)) ?? [];
  const waiting = !ready || (ids.length > 0 && !data);

  return (
    <PageShell>
      <PageHeading title={texts.wishlist.title} />
      {waiting ? <p role="status">{texts.common.loading}</p> : null}
      {!waiting && products.length === 0 ? (
        <>
          <p className="mb-6">{texts.wishlist.empty}</p>
          <Link to="/collections/all" className="button-primary button-lg rounded-button">
            {texts.common.keepShopping}
          </Link>
        </>
      ) : null}
      <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} context="collection" />
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
