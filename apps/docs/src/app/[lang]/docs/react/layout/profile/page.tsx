import {readFile} from "node:fs/promises";
import {join} from "node:path";

import {CollapsibleCode} from "@/components/collapsible-code";
import {DocsDescription, DocsPage, DocsTitle} from "@/components/fumadocs/layouts/notebook/page";

import {Preview} from "./preview";

export const metadata = {title: "Profile · Tunepane"};

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;
  const code = await readFile(
    join(process.cwd(), "src/demos/tunepane/TunePaneProfile.tsx"),
    "utf8",
  );

  return (
    <DocsPage
      full
      breadcrumb={{enabled: false}}
      className="mx-auto w-[calc(100%-2rem)] max-w-7xl px-0 [grid-area:main/2/main/-1] sm:w-[calc(100%-3rem)] md:px-0 lg:w-[calc(100%-4rem)]"
      footer={{enabled: false}}
    >
      <DocsTitle>Profile</DocsTitle>
      <DocsDescription>
        {lang === "cn"
          ? "Tunepane 个人资料页头，组合 Banner、ImageCrop、Avatar、Dropdown、Modal 与徽章内联编辑。"
          : "A Tunepane profile header composed from Banner, ImageCrop, Avatar, Dropdown, Modal, and inline badge editing."}
      </DocsDescription>
      <p>
        <code>TunepaneProfile</code> accepts a controlled <code>user</code> and defaults to
        read-only. Enable <code>editable</code> and supply <code>onAvatarChange</code> or{" "}
        <code>onBannerChange</code>
        to receive a cropped File or null for deletion. Update the user after saving. Use{" "}
        <code>onCustomBadgeChange</code> for Pro badge edits.
      </p>
      <p>
        Use <code>variant="page"</code> for a full profile. Compose Toolbar, Navigation, Actions,
        Body, Feed and Sidebar as children. Customize individual parts with <code>classNames</code>
        or supply your own avatar, verification, subtitle, location, badge and bannerActions.
      </p>
      <Preview />
      <section className="mt-8 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight">Example code</h2>
        </div>
        <CollapsibleCode code={code} title="TunePaneProfile.tsx" />
      </section>
    </DocsPage>
  );
}
