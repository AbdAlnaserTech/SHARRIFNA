/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@sharrifna/ui", "@sharrifna/shared"],
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = { type: "memory" };
    } else if (process.env.NEXT_DISABLE_WEBPACK_CACHE === "1" || process.env.VERCEL === "1") {
      config.cache = false;
    }
    return config;
  },
};

module.exports = nextConfig;
