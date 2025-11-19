import json
import traceback
import uuid
from typing import Any, Dict

from fastapi.responses import StreamingResponse


async def stream_langgraph_events(
    agent,
    agent_input: Dict[str, Any],
    protocol: str = "data",
):
    """
    Yield Server-Sent Events from LangGraph agent streaming in Vercel AI SDK protocol format.

    Args:
        agent: LangGraph agent instance
        agent_input: Input dictionary for the agent (e.g., {"messages": [...]})
        protocol: Protocol type for Vercel AI SDK (default: "data")
    """
    try:
        def format_sse(payload: dict) -> str:
            """Format payload as Server-Sent Event"""
            return f"data: {json.dumps(payload, separators=(',', ':'))}\n\n"

        message_id = f"msg-{uuid.uuid4().hex}"
        text_stream_id = "text-1"
        text_started = False
        text_finished = False
        tool_calls_started = set()  # Track which tool calls we've started

        # 1. Send start message
        yield format_sse({"type": "start", "messageId": message_id})

        # 2. Stream events from LangGraph using astream_events API
        async for event in agent.astream_events(
            agent_input,
            version="v2",  # Use v2 for better event structure
        ):
            event_type = event.get("event")
            event_name = event.get("name", "")
            event_data = event.get("data", {})

            # Handle text streaming from LLM
            if event_type == "on_chat_model_stream":
                chunk = event_data.get("chunk")
                if chunk and hasattr(chunk, "content") and chunk.content:
                    if not text_started:
                        yield format_sse({"type": "text-start", "id": text_stream_id})
                        text_started = True

                    yield format_sse({
                        "type": "text-delta",
                        "id": text_stream_id,
                        "delta": chunk.content
                    })

            # Handle tool calls - tool execution starts
            elif event_type == "on_tool_start":
                tool_name = event_name
                tool_input = event_data.get("input", {})
                run_id = event.get("run_id", str(uuid.uuid4()))

                # Only emit tool-input-start once per tool call
                if run_id not in tool_calls_started:
                    yield format_sse({
                        "type": "tool-input-start",
                        "toolCallId": run_id,
                        "toolName": tool_name,
                    })
                    tool_calls_started.add(run_id)

                # Emit tool input (LangGraph gives us complete args at once)
                yield format_sse({
                    "type": "tool-input-available",
                    "toolCallId": run_id,
                    "toolName": tool_name,
                    "input": tool_input,
                })

            # Handle tool results - tool execution completes
            elif event_type == "on_tool_end":
                run_id = event.get("run_id", str(uuid.uuid4()))
                tool_output = event_data.get("output")

                yield format_sse({
                    "type": "tool-output-available",
                    "toolCallId": run_id,
                    "output": tool_output,
                })

            # Handle tool errors
            elif event_type == "on_tool_error":
                run_id = event.get("run_id", str(uuid.uuid4()))
                error = event_data.get("error", "Unknown error")

                yield format_sse({
                    "type": "tool-output-error",
                    "toolCallId": run_id,
                    "errorText": str(error),
                })

        # 3. End text stream if it was started
        if text_started and not text_finished:
            yield format_sse({"type": "text-end", "id": text_stream_id})
            text_finished = True

        # 4. Send finish message
        finish_metadata: Dict[str, Any] = {
            "finishReason": "stop"
        }

        yield format_sse({"type": "finish", "messageMetadata": finish_metadata})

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
