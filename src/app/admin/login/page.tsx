import { LoginForm } from '@/components/admin/LoginForm';
import { getMessages } from '@/lib/i18n';

export const metadata = { title: 'Hezb Wedding admin', robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  const labels = getMessages('vi').admin;
  return <main className="admin-login"><LoginForm labels={{ email: labels.email, password: labels.password, signIn: labels.signIn, hint: labels.loginHint, signingIn: labels.signingIn }} /></main>;
}
