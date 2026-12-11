import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const instant = false;

export default async function Page() {
  const { userId } = await auth();
  redirect(userId ? "/editor" : "/sign-in");
}
