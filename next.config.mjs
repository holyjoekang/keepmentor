/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 옛 주소 호환: 같은 내용이 두 주소로 노출되지 않도록 영구 이동
  async redirects() {
    return [{ source: '/method', destination: '/', permanent: true }];
  },
};
export default nextConfig;
