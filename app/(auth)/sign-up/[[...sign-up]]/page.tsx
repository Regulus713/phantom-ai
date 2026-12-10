import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-80 rounded-xl border border-surface-border bg-elevated" />
      }
    >
      <SignUp path="/sign-up" routing="path" />
    </Suspense>
  );
}
