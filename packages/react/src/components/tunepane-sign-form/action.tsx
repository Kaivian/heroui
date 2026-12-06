"use client";

import {useEffect, useId, useRef} from "react";

import {Alert} from "../alert";
import {Button} from "../button";
import {Card} from "../card";
import {Description} from "../description";
import {Form} from "../form";
import {Input} from "../input";
import {Label} from "../label";
import {TextField} from "../textfield";
import {TunepaneLogo} from "../tunepane-icons";

const actions = {
  forgot: ["Reset your password", "Email address or profile slug", "Send reset link"],
  reset: ["Create a new password", "New password", "Set new password"],
  confirmLink: ["Confirm your existing account", "Current password", "Confirm and sign in"],
  emailLink: ["Continue with email link", "", "Continue with email link"],
} as const;

export interface TunepaneSignActionProps {
  variant?: "default" | "transparent";
  mode: keyof typeof actions;
  value?: string;
  onChange?: (value: string) => void;
  onSubmit: () => void;
  onBack?: () => void;
  busy?: boolean;
  error?: string;
  notice?: string;
  description?: string;
}

export function TunepaneSignAction({
  busy,
  description,
  error,
  mode,
  notice,
  onBack,
  onChange,
  onSubmit,
  value,
  variant = "default",
}: TunepaneSignActionProps) {
  const [title, label, submitLabel] = actions[mode];
  const titleId = useId();
  const labelId = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [mode]);

  return (
    <div className="w-full max-w-md text-foreground" data-design-theme="tunepane">
      <Card className={variant === "transparent" ? "gap-5 p-0" : "gap-5"} variant={variant}>
        <Card.Header
          className={
            variant === "transparent"
              ? "flex-row items-center gap-2.5 pe-8"
              : "flex-row items-center gap-2.5"
          }
        >
          <TunepaneLogo aria-label="Tunepane" size="sm" />
          <Card.Title ref={heading} className="text-2xl leading-tight" id={titleId} tabIndex={-1}>
            {title}
          </Card.Title>
        </Card.Header>
        <Form
          aria-labelledby={titleId}
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy) onSubmit();
          }}
        >
          {!!(description || mode === "confirmLink") && (
            <Card.Description>
              {description ?? "Enter your existing account password to confirm the link to Google."}
            </Card.Description>
          )}
          {!!label && (
            <TextField
              fullWidth
              isRequired
              aria-labelledby={labelId}
              isReadOnly={busy}
              minLength={mode === "reset" ? 8 : 1}
              value={value}
              onChange={onChange}
            >
              <Label id={labelId}>{label}</Label>
              <Input
                className="h-11 md:h-10"
                type={mode === "forgot" ? "text" : "password"}
                autoComplete={
                  mode === "forgot"
                    ? "username"
                    : mode === "reset"
                      ? "new-password"
                      : "current-password"
                }
              />
            </TextField>
          )}
          <Button
            fullWidth
            className="bg-foreground text-background hover:bg-foreground/90"
            isPending={busy}
            size="lg"
            type="submit"
          >
            {submitLabel}
          </Button>
          {!!error && (
            <div className="tunepane-sign-form__error-frame">
              <Alert className="tunepane-sign-in-form__error" role="alert" status="danger">
                <Alert.Indicator />
                <Alert.Title>{error}</Alert.Title>
              </Alert>
            </div>
          )}
          {!!notice && <Description role="status">{notice}</Description>}
        </Form>
        {!!onBack && (
          <Card.Footer>
            <Button fullWidth isDisabled={busy} variant="ghost" onPress={onBack}>
              Back to sign in
            </Button>
          </Card.Footer>
        )}
      </Card>
    </div>
  );
}
