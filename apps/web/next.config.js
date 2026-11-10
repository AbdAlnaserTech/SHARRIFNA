/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@sharrifna/ui", "@sharrifna/shared"],
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = { type: "memory" };
    }
    return config;
  },
};

module.exports = nextConfig;
