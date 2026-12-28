/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // zh-Hant is the default locale and English is mirrored at /en/.
  // i18n is handled via the [lang] dynamic segment instead of next.js'
  // built-in i18n routing (which is Pages Router only).
  images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 2592000 },
  async redirects() {
    return [
      // Pages folded into /help in the 2026-12 rebuild.
      { source: '/:lang(zh|en)/process', destination: '/:lang/help#ordering', permanent: true },
      { source: '/:lang(zh|en)/faq', destination: '/:lang/help', permanent: true },
      { source: '/:lang(zh|en)/shipping', destination: '/:lang/help#delivery', permanent: true },
      { source: '/:lang(zh|en)/alterations', destination: '/:lang/help#care', permanent: true },
      { source: '/:lang(zh|en)/account', destination: '/:lang/help#after', permanent: true },
      { source: '/', destination: '/zh', permanent: false },
      // The game used to live under this domain at /isekai_ja/. It now has
      // its own project and domain; keep old bookmarks and search results
      // alive with a permanent redirect.
      { source: '/isekai_ja', destination: 'https://isekaiwkmm.com/', permanent: true },
      {
        source: '/isekai_ja/:path*',
        destination: 'https://isekaiwkmm.com/isekai_ja/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
