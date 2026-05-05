import { json } from "react-router";
import { authenticate, loadWishlistFromCustomer, saveWishlistToCustomer, mergeWishlistItems } from "../shopify.server";

// CORS headers for cross-origin requests from Shopify storefront
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * POST /api/wishlist/merge
 * Merges local wishlist with cloud wishlist and saves result
 * Public endpoint for storefront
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
    return json({ error: "Method not allowed" }, { 
      status: 405,
      headers: corsHeaders
    });
  }

  try {
    // Authenticate with admin - this requires the app to be opened in admin first
    const { admin, session } = await authenticate.admin(request);
    
    if (!session) {
      return json(
        { error: "App not authenticated. Please open the app in Shopify Admin first." },
        { status: 401, headers: corsHeaders }
      );
    }

    // Get data from request body
    const body = await request.json();
    const { customerId, localItems } = body;

    if (!customerId || !Array.isArray(localItems)) {
      return json(
        { error: "Missing required fields: customerId, localItems" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Validate customer ID format
    if (!customerId.startsWith("gid://shopify/Customer/")) {
      return json(
        { error: "Invalid customer ID format" },
        { status: 400, headers: corsHeaders }
      );
    }

    console.log('[Wishlist Merge] Processing merge for customer:', customerId);
    console.log('[Wishlist Merge] Local items count:', localItems.length);

    // Load existing cloud wishlist
    const cloudWishlist = await loadWishlistFromCustomer(customerId, admin);
    const cloudItems = cloudWishlist?.items || [];
    console.log('[Wishlist Merge] Cloud items count:', cloudItems.length);

    // Merge local and cloud items
    const mergedItems = mergeWishlistItems(localItems, cloudItems);
    console.log('[Wishlist Merge] Merged items count:', mergedItems.length);

    // Prepare merged wishlist data
    const mergedWishlistData = {
      version: 1,
      syncedAt: new Date().toISOString(),
      items: mergedItems,
    };

    // Save merged wishlist to customer metafield
    await saveWishlistToCustomer(customerId, mergedWishlistData, admin);
    console.log('[Wishlist Merge] Save successful');

    return json({
      success: true,
      message: "Wishlists merged successfully",
      wishlistData: mergedWishlistData,
    }, { headers: corsHeaders });
  } catch (error) {
    console.error("Wishlist merge error:", error);
    console.error("Error stack:", error.stack);
    
    return json(
      {
        success: false,
        error: error.message || "Failed to merge wishlists",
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
  
  return json({ error: "Method not allowed" }, { 
    status: 405,
    headers: corsHeaders 
  });
}
