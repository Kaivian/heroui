import {DocsDescription, DocsPage, DocsTitle} from "@/components/fumadocs/layouts/notebook/page";

import {Preview} from "./preview";

export const metadata = {title: "3D icon · Tunepane"};

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;

  return (
    <DocsPage
      full
      breadcrumb={{enabled: false}}
      className="mx-auto w-[calc(100%-2rem)] max-w-7xl px-0 [grid-area:main/2/main/-1] sm:w-[calc(100%-3rem)] md:px-0 lg:w-[calc(100%-4rem)]"
      footer={{enabled: false}}
    >
      <DocsTitle>3D icon</DocsTitle>
      <DocsDescription>
        {lang === "cn"
          ? "Tunepane 主题专属 3D 图标集合，支持通过 size（xs 至 2xl）、className、color 与 fill 自定义。"
          : "Dimensional 3D icons crafted for the Tunepane theme, customizable via size (xs–2xl), className, color, and fill."}
      </DocsDescription>
      <Preview />
    </DocsPage>
  );
}
