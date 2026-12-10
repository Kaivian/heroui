import {render, screen, setupUser} from "@heroui/testing/helpers";

import {TunepaneSignForm} from "@/components/tunepane-sign-form";

describe("TunepaneSignForm", () => {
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
