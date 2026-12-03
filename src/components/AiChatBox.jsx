import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, MessageSquare, Send, Sparkles, X } from 'lucide-react';
import api from '../services/api';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency, getStatusBadgeClass, resolveImageUrl } from '../utils/formatters';

const DEFAULT_SUGGESTIONS = [
  'Track my order',
  'Best laptops',
  'Headphones under ₹30,000',
  'Delivery & returns',
];

export default function AiChatBox() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hi! I'm **ElectroMart AI**. Ask me for product recommendations, budget deals, order tracking (Packed, Shipped, Delivered), or shipping & payment info.",
      products: [],
      orders: [],
      suggestions: DEFAULT_SUGGESTIONS,
    },
  ]);

  const listRef = useRef(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (textToSend) => {
    const trimmed = String(textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const res = await api.post('/chat', { message: trimmed });
      const payload = res.data?.data || {};
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: payload.reply || 'Here is what I found:',
          products: payload.products || [],
          orders: payload.orders || [],
          suggestions: payload.suggestions || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          text: err.message || 'Sorry, I could not reach the assistant right now. Please try again.',
          products: [],
          orders: [],
          suggestions: DEFAULT_SUGGESTIONS,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const renderFormattedText = (text) => {
    const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div style={{ position: 'fixed', bottom: '22px', right: '22px', zIndex: 1100 }}>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open ElectroMart AI Chat"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            background: '#17243B',
            color: '#FFFFFF',
            border: '2px solid #E66C3D',
            borderRadius: '999px',
            padding: '12px 18px',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            boxShadow: '0 10px 25px rgba(23, 36, 59, 0.28)',
          }}
        >
          <Sparkles size={18} color="#E66C3D" />
          <span>ElectroMart AI</span>
        </button>
      ) : (
        <div
          className="card"
          style={{
            width: 'min(380px, calc(100vw - 28px))',
            height: '520px',
            maxHeight: 'calc(100vh - 44px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 18px 40px rgba(23, 36, 59, 0.25)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: '#17243B',
              color: '#FFFFFF',
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#E66C3D',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Bot size={18} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px', fontFamily: 'var(--font-display)' }}>
                  ElectroMart AI Assistant
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
                  Live Store & Order Support
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Chat"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#CBD5E1',
                cursor: 'pointer',
                padding: '4px',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '14px',
              background: '#F7F8FA',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    maxWidth: '88%',
                    padding: '10px 13px',
                    borderRadius: m.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    background: m.sender === 'user' ? '#17243B' : '#FFFFFF',
                    color: m.sender === 'user' ? '#FFFFFF' : '#17243B',
                    border: m.sender === 'user' ? 'none' : '1px solid var(--border-subtle)',
                    fontSize: '13px',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-line',
                  }}
                >
                  {renderFormattedText(m.text)}
                </div>

                {/* Product results */}
                {m.products?.length > 0 && (
                  <div style={{ width: '92%', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {m.products.map((p) => (
                      <Link
                        key={p.id}
                        to={`/products/${p.id}`}
                        onClick={() => setOpen(false)}
                        style={{
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'center',
                          background: '#FFFFFF',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          padding: '8px',
                          textDecoration: 'none',
                          color: 'inherit',
                        }}
                      >
                        <img
                          src={resolveImageUrl(p.primary_image)}
                          alt={p.name}
                          style={{ width: '44px', height: '40px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
                          onError={(e) => { e.currentTarget.src = FALLBACK_PRODUCT_IMAGE; }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#17243B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {p.name}
                          </div>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#E66C3D' }}>
                            {formatCurrency(p.price)}
                            <span style={{ color: '#526078', fontWeight: 500, marginLeft: '6px', fontSize: '11px' }}>
                              ★ {Number(p.rating_avg || 0).toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Order results */}
                {m.orders?.length > 0 && (
                  <div style={{ width: '92%', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {m.orders.map((o) => (
                      <Link
                        key={o.id}
                        to={`/orders/${o.id}`}
                        onClick={() => setOpen(false)}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          background: '#FFFFFF',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          padding: '9px 11px',
                          textDecoration: 'none',
                          color: 'inherit',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#E66C3D' }}>{o.order_number}</div>
                          <div style={{ fontSize: '11px', color: '#526078' }}>{formatCurrency(o.total_amount)} · {o.payment_method}</div>
                        </div>
                        <span className={`badge ${getStatusBadgeClass(o.order_status)}`}>{o.order_status}</span>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Quick Suggestions */}
                {m.sender === 'bot' && m.suggestions?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxWidth: '94%' }}>
                    {m.suggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => sendMessage(sug)}
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: '999px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#17243B',
                          cursor: 'pointer',
                        }}
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MessageSquare size={14} /> Thinking...
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{
              display: 'flex',
              gap: '8px',
              padding: '10px 12px',
              background: '#FFFFFF',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <input
              type="text"
              className="form-input"
              placeholder="Ask about products, deals, or track order..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ flex: 1, fontSize: '13px', padding: '8px 10px' }}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              style={{ padding: '0 12px' }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
