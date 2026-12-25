/** Black or white, whichever is easier to read on the given hex background. */
export const getReadableTextColor = (background: string): '#000000' | '#FFFFFF' => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(background.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // The point where contrast against black equals contrast against white
  return luminance > 0.179 ? '#000000' : '#FFFFFF';
};
