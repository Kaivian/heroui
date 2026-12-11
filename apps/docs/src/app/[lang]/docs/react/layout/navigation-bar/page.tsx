import {readFile} from "node:fs/promises";
import {join} from "node:path";

import {CollapsibleCode} from "@/components/collapsible-code";
import {DocsDescription, DocsPage, DocsTitle} from "@/components/fumadocs/layouts/notebook/page";

import {MobilePreview} from "./mobile-preview";
import {Preview} from "./preview";

export const metadata = {title: "Navigation bar · Tunepane"};

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;
  const [code, inboxCode, mobileCode] = await Promise.all([
    readFile(join(process.cwd(), "src/demos/tunepane/TunePaneNavigationBar.tsx"), "utf8"),
    readFile(join(process.cwd(), "src/demos/tunepane/TunePaneInboxPanels.tsx"), "utf8"),
    readFile(join(process.cwd(), "src/demos/tunepane/TunePaneMobileNavigation.tsx"), "utf8"),
  ]);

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
      <section className="mt-10 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">Mobile</h2>
          <p className="text-sm text-muted">
            {lang === "cn"
              ? "移动端底部标签栏，含紧凑顶部栏、底部抽屉与迷你播放器，在模拟手机中预览。"
              : "Bottom tab bar with compact top bar, bottom sheets and a mini player, previewed in a simulated phone."}
          </p>
        </div>
        <MobilePreview />
      </section>
      <section className="mt-8 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight">Example code</h2>
        </div>
        <CollapsibleCode code={code} title="TunePaneNavigationBar.tsx" />
        <CollapsibleCode code={mobileCode} title="TunePaneMobileNavigation.tsx" />
        <CollapsibleCode code={inboxCode} title="TunePaneInboxPanels.tsx" />
      </section>
    </DocsPage>
  );
}
