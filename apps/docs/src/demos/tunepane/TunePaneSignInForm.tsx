"use client";

import type {FormEvent} from "react";

import {ArrowRight, Eye, EyeSlash} from "@gravity-ui/icons";
import {
  Alert,
  Button,
  Card,
  Description,
  Form,
  Input,
  InputGroup,
  Label,
  Link,
  LoadingButton,
  Separator,
  TextField,
} from "@heroui/react";
import {motion, useReducedMotion} from "motion/react";
import {useEffect, useId, useRef, useState} from "react";

import {GoogleIcon} from "@/icons/google";

const tunePaneUrl = "https://tunepane.com";
const helpUrl = `${tunePaneUrl}/legal?document=imprint`;
const continueClassName =
  "rounded-lg [--button-bg:var(--accent)] [--button-bg-hover:color-mix(in_oklab,var(--accent)_88%,var(--accent-foreground))] [--button-fg:var(--accent-foreground)]";

type AccountMode = "sign-in" | "create-account";
type CredentialsStep = {identifier: string; mode: AccountMode};
type AuthMethod = "google" | AccountMode;
type Attempt = "idle" | "loading" | "success" | "success-settled" | "failure" | "failure-settled";

function SignInError({children, id}: {children: string; id?: string}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      animate={{height: "auto", opacity: 1}}
      className="overflow-hidden"
      initial={reducedMotion ? false : {height: 0, opacity: 0}}
      transition={{duration: reducedMotion ? 0 : 0.18, ease: "easeOut"}}
    >
      <Alert
        className="items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 shadow-none"
        id={id}
        role="alert"
        status="danger"
      >
        <Alert.Indicator aria-hidden="true" />
        <Alert.Title>{children}</Alert.Title>
      </Alert>
    </motion.div>
  );
}

export interface TunePaneSignInFormProps {
  initialIdentifier?: string;
  initialStep?: CredentialsStep;
  lookupAccount: (identifier: string) => Promise<AccountMode>;
  signInWithGoogle: () => Promise<void>;
  submitCredentials: (credentials: CredentialsStep & {password: string}) => Promise<void>;
  onAuthenticated: (method: AuthMethod) => void;
  forgotPasswordHref?: string;
}

