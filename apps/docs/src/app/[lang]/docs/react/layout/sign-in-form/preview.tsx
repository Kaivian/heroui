"use client";

import type {TunepaneSignFormProps} from "@heroui/react";
import type {ReactNode} from "react";

import {Button, Modal, TunepaneSignForm} from "@heroui/react";
import {useRef, useState} from "react";

import {ComponentPreviewContainer} from "@/components/component-preview-container";
import {useMockData} from "@/hooks/use-mock-data";

const demoEmail = "artist@example.com";
const demoSlug = "subtle-wave";
const demoPassword = "tunepane-demo";
const demoCode = "246810";
const demoRecoveryCode = "WAVE-7K9P";
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 450));

async function googleAvailable() {
  await wait();

  return true;
}

async function googleUnavailable() {
  await wait();

  return false;
}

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
  {
    id: "confirm-otp",
    step: {identifier: "new-artist@example.com", mode: "verify-otp"},
    title: "Confirm OTP",
  },
  {
    id: "two-step-verification",
    step: {identifier: demoSlug, mode: "verify-2fa"},
    title: "Two-step verification",
  },
  {
    id: "recovery-code",
    step: {identifier: demoSlug, mode: "verify-2fa", recovery: true},
    title: "Recovery code",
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
  disableGoogle = false,
  enabled,
  failFirstResend = false,
  failGoogle = false,
  initialStep,
  variant,
}: {
  enabled: boolean;
  disableGoogle?: boolean;
  failGoogle?: boolean;
  failFirstResend?: boolean;
  variant?: TunepaneSignFormProps["variant"];
  initialStep?: TunepaneSignFormProps["initialStep"];
}) {
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const resendAttempts = useRef(0);
  const [run, setRun] = useState(0);
  const [authenticated, setAuthenticated] =
    useState<Parameters<TunepaneSignFormProps["onAuthenticated"]>[0]>();

  const lookupAccount: TunepaneSignFormProps["lookupAccount"] = async (identifier) => {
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
  }: Parameters<TunepaneSignFormProps["submitCredentials"]>[0]) {
    await wait();
    if (!enabled || (mode === "sign-in" && password !== demoPassword)) {
      throw new Error("Invalid credentials");
    }
    if (mode === "sign-in") return "verify-2fa" as const;
    setResendAvailableAt(Date.now() + 60_000);
  }

  function reset() {
    resendAttempts.current = 0;
    setResendAvailableAt(0);
    setAuthenticated(undefined);
    setRun((current) => current + 1);
  }

  return (
    <div className="grid w-full max-w-[30rem] gap-3">
      <TunepaneSignForm
        key={run}
        checkGoogleAvailability={enabled && !disableGoogle ? googleAvailable : googleUnavailable}
        initialIdentifier={enabled ? demoEmail : undefined}
        initialStep={initialStep}
        lookupAccount={lookupAccount}
        resendAvailableAt={resendAvailableAt}
        signInWithGoogle={signInWithGoogle}
        submitCredentials={submitCredentials}
        variant={variant}
        resendOtp={async () => {
          await wait();
          if (!enabled) throw new Error("Mock Data is off");
          resendAttempts.current += 1;
          if (failFirstResend && resendAttempts.current === 1)
            throw new Error("The email could not be sent. Please try again.");
          setResendAvailableAt(Date.now() + 60_000);
        }}
        verifyOtp={async ({code}) => {
          await wait();
          if (!enabled || code !== demoCode) throw new Error("Invalid verification code");
        }}
        verifyRecoveryCode={async ({code}) => {
          await wait();
          if (!enabled || code !== demoRecoveryCode) throw new Error("Invalid recovery code");
        }}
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
                different password to see the failure animation. Use the same demo code for two-step
                verification and email confirmation <code>{demoCode}</code>. Google sign-in is
                simulated.
              </>
            ) : (
              "Mock Data is off. Enable it to try the sample accounts and simulated Google sign-in."
            )}
          </p>
        }
      >
        <FormPreview key={String(enabled)} enabled={enabled} />
      </PreviewSection>
      <PreviewSection id="modal-sign-in" title="Modal sign-in">
        <Modal>
          <Button variant="secondary">Open sign-in modal</Button>
          <Modal.Backdrop>
            <Modal.Container>
              <Modal.Dialog aria-label="Sign in to Tunepane">
                <Modal.Body>
                  <FormPreview enabled={enabled} variant="transparent" />
                </Modal.Body>
                <Modal.CloseTrigger aria-label="Close sign-in modal" />
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      </PreviewSection>
      {enabled
        ? examples.map(({id, step, title}) => (
            <PreviewSection
              key={id}
              id={id}
              title={title}
              description={
                (step.mode === "verify-otp" || step.mode === "verify-2fa") && (
                  <p>
                    Demo code <code>{"recovery" in step ? demoRecoveryCode : demoCode}</code>
                  </p>
                )
              }
            >
              <FormPreview enabled initialStep={step} />
            </PreviewSection>
          ))
        : null}
      {!!enabled && (
        <PreviewSection
          id="resend-code-failure"
          title="Resend code failure"
          description={
            <p>
              Select Resend to simulate a delivery failure. Select Try again to send a new code and
              start the countdown.
            </p>
          }
        >
          <FormPreview
            enabled
            failFirstResend
            initialStep={{identifier: demoEmail, mode: "verify-otp"}}
          />
        </PreviewSection>
      )}
      {!!enabled && (
        <PreviewSection
          id="google-sign-in-unavailable"
          title="Google sign-in unavailable"
          description={
            <p className="text-sm leading-5 text-(--docs-fg-muted)">
              The availability check fails, so Google stays disabled. You can still use email.
            </p>
          }
        >
          <FormPreview disableGoogle enabled />
        </PreviewSection>
      )}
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
