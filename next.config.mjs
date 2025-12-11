/** @type {import('next').NextConfig} */
const nextConfig = {
  // Suppress the __nextjs_original-stack-frames 404 errors in development
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
}

export default nextConfig

