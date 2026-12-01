import {ssrSmoke} from "@heroui/testing/helpers";

import {DropZone} from "@/components/drop-zone";

describe("DropZone SSR", () => {
  it("renders the picker and labelled area", async () => {
    const {html} = await ssrSmoke(
      <DropZone>
        <DropZone.Area>
          <DropZone.Label>Documents</DropZone.Label>
          <DropZone.Trigger />
        </DropZone.Area>
        <DropZone.Input />
      </DropZone>,
    );

    expect(html).toContain("Documents");
    expect(html).toContain('type="file"');
  });
});
