import {render, screen, setupUser} from "@heroui/testing/helpers";

import {DropZone} from "@/components/drop-zone";

describe("DropZone", () => {
  it("calls the picker handler when the same file is selected twice", async () => {
    const user = setupUser();
    const names: string[] = [];

    render(
      <DropZone>
        <DropZone.Input aria-label="Attachments" onSelect={(files) => names.push(files[0]!.name)} />
      </DropZone>,
    );
    const input = screen.getByLabelText("Attachments");
    const file = new File(["example"], "notes.txt");

    await user.upload(input, file);
    await user.upload(input, file);
    expect(names).toEqual(["notes.txt", "notes.txt"]);
  });
  it("opens the picker from the area and its label, and opens only once from the trigger", async () => {
    const user = setupUser();
    const onClick = vi.fn();

    const {rerender} = render(
      <DropZone>
        <DropZone.Area data-testid="area">
          <DropZone.Label>Documents</DropZone.Label>
          <DropZone.Trigger />
        </DropZone.Area>
        <DropZone.Input onClick={onClick} />
      </DropZone>,
    );

    await user.click(screen.getByTestId("area"));
    await user.click(screen.getByText("Documents"));
    await user.click(screen.getByRole("button", {name: "Select files"}));
    expect(onClick).toHaveBeenCalledTimes(3);

    rerender(
      <DropZone>
        <DropZone.Area isDisabled data-testid="area" />
        <DropZone.Input onClick={onClick} />
      </DropZone>,
    );
    await user.click(screen.getByTestId("area"));
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("disables the browse button inside a disabled area", () => {
    render(
      <DropZone>
        <DropZone.Area isDisabled>
          <DropZone.Trigger />
        </DropZone.Area>
      </DropZone>,
    );
    expect(screen.getByRole("button", {name: "Select files"})).toBeDisabled();
  });
});
