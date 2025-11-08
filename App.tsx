
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type, FunctionDeclaration, Modality } from '@google/genai';
import type { Chat } from '@google/genai';
import type { Message } from './types';
import { Header } from './components/Header';
import { MessageList } from './components/MessageList';
import { ChatInput } from './components/ChatInput';

const API_KEY = process.env.API_KEY;
const CHAT_MODEL = 'gemini-2.5-pro';
const IMAGE_MODEL = 'gemini-2.5-flash-image';


let ai: GoogleGenAI;
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
}

// Function declaration for the tool to generate images
const generateImageFunctionDeclaration: FunctionDeclaration = {
    name: 'generateImage',
    parameters: {
      type: Type.OBJECT,
      description: 'Generates an image based on a user description.',
      properties: {
        prompt: {
          type: Type.STRING,
          description: 'A detailed description of the image to generate.',
        },
      },
      required: ['prompt'],
    },
};


const App: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!API_KEY) {
      setError("API_KEY is not configured. Please check your environment variables.");
      return;
    }
    
    const chatSession = ai.chats.create({
      model: CHAT_MODEL,
      config: {
        systemInstruction: 'You are Delimi AI, a friendly and helpful chatbot. Your responses should be informative and concise. If the user asks to generate, create, or draw an image, you must use the generateImage tool.',
        tools: [{functionDeclarations: [generateImageFunctionDeclaration]}],
      },
    });
    setChat(chatSession);

    // Initial message from the bot
    setMessages([
        { 
            role: 'model', 
            parts: [{ text: "Hello! I'm Delimi AI. I can answer your questions and generate images. How can I help you today?" }] 
        }
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSendMessage = async (userInput: string) => {
    if (!chat || isLoading || !ai) return;

    const userMessage: Message = { role: 'user', parts: [{ text: userInput }] };
    setMessages(prevMessages => [...prevMessages, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await chat.sendMessage({ message: userInput });
      
      if (response.functionCalls && response.functionCalls.length > 0) {
        // We only have one tool, so we can assume it's generateImage
        const fc = response.functionCalls[0];
        if (fc.name === 'generateImage') {
          const { prompt } = fc.args;

          if (typeof prompt !== 'string' || prompt.trim().length === 0) {
              throw new Error("Invalid prompt for image generation.");
          }

          const imageResponse = await ai.models.generateContent({
            model: IMAGE_MODEL,
            contents: { parts: [{ text: prompt }] },
            config: {
              responseModalities: [Modality.IMAGE],
            },
          });
          
          let base64ImageBytes: string | undefined;
          let mimeType: string | undefined;

          for (const part of imageResponse.candidates[0].content.parts) {
            if (part.inlineData) {
              base64ImageBytes = part.inlineData.data;
              mimeType = part.inlineData.mimeType;
              break; 
            }
          }

          if (base64ImageBytes && mimeType) {
            const imageMessage: Message = { 
              role: 'model', 
              parts: [{ 
                inlineData: { 
                  mimeType: mimeType,
                  data: base64ImageBytes
                } 
              }] 
            };
            setMessages(prev => [...prev, imageMessage]);
          } else {
            throw new Error("Image generation failed to return an image.");
          }
        }
      } else {
        const modelMessage: Message = { role: 'model', parts: [{ text: response.text }] };
        setMessages(prevMessages => [...prevMessages, modelMessage]);
      }
    } catch (err) {
      const errorMessage = "Sorry, I encountered an error. Please try again.";
      setError(errorMessage);
      const errorResponseMessage: Message = { role: 'model', parts: [{ text: errorMessage }] };
      setMessages(prevMessages => [...prevMessages, errorResponseMessage]);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen font-sans">
      <Header />
      {error && !API_KEY && (
          <div className="p-4 bg-red-100 text-red-700 text-center">
              <strong>Configuration Error:</strong> {error}
          </div>
      )}
      <MessageList messages={messages} isLoading={isLoading} />
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;
