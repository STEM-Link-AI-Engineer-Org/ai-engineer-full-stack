import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import {
  Message,
  MessageContent,
  MessageResponse,
} from '@/components/ai-elements/message';
import {
  PromptInput,
  PromptInputBody,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
} from '@/components/ai-elements/prompt-input';
import { Loader } from '@/components/ai-elements/loader';

function App() {
  const [input, setInput] = useState('');

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: 'http://localhost:8000/api/chat',
    }),
  });

  const handleSubmit = (message) => {
    if (!message.text || !message.text.trim()) {
      return;
    }

    sendMessage({
      text: message.text.trim()
    });

    setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 relative size-full h-screen">
      <div className="flex flex-col h-full">
        {/* Conversation Area */}
        <Conversation className="h-full">
          <ConversationContent>
            {messages.map((message) => (
              <div key={message.id}>
                {/* Message Parts - Text Only */}
                {message.parts.map((part, i) => {
                  if (part.type === 'text') {
                    return (
                      <Message key={`${message.id}-${i}`} from={message.role}>
                        <MessageContent>
                          <MessageResponse>
                            {part.text}
                          </MessageResponse>
                        </MessageContent>
                      </Message>
                    );
                  }
                  return null;
                })}
              </div>
            ))}

            {/* Loading State */}
            {status === 'submitted' && <Loader />}
          </ConversationContent>

          {/* Scroll to Bottom Button */}
          <ConversationScrollButton />
        </Conversation>

        {/* Input Area */}
        <PromptInput onSubmit={handleSubmit} className="mt-4">
          {/* Textarea */}
          <PromptInputBody>
            <PromptInputTextarea
              onChange={(e) => setInput(e.target.value)}
              value={input}
              placeholder="What is on your mind?"
            />
          </PromptInputBody>

          {/* Footer with Submit Button */}
          <PromptInputFooter>
            <PromptInputSubmit
              disabled={!input}
              status={status}
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}

export default App;
