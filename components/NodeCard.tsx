
import React, { useState, useRef, useEffect } from 'react';
import { RoadmapNode, NodeStatus, ChatMessage, Language } from '../types';
import { 
  Check, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle, 
  Send, 
  Sparkles, 
  CornerDownRight,
  Loader2,
  CornerDownLeft
} from 'lucide-react';
import { streamChatResponse } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { getTrans } from '../translations';

interface NodeCardProps {
  node: RoadmapNode;
  index: number;
  onUpdate: (node: RoadmapNode) => void;
  isProcessing: boolean;
  onFail: (id: string) => void;
  language: Language;
}

export const NodeCard: React.FC<NodeCardProps> = ({ node, index, onUpdate, isProcessing, onFail, language }) => {
  const [isExpanded, setIsExpanded] = useState(node.isExpanded || index === 0);
  const [chatInput, setChatInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamBuffer, setStreamBuffer] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const t = getTrans(language);

  // Scroll chat to bottom on update
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [node.chatHistory, streamBuffer, isExpanded]);

  const isCompleted = node.status === NodeStatus.COMPLETED;

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isStreaming) return;

    const userText = chatInput;
    setChatInput('');
    
    // Optimistic update
    const newHistory: ChatMessage[] = [
      ...node.chatHistory,
      { id: Date.now().toString(), role: 'user', text: userText, timestamp: Date.now() }
    ];
    
    onUpdate({ ...node, chatHistory: newHistory });
    setIsStreaming(true);
    setStreamBuffer('');

    try {
      const stream = streamChatResponse(node, userText, newHistory, language);
      let fullResponse = '';
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setStreamBuffer(fullResponse);
      }

      onUpdate({
        ...node,
        chatHistory: [
          ...newHistory,
          { id: (Date.now() + 1).toString(), role: 'model', text: fullResponse, timestamp: Date.now() }
        ]
      });
    } catch (error) {
      toast.error("Connection issue. Please try again.");
    } finally {
      setIsStreaming(false);
      setStreamBuffer('');
    }
  };

  return (
    <motion.div 
      layout 
      className={clsx(
        "group relative overflow-hidden transition-all duration-500 ease-out",
        "rounded-3xl border shadow-sm",
        isCompleted ? "bg-slate-50/80 border-slate-200 opacity-90" : "bg-white border-slate-200/60 shadow-xl shadow-slate-200/40"
      )}
    >
      {/* Processing Overlay */}
      {isProcessing && (
        <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-2" />
            <span className="text-sm font-medium text-slate-600">{t.adaptingStrategy}</span>
        </div>
      )}

      {/* Card Header */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-6 cursor-pointer select-none flex items-start gap-4"
      >
        <div className={clsx(
          "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
          isCompleted ? "bg-green-500 text-white scale-100" : "bg-slate-100 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500"
        )}>
          {isCompleted ? <Check className="w-5 h-5" /> : <span className="font-bold text-sm">{index + 1}</span>}
        </div>

        <div className="flex-grow pt-1">
          <div className="flex justify-between items-start">
            <h3 className={clsx(
              "text-lg font-semibold leading-tight transition-colors",
              isCompleted ? "text-slate-500 line-through decoration-slate-300" : "text-slate-900"
            )}>
              {node.title}
            </h3>
            <div className="text-slate-400 mx-2">
              {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </div>
          
          <div className="flex items-center gap-3 mt-2 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
              <Clock className="w-3 h-3" /> {node.durationEstimate}
            </span>
            {node.chatHistory.length > 0 && (
               <span className="flex items-center gap-1 text-indigo-500">
                 <Sparkles className="w-3 h-3" /> {node.chatHistory.length} {t.msgs}
               </span>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className={`px-6 pb-6 pt-0 space-y-6 ${language === 'he' ? 'pr-14' : 'pl-14'}`}>
              
              {/* Description & Details */}
              <div className="space-y-4">
                <p className="text-slate-600 text-sm leading-relaxed">
                  {node.description}
                </p>
                
                <div className="flex flex-wrap gap-2">
                    {node.deliverables.slice(0, 2).map((d, i) => (
                        <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                           {language === 'he' ? <CornerDownLeft className="w-3 h-3 ml-1" /> : <CornerDownRight className="w-3 h-3 mr-1" />} 
                           {d}
                        </span>
                    ))}
                </div>
              </div>

              {/* Actions Area */}
              <div className="flex items-center gap-3">
                 {!isCompleted ? (
                     <button 
                        onClick={(e) => { e.stopPropagation(); onUpdate({ ...node, status: NodeStatus.COMPLETED }); }}
                        className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-3 px-4 rounded-xl text-sm font-medium transition-all active:scale-95 shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2"
                     >
                        {t.completeStep}
                     </button>
                 ) : (
                    <button 
                        onClick={(e) => { e.stopPropagation(); onUpdate({ ...node, status: NodeStatus.IN_PROGRESS }); }}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 py-3 px-4 rounded-xl text-sm font-medium transition-all"
                     >
                        {t.undoCompletion}
                     </button>
                 )}

                 {!isCompleted && (
                     <button 
                        onClick={(e) => { e.stopPropagation(); onFail(node.id); }}
                        className="px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-100 hover:bg-red-50 transition-all active:scale-95"
                        title={t.stuck}
                     >
                        <AlertTriangle className="w-5 h-5" />
                     </button>
                 )}
              </div>

              {/* Embedded Chat Interface (iMessage Style) */}
              <div className="bg-slate-50/50 rounded-2xl border border-slate-100 overflow-hidden mt-4">
                <div 
                    ref={chatContainerRef}
                    className="max-h-[300px] min-h-[120px] overflow-y-auto p-4 space-y-4 scroll-smooth"
                >
                    {node.chatHistory.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-xs">
                            <Sparkles className="w-6 h-6 mx-auto mb-2 opacity-50" />
                            <p>{t.messageCoach}</p>
                        </div>
                    ) : (
                        node.chatHistory.map((msg) => (
                            <div key={msg.id} className={clsx("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                                <div className={clsx(
                                    "max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm",
                                    msg.role === 'user' 
                                        ? "bg-blue-600 text-white rounded-br-sm" 
                                        : "bg-white border border-slate-200 text-slate-700 rounded-bl-sm"
                                )}>
                                    {msg.text}
                                </div>
                            </div>
                        ))
                    )}
                    
                    {isStreaming && (
                        <div className="flex justify-start">
                             <div className="max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-sm">
                                {streamBuffer}
                                <span className="inline-block w-1.5 h-4 mx-1 bg-blue-400 animate-pulse align-middle rounded-full"></span>
                             </div>
                        </div>
                    )}
                </div>
                
                {/* Input Area */}
                <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
                    <input 
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={t.messageCoach}
                        className="flex-grow bg-slate-100 text-slate-800 placeholder-slate-400 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                    <button 
                        type="submit" 
                        disabled={!chatInput.trim() || isStreaming}
                        className={`p-2.5 bg-blue-600 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-600/20 ${language === 'he' ? 'rotate-180' : ''}`}
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
