// Shared by next.config.ts, the image loader and scripts/build-images.mjs, so every
// width Next.js can ask for has a pre-built file.
export const imageSizes = [256, 384];
export const deviceSizes = [480, 640, 828, 1080, 1280, 1600, 1920];
export const allWidths = [...imageSizes, ...deviceSizes];
