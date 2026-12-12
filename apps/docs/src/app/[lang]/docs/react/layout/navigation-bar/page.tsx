import {CollapsibleCode} from "@/components/collapsible-code";
import {DocsDescription, DocsPage, DocsTitle} from "@/components/fumadocs/layouts/notebook/page";

import {Preview} from "./preview";

export const metadata = {title: "Navigation bar · Tunepane"};

const example = `"use client";

import {TunepaneNavigationBar} from "@heroui/react";

export function AppNavigation({session, inbox, router}) {
  return (
    <TunepaneNavigationBar
      user={session.user}
      onInboxOpen={inbox.load}
      messages={{
        items: inbox.messages,
        isLoading: inbox.isLoading,
        onSelect: (message) => router.openConversation(message.id),
      }}
      notifications={{items: inbox.notifications}}
      onTabChange={router.openTab}
      onSearch={router.search}
      onSignIn={session.signIn}
    />
  );
}`;

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;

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
          ? "自适应导航栏内置桌面下拉菜单、移动端底部抽屉以及收件箱动画。"
          : "One responsive Tunepane navigation bar with desktop popovers, mobile bottom sheets and animated inbox panels."}
      </DocsDescription>
      <Preview />
      <p>
        {lang === "cn"
          ? "移动端当前标签使用背景高亮。请通过 user.avatarUrl 传入原始头像地址。"
          : "Desktop navigation content is centered at a maximum width of 80rem, with the logo and trailing action at its edges. The mobile bar highlights the current tab with a filled background. Pass the original profile photo as user.avatarUrl. The navbar requests a higher-resolution Google photo when the URL specifies a small thumbnail."}
      </p>
      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">{lang === "cn" ? "用法" : "Usage"}</h2>
        <p>
          {lang === "cn" ? (
            <>
              在应用的 <code>html</code> 元素上设置 <code>data-design-theme="tunepane"</code>
              ，让导航栏与弹层使用同一主题。
            </>
          ) : (
            <>
              Set <code>data-design-theme="tunepane"</code> on your app’s <code>html</code> element
              to apply the Tunepane theme to the bar and its portaled menus.
            </>
          )}
        </p>
        <CollapsibleCode code={example} title="AppNavigation.tsx" />
        <p>
          {lang === "cn"
            ? "为全部导航项设置 href，并使 activeTab 与路由同步，即可显示导航链接。可用 React Aria RouterProvider 接入客户端路由，或用 guestUpload 向访客显示上传操作。"
            : "Give every tab an href and set activeTab from the current route to render navigation links. Use an empty activeTab for other routes and React Aria’s RouterProvider for client-side navigation. Enable guestUpload when guests can visit your upload page."}
        </p>
        <p>
          {lang === "cn"
            ? "通过 searchField 自定义桌面和移动搜索框。通过 renderInbox(panel, close) 自定义消息和通知内容。导航后调用 close()，弹层的焦点和关闭行为由组件管理。"
            : "Pass your autocomplete as searchField to use it on desktop and in the mobile Search section. Use renderInbox(panel, close) for custom message and notification content. Call close() after navigation. The bar manages the popover or drawer and its focus."}
        </p>
        <p>
          {lang === "cn"
            ? "使用 tabs、accountItems、utilsItems 和 moreGroups 自定义导航。activeTab 和 onTabChange 可与路由同步。默认在小于 48rem 的视口显示移动布局，可通过 mobileQuery 修改断点。"
            : "Use tabs, accountItems, utilsItems and moreGroups to configure navigation. Sync activeTab and onTabChange with your router. Viewports below 48rem use the mobile layout. Set mobileQuery to change the breakpoint."}
        </p>
        <p>
          {lang === "cn"
            ? "通过 messages 和 notifications 传入 items、isLoading 和 onSelect。可通过 onInboxOpen 按需加载数据。使用 className 设置根元素样式，通过 classNames 定制桌面导航栏、移动端头部、底部标签栏、内容区和收件箱。"
            : "Pass items, isLoading and onSelect through messages and notifications. Fetch data on demand with onInboxOpen. Use className for the root and classNames for the desktop bar, mobile header, bottom bar, content and inbox."}
        </p>
      </section>
    </DocsPage>
  );
}
