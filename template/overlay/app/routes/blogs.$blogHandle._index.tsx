import { Cache, gql, withStorefrontRateLimit } from "@shopify/hydrogen";

import { Link } from "~/components/Link";
import { PageHeading, PageShell } from "~/components/PageShell";
import { pageMeta } from "~/lib/seo";
import { useTexts } from "~/lib/site";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/blogs.$blogHandle._index";

const BLOG_QUERY = gql(`
  query Blog($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    blog(handle: $handle) {
      title
      seo {
        title
        description
      }
      articles(first: 50, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          handle
          title
          excerpt
          image {
            url
            altText
          }
        }
      }
    }
  }
`);

export const loader = withStorefrontRateLimit(async ({ context, params }: Route.LoaderArgs) => {
  const { data } = await context.get(storefrontClientContext).graphql(BLOG_QUERY, {
    variables: { handle: params.blogHandle },
    cache: Cache.short(),
  });
  if (!data?.blog) throw new Response("Not Found", { status: 404 });
  return { blog: data.blog };
});

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  const blog = loaderData?.blog;
  return pageMeta({
    matches,
    location,
    title: blog?.seo?.title || blog?.title,
    description: blog?.seo?.description,
  });
}

export default function Blog({ loaderData, params }: Route.ComponentProps) {
  const texts = useTexts();
  const { title, articles } = loaderData.blog;

  return (
    <PageShell>
      <PageHeading
        title={title}
        text={articles.nodes.length === 0 ? texts.blog.empty : undefined}
      />
      <ul role="list" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {articles.nodes.map((article) => (
          <li key={article.handle} className="card">
            {article.image ? (
              <img
                src={article.image.url}
                alt={article.image.altText ?? ""}
                className="rounded-card mb-4 aspect-landscape w-full object-cover"
                loading="lazy"
              />
            ) : null}
            <h2 className="type-heading-sm">
              <Link to={`/blogs/${params.blogHandle}/${article.handle}`} className="card-link">
                {article.title}
              </Link>
            </h2>
            {article.excerpt ? (
              <p className="text-on-surface-secondary mt-2 line-clamp-3">{article.excerpt}</p>
            ) : null}
            <p className="mt-3 text-sm font-medium" aria-hidden="true">
              {texts.blog.read}
            </p>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
