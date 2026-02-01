# Prim Chat — Standalone Conversation App

**Status**: Planning  
**Date**: 2026-02-01  
**Source**: Tyler's direct request (Telegram messages 1046, 1050, 1052)

---

## Tyler's Exact Requirements (verbatim)

1. "I didn't want the chat system we would make in the Mission Control. I said I want it to be its own thing."
2. "I will be talking to you Prim"
3. "I don't want any chats already made that are on certain topics. I will be creating the topics."
4. "I want this to follow our apple ui/ux design and not anything that is shit like our Mission Control"
5. "Smart summarization of older messages so context stays small and nothing lost"
6. "Old conversations should be archived and allowed to be searched and used for later"
7. "This will be just for me"
8. "For now, I want this local until we have it up and running and at something that is good, and then we will deploy it to a real URL so I can use it from my phone anywhere"

## Confirmed Spec

| Decision | Answer |
|----------|--------|
| Location | Own project, own repo (`/Users/tylernw/projects/`) |
| Backend | Connects to Prim via OpenClaw API |
| Topics | Tyler creates all topics — starts empty |
| Design | Apple UI/UX — beautiful, polished, not MC-level |
| Memory | Smart summarization — compress old messages, lose nothing |
| Archive | Old convos archived, searchable, referenceable |
| Users | Single user (Tyler only) |
| Deployment | Local first → deploy to real URL when ready |
| Auth | None initially (single user local) → add when deploying |

## Architecture Plan

**TODO**: Write full plan before any code. Tyler reviews and signs off first.

### Key Technical Challenges
1. **Memory/Summarization System** — Core differentiator. How to compress older messages without losing information. Need a smart windowing + summarization approach.
2. **OpenClaw API Integration** — How Prim Chat talks to Prim. Session management, context passing.
3. **Apple UI/UX** — Actually beautiful. Not vibe-coded garbage. Study real Apple design patterns.
4. **Archive + Search** — Full-text search across archived conversations. Fast, reliable.
5. **Local → Deployable** — Build so the transition to hosted is painless.

### Inspiration
- Josh Pigford's HANK_OS v2.0 (multi-session concept)
- Apple Messages / iMessage (UI polish level)
- ChatGPT's conversation sidebar (UX pattern)

## Rules
- NO CODE until Tyler signs off on plan
- Plan first, build second
- Apple-quality UI or don't ship it
