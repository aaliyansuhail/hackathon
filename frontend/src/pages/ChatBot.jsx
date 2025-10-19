import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from '../utils/toast';
import { useLanguage } from '../context/LanguageContext';

export default function ChatBot() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [overviewRunning, setOverviewRunning] = useState(false);
  const [filter, setFilter] = useState('all'); // all | report | vital
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState('manual:global');
  const [uploading, setUploading] = useState(false);
  const lastTriggerKeyRef = useRef('');
  const didTriggerRef = useRef(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const kind = params.get('kind'); // 'report' | 'vital'
  const refId = params.get('id');
  const urlChatId = params.get('chatId');

  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const pickFile = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const onFileSelected = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('file', file);
      const res = await axios.post('http://localhost:5000/api/reports/upload', fd, {
        withCredentials: true
      });
      const id = res?.data?.report?.id;
      if (id) {
        navigate(`/chat-bot?kind=report&id=${id}`);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to upload file');
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/ai/history', { withCredentials: true });
      setMessages(res?.data?.messages || []);
    } catch (e) {
      setError('Failed to load chat history');
    } finally {
      setLoading(false);
      setTimeout(scrollToBottom, 0);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    const runOverview = async () => {
      if (!kind || !refId) return;
      const key = `${kind}:${refId}`;
      if (lastTriggerKeyRef.current === key) return;
      lastTriggerKeyRef.current = key;
      try {
        setOverviewRunning(true);
        await axios.post('http://localhost:5000/api/ai/overview', { kind, id: refId }, { withCredentials: true });
        await loadHistory();
      } catch (e) {
        setError(e?.response?.data?.detail || e?.response?.data?.message || 'Failed to get overview');
      } finally {
        setOverviewRunning(false);
      }
    };
    runOverview();
  }, [kind, refId]);

  useEffect(() => {
    const next = urlChatId ? urlChatId : (kind && refId ? `${kind}:${refId}` : null);
    if (next && next !== selectedChatId) {
      setSelectedChatId(next);
    }
  }, [urlChatId, kind, refId, selectedChatId]);

  const onSend = async () => {
    if (!input.trim()) return;
    try {
      setSending(true);
      const res = await axios.post('http://localhost:5000/api/ai/ask', { content: input, chatId: selectedChatId, title: currentChatTitle }, { withCredentials: true });
      setInput('');
      // Optimistic append
      await loadHistory();
    } catch (e) {
      setError(e?.response?.data?.detail || e?.response?.data?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  const filtered = useMemo(() => {
    let base = messages;
    if (selectedChatId) {
      base = base.filter(m => (m.chatId || 'manual:global') === selectedChatId);
    }
    if (filter === 'all') return base;
    if (filter === 'report') return base.filter(m => (m.source === 'report' || m.refType === 'report'));
    if (filter === 'vital') return base.filter(m => (m.source === 'vital' || m.refType === 'vital'));
    return base;
  }, [messages, selectedChatId, filter]);

  const groupedHistory = useMemo(() => {
    const map = new Map();
    for (const m of messages) {
      const cid = m.chatId || 'manual:global';
      const entry = map.get(cid) || { chatId: cid, title: '', firstMessage: '', lastTime: new Date(0) };
      if (!entry.title && m.title) entry.title = m.title;
      if (!entry.firstMessage && m.role === 'user' && typeof m.content === 'string') {
        entry.firstMessage = m.content.length > 50 ? m.content.slice(0, 50) + '...' : m.content;
      }
      const at = new Date(m.createdAt);
      if (at > entry.lastTime) entry.lastTime = at;
      map.set(cid, entry);
    }
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const groups = { today: [], yesterday: [], week: [], month: [], older: [] };
    const toItem = (e) => {
      const fallback = e.chatId.startsWith('report:') ? 'Report Overview' : e.chatId.startsWith('vital:') ? 'Vitals Overview' : 'Manual Chat';
      const displayTitle = (e.title && e.title !== 'Manual Chat') ? e.title : (e.firstMessage || fallback);
      return {
        id: e.chatId,
        chatId: e.chatId,
        title: displayTitle,
        time: e.lastTime
      };
    };
    for (const e of map.values()) {
      if (e.lastTime >= today) groups.today.push(toItem(e));
      else if (e.lastTime >= yesterday) groups.yesterday.push(toItem(e));
      else if (e.lastTime >= weekAgo) groups.week.push(toItem(e));
      else if (e.lastTime >= monthAgo) groups.month.push(toItem(e));
      else groups.older.push(toItem(e));
    }
    const sortDesc = (a, b) => b.time - a.time;
    groups.today.sort(sortDesc);
    groups.yesterday.sort(sortDesc);
    groups.week.sort(sortDesc);
    groups.month.sort(sortDesc);
    groups.older.sort(sortDesc);
    return groups;
  }, [messages]);

  const currentChatTitle = useMemo(() => {
    const items = messages.filter(m => (m.chatId || 'manual:global') === selectedChatId);
    const titled = items.find(m => m.title && m.title.trim());
    if (titled) return titled.title;
    if (selectedChatId.startsWith('report:')) return 'Report Overview';
    if (selectedChatId.startsWith('vital:')) return 'Vitals Overview';
    return 'Manual Chat';
  }, [messages, selectedChatId]);

  return (
    <div className="chatbot-container">
      {/* Enhanced Sidebar */}
      <div className={`chatbot-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="chatbot-sidebar-header">
          <div className="chatbot-brand">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
            </svg>
            <span>{t('healthMateAI')}</span>
          </div>
          <button 
            onClick={() => { const id = `manual:${Date.now()}`; setSelectedChatId(id); navigate(`/chat-bot?chatId=${encodeURIComponent(id)}`); setInput(''); setError(''); }}
            className="chatbot-new-chat-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 5v14m7-7H5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {t('newChat')}
          </button>
        </div>
        <div className="chatbot-sidebar-content">
          {groupedHistory.today.length > 0 && (
            <div className="chatbot-history-group">
              <div className="chatbot-history-label">{t('today')}</div>
              {groupedHistory.today.map(s => (
                <div key={s.id} onClick={() => { setSelectedChatId(s.chatId); navigate(`/chat-bot?chatId=${encodeURIComponent(s.chatId)}`); }} className={`chatbot-history-item ${selectedChatId===s.chatId ? 'active' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                  </svg>
                  <span>{s.title}</span>
                </div>
              ))}
            </div>
          )}
          {groupedHistory.yesterday.length > 0 && (
            <div className="chatbot-history-group">
              <div className="chatbot-history-label">{t('yesterday')}</div>
              {groupedHistory.yesterday.map(s => (
                <div key={s.id} onClick={() => { setSelectedChatId(s.chatId); navigate(`/chat-bot?chatId=${encodeURIComponent(s.chatId)}`); }} className={`chatbot-history-item ${selectedChatId===s.chatId ? 'active' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                  </svg>
                  <span>{s.title}</span>
                </div>
              ))}
            </div>
          )}
          {groupedHistory.week.length > 0 && (
            <div className="chatbot-history-group">
              <div className="chatbot-history-label">{t('previous7Days')}</div>
              {groupedHistory.week.map(s => (
                <div key={s.id} onClick={() => { setSelectedChatId(s.chatId); navigate(`/chat-bot?chatId=${encodeURIComponent(s.chatId)}`); }} className={`chatbot-history-item ${selectedChatId===s.chatId ? 'active' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                  </svg>
                  <span>{s.title}</span>
                </div>
              ))}
            </div>
          )}
          {groupedHistory.month.length > 0 && (
            <div className="chatbot-history-group">
              <div className="chatbot-history-label">{t('previous30Days')}</div>
              {groupedHistory.month.map(s => (
                <div key={s.id} onClick={() => { setSelectedChatId(s.chatId); navigate(`/chat-bot?chatId=${encodeURIComponent(s.chatId)}`); }} className={`chatbot-history-item ${selectedChatId===s.chatId ? 'active' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                  </svg>
                  <span>{s.title}</span>
                </div>
              ))}
            </div>
          )}
          {groupedHistory.older.length > 0 && (
            <div className="chatbot-history-group">
              <div className="chatbot-history-label">{t('older')}</div>
              {groupedHistory.older.map(s => (
                <div key={s.id} onClick={() => { setSelectedChatId(s.chatId); navigate(`/chat-bot?chatId=${encodeURIComponent(s.chatId)}`); }} className={`chatbot-history-item ${selectedChatId===s.chatId ? 'active' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                  </svg>
                  <span>{s.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="chatbot-sidebar-footer">
          <Link to="/dashboard" className="chatbot-footer-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {t('dashboard')}
          </Link>
        </div>
      </div>
      
      {/* Main Chat Area */}
      <div className="chatbot-main">
        <div className="chatbot-header">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="chatbot-toggle-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          <div className="chatbot-header-title">
            <div className="chatbot-title-main">💬 {currentChatTitle}</div>
            <div className="chatbot-title-sub">{t('aiPoweredAssistant')}</div>
          </div>
          <div className="chatbot-header-actions">
            <button onClick={() => setFilter('all')} className={`chatbot-filter-btn ${filter==='all' ? 'active' : ''}`}>{t('all')}</button>
            <button onClick={() => setFilter('report')} className={`chatbot-filter-btn ${filter==='report' ? 'active' : ''}`}>📄 {t('reports')}</button>
            <button onClick={() => setFilter('vital')} className={`chatbot-filter-btn ${filter==='vital' ? 'active' : ''}`}>❤️ {t('vitals')}</button>
            <button onClick={loadHistory} className="chatbot-refresh-btn" title="Refresh">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 4v6h6M23 20v-6h-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
        
        {error && <div className="chatbot-error">⚠ {error}</div>}
        {overviewRunning && (
          <div className="chatbot-generating">
            <div className="med-spinner" style={{ width: 20, height: 20 }}></div>
            <span>{t('generatingOverview')}</span>
          </div>
        )}
        
        <div ref={scrollRef} className="chatbot-messages">
          {loading ? (
            <div className="chatbot-loading">
              <div className="med-spinner"></div>
              <div>{t('loadingConversation')}</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="chatbot-empty">
              <div className="chatbot-empty-icon">💬</div>
              <div className="chatbot-empty-title">{t('startConversation')}</div>
              <div className="chatbot-empty-text">{t('askAnything')}</div>
            </div>
          ) : (
            filtered.map(m => {
              const isPrompt = m.role === 'user' && ((m.source === 'report' || m.source === 'vital') || (m.refType === 'report' || m.refType === 'vital'));
              const isUser = m.role === 'user';
              return (
                <div key={m.id} className={`chatbot-message ${isUser ? 'user' : 'assistant'} ${isPrompt ? 'prompt' : ''}`}>
                  <div className="chatbot-message-avatar">
                    {isUser ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <div className="chatbot-message-content">
                    <div className="chatbot-message-header">
                      <span className="chatbot-message-role">{m.role === 'assistant' ? 'HealthMate AI' : (isPrompt ? 'System Prompt' : 'You')}</span>
                      <span className="chatbot-message-time">{new Date(m.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="chatbot-message-text">{m.content}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        <div className="chatbot-input-area">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/*"
            style={{ display: 'none' }}
            onChange={onFileSelected}
          />
          <div className="chatbot-input-wrapper">
            <button onClick={pickFile} disabled={uploading || sending} className="chatbot-attach-btn" title="Upload file">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('typeMessage')}
              className="chatbot-input"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend(); } }}
              disabled={sending || uploading}
            />
            <button onClick={onSend} disabled={sending || !input.trim()} className="chatbot-send-btn">
              {sending ? (
                <div className="med-spinner" style={{ width: 18, height: 18 }}></div>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          </div>
          {uploading && <div className="chatbot-uploading">📤 {t('uploadingFile')}</div>}
        </div>
      </div>
    </div>
  );
}
