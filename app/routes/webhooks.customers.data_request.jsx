import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { topic, shop } = await authenticate.webhook(request);

  // Current app behavior stores wishlist data in shopper browser storage only.
  // No customer personal data is persisted server-side by this app.
  console.log(`Received ${topic} webhook for ${shop} (no customer data stored)`);

  return new Response();
};

