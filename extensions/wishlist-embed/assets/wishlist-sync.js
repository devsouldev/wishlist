/**
 * Wishlist Sync Engine
 * Handles automatic synchronization between localStorage and customer metafields
 * Provides silent background sync with debounce and error handling
 */

(function () {
  'use strict';

  const WishlistSync = {
    // Configuration
    isEnabled: false,
    isCustomerLoggedIn: false,
    customerId: null,
    syncTimer: null,
    DEBOUNCE_DELAY: 1000, // 1 second debounce
    MAX_RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 2000, // 2 seconds between retries
    API_BASE_URL: null, // Will be set dynamically

    // Initialize sync engine
    init() {
      console.log('[WishlistSync] Initializing...');
      
      // Detect app base URL from iframe parent or current location
      this.detectAppUrl();
      
      // Check if customer is logged in on page load
      this.checkLoginStatus();
      
      // Listen for customer login events
      this.listenForLoginEvents();
      
      // Listen for wishlist changes
      this.listenForWishlistChanges();
      
      console.log('[WishlistSync] Initialized successfully');
      console.log('[WishlistSync] API Base URL:', this.API_BASE_URL || 'Not detected yet');
    },

    // Detect the app's base URL
    detectAppUrl() {
      try {
        // If running in Shopify admin iframe, use relative URLs (same origin)
        if (window.location !== window.parent.location) {
          // We're in an iframe (Shopify admin) - use relative paths
          this.API_BASE_URL = '';
          console.log('[WishlistSync] Running in Shopify admin iframe - using relative URLs');
        } else {
          // We're on storefront - need to get app URL from data attribute or default
          const wlRoot = document.getElementById('wl-root');
          if (wlRoot && wlRoot.dataset.appUrl) {
            this.API_BASE_URL = wlRoot.dataset.appUrl.replace(/\/$/, '');
            console.log('[WishlistSync] App URL from data attribute:', this.API_BASE_URL);
          } else {
            // Fallback: assume app is running on common dev URLs
            // This will be set by the app itself via postMessage
            console.log('[WishlistSync] Waiting for app URL configuration...');
          }
        }
      } catch (error) {
        console.warn('[WishlistSync] Could not detect app URL:', error);
      }
    },

    // Set app URL manually (can be called from app)
    setAppUrl(url) {
      // Remove trailing slash if present
      this.API_BASE_URL = url.replace(/\/$/, '');
      console.log('[WishlistSync] App URL set to:', this.API_BASE_URL);
    },

    // Manual method to set customer ID (can be called from app)
    setCustomerId(customerId) {
      if (customerId && customerId.startsWith('gid://shopify/Customer/')) {
        console.log('[WishlistSync] Manual customer ID set:', customerId);
        this.setCustomerLoggedIn(customerId);
      } else {
        console.warn('[WishlistSync] Invalid customer ID format:', customerId);
      }
    },

    // Check if customer is logged in
    async checkLoginStatus() {
      try {
        console.log('[WishlistSync] Checking customer login status...');
        
        // Method 1: Check for customer ID in Liquid (if passed via data attribute)
        const wlRoot = document.getElementById('wl-root');
        if (wlRoot && wlRoot.dataset.customerId) {
          const customerId = wlRoot.dataset.customerId;
          console.log('[WishlistSync] ✅ Found customer ID from data attribute:', customerId);
          this.setCustomerLoggedIn(customerId);
          return;
        }
        
        // No customer ID available - running in guest mode
        // Customer ID must be set manually via WishlistSync.setCustomerId()
        // or passed via Liquid data attribute
        console.log('[WishlistSync] No customer ID available - running in guest mode');
        console.log('[WishlistSync] 💡 To enable sync, call: WishlistSync.setCustomerId("gid://shopify/Customer/YOUR_ID")');
        this.setCustomerLoggedOut();
      } catch (error) {
        console.error('[WishlistSync] Error checking login status:', error);
        this.setCustomerLoggedOut();
      }
    },

    // Set customer as logged in
    setCustomerLoggedIn(customerId) {
      if (this.isCustomerLoggedIn && this.customerId === customerId) {
        return; // Already logged in with same customer
      }

      this.isCustomerLoggedIn = true;
      this.customerId = customerId;
      this.isEnabled = true;

      console.log('[WishlistSync] Customer logged in:', customerId);

      // Trigger merge sync on login
      this.triggerMergeSync();
    },

    // Set customer as logged out
    setCustomerLoggedOut() {
      if (!this.isCustomerLoggedIn) {
        return; // Already logged out
      }

      this.isCustomerLoggedIn = false;
      this.customerId = null;
      this.isEnabled = false;

      console.log('[WishlistSync] Customer logged out');
    },

    // Listen for customer login/logout events
    listenForLoginEvents() {
      // Shopify emits customer login events
      document.addEventListener('customerLogin', (event) => {
        console.log('[WishlistSync] Customer login event detected');
        if (event.detail && event.detail.customerId) {
          this.setCustomerLoggedIn(event.detail.customerId);
        } else {
          this.checkLoginStatus();
        }
      });

      document.addEventListener('customerLogout', () => {
        console.log('[WishlistSync] Customer logout event detected');
        this.setCustomerLoggedOut();
      });
    },

    // Listen for wishlist changes from localStorage
    listenForWishlistChanges() {
      // Listen for storage events (changes from other tabs)
      window.addEventListener('storage', (event) => {
        if (event.key === 'alpha_wishlist' && this.isEnabled) {
          this.triggerSync();
        }
      });
    },

    // Trigger debounced sync
    triggerSync() {
      if (!this.isEnabled || !this.isCustomerLoggedIn) {
        return; // Don't sync if not logged in
      }

      // Clear existing timer
      if (this.syncTimer) {
        clearTimeout(this.syncTimer);
      }

      // Set new timer (debounce)
      this.syncTimer = setTimeout(() => {
        this.executeSync();
      }, this.DEBOUNCE_DELAY);
    },

    // Execute the actual sync to server
    async executeSync(retryCount = 0) {
      if (!this.isEnabled || !this.isCustomerLoggedIn) {
        console.log('[WishlistSync] Sync skipped - not enabled or not logged in');
        return;
      }

      try {
        console.log('[WishlistSync] Starting sync to server...');
        
        // Get current wishlist from localStorage
        const wishlist = window.WishlistApp || window.Wishlist;
        if (!wishlist) {
          console.warn('[WishlistSync] WishlistApp not available');
          return;
        }

        // Use getAll() method instead of items()
        const items = wishlist.getAll ? wishlist.getAll() : [];
        console.log(`[WishlistSync] Syncing ${items.length} items...`);
        
        const wishlistData = {
          version: 1,
          syncedAt: new Date().toISOString(),
          items: items.map(item => ({
            productId: item.id,
            handle: item.handle,
            variantId: item.variantId || null,
            title: item.title,
            image: item.image || null,
            addedAt: item.addedAt || new Date().toISOString(),
            notes: item.notes || '',
            priority: item.priority || 'normal',
            addedBy: item.addedBy || 'customer'
          }))
        };

        console.log('[WishlistSync] Sending POST to /api/wishlist/sync...');
        console.log('[WishlistSync] Customer ID:', this.customerId);
        
        // Get shop domain from wl-root
        const wlRoot = document.getElementById('wl-root');
        const shop = wlRoot ? wlRoot.dataset.shop : '';
        
        console.log('[WishlistSync] Shop domain from data attribute:', shop);
        
        // Determine API base URL
        const baseUrl = this.API_BASE_URL || window.location.origin;
        console.log('[WishlistSync] Using API base URL:', baseUrl);
        
        // Send to server
        const response = await fetch(`${baseUrl}/api/wishlist/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerId: this.customerId,
            wishlistData: wishlistData,
            shop: shop
          })
        });
        
        console.log('[WishlistSync] Request body:', {
          customerId: this.customerId,
            wishlistData: wishlistData,
            shop: shop
        });

        console.log('[WishlistSync] Response status:', response.status);
        
        const result = await response.json();
        console.log('[WishlistSync] Response:', result);

        if (result.success) {
          console.log('[WishlistSync] ✅ Sync successful - wishlist saved to customer account');
        } else {
          throw new Error(result.error || 'Sync failed');
        }
      } catch (error) {
        console.error('[WishlistSync] ❌ Sync failed:', error);
        
        // Retry logic
        if (retryCount < this.MAX_RETRY_ATTEMPTS) {
          console.log(`[WishlistSync] Retrying in ${this.RETRY_DELAY}ms (attempt ${retryCount + 1}/${this.MAX_RETRY_ATTEMPTS})`);
          setTimeout(() => {
            this.executeSync(retryCount + 1);
          }, this.RETRY_DELAY);
        } else {
          console.error('[WishlistSync] Max retry attempts reached');
        }
      }
    },

    // Merge sync - called on login to merge local + cloud wishlists
    async triggerMergeSync() {
      if (!this.isCustomerLoggedIn || !this.customerId) {
        return;
      }

      try {
        console.log('[WishlistSync] Starting merge sync...');

        // Get local wishlist
        const wishlist = window.WishlistApp || window.Wishlist;
        if (!wishlist) {
          console.warn('[WishlistSync] WishlistApp not available for merge');
          return;
        }

        const localItems = wishlist.getAll ? wishlist.getAll() : [];
        console.log(`[WishlistSync] Merging ${localItems.length} local items with cloud...`);

        // Get shop domain
        const wlRoot = document.getElementById('wl-root');
        const shop = wlRoot ? wlRoot.dataset.shop : '';

        // Determine API base URL
        const baseUrl = this.API_BASE_URL || window.location.origin;
        console.log('[WishlistSync] Using API base URL for merge:', baseUrl);

        // Send to merge endpoint
        const response = await fetch(`${baseUrl}/api/wishlist/merge`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerId: this.customerId,
            localItems: localItems,
            shop: shop
          })
        });

        const result = await response.json();
        console.log('[WishlistSync] Merge response:', result);

        if (result.success) {
          console.log('[WishlistSync] ✅ Merge successful');
          
          // Update local wishlist with merged data
          if (result.wishlistData && result.wishlistData.items) {
            this.updateLocalWishlist(result.wishlistData.items);
          }
        } else {
          throw new Error(result.error || 'Merge failed');
        }
      } catch (error) {
        console.error('[WishlistSync] ❌ Merge failed:', error);
      }
    },

    // Update local wishlist with merged data
    updateLocalWishlist(mergedItems) {
      const wishlist = window.WishlistApp;
      if (!wishlist) return;

      // Clear current items
      const currentItems = wishlist.items() || [];
      currentItems.forEach(item => {
        wishlist.remove(item.id);
      });

      // Add merged items
      mergedItems.forEach(item => {
        wishlist.add(item.handle);
      });

      console.log(`[WishlistSync] Updated local wishlist with ${mergedItems.length} items`);
    },

    // Manual sync trigger (for testing/debugging)
    forceSync() {
      console.log('[WishlistSync] Force sync triggered');
      return this.executeSync();
    },

    // Get sync status
    getStatus() {
      return {
        enabled: this.isEnabled,
        loggedIn: this.isCustomerLoggedIn,
        customerId: this.customerId,
        pending: !!this.syncTimer
      };
    }
  };

  // Export to global scope
  window.WishlistSync = WishlistSync;

  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      WishlistSync.init();
    });
  } else {
    WishlistSync.init();
  }

})();
