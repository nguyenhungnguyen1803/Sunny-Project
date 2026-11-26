/**
 * SEAME word mark. public/logo.png is used as a mask and painted with the
 * current ink colour, so the logo follows the active palette. Ratio 946×168.
 */
export function Logo({ className = "h-6", label = "SEAME" }: { className?: string; label?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className={`inline-block aspect-[946/168] bg-brand align-middle ${className}`}
      style={{
        WebkitMaskImage: "url(/logo.png)",
        maskImage: "url(/logo.png)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
      }}
    />
  );
}
