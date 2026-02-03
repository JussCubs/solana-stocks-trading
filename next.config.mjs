/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'img.logo.dev' },
      { protocol: 'https', hostname: 'raw.githubusercontent.com' },
      { protocol: 'https', hostname: 'assets.coingecko.com' },
      { protocol: 'https', hostname: 'img.icons8.com' },
    ],
  },
  // Suppress ESLint errors during build (hackathon mode)
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Suppress TypeScript errors during build (hackathon mode)
  typescript: {
    ignoreBuildErrors: true,
  },
  // Silence the punycode warning + fix module resolution
  webpack: (config, { isServer }) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      punycode: false,
    };
    // Fix @coinbase/cdp-sdk/auth subpath resolution for webpack
    if (isServer) {
      config.externals = config.externals || [];
      if (Array.isArray(config.externals)) {
        config.externals.push('@coinbase/cdp-sdk/auth');
      }
    }
    return config;
  },
};

export default nextConfig;
