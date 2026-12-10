import {render, screen, setupUser} from "@heroui/testing/helpers";

import {TunepaneProfile} from "@/components/tunepane-profile";

describe("TunepaneProfile", () => {
  it("renders a read-only verified profile with custom slots", () => {
    render(
      <TunepaneProfile
        classNames={{sidebar: "custom-sidebar"}}
        user={{displayName: "Ada", isVerified: true, city: "Hue"}}
        onAvatarChange={vi.fn()}
      >
        <TunepaneProfile.Sidebar>Bio</TunepaneProfile.Sidebar>
      </TunepaneProfile>,
    );
    expect(screen.getByRole("heading", {name: /Ada/})).toBeVisible();
    expect(screen.getByRole("img", {name: "Verified artist"})).toBeVisible();
    expect(screen.getByText("Hue")).toBeVisible();
    expect(screen.getByRole("complementary")).toHaveClass("custom-sidebar");
    expect(screen.queryByLabelText("Upload avatar image")).toBeNull();
  });
  it("calls the owner callback only on commit and supports cancelling an edit", async () => {
    const user = setupUser(),
      save = vi.fn();

    render(
      <TunepaneProfile
        editable
        user={{displayName: "Ada", plan: "pro"}}
        onCustomBadgeChange={save}
      />,
    );
    await user.click(screen.getByRole("button", {name: "Tunepane Pro"}));
    expect(screen.getByRole("textbox")).toHaveFocus();
    await user.keyboard("Draft{Escape}");
    expect(save).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", {name: "Tunepane Pro"}));
    await user.keyboard("  Live {Enter}");
    expect(save).toHaveBeenCalledExactlyOnceWith("Live");
  });
  it("supports upload pending states and limits badge editing to Pro", () => {
    render(
      <TunepaneProfile
        editable
        isUploadingBanner
        user={{displayName: "Ada", plan: "producer"}}
        onBannerChange={vi.fn()}
        onCustomBadgeChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", {name: "Set Header Image"})).toBeDisabled();
    expect(screen.getByText("Producer")).toBeVisible();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
