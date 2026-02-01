import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  if (!query) {
    return NextResponse.json([]);
  }
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT messages.id as id,
              messages.conversation_id as conversationId,
              conversations.title as conversationTitle,
              messages.role as role,
              messages.content as content,
              messages.created_at as createdAt,
              snippet(messages_fts, 0, '<mark>', '</mark>', '…', 12) as snippet
       FROM messages_fts
       JOIN messages ON messages_fts.rowid = messages.rowid
       JOIN conversations ON conversations.id = messages.conversation_id
       WHERE messages_fts MATCH ?
       ORDER BY messages.created_at DESC
       LIMIT 50`
    )
    .all(query);
  return NextResponse.json(rows);
}
