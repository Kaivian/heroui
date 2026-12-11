"use client";

import type {TunepaneIconProps} from "@heroui/react";
import type {ComponentType} from "react";

import {
  Button,
  CodeBlock,
  Modal,
  TAlbum3D,
  TAmplify3D,
  TBenefits3D,
  TChord3D,
  TDistribute3D,
  TFans3D,
  TInsights3D,
  TMaster3D,
  TMixset3D,
  TPlaylist3D,
  TReplace3D,
  TRepost3D,
  TTrack3D,
  TUpload3D,
  TWatermark3D,
  TunepaneCredit,
  Typography,
} from "@heroui/react";
import {Check, Copy, Download} from "lucide-react";
import {useCallback, useEffect, useRef, useState} from "react";

export interface TunePane3DIconItem {
  id: string;
  importName: string;
  name: string;
  Icon: ComponentType<TunepaneIconProps>;
}

export const TUNE_PANE_3D_ICONS: TunePane3DIconItem[] = [
  {
    Icon: TInsights3D,
    id: "t-insights-3d",
    importName: "TInsights3D",
    name: "Insights",
  },
  {
    Icon: TunepaneCredit,
    id: "tunepane-credit",
    importName: "TunepaneCredit",
    name: "Tunepane Credit",
  },
  {
    Icon: TFans3D,
    id: "t-fans-3d",
    importName: "TFans3D",
    name: "Fans",
  },
  {
    Icon: TUpload3D,
    id: "t-upload-3d",
    importName: "TUpload3D",
    name: "Upload",
  },
  {
    Icon: TBenefits3D,
    id: "t-benefits-3d",
    importName: "TBenefits3D",
    name: "Benefits",
  },
  {
    Icon: TAmplify3D,
    id: "t-amplify-3d",
    importName: "TAmplify3D",
    name: "Amplify",
  },
  {
    Icon: TReplace3D,
    id: "t-replace-3d",
    importName: "TReplace3D",
    name: "Replace",
  },
  {
    Icon: TDistribute3D,
    id: "t-distribute-3d",
    importName: "TDistribute3D",
    name: "Distribute",
  },
  {
    Icon: TMaster3D,
    id: "t-master-3d",
    importName: "TMaster3D",
    name: "Master",
  },
  {
    Icon: TRepost3D,
    id: "t-repost-3d",
    importName: "TRepost3D",
    name: "Repost",
  },
  {
    Icon: TTrack3D,
    id: "t-track-3d",
    importName: "TTrack3D",
    name: "Track",
  },
  {
    Icon: TAlbum3D,
    id: "t-album-3d",
    importName: "TAlbum3D",
    name: "Album",
  },
  {
    Icon: TPlaylist3D,
    id: "t-playlist-3d",
    importName: "TPlaylist3D",
    name: "Playlist",
  },
  {
    Icon: TMixset3D,
    id: "t-mixset-3d",
    importName: "TMixset3D",
    name: "Mixset",
  },
  {
    Icon: TWatermark3D,
    id: "t-watermark-3d",
    importName: "TWatermark3D",
    name: "Watermark",
  },
  {
    Icon: TChord3D,
    id: "t-chord-3d",
    importName: "TChord3D",
    name: "Chord",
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

export function TunePane3DIcons() {
  const [selected, setSelected] = useState<TunePane3DIconItem | null>(null);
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

  const handleDownloadSvg = useCallback((item: TunePane3DIconItem) => {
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
        `  return <${selected.importName} className="text-foreground" size="lg" {...props} />;`,
        `}`,
      ].join("\n")
    : "";
  const jsxSnippet = selected
    ? `<${selected.importName} className="text-foreground" size="lg" />`
    : "";

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-5">
        {TUNE_PANE_3D_ICONS.map((item) => {
          const {Icon, id, name} = item;

          return (
            <div key={id} className="flex flex-col items-center gap-2">
              <button
                aria-label={`Inspect ${name} icon`}
                className="group flex aspect-square w-28 cursor-pointer items-center justify-center rounded-2xl border border-border/60 bg-surface text-foreground transition-colors hover:border-border hover:bg-default/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                type="button"
                onClick={() => setSelected(item)}
              >
                <Icon className="size-11 transition-transform duration-150 group-hover:scale-105" />
              </button>
              <span className="w-full text-center text-sm leading-snug font-medium text-balance break-words text-foreground">
                {name}
              </span>
            </div>
          );
        })}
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
                    <selected.Icon ref={previewSvgRef} className="size-9" />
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
