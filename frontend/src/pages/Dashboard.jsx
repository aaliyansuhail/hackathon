import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from '../utils/toast';
import { useLanguage } from '../context/LanguageContext';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { language, toggleLanguage, t } = useLanguage();
  const [showUpload, setShowUpload] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportDate, setReportDate] = useState('');
  const [medicalInstituteName, setMedicalInstituteName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('auth_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {}
    }
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/logout', {}, { withCredentials: true });
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('auth_user');
    setUser(null);
    navigate('/login');
  };

  const openUpload = () => {
    setUploadError('');
    setFile(null);
    setShowUpload(true);
    setReportType('');
    setReportDate('');
    setMedicalInstituteName('');
    setDescription('');
  };

  const closeUpload = () => {
    if (uploading) return;
    setShowUpload(false);
  };

  const onFileChange = (e) => {
    setUploadError('');
    const f = e.target.files?.[0];
    if (f) {
      const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
      if (!allowed.includes(f.type)) {
        setUploadError('Only PDF or image files are allowed');
        setFile(null);
        return;
      }
      setFile(f);
    } else {
      setFile(null);
    }
  };

  const uploadReport = async () => {
    try {
      setUploadError('');
      if (!file) {
        setUploadError('Please select a file');
        toast.error('No File Selected', 'Please choose a file to upload');
        return;
      }
      setUploading(true);
      const fd = new FormData();
      fd.append('file', file);
      if (reportType) fd.append('reportType', reportType);
      if (reportDate) fd.append('reportDate', reportDate);
      if (medicalInstituteName) fd.append('medicalInstituteName', medicalInstituteName);
      if (description) fd.append('description', description);
      await axios.post('http://localhost:5000/api/reports/upload', fd, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowUpload(false);
      toast.success('Upload Successful', 'Your medical report has been uploaded successfully');
      navigate('/stored-reports');
    } catch (e) {
      const msg = e?.response?.data?.message || 'Upload failed';
      setUploadError(msg);
      toast.error('Upload Failed', msg);
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 420, margin: '40px auto', padding: 24 }}>
        <h2>Dashboard</h2>
        <p>You are not logged in.</p>
        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="med-page">
      <div className="med-nav">
        <div className="med-nav-inner">
          <div className="med-brand" onClick={() => navigate('/') }>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 21c-4.97 0-9-4.03-9-9S7.03 3 12 3s9 4.03 9 9c0 2.07-.7 3.98-1.88 5.49l1.27 1.27a1 1 0 01-1.41 1.41l-1.26-1.26A8.96 8.96 0 0112 21zm0-2a7 7 0 100-14 7 7 0 000 14zm-1.5-4h3l.75-3h2.25a.75.75 0 000-1.5h-2.62l-.62-2.5a.75.75 0 00-1.46 0L9.63 10.5H7a.75.75 0 000 1.5h2.25l.75 3z" fill="currentColor"/>
            </svg>
            <span>HealthMate</span>
          </div>
          <div className="med-nav-links">
            <Link to="/stored-reports" className="med-link-btn">{t('reports')}</Link>
            <Link to="/stored-vitals" className="med-link-btn">{t('vitals')}</Link>
            <Link to="/timeline" className="med-link-btn">{t('timeline')}</Link>
            <Link to="/chat-bot" className="med-link-btn">{t('chatBot')}</Link>
            <button onClick={toggleLanguage} className="med-button secondary" style={{ marginRight: 8 }} title="Toggle Language">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 8h14M5 8a2 2 0 110-4m0 4a2 2 0 100 4m14-4a2 2 0 110-4m0 4a2 2 0 100 4M2 18h7m0 0a3 3 0 106 0m-6 0a3 3 0 016 0m6 0h-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {language === 'en' ? 'اردو' : 'EN'}
            </button>
            <button className="med-button danger" onClick={handleLogout}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 17l5-5-5-5M21 12H9m3 9H6a2 2 0 01-2-2V5a2 2 0 012-2h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t('logout')}
            </button>
          </div>
        </div>
      </div>

      <div className="med-container">
        <div className="med-hero">
          <div>
            <div className="med-hero-title">{t('welcome')}, {user.fullName}</div>
            <div className="med-hero-sub">{user.email}</div>
          </div>
          <div className="med-hero-actions">
            <button className="med-button primary" onClick={openUpload}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t('uploadReport')}
            </button>
          </div>
        </div>

        <div className="med-grid" style={{ marginTop: 16 }}>
          <Link to="/stored-reports" className="med-card">
            <div className="med-card-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 3h6l4 4v12a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zm6 0v4h4" stroke="currentColor" strokeWidth="1.6"/>
                <path d="M8 13h8M8 9h5M8 17h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="med-card-title">{t('storedReports')}</div>
            <div className="med-card-sub">{t('viewPreviewAnalyze')}</div>
          </Link>

          <Link to="/vitals" className="med-card">
            <div className="med-card-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 12h3l2 5 3-10 2 5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="med-card-title">{t('addVitals')}</div>
            <div className="med-card-sub">{language === 'en' ? 'Record your latest vitals' : 'Apni taaza vitals record karein'}</div>
          </Link>

          <Link to="/stored-vitals" className="med-card">
            <div className="med-card-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="med-card-title">{t('storedVitals')}</div>
            <div className="med-card-sub">{t('trackMonitor')}</div>
          </Link>

          <Link to="/timeline" className="med-card">
            <div className="med-card-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="med-card-title">{t('timeline')}</div>
            <div className="med-card-sub">{t('completeHistory')}</div>
          </Link>

          <Link to="/chat-bot" className="med-card">
            <div className="med-card-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 15a4 4 0 01-4 4H8l-5 3V6a4 4 0 014-4h10a4 4 0 014 4v9z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="med-card-title">{t('chatBot')}</div>
            <div className="med-card-sub">{t('askQuestions')}</div>
          </Link>
        </div>
      </div>

      {showUpload && (
        <div className="med-modal-overlay" onClick={closeUpload}>
          <div className="med-modal" onClick={(e) => e.stopPropagation()}>
            <div className="med-modal-header">
              <h3 className="med-modal-title">{t('uploadMedicalReport')}</h3>
            </div>
            <div className="med-modal-body">
              {uploadError && <div className="med-error">{uploadError}</div>}
              <div className="med-form-group">
                <label className="med-label">{t('selectFile')}</label>
                <input type="file" accept="application/pdf,image/*" onChange={onFileChange} className="med-input" />
              </div>
              <div className="med-form-group">
                <label className="med-label">{t('reportType')}</label>
                <input value={reportType} onChange={e => setReportType(e.target.value)} placeholder={t('reportTypePlaceholder')} className="med-input" />
              </div>
              <div className="med-form-group">
                <label className="med-label">{t('reportDate')}</label>
                <input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} className="med-input" />
              </div>
              <div className="med-form-group">
                <label className="med-label">{t('medicalInstitute')}</label>
                <input value={medicalInstituteName} onChange={e => setMedicalInstituteName(e.target.value)} placeholder={t('institutePlaceholder')} className="med-input" />
              </div>
              <div className="med-form-group">
                <label className="med-label">{t('description')}</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder={t('descriptionPlaceholder')} className="med-textarea" />
              </div>
            </div>
            <div className="med-modal-footer">
              <button className="med-button secondary" onClick={closeUpload} disabled={uploading}>{t('cancel')}</button>
              <button className="med-button primary" onClick={uploadReport} disabled={uploading || !file}>
                {uploading ? t('uploading') : t('upload')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
