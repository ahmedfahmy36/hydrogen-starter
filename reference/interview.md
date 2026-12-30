# What to ask

The person may never have built a store. Plain words, an example or a default for every question, no
"metaobject", "Oxygen", "mock.shop". Skip what is already clear. Then sum up in a few lines what you
will build, and go on without waiting for a yes unless something contradicts.

## Round 1, in chat
1. **Brand name**, and in Arabic if the site will have it ("same" or "translate it for me" is fine).
2. **What do you sell?** One line.
3. **Where should the project go?** Suggest a folder: next to the current one, named after the brand
   (`nova-skincare`).

## Round 2, with AskUserQuestion
1. **Languages** — "Which languages should the website have?" English · English + Arabic · Arabic +
   English (Arabic is the main one) · another. Then the **country**, if it isn't clear: it sets the
   currency. Several currencies = one entry per country (`en-AE,en-SA`).
2. **Pages** (multiSelect) — "Shop, product, cart, search, account and policies are always there.
   Which others?" About · Contact · FAQ · Blog. All four are in the template; unticked ones are removed.
   Wishlist and newsletter are also included: ask only if they want them gone.
3. **Design** — A Figma file · A logo, colours and fonts · Not yet (Recommended: a neutral look for now).
4. **Shopify store** — Exists already · Not yet (Recommended: starts with demo products, connected later).

Anything unusual they mention (video hero, size guide, Instagram strip, scent notes…) isn't in the
template: note it and build it in step 3, with its fields in `app/content`.
