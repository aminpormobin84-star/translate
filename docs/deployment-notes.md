# Deployment Notes

Yasi Translate is a static website. It does not require Node.js, build tooling, bundlers, server rendering, or a backend.

## GitHub Pages deployment

1. Create a GitHub repository.
2. Upload all project files to the repository root.
3. Open the repository settings.
4. Go to **Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the `main` branch and the `/root` folder.
7. Save the settings.
8. Wait for GitHub Pages to publish the site.

## Static hosting compatibility

This project can also be hosted on:

- GitHub Pages
- Netlify static deploy
- Cloudflare Pages static deploy
- Vercel static deploy
- Any basic web server

## PWA notes

The service worker caches the shell and static assets. Live translation still needs internet access because translation requests are made to an external translation provider.

## Canonical URL

The SEO canonical URL is currently configured as:

`https://yasi-translate.github.io/`

After deployment, update the canonical URL, OpenGraph URL, Twitter image URL, `robots.txt`, and `sitemap.xml` if your final domain is different.
