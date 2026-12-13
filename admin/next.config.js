/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.NODE_ENV === 'development' ? 'dev-build' : '.next',
  experimental: {},
};

module.exports = nextConfig;
