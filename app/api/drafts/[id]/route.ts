import { draftFields, draftTitle } from "@/lib/draft-payload";
import { getSessionEmail } from "@/lib/session";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { TaskDraft } from "@/models/TaskDraft";

type DraftRouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: DraftRouteContext) {
  if (!(await getSessionEmail())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Set MONGODB_URI or DATABASE_URL in .env." },
      { status: 503 }
    );
  }

  try {
    const { id } = await ctx.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid draft ID" }, { status: 400 });
    }

    await connectToDatabase();
    const draft = await TaskDraft.findById(id).lean();
    if (!draft) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    return NextResponse.json({ draft });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load draft";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, ctx: DraftRouteContext) {
  if (!(await getSessionEmail())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Set MONGODB_URI or DATABASE_URL in .env." },
      { status: 503 }
    );
  }

  try {
    const { id } = await ctx.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid draft ID" }, { status: 400 });
    }

    const updates = draftFields(await req.json());
    if (Object.hasOwn(updates, "title")) updates.title = draftTitle(updates);

    await connectToDatabase();
    const updated = await TaskDraft.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    return NextResponse.json({ draft: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update draft";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: DraftRouteContext) {
  if (!(await getSessionEmail())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Set MONGODB_URI or DATABASE_URL in .env." },
      { status: 503 }
    );
  }

  try {
    const { id } = await ctx.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid draft ID" }, { status: 400 });
    }

    await connectToDatabase();
    const deleted = await TaskDraft.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete draft";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
