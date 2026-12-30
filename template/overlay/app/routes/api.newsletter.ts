import { envContext } from "~/lib/env";
import { handleForm, subscribe } from "~/lib/forms.server";

import type { Route } from "./+types/api.newsletter";

export function action({ request, context }: Route.ActionArgs) {
  return handleForm({
    request,
    form: "newsletter",
    fields: ["email"],
    deliver: ({ email }) => subscribe(context.get(envContext), email),
  });
}
