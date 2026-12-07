import { redirect } from 'next/navigation';
import { getAuthContext } from '@/lib/rbac';
import { AdminLayout } from '@/components/admin/AdminLayout';

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect('/auth/login');
  }

  if (ctx.role !== 'admin') {
    redirect('/');
  }

  return <AdminLayout>{children}</AdminLayout>;
}
