import type { SignIn } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type AuthFormAppearance = NonNullable<ComponentProps<typeof SignIn>["appearance"]>;

// Clerk defaults scaled by 1.15: fontSize 0.8125rem, spacing 1rem, card width 25rem.
export const authFormAppearance = {
  variables: {
    fontSize: "0.934375rem",
    spacing: "1.15rem",
  },
  elements: {
    cardBox: {
      width: "28.75rem",
      maxWidth: "calc(100vw - 2rem)",
    },
  },
} satisfies AuthFormAppearance;
