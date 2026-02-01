import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const db = getDb();
  db.prepare('DELETE FROM messages WHERE id = ?').run(params.id);
  return NextResponse.json({ ok: true });
}
