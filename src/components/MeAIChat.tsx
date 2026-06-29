import { useState, useEffect, useRef } from 'react';
import { X, Send, MessageCircle, RefreshCw, Trophy, Crown, Sparkles, Smile, User } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export function MeAIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chinggis' | 'tuguldur'>('chinggis');
  
  // Keep separate chat histories for both characters
  const [chinggisMessages, setChinggisMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'Амар амгалан айлтгая. Би бол Их Монгол Улсыг үүсгэн байгуулагч Чингис Хаан байна. Хөх тэнгэрийн дор агуу үйлсийг бүтээж, алсын хараатай бөгөөд шийдэмгий байх ухааныг чамтай хуваалцъя. Чамд ямар дэмжлэг, зөвлөгөө хэрэгтэй байна?',
    }
  ]);

  const [tuguldurMessages, setTuguldurMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'Сайн уу! Намайг Төгөлдөр гэдэг, би 11-р ангийн сурагч. Чөлөөт цагаараа волейбол тоглох, хүмүүстэй найрсаг ярилцах дуртай. Сургууль, сонирхол эсвэл өөр юуны ч тухай хамаагүй надтай ярилцаж болно шүү. 😊',
    }
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chinggisPrompts = [
    '🐎 Их Монгол Улсыг хэрхэн нэгтгэж, байгуулсан бэ?',
    '🎯 Удирдагч хүнд ямар чанар хамгийн чухал вэ?',
    '🛡️ Танд тохиолдож байсан хамгийн хүнд сорилт юу байв?',
    '🌟 Ирээдүйдээ хэрхэн алсын хараатай, шийдэмгий байх вэ?',
  ];

  const tuguldurPrompts = [
    '🏐 Волейбол тоглохын юу нь хамгийн гоё вэ?',
    '🎯 Чамд ямар зорилго, мөрөөдөл байдаг вэ?',
    '🏫 Хичээл чинь хэр байна? 11-р анги хэцүү байна уу?',
    '🤝 Найзуудынхаа талаар ярьж өгөөч?',
  ];

  // Get active configurations based on the tab
  const isChinggis = activeTab === 'chinggis';
  const currentMessages = isChinggis ? chinggisMessages : tuguldurMessages;
  const setMessages = isChinggis ? setChinggisMessages : setTuguldurMessages;
  const starterPrompts = isChinggis ? chinggisPrompts : tuguldurPrompts;
  const apiEndpoint = isChinggis ? '/api/chat/me' : '/api/chat/tuguldur';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, loading, isOpen, activeTab]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input.trim();
    if (!text || loading) return;

    if (!textToSend) setInput('');

    const newMessages = [...currentMessages, { role: 'user', text } as Message];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: currentMessages,
        }),
      });

      if (!response.ok) {
        throw new Error('Server error');
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'model', text: data.text || 'Алдаа гарлаа. Дахин оролдоно уу.' }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Уучлаарай, холболт тасарчихлаа. Түр хүлээгээд дахин оролдоно уу!' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="liquid-glass border border-white/20 w-[350px] sm:w-[390px] h-[550px] rounded-2xl flex flex-col shadow-2xl mb-4 animate-in fade-in slide-in-from-bottom-6 duration-300">
          
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center border text-sm font-semibold transition-colors ${
                  isChinggis 
                    ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400' 
                    : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                }`}>
                  {isChinggis ? <Crown className="w-5 h-5 animate-pulse" /> : <Smile className="w-5 h-5" />}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <h4 className="font-semibold text-sm">
                    {isChinggis ? 'Их Хаан Чингис' : 'Төгөлдөр (Me-AI)'}
                  </h4>
                  <Sparkles className={`w-3.5 h-3.5 ${isChinggis ? 'text-yellow-400' : 'text-blue-400'}`} />
                </div>
                <p className="text-[10px] text-gray-400">
                  {isChinggis ? 'Их Монгол Улсын Их Хаан' : '11-р ангийн сурагч, волейболист'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Agent Tabs Selector */}
          <div className="grid grid-cols-2 bg-neutral-950/80 p-1 border-b border-white/10 text-xs">
            <button
              onClick={() => {
                setActiveTab('chinggis');
                setInput('');
              }}
              className={`py-2 px-3 rounded-lg font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isChinggis 
                  ? 'bg-white/10 text-white border border-white/10' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-yellow-400" />
              Чингис Хаан
            </button>
            <button
              onClick={() => {
                setActiveTab('tuguldur');
                setInput('');
              }}
              className={`py-2 px-3 rounded-lg font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                !isChinggis 
                  ? 'bg-white/10 text-white border border-white/10' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Smile className="w-3.5 h-3.5 text-blue-400" />
              Төгөлдөр
            </button>
          </div>

          {/* Messages Panel */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {currentMessages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-white text-black font-medium rounded-tr-none shadow'
                      : 'liquid-glass border border-white/10 text-gray-200 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="liquid-glass border border-white/10 text-gray-400 rounded-2xl rounded-tl-none px-3 py-1.5 text-xs flex items-center gap-1.5">
                  <RefreshCw className={`w-3 h-3 animate-spin ${isChinggis ? 'text-yellow-400' : 'text-blue-400'}`} />
                  {isChinggis ? 'Хаан тунгааж байна...' : 'Төгөлдөр бичиж байна...'}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          {currentMessages.length === 1 && (
            <div className="px-4 py-2 border-t border-white/5 bg-black/25">
              <p className="text-[10px] text-gray-400 mb-1.5 font-medium">
                {isChinggis ? 'Их Хаанаас асуух асуултууд:' : 'Төгөлдөртэй ярилцах сэдвүүд:'}
              </p>
              <div className="grid grid-cols-1 gap-1">
                {starterPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(p)}
                    className="text-left text-[11px] bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg px-2.5 py-1.5 transition-colors text-gray-300 hover:text-white cursor-pointer"
                  >
                    {p}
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
            className="p-3 border-t border-white/10 bg-white/5 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isChinggis ? "Хаанаас зөвлөгөө авах удирдамж..." : "Төгөлдөртэй чатлах..."}
              className="flex-1 bg-neutral-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-white transition-colors placeholder-gray-500 text-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-white hover:bg-gray-200 text-black px-3.5 py-2 rounded-xl transition-all font-medium disabled:opacity-50 flex items-center justify-center cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-white text-black hover:bg-gray-100 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer relative group"
        title="AI Туслахуудтай зөвлөлдөх"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-black transition-transform duration-300" />
        ) : (
          <div className="relative">
            <MessageCircle className="w-6 h-6 text-black transition-transform duration-300 animate-pulse" />
            <div className="absolute -top-1.5 -right-1.5 bg-yellow-500 text-[9px] text-black font-extrabold rounded-full w-4 h-4 flex items-center justify-center border border-white">
              2
            </div>
          </div>
        )}
        {!isOpen && (
          <span className="absolute right-16 bg-black/80 text-white text-xs px-2.5 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 border border-white/10 backdrop-blur-sm pointer-events-none">
            💬 Чингис Хаан & Төгөлдөртэй чатлах
          </span>
        )}
      </button>
    </div>
  );
}
