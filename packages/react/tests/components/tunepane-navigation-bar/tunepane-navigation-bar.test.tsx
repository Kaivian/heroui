import {render, screen, setupUser} from "@heroui/testing/helpers";
import {createRef} from "react";

import {TunepaneNavigationBar} from "@/components/tunepane-navigation-bar";

describe("TunepaneNavigationBar", () => {
  it("supports custom tabs and a controlled selection", async () => {
    const user = setupUser();
    const ref = createRef<HTMLDivElement>();
    const onTabChange = vi.fn();
    const tabs = [
      {id: "artists", label: "Artists"},
      {id: "mixes", label: "Mixes"},
    ];

    render(
      <TunepaneNavigationBar
        ref={ref}
        activeTab="artists"
        className="studio"
        layout="mobile"
        tabs={tabs}
        onTabChange={onTabChange}
      >
        {(tab) => <p>Viewing {tab}</p>}
      </TunepaneNavigationBar>,
    );

    await user.click(screen.getByRole("button", {name: "Mixes"}));
    expect(onTabChange).toHaveBeenCalledExactlyOnceWith("mixes");
    expect(screen.getByText("Viewing artists")).toBeVisible();
    expect(screen.getByRole("button", {name: "Artists"})).toHaveAttribute("aria-current", "page");
    expect(ref.current).toHaveClass("studio");
    expect(ref.current).toHaveAttribute("data-slot", "tunepane-navigation-bar");
  });

  it.each(["desktop", "mobile"] as const)(
    "supports routed tabs and custom inbox content on %s",
    async (layout) => {
      const user = setupUser();
      const onInboxOpen = vi.fn();

      render(
        <TunepaneNavigationBar
          activeTab="search"
          layout={layout}
          renderInbox={(panel, close) => <button onClick={close}>Close {panel}</button>}
          searchField={<input aria-label="Catalog search" />}
          tabs={[{href: "/search", id: "search", isSearch: true, label: "Search"}]}
          unreadMessages={2}
          user={{name: "Kai", slug: "kai"}}
          onInboxOpen={onInboxOpen}
        />,
      );
      expect(screen.getByRole("link", {name: "Search"})).toHaveAttribute("aria-current", "page");
      expect(screen.getByRole("textbox", {name: "Catalog search"})).toBeVisible();
      await user.click(screen.getByRole("button", {name: "Messages, 2 unread"}));
      expect(onInboxOpen).toHaveBeenCalledWith("messages");
      await user.click(await screen.findByRole("button", {name: "Close messages"}));
      expect(screen.queryByRole("button", {name: "Close messages"})).not.toBeInTheDocument();
    },
  );

  it("calls the search handler with a trimmed query", async () => {
    const user = setupUser();
    const onSearch = vi.fn();

    render(
      <TunepaneNavigationBar
        layout="desktop"
        searchPlaceholder="Find a track"
        onSearch={onSearch}
      />,
    );
    await user.type(screen.getByPlaceholderText("Find a track"), "  remix  {Enter}");
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("remix");
  });
});
