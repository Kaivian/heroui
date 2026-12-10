import {render} from "@heroui/testing/browser";
import {page, userEvent} from "vitest/browser";

import {TunepaneProfile} from "@/components/tunepane-profile";

import "@/styles.css";

describe("TunepaneProfile (browser)", () => {
  it("shows a focus ring only for the editable badge", async () => {
    await render(
      <>
        <TunepaneProfile user={{displayName: "Guest", plan: "pro", customBadge: "Guest label"}} />
        <TunepaneProfile
          editable
          user={{displayName: "Owner", plan: "pro"}}
          onCustomBadgeChange={vi.fn()}
        />
      </>,
    );
    const guest = page.getByText("Guest label");

    await guest.click();
    const badge = guest.element().closest(".tunepane-profile__badge")!;

    expect(getComputedStyle(badge).outlineStyle).toBe("none");
    await page.getByRole("button", {name: "Tunepane Pro"}).click();
    const editor = page.getByRole("textbox").element().closest(".tunepane-profile__badge")!;

    expect(getComputedStyle(editor).outlineStyle).toBe("solid");
  });

  it("keeps the badge and label anchored when editing a short name", async () => {
    await render(
      <TunepaneProfile
        editable
        user={{displayName: "Ada", plan: "pro", customBadge: "ÁD"}}
        onCustomBadgeChange={vi.fn()}
      />,
    );
    const trigger = page.getByRole("button", {name: "ÁD"});
    const label = page.getByText("ÁD").element().getBoundingClientRect();
    const before = trigger.element().getBoundingClientRect();

    await trigger.click();
    const input = page.getByRole("textbox").element() as HTMLInputElement;
    const after = input.closest(".tunepane-profile__badge")!.getBoundingClientRect();

    expect(after.toJSON()).toEqual(before.toJSON());
    expect(input.getBoundingClientRect().left).toBe(label.left);
    expect(input.scrollLeft).toBe(0);
    await userEvent.keyboard("{End}");
    expect(input.scrollLeft).toBe(0);
  });

  it("keeps editable and read-only plan badges the same height", async () => {
    await render(
      <>
        {(["pro", "dj-pro", "producer"] as const).map((plan) => (
          <TunepaneProfile
            key={plan}
            editable
            user={{displayName: "Ada", plan}}
            onCustomBadgeChange={vi.fn()}
          />
        ))}
      </>,
    );
    const badges = document.querySelectorAll(".tunepane-profile__badge");

    expect(badges).toHaveLength(3);
    for (const badge of badges) {
      expect(badge.getBoundingClientRect().height).toBe(20);
      expect(badge.querySelector("svg")?.getBoundingClientRect().width).toBe(12);
    }
  });

  it("supports preview focus return and requests deletion without removing controlled media", async () => {
    const change = vi.fn();
    const src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

    await render(
      <TunepaneProfile
        editable
        style={{width: 320}}
        user={{displayName: "Ada", avatarUrl: src, bannerUrl: src}}
        onAvatarChange={change}
      />,
    );
    const trigger = page.getByRole("button", {name: "Preview Ada avatar"});

    await trigger.click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
    await page.getByRole("button", {name: "Avatar image actions"}).click();
    await page.getByRole("menuitem", {name: "Delete image"}).click();
    expect(change).toHaveBeenCalledExactlyOnceWith(null);
    await expect.element(trigger).toBeVisible();
  });

  it("calls the owner with a square cropped file", async () => {
    const change = vi.fn();

    await render(<TunepaneProfile editable user={{displayName: "Ada"}} onAvatarChange={change} />);
    const canvas = document.createElement("canvas");

    canvas.width = 120;
    canvas.height = 80;
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((value) => (value ? resolve(value) : reject(new Error("PNG encoding failed")))),
    );
    const file = new File([blob], "portrait.png", {type: "image/png"});

    await userEvent.upload(page.getByLabelText("Upload avatar image"), file);
    const save = page.getByRole("button", {name: "Save"});

    await expect.element(save).toBeEnabled();
    await save.click();
    await vi.waitFor(() => expect(change).toHaveBeenCalledOnce());
    const cropped = change.mock.calls[0]![0] as File;

    expect(cropped).toBeInstanceOf(File);
    const bitmap = await createImageBitmap(cropped);

    expect(bitmap.width).toBe(bitmap.height);
    bitmap.close();
  });

  it("keeps a long name and owner controls inside a narrow banner", async () => {
    await render(
      <TunepaneProfile
        editable
        style={{width: 320}}
        user={{displayName: "LongName".repeat(12), city: "City".repeat(30)}}
        onAvatarChange={vi.fn()}
        onBannerChange={vi.fn()}
      />,
    );
    const heading = page.getByRole("heading").element();
    const banner = heading.closest('[data-slot="banner"]')!;
    const action = page.getByRole("button", {name: "Set Header Image"}).element();
    const portrait = page.getByRole("button", {name: "Set avatar"}).element();

    expect(banner.scrollWidth).toBeLessThanOrEqual(banner.clientWidth);
    expect(heading.getBoundingClientRect().right).toBeLessThanOrEqual(
      banner.getBoundingClientRect().right,
    );
    expect(action.getBoundingClientRect().bottom).toBeLessThan(
      portrait.getBoundingClientRect().top,
    );
  });
});
