import { NextResponse } from 'next/server';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  // Messages are never truly deleted per spec (nothing gets lost)
  return NextResponse.json({ ok: true });
}
