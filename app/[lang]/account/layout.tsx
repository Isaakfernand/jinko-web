import type { Metadata } from 'next';
import { privateMetadata } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return privateMetadata('Account');
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
