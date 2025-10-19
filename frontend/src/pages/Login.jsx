import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import toast from '../utils/toast';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const { register, handleSubmit, formState: { errors, isValid, isSubmitting } } = useForm({ mode: 'onChange' });
  
  useEffect(() => {
    // Check if user was redirected after email verification
    if (searchParams.get('verified') === 'true') {
      setSuccessMessage('Email verified successfully! You can now log in.');
      // Remove the query parameter from URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [searchParams]);

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const res = await axios.post(
        'http://localhost:5000/api/auth/login',
        {
          email: data.email,
          password: data.password
        },
        { withCredentials: true }
      );
      const user = res?.data?.user;
      localStorage.setItem('auth_user', JSON.stringify(user));
      toast.success('Welcome Back!', `Signed in as ${user.fullName}`);
      navigate('/dashboard');
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        setServerError('Invalid credentials');
        toast.error('Login Failed', 'Invalid email or password');
      } else {
        const msg = err?.response?.data?.message || 'Something went wrong';
        setServerError(msg);
        toast.error('Login Failed', msg);
      }
    }
  };

  return (
    <div className="med-auth-page">
      <div className="med-auth-card">
        <div className="med-auth-logo">
          <div className="med-auth-logo-text">HealthMate</div>
        </div>
        <h2 className="med-auth-title">Welcome Back</h2>
        <p className="med-auth-subtitle">Sign in to access your health dashboard</p>
        
        {successMessage && (
          <div style={{ 
            backgroundColor: 'var(--success-500)', 
            color: 'white', 
            padding: 12, 
            marginBottom: 20, 
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 500
          }}>
            ✓ {successMessage}
          </div>
        )}
        {serverError && <div className="med-error" style={{ marginBottom: 20 }}>⚠ {serverError}</div>}
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="med-form-group">
            <label className="med-label">Email Address</label>
            <input
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' }
              })}
              className="med-input"
              placeholder="name@example.com"
            />
            {errors.email && <div className="med-error">{errors.email.message}</div>}
          </div>
          <div className="med-form-group">
            <label className="med-label">Password</label>
            <input
              type="password"
              {...register('password', {
                required: 'Password is required'
              })}
              className="med-input"
              placeholder="Enter your password"
            />
            {errors.password && <div className="med-error">{errors.password.message}</div>}
          </div>
          <button type="submit" disabled={!isValid || isSubmitting} className="med-button primary" style={{ width: '100%', marginTop: 8 }}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="text-center mt-4" style={{ color: 'var(--gray-600)' }}>
          Don't have an account? <Link to="/signup" style={{ color: 'var(--primary-600)', fontWeight: 600 }}>Create one</Link>
        </div>
      </div>
    </div>
  );
}
