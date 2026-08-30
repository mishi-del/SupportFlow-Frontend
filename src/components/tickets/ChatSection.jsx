import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, MessageSquare, Loader2, Paperclip, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ticketApi } from '../../api/ticketApi';

export const ChatSection = ({ ticketId, initialMessages = [], isResolved = false }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState(initialMessages);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const isMountedRef = useRef(true);

  // Sync initial messages if provided
  useEffect(() => {
    if (initialMessages && initialMessages.length > 0) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  // REST Polling: Fetch new messages every 3.5 seconds while ticket is open
  const fetchMessages = useCallback(async () => {
    if (!ticketId || !isMountedRef.current) return;
    try {
      const res = await ticketApi.getMessages(ticketId);
      if (res.messages && isMountedRef.current) {
        setMessages((prev) => {
          // Compare lengths / last message ID before triggering state re-render
          if (res.messages.length === prev.length) {
            const lastPrev = prev[prev.length - 1];
            const lastNew = res.messages[res.messages.length - 1];
            if (lastPrev?._id === lastNew?._id) return prev;
          }
          return res.messages;
        });
      }
    } catch (err) {
      // Silently catch polling errors
    }
  }, [ticketId]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchMessages();

    const intervalId = setInterval(() => {
      fetchMessages();
    }, 3500);

    return () => {
      isMountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [ticketId, fetchMessages]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || sending) return;

    const textToSend = inputText.trim();
    setInputText('');

    try {
      setSending(true);
      const res = await ticketApi.addMessage(ticketId, textToSend);
      if (res.newMessage) {
        setMessages((prev) => [...prev, res.newMessage]);
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setInputText(textToSend);
    } finally {
      setSending(false);
    }
  };

  const formatMessageTime = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col h-[520px] overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">Request Discussion</h4>
            <p className="text-[11px] text-slate-500">Live REST-synced messaging thread</p>
          </div>
        </div>
        {isResolved && (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Request Completed
          </span>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/30">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-4">
            <MessageSquare className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm font-medium">No messages yet</p>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Start the discussion with questions, updates, or troubleshooting notes.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe =
              msg.sender?._id?.toString() === user?.id?.toString() ||
              msg.sender?.toString() === user?.id?.toString() ||
              msg.senderName === user?.name;

            const isWorkerSender = msg.senderRole === 'worker';
            const isAdminSender = msg.senderRole === 'admin';

            return (
              <div
                key={msg._id || idx}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                {/* Sender Header */}
                <div className="flex items-center space-x-1.5 mb-1 px-1">
                  <span className="text-[11px] font-bold text-slate-600">
                    {msg.senderName || (isMe ? 'You' : 'Participant')}
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                      isAdminSender
                        ? 'bg-rose-100 text-rose-700'
                        : isWorkerSender
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {msg.senderRole || 'Customer'}
                  </span>
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] sm:max-w-[70%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                    isMe
                      ? 'bg-primary-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>

                  {/* Attachments if any */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-white/20 space-y-1">
                      {msg.attachments.map((att, aIdx) => (
                        <a
                          key={aIdx}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center space-x-1.5 text-xs underline ${
                            isMe ? 'text-white/90 hover:text-white' : 'text-primary-600 hover:text-primary-700'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span className="truncate">{att.originalName}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Timestamp */}
                <span className="text-[10px] text-slate-400 mt-1 px-1">
                  {formatMessageTime(msg.createdAt)}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSendMessage}
        className="p-3 sm:p-4 border-t border-slate-100 bg-white flex items-center space-x-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isResolved ? 'Request is resolved. Type a follow up...' : 'Type your message here...'}
          className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || sending}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-1.5 transition-all shadow-sm shadow-primary-500/20"
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
