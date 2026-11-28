import { NextResponse } from "next/server";
import { signIn, signOut } from "@/lib/session";

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return NextResponse.json({ error: "Expected JSON credentials." }, { status: 415 });
  }

  const body = await request.json().catch(() => null);
  const result = await signIn(body?.email, body?.password);
  if (result === "unconfigured") {
    return NextResponse.json({ error: "Sign-in is not configured on the server." }, { status: 503 });
  }
  if (result === "invalid") {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  return NextResponse.json({ signedIn: true });
}

export async function DELETE() {
  await signOut();
  return NextResponse.json({ signedIn: false });
}
