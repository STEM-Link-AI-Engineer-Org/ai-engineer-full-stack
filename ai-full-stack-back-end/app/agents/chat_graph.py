"""
Simple StateGraph for chat with a single node.

Demonstrates the StateGraph pattern in its simplest form:
- Single chat node that handles LLM interaction
- Shows StateGraph architecture without unnecessary complexity

This is the foundation that can be extended with more nodes later
(e.g., RAG retrieval, fact-checking, response formatting, etc.)
"""

import os
from langgraph.graph import StateGraph, MessagesState, START, END
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv

load_dotenv(".env.local")


# Initialize LLM
llm = ChatOpenAI(
    model="gpt-4o",
    api_key=os.getenv("OPENAI_API_KEY"),
    streaming=True,
    temperature=0.7,
)


class ChatGraphState(MessagesState):
    """
    Simple state - just messages.
    MessagesState provides a 'messages' list automatically.
    """
    pass


def chat_node(state: ChatGraphState):
    """
    Main chat node - calls LLM and returns response.

    This single node demonstrates:
    - How StateGraph nodes work
    - How state flows through the graph
    - How to integrate LLMs with StateGraph

    Future extensions could add more nodes for:
    - RAG retrieval before chat
    - Fact-checking after chat
    - Response formatting
    - Content moderation
    """
    response = llm.invoke(state["messages"])
    return {"messages": [response]}


# Build the StateGraph
graph = StateGraph(ChatGraphState)

# Add single node
graph.add_node("chat", chat_node)

# Define simple flow: START → chat → END
graph.add_edge(START, "chat")
graph.add_edge("chat", END)

# Compile (no checkpointing - keeping it stateless)
compiled_graph = graph.compile()
