/** @type {import('next').NextConfig} */
const nextConfig = {
  // A stray package-lock.json in the home folder confuses workspace detection.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
