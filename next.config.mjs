import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  skipWaiting: true,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {},
  experimental: {
    // Layar yang sudah dibuka dipakai lagi selama 5 menit, jadi pindah layar tidak memuat ulang.
    // Setiap perubahan data memanggil router.refresh(), yang mengosongkan simpanan ini.
    staleTimes: { dynamic: 300 },
  },
};

export default withPWA(nextConfig);
