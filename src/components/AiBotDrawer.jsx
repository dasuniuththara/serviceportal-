import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import { runAiCopilotQuery } from '../lib/aiCopilot';

const QUICK_PROMPTS = [
  'Summary',
  'Overdue services',
  'Plan route from Colombo',
  'Yasath jobs',
  'iFlash 1200',
  'Selectra Pro XL'
];

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

const INITIAL_MESSAGE = {
  role: 'bot',
  text: 'Hello! I am **DU-AI Service Copilot**. Ask me about any **Service #**, **Engineer** (e.g. Yasath, Isuru), **Analyzer Model** (e.g. iFlash 1200, Selectra Pro XL), or **Sri Lanka Route**.',
  items: []
};

export const AiBotDrawer = ({
  isOpen,
  onClose,
  customers = [],
  serviceRecords = [],
  privacyMode = false,
  canViewFullCustomerBase = false,
  onNavigate,
  onSelectCustomerForMap
}) => {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const sendQuery = (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setInput('');
    const reply = runAiCopilotQuery(q, { customers, serviceRecords, privacyMode, canViewFullCustomerBase });
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'bot', ...reply }
    ]);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-[#0b0f1d]/98 backdrop-blur-xl border-l border-purple-500/30 shadow-2xl flex flex-col no-print">
      <div className="px-5 py-4 border-b border-purple-500/20 flex items-center justify-between bg-gradient-to-r from-purple-950/60 to-cyan-950/40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-md">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-1.5">
              DU-AI Service Copilot <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-[11px] text-emerald-400">Zero-Leak Local Intelligence</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMessages([INITIAL_MESSAGE])}
            title="Clear Chat"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-4 py-2.5 border-b border-slate-800/80 flex gap-1.5 overflow-x-auto">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            onClick={() => sendQuery(qp)}
            className="shrink-0 px-2.5 py-1 rounded-full bg-slate-900 hover:bg-purple-500/20 border border-slate-700 hover:border-purple-500/40 text-[11px] text-slate-300 cursor-pointer"
          >
            {qp}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                m.role === 'user'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                  : 'bg-slate-900/90 border border-slate-800 text-slate-200'
              }`}
            >
              {renderFormattedText(m.text)}
            </div>

            {Array.isArray(m.items) && m.items.length > 0 && (
              <div className="w-full mt-2 space-y-1.5">
                {m.items.map((item, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      if (item.customerId && onSelectCustomerForMap) {
                        const cust = customers.find((c) => c.id === item.customerId);
                        if (cust) {
                          onSelectCustomerForMap(cust);
                          onClose();
                        }
                      }
                    }}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-950/80 hover:border-cyan-500/40 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{item.title}</span>
                      {item.badge && (
                        <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{item.subtitle}</div>
                  </div>
                ))}
              </div>
            )}

            {m.actionLabel && m.actionTab && (
              <button
                onClick={() => {
                  onNavigate(m.actionTab);
                  onClose();
                }}
                className="mt-2 px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-[11px] font-semibold text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                {m.actionLabel} <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuery();
        }}
        className="p-3 border-t border-purple-500/20 bg-slate-950/70 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Service #, Engineer, Model, or Route..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-cyan-500 focus:outline-none"
        />
        <button
          type="submit"
          className="p-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};