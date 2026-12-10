import {ssrSmoke} from "@heroui/testing/helpers";

import {TunepaneProfile} from "@/components/tunepane-profile";

describe("TunepaneProfile SSR", () => {
  it("renders the identity on the server", async () => {
    const {html} = await ssrSmoke(<TunepaneProfile user={{displayName: "Ada"}} />);

    expect(html).toContain("Ada");
  });
});
