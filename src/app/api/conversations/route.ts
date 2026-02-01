import { NextResponse } from 'next/server';
import { getConversations, createConversation } from '@/lib/db';

export async function GET() {
  const conversations = getConversations();
  return NextResponse.json(conversations);
}

export async function POST(request: Request) {
  const body = (await request.json()) as { title?: string };
  const title = body.title?.trim() || 'New Conversation';
  const sessionKey = `primchat:${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;

  const conversation = createConversation({
    title,
    session_key: sessionKey,
    message_count: 0,
  });

  return NextResponse.json(conversation);
}
