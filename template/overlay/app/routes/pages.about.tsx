import { withStorefrontRateLimit } from "@shopify/hydrogen";

import { PageHeading, PageShell } from "~/components/PageShell";
import { loadPage } from "~/lib/content";
import { pageMeta } from "~/lib/seo";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/pages.about";

export const loader = withStorefrontRateLimit(async ({ context }: Route.LoaderArgs) => ({
  page: await loadPage(context.get(storefrontClientContext), "about"),
}));

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  const page = loaderData?.page;
  return pageMeta({
    matches,
    location,
    title: page?.hero.title,
    description: page?.hero.text,
    google: page?.google,
  });
}

export default function About({ loaderData }: Route.ComponentProps) {
  const { hero, story, values } = loaderData.page;

  return (
    <PageShell>
      <PageHeading title={hero.title} text={hero.text} />
      {hero.image ? (
        <img
          src={hero.image.url}
          alt={hero.image.altText ?? ""}
          className="rounded-card aspect-[2/1] w-full object-cover"
          fetchPriority="high"
        />
      ) : null}

      {story.show ? (
        <section
          aria-labelledby="story-heading"
          className={`grid gap-8 py-12 md:items-center ${story.image ? "md:grid-cols-2" : ""}`}
        >
          <div>
            <h2 id="story-heading" className="type-heading-xl">
              {story.title}
            </h2>
            <p className="type-body text-on-surface-secondary mt-4 max-w-prose whitespace-pre-line">
              {story.text}
            </p>
          </div>
          {story.image ? (
            <img
              src={story.image.url}
              alt={story.image.altText ?? ""}
              className="rounded-card aspect-square w-full object-cover"
              loading="lazy"
            />
          ) : null}
        </section>
      ) : null}

      {values.show && values.cards.length > 0 ? (
        <section aria-labelledby="values-heading" className="py-12">
          <h2 id="values-heading" className="type-heading-xl mb-6">
            {values.title}
          </h2>
          <ul role="list" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.cards.map((card) => (
              <li key={card.id} className="border-border rounded border p-6">
                {card.image ? (
                  <img
                    src={card.image.url}
                    alt={card.image.altText ?? ""}
                    className="mb-4 aspect-square w-full object-cover"
                    loading="lazy"
                  />
                ) : null}
                <h3 className="type-heading-sm">{card.title}</h3>
                <p className="text-on-surface-secondary mt-2 whitespace-pre-line">{card.text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PageShell>
  );
}
