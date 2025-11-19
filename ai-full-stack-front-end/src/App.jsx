import { useEffect, useState } from "react"
import MessageInput from "./components/MessageInput"

function App() {

  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:8000/api/chat", {
          method: "GET",
        });
        const data = await response.json();
        setMessages(data.messages);
      } catch (error) {
        console.error("Error fetching data:", error);
        setIsError(true);
        setError(error);  
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);



  return (
    <div className="h-screen">
      <div className="py-40 px-20">
        <h1 className="text-6xl font-bold">Hello, Manupa</h1>
        <div className="flex flex-col gap-y-4 h-96 overflow-y-scroll">
          {messages.map((message, index) => (
            <div key={index} className="flex flex-col">
              <p className="text-sm">{message.role}</p>
              <p className="text-sm">{message.content}</p>
            </div>
          ))}
        </div>
        <MessageInput />
      </div>
    </div>
  )
}

export default App
