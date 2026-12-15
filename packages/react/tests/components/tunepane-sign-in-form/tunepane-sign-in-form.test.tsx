import {act, render, screen, setupUser} from "@heroui/testing/helpers";

import {TunepaneSignForm} from "@/components/tunepane-sign-form";

describe("TunepaneSignForm", () => {
  it("enables Google only after the current availability check succeeds", async () => {
    const user = setupUser();
    const signInWithGoogle = vi.fn().mockResolvedValue(undefined);
    const props = {
      lookupAccount: vi.fn(),
      onAuthenticated: vi.fn(),
      signInWithGoogle,
      submitCredentials: vi.fn(),
      verifyOtp: vi.fn(),
    };
    const {rerender} = render(<TunepaneSignForm {...props} />);
    const google = screen.getByRole("button", {name: "Continue with Google"});

    expect(google).toBeDisabled();
    const stale = Promise.withResolvers<boolean>();
    const current = Promise.withResolvers<boolean>();

    rerender(<TunepaneSignForm {...props} checkGoogleAvailability={() => stale.promise} />);
    rerender(<TunepaneSignForm {...props} checkGoogleAvailability={() => current.promise} />);
    await act(async () => stale.resolve(true));
    expect(google).toBeDisabled();
    await user.click(google);
    expect(signInWithGoogle).not.toHaveBeenCalled();
    await act(async () => current.resolve(true));
    expect(google).toBeEnabled();
    await user.tab();
    expect(google).toHaveFocus();
  });

  it("keeps email available when Google is unavailable or its check rejects", async () => {
    const props = {
      initialIdentifier: "artist",
      lookupAccount: vi.fn(),
      onAuthenticated: vi.fn(),
      signInWithGoogle: vi.fn(),
      submitCredentials: vi.fn(),
      verifyOtp: vi.fn(),
    };
    const {rerender} = render(<TunepaneSignForm {...props} googleDisabled={false} />);
    const google = screen.getByRole("button", {name: "Continue with Google"});

    expect(google).toBeEnabled();
    for (const check of [
      vi.fn().mockResolvedValue(false),
      vi.fn().mockRejectedValue(new Error()),
    ]) {
      await act(async () => {
        rerender(<TunepaneSignForm {...props} checkGoogleAvailability={check} />);
      });
      expect(check).toHaveBeenCalled();
      expect(google).toBeDisabled();
      expect(screen.getByRole("button", {name: "Continue"})).toBeEnabled();
    }
  });

  it("looks up a trimmed identifier and applies the supplied password policy", async () => {
    const user = setupUser();
    const lookup = vi.fn().mockResolvedValue("create-account");

    render(
      <TunepaneSignForm
        lookupAccount={lookup}
        passwordMinLength={8}
        signInWithGoogle={vi.fn()}
        submitCredentials={vi.fn()}
        verifyOtp={vi.fn()}
        onAuthenticated={vi.fn()}
      />,
    );
    expect(screen.queryByText("Email or profile URL")).toBeNull();
    expect(screen.getByLabelText("Email or profile URL")).toHaveAttribute(
      "placeholder",
      "Enter your email address or profile url",
    );
    await user.type(screen.getByLabelText("Email or profile URL"), "  artist  ");
    await user.click(screen.getByRole("button", {name: "Continue"}));
    expect(lookup).toHaveBeenCalledWith("artist");
    await user.type(screen.getByLabelText("Password"), "1234567");
    expect(screen.getByRole("button", {name: "Continue"})).toBeDisabled();
    await user.type(screen.getByLabelText("Password"), "8");
    expect(screen.getByRole("button", {name: "Continue"})).toBeEnabled();
  });
});
