# myPizza

myPizza is a pizza ordering demo with a Delhi-inspired menu. Search for a topping, build a cart and place a test order without signing up. The menu has 15 pizzas, from Basil Margherita to Old Delhi Keema. Prices are in rupees.

## Build your own pizza

Click a pizza card or **Add to cart**, pick a size and select any extras. A large Delhi Tikka with paneer costs ₹698 (₹429 + ₹200 + ₹69). If you add it again, the quantity increases. A regular Delhi Tikka stays on a separate line.

The [pricing helper](pizza.js) sorts topping IDs before creating a cart key. The browser and server share this helper, so choosing corn before cheese gives the same price and cart line as choosing cheese before corn. The API recalculates prices from the menu.

Run `node --test tests/pizza.test.js` after installing dependencies to check pricing, merging, and input validation.

## Try a round trip

Search for `paneer` and add Delhi Tikka to the cart. At checkout, use sample details and any ten-digit test number. Switch on priority delivery and the total goes from ₹429 to ₹514.80.

After checkout, open **Orders** and choose **Reorder**. If you already have something in the cart, the app keeps it and adds the previous order to it.

This is a demo. No payment is collected and no pizza gets delivered.

## A few decisions behind the UI

- **The cart stays in reach.** On a phone, the menu takes several screens to scroll through. The header stays visible so you can check the count or open the cart from the last pizza.
- **Search works across the full menu.** All 15 descriptions load together. The photos are separate WebP files, so the browser can wait to download the ones further down the page. An Intersection Observer starts fetching them about 240 pixels before they come into view.
- **Favourites survive a refresh.** The browser saves the cart, favourites and last 25 order summaries in local storage. Clearing site data removes them.

## Run locally

Use Node.js 22 and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open the address printed by Vite. To check the production build locally, run

```sh
npm run build
npm run preview
```

## How it fits together

React Router handles the menu, cart, checkout and order pages. Redux Toolkit keeps the cart count in the header in sync with the quantities on each card. The layout and transitions use CSS.

The browser bundles [the menu](menu.js). [The restaurant API](api/restaurant.js) calculates the subtotal from pizza IDs, sizes, toppings and quantities. Vite runs the same handler locally that Vercel runs as a function. [The routing rules](vercel.json) let you refresh a page such as `/orders` directly.

The API keeps recent orders in memory. A different server instance may have no record of an order ID. In that case the app checks this browser’s saved history. A shared database would be the next step for reliable lookup across devices.

The checkout form validates your details in the browser. Only the cart and priority choice go to the order API. The optional location button sends coordinates to BigDataCloud to suggest an address.

## Deploy on Vercel

Import the repository with the Vite preset and keep the project root at the folder containing `package.json`. The demo requires no environment variables. Include the `api` folder when deploying so checkout works.

## Credits

This project started with [Fast React Pizza](https://github.com/jonasschmedtmann/ultimate-react-course/tree/main/16-fast-react-pizza) from Jonas Schmedtmann’s *The Ultimate React Course*. This version adds a Delhi menu, a new layout, search and dietary filters, favourites, repeat orders and a demo API. The pizza images are AI-generated.
