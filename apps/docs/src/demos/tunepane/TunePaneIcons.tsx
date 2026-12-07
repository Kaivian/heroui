"use client";

import type {TunepaneIconProps} from "@heroui/react";
import type {ComponentType} from "react";

import {
  Button,
  CodeBlock,
  Modal,
  TArtistStudio,
  TBenefits,
  TDistribute,
  TLikes,
  TProfile,
  TTracks,
  TWhoToFollow,
  TunepaneDjPro,
  TunepanePro,
  TunepaneProducer,
  Typography,
} from "@heroui/react";
import {Check, Copy, Download} from "lucide-react";
import {useCallback, useEffect, useRef, useState} from "react";

export interface TunePaneIconItem {
  id: string;
  importName: string;
  name: string;
  Icon: ComponentType<TunepaneIconProps>;
}

export interface TunePaneIconSection {
  title: string;
  items: TunePaneIconItem[];
}

export const TUNE_PANE_ICON_SECTIONS: TunePaneIconSection[] = [
  {
    items: [
      {
        Icon: TunepanePro,
        id: "tunepane-pro",
        importName: "TunepanePro",
        name: "Tunepane Pro",
      },
      {
        Icon: TunepaneDjPro,
        id: "tunepane-dj-pro",
        importName: "TunepaneDjPro",
        name: "DJ Pro",
      },
      {
        Icon: TunepaneProducer,
        id: "tunepane-producer",
        importName: "TunepaneProducer",
        name: "Producer",
      },
    ],
    title: "Badge Icon",
  },
  {
    items: [
      {
        Icon: TProfile,
        id: "t-profile",
        importName: "TProfile",
        name: "TProfile",
      },
      {
        Icon: TArtistStudio,
        id: "t-artist-studio",
        importName: "TArtistStudio",
        name: "TArtistStudio",
      },
      {
        Icon: TLikes,
        id: "t-likes",
        importName: "TLikes",
        name: "TLikes",
      },
      {
        Icon: TWhoToFollow,
        id: "t-who-to-follow",
        importName: "TWhoToFollow",
        name: "TWhoToFollow",
      },
      {
        Icon: TBenefits,
        id: "t-benefits",
        importName: "TBenefits",
        name: "TBenefits",
      },
      {
        Icon: TTracks,
        id: "t-tracks",
        importName: "TTracks",
        name: "TTracks",
      },
      {
        Icon: TDistribute,
        id: "t-distribute",
        importName: "TDistribute",
        name: "TDistribute",
      },
    ],
    title: "Navigation Icon",
  },
];

function serializeSvg(svgEl: SVGSVGElement | null): string {
  if (!svgEl) return "";

  const clone = svgEl.cloneNode(true) as SVGSVGElement;

  clone.removeAttribute("class");
  clone.removeAttribute("role");
  clone.setAttribute("width", "16");
  clone.setAttribute("height", "16");

  return new XMLSerializer().serializeToString(clone);
}

