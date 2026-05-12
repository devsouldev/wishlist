import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { useEffect, useMemo, useState } from "react";

export const loader = async ({ request }) => {
  await authenticate.admin(request);

  return null;
};

const SETUP_GUIDE_YOUTUBE_ID = "dQw4w9WgXcQ";

export default function Home() {
  const [setupGuideOpen, setSetupGuideOpen] = useState(false);
  const [troubleshootOpen, setTroubleshootOpen] = useState(false);

  const setupSteps = useMemo(
    () => [
      "Open Shopify Theme Editor for your active theme.",
      "Enable the “Wishlist” App embed and click Save.",
      "Confirm the Product card CSS selector matches your theme (Dawn: .card-wrapper).",
      "Visit a collection page and verify wishlist buttons appear on product cards.",
      "Click the floating wishlist button to open the drawer and confirm it updates.",
      "Customize colors and toast settings in Theme Editor, then refresh the storefront.",
    ],
    [],
  );

  useEffect(() => {
    if (!setupGuideOpen && !troubleshootOpen) return;

    function onKeyDown(e) {
      if (e.key === "Escape") {
        setSetupGuideOpen(false);
        setTroubleshootOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [setupGuideOpen, troubleshootOpen]);

  const youtubeSrc = `https://www.youtube.com/embed/${SETUP_GUIDE_YOUTUBE_ID}`;

  return (
    <s-page heading="Alpha Wishlist">
      <s-section heading="Customize after install">
        <s-paragraph>
          Your wishlist experience is customized from the <strong>Theme Editor</strong>{" "}
          after you install and enable the app embed. This keeps everything fast
          and theme-native.
        </s-paragraph>
        <s-paragraph>
          If you’re not seeing wishlist buttons on product cards, open the
          troubleshooting steps.
        </s-paragraph>
        <s-button onClick={() => setTroubleshootOpen(true)}>
          Troubleshoot steps
        </s-button>
      </s-section>

      <s-section heading="Setup guide">
        <s-paragraph>
          Use the guided setup to enable the embed, set the selector, and confirm
          the wishlist is working on your storefront.
        </s-paragraph>
        <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 4, marginBottom: 16 }}>
          {setupSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <s-button onClick={() => setSetupGuideOpen(true)}>Setup guide</s-button>
      </s-section>

      {setupGuideOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Setup guide"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
        >
          <button
            type="button"
            aria-label="Close setup guide"
            onClick={() => setSetupGuideOpen(false)}
            style={{
              position: "absolute",
              inset: 0,
              border: "none",
              background: "transparent",
              cursor: "pointer",
            }}
          />
          <div
            style={{
              width: "min(760px, 100%)",
              background: "white",
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: "0 16px 48px rgba(0, 0, 0, 0.25)",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: 16,
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 600 }}>Setup guide</div>
              <s-button onClick={() => setSetupGuideOpen(false)}>Close</s-button>
            </div>

            <div style={{ padding: 16, display: "block" }}>
              <div style={{ aspectRatio: "16 / 9", width: "100%" }}>
                <iframe
                  width="100%"
                  height="100%"
                  src={youtubeSrc}
                  title="Alpha Wishlist setup guide"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {troubleshootOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Troubleshoot steps"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
        >
          <button
            type="button"
            aria-label="Close troubleshoot steps"
            onClick={() => setTroubleshootOpen(false)}
            style={{
              position: "absolute",
              inset: 0,
              border: "none",
              background: "transparent",
              cursor: "pointer",
            }}
          />
          <div
            style={{
              width: "min(760px, 100%)",
              background: "white",
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: "0 16px 48px rgba(0, 0, 0, 0.25)",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: 16,
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 600 }}>
                Troubleshoot steps
              </div>
              <s-button onClick={() => setTroubleshootOpen(false)}>
                Close
              </s-button>
            </div>

            <div style={{ padding: 16 }}>
              <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 8 }}>
                <li>
                  In the Shopify Theme Editor, go to <strong>App embeds</strong>,
                  enable <strong>Wishlist</strong>, and click <strong>Save</strong>.
                </li>
                <li>
                  Confirm the <strong>Product card CSS selector</strong> matches
                  your theme markup (Dawn default: <code>.card-wrapper</code>).
                </li>
                <li>
                  Refresh a collection page and check that wishlist buttons are
                  visible on product cards.
                </li>
                <li>
                  If buttons are duplicated, the selector is likely too broad or
                  matches nested elements—choose a higher-level wrapper.
                </li>
                <li>
                  If a button is visible but not clickable, your theme may have an
                  overlay or stacking context issue—check CSS positioning/z-index
                  around the product card.
                </li>
              </ol>
            </div>
          </div>
        </div>
      ) : null}
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
