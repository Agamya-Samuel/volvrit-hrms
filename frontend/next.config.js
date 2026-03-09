/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/',
        destination: '/login',
        permanent: false,
        has: [
          {
            type: 'cookie',
            key: 'next-auth.session-token',
            value: 'undefined',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