export function TunePaneIcons() {
  const [selected, setSelected] = useState<TunePaneIconItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const previewSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const copyText = useCallback(async (key: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  }, []);

  const handleDownloadSvg = useCallback((item: TunePaneIconItem) => {
    const svg = serializeSvg(previewSvgRef.current);

    if (!svg) return;

    const blob = new Blob([svg], {type: "image/svg+xml;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${item.id}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  const importSnippet = selected ? `import {${selected.importName}} from "@heroui/react";` : "";
  const tsxSnippet = selected
    ? [
        `import type {TunepaneIconProps} from "@heroui/react";`,
        `import {${selected.importName}} from "@heroui/react";`,
        ``,
        `export function Example(props: TunepaneIconProps) {`,
        `  return <${selected.importName} className="size-6" {...props} />;`,
        `}`,
      ].join("\n")
    : "";
  const jsxSnippet = selected ? `<${selected.importName} className="size-6" />` : "";

  return (
    <>
      <div className="flex flex-col gap-8">
        {TUNE_PANE_ICON_SECTIONS.map((section) => (
          <section key={section.title} className="flex flex-col gap-4">
            <Typography type="h4">{section.title}</Typography>
            <div className="grid grid-cols-[repeat(auto-fill,112px)] gap-5">
              {section.items.map((item) => {
                const {Icon, id, name} = item;

                return (
                  <div key={id} className="flex flex-col items-center gap-2">
                    <button
                      aria-label={`Inspect ${name} icon`}
                      className="group flex aspect-square w-full cursor-pointer items-center justify-center rounded-2xl border border-border/60 bg-surface text-foreground transition-colors hover:border-border hover:bg-default/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      type="button"
                      onClick={() => setSelected(item)}
                    >
                      <Icon className="size-10 transition-transform duration-150 group-hover:scale-105" />
                    </button>
                    <span className="w-full truncate text-center text-sm font-medium text-foreground">
                      {name}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <Modal.Backdrop
        isOpen={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
            setCopiedKey(null);
          }
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="w-full sm:w-[680px] sm:max-w-[680px]">
            <Modal.CloseTrigger />
            {!!selected && (
              <>
                <Modal.Header className="flex-row items-center gap-4 pe-8">
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-md border border-border bg-default/40 text-foreground">
                    <selected.Icon ref={previewSvgRef} className="size-8" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <Modal.Heading className="truncate text-lg font-semibold text-foreground">
                      {selected.name}
                    </Modal.Heading>
                    <div className="flex items-center gap-1.5">
                      <Typography className="w-fit text-xs" type="code">
                        {selected.importName}
                      </Typography>
                      <Button
                        isIconOnly
                        aria-label={`Copy ${selected.importName} component name`}
                        size="sm"
                        variant="ghost"
                        onPress={() => void copyText("name", selected.importName)}
                      >
                        {copiedKey === "name" ? (
                          <Check className="size-3.5 text-accent" />
                        ) : (
                          <Copy className="size-3.5 text-muted" />
                        )}
                      </Button>
                    </div>
                  </div>
                </Modal.Header>

                <Modal.Body className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pt-2">
                  <div className="flex flex-col gap-1.5">
                    <Typography type="body-sm" weight="medium">
                      React component
                    </Typography>
                    <CodeBlock>
                      <CodeBlock.Header>
                        <span>tsx</span>
                        <CodeBlock.CopyButton code={importSnippet} />
                      </CodeBlock.Header>
                      <CodeBlock.Code code={importSnippet} language="tsx" />
                    </CodeBlock>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Typography type="body-sm" weight="medium">
                      TypeScript (TSX)
                    </Typography>
                    <CodeBlock>
                      <CodeBlock.Header>
                        <span>tsx</span>
                        <CodeBlock.CopyButton code={tsxSnippet} />
                      </CodeBlock.Header>
                      <CodeBlock.Code code={tsxSnippet} language="tsx" />
                    </CodeBlock>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Typography type="body-sm" weight="medium">
                      JSX
                    </Typography>
                    <CodeBlock>
                      <CodeBlock.Header>
                        <span>jsx</span>
                        <CodeBlock.CopyButton code={jsxSnippet} />
                      </CodeBlock.Header>
                      <CodeBlock.Code code={jsxSnippet} language="jsx" />
                    </CodeBlock>
                  </div>
                </Modal.Body>

                <Modal.Footer className="flex items-center justify-end gap-2">
                  <Button variant="ghost" onPress={() => handleDownloadSvg(selected)}>
                    <Download className="size-4" />
                    Download SVG
                  </Button>
                  <Button
                    variant="primary"
                    onPress={() => void copyText("svg", serializeSvg(previewSvgRef.current))}
                  >
                    {copiedKey === "svg" ? (
                      <>
                        <Check className="size-4" />
                        Copied SVG
                      </>
                    ) : (
                      <>
                        <Copy className="size-4" />
                        Copy SVG
                      </>
                    )}
                  </Button>
                </Modal.Footer>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}
