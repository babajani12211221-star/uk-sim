"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Bot,
  User,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  quickReplies?: string[];
}

const KNOWLEDGE_BASE: { keywords: string[]; answer: string; quickReplies?: string[] }[] = [
  {
    keywords: ["legal", "illegal", "jaiz", "qanooni", "legitimate", "fraud", "ban", "allowed", "registered"],
    answer: "Ji, ye SIM legal aur legitimate purposes ke liye use ki ja sakti hai, jaise business, company aur online platforms. SIM aapke apne ID/document par required verification ke baad register hogi. Fraud ya illegal use strictly prohibited hai.",
    quickReplies: ["Business SIM", "TikTok Live Setup", "SIM Packages & Prices"],
  },
  {
    keywords: ["tiktok live", "live option", "live kaise", "stream", "live stream", "tiktok setup"],
    answer: "📱 TikTok LIVE Setup:\nPakistani SIM remove karke mobile switch off karein, UK SIM insert karke mobile on karein aur TikTok refresh karein. LIVE option account eligibility aur TikTok policy ke mutabiq show hoga.",
    quickReplies: ["TikTok LIVE SIM Kaise Use Karein?", "UK TikTok LIVE SIM Info", "Abhi Order Karein"],
  },
  {
    keywords: [
      "tiktok live sim kaise use karein",
      "kaise use karein",
      "use kaise karein",
      "how to use",
      "special offer",
      "offer",
      "2000",
      "handsfree",
      "free sim",
      "whatsapp verification",
      "whatsapp",
      "wa code",
    ],
    answer:
      "📱 TikTok LIVE SIM Kaise Use Karein? 🇬🇧\n\nSab se pehle apne mobile se Pakistani SIM nikaal dein. Phir mobile ko switch off karke dobara on karein.\n\n1️⃣ Mobile ka Wi-Fi ON karein.\n2️⃣ UK TikTok LIVE SIM mobile mein insert karein.\n3️⃣ TikTok app open karein aur refresh karein.\n4️⃣ Ab LIVE option check karein.\n\nAgar aapka TikTok account eligible hai toh LIVE option show ho sakta hai.\n\n🎁 Zabardast Special Offer!\n\n🇬🇧 1 UK TikTok LIVE SIM ke saath 1 SIM FREE\n🎧 1 Handsfree bhi FREE\n\n💰 Sirf Rs. 2,000/-\n\n🔥 Aaj hi order karein aur apni TikTok LIVE journey shuru karein!",
    quickReplies: ["Abhi Order Karein", "UK TikTok LIVE SIM Info"],
  },
  {
    keywords: [
      "uk tiktok live sim info",
      "uk tiktok live sim",
      "tiktok live sim",
      "live sim",
      "sim number check",
      "sim number",
      "number check",
      "check number",
      "number",
      "signal",
      "calls",
      "sms receive",
      "important information",
    ],
    answer:
      "🔒 Important Information About UK TikTok LIVE SIM 🇬🇧\n\nIs SIM mein normal mobile network signal nahi aata, na hi SMS receive hotay hain aur na calls ki facility hoti hai.\n\n📱 Yeh SIM sirf TikTok LIVE option ke liye designed hai. Isay normal calling, SMS ya OTP verification ke liye use nahi kiya ja sakta.\n\nIs SIM ke zariye normal mobile network services available nahi hotin. Lekin kisi bhi SIM ki tarah iska misuse na karna user ki apni zimmedari hai.\n\nuk-sims.pk – Digital Service",
    quickReplies: ["TikTok Live Setup", "Abhi Order Karein"],
  },
  {
    keywords: ["vodafone", "package", "vodafone.co.uk", "activation", "pkg", "setup"],
    answer: "🌐 Vodafone Package Setup:\nSIM receive hone ke baad Vodafone.co.uk par jaakar registration aur package activation karein. Setup mein zaroorat ho to hum guide kar denge.",
    quickReplies: ["Important Expiry Info", "UK TikTok LIVE SIM Info"],
  },
  {
    keywords: ["otp sim", "otp", "amazon", "telegram", "sms receive", "verification sms"],
    answer: "📩 OTP SIM Details:\nOTP SIM par WhatsApp, Amazon, TikTok, Telegram aur supported apps ke verification SMS receive kiye ja sakte hain.",
    quickReplies: ["UK TikTok LIVE SIM Info", "Abhi Order Karein"],
  },
  {
    keywords: ["tiktok live sim", "live sim", "otp nahi", "live wali sim"],
    answer:
      "🔒 Important Information About UK TikTok LIVE SIM 🇬🇧\n\nIs SIM mein normal mobile network signal nahi aata, na hi SMS receive hotay hain aur na calls ki facility hoti hai.\n\n📱 Yeh SIM sirf TikTok LIVE option ke liye designed hai. Isay normal calling, SMS ya OTP verification ke liye use nahi kiya ja sakta.\n\nIs SIM ke zariye normal mobile network services available nahi hotin. Lekin kisi bhi SIM ki tarah iska misuse na karna user ki apni zimmedari hai.\n\nuk-sims.pk – Digital Service",
    quickReplies: ["TikTok Live Setup", "Abhi Order Karein"],
  },
  {
    keywords: ["business", "company", "business sim", "ecommerce", "stripe", "wise", "requirement"],
    answer: "💼 Business SIM:\nAapke business model aur requirement ke mutabiq suitable UK/USA SIM provide ki jayegi.",
    quickReplies: ["Kya SIM Legal Hai?", "Abhi Order Karein"],
  },
  {
    keywords: ["suspend", "block", "band", "expire", "expiry", "2-3 months", "policy", "important", "validity", "inactivity"],
    answer: "⚠️ Important Policy:\n2–3 months tak required package/usage na hone par network policy ke mutabiq SIM suspend ya block ho sakti hai.",
    quickReplies: ["Vodafone Package", "SIM Packages & Prices"],
  },
  {
    keywords: ["delivery", "days", "tracking", "track", "parcel", "kab milegi", "kab pohnchega", "shipping", "3-4", "cod"],
    answer: "📦 Delivery Time & Tracking:\nOrder place karne ke baad parcel aam tor par 3–4 din mein deliver ho jata hai.\n\n🔎 Aap apna parcel hamari website par ja kar (/track) khud bhi easily track kar sakte hain.",
    quickReplies: ["Abhi Order Karein", "SIM Packages & Prices"],
  },
  {
    keywords: ["price", "cost", "rate", "kitne", "kitnay", "keemat", "paisa", "packages", "sim packages"],
    answer: "Hamari latest SIMs Cash on Delivery ke sath pooray Pakistan mein available hain:\n\n• Vodafone UK SIM\n• T-Mobile USA SIM\n• USA TikTok RPM SIM\n\nAbhi order karne ke liye 'Abhi Order Karein' par click karein ya apna pasandida package select karein.",
    quickReplies: ["Abhi Order Karein", "Kya SIM Legal Hai?"],
  },
  {
    keywords: ["rpm", "cpm", "earnings", "usa audience", "tiktok rpm", "target"],
    answer: "🇺🇸 USA SIM Card — TikTok Audience Target & RPM Earnings Barhayein:\n\n✅ TikTok par US audience target karein\n✅ RPM & CPM earnings barhayein\n✅ Real US number (+1) se LIVE aayein\n✅ Cash on Delivery pooray Pakistan mein",
    quickReplies: ["Abhi Order Karein", "TikTok Live Setup"],
  },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome-1",
    sender: "bot",
    text: "Assalam-o-Alaikum! 👋 uk-sims.pk mein khush-amdeed. Main aapki madad ke liye 24/7 Customer Support par hazir hoon.",
    timestamp: "Abhi",
  },
  {
    id: "welcome-2",
    sender: "bot",
    text: "Aaj main aapki kya madad kar sakta hoon? Neeche diye gaye options par click karein ya apna sawal Roman Urdu mein type karein:",
    timestamp: "Abhi",
    quickReplies: [
      "Kya SIM Legal Hai?",
      "TikTok LIVE SIM Kaise Use Karein?",
      "UK TikTok LIVE SIM Info",
      "Delivery & Tracking",
      "SIM Packages & Prices",
      "Abhi Order Karein",
    ],
  },
];

