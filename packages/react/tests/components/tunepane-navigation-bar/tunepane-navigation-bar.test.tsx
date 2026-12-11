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
