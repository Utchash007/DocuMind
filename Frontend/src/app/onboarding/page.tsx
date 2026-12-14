import { AccountLayout } from "@/components/auth/account-layout";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { safeNextPath } from "@/lib/projects";
import { loadSessionContext, sessionCookieName, AppwriteError } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Complete your profile" };

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const next = safeNextPath((await searchParams).next) ?? undefined;
  const cookieStore = await cookies();
  const secret = cookieStore.get(sessionCookieName())?.value ?? null;
  let context = null;
  try {
    context = secret ? await loadSessionContext(secret) : null;
  } catch (error) {
    if (error instanceof AppwriteError && error.status === 401) context = null;
    else throw error;
  }
  if (!context) redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  if (context.appUser.onboardingCompleted) redirect(next ?? "/");

  return (
    <AccountLayout title="Welcome to DocuMind" description="One last step before your research workspace opens.">
      <OnboardingForm appUser={context.appUser} next={next} />
    </AccountLayout>
  );
}
