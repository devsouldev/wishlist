import { authenticate, loadWishlistFromCustomer, saveWishlistToCustomer, mergeWishlistItems } from "../shopify.server";

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * POST /api/wishlist/app-proxy
 * App Proxy endpoint - handles wishlist operations with proper admin authentication
 * This endpoint is called via Shopify App Proxy from the storefront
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
    // Authenticate with admin session (requires app proxy)
    const { admin, session } = await authenticate.admin(request);
    
    if (!session) {
      return Response.json(
        { error: "Authentication required" },
        { status: 401, headers: corsHeaders }
      );
    }

    // Get request data
    const body = await request.json();
    const { action: wishlistAction, customerId, wishlistData, localItems } = body;

    console.log('[App Proxy] Action:', wishlistAction);
    console.log('[App Proxy] Customer ID:', customerId);

    // Handle different actions
    switch (wishlistAction) {
      case 'merge': {
        if (!customerId || !Array.isArray(localItems)) {
          return Response.json(
            { error: "Missing required fields: customerId, localItems" },
            { status: 400, headers: corsHeaders }
          );
        }

        // Load existing cloud wishlist
        const cloudWishlist = await loadWishlistFromCustomer(customerId, admin);
        const cloudItems = cloudWishlist?.items || [];
        console.log('[App Proxy] Cloud items count:', cloudItems.length);

        // Merge local and cloud items
        const mergedItems = mergeWishlistItems(localItems, cloudItems);
        console.log('[App Proxy] Merged items count:', mergedItems.length);

        // Prepare merged wishlist data
        const mergedWishlistData = {
          version: 1,
          syncedAt: new Date().toISOString(),
          items: mergedItems,
        };

        // Save merged wishlist to customer metafield
        await saveWishlistToCustomer(customerId, mergedWishlistData, admin);
        console.log('[App Proxy] Merge successful');

        return Response.json({
          success: true,
          message: "Wishlists merged successfully",
          wishlistData: mergedWishlistData,
        }, { headers: corsHeaders });
      }

      case 'sync': {
        if (!customerId || !wishlistData) {
          return Response.json(
            { error: "Missing required fields: customerId, wishlistData" },
            { status: 400, headers: corsHeaders }
          );
        }

        // Save wishlist to customer metafield
        await saveWishlistToCustomer(customerId, wishlistData, admin);
        console.log('[App Proxy] Sync successful');

        return Response.json({
          success: true,
          message: "Wishlist synced successfully",
        }, { headers: corsHeaders });
      }

      case 'load': {
        if (!customerId) {
          return Response.json(
            { error: "Missing required field: customerId" },
            { status: 400, headers: corsHeaders }
          );
        }

        // Load wishlist from customer metafield
        const wishlistData = await loadWishlistFromCustomer(customerId, admin);

        return Response.json({
          success: true,
          wishlistData: wishlistData || { items: [], version: 1, syncedAt: null },
        }, { headers: corsHeaders });
      }

      default:
        return Response.json(
          { error: "Unknown action" },
          { status: 400, headers: corsHeaders }
        );
    }
  } catch (error) {
    console.error("[App Proxy] Error:", error);
    
    return Response.json(
      {
        success: false,
        error: error.message || "Failed to process request",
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
