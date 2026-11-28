import { getSessionEmail } from "@/lib/session";
import { NextResponse } from "next/server";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";

export async function GET() {
  if (!(await getSessionEmail())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  const dbConfigured = isDatabaseConfigured();
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

  if (!dbConfigured) {
    return NextResponse.json({
      ok: true,
      dbConfigured: false,
      dbConnected: false,
      geminiConfigured,
      message: "Set MONGODB_URI or DATABASE_URL in .env.",
    });
  }

  try {
    const { connection } = await connectToDatabase();
    await connection.db!.admin().ping();
    return NextResponse.json({
      ok: true,
      dbConfigured: true,
      dbConnected: true,
      geminiConfigured,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        dbConfigured: true,
        dbConnected: false,
        geminiConfigured,
        error: "MongoDB ping failed.",
      },
      { status: 503 }
    );
  }
}
