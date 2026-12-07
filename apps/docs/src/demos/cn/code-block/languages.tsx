import {CodeBlock} from "@heroui/react";

const tsxCode = `import {Button} from "@heroui/react";

export function PlayAction() {
  return <Button variant="primary">Play Mix</Button>;
}`;

const bashCode = `pnpm add @heroui/react shiki`;

const jsonCode = `{
  "name": "tunepane",
  "theme": "dark",
  "accent": "#94d9de"
}`;

export const Languages = () => {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <CodeBlock>
        <CodeBlock.Header>
          <span>tsx</span>
          <CodeBlock.CopyButton code={tsxCode} />
        </CodeBlock.Header>
        <CodeBlock.Code code={tsxCode} language="tsx" />
      </CodeBlock>
      <CodeBlock>
        <CodeBlock.Header>
          <span>bash</span>
          <CodeBlock.CopyButton code={bashCode} />
        </CodeBlock.Header>
        <CodeBlock.Code code={bashCode} language="bash" />
      </CodeBlock>
      <CodeBlock>
        <CodeBlock.Header>
          <span>json</span>
          <CodeBlock.CopyButton code={jsonCode} />
        </CodeBlock.Header>
        <CodeBlock.Code code={jsonCode} language="json" />
      </CodeBlock>
    </div>
  );
};
