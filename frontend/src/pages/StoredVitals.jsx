import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from '../utils/toast';
import { useLanguage } from '../context/LanguageContext';

export default function StoredVitals() {
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/vitals', { withCredentials: true });
        if (!mounted) return;
        setVitals(res?.data?.vitals || []);
      } catch (e) {
        if (!mounted) return;
        setError('Failed to load vitals');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false };
  }, []);

  const onOverview = (id) => {
    navigate(`/chat-bot?kind=vital&id=${id}`);
  };

  const onDelete = async (id, timestamp) => {
    const confirmMsg = `Are you sure you want to delete the vital record from ${timestamp}?`;
    if (!window.confirm(confirmMsg)) return;
    
    try {
      setDeleting(id);
      await axios.delete(`http://localhost:5000/api/vitals/${id}`, { withCredentials: true });
      setVitals(prev => prev.filter(v => v.id !== id));
      toast.success('Deleted Successfully', 'Vital record has been removed');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to delete vital';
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
            <Link to="/stored-reports" className="med-link-btn">{t('reports')}</Link>
            <Link to="/chat-bot" className="med-link-btn">{t('chatBot')}</Link>
          </div>
        </div>
      </div>

      <div className="med-container">
        <div className="med-hero">
          <div>
            <div className="med-hero-title">❤️‍🩹 {t('healthVitals')}</div>
            <div className="med-hero-sub">{t('trackMonitorVitals')}</div>
          </div>
          <div className="med-hero-actions">
            <button className="med-button primary" onClick={() => navigate('/vitals')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5v14m7-7H5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              {t('addVitals')}
            </button>
          </div>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div className="med-spinner" style={{ margin: '0 auto' }}></div>
            <div style={{ marginTop: 16, color: 'var(--gray-600)' }}>{t('loadingVitals')}</div>
          </div>
        )}
        
        {error && (
          <div className="med-error" style={{ padding: 20, borderRadius: 12 }}>{error}</div>
        )}
        
        {!loading && !error && vitals.length === 0 && (
          <div style={{ textAlign: 'center', padding: 80, background: 'white', borderRadius: 20, border: '1px solid var(--gray-200)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>❤️</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 8 }}>{t('noVitalsRecorded')}</div>
            <div style={{ color: 'var(--gray-600)', marginBottom: 24 }}>{t('startTracking')}</div>
            <button className="med-button primary" onClick={() => navigate('/vitals')}>
              {t('addVitals')}
            </button>
          </div>
        )}

        <div className="med-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {vitals.map(item => (
            <div key={item.id} className="med-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: 'var(--gray-500)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 8v5l3 2M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {new Date(item.createdAt).toLocaleString()}
                </div>
                {item.feeling && (
                  <span className="badge badge-info">{item.feeling}</span>
                )}
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 16 }}>
                {(item.systolicBp != null || item.diastolicBp != null) && (
                  <div style={{ background: 'var(--primary-50)', padding: 12, borderRadius: 10 }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 4 }}>🩸 Blood Pressure</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary-700)' }}>{item.systolicBp ?? '--'}/{item.diastolicBp ?? '--'}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>mmHg</div>
                  </div>
                )}
                {(item.heartRate != null) && (
                  <div style={{ background: 'var(--danger-500)', background: 'linear-gradient(135deg, #fee2e2, #fecaca)', padding: 12, borderRadius: 10 }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 4 }}>❤️ Heart Rate</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#dc2626' }}>{item.heartRate}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>bpm</div>
                  </div>
                )}
                {(item.bloodSugarLevel != null) && (
                  <div style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', padding: 12, borderRadius: 10 }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 4 }}>🍭 Blood Sugar</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#d97706' }}>{item.bloodSugarLevel}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>mg/dL</div>
                  </div>
                )}
                {(item.oxygenRate != null) && (
                  <div style={{ background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', padding: 12, borderRadius: 10 }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 4 }}>👨 Oxygen</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#2563eb' }}>{item.oxygenRate}%</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>SpO2</div>
                  </div>
                )}
                {(item.weight != null) && (
                  <div style={{ background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', padding: 12, borderRadius: 10 }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 4 }}>⚖️ Weight</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#4f46e5' }}>{item.weight}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>kg</div>
                  </div>
                )}
                {(item.height != null) && (
                  <div style={{ background: 'linear-gradient(135deg, #f3e8ff, #e9d5ff)', padding: 12, borderRadius: 10 }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 4 }}>📏 Height</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#9333ea' }}>{item.height}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>ft</div>
                  </div>
                )}
              </div>
              
              {item.description && (
                <div style={{ fontSize: 13, color: 'var(--gray-600)', marginBottom: 16, padding: 12, background: 'var(--gray-50)', borderRadius: 8 }}>
                  📝 {item.description}
                </div>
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
                  onClick={() => onDelete(item.id, new Date(item.createdAt).toLocaleString())}
                  disabled={deleting === item.id}
                  title="Delete this vital record"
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
          ))}
        </div>
      </div>
    </div>
  );
}
