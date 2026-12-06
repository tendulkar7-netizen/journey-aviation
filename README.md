# Journey Aviation LLC — Demo E-commerce Website

A responsive, multi-page luxury aviation storefront concept built with HTML, CSS and vanilla JavaScript.

## Pages
- `index.html` — homepage
- `shop.html` — catalogue with category, sort and search filters
- `product.html` — product detail page (uses `?id=al-101`)
- `about.html` — company story
- `contact.html, shipping.html, returns.html, privacy.html and terms.html` — enquiry form demonstration
- `cart.html` — browser-local demo shopping cart

## Run locally
Open `index.html` in a browser. For the best development experience, use Visual Studio Code with the Live Server extension.

## Publish with GitHub Pages
1. Create a public GitHub repository, for example `aerolux-aviation`.
2. Upload all files and folders in this project (keep the folder structure).
3. Open repository **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish and open the URL shown in the Pages settings.

## Important before real business launch
This is a front-end demonstration, not a production e-commerce platform.
- Product names, prices, imagery and availability are sample/demo content and must be verified or replaced.
- The cart uses browser `localStorage`; it is not a server-side order system.
- No real payment processing, customer login, inventory, shipping calculation or order management is connected.
- Contact and newsletter forms are visual demonstrations and do not send or store messages.
- Connect a secure backend, trusted payment processor, business email, privacy/terms/returns policies and real supplier data before accepting orders.
- Check product safety, shipping, tax and applicable U.S. legal requirements.
- The logo is an original simple SVG wordmark included in `assets/logo.svg`.

## Image assets
Product and hero photos currently load from Unsplash URLs and require an internet connection. Replace with properly licensed supplier/product photography before commercial use.


Company contact details included in this demo: 745 N 59th St., East St. Louis, IL 62203, United States; Journeyaviation@outlook.com; customer service Monday–Friday, 7:00 AM–5:00 PM Eastern Time. Confirm the address is authorized for business use and review all policy drafts before launch.


## 150-product catalogue preparation
- `js/data.js` now contains 150 illustrative aircraft catalogue entries.
- Display prices are within the requested USD $500–$5,000 range, but are placeholders, not verified supplier prices.
- Product image paths are prepared as `assets/products/aircraft-001.jpg` through `aircraft-150.jpg`.
- Until the individual product photographs are added, the site displays a branded placeholder image.
- Replace each placeholder path with genuine, licensed supplier photography and verify specifications, stock, pricing and licensing before accepting orders.
- The cart remains a front-end demonstration; there is no real checkout or payment processing.
