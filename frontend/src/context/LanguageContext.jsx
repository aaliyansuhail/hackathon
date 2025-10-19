import { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

export const translations = {
  en: {
    // Dashboard
    welcome: 'Welcome',
    uploadReport: 'Upload Report',
    storedReports: 'Stored Reports',
    viewPreviewAnalyze: 'View, preview and analyze',
    storedVitals: 'Stored Vitals',
    trackMonitor: 'Track and monitor vitals',
    timeline: 'Timeline',
    completeHistory: 'Complete health history',
    chatBot: 'Chat Bot',
    askQuestions: 'Ask questions any time',
    logout: 'Logout',
    reports: 'Reports',
    vitals: 'Vitals',
    dashboard: 'Dashboard',
    
    // Upload Modal
    uploadMedicalReport: 'Upload Medical Report',
    selectFile: 'Select File (PDF or Image)',
    reportType: 'Report Type',
    reportTypePlaceholder: 'e.g. Blood Test, X-Ray',
    reportDate: 'Report Date',
    medicalInstitute: 'Medical Institute Name',
    institutePlaceholder: 'e.g. ABC Hospital',
    description: 'Description (Optional)',
    descriptionPlaceholder: 'Add any additional notes...',
    cancel: 'Cancel',
    upload: 'Upload Report',
    uploading: 'Uploading...',
    
    // Timeline
    healthTimeline: 'Health Timeline',
    completeJourney: 'Your complete health journey in chronological order',
    all: 'All',
    
    // Stored Reports
    medicalReports: 'Medical Reports',
    viewAnalyze: 'View and analyze your medical documents',
    uploadNew: 'Upload New',
    noReportsYet: 'No Reports Yet',
    uploadFirst: 'Upload your first medical report to get started',
    loadingReports: 'Loading reports...',
    aiOverview: 'AI Overview',
    
    // Stored Vitals
    healthVitals: 'Health Vitals',
    trackMonitorVitals: 'Track and monitor your vital signs',
    addVitals: 'Add Vitals',
    noVitalsRecorded: 'No Vitals Recorded',
    startTracking: 'Start tracking your health by recording your first vitals',
    loadingVitals: 'Loading vitals...',
    
    // ChatBot
    healthMateAI: 'HealthMate AI',
    newChat: 'New Chat',
    today: 'Today',
    yesterday: 'Yesterday',
    previous7Days: 'Previous 7 Days',
    previous30Days: 'Previous 30 Days',
    older: 'Older',
    aiPoweredAssistant: 'AI-powered health assistant',
    startConversation: 'Start a Conversation',
    askAnything: 'Ask me anything about your health, reports, or vitals',
    typeMessage: 'Type your message here...',
    loadingConversation: 'Loading conversation...',
    generatingOverview: 'Generating AI overview...',
    uploadingFile: 'Uploading file...',
    
    // Auth
    welcomeBack: 'Welcome Back',
    signInAccess: 'Sign in to access your health dashboard',
    signIn: 'Sign In',
    emailAddress: 'Email Address',
    password: 'Password',
    createAccount: 'Create Account',
    joinUs: 'Join us to manage your health journey',
    fullName: 'Full Name',
    gender: 'Gender',
    age: 'Age',
    confirmPassword: 'Confirm Password',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    
    // Common
    delete: 'Delete',
    refresh: 'Refresh',
    back: 'Back',
    close: 'Close',
    save: 'Save',
    edit: 'Edit',
    view: 'View',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
  },
  ur: {
    // Dashboard
    welcome: 'Khush Aamdeed',
    uploadReport: 'Report Upload Karein',
    storedReports: 'Saved Reports',
    viewPreviewAnalyze: 'Dekhein, preview aur analyze karein',
    storedVitals: 'Saved Vitals',
    trackMonitor: 'Vitals track aur monitor karein',
    timeline: 'Timeline',
    completeHistory: 'Mukammal sehat ki history',
    chatBot: 'Chat Bot',
    askQuestions: 'Kisi bhi waqt sawal pochain',
    logout: 'Logout',
    reports: 'Reports',
    vitals: 'Vitals',
    dashboard: 'Dashboard',
    
    // Upload Modal
    uploadMedicalReport: 'Medical Report Upload Karein',
    selectFile: 'File Select Karein (PDF ya Image)',
    reportType: 'Report Ki Qisam',
    reportTypePlaceholder: 'Misal: Blood Test, X-Ray',
    reportDate: 'Report Ki Tareekh',
    medicalInstitute: 'Hospital Ya Clinic Ka Naam',
    institutePlaceholder: 'Misal: ABC Hospital',
    description: 'Tafseel (Ikhtiyari)',
    descriptionPlaceholder: 'Koi aur notes likhein...',
    cancel: 'Cancel',
    upload: 'Upload Karein',
    uploading: 'Upload Ho Raha Hai...',
    
    // Timeline
    healthTimeline: 'Sehat Ki Timeline',
    completeJourney: 'Aapki mukammal sehat ka safar chronological order mein',
    all: 'Sab',
    
    // Stored Reports
    medicalReports: 'Medical Reports',
    viewAnalyze: 'Apni medical documents dekhein aur analyze karein',
    uploadNew: 'Naya Upload Karein',
    noReportsYet: 'Abhi Koi Report Nahi',
    uploadFirst: 'Shuru karne ke liye apni pehli medical report upload karein',
    loadingReports: 'Reports load ho rahi hain...',
    aiOverview: 'AI Overview',
    
    // Stored Vitals
    healthVitals: 'Sehat Ki Vitals',
    trackMonitorVitals: 'Apni vital signs track aur monitor karein',
    addVitals: 'Vitals Add Karein',
    noVitalsRecorded: 'Koi Vitals Record Nahi',
    startTracking: 'Apni pehli vitals record kar ke sehat track karna shuru karein',
    loadingVitals: 'Vitals load ho rahi hain...',
    
    // ChatBot
    healthMateAI: 'HealthMate AI',
    newChat: 'Naya Chat',
    today: 'Aaj',
    yesterday: 'Kal',
    previous7Days: 'Pichle 7 Din',
    previous30Days: 'Pichle 30 Din',
    older: 'Purana',
    aiPoweredAssistant: 'AI se chalney wala sehat ka assistant',
    startConversation: 'Baat Chit Shuru Karein',
    askAnything: 'Apni sehat, reports ya vitals ke baare mein kuch bhi pochain',
    typeMessage: 'Apna message yahan likhein...',
    loadingConversation: 'Conversation load ho rahi hai...',
    generatingOverview: 'AI overview ban raha hai...',
    uploadingFile: 'File upload ho rahi hai...',
    
    // Auth
    welcomeBack: 'Wapsi Mubarak',
    signInAccess: 'Apne health dashboard tak pahunchne ke liye sign in karein',
    signIn: 'Sign In',
    emailAddress: 'Email Address',
    password: 'Password',
    createAccount: 'Account Banayein',
    joinUs: 'Apni sehat ka safar manage karne ke liye hamare saath shamil hon',
    fullName: 'Pura Naam',
    gender: 'Gender',
    age: 'Umar',
    confirmPassword: 'Password Confirm Karein',
    dontHaveAccount: 'Account nahi hai?',
    alreadyHaveAccount: 'Pehle se account hai?',
    
    // Common
    delete: 'Delete',
    refresh: 'Refresh',
    back: 'Wapas',
    close: 'Band Karein',
    save: 'Save',
    edit: 'Edit',
    view: 'Dekhein',
    loading: 'Load Ho Raha Hai...',
    error: 'Kharabi',
    success: 'Kamyabi',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ur' : 'en');
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
