import {ssrSmoke} from "@heroui/testing/helpers";

import {TunepaneSignForm} from "@/components/tunepane-sign-form";

describe("TunepaneSignForm SSR", () => {
  it("hydrates the identifier form", async () => {
    const {html} = await ssrSmoke(
      <TunepaneSignForm
        lookupAccount={vi.fn()}
        signInWithGoogle={vi.fn()}
        submitCredentials={vi.fn()}
        verifyOtp={vi.fn()}
        onAuthenticated={vi.fn()}
      />,
    );

    expect(html).toContain("Continue to Tunepane");
  });
});
