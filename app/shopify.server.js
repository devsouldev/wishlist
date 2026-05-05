import "@shopify/shopify-app-react-router/adapters/node";
import {
  ApiVersion,
  AppDistribution,
  shopifyApp,
} from "@shopify/shopify-app-react-router/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./db.server";

const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  apiVersion: ApiVersion.October25,
  scopes: process.env.SCOPES?.split(","),
  appUrl: process.env.SHOPIFY_APP_URL || "",
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma),
  distribution: AppDistribution.AppStore,
  future: {
    expiringOfflineAccessTokens: true,
  },
  ...(process.env.SHOP_CUSTOM_DOMAIN
    ? { customShopDomains: [process.env.SHOP_CUSTOM_DOMAIN] }
    : {}),
});

export default shopify;
export const apiVersion = ApiVersion.October25;
export const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
export const authenticate = shopify.authenticate;
export const unauthenticated = shopify.unauthenticated;
export const login = shopify.login;
export const registerWebhooks = shopify.registerWebhooks;
export const sessionStorage = shopify.sessionStorage;

/**
 * Wishlist Sync Helper Functions
 * Handles customer metafield operations for wishlist data
 */

const WISHLIST_NAMESPACE = '$app';
const WISHLIST_KEY = 'wishlist_data';

/**
 * Save wishlist data to customer metafield
 * @param {string} customerId - Shopify customer ID (GID format)
 * @param {object} wishlistData - Wishlist data to save
 * @param {object} admin - Admin API context from authenticate.admin()
 */
export async function saveWishlistToCustomer(customerId, wishlistData, admin) {
  try {
    const response = await admin.graphql(
      `#graphql
        mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
          metafieldsSet(metafields: $metafields) {
            metafields {
              id
              namespace
              key
              value
            }
            userErrors {
              field
              message
            }
          }
        }`,
      {
        variables: {
          metafields: [
            {
              ownerId: customerId,
              namespace: WISHLIST_NAMESPACE,
              key: WISHLIST_KEY,
              type: 'json',
              value: JSON.stringify(wishlistData),
            },
          ],
        },
      }
    );

    const responseJson = await response.json();
    
    if (responseJson.data?.metafieldsSet?.userErrors?.length > 0) {
      console.error('Wishlist save errors:', responseJson.data.metafieldsSet.userErrors);
      throw new Error(responseJson.data.metafieldsSet.userErrors[0].message);
    }

    return { success: true, data: responseJson.data };
  } catch (error) {
    console.error('Failed to save wishlist to customer:', error);
    throw error;
  }
}

/**
 * Load wishlist data from customer metafield
 * @param {string} customerId - Shopify customer ID (GID format)
 * @param {object} admin - Admin API context from authenticate.admin()
 * @returns {object|null} Wishlist data or null if not found
 */
export async function loadWishlistFromCustomer(customerId, admin) {
  try {
    const response = await admin.graphql(
      `#graphql
        query getCustomerMetafield($customerId: ID!) {
          customer(id: $customerId) {
            id
            metafield(namespace: "${WISHLIST_NAMESPACE}", key: "${WISHLIST_KEY}") {
              id
              value
              type
            }
          }
        }`,
      {
        variables: {
          customerId: customerId,
        },
      }
    );

    const responseJson = await response.json();
    
    const metafield = responseJson.data?.customer?.metafield;
    
    if (!metafield || !metafield.value) {
      return null;
    }

    return JSON.parse(metafield.value);
  } catch (error) {
    console.error('Failed to load wishlist from customer:', error);
    throw error;
  }
}

/**
 * Merge local and cloud wishlist data
 * Prioritizes local items for duplicates, keeps newer timestamps
 * @param {array} localItems - Items from localStorage
 * @param {array} cloudItems - Items from customer metafield
 * @returns {array} Merged wishlist items
 */
export function mergeWishlistItems(localItems, cloudItems) {
  const merged = new Map();

  // Add cloud items first
  if (cloudItems && Array.isArray(cloudItems)) {
    cloudItems.forEach(item => {
      merged.set(item.productId, item);
    });
  }

  // Overlay local items (local takes priority for duplicates)
  if (localItems && Array.isArray(localItems)) {
    localItems.forEach(item => {
      if (merged.has(item.productId)) {
        // Merge metadata, keep newer addedAt
        const existing = merged.get(item.productId);
        merged.set(item.productId, {
          ...existing,
          ...item,
          addedAt: new Date(item.addedAt) > new Date(existing.addedAt) 
            ? item.addedAt 
            : existing.addedAt
        });
      } else {
        merged.set(item.productId, item);
      }
    });
  }

  return Array.from(merged.values());
}
