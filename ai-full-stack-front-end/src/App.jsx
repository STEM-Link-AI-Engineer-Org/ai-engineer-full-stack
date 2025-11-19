import { useEffect, useState } from "react"
import MessageInput from "./components/MessageInput"

function App() {

  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMessages = async () => {
      const response = await fetch("http://localhost:8000/api/chat");
      const data = await response.json();
      setMessages(data.messages);
    }
    fetchMessages();
  },[messages])

  const handleAddMessage = (message) => {
    setMessages([...messages, message]);
  }

  const handleSetMessages = (messages) => {
    setMessages(messages);
  }

  return (
    <div className="h-screen">
      <div className="py-40 px-20">
        <h1 className="text-6xl font-bold">Hello, Manupa</h1>
        <div className="flex flex-col gap-y-4 h-96 overflow-y-scroll">
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex flex-col max-w-[70%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}>
                <p className="text-sm">{message.content}</p>
              </div>
            </div>
          ))}
        </div>
        <MessageInput messages={messages} handleSetMessages={handleSetMessages} handleAddMessage={handleAddMessage}/>
      </div>
    </div>
  )
}

export default App
