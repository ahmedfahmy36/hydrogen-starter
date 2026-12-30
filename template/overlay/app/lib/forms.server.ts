import { adminApiConfigured, adminGraphql, adminMutation } from "~/lib/admin-api.server";
import type { Env } from "~/lib/env";
import { HONEYPOT, isEmail, type FormResult } from "~/lib/forms";
import { shouldUseMockShop } from "~/lib/shop";

const LIMIT = { sends: 5, seconds: 10 * 60 };

/** A few sends per visitor. Kept in the worker's cache: approximate, enough to stop a script. */
async function withinLimit(request: Request, form: string): Promise<boolean> {
  const ip = request.headers.get("oxygen-buyer-ip");
  if (!ip) return true;
  try {
    const cache = await caches.open("form-limits");
    const key = new Request(`https://form-limits.invalid/${form}/${encodeURIComponent(ip)}`);
    const saved = await cache.match(key);
    const count = saved ? Number(await saved.text()) : 0;
    if (count >= LIMIT.sends) return false;
    await cache.put(
      key,
      new Response(String(count + 1), { headers: { "Cache-Control": `max-age=${LIMIT.seconds}` } }),
    );
  } catch (error) {
    // A broken counter must not stop real visitors.
    console.error("Form limit:", error);
  }
  return true;
}

/** Checks a form, then hands its trimmed values to `deliver`. */
export async function handleForm<F extends string>({
  request,
  form,
  fields,
  deliver,
}: {
  request: Request;
  form: string;
  fields: readonly F[];
  deliver: (values: Record<F, string>) => Promise<void>;
}): Promise<FormResult<F>> {
  const data = await request.formData();
  // People never see this box; bots fill it in. Let them think it worked.
  if (data.get(HONEYPOT)) return { status: "sent" };

  const values = Object.fromEntries(
    fields.map((field) => [
      field,
      String(data.get(field) ?? "")
        .trim()
        .slice(0, 5000),
    ]),
  ) as Record<F, string>;
  const errors: Partial<Record<F, "required" | "invalidEmail">> = {};
  for (const field of fields) {
    if (!values[field]) errors[field] = "required";
    else if (field === "email" && !isEmail(values[field])) errors[field] = "invalidEmail";
  }
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  if (!(await withinLimit(request, form))) return { status: "limited" };

  try {
    await deliver(values);
    return { status: "sent" };
  } catch (error) {
    console.error(`Form "${form}":`, error);
    return { status: "failed" };
  }
}

export const CONTACT_MESSAGE_TYPE = "contact_message";

/** Saves the message in Shopify and emails it. One of the two is enough. */
export async function sendContactMessage(
  env: Env,
  message: { name: string; email: string; message: string },
  language: string,
): Promise<void> {
  // The demo store: nothing to save.
  if (shouldUseMockShop(env)) return;

  const jobs: Promise<unknown>[] = [];
  if (adminApiConfigured(env)) {
    const values = { ...message, language, received: new Date().toISOString() };
    jobs.push(
      adminMutation(
        env,
        `mutation SaveMessage($metaobject: MetaobjectCreateInput!) {
          metaobjectCreate(metaobject: $metaobject) { userErrors { field message } }
        }`,
        {
          metaobject: {
            type: CONTACT_MESSAGE_TYPE,
            fields: Object.entries(values).map(([key, value]) => ({ key, value })),
          },
        },
      ),
    );
  }
  if (env.RESEND_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL) {
    jobs.push(emailMessage(env, message));
  }
  if (jobs.length === 0) throw new Error("Nowhere to send messages: see .env.example");

  const results = await Promise.allSettled(jobs);
  for (const result of results) {
    if (result.status === "rejected") console.error("Contact message:", result.reason);
  }
  if (!results.some(({ status }) => status === "fulfilled")) throw new Error("Not delivered");
}

async function emailMessage(
  env: Env,
  { name, email, message }: { name: string; email: string; message: string },
) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: env.CONTACT_TO_EMAIL?.split(",").map((address) => address.trim()),
      reply_to: email,
      subject: `Website message from ${name.replace(/\s+/g, " ")}`,
      text: `${message}\n\n${name}\n${email}`,
    }),
  });
  if (!response.ok) throw new Error(`Resend: ${response.status}`);
}

/** Adds the email to Shopify's customers, subscribed to email marketing. */
export async function subscribe(env: Env, email: string): Promise<void> {
  if (shouldUseMockShop(env)) return;
  const emailMarketingConsent = {
    marketingState: "SUBSCRIBED",
    marketingOptInLevel: "SINGLE_OPT_IN",
    consentUpdatedAt: new Date().toISOString(),
  };
  const { customerByIdentifier: customer } = await adminGraphql<{
    customerByIdentifier: { id: string } | null;
  }>(
    env,
    `query Subscriber($email: String!) {
      customerByIdentifier(identifier: { emailAddress: $email }) { id }
    }`,
    { email },
  );
  if (customer) {
    await adminMutation(
      env,
      `mutation Subscribe($input: CustomerEmailMarketingConsentUpdateInput!) {
        customerEmailMarketingConsentUpdate(input: $input) { userErrors { field message } }
      }`,
      { input: { customerId: customer.id, emailMarketingConsent } },
    );
    return;
  }
  await adminMutation(
    env,
    `mutation NewSubscriber($input: CustomerInput!) {
      customerCreate(input: $input) { userErrors { field message } }
    }`,
    { input: { email, emailMarketingConsent, tags: ["newsletter"] } },
  );
}
