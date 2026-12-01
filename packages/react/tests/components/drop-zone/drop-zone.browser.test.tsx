import {render} from "@heroui/testing/browser";
import {useState} from "react";
import {page} from "vitest/browser";

import {DropZone} from "@/components/drop-zone";

import "@/styles.css";

function List() {
  const [names, setNames] = useState(["First", "Second"]);

  return (
    <DropZone.FileList>
      {names.map((name) => (
        <DropZone.FileItem key={name}>
          {name}
          <DropZone.FileRemoveTrigger
            aria-label={`Remove ${name}`}
            onPress={() => setNames(names.filter((value) => value !== name))}
          />
        </DropZone.FileItem>
      ))}
    </DropZone.FileList>
  );
}

describe("DropZone (browser)", () => {
  it("moves the remaining file into the removed row's position", async () => {
    await render(<List />);
    const rows = page.getByRole("listitem");
    const top = rows.first().element().getBoundingClientRect().top;

    await page.getByRole("button", {name: "Remove First"}).click();
    await expect.element(page.getByRole("button", {name: "Remove First"})).not.toBeInTheDocument();
    await expect
      .poll(() => Math.abs(rows.first().element().getBoundingClientRect().top - top))
      .toBeLessThan(1);
  });
});
