import { withStorefrontRateLimit } from "@shopify/hydrogen";

import { createSitemapPageResponse } from "~/lib/sitemap";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/sitemap-pages[.xml]";

export const loader = withStorefrontRateLimit(async ({ context, request }: Route.LoaderArgs) =>
  createSitemapPageResponse({
    name: "pages",
    request,
    storefrontClient: context.get(storefrontClientContext),
  }),
);
