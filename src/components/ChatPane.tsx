import { useEffect, useRef } from 'react';
import { Message } from './ChatCanvas';
import { FileText, Image, Loader2, Mic } from 'lucide-react';
import { motion } from 'motion/react';

interface ChatPaneProps {
  messages: Message[];
  isProcessing: boolean;
  darkMode?: boolean;
}

export function ChatPane({ messages, isProcessing, darkMode = false }: ChatPaneProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className={`flex-1 overflow-y-auto p-6 space-y-4 transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}>
      {messages.map((message) => (
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[80%] rounded-2xl px-4 py-3 ${
              message.type === 'user'
                ? 'bg-[#007AFF] text-white'
                : message.type === 'system'
                ? darkMode
                  ? 'bg-[#3A2F1E] text-[#FF9F0A] border border-[#5C4A2A]'
                  : 'bg-[#FFF8ED] text-[#FF9500] border border-[#FFD19A]'
                : darkMode
                ? 'bg-[#2C2C2E] text-white'
                : 'bg-[#F2F2F7] text-[#1C1C1E]'
            }`}
          >
            {message.attachment && (
              <div className={`mb-2 flex items-center gap-2 pb-2 border-b ${message.type === 'user' ? 'border-white/20' : darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                {message.attachment.type === 'file' ? (
                  <FileText className="w-4 h-4" />
                ) : message.attachment.type === 'audio' ? (
                  <Mic className="w-4 h-4" />
                ) : (
                  <Image className="w-4 h-4" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{message.attachment.name}</p>
                  <p className="text-xs opacity-70">{message.attachment.size}</p>
                </div>
              </div>
            )}
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            <p
              className={`text-xs mt-1.5 ${
                message.type === 'user' 
                  ? 'text-blue-100' 
                  : darkMode 
                    ? 'text-[#8E8E93]' 
                    : 'text-slate-500'
              }`}
            >
              {message.timestamp.toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </motion.div>
      ))}
      
      {isProcessing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-start"
        >
          <div className={`rounded-2xl px-4 py-3 flex items-center gap-2 ${darkMode ? 'bg-[#2C2C2E]' : 'bg-slate-100'}`}>
            <Loader2 className={`w-4 h-4 animate-spin ${darkMode ? 'text-white' : 'text-slate-600'}`} />
            <span className={`text-sm ${darkMode ? 'text-white' : 'text-slate-600'}`}>AI 正在思考...</span>
          </div>
        </motion.div>
      )}
      
      <div ref={messagesEndRef} />
    </div>
  );
}
