"use client";

import type {TunePaneSignInFormProps} from "@/demos/tunepane/TunePaneSignInForm";
import type {ReactNode} from "react";

import {Button} from "@heroui/react";
import {useState} from "react";

import {ComponentPreviewContainer} from "@/components/component-preview-container";
import {TunePaneSignInForm} from "@/demos/tunepane/TunePaneSignInForm";
import {useMockData} from "@/hooks/use-mock-data";

const demoEmail = "artist@example.com";
const demoSlug = "subtle-wave";
const demoPassword = "tunepane-demo";
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 450));

const examples = [
  {
    id: "welcome-back",
    step: {identifier: demoSlug, mode: "sign-in"},
    title: "Welcome back",
  },
  {
    id: "create-an-account",
    step: {identifier: "new-artist@example.com", mode: "create-account"},
    title: "Create an account",
  },
] as const;

function PreviewSection({
  children,
  description,
  id,
  title,
}: {
  children: ReactNode;
  description?: ReactNode;
  id: string;
  title: string;
}) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2 className="scroll-mt-24 text-xl font-semibold tracking-tight" id={id}>
        {title}
      </h2>
      {description}
      <ComponentPreviewContainer hideCode className="my-0" name={`tunepane-sign-in-${id}`}>
        {children}
      </ComponentPreviewContainer>
    </section>
  );
}

function FormPreview({
  enabled,
  failGoogle = false,
  initialStep,
}: {
  enabled: boolean;
  failGoogle?: boolean;
  initialStep?: TunePaneSignInFormProps["initialStep"];
}) {
  const [run, setRun] = useState(0);
  const [authenticated, setAuthenticated] =
    useState<Parameters<TunePaneSignInFormProps["onAuthenticated"]>[0]>();

  const lookupAccount: TunePaneSignInFormProps["lookupAccount"] = async (identifier) => {
    await wait();
    if (!enabled) throw new Error("Mock Data is off");

    const handle = identifier.toLowerCase().replace(/^@/, "").split(/[?#]/)[0]!;
    const slug = handle.replace(/\/$/, "").split("/").at(-1);

    return handle === demoEmail || slug === demoSlug ? "sign-in" : "create-account";
  };

  async function signInWithGoogle() {
    await wait();
    if (!enabled || failGoogle) throw new Error("Google sign-in unavailable");
  }

  async function submitCredentials({
    mode,
    password,
  }: Parameters<TunePaneSignInFormProps["submitCredentials"]>[0]) {
    await wait();
    if (!enabled || (mode === "sign-in" && password !== demoPassword)) {
      throw new Error("Invalid credentials");
    }
  }

  function reset() {
    setAuthenticated(undefined);
    setRun((current) => current + 1);
  }

  return (
    <div className="grid w-full max-w-[30rem] gap-3">
      <TunePaneSignInForm
        key={run}
        initialIdentifier={enabled ? demoEmail : undefined}
        initialStep={initialStep}
        lookupAccount={lookupAccount}
        signInWithGoogle={signInWithGoogle}
        submitCredentials={submitCredentials}
        onAuthenticated={setAuthenticated}
      />
      {authenticated ? (
        <div className="justify-self-center">
          <Button size="sm" variant="ghost" onPress={reset}>
            Reset demo
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function Preview() {
  const {enabled} = useMockData();

  return (
    <div className="space-y-10">
      <PreviewSection
        id="playground"
        title="Playground"
        description={
          <p className="text-sm leading-5 text-(--docs-fg-muted)">
            {enabled ? (
              <>
                Use <code>{demoEmail}</code> or <code>{demoSlug}</code> with password{" "}
                <code>{demoPassword}</code>. Try another identifier to create an account, or a
                different password to see the failure animation. Google sign-in is simulated.
              </>
            ) : (
              "Mock Data is off. Enable it to try the sample accounts and simulated Google sign-in."
            )}
          </p>
        }
      >
        <FormPreview key={String(enabled)} enabled={enabled} />
      </PreviewSection>
      {enabled
        ? examples.map(({id, step, title}) => (
            <PreviewSection key={id} id={id} title={title}>
              <FormPreview enabled initialStep={step} />
            </PreviewSection>
          ))
        : null}
      {enabled ? (
        <PreviewSection
          id="google-sign-in-failure"
          title="Google sign-in failure"
          description={
            <p className="text-sm leading-5 text-(--docs-fg-muted)">
              Choose Continue with Google to see the failure animation and retry state.
            </p>
          }
        >
          <FormPreview enabled failGoogle />
        </PreviewSection>
      ) : null}
    </div>
  );
}
