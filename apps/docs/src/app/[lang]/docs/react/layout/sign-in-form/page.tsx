import {CollapsibleCode} from "@/components/collapsible-code";
import {DocsDescription, DocsPage, DocsTitle} from "@/components/fumadocs/layouts/notebook/page";

import {Preview} from "./preview";

export const metadata = {title: "Sign In Form · TunePane"};

const example = `"use client";

import {TunepaneSignForm} from "@heroui/react";

export function AccountSignIn({auth, onAuthenticated}) {
  return (
    <TunepaneSignForm
      lookupAccount={auth.lookupAccount}
      signInWithGoogle={auth.signInWithGoogle}
      checkGoogleAvailability={auth.checkGoogleAvailability}
      submitCredentials={auth.submitCredentials}
      verifyOtp={auth.verifyOtp}
      verifyRecoveryCode={auth.verifyRecoveryCode}
      resendOtp={auth.resendOtp}
      resendAvailableAt={auth.resendAvailableAt}
      onAuthenticated={onAuthenticated}
    />
  );
}`;

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;

  return (
    <DocsPage breadcrumb={{enabled: false}} footer={{enabled: false}}>
      <DocsTitle>Sign In Form</DocsTitle>
      <DocsDescription>
        {lang === "cn"
          ? "通过 Google、电子邮件或个人主页链接登录 TunePane。"
          : "Sign in to TunePane with Google, an email address, or a profile URL."}
      </DocsDescription>
      <Preview />
      <p>
        Use the default form on a page. Inside a HeroUI Modal, pass{" "}
        <code>variant="transparent"</code> to the form and its Action view so the dialog supplies
        the surface and padding.
      </p>
      <p>
        Use <code>TunepaneSignForm.Action</code> for password recovery, reset, account linking and
        email-link confirmation. Pass the action mode, field value and callbacks. The component owns
        the card, labels, buttons and feedback.
      </p>
      <p>
        The form provides its own card and an accessible identifier field with a placeholder. Return
        the Google popup and sign-in promise from <code>signInWithGoogle</code> to keep the button
        animated through account selection. Google starts disabled. Pass a stable{" "}
        <code>checkGoogleAvailability</code> callback that resolves to <code>true</code> only when
        your Google provider is ready. A failed check leaves email sign-in available. If your app
        already tracks readiness, pass <code>{"googleDisabled={!auth.googleReady}"}</code>
        instead. A <code>google</code> lookup result keeps the user in the card and passes the
        matched identifier to the next Google attempt.
      </p>
      <p>
        When sign-in requires two-step verification, return <code>"verify-2fa"</code> from{" "}
        <code>submitCredentials</code>. The form prompts for a six-digit authenticator code and
        passes <code>mode: "verify-2fa"</code> to <code>verifyOtp</code>. Verify the code on the
        server before completing sign-in. To offer a recovery code instead, pass{" "}
        <code>verifyRecoveryCode</code>. It receives the identifier and the uppercase code in{" "}
        <code>XXXX-XXXX</code> format. Reject invalid or previously used codes on the server.
      </p>
      <p>
        For a new account, <code>submitCredentials</code> starts registration and requests a
        six-digit code. Return the verification request from <code>verifyOtp</code> and reject
        invalid codes. The form calls <code>onAuthenticated</code> after verification succeeds.
      </p>
      <p>
        Pass the resend request as <code>resendOtp</code>. Resolve it on delivery acceptance or
        reject it on failure. Set <code>resendAvailableAt</code> to the next allowed send time in
        Unix milliseconds after registration, resend, or a server rate-limit response. The resend
        button shows a static check and “Sent!” on success or a cross and “Try again” on failure. A
        server cooldown disables the button and shows the remaining seconds.
      </p>
      <p>
        <code>import {"{TunepaneSignForm}"} from &quot;@heroui/react&quot;</code>
      </p>
      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Example code</h2>
        <CollapsibleCode code={example} title="AccountSignIn.tsx" />
      </section>
    </DocsPage>
  );
}
