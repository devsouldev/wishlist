import { unauthenticated, saveWishlistToCustomer } from "../shopify.server";

// CORS headers for cross-origin requests from Shopify storefront
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * POST /api/wishlist/sync
 * Syncs wishlist data from localStorage to customer metafield
 * Public endpoint for storefront (uses store name for validation)
 */
export async function action({ request }) {
  // Handle preflight OPTIONS request
  if (request.method === "OPTIONS") {
    return new Response(null, { 
      status: 204,
      headers: corsHeaders 
    });
  }

  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { 
      status: 405,
      headers: corsHeaders
    });
  }

  try {
    // Get wishlist data from request body
    const body = await request.json();
    const { customerId, wishlistData, shop } = body;

    if (!customerId || !wishlistData) {
      return Response.json(
        { error: "Missing required fields: customerId, wishlistData" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Validate customer ID format
    if (!customerId.startsWith("gid://shopify/Customer/")) {
      return Response.json(
        { error: "Invalid customer ID format" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Get shop domain from request body
    const shopDomain = shop || process.env.SHOPIFY_APP_URL?.replace('https://', '') || '';
    
    if (!shopDomain) {
      console.error('[Wishlist Sync] No shop domain provided');
      return Response.json(
        { error: "Shop domain required" },
        { status: 400, headers: corsHeaders }
      );
    }

    console.log('[Wishlist Sync] Processing sync for shop:', shopDomain);
    console.log('[Wishlist Sync] Customer ID:', customerId);

    // Use unauthenticated admin access for storefront requests
    const { admin } = await unauthenticated.admin(shopDomain);

    // Save wishlist to customer metafield
    const result = await saveWishlistToCustomer(customerId, wishlistData, admin);

    return Response.json({
      success: true,
      message: "Wishlist synced successfully",
      data: result.data,
    }, { headers: corsHeaders });
  } catch (error) {
    console.error("Wishlist sync error:", error);
    
    return Response.json(
      {
        success: false,
        error: error.message || "Failed to sync wishlist",
      },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function loader({ request }) {
  // Handle preflight OPTIONS request
  if (request.method === "OPTIONS") {
    return new Response(null, { 
      status: 204,
      headers: corsHeaders 
    });
  }
  
  return Response.json({ error: "Method not allowed" }, { 
    status: 405,
    headers: corsHeaders 
  });
}
