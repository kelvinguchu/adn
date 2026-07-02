export const isBuildSkippingDb =
  process.env.NEXT_BUILD_SKIP_DB === '1' ||
  process.env.DATABASE_URI?.includes('localhost:27017')
