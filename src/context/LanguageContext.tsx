import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'hi';

interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

export const translations: Translations = {
  // Navigation & General
  navHome: { en: 'Home', hi: 'होम (मुख्य)' },
  navExploreCourses: { en: 'Explore Courses', hi: 'पाठ्यक्रम खोजें' },
  navAbout: { en: 'About Us', hi: 'हमारे बारे में' },
  navContact: { en: 'Contact', hi: 'संपर्क करें' },
  navLogin: { en: 'Login', hi: 'लॉग इन' },
  navSignUp: { en: 'Sign Up', hi: 'साइन अप' },
  navDashboard: { en: 'Dashboard', hi: 'डैशबोर्ड' },
  navCoordinatorPortal: { en: 'Coordinator Portal', hi: 'समन्वयक पोर्टल' },
  navResearchHub: { en: 'UX Research & Testing Hub', hi: 'यूएक्स अनुसंधान और परीक्षण' },
  signOut: { en: 'Sign Out', hi: 'लॉग आउट' },

  // Course Listing Page
  courseListingTitle: { en: 'Explore Courses & Upskilling Programs', hi: 'पाठ्यक्रम और कौशल विकास कार्यक्रम खोजें' },
  courseListingSubtitle: {
    en: 'Designed in partnership with Bangalore technology leaders. Learn practical skills with proven career outcomes.',
    hi: 'बेंगलुरु प्रौद्योगिकी विशेषज्ञों द्वारा निर्मित। व्यावहारिक कौशल सीखें और अपने करियर को नई ऊंचाई दें।'
  },
  searchPlaceholder: { en: 'Search by course name, skills, or instructor...', hi: 'पाठ्यक्रम का नाम, कौशल या प्रशिक्षक खोजें...' },
  categoryLabel: { en: 'Category', hi: 'श्रेणी' },
  allCategories: { en: 'All Categories', hi: 'सभी श्रेणियां' },
  levelLabel: { en: 'Experience Level', hi: 'अनुभव स्तर' },
  allLevels: { en: 'All Levels', hi: 'सभी स्तर' },
  durationLabel: { en: 'Program Duration', hi: 'अवधि' },
  allDurations: { en: 'All Durations', hi: 'सभी अवधियां' },
  durationUnder12: { en: 'Under 12 weeks', hi: '12 सप्ताह से कम' },
  duration12to16: { en: '12 – 16 weeks', hi: '12 से 16 सप्ताह' },
  durationOver16: { en: 'Over 16 weeks', hi: '16 सप्ताह से अधिक' },
  sortByLabel: { en: 'Sort By', hi: 'क्रमबद्ध करें' },
  sortNewest: { en: 'Newest Batches', hi: 'नवीनतम बैच' },
  sortPriceAsc: { en: 'Fee: Low to High', hi: 'शुल्क: कम से अधिक' },
  sortPriceDesc: { en: 'Fee: High to Low', hi: 'शुल्क: अधिक से कम' },
  sortDurationAsc: { en: 'Duration: Shortest', hi: 'अवधि: न्यूनतम' },
  sortDurationDesc: { en: 'Duration: Longest', hi: 'अवधि: अधिकतम' },
  clearFilters: { en: 'Clear All Filters', hi: 'सभी फ़िल्टर साफ़ करें' },
  showingResults: { en: 'Showing', hi: 'दिखाए जा रहे हैं' },
  coursesFound: { en: 'courses found', hi: 'पाठ्यक्रम मिले' },
  noCoursesFound: { en: 'No courses found matching your criteria', hi: 'आपके मापदंड से मेल खाने वाले कोई पाठ्यक्रम नहीं मिले' },
  noCoursesSub: { en: 'Try adjusting your search terms, categories, or filters.', hi: 'कृपया अपनी खोज या फ़िल्टर बदलकर पुनः प्रयास करें।' },
  viewDetails: { en: 'View Details', hi: 'विवरण देखें' },
  enrolNow: { en: 'Enrol Now', hi: 'अभी नामांकन करें' },
  saveCourse: { en: 'Save', hi: 'सहेजें' },
  savedCourse: { en: 'Saved', hi: 'सहेजा गया' },
  seatsLeft: { en: 'seats left', hi: 'सीटें शेष' },
  weeks: { en: 'weeks', hi: 'सप्ताह' },
  hours: { en: 'hours', hi: 'घंटे' },

  // Course Enrolment Page (5 Steps)
  enrolmentPortalTitle: { en: 'Course Enrolment Portal', hi: 'पाठ्यक्रम नामांकन पोर्टल' },
  enrolmentSubtitle: {
    en: 'Complete your registration in simple, transparent steps without hidden drop-offs.',
    hi: 'बिना किसी परेशानी के पारदर्शी चरणों में अपना पंजीकरण पूरा करें।'
  },
  step1Title: { en: 'Confirm Course', hi: '1. पाठ्यक्रम पुष्टि' },
  step2Title: { en: 'Learner Details', hi: '2. शिक्षार्थी विवरण' },
  step3Title: { en: 'Review & Waiver', hi: '3. समीक्षा और शुल्क' },
  step4Title: { en: 'Declaration', hi: '4. घोषणा और जमा' },
  step5Title: { en: 'Confirmation', hi: '5. नामांकन पुष्टि' },

  step1Heading: { en: 'Step 1: Confirm Selected Course', hi: 'चरण 1: चयनित पाठ्यक्रम की पुष्टि करें' },
  selectedCourseInfo: { en: 'You are applying for the upcoming Bangalore live batch.', hi: 'आप बेंगलुरु के आगामी लाइव बैच के लिए आवेदन कर रहे हैं।' },
  programFee: { en: 'Total Program Fee', hi: 'कुल कार्यक्रम शुल्क' },
  batchStart: { en: 'Batch Start Date', hi: 'बैच प्रारंभ तिथि' },
  instructor: { en: 'Lead Instructor', hi: 'मुख्य प्रशिक्षक' },

  step2Heading: { en: 'Step 2: Learner Background & Profile', hi: 'चरण 2: शिक्षार्थी पृष्ठभूमि और विवरण' },
  fullName: { en: 'Full Legal Name', hi: 'पूरा नाम' },
  emailAddress: { en: 'Email Address', hi: 'ईमेल पता' },
  phoneNumber: { en: 'Mobile Phone Number', hi: 'मोबाइल नंबर' },
  highestQualification: { en: 'Highest Academic Qualification', hi: 'उच्चतम शैक्षणिक योग्यता' },
  workExperience: { en: 'Professional Experience Level', hi: 'कार्य अनुभव स्तर' },
  residentialCity: { en: 'City / Locality in Bengaluru', hi: 'शहर / बेंगलुरु क्षेत्र' },
  learningGoal: { en: 'What is your primary upskilling goal?', hi: 'आपका मुख्य शिक्षण लक्ष्य क्या है?' },

  step3Heading: { en: 'Step 3: Review Application & Payment Method', hi: 'चरण 3: आवेदन समीक्षा और शुल्क भुगतान विधि' },
  paymentDemoNotice: {
    en: 'Secure Fee Processing: Select your preferred payment arrangement, corporate sponsorship, or academic merit scholarship.',
    hi: 'सुरक्षित शुल्क भुगतान: अपनी पसंदीदा भुगतान व्यवस्था, कॉर्पोरेट प्रायोजन, या शैक्षणिक योग्यता छात्रवृत्ति चुनें।'
  },
  paymentModeScholarship: { en: 'Merit Upskilling Scholarship (100% Sponsorship / Fee Waiver)', hi: 'मेरिट छात्रवृत्ति (100% प्रायोजन / शुल्क छूट)' },
  paymentModeUPI: { en: 'Bangalore Instant UPI / NetBanking', hi: 'बेंगलुरु त्वरित UPI / नेटबैंकिंग' },
  paymentModeCard: { en: 'Credit / Debit Card or Corporate Sponsorship', hi: 'क्रेडिट / डेबिट कार्ड या कॉर्पोरेट प्रायोजन' },

  step4Heading: { en: 'Step 4: Prerequisite Declaration & Submission', hi: 'चरण 4: पूर्वापेक्षा घोषणा और सबमिशन' },
  termsAgreement: {
    en: 'I confirm that the submitted academic information is accurate and I commit to attending scheduled live sessions.',
    hi: 'मैं पुष्टि करता/करती हूँ कि प्रस्तुत जानकारी सत्य है और मैं निर्धारित लाइव सत्रों में उपस्थित रहूँगा/रहूँगी।'
  },
  submitEnrolment: { en: 'Submit Enrolment Application', hi: 'नामांकन आवेदन जमा करें' },
  backBtn: { en: 'Back', hi: 'पीछे जाएं' },
  continueBtn: { en: 'Continue to Next Step', hi: 'अगला चरण जारी रखें' },

  step5Heading: { en: 'Application Submitted Successfully!', hi: 'आवेदन सफलतापूर्वक जमा हो गया!' },
  enrolmentIdLabel: { en: 'Official Enrolment Tracking ID', hi: 'आधिकारिक नामांकन ट्रैकिंग आईडी' },
  applicationStatus: { en: 'Application Status', hi: 'आवेदन की स्थिति' },
  statusPendingReview: { en: 'Pending Coordinator Verification', hi: 'समन्वयक सत्यापन लंबित' },
  nextStepsNotice: {
    en: 'Our academic admissions team will review your application within 24 hours. Track live status in your Student Dashboard.',
    hi: 'हमारी शैक्षणिक प्रवेश टीम 24 घंटे के भीतर आपके आवेदन की समीक्षा करेगी। अपने छात्र डैशबोर्ड में स्थिति देखें।'
  },
  goToStudentDashboard: { en: 'Go to Student Dashboard', hi: 'छात्र डैशबोर्ड पर जाएं' },
  exploreMoreCourses: { en: 'Explore More Courses', hi: 'अन्य पाठ्यक्रम देखें' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('skillbridge_lang') as Language) || 'en';
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('skillbridge_lang', lang);
  };

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) return key;
    return entry[language] || entry.en || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
