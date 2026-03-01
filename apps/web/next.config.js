/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    COSMOS_API_URL: process.env.COSMOS_API_URL || "http://localhost:8011"
  }
};
module.exports = nextConfig;
