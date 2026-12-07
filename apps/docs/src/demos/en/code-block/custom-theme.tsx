import {CodeBlock} from "@heroui/react";

const code = `export async function fetchPlaylist(id: string) {
  const response = await fetch(\`/api/playlists/\${id}\`);

  return response.json();
}`;

export const CustomTheme = () => {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlock.Header>
        <span>typescript</span>
        <CodeBlock.CopyButton code={code} />
      </CodeBlock.Header>
      <CodeBlock.Code code={code} language="typescript" theme="github-dark" />
    </CodeBlock>
  );
};
