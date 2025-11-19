"""
Chat API using LangGraph StateGraph with Vercel AI SDK streaming.

This demonstrates:
- StateGraph multi-node architecture
- Streaming adapter layer for Vercel AI SDK protocol
- Clean separation between graph logic and API layer
"""

import os
from typing import List
from pydantic import BaseModel
from dotenv import load_dotenv
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from utils.prompt import ClientMessage, convert_to_langchain_messages
from utils.stream import patch_response_with_headers, stream_langgraph_events
from app.agents.chat_graph import compiled_graph


load_dotenv(".env.local")

app = FastAPI(
    title="Chat with StateGraph",
    description="Simple chat using LangGraph StateGraph architecture",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default port
        "http://localhost:5174",  # Vite alternate port
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Request(BaseModel):
    messages: List[ClientMessage]


@app.post("/api/chat")
async def handle_chat_data(request: Request, protocol: str = Query('data')):
    """
    Chat endpoint using StateGraph.

    Demonstrates:
    - StateGraph architecture (simple single-node pattern)
    - Streaming via adapter layer (LangGraph events → SSE)
    - Vercel AI SDK protocol compatibility

    Args:
        request: Chat request with message history
        protocol: Vercel AI SDK protocol version (default: 'data')

    Returns:
        StreamingResponse with Server-Sent Events
    """
    # Convert Vercel AI SDK messages to LangChain format
    langchain_messages = convert_to_langchain_messages(request.messages)

    # Create graph input (stateless - no thread_id needed for now)
    graph_input = {"messages": langchain_messages}

    # Stream from StateGraph via adapter layer
    response = StreamingResponse(
        stream_langgraph_events(compiled_graph, graph_input, protocol),
        media_type="text/event-stream",
    )

    return patch_response_with_headers(response, protocol)


@app.get("/")
async def root():
    return {
        "message": "Chat API with StateGraph",
        "version": "2.0.0",
        "architecture": "LangGraph StateGraph",
        "nodes": ["chat"],
        "streaming": "enabled"
    }
