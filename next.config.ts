import path from "node:path";
import type { NextConfig } from "next";

const UM_ANO = "public, max-age=31536000, immutable";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: path.resolve(".") },
  async headers() {
    return [
      {
        source: "/:caminho*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Os nomes em /m levam o resumo do conteúdo: podem ficar em cache para sempre.
      { source: "/m/:arquivo*", headers: [{ key: "Cache-Control", value: UM_ANO }] },
    ];
  },
};

export default config;
