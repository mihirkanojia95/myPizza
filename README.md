# myPizza
A Delhi-themed React practice project adapted from Jonas Schmedtmann's Fast React Pizza, section 16 of https://github.com/jonasschmedtmann/ultimate-react-course. The redesign includes generated food imagery, custom CSS, a 15-item menu, filters, favourites and reorder history.

## Run locally
Use Node.js 22 with npm. Open this folder in a terminal.

    npm ci
    npm run dev

Open the URL printed by Vite. Use sample checkout details and any ten-digit test number. For the built app run npm run build followed by npm run preview.

## Project map
- server.js contains the menu, INR prices and local demo endpoints. vite.config.js registers them in development and preview. Static hosting of dist alone will not run the API.
- src/Menu.jsx handles browsing, filters, favourites and quantity controls.
- src/Orders.jsx handles checkout, lookup, priority and reorder. Reordering adds to the current cart up to 99 of each item.
- src/index.css controls colours, fonts and layout. Each pizza has a separate WebP in public/pizzas. Menu.jsx uses IntersectionObserver to load photos within 240px of the viewport. All 15 menu records load together for instant filtering. To verify, disable cache in DevTools Network, filter by Img, reload and scroll.
- Redux Toolkit manages cart and location state. Browser storage keeps the cart, favourites and last 25 order summaries. Clear site data to reset them.

## Demo limits
No payments or deliveries. The API discards contact details and coordinates. Optional location lookup shares coordinates with BigDataCloud. Order IDs are available on the local server until restart. Saved orders remain available for reordering on this browser. Delivery times are illustrative. This local project has no authentication or production database.

### Photo transitions
The menu prefetches photos within 240px. Deferred photos fade in once loaded and 15% visible. The first result and banner render immediately. Reduced motion skips the transition.
