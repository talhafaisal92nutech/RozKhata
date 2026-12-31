/* RozKhata — Roz ka hisaab, saaf nazar. © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */

/* RozKhata mark, drawn in code as flat geometric shapes (no gradients,
   no copied brand artwork): an open khata ledger on a black tile.
   The left page is red, the right page is blue, the R standing on the
   pages is black, and its leg is green — four plain colours, each in
   its own segment, so the mark stays readable at 20px in the widget
   and at 56px in About. © 2026 Muhammad Talha. RK-MT-2026-001. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="RozKhata logo" style={{ flexShrink: 0 }}>
      {/* black tile */}
      <rect x="1.5" y="1.5" width="45" height="45" rx="11" fill="#12141a" />
      {/* open ledger: red left page, blue right page */}
      <path d="M7.5 12.5C12.5 9.8 18.5 9.8 24 13.2V37.5C18.5 34.2 12.5 34.2 7.5 36.8Z" fill="#e02b20" />
      <path d="M40.5 12.5C35.5 9.8 29.5 9.8 24 13.2V37.5C29.5 34.2 35.5 34.2 40.5 36.8Z" fill="#1b7fe0" />
      {/* white inner pages */}
      <path d="M10.8 15.2C15 13.3 19.6 13.3 24 15.8V34.2C19.6 31.9 15 31.9 10.8 33.6Z" fill="#ffffff" />
      <path d="M37.2 15.2C33 13.3 28.4 13.3 24 15.8V34.2C28.4 31.9 33 31.9 37.2 33.6Z" fill="#ffffff" />
      {/* centre crease of the ledger */}
      <path d="M24 15.8V34.2" stroke="#c9d2e0" strokeWidth="1.4" />
      {/* the R: black stem and bowl */}
      <rect x="16.8" y="16.8" width="3.7" height="14.6" rx="0.6" fill="#12141a" />
      <path d="M20.5 18.6H25.8C28.9 18.6 30.8 20.2 30.8 22.4C30.8 24.6 28.9 26.1 25.8 26.1H20.5"
        fill="none" stroke="#12141a" strokeWidth="3.7" strokeLinejoin="round" />
      {/* the R leg: green */}
      <path d="M24.8 26.1L31.2 32" stroke="#14a34a" strokeWidth="3.9" strokeLinecap="round" />
    </svg>
  );
}

/* The same mark as standalone SVG markup, for exports that can carry
   an image (the report sheet and the backup file). */
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 48 48" role="img" aria-label="RozKhata logo"><rect x="1.5" y="1.5" width="45" height="45" rx="11" fill="#12141a"/><path d="M7.5 12.5C12.5 9.8 18.5 9.8 24 13.2V37.5C18.5 34.2 12.5 34.2 7.5 36.8Z" fill="#e02b20"/><path d="M40.5 12.5C35.5 9.8 29.5 9.8 24 13.2V37.5C29.5 34.2 35.5 34.2 40.5 36.8Z" fill="#1b7fe0"/><path d="M10.8 15.2C15 13.3 19.6 13.3 24 15.8V34.2C19.6 31.9 15 31.9 10.8 33.6Z" fill="#ffffff"/><path d="M37.2 15.2C33 13.3 28.4 13.3 24 15.8V34.2C28.4 31.9 33 31.9 37.2 33.6Z" fill="#ffffff"/><path d="M24 15.8V34.2" stroke="#c9d2e0" stroke-width="1.4"/><rect x="16.8" y="16.8" width="3.7" height="14.6" rx="0.6" fill="#12141a"/><path d="M20.5 18.6H25.8C28.9 18.6 30.8 20.2 30.8 22.4C30.8 24.6 28.9 26.1 25.8 26.1H20.5" fill="none" stroke="#12141a" stroke-width="3.7" stroke-linejoin="round"/><path d="M24.8 26.1L31.2 32" stroke="#14a34a" stroke-width="3.9" stroke-linecap="round"/></svg>`;
