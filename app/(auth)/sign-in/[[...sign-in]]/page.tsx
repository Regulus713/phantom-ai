import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import { authFormAppearance } from "@/lib/auth-appearance";

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="h-110 w-115 max-w-[calc(100vw-2rem)] rounded-xl border border-surface-border bg-elevated" />
      }
    >
      <SignIn path="/sign-in" routing="path" appearance={authFormAppearance} />
    </Suspense>
  );
}
