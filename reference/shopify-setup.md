# Connecting the store

Never ask for a secret in chat, print one, or write one into a file yourself. Name the variable and
where it goes: `.env` here, Oxygen's environment variables for the live site.

1. **Hydrogen channel:** in the Shopify admin, install the Hydrogen sales channel and create a storefront.
2. **Link** (the user signs in in the browser): `npx shopify hydrogen link`, then
   `npx shopify hydrogen env pull`. The site now shows their products.
3. **App for the fields and forms:** Dev Dashboard → create an app → the scopes listed in
   `.env.example` → install it on the store → client ID and secret into `.env`.
4. **Languages:** with a second language, add it first in Settings → Languages, and a market with its
   country in Settings → Markets. The setup stops with a clear message if the language is missing.
5. **Fields:** `npm run shopify:setup -- --dry-run`, show the user the list and the store's name, and
   after their yes `npm run shopify:setup`. Safe to repeat: it corrects names and order, adds what is
   new, never deletes and never overwrites what someone wrote. Read its "For you to look at" part to them.
6. **Look at the result** in the admin once: Content → Metaobjects → "Page: Home" reads top to bottom
   like the page; a changed title shows on the site within a minute.
7. **Menus** (Content → Menus): `main-menu` for the header (two levels), `footer` for the footer. Pages
   of the site that Shopify doesn't know (About, Contact, FAQ, Wishlist) are added as links:
   `/pages/about`, `/pages/contact`, `/pages/faq`, `/wishlist`.
8. **Policies:** Settings → Policies. They appear in the footer by themselves. The cookie banner's
   texts: Settings → Customer privacy.
9. **Accounts:** Settings → Customer accounts (new accounts), and the live domain in the Customer
   Account API's callback and logout addresses.
10. **Contact emails** (optional): Resend, with the three variables of `.env.example`. Without them,
    messages are only saved in Shopify (Content → Metaobjects → Contact message).
11. **Going live:** connect the GitHub repository in the Hydrogen channel; add the `.env` variables Oxygen
    doesn't set itself, with a new long `SESSION_SECRET`. Then test the live site: an order, the contact
    form, the newsletter, sign-in.

The contact form and newsletter have a hidden trap field and a limit of 5 sends per 10 minutes, but no
captcha. If spam gets through, add one (Cloudflare Turnstile works with the site's security rules).
