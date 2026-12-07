import {act, fireEvent, render, screen, waitFor} from "@heroui/testing/helpers";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";

import {CodeBlock} from "@/components/code-block";

const {codeToHtmlMock} = vi.hoisted(() => ({
  codeToHtmlMock: vi.fn(),
}));

vi.mock("shiki", () => ({
  codeToHtml: codeToHtmlMock,
}));

describe("CodeBlock", () => {
  beforeEach(() => {
    codeToHtmlMock.mockReset();
    codeToHtmlMock.mockResolvedValue(
      '<pre class="shiki"><code><span class="line">highlighted</span></code></pre>',
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("renders compound slots and BEM classes", () => {
    const code = "const value = 42;";

    render(
      <CodeBlock data-testid="code-block">
        <CodeBlock.Header data-testid="code-block-header">
          <span>typescript</span>
          <CodeBlock.CopyButton code={code} />
        </CodeBlock.Header>
        <CodeBlock.Code code={code} data-testid="code-block-code" language="typescript" />
      </CodeBlock>,
    );

    const root = screen.getByTestId("code-block");
    const header = screen.getByTestId("code-block-header");
    const codeSlot = screen.getByTestId("code-block-code");
    const copyButton = screen.getByRole("button", {name: "Copy code"});

    expect(root).toHaveAttribute("data-slot", "code-block");
    expect(root).toHaveClass("code-block");
    expect(header).toHaveAttribute("data-slot", "code-block-header");
    expect(header).toHaveClass("code-block__header");
    expect(codeSlot).toHaveAttribute("data-slot", "code-block-code");
    expect(codeSlot).toHaveAttribute("data-language", "typescript");
    expect(codeSlot).toHaveClass("code-block__code");
    expect(copyButton).toHaveAttribute("data-slot", "code-block-copy-button");
    expect(copyButton).toHaveClass("code-block__copy-button");
  });

  it("renders raw code fallback immediately and defaults language to plaintext", () => {
    codeToHtmlMock.mockReturnValue(new Promise(() => {}));

    render(<CodeBlock.Code code="echo hello" data-testid="code-slot" />);

    const codeSlot = screen.getByTestId("code-slot");

    expect(codeSlot).toHaveAttribute("data-language", "plaintext");
    expect(codeSlot).toHaveTextContent("echo hello");
  });

  it("highlights code asynchronously via shiki with dual light/dark themes by default", async () => {
    const code = "const x: number = 1;";

    render(<CodeBlock.Code code={code} data-testid="shiki-code" language="typescript" />);

    await waitFor(() => {
      expect(screen.getByTestId("shiki-code").querySelector(".shiki")).toBeInTheDocument();
    });

    expect(codeToHtmlMock).toHaveBeenCalledWith(code, {
      defaultColor: false,
      lang: "typescript",
      themes: {
        dark: "github-dark",
        light: "github-light",
      },
    });
  });

  it("passes explicit theme prop to shiki", async () => {
    const code = "const y = 2;";

    render(
      <CodeBlock.Code
        code={code}
        data-testid="themed-code"
        language="typescript"
        theme="github-dark"
      />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("themed-code").querySelector(".shiki")).toBeInTheDocument();
    });

    expect(codeToHtmlMock).toHaveBeenCalledWith(code, {
      lang: "typescript",
      theme: "github-dark",
    });
  });

  it("falls back to plain pre/code when shiki rejects", async () => {
    codeToHtmlMock.mockRejectedValue(new Error("Unknown language"));

    const code = "fallback snippet";

    render(<CodeBlock.Code code={code} data-testid="fallback-code" language="unknown" />);

    await waitFor(() => {
      expect(codeToHtmlMock).toHaveBeenCalledTimes(1);
    });

    const codeSlot = screen.getByTestId("fallback-code");

    expect(codeSlot.querySelector(".shiki")).toBeNull();
    expect(codeSlot).toHaveTextContent(code);
  });

  it("copies code to clipboard and toggles data-copied state", () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {writeText},
    });

    const code = "pnpm add @heroui/react";

    render(<CodeBlock.CopyButton aria-label="Copy snippet" code={code} />);

    const button = screen.getByRole("button", {name: "Copy snippet"});

    expect(button).not.toHaveAttribute("data-copied");

    fireEvent.click(button);

    expect(writeText).toHaveBeenCalledWith(code);
    expect(button).toHaveAttribute("data-copied", "true");

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(button).not.toHaveAttribute("data-copied");
  });
});
