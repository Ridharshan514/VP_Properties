// Supabase storage image helper.
// Note: Image transformations (render/image endpoint) require a paid Supabase plan.
// We return the original public URL to ensure images always load reliably.
export const optimizeImage = (url: string | null | undefined, _width?: number, _quality = 75): string | null => {
  if (!url) return null;
  return url;
};
