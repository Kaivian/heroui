"use client";

import type {FormEvent} from "react";

import {
  ArrowLeft,
  ArrowRight,
  ArrowRotateLeft,
  Check,
  Clock,
  Eye,
  EyeSlash,
  Xmark,
} from "@gravity-ui/icons";
import {AnimatePresence, motion, useReducedMotion} from "motion/react";
import {useEffect, useId, useRef, useState} from "react";

import {Alert} from "../alert";
import {Button, LoadingButton} from "../button";
import {Card} from "../card";
import {Description} from "../description";
import {FieldError} from "../field-error";
import {Form} from "../form";
import {Input} from "../input";
import {InputGroup} from "../input-group";
import {InputOTP, REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS} from "../input-otp";
import {Label} from "../label";
import {Link} from "../link";
import {Separator} from "../separator";
import {TextField} from "../textfield";
import {TunepaneLogo} from "../tunepane-icons";

import {GoogleIcon} from "./google-icon";

const stepTitles = {
  "create-account": "Create an account",
  "sign-in": "Welcome back",
  "verify-2fa": "Two-step verification",
  "verify-otp": "Confirm your code",
};

const continueColors = "bg-foreground text-background hover:bg-foreground/90";
const tunePaneUrl = "https://tunepane.com";

type AccountMode = "sign-in" | "create-account";
type CredentialsStep = {identifier: string; mode: AccountMode};
type VerificationStep =
  | {identifier: string; mode: "verify-otp"}
  | {identifier: string; mode: "verify-2fa"; recovery?: boolean};
type AuthMethod = "google" | AccountMode;
type Attempt = "idle" | "loading" | "success" | "success-settled" | "failure" | "failure-settled";

export interface TunepaneSignFormProps {
  variant?: "default" | "transparent";
  initialIdentifier?: string;
  initialStep?: CredentialsStep | VerificationStep;
  lookupAccount: (identifier: string) => Promise<AccountMode | "google" | void>;
  signInWithGoogle: (resolvedIdentifier?: string) => Promise<void>;
  checkGoogleAvailability?: () => Promise<boolean>;
  googleDisabled?: boolean;
  providerNotice?: string;
  errorMessage?: string;
  notice?: string;
  submitCredentials: (
    credentials: CredentialsStep & {password: string},
  ) => Promise<void | "verify-2fa">;
  resendOtp?: () => Promise<void>;
  resendAvailableAt?: number;
  verifyOtp: (verification: {
    identifier: string;
    code: string;
    mode?: "verify-2fa";
  }) => Promise<void>;
  verifyRecoveryCode?: (verification: {identifier: string; code: string}) => Promise<void>;
  onAuthenticated: (method: AuthMethod) => void;
  forgotPasswordHref?: string | null;
  passwordMinLength?: number;
  passwordDescription?: string;
  siteUrl?: string;
}

