import { useState, useEffect, useRef } from 'react';
import { X, Send, Activity, Sparkles, Trophy } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface IdolCoachChatProps {
  onClose: () => void;
}

export function IdolCoachChat({ onClose }: IdolCoachChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'Сайн уу Төгөлдөр! Волейболын талбайн шилдэг тоглогч болоход бэлэн үү? Техник, бэлтгэл, тоглолтын тактик эсвэл спортлог урам зоригийн талаар юуг ярилцмаар байна?',
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const starterQuestions = [
    '🏐 Довтолгооны цохилтыг хэрхэн илүү хүчтэй болгох вэ?',
    '⚡️ Хамгаалалт болон бөмбөг авалтаа яаж сайжруулах уэ?',
    '🏆 Тэмцээний өмнөх сэтгэл зүйг хэрхэн бэлдэх вэ?',
    '💪 Сүүрэлтийн өндөр болон хурдыг хэрхэн нэмэгдүүлэх вэ?',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input.trim();
    if (!text || loading) return;

    if (!textToSend) setInput('');

    const newMessages = [...messages, { role: 'user', text } as Message];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch('/api/chat/idol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages, // Send accumulated history
        }),
      });

      if (!response.ok) {
        throw new Error('API server returned error status');
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'model', text: data.text || 'Хариулт авахад алдаа гарлаа. Дахин оролдоно уу.' }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Уучлаарай, холболт тогтооход алдаа гарлаа. Сүлжээгээ шалгана уу.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="liquid-glass border border-white/20 w-full max-w-lg rounded-2xl overflow-hidden flex flex-col h-[600px] shadow-2xl transition-all">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/30">
              <Trophy className="w-5 h-5 text-yellow-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-lg">🤖 Шүтээн Дасгалжуулагч</h3>
                <Sparkles className="w-4 h-4 text-yellow-400" />
              </div>
              <p className="text-[11px] text-gray-400">Volleyball Idol & Mentor Coach</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-white text-black font-medium rounded-tr-none shadow-md'
                    : 'liquid-glass border border-white/10 text-gray-200 rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="liquid-glass border border-white/10 text-gray-400 rounded-2xl rounded-tl-none px-4 py-3 text-xs flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 animate-spin text-yellow-400" />
                Дасгалжуулагч бичиж байна...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested / Starter prompts */}
        {messages.length === 1 && (
          <div className="px-6 py-2 border-t border-white/5 space-y-2">
            <p className="text-[11px] text-gray-500 font-medium">Санал болгох асуултууд:</p>
            <div className="flex flex-col gap-1.5">
              {starterQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="text-left text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 transition-colors text-gray-300 hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 border-t border-white/10 bg-white/5 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Дасгалжуулагчаасаа асуух зүйлээ бичнэ үү..."
            className="flex-1 bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-white transition-colors placeholder-gray-500 text-white"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="bg-white hover:bg-gray-200 text-black px-4 py-2.5 rounded-xl transition-all font-medium disabled:opacity-50 disabled:hover:bg-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
