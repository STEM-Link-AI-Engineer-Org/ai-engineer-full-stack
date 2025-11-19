from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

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
    messages.append(data.message)
    return {"messages": messages}
