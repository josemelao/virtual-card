import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/user';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/entrar');
  return <>{children}</>;
}
