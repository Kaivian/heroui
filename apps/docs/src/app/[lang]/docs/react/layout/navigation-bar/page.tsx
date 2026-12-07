import {readFile} from "node:fs/promises";
import {join} from "node:path";

import {CollapsibleCode} from "@/components/collapsible-code";
import {DocsDescription, DocsPage, DocsTitle} from "@/components/fumadocs/layouts/notebook/page";

import {Preview} from "./preview";

export const metadata = {title: "Navigation bar · Tunepane"};

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;
  const code = await readFile(
    join(process.cwd(), "src/demos/tunepane/TunePaneNavigationBar.tsx"),
    "utf8",
  );

  return (
    <DocsPage
      full
      breadcrumb={{enabled: false}}
      className="mx-auto w-[calc(100%-2rem)] max-w-7xl px-0 [grid-area:main/2/main/-1] sm:w-[calc(100%-3rem)] md:px-0 lg:w-[calc(100%-4rem)]"
      footer={{enabled: false}}
    >
      <DocsTitle>Navigation bar</DocsTitle>
      <DocsDescription>
        {lang === "cn"
          ? "Tunepane 专属布局，使用主题中的现有组件组合而成。"
          : "A Tunepane layout composed from the theme’s buttons, search field, avatar, dropdowns, and popovers."}
      </DocsDescription>
      <Preview />
      <h2 className="mt-4 text-xl font-semibold">Example code</h2>
      <CollapsibleCode code={code} title="TunePaneNavigationBar.tsx" />
    </DocsPage>
  );
}
