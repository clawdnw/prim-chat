import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get('conversationId');
  if (!conversationId) {
    return NextResponse.json({ error: 'conversationId required' }, { status: 400 });
  }
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, conversation_id as conversationId, role, content, created_at as createdAt
       FROM messages
       WHERE conversation_id = ?
       ORDER BY created_at ASC`
    )
    .all(conversationId);
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const db = getDb();
  const body = (await request.json()) as {
    id: string;
    conversationId: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt?: string;
  };

  db.prepare(
    `INSERT INTO messages (id, conversation_id, role, content, created_at)
     VALUES (@id, @conversationId, @role, @content, @createdAt)`
  ).run({
    id: body.id,
    conversationId: body.conversationId,
    role: body.role,
    content: body.content,
    createdAt: body.createdAt ?? new Date().toISOString()
  });

  db.prepare(
    `UPDATE conversations
     SET message_count = message_count + 1,
         last_message_preview = @preview,
         updated_at = @updatedAt
     WHERE id = @conversationId`
  ).run({
    preview: body.content.slice(0, 120),
    updatedAt: new Date().toISOString(),
    conversationId: body.conversationId
  });

  const row = db
    .prepare(
      `SELECT id, conversation_id as conversationId, role, content, created_at as createdAt
       FROM messages
       WHERE id = ?`
    )
    .get(body.id);

  return NextResponse.json(row);
}
