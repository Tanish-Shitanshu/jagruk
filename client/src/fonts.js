// Self-hosted Baloo fonts (fontsource), loaded only for the active language.
const FONTS = {
  'baloo-da-2': () => [
    import('@fontsource/baloo-da-2/500.css'),
    import('@fontsource/baloo-da-2/700.css'),
    import('@fontsource/baloo-da-2/800.css'),
  ],
  'baloo-thambi-2': () => [
    import('@fontsource/baloo-thambi-2/500.css'),
    import('@fontsource/baloo-thambi-2/700.css'),
    import('@fontsource/baloo-thambi-2/800.css'),
  ],
  'baloo-tammudu-2': () => [
    import('@fontsource/baloo-tammudu-2/500.css'),
    import('@fontsource/baloo-tammudu-2/700.css'),
    import('@fontsource/baloo-tammudu-2/800.css'),
  ],
  'baloo-2': () => [
    import('@fontsource/baloo-2/500.css'),
    import('@fontsource/baloo-2/700.css'),
    import('@fontsource/baloo-2/800.css'),
  ],
};

export const loadFont = (id) => Promise.all(FONTS[id]?.() || []).catch(() => {});
