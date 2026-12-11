"use client";

import type {FormEvent} from "react";

import {ArrowRight, Eye, EyeSlash} from "@gravity-ui/icons";
import {
  Alert,
  Button,
  Card,
  Description,
  FieldError,
  Form,
  Input,
  InputGroup,
  Label,
  Link,
  LoadingButton,
  Separator,
  TextField,
  TunepaneLogo,
} from "@heroui/react";
import {motion, useReducedMotion} from "motion/react";
import {useEffect, useId, useRef, useState} from "react";

import {GoogleIcon} from "@/icons/google";

const continueColors = "bg-foreground text-background hover:bg-foreground/90";
const tunePaneUrl = "https://tunepane.com";
const helpUrl = `${tunePaneUrl}/legal?document=imprint`;

type AccountMode = "sign-in" | "create-account";
type CredentialsStep = {identifier: string; mode: AccountMode};
type AuthMethod = "google" | AccountMode;
type Attempt = "idle" | "loading" | "success" | "success-settled" | "failure" | "failure-settled";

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
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(initialStep);
  const [animateStep, setAnimateStep] = useState(false);
  const [identifier, setIdentifier] = useState(initialStep?.identifier ?? initialIdentifier);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [lookupPending, setLookupPending] = useState(false);
  const [lookupError, setLookupError] = useState<"identifier" | "connection">();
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
      setLookupError("identifier");

      return;
    }

    setLookupError(undefined);
    setLookupPending(true);
    try {
      const mode = await lookupAccount(value);

      setAttempt("idle");
      setAnimateStep(true);
      focusHeading.current = true;
      setStep({identifier: value, mode});
    } catch {
      setLookupError("connection");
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
    <motion.div
      key={step ? "credentials" : "identifier"}
      animate={{opacity: 1, x: 0}}
      className="w-full max-w-md"
      data-design-theme="tunepane"
      initial={animateStep && !reducedMotion ? {opacity: 0, x: step ? 16 : -16} : false}
      transition={{duration: 0.24, ease: "easeOut"}}
    >
      <Card className="gap-5">
        <Card.Header className="flex-row items-center gap-2.5">
          <TunepaneLogo aria-label="Tunepane" size="sm" />
          <Card.Title ref={heading} className="text-2xl leading-tight" id={headingId} tabIndex={-1}>
            {step
              ? step.mode === "sign-in"
                ? "Welcome back"
                : "Create an account"
              : "Continue to Tunepane"}
          </Card.Title>
        </Card.Header>

        <Form aria-labelledby={headingId} onSubmit={step ? submit : next}>
          {step ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <Card.Description className="min-w-0 wrap-anywhere">
                  {step.identifier}
                </Card.Description>
                <Button
                  className="shrink-0"
                  isDisabled={pending}
                  size="sm"
                  type="button"
                  variant="secondary"
                  onPress={back}
                >
                  Change
                </Button>
              </div>
              <TextField
                fullWidth
                isRequired
                isReadOnly={pending}
                minLength={6}
                name="password"
                value={password}
                onChange={setPassword}
              >
                <Label>Password</Label>
                <InputGroup fullWidth className="h-11 md:h-10">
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
                className={continueColors}
                icon={<ArrowRight aria-hidden="true" />}
                isDisabled={attempt === "idle" && password.length < 6}
                labels={{done: result === "failure" ? "Try again" : "Done", idle: "Continue"}}
                result={result}
                size="lg"
                state={buttonState}
                type="submit"
                onDoneAnimationComplete={finishAuthentication}
              />
              {step.mode === "sign-in" && (
                <Link href={forgotPasswordHref}>Forgot your password?</Link>
              )}
            </>
          ) : (
            <>
              <LoadingButton
                fullWidth
                className="border-(--tunepane-field-border) shadow-field"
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
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <Separator isDecorative />
                <Card.Description>or</Card.Description>
                <Separator isDecorative />
              </div>
              <TextField
                fullWidth
                isInvalid={lookupError === "identifier"}
                isReadOnly={pending || lookupPending}
                name="identifier"
                validationBehavior="aria"
                value={identifier}
                onChange={(value) => {
                  setIdentifier(value);
                  setLookupError(undefined);
                }}
              >
                <Label>Email or profile URL</Label>
                <Input
                  autoCapitalize="none"
                  autoComplete="username"
                  className="h-11 md:h-10"
                  placeholder="you@example.com or your-slug"
                  spellCheck={false}
                />
                <FieldError>Enter an email or profile URL.</FieldError>
              </TextField>
              <Button
                fullWidth
                className={continueColors}
                isDisabled={!identifier.trim() || pending}
                isPending={lookupPending}
                size="lg"
                type="submit"
              >
                Continue
              </Button>
            </>
          )}
          {!!(showAuthError || lookupError === "connection") && (
            <Alert role="alert" status="danger">
              <Alert.Indicator />
              <Alert.Title>
                {lookupError === "connection"
                  ? "Check your connection."
                  : !step
                    ? "Retry Google or use email."
                    : step.mode === "sign-in"
                      ? "Recheck your password."
                      : "Check your account details."}
              </Alert.Title>
            </Alert>
          )}
        </Form>
        {!step && (
          <Card.Footer className="flex-col items-start gap-2">
            <Card.Description>
              By continuing, you agree to Tunepane’s{" "}
              <Link href={`${tunePaneUrl}/legal?document=terms`}>Terms of Use</Link> and acknowledge
              our <Link href={`${tunePaneUrl}/legal?document=privacy`}>Privacy Policy</Link>.
            </Card.Description>
            <Link className="text-sm" href={helpUrl}>
              Need help?
            </Link>
          </Card.Footer>
        )}
      </Card>
    </motion.div>
  );
}
