interface MakueniLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeMap = {
  sm: "h-6 w-6",
  md: "h-8 w-8",
  lg: "h-12 w-12",
  xl: "h-16 w-16",
};

export function MakueniLogo({ size = "md", className = "" }: MakueniLogoProps) {
  const sizeClass = sizeMap[size];
  return (
    <img
      src="/logos/makueni-seal.png"
      alt="Government of Makueni County"
      className={`${sizeClass} ${className} object-contain`}
    />
  );
}
