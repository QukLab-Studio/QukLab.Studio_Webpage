interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-8 w-auto' }: BrandLogoProps) {
  return (
    <img
      src="/assets/aistudio/Logo_QukLabStudio_Blackbkgnd_5105ddc8.png"
      alt="QukLab.Studio"
      className={`object-contain select-none mix-blend-lighten shrink-0 ${className}`}
    />
  );
}
