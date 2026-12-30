import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.athenoa.academy',
  // 'ignore' so the preview serves pages, and the 404 page, with or without a trailing slash.
  // Canonical URLs still carry the slash (see Seo.astro).
  trailingSlash: 'ignore',
  // The old site's addresses (Odoo: Greek at the root, English under /en/, as here) lead to the same pages,
  // so links already shared in emails and posts keep working (Maria, 22 November 2026).
  redirects: {
    '/odusseia': '/courses/odusseia/',
    '/en/odusseia': '/en/courses/odusseia/',
    '/eu-zen': '/courses/eu-zen/',
    '/en/eu-zen': '/en/courses/eu-zen/',
    '/melos': '/membership/',
    '/en/melos': '/en/membership/',
    '/slides': '/courses/',
    '/en/slides': '/en/courses/',
    '/contactus': '/about-athena/#contact',
    '/en/contactus': '/en/about-athena/#contact',
    '/contactus-thank-you': '/',
    '/en/contactus-thank-you': '/en/',
    // followed by visitors and not found, from the dashboard's list (Maria, 28 December 2026)
    '/year-2025-2026': '/courses/',
    '/en/year-2025-2026': '/en/courses/',
    '/about': '/about-athena/',
    '/en/about': '/en/about-athena/',
    '/courses/odyssea': '/courses/odusseia/',
    '/en/courses/odyssea': '/en/courses/odusseia/',
  },
  integrations: [
    sitemap({
      // Working pages stay out of the sitemap
      filter: (page) => !['/lab/', '/en/lab/', '/font-test/', '/grc/', '/nostos/', '/en/nostos/', '/payment/', '/en/payment/', '/stoixeia/', '/iliostasio/', '/protoxronia/', '/donate/'].some((part) => new URL(page).pathname.startsWith(part)),
      i18n: { defaultLocale: 'el', locales: { el: 'el', en: 'en' } },
    }),
  ],
  devToolbar: { enabled: false },
  // the Anthropic SDK is loaded only when the tutor is used; prepared with the rest in development, so
  // the dev server never serves a stale copy of it
  vite: {
    optimizeDeps: { include: ['@anthropic-ai/sdk', '@anthropic-ai/sdk/helpers/json-schema'] },
    // Stylesheets keep the same name from one deploy to the next (Maria, 23 November 2026): a browser or
    // Cloudflare holding a page from before a deploy (up to 10 minutes) then still finds its styles, instead of
    // a page with none. Scripts and pictures keep their hashed names.
    build: {
      rollupOptions: {
        output: {
          assetFileNames: (asset) => (/\.css$/.test(asset.names?.[0] ?? asset.name ?? '') ? '_astro/[name].css' : '_astro/[name].[hash][extname]'),
        },
      },
    },
  },
  server: { port: 4321 },
});
