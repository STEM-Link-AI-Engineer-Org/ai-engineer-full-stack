import { useState, useCallback } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { nanoid } from 'nanoid';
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
import {
  Tool,
  ToolHeader,
  ToolContent,
  ToolInput,
  ToolOutput,
} from '@/components/ai-elements/tool';
import { Suggestions, Suggestion } from '@/components/ai-elements/suggestion';
import { TravelRequirements } from '@/components/travel/TravelRequirements';
import { TravelItinerary } from '@/components/travel/TravelItinerary';
import { TravelBookings } from '@/components/travel/TravelBookings';

function App() {
  const [input, setInput] = useState('');
  const [threadId] = useState(() => nanoid());
  const [isInterrupted, setIsInterrupted] = useState(false);
  const [interruptMessage, setInterruptMessage] = useState('');

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: 'http://localhost:8585/travel-system/chat',
    }),
    body: {
      thread_id: threadId,
      resume: isInterrupted,
    },
    onFinish: useCallback(({ message, messageMetadata }) => {
      // Check if this is an interrupt
      if (messageMetadata?.interrupt) {
        setIsInterrupted(true);
        setInterruptMessage(messageMetadata.interruptMessage || '');
      } else {
        setIsInterrupted(false);
        setInterruptMessage('');
      }
      // Note: Structured data now comes as data-* message parts,
      // handled directly in renderMessagePart
    }, []),
  });

  console.log(messages);

  const handleSubmit = (message) => {
    if (!message.text || !message.text.trim()) {
      return;
    }

    sendMessage({
      text: message.text.trim()
    });

    setInput('');
  };

  const handleSuggestionClick = (suggestion) => {
    sendMessage({ text: suggestion });
  };

  const renderMessagePart = (part, index, messageId) => {
    // Render text parts
    if (part.type === 'text') {
      return (
        <Message key={`${messageId}-${index}`} from="assistant">
          <MessageContent>
            <MessageResponse>
              {part.text}
            </MessageResponse>
          </MessageContent>
        </Message>
      );
    }

    // Render tool calls
    if (part.type?.startsWith('tool-')) {
      const toolName = part.type.slice(5); // Remove 'tool-' prefix
      return (
        <Tool key={`${messageId}-${index}`}>
          <ToolHeader
            title={toolName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            type={part.type}
            state={part.state}
          />
          <ToolContent>
            {part.input && <ToolInput input={part.input} />}
            {part.output && <ToolOutput output={part.output} />}
            {part.error && <ToolOutput errorText={part.error} />}
          </ToolContent>
        </Tool>
      );
    }

    // Render custom data parts (Vercel protocol compliant)
    if (part.type?.startsWith('data-')) {
      const dataType = part.type.slice(5); // Remove 'data-' prefix

      if (dataType === 'requirements' && part.data) {
        return (
          <div key={`${messageId}-${index}`} className="my-4">
            <TravelRequirements requirements={part.data} />
          </div>
        );
      }

      if (dataType === 'itinerary' && part.data) {
        return (
          <div key={`${messageId}-${index}`} className="my-4">
            <TravelItinerary itinerary={part.data} />
          </div>
        );
      }

      if (dataType === 'bookings' && part.data) {
        return (
          <div key={`${messageId}-${index}`} className="my-4">
            <TravelBookings bookings={part.data} />
          </div>
        );
      }
    }

    return null;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 relative size-full h-screen">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Multi-Agent Travel Planner</h1>
          <p className="text-sm text-muted-foreground">
            Powered by AI agents for requirements, planning, and booking
          </p>
        </div>

        {/* Conversation Area */}
        <Conversation className="flex-1">
          <ConversationContent>
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-6">
                <div className="text-center space-y-2">
                  <h2 className="text-xl font-semibold">Plan Your Perfect Trip</h2>
                  <p className="text-muted-foreground">
                    Tell me where you'd like to go and I'll help you plan everything
                  </p>
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div key={message.id}>
                {message.role === 'user' ? (
                  <Message from="user">
                    <MessageContent>
                      <MessageResponse>
                        {message.parts.find(p => p.type === 'text')?.text || message.content}
                      </MessageResponse>
                    </MessageContent>
                  </Message>
                ) : (
                  message.parts.map((part, i) => renderMessagePart(part, i, message.id))
                )}
              </div>
            ))}

            {/* Loading State */}
            {status === 'submitted' && (
              <Message from="assistant">
                <MessageContent>
                  <div className="flex items-center gap-2">
                    <Loader />
                    <span className="text-sm text-muted-foreground">
                      {isInterrupted ? 'Processing your response...' : 'Thinking...'}
                    </span>
                  </div>
                </MessageContent>
              </Message>
            )}
          </ConversationContent>

          {/* Scroll to Bottom Button */}
          <ConversationScrollButton />
        </Conversation>

        {/* Suggestions (only show when no messages) */}
        {messages.length === 0 && (
          <Suggestions className="mb-4">
            <Suggestion
              onClick={() => handleSuggestionClick('I want to plan a trip to Seoul from Tokyo')}
              suggestion="Plan a trip to Seoul from Tokyo"
            />
            <Suggestion
              onClick={() => handleSuggestionClick('Find me a beach vacation in Thailand')}
              suggestion="Beach vacation in Thailand"
            />
            <Suggestion
              onClick={() => handleSuggestionClick('I need a business trip to Singapore next month')}
              suggestion="Business trip to Singapore"
            />
          </Suggestions>
        )}

        {/* Input Area */}
        <PromptInput onSubmit={handleSubmit} className="mt-4">
          {/* Textarea */}
          <PromptInputBody>
            <PromptInputTextarea
              onChange={(e) => setInput(e.target.value)}
              value={input}
              placeholder={
                isInterrupted
                  ? interruptMessage || 'Please provide the requested information...'
                  : 'Where would you like to go?'
              }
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
