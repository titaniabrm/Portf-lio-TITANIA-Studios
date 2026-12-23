import proximo from "eslint-config-next/core-web-vitals";
import tipos from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "originais/**", "public/**", "next-env.d.ts"] },
  ...proximo,
  ...tipos,
  {
    rules: {
      // As imagens já saem prontas de ferramentas/otimizar-midias.mjs (AVIF/WebP em três larguras).
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;
