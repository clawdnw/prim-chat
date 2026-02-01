import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, title, created_at as createdAt, updated_at as updatedAt,
              archived_at as archivedAt, session_key as sessionKey,
              message_count as messageCount, last_message_preview as lastMessagePreview
       FROM conversations
       WHERE id = ?`
    )
    .get(params.id);
  if (!row) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(row);
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const db = getDb();
  const body = (await request.json()) as { title?: string; archived?: boolean };
  const updates: string[] = [];
  const values: Record<string, string | number | null> = { id: params.id };

  if (body.title) {
    updates.push('title = @title');
    values.title = body.title.trim();
  }

  if (typeof body.archived === 'boolean') {
    updates.push('archived_at = @archivedAt');
    values.archivedAt = body.archived ? new Date().toISOString() : null;
  }

  updates.push('updated_at = @updatedAt');
  values.updatedAt = new Date().toISOString();

  if (updates.length === 0) {
    return NextResponse.json({ error: 'No updates provided' }, { status: 400 });
  }

  db.prepare(`UPDATE conversations SET ${updates.join(', ')} WHERE id = @id`).run(values);

  const row = db
    .prepare(
      `SELECT id, title, created_at as createdAt, updated_at as updatedAt,
              archived_at as archivedAt, session_key as sessionKey,
              message_count as messageCount, last_message_preview as lastMessagePreview
       FROM conversations
       WHERE id = ?`
    )
    .get(params.id);
  return NextResponse.json(row);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const db = getDb();
  db.prepare('DELETE FROM conversations WHERE id = ?').run(params.id);
  return NextResponse.json({ ok: true });
}
