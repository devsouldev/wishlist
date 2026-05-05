/**
 * GET /api/wishlist/customer-id
 * Returns the current customer's ID if logged in
 * Uses Storefront API to check customer session
 */
export async function loader({ request }) {
  try {
    const url = new URL(request.url);
    const shop = url.searchParams.get("shop");
    
    if (!shop) {
      return Response.json({
        success: false,
        customerId: null,
        error: "Missing shop parameter"
      });
    }

    // For now, return null - customer detection will happen via Liquid
    // This endpoint is kept for future use
    return Response.json({
      success: false,
      customerId: null,
      message: "Customer detection via Liquid data attribute"
    });
  } catch (error) {
    console.error('[API] customer-id error:', error);
    return Response.json({
      success: false,
      customerId: null,
      error: error.message
    });
  }
}

export async function action() {
  return Response.json({ error: "Method not allowed" }, { status: 405 });
}
