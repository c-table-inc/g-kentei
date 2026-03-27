import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

const repository = process.env.GITHUB_REPOSITORY ?? "";
const [owner = "spyder", repo = "g-kentei"] = repository.split("/");
const isCi = process.env.CI === "true";
const base = isCi ? `/${repo}/` : "/";

export default defineConfig({
  site: `https://${owner}.github.io`,
  base,
  integrations: [react(), sitemap()],
});
