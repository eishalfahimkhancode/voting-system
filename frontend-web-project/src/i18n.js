import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Nav
      home: 'Home',
      candidates: 'Candidates',
      results: 'Results',
      ledger: 'Ledger',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      dashboard: 'Dashboard',

      // HomePage
      heroTitle: 'Karachi Digital Election 2026',
      heroSubtitle: 'Cast your vote securely. Every vote is encrypted and recorded on the blockchain.',
      castVoteBtn: 'Cast Your Vote',
      viewResults: 'View Results',
      electionStatus: 'Election Status',
      electionOpen: 'Polls Open',
      electionClosed: 'Election Concluded',
      totalVoters: 'Total Voters',
      totalVotes: 'Total Votes',
      turnoutRate: 'Turnout Rate',

      // Results
      resultsTitle: 'Election Results 2026',
      pollsOpen: 'Polls Open — Relative Trends Only',
      officialResults: 'Official Final Results',
      voteDistribution: 'Vote Distribution by Party',
      leading: '🏆 Leading',
      relativeTrend: 'Relative Trend',
      refresh: 'Refresh',

      // Register
      voterRegistration: 'Voter Registration',
      fullName: 'Full Name (as per CNIC)',
      cnic: 'CNIC Number',
      phone: 'Phone Number',
      email: 'Email Address',
      age: 'Age',
      gender: 'Gender',
      selectGender: 'Select Gender',
      male: 'Male',
      female: 'Female',
      other: 'Other',
      district: 'Karachi District',
      selectDistrict: 'Select your district',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      completeReg: 'Complete Registration',
      back: 'Back',
      next: 'Next',
      alreadyRegistered: 'Already registered?',
      signIn: 'Sign in',

      // Login
      welcomeBack: 'Welcome back',
      loginTitle: 'Voter Login',
      loginBtn: 'Login',
      noAccount: "Don't have an account?",

      // Common
      loading: 'Loading...',
      noVotes: 'No votes cast yet',
      beFirst: 'Be the first to vote!',
    }
  },
  ur: {
    translation: {
      // Nav
      home: 'ہوم',
      candidates: 'امیدوار',
      results: 'نتائج',
      ledger: 'بلاک چین',
      login: 'لاگ ان',
      register: 'رجسٹر',
      logout: 'لاگ آؤٹ',
      dashboard: 'ڈیش بورڈ',

      // HomePage
      heroTitle: 'کراچی ڈیجیٹل انتخابات ۲۰۲۶',
      heroSubtitle: 'محفوظ طریقے سے ووٹ دیں۔ ہر ووٹ مرموز ہے اور بلاک چین پر ریکارڈ ہے۔',
      castVoteBtn: 'ووٹ دیں',
      viewResults: 'نتائج دیکھیں',
      electionStatus: 'انتخابی حیثیت',
      electionOpen: 'پولنگ جاری',
      electionClosed: 'انتخاب ختم',
      totalVoters: 'کل ووٹرز',
      totalVotes: 'کل ووٹ',
      turnoutRate: 'ووٹنگ کی شرح',

      // Results
      resultsTitle: 'انتخابی نتائج ۲۰۲۶',
      pollsOpen: 'پولنگ جاری — صرف رشتہ دار رجحانات',
      officialResults: 'سرکاری حتمی نتائج',
      voteDistribution: 'پارٹی کے مطابق ووٹوں کی تقسیم',
      leading: '🏆 آگے',
      relativeTrend: 'رشتہ دار رجحان',
      refresh: 'تازہ کریں',

      // Register
      voterRegistration: 'ووٹر رجسٹریشن',
      fullName: 'مکمل نام (شناختی کارڈ کے مطابق)',
      cnic: 'شناختی کارڈ نمبر',
      phone: 'فون نمبر',
      email: 'ای میل',
      age: 'عمر',
      gender: 'جنس',
      selectGender: 'جنس منتخب کریں',
      male: 'مرد',
      female: 'عورت',
      other: 'دیگر',
      district: 'کراچی ضلع',
      selectDistrict: 'اپنا ضلع منتخب کریں',
      password: 'پاس ورڈ',
      confirmPassword: 'پاس ورڈ کی تصدیق',
      completeReg: 'رجسٹریشن مکمل کریں',
      back: 'واپس',
      next: 'اگلا',
      alreadyRegistered: 'پہلے سے رجسٹرڈ ہیں؟',
      signIn: 'سائن ان کریں',

      // Login
      welcomeBack: 'خوش آمدید',
      loginTitle: 'ووٹر لاگ ان',
      loginBtn: 'لاگ ان',
      noAccount: 'اکاؤنٹ نہیں ہے؟',

      // Common
      loading: 'لوڈ ہو رہا ہے...',
      noVotes: 'ابھی تک کوئی ووٹ نہیں',
      beFirst: 'پہلے ووٹ دینے والے بنیں!',
    }
  },
  sd: {
    translation: {
      // Nav
      home: 'گهر',
      candidates: 'اميدوار',
      results: 'نتيجا',
      ledger: 'بلاڪ چين',
      login: 'لاگ ان',
      register: 'رجسٽر',
      logout: 'لاگ آئوٽ',
      dashboard: 'ڊيش بورڊ',

      // HomePage
      heroTitle: 'ڪراچي ڊجيٽل چونڊون ۲۰۲۶',
      heroSubtitle: 'محفوظ طريقي سان ووٽ ڏيو. هر ووٽ انڪرپٽ ٿيل ۽ بلاڪ چين تي رڪارڊ آهي.',
      castVoteBtn: 'ووٽ ڏيو',
      viewResults: 'نتيجا ڏسو',
      electionStatus: 'چونڊ جي حالت',
      electionOpen: 'پولنگ جاري آهي',
      electionClosed: 'چونڊ ختم',
      totalVoters: 'ڪل ووٽر',
      totalVotes: 'ڪل ووٽ',
      turnoutRate: 'ووٽنگ جي شرح',

      // Results
      resultsTitle: 'چونڊ نتيجا ۲۰۲۶',
      pollsOpen: 'پولنگ جاري — رشتيدار رجحانات',
      officialResults: 'سرڪاري آخري نتيجا',
      voteDistribution: 'پارٽي مطابق ووٽن جي ورهاست',
      leading: '🏆 اڳيان',
      relativeTrend: 'رشتيدار رجحان',
      refresh: 'تازو ڪريو',

      // Register
      voterRegistration: 'ووٽر رجسٽريشن',
      fullName: 'مڪمل نالو (شناختي ڪارڊ مطابق)',
      cnic: 'شناختي ڪارڊ نمبر',
      phone: 'فون نمبر',
      email: 'اي ميل',
      age: 'عمر',
      gender: 'جنس',
      selectGender: 'جنس چونڊيو',
      male: 'مرد',
      female: 'عورت',
      other: 'ٻيو',
      district: 'ڪراچي ضلعو',
      selectDistrict: 'پنهنجو ضلعو چونڊيو',
      password: 'پاس ورڊ',
      confirmPassword: 'پاس ورڊ جي تصديق',
      completeReg: 'رجسٽريشن مڪمل ڪريو',
      back: 'واپس',
      next: 'اڳيان',
      alreadyRegistered: 'اڳ ۾ رجسٽرڊ آهيو؟',
      signIn: 'سائن ان ڪريو',

      // Login
      welcomeBack: 'ڀليڪار',
      loginTitle: 'ووٽر لاگ ان',
      loginBtn: 'لاگ ان',
      noAccount: 'اڪائونٽ نه آهي؟',

      // Common
      loading: 'لوڊ ٿي رهيو آهي...',
      noVotes: 'اڃا ڪو ووٽ نه آهي',
      beFirst: 'پهريون ووٽ ڏيو!',
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
