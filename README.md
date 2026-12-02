# A2Z Cement Products: static website

Plain HTML, CSS and JS. There's no PHP and no database. Tailwind CSS and Google Fonts load from their CDNs.

## Deploy
Upload everything in this folder to the web root (`public_html/`) of a2zcementproducts.com, replacing the old PHP files.
- `.htaccess` (Apache/cPanel) forces HTTPS, removes `www`, adds trailing slashes and 301-redirects the old URLs (`/cart`, `/wishlist`, `/search`, `/product/precast-concrete-wal`, `/products/cement-products`, `?name=` links).
- Delete the old `includes/database/*.sql` dumps from the server, because they're publicly downloadable there.
- You can also host it on Netlify, Vercel, Cloudflare Pages or GitHub Pages. Just drag and drop the folder. The `.htaccess` file only matters on Apache.

## Structure
```
index.html                  Home
products/                   Catalogue (search + filter)
product/<slug>/             12 product pages
services/  about-us/  quality-assurance/  faq/  contact-us/
quote/                      Price list (replaces cart/checkout; noindex)
privacy/  terms/  return-policy/  404.html
assets/css/site.css         Light theme, glassmorphism, product animations
assets/js/site.js           Menu, reveal, quote list, WhatsApp/email forms
assets/img/                 Optimised WebP images (+ JPG for social/Product schema)
sitemap.xml  robots.txt  llms.txt  site.webmanifest
```

## How orders and enquiries work without a server
- "Add to price list" saves items in the visitor's browser (localStorage).
- The quote and contact forms open WhatsApp (+91 70333 22296) or the visitor's email app with a pre-filled message. Nothing is stored on the server.

## SEO / AEO built in
- A unique title, meta description, canonical URL, Open Graph and Twitter card on every page, plus geo meta for Kishanganj
- JSON-LD: Organization + HomeAndConstructionBusiness, WebSite (with SearchAction), BreadcrumbList, Product, Service, FAQPage, ItemList, AboutPage and ContactPage
- "Quick answer" blocks and FAQs written answer-first, marked as `speakable`
- `llms.txt` gives AI answer engines a summary of the business, and `robots.txt` explicitly allows AI crawlers
- An image sitemap, descriptive file names and alt text, lazy-loaded WebP images and a preloaded LCP image

## Editing
Edit the HTML directly. The header and footer are repeated in each page, so a change to them must be made in every file. Phone, email and address appear in the page markup, the JSON-LD, `llms.txt` and `assets/js/site.js` (`PHONE`, `EMAIL`).

Optional speed upgrade: the Tailwind Play CDN compiles CSS in the browser. For maximum PageSpeed, build a static stylesheet once with the Tailwind CLI (`npx tailwindcss -o assets/css/tailwind.css --minify`) and swap the `<script src="https://cdn.tailwindcss.com">` tag for that file.
