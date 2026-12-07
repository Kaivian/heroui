import {rehypeCodeDefaultOptions} from "fumadocs-core/mdx-plugins";
import {defineConfig, defineDocs} from "fumadocs-mdx/config";

import {docsShikiOptions} from "./src/lib/shiki-themes";

export const docs = defineDocs({
  dir: "content/docs",
  ...(process.env["LOCAL_REACT_DOCS"] === "1" && {
    docs: {
      files: [
        "en/react/components/**/*.mdx",
        "en/react/getting-started*.mdx",
        "en/react/getting-started/**/*.mdx",
      ],
    },
  }),
});

export default defineConfig({
  mdxOptions: {
    providerImportSource: "@/mdx-components",
    rehypeCodeOptions: {
      ...rehypeCodeDefaultOptions,
      ...docsShikiOptions,
      // Preserve meta strings in the output
      // meta: true,
    },
    rehypePlugins: [],
    remarkNpmOptions: {
      persist: {
        id: "package-manager",
      },
    },
    remarkPlugins: [],
  },
});
