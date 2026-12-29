import { BLOG_POSTS } from "../src/modules/blog/data/posts.js";

const PUBLIC_PAGES = [
  "/",
  "/stores",
  "/blog",
  "/privacy-policy",
  "/terms-and-conditions",
  "/refund-policy",
  "/help-support",
];

/** Writes robots.txt, sitemap.xml and llms.txt with the live site address. */
export function seoFiles({ siteUrl }) {
  return {
    name: "novexa-seo-files",
    apply: (_, { command, isSsrBuild }) => command === "build" && !isSsrBuild,

    transformIndexHtml: (html) => html.replaceAll("%SITE_URL%", siteUrl),

    generateBundle() {
      const emit = (fileName, source) =>
        this.emitFile({ type: "asset", fileName, source });

      emit(
        "robots.txt",
        `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /profile
Disallow: /orders
Disallow: /active-orders
Disallow: /payment/

Sitemap: ${siteUrl}/sitemap.xml
`,
      );

      const urls = [
        ...PUBLIC_PAGES,
        ...BLOG_POSTS.map((post) => `/blog/${post.slug}`),
      ];
      emit(
        "sitemap.xml",
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${siteUrl}${url}</loc></url>`).join("\n")}
</urlset>
`,
      );

      emit(
        "llms.txt",
        `# Novexa

> Novexa is an online marketplace where customers order groceries and everyday items from local stores. Sellers run their store on it, and drivers deliver the orders.

Anyone can browse stores and products without an account. Placing an order, saving favourite stores and tracking a delivery need a customer login. Orders can be paid by cash on delivery or by card through Stripe.

## Shopping

- [Home](${siteUrl}/): what Novexa offers and the popular categories
- [Stores](${siteUrl}/stores): every store, with search by name and category filters
- [Cart](${siteUrl}/cart): the items chosen so far

## Help and policies

- [Help and support](${siteUrl}/help-support): contact details and support hours
- [Refund policy](${siteUrl}/refund-policy): damaged items, cancellations and refunds
- [Terms of service](${siteUrl}/terms-and-conditions): rules for customers, sellers and drivers
- [Privacy policy](${siteUrl}/privacy-policy): what data is collected and why

## Blog

${BLOG_POSTS.map((post) => `- [${post.title}](${siteUrl}/blog/${post.slug})`).join("\n")}
`,
      );
    },
  };
}
