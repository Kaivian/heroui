import {CodeBlock} from "@heroui/react";

const code = `export function greet(name: string) {
  return \`Hello, \${name}!\`;
}`;

export const Default = () => {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlock.Header>
        <span>typescript</span>
        <CodeBlock.CopyButton code={code} />
      </CodeBlock.Header>
      <CodeBlock.Code code={code} language="typescript" />
    </CodeBlock>
  );
};
