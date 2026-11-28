import { getSessionEmail } from "@/lib/session";
import mongoose from "mongoose";
import { draftFields, draftTitle } from "@/lib/draft-payload";
import { NextResponse } from "next/server";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { createEmptyDraftPayload } from "@/lib/constants";
import { TaskDraft } from "@/models/TaskDraft";

export async function GET() {
  if (!(await getSessionEmail())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      drafts: [],
      dbConfigured: false,
      message: "Set MONGODB_URI or DATABASE_URL in .env.",
    });
  }

  try {
    await connectToDatabase();
    const drafts = await TaskDraft.find({}).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ drafts, dbConfigured: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch drafts";
    return NextResponse.json(
      { error: message, dbConfigured: true },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await getSessionEmail())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Set MONGODB_URI or DATABASE_URL in .env.",
      },
      { status: 503 }
    );
  }

  try {
    await connectToDatabase();
    const body = await request.json().catch(() => ({}));

    const draftId = body?.draftId;
    if (draftId !== undefined && (typeof draftId !== "string" || !/^[a-f0-9]{24}$/.test(draftId))) {
      return NextResponse.json({ error: "Invalid draft ID." }, { status: 400 });
    }

    let payload = createEmptyDraftPayload();

    if (body?.duplicateFromId) {
      const source = await TaskDraft.findById(body.duplicateFromId).lean();
      if (!source) {
        return NextResponse.json({ error: "Source draft not found" }, { status: 404 });
      }
      payload = {
        ...payload,
        ...draftFields(source),
        title: `${source.title || "Untitled"} (Copy)`,
        status: "draft",
      };
    } else {
      const fields = draftFields(body);
      payload = { ...payload, ...fields, title: draftTitle(fields) };
    }

    if (draftId) {
      const draft = await TaskDraft.findOneAndUpdate(
        { _id: new mongoose.Types.ObjectId(draftId) },
        { $set: payload },
        { upsert: true, new: true, runValidators: true }
      ).lean();
      return NextResponse.json({ draft }, { status: 201 });
    }

    const created = await TaskDraft.create(payload);
    return NextResponse.json({ draft: created.toObject() }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create draft";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
