import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, title, created_at as createdAt, updated_at as updatedAt,
              archived_at as archivedAt, session_key as sessionKey,
              message_count as messageCount, last_message_preview as lastMessagePreview
       FROM conversations
       ORDER BY COALESCE(updated_at, created_at) DESC`
    )
    .all();
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const db = getDb();
  const body = (await request.json()) as { title?: string };
  const id = crypto.randomUUID();
  const title = body.title?.trim() || 'New Conversation';
  const sessionKey = `primchat:${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
  db.prepare(
    `INSERT INTO conversations (id, title, session_key)
     VALUES (@id, @title, @sessionKey)`
  ).run({ id, title, sessionKey });

  const row = db
    .prepare(
      `SELECT id, title, created_at as createdAt, updated_at as updatedAt,
              archived_at as archivedAt, session_key as sessionKey,
              message_count as messageCount, last_message_preview as lastMessagePreview
       FROM conversations
       WHERE id = ?`
    )
    .get(id);
  return NextResponse.json(row);
}
