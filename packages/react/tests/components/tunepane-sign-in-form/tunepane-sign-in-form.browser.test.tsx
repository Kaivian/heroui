import {render} from "@heroui/testing/browser";
import {page} from "vitest/browser";

import {TunepaneSignForm} from "@/components/tunepane-sign-form";

import "@/styles.css";

describe("TunepaneSignForm (browser)", () => {
  it("calls Google sign-in after the availability check succeeds", async () => {
    const check = Promise.withResolvers<boolean>();
    const signInWithGoogle = vi.fn().mockResolvedValue(undefined);
    const authenticated = vi.fn();

    await render(
      <TunepaneSignForm
        checkGoogleAvailability={() => check.promise}
        lookupAccount={vi.fn()}
        signInWithGoogle={signInWithGoogle}
        submitCredentials={vi.fn()}
        verifyOtp={vi.fn()}
        onAuthenticated={authenticated}
      />,
    );
    const google = page.getByRole("button", {name: "Continue with Google"});

    await expect.element(google).toBeDisabled();
    check.resolve(true);
    await expect.element(google).toBeEnabled();
    await google.click();
    expect(signInWithGoogle).toHaveBeenCalledTimes(1);
    await expect.poll(() => authenticated.mock.calls, {timeout: 5000}).toEqual([["google"]]);
  });

  it("calls onAuthenticated only after the requested second factor succeeds", async () => {
    const authenticated = vi.fn();
    const verify = vi.fn().mockResolvedValue(undefined);

    await render(
      <TunepaneSignForm
        initialStep={{identifier: "artist", mode: "sign-in"}}
        lookupAccount={vi.fn()}
        resendOtp={vi.fn()}
        signInWithGoogle={vi.fn()}
        submitCredentials={vi.fn().mockResolvedValue("verify-2fa")}
        verifyOtp={verify}
        onAuthenticated={authenticated}
      />,
    );
    const password = page.getByLabelText("Password", {exact: true});
    const proceed = page.getByRole("button", {name: "Continue"});
    const input = page.getByRole("textbox", {name: "Authenticator code"});

    await password.fill("example-password");
    await proceed.click();
    await expect
      .element(input)
      .toHaveAccessibleDescription("Enter the 6-digit code from your authenticator app.");
    await expect.element(page.getByRole("button", {name: /Resend/})).not.toBeInTheDocument();
    await input.fill("123");
    await expect.element(page.getByRole("button", {name: "Confirm code"})).toBeDisabled();
    await page.getByRole("button", {name: "Back"}).click();
    await expect.element(password).toHaveValue("");
    await password.fill("example-password");
    await proceed.click();
    await expect.element(input).toHaveValue("");
    expect(authenticated).not.toHaveBeenCalled();
    await input.fill("246810");
    await page.getByRole("button", {name: "Confirm code"}).click();
    expect(verify).toHaveBeenCalledExactlyOnceWith({
      code: "246810",
      identifier: "artist",
      mode: "verify-2fa",
    });
    await expect.poll(() => authenticated.mock.calls, {timeout: 5000}).toEqual([["sign-in"]]);
  });

  it.each([320, 448])("renders recovery slots aligned with the buttons at %i px", async (width) => {
    await render(
      <div style={{width}}>
        <TunepaneSignForm
          initialStep={{identifier: "artist", mode: "verify-2fa", recovery: true}}
          lookupAccount={vi.fn()}
          signInWithGoogle={vi.fn()}
          submitCredentials={vi.fn()}
          verifyOtp={vi.fn()}
          verifyRecoveryCode={vi.fn()}
          onAuthenticated={vi.fn()}
        />
      </div>,
    );
    const recovery = page.getByRole("textbox", {name: "Recovery code"});
    const form = page.getByRole("form", {name: "Use a recovery code"}).element();
    const groups = form.querySelectorAll('[data-slot="input-otp-group"]');

    expect(groups).toHaveLength(2);
    for (const group of groups) {
      expect(group.querySelectorAll('[data-slot="input-otp-slot"]')).toHaveLength(4);
    }
    const slots = form.querySelectorAll('[data-slot="input-otp-slot"]');
    const confirm = page.getByRole("button", {name: "Confirm code"}).element();
    const bounds = confirm.getBoundingClientRect();

    expect(slots[0]!.getBoundingClientRect().left).toBeCloseTo(bounds.left, 0);
    expect(slots[7]!.getBoundingClientRect().right).toBeCloseTo(bounds.right, 0);
    const secondary = page.getByText("Use authenticator app", {exact: true}).element();
    const footer = page.getByText("Use a different account", {exact: true}).element();

    expect(getComputedStyle(secondary).fontSize).toBe(getComputedStyle(confirm).fontSize);
    expect(getComputedStyle(footer).fontSize).toBe(getComputedStyle(confirm).fontSize);
    expect(Number(getComputedStyle(footer).fontWeight)).toBeLessThan(
      Number(getComputedStyle(secondary).fontWeight),
    );
    expect(Number(getComputedStyle(secondary).fontWeight)).toBeLessThan(
      Number(getComputedStyle(confirm).fontWeight),
    );
    await recovery.click();
    const clipboardData = new DataTransfer();

    clipboardData.setData("text/plain", "wave7k9p");
    recovery
      .element()
      .dispatchEvent(new ClipboardEvent("paste", {bubbles: true, cancelable: true, clipboardData}));
    await expect.element(recovery).toHaveValue("WAVE7K9P");
  });

  it("supports switching to a recovery code and retrying without submitting an OTP", async () => {
    const authenticated = vi.fn();
    const verify = vi.fn();
    const recover = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined);

    await render(
      <TunepaneSignForm
        initialStep={{identifier: "artist", mode: "verify-2fa", recovery: true}}
        lookupAccount={vi.fn()}
        signInWithGoogle={vi.fn()}
        submitCredentials={vi.fn()}
        verifyOtp={verify}
        verifyRecoveryCode={recover}
        onAuthenticated={authenticated}
      />,
    );
    const otp = page.getByRole("textbox", {name: "Authenticator code"});
    const useRecovery = page.getByRole("button", {name: "Use a recovery code"});
    const recovery = page.getByRole("textbox", {name: "Recovery code"});
    const confirm = page.getByRole("button", {name: "Confirm code"});

    await expect.element(recovery).toHaveValue("");
    await recovery.fill("wave7k9");
    await expect.element(recovery).toHaveValue("WAVE7K9");
    await expect.element(confirm).toBeDisabled();
    await page.getByRole("button", {name: "Use authenticator app"}).click();
    await expect.element(otp).toHaveValue("");
    await otp.fill("123");
    await useRecovery.click();
    await expect.element(recovery).toHaveValue("");
    await recovery.fill("part");
    await page.getByRole("button", {name: "Back"}).click();
    await expect.element(otp).toHaveValue("");
    await useRecovery.click();
    await expect.element(recovery).toHaveValue("");
    await recovery.fill("usedcode");
    await confirm.click();
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("Check your recovery code and try again.");
    expect(authenticated).not.toHaveBeenCalled();
    await expect.element(recovery).toHaveValue("");
    await recovery.click();
    const clipboardData = new DataTransfer();

    clipboardData.setData("text/plain", " wave-7k9p ");
    recovery
      .element()
      .dispatchEvent(new ClipboardEvent("paste", {bubbles: true, cancelable: true, clipboardData}));
    await expect.element(recovery).toHaveValue("WAVE7K9P");
    await confirm.click();
    await expect.poll(() => authenticated.mock.calls, {timeout: 5000}).toEqual([["sign-in"]]);
    expect(recover).toHaveBeenLastCalledWith({code: "WAVE-7K9P", identifier: "artist"});
    expect(verify).not.toHaveBeenCalled();
  });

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
