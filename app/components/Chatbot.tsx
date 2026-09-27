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

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  quickReplies?: string[];
}

const KNOWLEDGE_BASE: { keywords: string[]; answer: string; quickReplies?: string[] }[] = [
  {
    keywords: ["price", "cost", "pkg", "package", "kitnay", "rate", "kitne", "keemat", "paisa"],
    answer: "Hamari latest SIM prices Cash on Delivery ke sath pooray Pakistan mein yeh hain:\n\n• Vodafone UK SIM: Rs. 3,700\n• T-Mobile USA SIM: Rs. 10,500\n• USA TikTok RPM SIM: Rs. 2,000",
    quickReplies: ["Abhi Order Karein", "TikTok RPM SIM"],
  },
  {
    keywords: ["tiktok", "live", "stream", "monetization"],
    answer: "Jee bilkul! Hamari SIM cards bina VPN ke TikTok LIVE aur monetization unlock karti hain!\n\nTikTok creators ke liye khas offer:\n\n🇺🇸 USA TikTok RPM SIM — Sirf Rs. 2,000 mein!\nUS audience ko target karein, apni RPM/CPM earnings barhayein aur real US number (+1) se LIVE aayein.",
    quickReplies: ["TikTok RPM SIM", "SIM Packages"],
  },
  {
    keywords: ["rpm", "cpm", "earnings", "usa audience", "tiktok rpm", "target", "audience"],
    answer: "🇺🇸 USA SIM Card — TikTok Audience Target & RPM Earnings Barhayein\n\nKeemat: Sirf Rs. 2,000!\n\n✅ TikTok par sirf USA audience target karein\n✅ RPM & CPM earnings barhayein\n✅ Real US number (+1) se LIVE aayein\n✅ Koi VPN zaroori nahi — bas SIM dalein aur earning shuru karein\n✅ Cash on Delivery pooray Pakistan mein",
    quickReplies: ["Abhi Order Karein", "SIM Packages"],
  },
  {
    keywords: ["activate", "activation", "chalayein", "chale gi", "setup", "kaise"],
    answer: "SIM cards pehle se pre-activated hoti hain! Bas SIM card apne phone mein dalein, phone restart karein aur settings mein Roaming enable kar dein. Network khud-ba-khud connect ho jaye ga.",
    quickReplies: ["Delivery Time", "OTP Verification"],
  },
  {
    keywords: ["delivery", "cod", "pakistan", "shipping", "days", "dino", "kab"],
    answer: "Hum pooray Pakistan mein Cash on Delivery (COD) provide karte hain! Major cities (Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Multan waghaira) mein 2 se 3 working days mein delivery ho jati hai.",
    quickReplies: ["Abhi Order Karein", "SIM Packages"],
  },
  {
    keywords: ["otp", "bank", "paypal", "wise", "stripe", "verification", "sms"],
    answer: "Hamari SIMs par UK Banking apps, PayPal, Wise, Stripe, Telegram aur WhatsApp verification ke liye 100% free incoming SMS OTPs aate hain.",
    quickReplies: ["SIM Packages"],
  },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome-1",
    sender: "bot",
    text: "Assalam-o-Alaikum! 👋 UK SIMs Pakistan mein khush-amdeed. Main UK aur USA SIM cards ke liye aapka 24/7 Virtual Assistant hoon.",
    timestamp: "Abhi",
  },
  {
    id: "welcome-2",
    sender: "bot",
    text: "Aaj main aapki kya madad kar sakta hoon? Neeche diye gaye sawalat par click karein ya apna sawal type karein:",
    timestamp: "Abhi",
    quickReplies: [
      "SIM Packages & Prices",
      "TikTok Live Setup",
      "SIM Kaise Activate Karein",
      "Delivery & COD Info",
    ],
  },
];

export default function Chatbot({ onOrderClick }: { onOrderClick?: () => void }) {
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
        if (onOrderClick) {
          onOrderClick();
          botResponse = "Aapke liye Checkout modal open kar diya hai! Cash on Delivery ke liye apna delivery address fill karein.";
          matchedReplies = undefined;
        }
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
      if (onOrderClick) onOrderClick();
      setIsOpen(false);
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
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full flex items-center justify-center shadow-xl shadow-red-600/30 transition-all border border-white/20"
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
            <div className="bg-gradient-to-r from-[#E60000] via-[#CC0000] to-[#990000] text-white p-4 flex items-center justify-between border-b border-red-800 shadow-md">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25 shadow-inner">
                  <Bot className="w-5 h-5 text-white" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#CC0000] rounded-full shadow-xs" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-extrabold text-sm text-white tracking-tight">Vodafone Virtual Assistant</h3>
                  </div>
                  <p className="text-[11px] font-medium text-red-100/90">Vodafone UK • 24/7 Assistant (Roman Urdu)</p>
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
                          : "bg-red-600 text-white"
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
                          ? "bg-red-600 text-white rounded-tr-none"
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
                          className="text-xs bg-white hover:bg-red-50 hover:text-red-600 text-gray-700 font-medium px-3 py-1.5 rounded-full border border-gray-200 shadow-2xs transition-all flex items-center gap-1 group"
                        >
                          {reply}
                          <ChevronRight className="w-3 h-3 text-gray-400 group-hover:text-red-600 transition-colors" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white px-3 py-2 rounded-xl border border-gray-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce [animation-delay:0.4s]" />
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
                className="flex-1 bg-gray-100 text-gray-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl border border-transparent focus:border-red-500 focus:bg-white focus:outline-none transition-all"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="w-10 h-10 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors shadow-sm"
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
