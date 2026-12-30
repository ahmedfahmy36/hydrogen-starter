import { Cache, gql, withStorefrontRateLimit } from "@shopify/hydrogen";

import { Breadcrumbs } from "~/components/Breadcrumbs";
import { PageHeading, PageShell } from "~/components/PageShell";
import { pageMeta } from "~/lib/seo";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/blogs.$blogHandle.$articleHandle";

const ARTICLE_QUERY = gql(`
  query Article(
    $blogHandle: String!
    $articleHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    blog(handle: $blogHandle) {
      title
      articleByHandle(handle: $articleHandle) {
        title
        contentHtml
        excerpt
        publishedAt
        image {
          url
          altText
        }
        seo {
          title
          description
        }
      }
    }
  }
`);

export const loader = withStorefrontRateLimit(async ({ context, params }: Route.LoaderArgs) => {
  const { data } = await context.get(storefrontClientContext).graphql(ARTICLE_QUERY, {
    variables: params,
    cache: Cache.short(),
  });
  if (!data?.blog?.articleByHandle) throw new Response("Not Found", { status: 404 });
  return { blogTitle: data.blog.title, article: data.blog.articleByHandle };
});

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  const article = loaderData?.article;
  return pageMeta({
    matches,
    location,
    title: article?.seo?.title || article?.title,
    description: article?.seo?.description || article?.excerpt,
    image: article?.image,
    type: "article",
  });
}

export default function Article({ loaderData, params }: Route.ComponentProps) {
  const { article, blogTitle } = loaderData;
  const blogPath = `/blogs/${params.blogHandle}`;

  return (
    <PageShell narrow>
      <Breadcrumbs
        trail={[
          { title: blogTitle, to: blogPath },
          { title: article.title, to: `${blogPath}/${params.articleHandle}` },
        ]}
      />
      <article>
        <PageHeading title={article.title} />
        {article.image ? (
          <img
            src={article.image.url}
            alt={article.image.altText ?? ""}
            className="rounded-card mb-8 w-full"
          />
        ) : null}
        <div className="richtext" dangerouslySetInnerHTML={{ __html: article.contentHtml }} />
      </article>
    </PageShell>
  );
}
