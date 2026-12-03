/** @type {import('next').NextConfig} */
const nextConfig = {
  // Server-only packages
  serverExternalPackages: [
    'mongoose',
    'bcryptjs',
    'jsonwebtoken',
    'sanitize-html',
    'dotenv',
  ],

  // CKEditor 5 support
  transpilePackages: [
    'ckeditor5',
    '@ckeditor/ckeditor5-react',
  ],

  // Note: When deploying to Hostinger VPS in standalone mode, uncomment:
  // output: 'standalone',

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  compress: true,

  experimental: {
    viewTransition: true,
  },

  async redirects() {
    return [
      // Legacy typo & double-encoded slug 301 redirects -> clean canonical slugs
      {
        source: '/products/glass-shelfes',
        destination: '/products/glass-shelves',
        permanent: true,
      },
      {
        source: '/products/sandwhich-shower',
        destination: '/products/sandwich-shower',
        permanent: true,
      },
      {
        source: '/product-detail/single-liver-basin-mixer',
        destination: '/product-detail/single-lever-basin-mixer',
        permanent: true,
      },
      {
        source: '/product-detail/ku-514-single-liver-basin-mixer',
        destination: '/product-detail/ku-514-single-lever-basin-mixer',
        permanent: true,
      },
      {
        source: '/product-detail/ar-613-single-liver-basin-mixer',
        destination: '/product-detail/ar-613-single-lever-basin-mixer',
        permanent: true,
      },
      {
        source: '/product-detail/ro-swen-neck',
        destination: '/product-detail/ro-swan-neck',
        permanent: true,
      },
      {
        source: '/product-detail/health-faucet-angal-valve',
        destination: '/product-detail/health-faucet-angle-valve',
        permanent: true,
      },
      {
        source: '/product-detail/tall-boy-piller-cock-aria',
        destination: '/product-detail/tall-boy-pillar-cock-aria',
        permanent: true,
      },
      {
        source: '/product-detail/single-lever-basin-mixeer-opal',
        destination: '/product-detail/single-lever-basin-mixer-opal',
        permanent: true,
      },
      {
        source: '/product-detail/single-lever-sink-mixer-wall-mountain',
        destination: '/product-detail/single-lever-sink-mixer-wall-mounted-sl',
        permanent: true,
      },
      {
        source: '/product-detail/8005-round-grating-4-inch--5-inch',
        destination: '/product-detail/8005-round-grating-4-inch-5-inch',
        permanent: true,
      },
      {
        source: '/product-detail/8006-round-grating-4-inch--5-inch-with-hole',
        destination: '/product-detail/8006-round-grating-4-inch-5-inch-with-hole',
        permanent: true,
      },
      {
        source: '/about.php',
        destination: '/about',
        permanent: true,
      },
      {
        source: '/products.php',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/blogs.php',
        destination: '/blogs',
        permanent: true,
      },
      {
        source: '/contact.php',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/product-detail/8011-line-designer-grafting',
        destination: '/product-detail/8011-line-designer-grating',
        permanent: true,
      },
      {
        source: '/product-detail/8014-plain-designer-grafting',
        destination: '/product-detail/8014-plain-designer-grating',
        permanent: true,
      },
      {
        source: '/product-detail/ku-512-swan-neck-wuth-round-pipe',
        destination: '/product-detail/ku-512-swan-neck-with-round-pipe',
        permanent: true,
      },
      {
        source: '/product-detail/ku-513-swan-neck-wuth-square-pipe',
        destination: '/product-detail/ku-513-swan-neck-with-square-pipe',
        permanent: true,
      },
      // Legacy catalogue PDF redirect -> new 2026-27 catalogue PDF
      {
        source: '/uploads/PYLON_catlouge.pdf',
        destination: '/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf',
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
