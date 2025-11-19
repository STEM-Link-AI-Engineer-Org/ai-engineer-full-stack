import { useEffect, useState } from "react"
import MessageInput from "./components/MessageInput"

function App() {

  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);

  console.log(messages);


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
        <MessageInput />
      </div>
    </div>
  )
}

export default App
