import {ssrSmoke} from "@heroui/testing/helpers";

import {TunepaneNavigationBar} from "@/components/tunepane-navigation-bar";

describe("TunepaneNavigationBar SSR", () => {
  it("renders the default navigation through hydration", async () => {
    const {html} = await ssrSmoke(<TunepaneNavigationBar />);

    expect(html).toContain('data-slot="tunepane-navigation-bar"');
    expect(html).toContain("Discover");
  });
});
