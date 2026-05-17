import { useMemo, useState } from 'react';
import { Bot, Send, User, X } from 'lucide-react';
import { CONTACT } from '@destiny/shared';
import { TaraIcon } from '../ui/TaraIcon';
import api from '../../utils/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const FREE_LIMIT = 20;

export function AiChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);

  const used = messages.filter((m) => m.role === 'user').length;
  const remaining = Math.max(0, FREE_LIMIT - used);
  const placeholder = useMemo(() => {
    if (remaining === 0) return 'You reached your free chat limit. Escalate to human support.';
    return 'Ask Tara about courses, visa, fees, and life in Ireland';
  }, [remaining]);

  const suggestions = [
    'What are my best course options?',
    'How does Stamp 2 visa work?',
    'What should I do in stage 1?',
  ];

  async function escalate(lastQuestion: string, aiResponse?: string) {
    try {
      await api.post('/support/escalate', {
        query: lastQuestion,
        aiResponse,
        context: 'ai_chat',
      });
    } catch {
      // Keep UX non-blocking if escalation API fails.
    }
  }

  async function submit(nextText?: string) {
    const question = (nextText ?? input).trim();
    if (!question || isSending || remaining === 0) return;

    setIsSending(true);
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: question }]);

    // Placeholder response until backend model route is connected.
    const responseText = `I don't have verified information about that right now. I've flagged this to the Destiny Ireland team — Manmohan or a counsellor will email you within 24 hours. You can also WhatsApp us directly: +353 87 406 2694`;

    setMessages((prev) => [...prev, { role: 'assistant', text: responseText }]);
    const shouldEscalate = responseText.includes("I've flagged this to the Destiny Ireland team");
    if (shouldEscalate) {
      await escalate(question, responseText);
    }
    setIsSending(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-4 z-[70] rounded-full bg-gold text-white p-3 shadow-lg"
        aria-label="Open Tara AI chat"
      >
        <TaraIcon size={22} />
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] bg-black/35">
          <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-md h-[86vh] bg-surface rounded-t-2xl border border-border flex flex-col">
            <div className="flex items-center justify-between p-3 border-b border-border">
              <div>
                <p className="font-heading font-bold text-dark">Tara</p>
                <p className="text-[11px] text-text-secondary">Irish AI Guide</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="text-text-secondary">
                <X size={20} />
              </button>
            </div>

            <div className="p-3 border-b border-border text-xs text-text-secondary">
              Free tier chats left: <span className="font-semibold text-dark">{remaining}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-text-secondary">Try one of these:</p>
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="w-full text-left text-sm border border-border rounded-xl px-3 py-2 hover:bg-primary-light"
                      onClick={() => submit(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((m, idx) => (
                <div key={`${m.role}-${idx}`} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                    <span className="w-7 h-7 rounded-full bg-primary-light text-primary flex items-center justify-center"><Bot size={14} /></span>
                  )}
                  <div className={`${m.role === 'user' ? 'bg-primary text-white' : 'bg-primary-light text-dark'} max-w-[85%] rounded-xl px-3 py-2 text-sm`}>
                    {m.text}
                  </div>
                  {m.role === 'user' && (
                    <span className="w-7 h-7 rounded-full bg-gold-light text-gold-dark flex items-center justify-center"><User size={14} /></span>
                  )}
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-border space-y-2">
              <button
                type="button"
                className="text-xs text-primary font-semibold"
                onClick={() => escalate(messages.at(-1)?.text ?? 'Manual escalation requested', undefined)}
              >
                Escalate to human support
              </button>
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder={placeholder}
                  className="input-field text-sm"
                  disabled={remaining === 0}
                />
                <button
                  type="button"
                  onClick={() => submit()}
                  disabled={isSending || remaining === 0}
                  className="px-3 rounded-xl bg-primary text-white disabled:opacity-50"
                >
                  <Send size={16} />
                </button>
              </div>
              <a href={`https://wa.me/${CONTACT.whatsappIE.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="text-xs text-text-secondary">
                Need instant help? WhatsApp +353 87 406 2694
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
