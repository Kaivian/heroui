import {render} from "@heroui/testing/browser";
import {page} from "vitest/browser";

import {TunepaneSignForm} from "@/components/tunepane-sign-form";

describe("TunepaneSignForm (browser)", () => {
  it("calls onAuthenticated once after a successful credential animation", async () => {
    const authenticated = vi.fn();
    const submit = vi.fn().mockResolvedValue(undefined);

    await render(
      <TunepaneSignForm
        initialStep={{identifier: "artist", mode: "sign-in"}}
        lookupAccount={vi.fn()}
        signInWithGoogle={vi.fn()}
        submitCredentials={submit}
        verifyOtp={vi.fn()}
        onAuthenticated={authenticated}
      />,
    );
    await page.getByLabelText("Password", {exact: true}).fill("example-password");
    await page.getByRole("button", {name: "Continue"}).click();
    await expect.poll(() => authenticated.mock.calls, {timeout: 5000}).toEqual([["sign-in"]]);
    expect(submit).toHaveBeenCalledExactlyOnceWith({
      identifier: "artist",
      mode: "sign-in",
      password: "example-password",
    });
  });

  it("requires successful code verification before authenticating a new account", async () => {
    const authenticated = vi.fn();
    const verify = vi
      .fn()
      .mockRejectedValueOnce(new Error("Invalid code"))
      .mockResolvedValue(undefined);

    await render(
      <TunepaneSignForm
        initialStep={{identifier: "artist@example.com", mode: "create-account"}}
        lookupAccount={vi.fn()}
        signInWithGoogle={vi.fn()}
        submitCredentials={vi.fn().mockResolvedValue(undefined)}
        verifyOtp={verify}
        onAuthenticated={authenticated}
      />,
    );
    await page.getByLabelText("Password", {exact: true}).fill("example-password");
    await page.getByRole("button", {name: "Continue"}).click();
    const input = page.getByRole("textbox", {name: "Verification code"});
    const confirm = page.getByRole("button", {name: "Confirm code"});

    await expect
      .element(input)
      .toHaveAccessibleDescription(
        "We sent a 6-digit code to artist@example.com. Check your inbox and enter it below.",
      );
    await input.fill("123");
    await expect.element(confirm).toBeDisabled();
    await page.getByRole("button", {name: "Back"}).click();
    await expect.element(page.getByText("artist@example.com", {exact: true})).toBeVisible();
    const password = page.getByLabelText("Password", {exact: true});

    await expect.element(password).toHaveValue("");
    await password.fill("updated-password");
    await page.getByRole("button", {name: "Continue"}).click();
    await expect.element(input).toHaveValue("");
    expect(verify).not.toHaveBeenCalled();
    await input.fill("123456");
    await confirm.click();
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("Check your verification code and try again.");
    expect(authenticated).not.toHaveBeenCalled();
    await expect.element(input).toHaveValue("123456");
    for (const remaining of ["123456", "12345", "1234", "123", "12", "1"]) {
      await expect.element(input).toHaveValue(remaining);
      await expect.element(page.getByText(remaining.slice(-1), {exact: true})).toBeVisible();
    }
    await expect.element(input).toHaveValue("");
    await input.fill("246810");
    await confirm.click();
    await expect
      .poll(() => authenticated.mock.calls, {timeout: 5000})
      .toEqual([["create-account"]]);
    expect(verify).toHaveBeenLastCalledWith({identifier: "artist@example.com", code: "246810"});
  });
});
