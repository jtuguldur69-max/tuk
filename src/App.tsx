import { useState } from 'react';
import { FadeIn } from './components/FadeIn';
import { AnimatedHeading } from './components/AnimatedHeading';
import { VolleyballGame } from './components/VolleyballGame';
import { TuguldurChatModal } from './components/TuguldurChatModal';
import { MeAIChat } from './components/MeAIChat';

export default function App() {
  const [isGameOpen, setIsGameOpen] = useState(false);
  const [isTuguldurOpen, setIsTuguldurOpen] = useState(false);

  return (
    <div className="relative min-h-screen flex flex-col text-white overflow-x-hidden font-sans">
      {/* Video Background */}
      <video
        className="absolute inset-0 w-full h-full object-cover -z-10"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="abstract-glow" />

      {/* Navbar Container */}
      <header className="w-full px-6 md:px-12 lg:px-16 pt-6">
        <nav className="liquid-glass rounded-xl px-4 py-2 flex items-center justify-between">
          {/* Left: Logo */}
          <div className="text-2xl font-semibold tracking-tight cursor-pointer">
            ТӨГӨЛДӨР
          </div>

          {/* Center Links (hidden on mobile, visible md+) */}
          <div className="hidden md:flex items-center gap-8 text-sm">
            {['Миний тухай', 'Волейбол', 'Хобби'].map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(/\s+/g, '-')}`}
                className="text-gray-300 hover:text-white transition-colors duration-300"
              >
                {link}
              </a>
            ))}
            <button
              onClick={() => setIsTuguldurOpen(true)}
              className="text-gray-300 hover:text-white font-medium transition-colors duration-300 cursor-pointer flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg hover:bg-white/10"
            >
              💬 Төгөлдөр (AI)
            </button>
            <button
              onClick={() => setIsGameOpen(true)}
              className="text-yellow-400 hover:text-yellow-300 font-medium transition-colors duration-300 cursor-pointer"
            >
              Тоглоом тоглох 🎮
            </button>
          </div>

          {/* Right: CTA Button */}
          <div className="flex items-center gap-3">
            {/* Mobile / Tablet Friendly "My Idol" Button */}
            <button
              onClick={() => setIsTuguldurOpen(true)}
              className="md:hidden text-xs text-gray-200 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg flex items-center gap-1 active:bg-white/10 cursor-pointer"
            >
              💬 Төгөлдөр (AI)
            </button>
            <button 
              onClick={() => setIsGameOpen(true)}
              className="bg-white text-black px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors duration-300 cursor-pointer"
            >
              Тоглох 🏐
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Content (Bottom of viewport) */}
      <main className="flex-1 flex flex-col justify-end px-6 md:px-12 lg:px-16 pb-12 lg:pb-16">
        <div className="w-full lg:grid lg:grid-cols-2 lg:items-end gap-12">
          {/* Left Column - Main content */}
          <div className="flex flex-col items-start max-w-2xl">
            {/* Heading with Character Entrance Animation */}
            <AnimatedHeading
              text={`Би Төгөлдөр.\n16 настай.`}
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-normal mb-4 text-white leading-[1.1]"
            />

            {/* Subheading with Fade-in Animation (starts at 800ms delay, 1000ms duration) */}
            <FadeIn delayMs={800} durationMs={1000}>
              <p className="text-base md:text-lg text-gray-300 mb-5 max-w-xl font-light">
                Би волейбол тоглох дуртай.
              </p>
            </FadeIn>

            {/* Buttons Row with Fade-in Animation (starts at 1200ms delay, 1000ms duration) */}
            <FadeIn delayMs={1200} durationMs={1000} className="w-full">
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => setIsGameOpen(true)}
                  className="bg-white text-black px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-300 cursor-pointer"
                >
                  Тоглоом эхлүүлэх 🏐
                </button>
                <button 
                  onClick={() => setIsGameOpen(true)}
                  className="liquid-glass border border-white/20 text-white px-8 py-3 rounded-lg font-medium hover:bg-white hover:text-black hover:border-white transition-all duration-300 cursor-pointer"
                >
                  Миний волейбол тоглоом
                </button>
              </div>
            </FadeIn>
          </div>

          {/* Right Column - Tag with Fade-in Animation (starts at 1400ms delay, 1000ms duration) */}
          <div className="flex items-end justify-start lg:justify-end mt-8 lg:mt-0">
            <FadeIn delayMs={1400} durationMs={1000}>
              <div className="liquid-glass border border-white/20 px-6 py-3 rounded-xl">
                <span className="text-lg md:text-xl lg:text-2xl font-light tracking-wide text-white whitespace-nowrap">
                  Төгөлдөр. 16 нас. Волейбол.
                </span>
              </div>
            </FadeIn>
          </div>
        </div>
      </main>

      {/* Volleyball Keep-Up Physics Mini Game */}
      {isGameOpen && (
        <VolleyballGame onClose={() => setIsGameOpen(false)} />
      )}

      {/* Tuguldur Chat Modal */}
      {isTuguldurOpen && (
        <TuguldurChatModal onClose={() => setIsTuguldurOpen(false)} />
      )}

      {/* Floating Messenger-style Me-AI assistant */}
      <MeAIChat />
    </div>
  );
}
