# AI Full Stack Back-End

A FastAPI-based streaming chat API that integrates directly with OpenAI's GPT-4o model. This backend supports Server-Sent Events (SSE) for streaming responses and includes tool calling capabilities.

## Features

- **Streaming Chat API** using Server-Sent Events (SSE)
- **Direct OpenAI GPT-4o Integration** using your own API key
- **Tool Calling Support** (includes weather API example)
- **FastAPI Framework** for high performance
- **Pydantic Models** for request/response validation

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- OpenAI API key (get one at [platform.openai.com](https://platform.openai.com/api-keys))

## Getting Started

### 1. Clone and Navigate

```bash
cd ai-full-stack-back-end
```

### 2. Set Up Virtual Environment

```bash
# Create virtual environment
python3 -m venv .venv

# Activate virtual environment
source .venv/bin/activate  # On macOS/Linux
# OR
.venv\Scripts\activate     # On Windows
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Edit the `.env.local` file in the project root and add your OpenAI API key:

```bash
# OpenAI Configuration
# Get your API key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-your-actual-openai-api-key-here
```

**Important:** Replace `your-actual-openai-api-key-here` with your real OpenAI API key.

### 5. Run the Application

```bash
# Development mode with auto-reload
uvicorn index:app --reload

# Production mode
uvicorn index:app --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

## Project Structure

```
ai-full-stack-back-end/
├── index.py              # Main FastAPI application
├── utils/
│   ├── __init__.py
│   ├── attachment.py     # Pydantic models for attachments
│   ├── prompt.py         # Message conversion logic
│   ├── stream.py         # Streaming response handling
│   └── tools.py          # Tool definitions (weather API)
├── requirements.txt      # Python dependencies
├── .env.local           # Environment variables (not in git)
├── .gitignore           # Git ignore rules
└── README.md            # This file
```

## API Endpoints

### POST `/api/chat`

Streaming chat endpoint that accepts messages and returns AI responses.

**Request Body:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hello, how are you?"
    }
  ]
}
```

**Response:**
- Content-Type: `text/event-stream`
- Streams responses in SSE format compatible with Vercel AI SDK

## Available Tools

The API includes the following tools that the AI can call:

- **get_weather**: Fetches current weather for a given location using wttr.in API

## Development

### Adding New Tools

1. Define your tool in `utils/tools.py`:
```python
def your_tool_function():
    # Implementation
    pass

# Add to available_tools list
available_tools = [get_weather, your_tool_function]
```

2. The tool will automatically be available to the AI model

### Running Tests

```bash
# Install testing dependencies first
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

## Deactivating Virtual Environment

When you're done working:

```bash
deactivate
```

## Dependencies

- **fastapi** - Modern web framework
- **uvicorn** - ASGI server
- **pydantic** - Data validation
- **openai** - OpenAI API client
- **requests** - HTTP library
- **python-dotenv** - Environment variable management

## Troubleshooting

### Virtual Environment Issues

If you have issues activating the virtual environment:
```bash
# Recreate it
rm -rf .venv
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Missing Dependencies

```bash
pip install --upgrade -r requirements.txt
```

### Port Already in Use

```bash
# Use a different port
uvicorn index:app --port 8001
```

## Deployment

This application can be deployed to any platform that supports Python ASGI applications, such as:

- **Railway** - Easy Python deployment
- **Render** - Supports FastAPI applications
- **AWS EC2** - Full control over infrastructure
- **Google Cloud Run** - Containerized deployments
- **DigitalOcean App Platform** - Simple deployment

Make sure to set the `OPENAI_API_KEY` environment variable in your deployment platform's settings.

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
