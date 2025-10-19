# Email Verification Setup Guide

## Overview
The signup system now includes:
- **Gender field** (Male/Female/Other)
- **Age field** (13-120 years)
- **Email verification** requirement before account activation

## How It Works

1. User fills out the signup form with all required fields including gender and age
2. Upon submission, an email verification link is sent
3. A modal appears instructing the user to check their email
4. User clicks the verification link in the email
5. After verification, user is redirected to login page with success message
6. Only verified emails can log in

## Email Configuration

### For Development (Using Test Email)

If you don't configure SMTP settings, the system will use Ethereal Email for testing:
- Verification email preview URLs will be logged to the console
- Check the console after signup to get the test email link

### For Production (Using Gmail)

1. Copy the `.env.example` file to `.env` in the backend folder:
   ```
   cp backend/.env.example backend/.env
   ```

2. Configure Gmail SMTP:
   - Enable 2-factor authentication on your Gmail account
   - Generate an App Password:
     1. Go to Google Account settings
     2. Security → 2-Step Verification
     3. App passwords (at the bottom)
     4. Generate a password for "Mail"
   - Update `.env` with your credentials:
     ```
     SMTP_HOST=smtp.gmail.com
     SMTP_PORT=587
     SMTP_USER=your_email@gmail.com
     SMTP_PASS=your_generated_app_password
     ```

### For Other Email Providers

Update the SMTP settings in `.env` according to your provider:
- **Outlook/Hotmail:**
  ```
  SMTP_HOST=smtp-mail.outlook.com
  SMTP_PORT=587
  ```
- **Yahoo:**
  ```
  SMTP_HOST=smtp.mail.yahoo.com
  SMTP_PORT=587
  ```

## Database Changes

The User model now includes:
- `gender`: String (required) - 'male', 'female', or 'other'
- `age`: Number (required) - between 13 and 120
- `emailVerified`: Boolean - tracks verification status
- `verificationToken`: String - unique token for verification
- `verificationTokenExpires`: Date - token expiry time (24 hours)

## API Endpoints

### Signup
`POST /api/auth/signup`
- Now requires `gender` and `age` fields
- Sends verification email
- Returns verification status

### Login
`POST /api/auth/login`
- Only allows verified emails to login
- Returns user data including gender and age

### Email Verification
`GET /api/auth/verify-email?token={token}&email={email}`
- Verifies the email address
- Redirects to login page on success

### Resend Verification
`POST /api/auth/resend-verification`
- Resends verification email for unverified accounts
- Body: `{ email: "user@example.com" }`

## Important Security Notes

1. **Unverified accounts** are automatically deleted if someone tries to signup with the same email again
2. **Verification tokens** expire after 24 hours
3. **Only verified users** can log into the system
4. Users must be **at least 13 years old** to register

## Testing the System

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Navigate to the signup page
4. Fill in all fields including gender and age
5. Submit the form
6. Check console for test email link (if not using real SMTP)
7. Click the verification link
8. You'll be redirected to login with a success message
9. Log in with your credentials

## Troubleshooting

- **Email not sending:** Check console for Ethereal Email preview links
- **Invalid credentials error:** Ensure email is verified before logging in
- **SMTP errors:** Verify your email credentials and app password
- **Token expired:** Request a new verification email using the resend button
