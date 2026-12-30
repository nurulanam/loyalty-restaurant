# Store pilot

The dashboard works without a website: four café items in BDT grouped by category, per-item recipe/size/serving choices, bounded quantities and a local pickup preview. No payment, stock change, stamps or real order. The basket survives dashboard rerenders but not process termination. No customer information is written to persistent storage in the local checkout.

## Connect a staging shop

1. Install WooCommerce on an HTTPS WordPress site. Set up currency, a published simple product with price and stock, Checkout and My Account pages, pickup/shipping, payment methods and taxes. Enable customer registration in WooCommerce → Settings → Accounts & Privacy if desired.
2. Zip the `wordpress/table-club/` folder (keep that directory at the root of the zip); upload under Appearance → Themes and activate on staging. The API is provided by this theme and is available only while active. No changes were made to the connected website.
3. Visit `https://YOUR-SHOP/wp-json/table-club/v1/menu`. It returns a featured menu (up to 50 simple products queried), currency, decimal precision, public product IDs, prices in minor units, images, allowed quantities and the WooCommerce account URL. No private Woo REST keys are needed. Permit your app origin to read this public route if a proxy restricts CORS. Use pretty permalinks.
4. Set `VITE_WP_SITE=https://YOUR-SHOP` in `.env.local` (include the install path if in a subdirectory). Rebuild the app. Leave unset for the sample menu. This flag is independent of the loyalty adapter: even a USB build will open **real hosted checkout** when the store is configured. Use a staging shop for tests. Failed store requests never fall back to fake products.
5. Browse a category → Open an item → Select options and quantity → Add to bag → Continue to checkout. The app passes IDs and quantities only. The browser reviews the basket, then a one-use session-bound POST adds it to the existing Woo cart. WooCommerce collects addresses/contact details, confirms stock/prices, handles sign-in, registration, payment and order creation. No order is created merely by following the link. My account opens the same hosted CMS account area. Exclude URLs with `tc_basket` from any full-page cache.

## Verification / remaining integration

Run `npm test`; build the USB app and check different sizes of the same drink, line totals and removal, name validation and receipt. On staging test registration, login and guest checkout per site settings; reduced stock between app review and checkout; empty catalog; network failure; currency/tax display and one sandbox purchase appearing in WooCommerce Orders. The app does not yet sign users into a native WordPress session, read back completed orders, link anonymous loyalty IDs to CMS users, or award purchase stamps. Link authenticated customers and consume verified paid-order events before enabling automatic rewards. Do not treat opening hosted checkout as a sale.

The bundled menu offers local customization. The remote menu uses WooCommerce categories and descriptions; the current endpoint supports simple products, not WooCommerce variable products. It never attaches invented sizes or prices to a live order.
