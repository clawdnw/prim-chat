import { NextResponse } from 'next/server';
import { searchMessages, getConversations, getArchivedConversations } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  if (!query) {
    return NextResponse.json([]);
  }

  const messages = searchMessages(query);
  const allConversations = [...getConversations(), ...getArchivedConversations()];

  const results = messages.map(m => {
    const conversation = allConversations.find(c => c.id === m.conversation_id);
    return {
      id: m.id,
      conversationId: m.conversation_id,
      conversationTitle: conversation?.title || 'Unknown',
      role: m.role,
      content: m.content,
      createdAt: m.created_at,
    };
  });

  return NextResponse.json(results.slice(0, 50));
}
