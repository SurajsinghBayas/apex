import { AppShell } from '@/components/layout/AppShell';

export default function SessionLayout({ children }: { children: React.ReactNode }) {
  return <AppShell fillHeight>{children}</AppShell>;
}
