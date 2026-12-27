/* JINKO · Admin — Photo Galleries */
import { getGalleries, getGalleryUploads, AVAILABLE_IMAGES } from '@/lib/galleries';
import { GalleriesAdmin } from './GalleriesAdmin';

export const metadata = {
  title: '珍光 JINKO · Galleries admin',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function GalleriesPage() {
  const [galleries, uploads] = await Promise.all([getGalleries(), getGalleryUploads()]);
  // Uploaded photos first (newest), then the built-in static library.
  const available = [...uploads, ...AVAILABLE_IMAGES];
  return <GalleriesAdmin initial={galleries} available={available} />;
}
