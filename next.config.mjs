/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // zh-Hant is the default locale and English is mirrored at /en/.
  // i18n is handled via the [lang] dynamic segment instead of next.js'
  // built-in i18n routing (which is Pages Router only).
  async redirects() {
    return [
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
