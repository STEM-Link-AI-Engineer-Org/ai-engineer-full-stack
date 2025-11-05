import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

function App() {

  return (
    <div className="h-screen">
      <div className="py-40 px-20">
        <h1 className="text-6xl font-bold">Hello, Manupa</h1>
        <div className="mt-10">
        <Textarea className="w-full"  placeholder="What is on your mind?" />
        <div className="mt-4">
          <Button>Send</Button>
        </div>
        </div>
      </div>
    </div>
  )
}

export default App
