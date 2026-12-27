/* JINKO · Admin — Visual Style Editor */
import { getDesignTokens } from '@/lib/design-tokens';
import { StylesAdmin } from './StylesAdmin';

export const dynamic = 'force-dynamic';

export default async function StylesPage() {
  const tokens = await getDesignTokens();
  return <StylesAdmin initial={tokens} />;
}
