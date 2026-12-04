// The webpack build (used for the Cloudflare/OpenNext deploy) needs Tailwind
// as a PostCSS plugin; the turbopack rule in next.config.ts only covers dev.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
