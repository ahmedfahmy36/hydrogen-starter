import { withStorefrontRateLimit } from "@shopify/hydrogen";
import { Form, useNavigation } from "react-router";

import { ContactDetails } from "~/components/ContactDetails";
import { FormField, Honeypot } from "~/components/FormField";
import { PageHeading, PageShell } from "~/components/PageShell";
import { loadPage } from "~/lib/content";
import { envContext } from "~/lib/env";
import { handleForm, sendContactMessage } from "~/lib/forms.server";
import { pageMeta } from "~/lib/seo";
import { useTexts } from "~/lib/site";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/pages.contact";

export const loader = withStorefrontRateLimit(async ({ context }: Route.LoaderArgs) => ({
  page: await loadPage(context.get(storefrontClientContext), "contact"),
}));

export function action({ request, context }: Route.ActionArgs) {
  const { language } = context.get(storefrontClientContext).locale;
  return handleForm({
    request,
    form: "contact",
    fields: ["name", "email", "message"],
    deliver: (message) => sendContactMessage(context.get(envContext), message, language),
  });
}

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

export default function Contact({ loaderData, actionData }: Route.ComponentProps) {
  const { top, form } = loaderData.page;
  const { forms } = useTexts();
  const sending = useNavigation().state === "submitting";
  const errors = actionData?.status === "invalid" ? actionData.errors : {};

  return (
    <PageShell>
      <PageHeading title={top.title} text={top.text} />
      <div className="grid gap-12 md:grid-cols-[2fr_1fr]">
        {actionData?.status === "sent" ? (
          <p role="status" className="type-body-lg whitespace-pre-line">
            {form.success}
          </p>
        ) : (
          <Form method="post" noValidate className="grid max-w-xl gap-5">
            <FormField name="name" label={form.name} autoComplete="name" error={errors.name} />
            <FormField
              name="email"
              type="email"
              label={form.email}
              autoComplete="email"
              error={errors.email}
            />
            <FormField name="message" type="textarea" label={form.message} error={errors.message} />
            <Honeypot />
            {actionData?.status === "failed" || actionData?.status === "limited" ? (
              <p role="alert" className="text-critical text-sm">
                {forms[actionData.status]}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={sending}
              className="button-primary button-lg rounded-button justify-self-start"
            >
              {sending ? forms.sending : form.button}
            </button>
          </Form>
        )}
        <ContactDetails />
      </div>
    </PageShell>
  );
}
