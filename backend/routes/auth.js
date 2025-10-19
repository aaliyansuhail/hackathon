const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateVerificationToken, sendVerificationEmail } = require('../services/emailService');
const jwt = require('jsonwebtoken');
const LoginData = require('../models/LoginData');

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post('/signup', async (req, res) => {
  try {
    const { fullName, email, password, gender, age } = req.body;
    
    // Validate all required fields
    if (!fullName || !email || !password || !gender || !age) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    
    // Validate password
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    
    // Validate age
    if (age < 13 || age > 120) {
      return res.status(400).json({ message: 'Age must be between 13 and 120' });
    }
    
    // Validate gender
    if (!['male', 'female', 'other'].includes(gender)) {
      return res.status(400).json({ message: 'Invalid gender value' });
    }

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.emailVerified) {
        return res.status(409).json({ message: 'Email already registered' });
      } else {
        // Delete unverified account if it exists
        await User.deleteOne({ email, emailVerified: false });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    // Generate verification token
    const verificationToken = generateVerificationToken();
    const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create temporary user (not verified yet)
    const user = new User({ 
      fullName, 
      email, 
      passwordHash,
      gender,
      age,
      emailVerified: false,
      verificationToken,
      verificationTokenExpires
    });
    await user.save();
    
    // Send verification email
    const emailResult = await sendVerificationEmail(email, fullName, verificationToken);
    
    if (emailResult.success) {
      return res.status(201).json({ 
        message: 'Registration initiated. Please check your email to verify your account.',
        requiresVerification: true,
        email: email,
        previewUrl: emailResult.previewUrl // For testing with Ethereal Email
      });
    } else {
      // Delete the user if email sending failed
      await User.deleteOne({ _id: user._id });
      return res.status(500).json({ message: 'Failed to send verification email. Please try again.' });
    }
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Check if email is verified
    if (!user.emailVerified) {
      return res.status(401).json({ message: 'Please verify your email before logging in' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { sub: user._id.toString(), email: user.email },
      process.env.JWT_SECRET || 'dev_jwt_secret',
      { expiresIn: '15d' }
    );
    const isProd = process.env.NODE_ENV === 'production';
    const maxAgeMs = 15 * 24 * 60 * 60 * 1000;
    res.cookie('jwt', token, {
      httpOnly: true,
      secure: isProd ? true : false,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: maxAgeMs,
      path: '/'
    });
    await LoginData.create({
      userId: user._id,
      email: user.email,
      ip: req.ip,
      userAgent: req.get('user-agent') || ''
    });

    return res.json({
      message: 'Login successful',
      user: { 
        id: user._id.toString(), 
        fullName: user.fullName, 
        email: user.email,
        gender: user.gender,
        age: user.age
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// Email verification endpoint
router.get('/verify-email', async (req, res) => {
  try {
    const { token, email } = req.query;
    
    if (!token || !email) {
      return res.status(400).json({ message: 'Invalid verification link' });
    }
    
    // Find user with matching token and email
    const user = await User.findOne({ 
      email, 
      verificationToken: token,
      emailVerified: false,
      verificationTokenExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification link' });
    }
    
    // Mark email as verified
    user.emailVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();
    
    // Redirect to frontend with success message
    return res.redirect('http://localhost:5173/login?verified=true');
  } catch (err) {
    console.error('Verification error:', err);
    return res.status(500).json({ message: 'Server error during verification' });
  }
});

// Resend verification email
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    const user = await User.findOne({ email, emailVerified: false });
    
    if (!user) {
      return res.status(404).json({ message: 'No unverified account found with this email' });
    }
    
    // Generate new verification token
    const verificationToken = generateVerificationToken();
    user.verificationToken = verificationToken;
    user.verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await user.save();
    
    // Send verification email
    const emailResult = await sendVerificationEmail(email, user.fullName, verificationToken);
    
    if (emailResult.success) {
      return res.json({ 
        message: 'Verification email resent successfully',
        previewUrl: emailResult.previewUrl // For testing
      });
    } else {
      return res.status(500).json({ message: 'Failed to send verification email' });
    }
  } catch (err) {
    console.error('Resend verification error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.jwt;
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret');
    const userId = payload?.sub;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    const user = await User.findById(userId).select('fullName email gender age');
    if (!user) return res.status(401).json({ message: 'Unauthorized' });
    return res.json({ 
      user: { 
        id: user._id.toString(), 
        fullName: user.fullName, 
        email: user.email,
        gender: user.gender,
        age: user.age
      }
    });
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
});

router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies?.jwt;
    let userId = null;
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret');
        userId = payload?.sub || null;
      } catch (e) {
        // ignore invalid token
      }
    }
    if (userId) {
      await LoginData.deleteMany({ userId });
    }
    const isProd = process.env.NODE_ENV === 'production';
    res.clearCookie('jwt', {
      httpOnly: true,
      secure: isProd ? true : false,
      sameSite: isProd ? 'none' : 'lax',
      path: '/'
    });
    return res.json({ message: 'Logged out' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
