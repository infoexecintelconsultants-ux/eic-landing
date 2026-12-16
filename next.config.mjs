/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // the homepage was reviewed at /v2 before it took over /
  redirects: async () => [{ source: '/v2', destination: '/', permanent: true }],
};

export default nextConfig;
