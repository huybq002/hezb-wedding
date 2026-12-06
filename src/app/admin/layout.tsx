export const metadata = { robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
