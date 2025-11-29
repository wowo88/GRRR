
import React, { useState, useRef, useEffect } from 'react';
import { RoadmapNode, ChatMessage, Language } from '../types';
import { streamChatResponse } from '../services/geminiService';
import { X, Send, Bot } from 'lucide-react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown'; 

interface AICoachModalProps {
  node: RoadmapNode;
  onClose: () => void;
  onUpdateNode: (node: RoadmapNode) => void;
  language: Language;
}

export const AICoachModal: React.FC<AICoachModalProps> = ({ node, onClose, onUpdateNode, language }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<ChatMessage[]>(node.chatHistory || []);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentStreamText, setCurrentStreamText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, currentStreamText]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userText = input;
    setInput('');
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: userText,
      timestamp: Date.now()
    };

    const newHistory = [...history, userMsg];
    setHistory(newHistory);
    setIsStreaming(true);
    setCurrentStreamText('');

    try {
      let fullResponse = '';
      const stream = streamChatResponse(node, userText, history, language);
      
      for await (const chunk of stream) {
        if (chunk) {
           fullResponse += chunk;
           setCurrentStreamText(fullResponse);
        }
      }

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: fullResponse,
        timestamp: Date.now()
      };

      const finalHistory = [...newHistory, aiMsg];
      setHistory(finalHistory);
      onUpdateNode({ ...node, chatHistory: finalHistory });

    } catch (err) {
      console.error("Stream error", err);
    } finally {
      setIsStreaming(false);
      setCurrentStreamText('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl flex flex-col h-[80vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="relative">
                <div className="bg-indigo-100 p-2 rounded-full">
                    <Bot className="w-5 h-5 text-indigo-600" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
            </div>
            <div>
                <h3 className="font-bold text-slate-800">AI Coach Live</h3>
                <p className="text-xs text-slate-500 truncate max-w-[200px]">{node.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 bg-slate-50 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Area */}
        <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50">
          {history.length === 0 && (
             <div className="flex flex-col items-center justify-center h-full text-slate-400 text-sm space-y-2">
                <Bot className="w-8 h-8 opacity-20" />
                <p>I'm ready to help you conquer this step.</p>
             </div>
          )}
          
          {history.map((msg) => (
            <div 
                key={msg.id} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
                <div 
                    className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                        msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-br-none' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                    }`}
                >
                    {msg.text}
                </div>
            </div>
          ))}

          {/* Streaming Bubble */}
          {isStreaming && currentStreamText && (
            <div className="flex justify-start">
                 <div className="max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm">
                    {currentStreamText}
                    <span className="inline-block w-1.5 h-4 ml-1 bg-indigo-500 animate-pulse align-middle"></span>
                 </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-100 bg-white rounded-b-2xl">
          <div className="relative flex items-center">
            <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for advice or clarification..."
                className="w-full bg-slate-100 border-transparent focus:bg-white focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 rounded-xl py-3 pl-4 pr-12 outline-none transition-all"
                autoFocus
            />
            <button 
                type="submit" 
                disabled={!input.trim() || isStreaming}
                className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
                <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
