type LogoProps = { variant: 'light' | 'dark' | 'mark'; className?: string };

const files = {
  light: '/brand/hezb-wedding-logo-light.svg',
  dark: '/brand/hezb-wedding-logo-dark.svg',
  mark: '/brand/hezb-wedding-mark.svg',
} as const;

export function Logo({ variant, className }: LogoProps) {
  const size = variant === 'mark' ? { width: 40, height: 40 } : { width: 168, height: 56 };
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={files[variant]} alt="Hezb Wedding" className={className} {...size} />;
}
