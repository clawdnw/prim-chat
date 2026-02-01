import { NextResponse } from 'next/server';
import { getConversations, getArchivedConversations, updateConversation } from '@/lib/db';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const all = [...getConversations(), ...getArchivedConversations()];
  const row = all.find(c => c.id === params.id);
  if (!row) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(row);
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const body = (await request.json()) as { title?: string; archived?: boolean };
  const updates: Record<string, any> = {};

  if (body.title) updates.title = body.title.trim();
  if (typeof body.archived === 'boolean') {
    updates.archived_at = body.archived ? new Date().toISOString() : undefined;
  }

  const success = updateConversation(params.id, updates);
  if (!success) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const all = [...getConversations(), ...getArchivedConversations()];
  const row = all.find(c => c.id === params.id);
  return NextResponse.json(row);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  // For now, archive instead of delete (nothing gets lost per spec)
  updateConversation(params.id, { archived_at: new Date().toISOString() });
  return NextResponse.json({ ok: true });
}
