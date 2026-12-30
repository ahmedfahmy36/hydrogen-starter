import { useRouteLoaderData } from "react-router";

import { useTexts } from "~/lib/site";
import type { loader as rootLoader } from "~/root";

import { JsonLd } from "./JsonLd";
import { Link, useLocalize } from "./Link";

type Crumb = { title: string; to: string };

/** The path above a page's title: Home / … / this page. Also tells Google. */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const texts = useTexts();
  const localize = useLocalize();
  const origin = useRouteLoaderData<typeof rootLoader>("root")?.origin ?? "";
  const crumbs = [{ title: texts.nav.home, to: "/" }, ...trail];

  return (
    <nav aria-label={texts.nav.breadcrumb} className="mb-6">
      <ol className="text-on-surface-secondary flex flex-wrap items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) =>
          index === crumbs.length - 1 ? (
            <li key={crumb.to} aria-current="page" className="text-on-surface font-medium">
              {crumb.title}
            </li>
          ) : (
            <li key={crumb.to} className="flex items-center gap-1.5">
              <Link to={crumb.to} className="hover:text-on-surface rounded-sm py-2">
                {crumb.title}
              </Link>
              <span aria-hidden="true">/</span>
            </li>
          ),
        )}
      </ol>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((crumb, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: crumb.title,
            item: `${origin}${localize(crumb.to)}`,
          })),
        }}
      />
    </nav>
  );
}
