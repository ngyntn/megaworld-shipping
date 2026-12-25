const variants = {
  white: { src: '/brand/logo-white.svg', width: 2470 }, // full logo, for dark backgrounds
  markWhite: { src: '/brand/logo-mark-white.svg', width: 750 }, // symbol only, for dark backgrounds
  mark: { src: '/brand/logo-mark.svg', width: 750 }, // symbol only, for light backgrounds
};

/** Company logo. Size it from the parent through `className`. */
export function BrandLogo({ className = 'brand-logo', variant = 'white' }: { className?: string; variant?: keyof typeof variants }) {
  const { src, width } = variants[variant];
  // eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing for next/image to optimise
  return <img className={className} src={src} alt="Megaworld Shipping" width={width} height={505} />;
}