function isIdentifier(value: string) {
  return (
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
    /^@?[a-z0-9][a-z0-9_-]*$/i.test(value) ||
    /^https?:\/\/[^/\s]+\/[^/\s?#]+\/?(?:[?#][^\s]*)?$/i.test(value)
  );
}

export function TunepaneSignFormRoot({
  variant = "default",
  siteUrl = tunePaneUrl,
  passwordMinLength = 6,
  passwordDescription,
  forgotPasswordHref = `${siteUrl}/signin?step=forgot-password`,
  checkGoogleAvailability,
  googleDisabled,
  providerNotice,
  errorMessage,
  notice,
  initialIdentifier = "",
  initialStep,
  lookupAccount,
  onAuthenticated,
  signInWithGoogle,
  submitCredentials,
  resendOtp,
  resendAvailableAt = 0,
  verifyOtp,
  verifyRecoveryCode,
}: TunepaneSignFormProps) {
  const passwordLabelId = useId();
  const otpId = useId();
  const otpHintId = useId();
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(initialStep);
  const [animateStep, setAnimateStep] = useState(false);
  const [identifier, setIdentifier] = useState(initialStep?.identifier ?? initialIdentifier);
  const [code, setCode] = useState("");
  const twoFactor = step?.mode === "verify-2fa";
  const recovery = twoFactor && !!step.recovery && !!verifyRecoveryCode;
  const emailOtp = step?.mode === "verify-otp";
  const verifying = emailOtp || twoFactor;
  const codeLength = recovery ? 8 : 6;
  const validCode = recovery ? /^[A-Z0-9]{8}$/.test(code) : /^[0-9]{6}$/.test(code);
  const showResend = emailOtp && !!resendOtp;
  const verifyingEmail = verifying && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(step.identifier);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [googleIdentifier, setGoogleIdentifier] = useState<string>();
  const [lookupPending, setLookupPending] = useState(false);
  const [lookupError, setLookupError] = useState<"identifier" | "connection">();
  const [attempt, setAttempt] = useState<Attempt>("idle");
  const notified = useRef(false);
  const showAuthError = attempt === "failure-settled";
  const [readyCheck, setReadyCheck] = useState<typeof checkGoogleAvailability>();

  if (readyCheck && (step || googleDisabled || readyCheck !== checkGoogleAvailability)) {
    setReadyCheck(undefined);
  }
  const googleReady =
    !googleDisabled &&
    (checkGoogleAvailability ? readyCheck === checkGoogleAvailability : googleDisabled === false);
  const [resendAttempt, setResendAttempt] = useState<"idle" | "loading" | "success" | "failure">(
    "idle",
  );
  const resending = resendAttempt === "loading";
  const [resendError, setResendError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.max(0, Math.ceil((resendAvailableAt - now) / 1000));
  const resendDisplay = {
    idle: secondsLeft
      ? {icon: Clock, label: `${secondsLeft}s`}
      : {icon: ArrowRotateLeft, label: "Resend"},
    loading: {icon: Clock, label: "Sending…"},
    success: {icon: Check, label: "Sent!"},
    failure: {icon: Xmark, label: "Try again"},
  }[resendAttempt];
  const ResendIcon = resendDisplay.icon;
  const pending = resending || (attempt !== "idle" && !showAuthError);

  useEffect(() => {
    if (step || googleDisabled || !checkGoogleAvailability) return;

    let active = true;

    async function checkAvailability(check: () => Promise<boolean>) {
      try {
        const available = await check();

        if (active && available === true) setReadyCheck(() => check);
      } catch {
        // Keep Google disabled when the provider cannot confirm readiness.
      }
    }

    void checkAvailability(checkGoogleAvailability);

    return () => {
      active = false;
    };
  }, [checkGoogleAvailability, googleDisabled, step, showAuthError]);

  useEffect(() => {
    if (!showResend || !resendAvailableAt) return;
    function tick() {
      const current = Date.now();

      setNow(current);
      if (current >= resendAvailableAt) window.clearInterval(timer);
    }
    const timer = window.setInterval(tick, 1000);

    tick();

    return () => window.clearInterval(timer);
  }, [showResend, resendAvailableAt]);

  useEffect(() => {
    if (
      resendAttempt !== "success" &&
      !(resendAttempt === "failure" && resendAvailableAt > Date.now())
    )
      return;
    const timer = window.setTimeout(() => setResendAttempt("idle"), 900);

    return () => window.clearTimeout(timer);
  }, [resendAttempt, resendAvailableAt]);

  async function resend() {
    if (!resendOtp || pending || resendAttempt === "success" || Date.now() < resendAvailableAt)
      return;
    setAttempt("idle");
    setResendAttempt("loading");
    setResendError("");
    try {
      await resendOtp();
      setCode("");
      setAttempt("idle");
      setResendAttempt("success");
      document.getElementById(otpId)?.focus();
    } catch (error) {
      setResendAttempt("failure");
      setResendError(
        error instanceof Error ? error.message : "Unable to resend the code. Try again.",
      );
    }
  }
  const buttonState = attempt === "idle" || attempt === "loading" ? attempt : "done";
  const result = attempt === "failure" || showAuthError ? "failure" : "success";

  useEffect(() => {
    if (!verifying || !showAuthError || code.length === 0) return;

    const timer = window.setTimeout(
      () => setCode((value) => value.slice(0, -1)),
      code.length === codeLength ? 530 : 130,
    );

    return () => window.clearTimeout(timer);
  }, [code.length, codeLength, showAuthError, verifying]);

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
      onAuthenticated(
        twoFactor ? "sign-in" : emailOtp ? "create-account" : (step?.mode ?? "google"),
      );
    }

    // Let the finished check and the final label paint before replacing the form.
    const timer = window.setTimeout(complete, reducedMotion ? 0 : 150);

    return () => window.clearTimeout(timer);
  }, [attempt, emailOtp, onAuthenticated, reducedMotion, step, twoFactor]);

  function changeStep(destination?: CredentialsStep | VerificationStep) {
    setResendAttempt("idle");
    setResendError("");
    setCode("");
    setPassword("");
    setShowPassword(false);
    setAttempt("idle");
    setAnimateStep(true);
    focusHeading.current = true;
    setStep(destination);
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

      if (!mode) return;
      if (mode === "google") {
        setGoogleIdentifier(value);

        return;
      }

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

  async function authenticate(action: () => Promise<void | "verify-2fa">) {
    if (pending || lookupPending) return;

    setResendError("");
    notified.current = false;
    setAttempt("loading");
    try {
      const nextStep = await action();

      if (step?.mode === "create-account") {
        changeStep({identifier: step.identifier, mode: "verify-otp"});
      } else if (step?.mode === "sign-in" && nextStep === "verify-2fa") {
        changeStep({identifier: step.identifier, mode: nextStep});
      } else {
        setAttempt("success");
      }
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
    if (verifying) {
      if (!validCode) return;
      if (recovery) {
        if (!verifyRecoveryCode) return;
        void authenticate(() =>
          verifyRecoveryCode({
            code: `${code.slice(0, 4)}-${code.slice(4)}`,
            identifier: step.identifier,
          }),
        );
      } else {
        void authenticate(() =>
          verifyOtp(
            twoFactor
              ? {code, identifier: step.identifier, mode: "verify-2fa"}
              : {code, identifier: step.identifier},
          ),
        );
      }
    } else if (step && password.length >= passwordMinLength) {
      void authenticate(() => submitCredentials({...step, password}));
    }
  }

  return (
    <motion.div
      key={recovery ? "recovery" : (step?.mode ?? "identifier")}
      animate={{opacity: 1, x: 0}}
      className="tunepane-sign-in-form w-full max-w-md text-foreground"
      data-design-theme="tunepane"
      initial={animateStep && !reducedMotion ? {opacity: 0, x: step ? 16 : -16} : false}
      transition={{duration: 0.16, ease: "easeOut"}}
    >
      <Card className={variant === "transparent" ? "gap-5 p-0" : "gap-5"} variant={variant}>
        <Card.Header
          className={
            variant === "transparent"
              ? "flex-row items-center gap-2.5 pe-8"
              : "flex-row items-center gap-2.5"
          }
        >
          <TunepaneLogo aria-label="Tunepane" size="sm" />
          <Card.Title ref={heading} className="text-2xl leading-tight" id={headingId} tabIndex={-1}>
            {recovery
              ? "Use a recovery code"
              : step
                ? stepTitles[step.mode]
                : "Continue to Tunepane"}
          </Card.Title>
          {!!verifying && (
            <Button
              className="ms-auto shrink-0"
              isDisabled={pending}
              size="sm"
              type="button"
              variant="ghost"
              onPress={() =>
                changeStep({
                  identifier: step.identifier,
                  mode: recovery ? "verify-2fa" : twoFactor ? "sign-in" : "create-account",
                })
              }
            >
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
          )}
        </Card.Header>

        <Form aria-labelledby={headingId} onSubmit={step ? submit : next}>
          {step ? (
            <>
              <div className={verifying ? undefined : "flex items-center justify-between gap-3"}>
                <Card.Description
                  className="min-w-0 wrap-anywhere"
                  id={verifying ? otpHintId : undefined}
                >
                  {recovery ? (
                    "Enter your 8-character recovery code."
                  ) : twoFactor ? (
                    "Enter the 6-digit code from your authenticator app."
                  ) : emailOtp ? (
                    <>
                      We sent a 6-digit code to {!verifyingEmail && "the email address for "}
                      <strong className="font-semibold text-foreground">{step.identifier}</strong>.
                      <br />
                      Check your inbox and enter it below.
                    </>
                  ) : (
                    step.identifier
                  )}
                </Card.Description>
                {!verifying && (
                  <Button
                    className="shrink-0"
                    isDisabled={pending}
                    size="sm"
                    type="button"
                    variant="secondary"
                    onPress={() => changeStep()}
                  >
                    Change
                  </Button>
                )}
              </div>
              {verifying ? (
                <div className="grid gap-2">
                  <Label htmlFor={otpId}>
                    {recovery
                      ? "Recovery code"
                      : twoFactor
                        ? "Authenticator code"
                        : "Verification code"}
                  </Label>
                  <div
                    className={
                      showResend
                        ? "tunepane-sign-in-form__otp-row"
                        : recovery
                          ? "tunepane-sign-in-form__recovery"
                          : "tunepane-sign-in-form__code-row"
                    }
                  >
                    <InputOTP
                      aria-describedby={otpHintId}
                      aria-invalid={showAuthError || undefined}
                      autoCapitalize={recovery ? "characters" : undefined}
                      autoComplete={recovery ? "off" : "one-time-code"}
                      className={showAuthError ? "tunepane-sign-in-form__otp-error" : undefined}
                      id={otpId}
                      inputMode={recovery ? "text" : "numeric"}
                      isInvalid={showAuthError}
                      maxLength={codeLength}
                      name={recovery ? "recoveryCode" : "otp"}
                      pattern={recovery ? REGEXP_ONLY_DIGITS_AND_CHARS : REGEXP_ONLY_DIGITS}
                      readOnly={pending}
                      value={code}
                      pasteTransformer={
                        recovery ? (text) => text.trim().replace(/-/g, "") : undefined
                      }
                      onChange={(value) => {
                        setCode(recovery ? value.toUpperCase() : value);
                        if (showAuthError) setAttempt("idle");
                      }}
                    >
                      <InputOTP.Group>
                        {(recovery ? [0, 1, 2, 3] : [0, 1, 2]).map((index) => (
                          <InputOTP.Slot
                            key={index}
                            data-erasing={(showAuthError && index === code.length - 1) || undefined}
                            index={index}
                          />
                        ))}
                      </InputOTP.Group>
                      <InputOTP.Separator aria-hidden="true" />
                      <InputOTP.Group>
                        {(recovery ? [4, 5, 6, 7] : [3, 4, 5]).map((index) => (
                          <InputOTP.Slot
                            key={index}
                            data-erasing={(showAuthError && index === code.length - 1) || undefined}
                            data-first-erase={index === codeLength - 1 || undefined}
                            index={index}
                          />
                        ))}
                      </InputOTP.Group>
                    </InputOTP>
                    {!!showResend && (
                      <Button
                        fullWidth
                        aria-busy={resending || undefined}
                        isDisabled={pending || resendAttempt === "success" || secondsLeft > 0}
                        size="sm"
                        type="button"
                        variant="secondary"
                        aria-label={
                          resendAttempt === "idle"
                            ? secondsLeft
                              ? `Resend in ${secondsLeft}s`
                              : "Resend code"
                            : undefined
                        }
                        onPress={() => void resend()}
                      >
                        <span
                          key={
                            resendAttempt === "idle" && secondsLeft > 0 ? "cooldown" : resendAttempt
                          }
                          className="tunepane-sign-form__resend-content"
                        >
                          <ResendIcon aria-hidden="true" />
                          <span>{resendDisplay.label}</span>
                        </span>
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <TextField
                  fullWidth
                  isRequired
                  aria-labelledby={passwordLabelId}
                  isReadOnly={pending}
                  minLength={passwordMinLength}
                  name="password"
                  value={password}
                  onChange={setPassword}
                >
                  <Label id={passwordLabelId}>Password</Label>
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
                        {showPassword ? (
                          <EyeSlash aria-hidden="true" />
                        ) : (
                          <Eye aria-hidden="true" />
                        )}
                      </Button>
                    </InputGroup.Suffix>
                  </InputGroup>
                  {!!(passwordDescription || passwordMinLength > 1) && (
                    <Description>
                      {passwordDescription ?? `At least ${passwordMinLength} characters`}
                    </Description>
                  )}
                </TextField>
              )}
              <LoadingButton
                fullWidth
                className={continueColors}
                icon={<ArrowRight aria-hidden="true" />}
                result={result}
                size="lg"
                state={buttonState}
                type="submit"
                isDisabled={
                  resending || (verifying ? !validCode : password.length < passwordMinLength)
                }
                labels={{
                  done: result === "failure" ? "Try again" : "Done",
                  idle: verifying ? "Confirm code" : "Continue",
                }}
                onDoneAnimationComplete={finishAuthentication}
              />
              {!!twoFactor && !!verifyRecoveryCode && (
                <Button
                  fullWidth
                  isDisabled={pending}
                  size="lg"
                  type="button"
                  variant="secondary"
                  onPress={() => changeStep({...step, recovery: !recovery})}
                >
                  {recovery ? "Use authenticator app" : "Use a recovery code"}
                </Button>
              )}
              {step.mode === "sign-in" && !!forgotPasswordHref && (
                <Link href={forgotPasswordHref}>Forgot your password?</Link>
              )}
            </>
          ) : (
            <>
              <LoadingButton
                fullWidth
                className="border-(--tunepane-field-border) shadow-field"
                icon={<GoogleIcon aria-hidden="true" />}
                isDisabled={lookupPending || !googleReady}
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
                onPress={() => void authenticate(() => signInWithGoogle(googleIdentifier))}
              />
              {!!googleIdentifier && !!googleReady && (
                <Description role="status">
                  Continue with Google to sign in as {googleIdentifier}.
                </Description>
              )}
              <div className="tunepane-sign-in-form__divider">
                <Separator isDecorative />
                <Card.Description>or</Card.Description>
                <Separator isDecorative />
              </div>
              <TextField
                fullWidth
                aria-label="Email or profile URL"
                isInvalid={lookupError === "identifier"}
                isReadOnly={pending || lookupPending}
                name="identifier"
                validationBehavior="aria"
                value={identifier}
                onChange={(value) => {
                  setIdentifier(value);
                  setGoogleIdentifier(undefined);
                  setLookupError(undefined);
                }}
              >
                <Input
                  autoCapitalize="none"
                  autoComplete="username"
                  className="h-11 md:h-10"
                  placeholder="Enter your email address or profile url"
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
          {!!providerNotice && !!(!step || googleIdentifier) && (
            <Description role="status">{providerNotice}</Description>
          )}
          {!!notice && <Description role="status">{notice}</Description>}
          <AnimatePresence initial={false}>
            {!!(errorMessage || resendError || showAuthError || lookupError === "connection") && (
              <motion.div
                key="form-error"
                animate={{height: "auto", opacity: 1, marginTop: 0}}
                className="tunepane-sign-form__error-frame"
                exit={{height: 0, opacity: 0, marginTop: "-1rem"}}
                initial={{height: 0, opacity: 0, marginTop: "-1rem"}}
                transition={{duration: reducedMotion ? 0 : 0.16, ease: "easeOut"}}
              >
                <Alert className="tunepane-sign-in-form__error" role="alert" status="danger">
                  <Alert.Indicator />
                  <Alert.Title>
                    {errorMessage ||
                      resendError ||
                      (lookupError === "connection"
                        ? "Check your connection."
                        : !step
                          ? "Retry Google or use email."
                          : step.mode === "sign-in"
                            ? "Recheck your password."
                            : recovery
                              ? "Check your recovery code and try again."
                              : verifying
                                ? "Check your verification code and try again."
                                : "Check your account details.")}
                  </Alert.Title>
                </Alert>
              </motion.div>
            )}
          </AnimatePresence>
        </Form>
        {!!verifying && (
          <Card.Footer>
            <Button
              fullWidth
              isDisabled={pending}
              size="lg"
              type="button"
              variant="ghost"
              onPress={() => changeStep()}
            >
              {verifyingEmail ? "Use a different email" : "Use a different account"}
            </Button>
          </Card.Footer>
        )}
        {!step && (
          <Card.Footer className="flex-col items-start gap-2">
            <Card.Description>
              By continuing, you agree to Tunepane’s{" "}
              <Link href={`${siteUrl}/legal?document=terms`}>Terms of Use</Link> and acknowledge our{" "}
              <Link href={`${siteUrl}/legal?document=privacy`}>Privacy Policy</Link>.
            </Card.Description>
            <Link className="text-sm" href={`${siteUrl}/legal?document=imprint`}>
              Need help?
            </Link>
          </Card.Footer>
        )}
      </Card>
    </motion.div>
  );
}
