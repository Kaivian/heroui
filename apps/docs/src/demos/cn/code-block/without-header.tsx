import {CodeBlock} from "@heroui/react";

const code = `const track = {
  artist: "Midnight Echo",
  bpm: 124,
  title: "Crystal Resonance",
};`;

export const WithoutHeader = () => {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlock.Code code={code} language="typescript" />
    </CodeBlock>
  );
};
