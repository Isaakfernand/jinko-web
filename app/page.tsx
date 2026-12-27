import { redirect } from 'next/navigation';

// Store root: / -> /zh (zh-Hant is the default locale).
export default function RootPage() {
  redirect('/zh');
}
