import os
from typing import List
from pydantic import BaseModel
from dotenv import load_dotenv
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent
from utils.prompt import ClientMessage, convert_to_langchain_messages
from utils.stream import patch_response_with_headers, stream_langgraph_events
from utils.tools import AVAILABLE_TOOLS


load_dotenv(".env.local")

app = FastAPI()

# Initialize LangChain model and LangGraph agent at startup
llm = ChatOpenAI(
    model="gpt-4o",
    api_key=os.getenv("OPENAI_API_KEY"),
    streaming=True,
    temperature=0,
)

agent = create_react_agent(llm, AVAILABLE_TOOLS)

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
    messages = request.messages
    langchain_messages = convert_to_langchain_messages(messages)

    # Create agent input
    agent_input = {"messages": langchain_messages}

    response = StreamingResponse(
        stream_langgraph_events(agent, agent_input, protocol),
        media_type="text/event-stream",
    )
    return patch_response_with_headers(response, protocol)
