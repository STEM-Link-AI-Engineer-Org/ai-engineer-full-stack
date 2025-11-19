from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv(".env")

app = FastAPI()

# Initialize OpenAI via LangChain
llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    temperature=0.7,
    api_key=os.getenv("OPENAI_API_KEY")
)

class MessageRequest(BaseModel):
    message: str

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

messages = []

@app.get("/api/chat")
async def get_chat():
    return {"messages": messages}

@app.post("/api/chat")
async def post_chat(data: MessageRequest):
    # Add user message to history
    user_message = {"role": "user", "content": data.message}
    messages.append(user_message)

    # Generate assistant response using LangChain + OpenAI
    try:
        response = llm.invoke(data.message)
        assistant_message = {"role": "assistant", "content": response.content}
        messages.append(assistant_message)
    except Exception as e:
        print(f"Error calling OpenAI: {e}")
        assistant_message = {"role": "assistant", "content": "Sorry, I encountered an error."}
        messages.append(assistant_message)

    return {"message": assistant_message["content"]}