function isIdentifier(value: string) {
  return (
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
    /^@?[a-z0-9][a-z0-9_-]*$/i.test(value) ||
    /^https?:\/\/[^/\s]+\/[^/\s?#]+\/?(?:[?#][^\s]*)?$/i.test(value)
  );
}

export function TunePaneSignInForm({
  forgotPasswordHref = `${tunePaneUrl}/signin?step=forgot-password`,
  initialIdentifier = "",
  initialStep,
  lookupAccount,
  onAuthenticated,
  signInWithGoogle,
  submitCredentials,
}: TunePaneSignInFormProps) {
  const headingId = useId();
  const identifierLabelId = useId();
  const passwordLabelId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(initialStep);
  const [animateStep, setAnimateStep] = useState(false);
  const [identifier, setIdentifier] = useState(initialStep?.identifier ?? initialIdentifier);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [lookupPending, setLookupPending] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [attempt, setAttempt] = useState<Attempt>("idle");
  const notified = useRef(false);
  const showAuthError = attempt === "failure-settled";
  const pending = attempt !== "idle" && !showAuthError;
  const buttonState = attempt === "idle" || attempt === "loading" ? attempt : "done";
  const result = attempt === "failure" || showAuthError ? "failure" : "success";

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus();
      focusHeading.current = false;
    }
  }, [step]);

  useEffect(() => {
    if (attempt !== "success-settled" || notified.current) return;

    function complete() {
      notified.current = true;
      setPassword("");
      setShowPassword(false);
      onAuthenticated(step?.mode ?? "google");
    }

    // Let the finished check and the final label paint before replacing the form.
    const timer = window.setTimeout(complete, reducedMotion ? 0 : 320);

    return () => window.clearTimeout(timer);
  }, [attempt, onAuthenticated, reducedMotion, step]);

  function back() {
    setPassword("");
    setShowPassword(false);
    setAttempt("idle");
    setAnimateStep(true);
    focusHeading.current = true;
    setStep(undefined);
  }

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lookupPending || pending) return;

    const value = identifier.trim();

    if (!isIdentifier(value)) {
      setLookupError("Enter an email or profile URL.");

      return;
    }

    setLookupError("");
    setLookupPending(true);
    try {
      const mode = await lookupAccount(value);

      setAttempt("idle");
      setAnimateStep(true);
      focusHeading.current = true;
      setStep({identifier: value, mode});
    } catch {
      setLookupError("Check your connection.");
    } finally {
      setLookupPending(false);
    }
  }

  async function authenticate(action: () => Promise<void>) {
    if (pending || lookupPending) return;

    notified.current = false;
    setAttempt("loading");
    try {
      await action();
      setAttempt("success");
    } catch {
      setAttempt("failure");
    }
  }

  function finishAuthentication() {
    if (attempt === "failure") {
      setAttempt("failure-settled");

      return;
    }

    if (attempt === "success") setAttempt("success-settled");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step && password.length >= 6) {
      void authenticate(() => submitCredentials({...step, password}));
    }
  }

  return (
    <div className="w-full max-w-[30rem] font-sans" data-design-theme="tunepane">
      <Card className="rounded-xl border border-border p-5" variant="secondary">
        <motion.div
          key={step ? "credentials" : "identifier"}
          animate={{opacity: 1, x: 0}}
          className="space-y-4"
          initial={animateStep && !reducedMotion ? {opacity: 0, x: step ? 16 : -16} : false}
          transition={{duration: 0.24, ease: "easeOut"}}
        >
          <Card.Title
            ref={heading}
            className="text-xl font-semibold tracking-tight sm:text-2xl"
            id={headingId}
            tabIndex={-1}
          >
            {step
              ? step.mode === "sign-in"
                ? "Welcome back!"
                : "Create an account"
              : "Create an account or sign in"}
          </Card.Title>

          {step ? (
            <Form aria-labelledby={headingId} className="flex flex-col gap-4" onSubmit={submit}>
              <div className="flex items-center gap-3 rounded-lg bg-field px-3 py-2">
                <div className="min-w-0 flex-1">
                  <Card.Description>Email or profile</Card.Description>
                  <p className="text-sm font-medium wrap-anywhere">{step.identifier}</p>
                </div>
                <Button isDisabled={pending} size="sm" type="button" variant="ghost" onPress={back}>
                  Change
                </Button>
              </div>
              <TextField
                fullWidth
                isRequired
                aria-labelledby={passwordLabelId}
                isReadOnly={pending}
                minLength={6}
                name="password"
                value={password}
                onChange={setPassword}
              >
                <Label id={passwordLabelId}>Password</Label>
                <InputGroup fullWidth className="rounded-lg">
                  <InputGroup.Input
                    autoComplete={step.mode === "sign-in" ? "current-password" : "new-password"}
                    type={showPassword ? "text" : "password"}
                  />
                  <InputGroup.Suffix>
                    <Button
                      isIconOnly
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      size="sm"
                      type="button"
                      variant="ghost"
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeSlash aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </Button>
                  </InputGroup.Suffix>
                </InputGroup>
                <Description>At least 6 characters</Description>
              </TextField>
              <LoadingButton
                fullWidth
                className={continueClassName}
                icon={<ArrowRight aria-hidden="true" />}
                isDisabled={attempt === "idle" && password.length < 6}
                labels={{done: result === "failure" ? "Try again" : "Done", idle: "Continue"}}
                result={result}
                size="lg"
                state={buttonState}
                type="submit"
                onDoneAnimationComplete={finishAuthentication}
              />
              {!!showAuthError && (
                <SignInError>
                  {step.mode === "sign-in"
                    ? "Recheck your password."
                    : "Check your account details."}
                </SignInError>
              )}
              {step.mode === "sign-in" && (
                <Link className="text-sm dark:text-accent" href={forgotPasswordHref}>
                  Forgot your password?
                </Link>
              )}
            </Form>
          ) : (
            <>
              <LoadingButton
                fullWidth
                className="rounded-lg border-muted/25"
                icon={<GoogleIcon aria-hidden="true" />}
                isDisabled={lookupPending}
                result={result}
                size="lg"
                state={buttonState}
                type="button"
                variant="outline"
                labels={{
                  done: result === "failure" ? "Try Google again" : "Signed in",
                  idle: "Continue with Google",
                }}
                onDoneAnimationComplete={finishAuthentication}
                onPress={() => void authenticate(signInWithGoogle)}
              />
              {!!showAuthError && <SignInError>Retry Google or use email.</SignInError>}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <Separator isDecorative />
                <Card.Description>or</Card.Description>
                <Separator isDecorative />
              </div>
              <Form aria-labelledby={headingId} className="flex flex-col gap-4" onSubmit={next}>
                <TextField
                  fullWidth
                  aria-labelledby={identifierLabelId}
                  isReadOnly={pending || lookupPending}
                  name="identifier"
                  value={identifier}
                  onChange={(value) => {
                    setIdentifier(value);
                    setLookupError("");
                  }}
                >
                  <Label id={identifierLabelId}>Your email address or profile URL</Label>
                  <Input
                    aria-describedby={lookupError ? `${headingId}-error` : undefined}
                    aria-invalid={!!lookupError || undefined}
                    autoCapitalize="none"
                    autoComplete="username"
                    className="rounded-lg"
                    placeholder="you@example.com or your-slug"
                    spellCheck={false}
                  />
                </TextField>
                {!!lookupError && (
                  <SignInError id={`${headingId}-error`}>{lookupError}</SignInError>
                )}
                <Button
                  fullWidth
                  className={continueClassName}
                  isDisabled={!identifier.trim() || pending}
                  isPending={lookupPending}
                  size="lg"
                  type="submit"
                >
                  Continue
                </Button>
              </Form>
              <Card.Description className="text-sm text-foreground/75">
                By clicking on any of the “Continue” buttons above, you agree to TunePane’s{" "}
                <Link
                  className="font-semibold dark:text-accent"
                  href={`${tunePaneUrl}/legal?document=terms`}
                >
                  Terms of Use
                </Link>{" "}
                and acknowledge our{" "}
                <Link
                  className="font-semibold dark:text-accent"
                  href={`${tunePaneUrl}/legal?document=privacy`}
                >
                  Privacy Policy
                </Link>
                .
              </Card.Description>
              <Link className="text-sm dark:text-accent" href={helpUrl}>
                Need help?
              </Link>
            </>
          )}
        </motion.div>
      </Card>
    </div>
  );
}
