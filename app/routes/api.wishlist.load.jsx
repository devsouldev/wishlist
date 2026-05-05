import { unauthenticated, loadWishlistFromCustomer } from "../shopify.server";

/**
 * GET /api/wishlist/load
 * Loads wishlist data from customer metafield
 * Returns wishlist data or null if not found
 */
export async function loader({ request }) {
  try {
    // Get customer ID and shop from URL query parameters
    const url = new URL(request.url);
    const customerId = url.searchParams.get("customerId");
    const shop = url.searchParams.get("shop");

    if (!customerId) {
      return Response.json(
        { error: "Missing required parameter: customerId" },
        { status: 400 }
      );
    }

    // Validate customer ID format
    if (!customerId.startsWith("gid://shopify/Customer/")) {
      return Response.json(
        { error: "Invalid customer ID format" },
        { status: 400 }
      );
    }

    // Get shop domain
    const shopDomain = shop || process.env.SHOPIFY_APP_URL?.replace('https://', '') || '';
    
    if (!shopDomain) {
      console.error('[Wishlist Load] No shop domain provided');
      return Response.json(
        { error: "Shop domain required" },
        { status: 400 }
      );
    }

    console.log('[Wishlist Load] Loading wishlist for shop:', shopDomain);
    console.log('[Wishlist Load] Customer ID:', customerId);

    // Use unauthenticated admin access
    const { admin } = await unauthenticated.admin(shopDomain);

    // Load wishlist from customer metafield
    const wishlistData = await loadWishlistFromCustomer(customerId, admin);

    return Response.json({
      success: true,
      wishlistData: wishlistData || { items: [], version: 1, syncedAt: null },
    });
  } catch (error) {
    console.error("Wishlist load error:", error);
    
    return Response.json(
      {
        success: false,
        error: error.message || "Failed to load wishlist",
      },
      { status: 500 }
    );
  }
}

export async function action() {
  return Response.json({ error: "Method not allowed" }, { status: 405 });
}
