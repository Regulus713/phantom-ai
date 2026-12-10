import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-80 rounded-xl border border-surface-border bg-elevated" />
      }
    >
      <SignIn path="/sign-in" routing="path" />
    </Suspense>
  );
}
