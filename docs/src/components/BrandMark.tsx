/** The KVMB mark. The main shape follows the text color set in CSS, so it works on light and dark backgrounds. */
export function BrandMark() {
  return (
    <svg viewBox="0 0 78 78" className="docs-brand-mark" aria-hidden="true">
      <path fill="currentColor" d="M0 0h21v20.5l-21 21zM0 50 50 0h28L0 78z" />
      <path fill="#f4b544" d="M44 44 78 78H51L30.5 57.5z" />
    </svg>
  );
}
