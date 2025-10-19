import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from '../utils/toast';
import { useLanguage } from '../context/LanguageContext';

export default function Timeline() {
  const [tab, setTab] = useState('all'); // all | vitals | reports
  const [vitals, setVitals] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    Promise.all([
      axios.get('http://localhost:5000/api/vitals', { withCredentials: true }).catch(e => ({ error: e })),
      axios.get('http://localhost:5000/api/reports', { withCredentials: true }).catch(e => ({ error: e }))
    ])
      .then(([vRes, rRes]) => {
        if (!mounted) return;
        if (vRes?.error && rRes?.error) {
          setError('Failed to load vitals and reports');
          return;
        }
        if (!vRes?.error) setVitals(vRes?.data?.vitals || []);
        if (!rRes?.error) setReports(rRes?.data?.reports || []);
      })
      .catch(() => {
        if (mounted) setError('Failed to load data');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false };
  }, []);

  const allItems = useMemo(() => {
    const v = (vitals || []).map(v => ({
      id: `v-${v.id}`,
      type: 'vital',
      createdAt: v.createdAt,
      data: v
    }));
    const r = (reports || []).map(r => ({
      id: `r-${r.id}`,
      type: 'report',
      createdAt: r.createdAt,
      data: r
    }));
    return [...v, ...r].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [vitals, reports]);

  const vitalsSorted = useMemo(() => {
    return (vitals || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [vitals]);

  const reportsSorted = useMemo(() => {
    return (reports || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [reports]);

  const renderVital = (v) => (
    <div key={`v-${v.id}`} className="timeline-item" style={{ animationDelay: '0.1s' }}>
      <div className="timeline-marker" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
        ❤️
      </div>
      <div className="timeline-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 4 }}>
              Health Vitals Recorded
            </div>
            <div style={{ fontSize: 13, color: 'var(--gray-500)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 8v5l3 2M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {new Date(v.createdAt).toLocaleString()}
            </div>
          </div>
          {v.feeling && <span className="badge badge-info">{v.feeling}</span>}
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 12 }}>
          {(v.systolicBp != null || v.diastolicBp != null) && (
            <div style={{ background: 'var(--primary-50)', padding: 10, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--gray-600)', marginBottom: 2 }}>🩸 BP</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary-700)' }}>{v.systolicBp ?? '--'}/{v.diastolicBp ?? '--'}</div>
            </div>
          )}
          {(v.heartRate != null) && (
            <div style={{ background: 'linear-gradient(135deg, #fee2e2, #fecaca)', padding: 10, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--gray-600)', marginBottom: 2 }}>❤️ Heart</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#dc2626' }}>{v.heartRate} bpm</div>
            </div>
          )}
          {(v.bloodSugarLevel != null) && (
            <div style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', padding: 10, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--gray-600)', marginBottom: 2 }}>🍭 Sugar</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#d97706' }}>{v.bloodSugarLevel}</div>
            </div>
          )}
          {(v.oxygenRate != null) && (
            <div style={{ background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', padding: 10, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--gray-600)', marginBottom: 2 }}>👨 O₂</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#2563eb' }}>{v.oxygenRate}%</div>
            </div>
          )}
          {(v.weight != null) && (
            <div style={{ background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', padding: 10, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--gray-600)', marginBottom: 2 }}>⚖️ Weight</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#4f46e5' }}>{v.weight} kg</div>
            </div>
          )}
          {(v.height != null) && (
            <div style={{ background: 'linear-gradient(135deg, #f3e8ff, #e9d5ff)', padding: 10, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--gray-600)', marginBottom: 2 }}>📏 Height</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#9333ea' }}>{v.height} ft</div>
            </div>
          )}
        </div>
        
        {v.description && (
          <div style={{ fontSize: 13, color: 'var(--gray-600)', padding: 10, background: 'var(--gray-50)', borderRadius: 8 }}>
            📝 {v.description}
          </div>
        )}
      </div>
    </div>
  );

  const renderReport = (r) => {
    const url = `http://localhost:5000${r.fileUrl}`;
    const isImage = r.fileType?.startsWith('image/');
    return (
      <div key={`r-${r.id}`} className="timeline-item" style={{ animationDelay: '0.1s' }}>
        <div className="timeline-marker" style={{ background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)' }}>
          📄
        </div>
        <div className="timeline-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 4 }}>
                Medical Report Uploaded
              </div>
              <div style={{ fontSize: 13, color: 'var(--gray-500)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 8v5l3 2M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {new Date(r.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
          
          <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--gray-800)', marginBottom: 12 }}>
            📋 {r.originalName}
          </div>
          
          {(r.reportType || r.medicalInstituteName) && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {r.reportType && <span className="badge badge-info">{r.reportType}</span>}
              {r.medicalInstituteName && <span className="badge badge-gray">{r.medicalInstituteName}</span>}
            </div>
          )}
          
          <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, var(--primary-50), var(--primary-100))', borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
            {isImage ? (
              <img src={url} alt={r.originalName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 8 }}>📄</div>
                <a href={url} target="_blank" rel="noreferrer" className="med-button secondary" style={{ fontSize: 13 }}>Open PDF</a>
              </div>
            )}
          </div>
          
          {r.description && (
            <div style={{ fontSize: 13, color: 'var(--gray-600)', padding: 10, background: 'var(--gray-50)', borderRadius: 8 }}>
              📝 {r.description}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div className="med-spinner" style={{ margin: '0 auto' }}></div>
          <div style={{ marginTop: 16, color: 'var(--gray-600)' }}>Loading timeline...</div>
        </div>
      );
    }
    
    if (error) {
      return <div className="med-error" style={{ padding: 20, borderRadius: 12 }}>{error}</div>;
    }

    if (tab === 'all') {
      if (allItems.length === 0) {
        return (
          <div style={{ textAlign: 'center', padding: 80, background: 'white', borderRadius: 20, border: '1px solid var(--gray-200)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📅</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 8 }}>No Timeline Entries</div>
            <div style={{ color: 'var(--gray-600)', marginBottom: 24 }}>Start your health journey by adding vitals or uploading reports</div>
          </div>
        );
      }
      return (
        <div className="timeline-container">
          {allItems.map(item => item.type === 'vital' ? renderVital(item.data) : renderReport(item.data))}
        </div>
      );
    }

    if (tab === 'vitals') {
      if (vitalsSorted.length === 0) {
        return (
          <div style={{ textAlign: 'center', padding: 80, background: 'white', borderRadius: 20, border: '1px solid var(--gray-200)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>❤️</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 8 }}>No Vitals Recorded</div>
            <div style={{ color: 'var(--gray-600)', marginBottom: 24 }}>Track your health by recording your first vitals</div>
            <button className="med-button primary" onClick={() => navigate('/vitals')}>Add Vitals</button>
          </div>
        );
      }
      return (
        <div className="timeline-container">
          {vitalsSorted.map(v => renderVital(v))}
        </div>
      );
    }

    if (tab === 'reports') {
      if (reportsSorted.length === 0) {
        return (
          <div style={{ textAlign: 'center', padding: 80, background: 'white', borderRadius: 20, border: '1px solid var(--gray-200)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 8 }}>No Reports Uploaded</div>
            <div style={{ color: 'var(--gray-600)', marginBottom: 24 }}>Upload your first medical report to get started</div>
            <button className="med-button primary" onClick={() => navigate('/dashboard')}>Upload Report</button>
          </div>
        );
      }
      return (
        <div className="timeline-container">
          {reportsSorted.map(r => renderReport(r))}
        </div>
      );
    }

    return null;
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
            <Link to="/stored-vitals" className="med-link-btn">{t('vitals')}</Link>
            <Link to="/chat-bot" className="med-link-btn">{t('chatBot')}</Link>
          </div>
        </div>
      </div>

      <div className="med-container">
        <div className="med-hero">
          <div>
            <div className="med-hero-title">📅 {t('healthTimeline')}</div>
            <div className="med-hero-sub">{t('completeJourney')}</div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 16, padding: 20, marginBottom: 24, boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button 
              onClick={() => setTab('all')} 
              className={tab === 'all' ? 'med-button primary' : 'med-button secondary'}
              style={{ flex: '1 1 auto', minWidth: 100 }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              {t('all')}
            </button>
            <button 
              onClick={() => setTab('vitals')} 
              className={tab === 'vitals' ? 'med-button primary' : 'med-button secondary'}
              style={{ flex: '1 1 auto', minWidth: 100 }}
            >
              ❤️ {t('vitals')}
            </button>
            <button 
              onClick={() => setTab('reports')} 
              className={tab === 'reports' ? 'med-button primary' : 'med-button secondary'}
              style={{ flex: '1 1 auto', minWidth: 100 }}
            >
              📄 {t('reports')}
            </button>
          </div>
        </div>

        {renderContent()}
      </div>
    </div>
  );
}
