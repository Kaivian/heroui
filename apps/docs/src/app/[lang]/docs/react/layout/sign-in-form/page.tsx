import {readFile} from "node:fs/promises";
import {join} from "node:path";

import {CollapsibleCode} from "@/components/collapsible-code";
import {DocsDescription, DocsPage, DocsTitle} from "@/components/fumadocs/layouts/notebook/page";

import {Preview} from "./preview";

export const metadata = {title: "Sign In Form · TunePane"};

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;
  const code = await readFile(
    join(process.cwd(), "src/demos/tunepane/TunePaneSignInForm.tsx"),
    "utf8",
  );

  return (
    <DocsPage breadcrumb={{enabled: false}} footer={{enabled: false}}>
      <DocsTitle>Sign In Form</DocsTitle>
      <DocsDescription>
        {lang === "cn"
          ? "通过 Google、电子邮件或个人主页链接登录 TunePane。"
          : "Sign in to TunePane with Google, an email address, or a profile URL."}
      </DocsDescription>
      <Preview />
      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Example code</h2>
        <CollapsibleCode code={code} title="TunePaneSignInForm.tsx" />
      </section>
    </DocsPage>
  );
}
