import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from '../utils/toast';
import { useLanguage } from '../context/LanguageContext';

export default function StoredReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/reports', { withCredentials: true });
        if (!mounted) return;
        setReports(res?.data?.reports || []);
      } catch (e) {
        if (!mounted) return;
        setError('Failed to load reports');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false };
  }, []);

  const onOverview = (id) => {
    navigate(`/chat-bot?kind=report&id=${id}`);
  };

  const onDelete = async (id, name) => {
    const confirmMsg = `Are you sure you want to delete "${name}"?`;
    if (!window.confirm(confirmMsg)) return;
    
    try {
      setDeleting(id);
      await axios.delete(`http://localhost:5000/api/reports/${id}`, { withCredentials: true });
      setReports(prev => prev.filter(r => r.id !== id));
      toast.success('Deleted Successfully', 'Report has been removed');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to delete report';
      toast.error('Delete Failed', msg);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="med-page">
      <div className="med-nav">
        <div className="med-nav-inner">
          <div className="med-brand" onClick={() => navigate('/dashboard')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 21c-4.97 0-9-4.03-9-9S7.03 3 12 3s9 4.03 9 9c0 2.07-.7 3.98-1.88 5.49l1.27 1.27a1 1 0 01-1.41 1.41l-1.26-1.26A8.96 8.96 0 0112 21zm0-2a7 7 0 100-14 7 7 0 000 14zm-1.5-4h3l.75-3h2.25a.75.75 0 000-1.5h-2.62l-.62-2.5a.75.75 0 00-1.46 0L9.63 10.5H7a.75.75 0 000 1.5h2.25l.75 3z" fill="currentColor"/>
            </svg>
            <span>HealthMate</span>
          </div>
          <div className="med-nav-links">
            <Link to="/dashboard" className="med-link-btn">{t('dashboard')}</Link>
            <Link to="/stored-vitals" className="med-link-btn">{t('vitals')}</Link>
            <Link to="/chat-bot" className="med-link-btn">{t('chatBot')}</Link>
          </div>
        </div>
      </div>

      <div className="med-container">
        <div className="med-hero">
          <div>
            <div className="med-hero-title">📄 {t('medicalReports')}</div>
            <div className="med-hero-sub">{t('viewAnalyze')}</div>
          </div>
          <div className="med-hero-actions">
            <button className="med-button primary" onClick={() => navigate('/dashboard')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t('uploadNew')}
            </button>
          </div>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div className="med-spinner" style={{ margin: '0 auto' }}></div>
            <div style={{ marginTop: 16, color: 'var(--gray-600)' }}>{t('loadingReports')}</div>
          </div>
        )}
        
        {error && (
          <div className="med-error" style={{ padding: 20, borderRadius: 12 }}>{error}</div>
        )}
        
        {!loading && !error && reports.length === 0 && (
          <div style={{ textAlign: 'center', padding: 80, background: 'white', borderRadius: 20, border: '1px solid var(--gray-200)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 8 }}>{t('noReportsYet')}</div>
            <div style={{ color: 'var(--gray-600)', marginBottom: 24 }}>{t('uploadFirst')}</div>
            <button className="med-button primary" onClick={() => navigate('/dashboard')}>
              {t('uploadReport')}
            </button>
          </div>
        )}

        <div className="med-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {reports.map(item => {
            const url = `http://localhost:5000${item.fileUrl}`;
            const isImage = item.fileType.startsWith('image/');
            return (
              <div key={item.id} className="med-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, var(--primary-50), var(--primary-100))', position: 'relative', overflow: 'hidden' }}>
                  {isImage ? (
                    <img src={url} alt={item.originalName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 48, marginBottom: 8 }}>📄</div>
                      <a href={url} target="_blank" rel="noreferrer" className="med-button secondary" style={{ fontSize: 13 }}>Open PDF</a>
                    </div>
                  )}
                </div>
                <div style={{ padding: 20 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--gray-900)', marginBottom: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.originalName}</div>
                  <div style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 8v5l3 2M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                  
                  {(item.reportType || item.medicalInstituteName) && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      {item.reportType && <span className="badge badge-info">{item.reportType}</span>}
                      {item.medicalInstituteName && <span className="badge badge-gray">{item.medicalInstituteName}</span>}
                    </div>
                  )}
                  
                  {item.description && (
                    <div style={{ fontSize: 13, color: 'var(--gray-600)', marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.description}</div>
                  )}
                  
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="med-button primary" style={{ flex: 1 }} onClick={() => onOverview(item.id)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                      </svg>
                      {t('aiOverview')}
                    </button>
                    <button 
                      className="med-button danger" 
                      onClick={() => onDelete(item.id, item.originalName)}
                      disabled={deleting === item.id}
                      title="Delete this report"
                    >
                      {deleting === item.id ? (
                        <div className="med-spinner" style={{ width: 16, height: 16 }}></div>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6m4-6v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