export default function Chatbot({ onOrderClick: _onOrderClick }: { onOrderClick?: () => void } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend?: string) => {
    const queryText = (textToSend || input).trim();
    if (!queryText) return;

    // Add user message
    const userMsg: Message = {
      id: `user-${Math.random().toString(36).substring(2, 9)}`,
      sender: "user",
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    // Process Bot Response
    setTimeout(() => {
      let botResponse = "Rabta karne ka shukriya! Meharbani karke neeche se koi option select karein ya SIMs, prices aur delivery ke baare mein apna sawal pochein.";
      let matchedReplies: string[] | undefined = ["SIM Packages", "Delivery & COD Info"];

      const lower = queryText.toLowerCase();

      if (lower.includes("order") || lower.includes("buy") || lower.includes("kharid")) {
        botResponse = "Tamam SIM packages dekhne aur apna order place karne ke liye hamare Products page par jayein ya neeche diye gaye button par click karein:";
        matchedReplies = ["Abhi Order Karein", "SIM Packages & Prices"];
      } else {
        const match = KNOWLEDGE_BASE.find((kb) =>
          kb.keywords.some((kw) => lower.includes(kw))
        );
        if (match) {
          botResponse = match.answer;
          matchedReplies = match.quickReplies;
        }
      }

      const botMsg: Message = {
        id: `bot-${Math.random().toString(36).substring(2, 9)}`,
        sender: "bot",
        text: botResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        quickReplies: matchedReplies,
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleQuickReply = (reply: string) => {
    if (reply === "Abhi Order Karein" || reply === "Order SIM Now") {
      setIsOpen(false);
      if (pathname !== "/products") {
        router.push("/products");
      }
      return;
    }
    handleSend(reply);
  };

  return (
    <>
      {/* Floating Chatbot Trigger Button (At exact bottom-right position where WhatsApp originally was) */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-pink-600 to-pink-700 text-white rounded-full flex items-center justify-center shadow-xl shadow-pink-600/30 transition-all border border-white/20"
        aria-label="Open AI Chatbot"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Bot className="w-7 h-7" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chatbot Dialog Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[380px] h-[520px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#E11D74] via-[#C01561] to-[#831843] text-white p-4 flex items-center justify-between border-b border-pink-800 shadow-md">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25 shadow-inner">
                  <Bot className="w-5 h-5 text-white" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#C01561] rounded-full shadow-xs" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white tracking-tight">Customer Support</h3>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setMessages(INITIAL_MESSAGES)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                  title="Reset Chat"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                  aria-label="Close chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/60">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`flex items-start gap-2 max-w-[85%] ${
                      msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs ${
                        msg.sender === "user"
                          ? "bg-slate-800 text-white"
                          : "bg-pink-600 text-white"
                      }`}
                    >
                      {msg.sender === "user" ? (
                        <User className="w-4 h-4" />
                      ) : (
                        <Bot className="w-4 h-4" />
                      )}
                    </div>

                    <div
                      className={`p-3 rounded-2xl text-xs md:text-sm whitespace-pre-line leading-relaxed shadow-xs ${
                        msg.sender === "user"
                          ? "bg-pink-600 text-white rounded-tr-none"
                          : "bg-white text-gray-800 border border-gray-200/80 rounded-tl-none"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>

                  <span className="text-[10px] text-gray-400 mt-1 px-9">
                    {msg.timestamp}
                  </span>

                  {/* Quick Replies Chips */}
                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 pl-9 pr-2">
                      {msg.quickReplies.map((reply) => (
                        <button
                          key={reply}
                          onClick={() => handleQuickReply(reply)}
                          className="text-xs bg-white hover:bg-pink-50 hover:text-pink-600 text-gray-700 font-medium px-3 py-1.5 rounded-full border border-gray-200 shadow-2xs transition-all flex items-center gap-1 group"
                        >
                          {reply}
                          <ChevronRight className="w-3 h-3 text-gray-400 group-hover:text-pink-600 transition-colors" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <div className="w-7 h-7 rounded-full bg-pink-600 text-white flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white px-3 py-2 rounded-xl border border-gray-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-pink-600 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-pink-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-pink-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
              <input
                type="text"
                placeholder="SIMs, price, TikTok ke baare mein pochein..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-1 bg-gray-100 text-gray-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl border border-transparent focus:border-pink-500 focus:bg-white focus:outline-none transition-all"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="w-10 h-10 bg-pink-600 hover:bg-pink-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors shadow-sm"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
