import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import EmailVerificationModal from '../components/EmailVerificationModal';
import toast from '../utils/toast';

export default function Signup() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const { register, handleSubmit, watch, formState: { errors, isValid, isSubmitting } } = useForm({ mode: 'onChange' });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/signup', {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        gender: data.gender,
        age: parseInt(data.age)
      });
      
      // If verification is required, show the modal
      if (response.data.requiresVerification) {
        setRegisteredEmail(data.email);
        setShowVerificationModal(true);
        toast.success('Account Created!', 'Please check your email to verify your account');
        
        // Show preview URL in console for testing
        if (response.data.previewUrl) {
          console.log('Test email preview URL:', response.data.previewUrl);
        }
      } else {
        // This shouldn't happen with email verification enabled
        toast.success('Account Created!', 'You can now sign in');
        navigate('/login');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'Something went wrong';
      setServerError(msg);
      toast.error('Registration Failed', msg);
    }
  };

  return (
    <div className="med-auth-page">
      <div className="med-auth-card">
        <div className="med-auth-logo">
          <div className="med-auth-logo-text">HealthMate</div>
        </div>
        <h2 className="med-auth-title">Create Account</h2>
        <p className="med-auth-subtitle">Join us to manage your health journey</p>
        
        {serverError && <div className="med-error" style={{ marginBottom: 20 }}>⚠ {serverError}</div>}
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="med-form-group">
            <label className="med-label">Full Name</label>
            <input
              type="text"
              {...register('fullName', {
                required: 'Full name is required',
                minLength: { value: 3, message: 'Full name must be at least 3 characters' },
                maxLength: { value: 50, message: 'Full name must not exceed 50 characters' },
                pattern: {
                  value: /^[a-zA-Z\s]+$/,
                  message: 'Full name can only contain letters and spaces'
                },
                validate: {
                  noExtraSpaces: (value) => value.trim().length > 0 || 'Full name cannot be only spaces',
                  hasFirstAndLast: (value) => value.trim().split(/\s+/).length >= 2 || 'Please enter both first and last name'
                }
              })}
              className="med-input"
              placeholder="John Doe"
            />
            {errors.fullName && <div className="med-error">{errors.fullName.message}</div>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="med-form-group">
              <label className="med-label">Gender</label>
              <select
                {...register('gender', {
                  required: 'Please select your gender'
                })}
                className="med-select"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender && <div className="med-error">{errors.gender.message}</div>}
            </div>
            <div className="med-form-group">
              <label className="med-label">Age</label>
              <input
                type="number"
                {...register('age', {
                  required: 'Age is required',
                  min: { value: 13, message: 'You must be at least 13 years old' },
                  max: { value: 120, message: 'Please enter a valid age' },
                  validate: {
                    isInteger: (value) => Number.isInteger(Number(value)) || 'Age must be a whole number',
                    isPositive: (value) => Number(value) > 0 || 'Age must be a positive number'
                  }
                })}
                className="med-input"
                placeholder="25"
              />
              {errors.age && <div className="med-error">{errors.age.message}</div>}
            </div>
          </div>
          <div className="med-form-group">
            <label className="med-label">Email Address</label>
            <input
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: { 
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 
                  message: 'Please enter a valid email address' 
                },
                validate: {
                  noSpaces: (value) => !/\s/.test(value) || 'Email cannot contain spaces',
                  validDomain: (value) => {
                    const domain = value.split('@')[1];
                    return domain && domain.includes('.') || 'Invalid email domain';
                  },
                  lowercase: (value) => value === value.toLowerCase() || 'Email must be in lowercase'
                }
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
                required: 'Password is required',
                minLength: { value: 8, message: 'Password must be at least 8 characters' },
                maxLength: { value: 128, message: 'Password must not exceed 128 characters' },
                validate: {
                  hasUpperCase: (value) => /[A-Z]/.test(value) || 'Password must contain at least one uppercase letter',
                  hasLowerCase: (value) => /[a-z]/.test(value) || 'Password must contain at least one lowercase letter',
                  hasNumber: (value) => /[0-9]/.test(value) || 'Password must contain at least one number',
                  hasSpecialChar: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) || 'Password must contain at least one special character (!@#$%^&*)',
                  noSpaces: (value) => !/\s/.test(value) || 'Password cannot contain spaces'
                }
              })}
              className="med-input"
              placeholder="Create a strong password"
            />
            {errors.password && <div className="med-error">{errors.password.message}</div>}
          </div>
          <div className="med-form-group">
            <label className="med-label">Confirm Password</label>
            <input
              type="password"
              {...register('confirmPassword', {
                required: 'Confirm your password',
                validate: (val) => val === watch('password') || 'Passwords do not match'
              })}
              className="med-input"
              placeholder="Re-enter your password"
            />
            {errors.confirmPassword && <div className="med-error">{errors.confirmPassword.message}</div>}
          </div>
          <button type="submit" disabled={!isValid || isSubmitting} className="med-button primary" style={{ width: '100%', marginTop: 8 }}>
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <div className="text-center mt-4" style={{ color: 'var(--gray-600)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-600)', fontWeight: 600 }}>Sign In</Link>
        </div>
        
        {/* Email Verification Modal */}
        <EmailVerificationModal 
          isOpen={showVerificationModal}
          onClose={() => {
            setShowVerificationModal(false);
            navigate('/login');
          }}
          email={registeredEmail}
        />
      </div>
    </div>
  );
}
