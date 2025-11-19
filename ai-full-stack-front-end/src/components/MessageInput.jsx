import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"

const MessageInput = () => {

    const [input, setInput] = useState("");


    const handleInputChange = (e) => {
        setInput(e.target.value);
    }

    const handleSubmit = async () => {
        try {
            const response = await fetch("http://localhost:8000/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: input }),
            });
            const data = await response.json();
            console.log("Response:", data);
            setInput("");
        } catch (error) {
            console.error("Error submitting data:", error);
        }
    }


    return (
        <div className="mt-10">
            <Textarea value={input} onChange={handleInputChange} className="w-full" placeholder="What is on your mind?" />
            <div className="mt-4 flex gap-x-2">
                <Button type="button" onClick={handleSubmit}>Send</Button>
            </div>
        </div>)
}

export default MessageInput;