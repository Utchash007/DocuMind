import { AccountLayout } from "@/components/auth/account-layout";
import type { Metadata } from "next";
import { EmailSignInForm } from "@/components/auth/email-sign-in-form";
import { safeNextPath } from "@/lib/projects";

export const metadata: Metadata = { title: "Welcome" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const next = safeNextPath((await searchParams).next) ?? undefined;
  return (
    <AccountLayout title="Welcome to DocuMind">
      <EmailSignInForm next={next} />
    </AccountLayout>
  );
}
