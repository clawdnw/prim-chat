import { NextResponse } from 'next/server';
import { getMessages, addMessage } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get('conversationId');
  if (!conversationId) {
    return NextResponse.json({ error: 'conversationId required' }, { status: 400 });
  }
  const messages = getMessages(conversationId);
  return NextResponse.json(messages);
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    conversationId: string;
    role: 'user' | 'assistant';
    content: string;
  };

  const message = addMessage({
    conversation_id: body.conversationId,
    role: body.role,
    content: body.content,
  });

  return NextResponse.json(message);
}
