
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { VALENTINE_WEEK } from './constants';
import { GeneratedLine, ValentineDay } from './types';

// Helper component for floating hearts
const FloatingHearts = () => {
  const [hearts, setHearts] = useState<number[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHearts(prev => [...prev.slice(-15), Date.now()]);
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {hearts.map(id => (
        <div
          key={id}
          className="heart-float text-2xl"
          style={{
            left: `${Math.random() * 100}vw`,
            animationDuration: `${4 + Math.random() * 4}s`,
            opacity: 0.6
          }}
        >
          {['❤️', '💖', '💕', '💗', '🌸'][Math.floor(Math.random() * 5)]}
        </div>
      ))}
    </>
  );
};

const App: React.FC = () => {
  const [name, setName] = useState('');
  const [isEntered, setIsEntered] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [isRebound, setIsRebound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [romanticLines, setRomanticLines] = useState<GeneratedLine[]>([]);
  const [selectedDay, setSelectedDay] = useState<ValentineDay | null>(null);
  const [showHoli, setShowHoli] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const flirtyQuestions = [
    {
      text: `Waise ${name}, kya aapko pata hai ki aap world ki sabse pyaari ladki ho?`,
      rebound: `Arre! Itna jhoot? 😂 Itni sundar ho ki mirror bhi sharma jaye! Ab maan bhi jao, you're the best, haina?`,
      yesLabel: "Haan, bilkul! ✨",
      noLabel: "Nahi toh.. 😜"
    },
    {
      text: `Ek secret batau? Mera dil sirf aapke liye dhadakta hai. Kya main 'permanently' aapke dil mein reh sakta hoon?`,
      rebound: `Aise kaise 'No'? 😤 Itna cute boyfriend rent mang raha hai, thodi toh jagah de do! Ab batao, rehne dogi na?`,
      yesLabel: "Zaroor! ❤️",
      noLabel: "No Chance! 😏"
    },
    {
      text: `Final sawal: Are you ready to see the surprise I made for my favorite person?`,
      rebound: `Thoda aur nakhra? 😉 Chalo theek hai, but I know you're dying to see it! Chalein?`,
      yesLabel: "YES! 😍",
      noLabel: "Wait, No.. 🤚"
    }
  ];

  const generateLines = useCallback(async (targetName: string) => {
    if (!targetName) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate 5 unique, short, extremely romantic and flirty lines for my girlfriend whose name is "${targetName}". Make them poetic, charming, and slightly cheeky. Format as JSON array of objects with 'text' and 'type' (either 'romantic' or 'flirty').`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                type: { type: Type.STRING }
              },
              required: ['text', 'type']
            }
          }
        }
      });
      
      const text = response.text;
      if (text) {
        setRomanticLines(JSON.parse(text));
      }
    } catch (error) {
      console.error("Failed to fetch lines:", error);
      setRomanticLines([
        { text: `Hey ${targetName}, your smile is my favorite notification.`, type: "flirty" },
        { text: `In a room full of art, I'd still stare at you, ${targetName}.`, type: "romantic" },
        { text: `My heart skips a beat every time I see your name, ${targetName}.`, type: "romantic" }
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setShowQuestions(true);
      generateLines(name.trim());
    }
  };

  const handleYes = () => {
    if (currentQuestionIdx < flirtyQuestions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setIsRebound(false);
    } else {
      setIsEntered(true);
      setShowQuestions(false);
    }
  };

  const handleNo = () => {
    setIsRebound(true);
  };

  // Phase 1: Name Entry
  if (!isEntered && !showQuestions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff5f7] px-4 relative overflow-hidden">
        <FloatingHearts />
        <div className="max-w-md w-full glass-card p-10 rounded-[3rem] text-center z-10 animate-in zoom-in duration-700 shadow-[0_20px_50px_rgba(225,29,72,0.1)] border-rose-200 border-2">
          <div className="text-6xl mb-6 drop-shadow-lg">💝</div>
          <h1 className="font-romantic text-4xl text-rose-600 mb-2">Hello Gorgeous</h1>
          <p className="text-gray-500 mb-10 font-medium">Please enter your name to unlock your gift</p>
          
          <form onSubmit={handleStart} className="space-y-6">
            <div className="relative group">
              <input
                autoFocus
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter Your Name..."
                className="w-full px-8 py-5 rounded-2xl border-2 border-rose-100 focus:border-rose-400 focus:ring-4 focus:ring-rose-50 outline-none transition-all text-center text-xl font-bold text-rose-700 bg-white/70 placeholder-rose-200"
                required
              />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-1 bg-rose-400 rounded-full transition-all group-focus-within:w-2/3"></div>
            </div>
            
            <button
              type="submit"
              className="group relative w-full py-5 bg-rose-500 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-rose-600 hover:-translate-y-1 transition-all active:scale-95 overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Unlock My Surprise 
                <span className="group-hover:rotate-12 transition-transform">✨</span>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
          </form>
          
          <p className="mt-8 text-rose-300 text-xs font-black uppercase tracking-[0.2em]">
            Exclusively for You
          </p>
        </div>
      </div>
    );
  }

  // Phase 2: Flirty Hinglish Questions with Rebound logic
  if (showQuestions && !isEntered) {
    const currentQ = flirtyQuestions[currentQuestionIdx];
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff5f7] px-4 relative overflow-hidden">
        <FloatingHearts />
        <div className="max-w-md w-full glass-card p-10 rounded-[3rem] text-center z-10 animate-in fade-in zoom-in duration-500 shadow-xl border-rose-200 border-2">
          <div className="text-5xl mb-6">{isRebound ? "😘" : "😉"}</div>
          <h2 className="font-romantic text-3xl text-rose-600 mb-6 px-4 leading-relaxed">
            {isRebound ? currentQ.rebound : currentQ.text}
          </h2>
          
          <div className="flex flex-col gap-4 mt-8">
            <button
              onClick={handleYes}
              className="py-4 px-6 bg-rose-500 text-white rounded-2xl font-bold text-lg transition-all transform hover:bg-rose-600 active:scale-95 shadow-md"
            >
              {currentQ.yesLabel}
            </button>
            {!isRebound && (
              <button
                onClick={handleNo}
                className="py-4 px-6 bg-white text-rose-500 border-2 border-rose-100 rounded-2xl font-bold text-lg transition-all transform hover:border-rose-300 active:scale-95 shadow-md"
              >
                {currentQ.noLabel}
              </button>
            )}
            {isRebound && (
               <button
               onClick={handleYes}
               className="py-4 px-6 bg-pink-500 text-white rounded-2xl font-bold text-lg transition-all transform hover:bg-pink-600 active:scale-95 shadow-md"
             >
               Fine, Haan! ❤️
             </button>
            )}
          </div>
          
          <div className="mt-8 flex justify-center gap-2">
            {flirtyQuestions.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${i === currentQuestionIdx ? 'w-8 bg-rose-500' : 'w-2 bg-rose-200'}`}
              ></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Phase 3: Main Portal
  return (
    <div className="min-h-screen pb-24 overflow-x-hidden animate-in fade-in duration-1000">
      <FloatingHearts />
      
      {/* Hero Section */}
      <header className="relative h-[90vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-10" />
        <div className="z-10 animate-in slide-in-from-bottom-8 duration-1000">
          <h1 className="font-romantic text-5xl md:text-7xl text-rose-600 mb-6 drop-shadow-xl leading-tight">
            Happy Valentine's, <br/> {name}!
          </h1>
          <p className="text-lg md:text-xl text-gray-700 max-w-2xl font-medium mx-auto leading-relaxed px-6">
            To my favorite person in the world. This little corner of the internet is built just for you.
          </p>
          <div className="mt-12 flex justify-center gap-6">
            <button 
              onClick={() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-4 bg-rose-500 text-white rounded-full hover:bg-rose-600 transition-all shadow-lg hover:shadow-rose-300 font-bold text-lg group"
            >
              Our Love Story 
              <span className="inline-block ml-2 group-hover:translate-y-1 transition-transform">👇</span>
            </button>
          </div>
        </div>
      </header>

      {/* Valentine Week Journey */}
      <section ref={scrollRef} className="max-w-6xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="font-romantic text-5xl text-rose-500 mb-4 tracking-tight">7 Days of Magic</h2>
          <div className="w-16 h-1 bg-rose-200 mx-auto rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {VALENTINE_WEEK.map((day) => (
            <div 
              key={day.id}
              onClick={() => setSelectedDay(day)}
              className={`glass-card p-8 rounded-[2.5rem] cursor-pointer transform transition-all duration-500 hover:-translate-y-2 hover:shadow-xl border-2 group ${day.color}`}
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-500">{day.emoji}</div>
              <h3 className="text-xl font-bold mb-1">{day.name}</h3>
              <p className="text-xs font-black uppercase tracking-widest opacity-60">{day.date}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Day Modal Backdrop */}
      {selectedDay && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-rose-950/20 backdrop-blur-xl transition-all duration-300">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl relative animate-in zoom-in fade-in duration-300 border border-rose-100">
            <button 
              onClick={() => setSelectedDay(null)}
              className="absolute top-6 right-6 text-gray-300 hover:text-rose-500 transition-all hover:rotate-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="text-center">
              <span className="text-7xl mb-8 block animate-bounce drop-shadow-lg">{selectedDay.emoji}</span>
              <h2 className={`text-3xl font-bold mb-2 ${selectedDay.color.split(' ')[2]}`}>{selectedDay.name}</h2>
              <p className="text-rose-300 mb-8 font-black uppercase tracking-[0.2em] text-[10px]">{selectedDay.date}</p>
              <div className="p-8 bg-rose-50/50 rounded-[2rem] border border-rose-100 text-lg leading-relaxed text-gray-800 font-medium italic">
                "{selectedDay.defaultMessage.replace("my world", `${name}'s world`)}"
              </div>
              <button 
                onClick={() => setSelectedDay(null)}
                className="mt-10 w-full py-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all"
              >
                I Love You, {name}! ❤️
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Romantic Line Generator */}
      <section className="max-w-4xl mx-auto px-4 py-24">
        <div className="bg-white/90 backdrop-blur-2xl rounded-[3rem] p-12 shadow-xl border border-rose-100 text-center relative overflow-hidden">
          <h2 className="font-romantic text-4xl text-rose-500 mb-6">Sweet Notes for {name}</h2>
          <p className="text-gray-500 mb-10 text-lg font-medium">Heartcrafted especially for your beautiful smile:</p>
          
          <div className="grid gap-6 mb-12">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-rose-100 border-t-rose-500 mb-4"></div>
                <p className="text-rose-400 font-bold tracking-widest uppercase text-[10px] animate-pulse">Syncing heartbeats...</p>
              </div>
            ) : (
              romanticLines.map((line, idx) => (
                <div 
                  key={idx} 
                  className={`group p-6 rounded-2xl text-xl font-semibold transition-all hover:scale-[1.01] ${line.type === 'flirty' ? 'bg-pink-50/50 border-pink-100 text-pink-700' : 'bg-rose-50/50 border-rose-100 text-rose-800'} border animate-in zoom-in duration-500`}
                  style={{ animationDelay: `${idx * 150}ms` }}
                >
                  <span className="mr-3 group-hover:scale-110 inline-block transition-transform">{line.type === 'flirty' ? '🔥' : '💌'}</span>
                  {line.text}
                </div>
              ))
            )}
          </div>

          <button 
            onClick={() => generateLines(name)}
            disabled={loading}
            className="group px-10 py-4 rounded-full bg-rose-500 text-white hover:bg-rose-600 transition-all font-bold text-lg disabled:opacity-50 flex items-center gap-2 mx-auto shadow-xl"
          >
            {loading ? 'Consulting Cupid...' : 'Refresh the Magic'}
            <span className="group-hover:rotate-45 transition-transform">💘</span>
          </button>
        </div>
      </section>

      {/* The Holi Surprise Section */}
      <section className="text-center py-24 px-4">
        {!showHoli ? (
          <button 
            onClick={() => setShowHoli(true)}
            className="group relative inline-flex items-center justify-center px-12 py-5 font-black text-white transition-all duration-300 bg-gray-900 rounded-2xl shadow-xl hover:scale-105 active:scale-95"
          >
            <span className="absolute inset-0 w-full h-full mt-1 ml-1 transition-all duration-300 ease-in-out bg-rose-500 rounded-2xl group-hover:mt-0 group-hover:ml-0"></span>
            <span className="absolute inset-0 w-full h-full bg-white rounded-2xl"></span>
            <span className="relative text-rose-500 group-hover:text-white transition-colors text-xl">
              A Secret for {name}? 🎁
            </span>
          </button>
        ) : (
          <div className="animate-in zoom-in duration-1000 max-w-2xl mx-auto p-12 bg-white rounded-[3rem] shadow-xl border border-rose-100 text-center">
             <div className="text-8xl mb-10 animate-bounce drop-shadow-xl">🎨✨🌈</div>
             <h2 className="text-4xl md:text-5xl font-romantic font-bold gradient-text mb-6 leading-tight">
               "Ya to bas trailer tha {name}, <br/> asli Holi baaki hain!"
             </h2>
             <p className="text-xl text-gray-600 leading-relaxed font-semibold px-6 mb-10">
               Valentine's was just the warm-up, my love. <br/>
               The real colors (and a whole lot of mischief) are coming for you soon! 
             </p>
             <div className="flex justify-center gap-4">
                {[0, 1, 2, 3].map(i => (
                  <div 
                    key={i}
                    className={`w-10 h-10 rounded-full animate-bounce shadow-lg ${['bg-red-500', 'bg-blue-500', 'bg-yellow-400', 'bg-green-500'][i]}`} 
                    style={{ animationDelay: `${i * 0.15}s` }}
                  ></div>
                ))}
             </div>
          </div>
        )}
      </section>

      {/* Sticky Bottom Footer */}
      <footer className="fixed bottom-0 left-0 w-full bg-white/70 backdrop-blur-xl border-t border-rose-100 p-6 text-center z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
           <div className="hidden sm:block w-20 h-px bg-rose-200"></div>
           <p className="text-rose-600 font-romantic text-3xl">
             Forever Yours, {name} ❤️
           </p>
           <div className="hidden sm:block w-20 h-px bg-rose-200"></div>
        </div>
      </footer>
    </div>
  );
};

export default App;
