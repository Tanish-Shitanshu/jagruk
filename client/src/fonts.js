// Self-hosted Baloo fonts (fontsource), loaded only for the active language.
const FONTS = {
  'baloo-2': () => [
    import('@fontsource/baloo-2/500.css'),
    import('@fontsource/baloo-2/700.css'),
    import('@fontsource/baloo-2/800.css'),
  ],
};

export const loadFont = (id) => Promise.all(FONTS[id]?.() || []).catch(() => {});
