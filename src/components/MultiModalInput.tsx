import { useEffect, useRef, useState } from 'react';
import { Send, Paperclip, Mic, Camera } from 'lucide-react';
import { motion } from 'motion/react';

interface MultiModalInputProps {
  onSend: (content: string, files?: File[]) => void;
  disabled?: boolean;
  darkMode?: boolean;
}

export function MultiModalInput({ onSend, disabled, darkMode = false }: MultiModalInputProps) {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const files = fileInputRef.current?.files ? Array.from(fileInputRef.current.files) : [];
    if (input.trim() || files.length > 0) {
      onSend(input.trim(), files.length > 0 ? files : undefined);
      setInput('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      onSend('', files);
      e.target.value = '';
    }
  };

  const toggleRecording = async () => {
    if (disabled) return;

    if (isRecording) {
      recorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      // fallback: open audio file picker
      audioInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const file = new File([blob], `录音-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.webm`, {
          type: blob.type,
        });
        onSend('', [file]);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      // fallback: open audio file picker
      audioInputRef.current?.click();
    }
  };

  useEffect(() => {
    return () => {
      try {
        recorderRef.current?.stop();
      } catch {}
    };
  }, []);

  return (
    <div className={`border-t p-4 transition-colors ${darkMode ? 'border-[#3A3A3C] bg-[#1C1C1E]' : 'border-[#E5E5EA] bg-white'}`}>
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        {/* File Upload */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          multiple
          accept=".pdf,.doc,.docx,.txt,image/*,audio/*"
        />
        <input
          ref={imageInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
          multiple
        />
        <input
          ref={audioInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          accept="audio/*"
          multiple
        />
        
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className={`p-2.5 rounded-xl transition-colors disabled:opacity-50 active:scale-95 ${
            darkMode 
              ? 'hover:bg-[#3A3A3C] text-[#AEAEB2]' 
              : 'hover:bg-[#F2F2F7] text-[#8E8E93]'
          }`}
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="输入您的法律问题，或上传合同文件..."
            disabled={disabled}
            rows={1}
            className={`w-full px-4 py-3 border-none rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-[#007AFF] disabled:opacity-50 transition-colors ${
              darkMode 
                ? 'bg-[#2C2C2E] text-white placeholder:text-[#8E8E93]' 
                : 'bg-[#F2F2F7] text-[#1C1C1E] placeholder:text-[#8E8E93]'
            }`}
            style={{ minHeight: '48px', maxHeight: '120px' }}
          />
        </div>

        {/* Voice & Camera */}
        <motion.button
          type="button"
          onClick={toggleRecording}
          disabled={disabled}
          whileTap={{ scale: 0.95 }}
          className={`p-2.5 rounded-xl transition-colors disabled:opacity-50 ${
            isRecording
              ? 'bg-[#FF3B30] text-white'
              : darkMode
                ? 'hover:bg-[#3A3A3C] text-[#AEAEB2]'
                : 'hover:bg-[#F2F2F7] text-[#8E8E93]'
          }`}
        >
          <Mic className="w-5 h-5" />
        </motion.button>

        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          disabled={disabled}
          className={`p-2.5 rounded-xl transition-colors disabled:opacity-50 active:scale-95 ${
            darkMode 
              ? 'hover:bg-[#3A3A3C] text-[#AEAEB2]' 
              : 'hover:bg-[#F2F2F7] text-[#8E8E93]'
          }`}
        >
          <Camera className="w-5 h-5" />
        </button>

        {/* Send Button */}
        <motion.button
          type="submit"
          disabled={disabled || (!input.trim() && !(fileInputRef.current?.files?.length && fileInputRef.current.files.length > 0))}
          whileTap={{ scale: 0.95 }}
          className="p-2.5 bg-[#007AFF] text-white rounded-xl hover:bg-[#0051D5] transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
        >
          <Send className="w-5 h-5" />
        </motion.button>
      </form>

      <div className={`mt-2 flex items-center gap-2 text-xs ${darkMode ? 'text-[#636366]' : 'text-[#8E8E93]'}`}>
        <div className="w-1.5 h-1.5 bg-[#34C759] rounded-full"></div>
        <span>支持多模态输入：文本 / 语音 / 图片 / 文件</span>
      </div>
    </div>
  );
}
