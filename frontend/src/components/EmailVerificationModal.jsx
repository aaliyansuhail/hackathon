import { useState } from 'react';
import axios from 'axios';

export default function EmailVerificationModal({ isOpen, onClose, email }) {
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');

  const handleResendEmail = async () => {
    setIsResending(true);
    setResendMessage('');
    setResendError('');
    
    try {
      const response = await axios.post('http://localhost:5000/api/auth/resend-verification', { email });
      setResendMessage('Verification email sent successfully! Please check your inbox.');
      
      // If in test mode, show preview URL
      if (response.data.previewUrl) {
        console.log('Test email preview:', response.data.previewUrl);
        setResendMessage(prev => prev + ' (Check console for test email preview)');
      }
    } catch (error) {
      setResendError(error.response?.data?.message || 'Failed to resend verification email');
    } finally {
      setIsResending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 32,
        maxWidth: 500,
        width: '90%',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
      }}>
        <div style={{ textAlign: 'center' }}>
          {/* Email Icon */}
          <div style={{
            width: 80,
            height: 80,
            margin: '0 auto 20px',
            backgroundColor: '#4CAF50',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <svg width="40" height="40" fill="white" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>

          <h2 style={{ marginBottom: 16, color: '#333' }}>Verify Your Email</h2>
          
          <p style={{ marginBottom: 20, color: '#666', lineHeight: 1.6 }}>
            We've sent a verification email to:
          </p>
          
          <p style={{
            marginBottom: 20,
            padding: '10px 15px',
            backgroundColor: '#f5f5f5',
            borderRadius: 6,
            fontWeight: 'bold',
            color: '#333',
            wordBreak: 'break-all'
          }}>
            {email}
          </p>
          
          <p style={{ marginBottom: 24, color: '#666', lineHeight: 1.6 }}>
            Please check your email and click the verification link to complete your registration. 
            The link will expire in 24 hours.
          </p>

          {/* Messages */}
          {resendMessage && (
            <div style={{
              marginBottom: 16,
              padding: 12,
              backgroundColor: '#d4edda',
              color: '#155724',
              borderRadius: 6,
              fontSize: 14
            }}>
              {resendMessage}
            </div>
          )}
          
          {resendError && (
            <div style={{
              marginBottom: 16,
              padding: 12,
              backgroundColor: '#f8d7da',
              color: '#721c24',
              borderRadius: 6,
              fontSize: 14
            }}>
              {resendError}
            </div>
          )}

          <div style={{ 
            borderTop: '1px solid #eee',
            marginTop: 24,
            paddingTop: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}>
            <p style={{ color: '#999', fontSize: 13, marginBottom: 8 }}>
              Didn't receive the email? Check your spam folder or
            </p>
            
            <button
              onClick={handleResendEmail}
              disabled={isResending}
              style={{
                padding: '10px 24px',
                backgroundColor: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: isResending ? 'not-allowed' : 'pointer',
                opacity: isResending ? 0.6 : 1,
                transition: 'opacity 0.2s'
              }}
            >
              {isResending ? 'Resending...' : 'Resend Verification Email'}
            </button>
            
            <button
              onClick={onClose}
              style={{
                padding: '10px 24px',
                backgroundColor: 'transparent',
                color: '#666',
                border: '1px solid #ddd',
                borderRadius: 6,
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#f5f5f5'}
              onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
