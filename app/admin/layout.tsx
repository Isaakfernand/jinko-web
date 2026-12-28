/* The admin keeps its own stylesheet, separate from the storefront. */
import '@/styles/tokens.css';
import '@/styles/chrome.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
