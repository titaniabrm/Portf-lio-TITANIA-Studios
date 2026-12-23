import type { MetadataRoute } from "next";
import { URL_DO_SITE } from "@/conteudo/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${URL_DO_SITE}/sitemap.xml` };
}
