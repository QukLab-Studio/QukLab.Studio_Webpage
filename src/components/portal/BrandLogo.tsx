interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-7 w-auto' }: BrandLogoProps) {
  return (
    <img
      src="/assets/aistudio/image_6f8b7d04.png"
      alt="QukLab.Studio"
      className={`object-contain select-none mix-blend-lighten shrink-0 ${className}`}
    />
  );
}
