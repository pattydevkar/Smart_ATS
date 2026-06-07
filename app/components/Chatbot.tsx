'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import styles from './Chatbot.module.css';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_CHIPS = [
  'How do I apply for a job?',
  'How does AI scoring work?',
  'How do I post a new job?',
  'What is a Fit Score?',
  'How to view candidates?',
];

// Very lightweight markdown → HTML renderer for chat bubbles
function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/^### (.+)$/gm, '<strong>$1</strong>')
    .replace(/^## (.+)$/gm, '<strong>$1</strong>')
    .replace(/^# (.+)$/gm, '<strong>$1</strong>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/^[-•] (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ol>${match}</ol>`)
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/\n/g, '<br/>')
    .replace(/^(.+)$/, '<p>$1</p>');
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await res.json();
      const reply = data.reply || "Sorry, I couldn't get a response. Please try again.";

      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: "⚠️ Network error — please check your connection and try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, isLoading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        id="chatbot-trigger"
        className={styles.trigger}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close SmartBot' : 'Open SmartBot — AI Assistant'}
        title={isOpen ? 'Close SmartBot' : 'SmartBot — Ask me anything!'}
      >
        <span className={`${styles.triggerIcon} ${isOpen ? styles.triggerIconOpen : ''}`}>
          {isOpen ? '✕' : '💬'}
        </span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className={styles.window} role="dialog" aria-label="SmartBot AI Assistant">
          {/* Header */}
          <div className={styles.windowHeader}>
            <div className={styles.botAvatar}>🤖</div>
            <div className={styles.botInfo}>
              <div className={styles.botName}>SmartBot</div>
              <div className={styles.botStatus}>
                <span className={styles.statusDot} />
                Online — AI Assistant
              </div>
            </div>
            <button className={styles.closeBtn} onClick={() => setIsOpen(false)} aria-label="Close chat">
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className={styles.messages}>
            {/* Welcome section */}
            <div className={styles.welcomeMsg}>
              <div className={styles.welcomeTitle}>👋 Hi there! I&apos;m SmartBot</div>
              <div className={styles.welcomeSubtitle}>
                Ask me anything about using SmartATS — or pick a quick question below.
              </div>
            </div>

            {/* Quick-action chips */}
            {messages.length === 0 && (
              <div className={styles.chips}>
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    className={styles.chip}
                    onClick={() => sendMessage(chip)}
                    disabled={isLoading}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Message history */}
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`${styles.msgRow} ${msg.role === 'user' ? styles.msgRowUser : ''}`}
              >
                <div className={`${styles.msgAvatar} ${msg.role === 'user' ? styles.msgAvatarUser : styles.msgAvatarBot}`}>
                  {msg.role === 'user' ? '👤' : '🤖'}
                </div>
                <div
                  className={`${styles.msgBubble} ${msg.role === 'user' ? styles.msgBubbleUser : styles.msgBubbleBot}`}
                  {...(msg.role === 'assistant'
                    ? { dangerouslySetInnerHTML: { __html: renderMarkdown(msg.content) } }
                    : { children: msg.content }
                  )}
                />
              </div>
            ))}

            {/* Typing indicator */}
            {isLoading && (
              <div className={styles.msgRow}>
                <div className={`${styles.msgAvatar} ${styles.msgAvatarBot}`}>🤖</div>
                <div className={styles.typingBubble}>
                  <span className={styles.typingDot} />
                  <span className={styles.typingDot} />
                  <span className={styles.typingDot} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className={styles.inputArea}>
            <textarea
              ref={inputRef}
              className={styles.chatInput}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me how to use SmartATS…"
              rows={1}
              disabled={isLoading}
            />
            <button
              className={styles.sendBtn}
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
            >
              ➤
            </button>
          </div>

          {/* Powered-by footer */}
          <div className={styles.poweredBy}>
            Powered by <span>Google Gemini</span> · SmartATS AI
          </div>
        </div>
      )}
    </>
  );
}
