"""
Streaming adapter for LangGraph StateGraph with Vercel AI SDK Data Stream Protocol.

This module converts LangGraph streaming events into Server-Sent Events (SSE)
format compatible with Vercel AI SDK.

Simplified version: Chat-only (no tools, no interrupts)
"""

import json
import traceback
import uuid
from typing import Any, Dict

from fastapi.responses import StreamingResponse


async def stream_langgraph_events(
    graph,
    agent_input: Dict[str, Any],
    protocol: str = "data",
):
    """
    Stream from StateGraph in Vercel AI SDK protocol format.

    Simplified for chat-only - handles text streaming from LLM.

    Args:
        graph: Compiled LangGraph StateGraph
        agent_input: Input dictionary for the graph (e.g., {"messages": [...]})
        protocol: Protocol type for Vercel AI SDK (default: "data")

    Yields:
        SSE formatted events
    """
    try:
        def format_sse(payload: dict) -> str:
            """Format payload as Server-Sent Event"""
            return f"data: {json.dumps(payload, separators=(',', ':'))}\n\n"

        message_id = f"msg-{uuid.uuid4().hex}"
        text_stream_id = "text-1"
        text_started = False

        # 1. Send start message
        yield format_sse({"type": "start", "messageId": message_id})

        # 2. Stream events from LangGraph using astream_events API
        async for event in graph.astream_events(
            agent_input,
            version="v2",  # Use v2 for better event structure
        ):
            event_type = event.get("event")

            # Handle text streaming from LLM
            if event_type == "on_chat_model_stream":
                chunk = event["data"]["chunk"]
                if chunk and hasattr(chunk, "content") and chunk.content:
                    if not text_started:
                        yield format_sse({"type": "text-start", "id": text_stream_id})
                        text_started = True

                    yield format_sse({
                        "type": "text-delta",
                        "id": text_stream_id,
                        "delta": chunk.content
                    })

        # 3. End text stream if it was started
        if text_started:
            yield format_sse({"type": "text-end", "id": text_stream_id})

        # 4. Send finish message
        yield format_sse({
            "type": "finish",
            "messageMetadata": {"finishReason": "stop"}
        })

        # 5. Send done marker
        yield "data: [DONE]\n\n"

    except Exception:
        traceback.print_exc()
        raise


def patch_response_with_headers(
    response: StreamingResponse,
    protocol: str = "data",
) -> StreamingResponse:
    """Apply the standard streaming headers expected by the Vercel AI SDK."""

    response.headers["x-vercel-ai-ui-message-stream"] = "v1"
    response.headers["Cache-Control"] = "no-cache"
    response.headers["Connection"] = "keep-alive"
    response.headers["X-Accel-Buffering"] = "no"

    if protocol:
        response.headers.setdefault("x-vercel-ai-protocol", protocol)

    return response
