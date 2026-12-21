import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Language = 'en' | 'mr';

type Dictionary = Record<string, { en: string; mr: string }>;

const translations: Dictionary = {
  home: { en: 'Home', mr: 'मुख्यपृष्ठ' },
  about: { en: 'About Us', mr: 'आमच्याबद्दल' },
  leadership: { en: 'Our Leadership', mr: 'आमचे नेतृत्व' },
  objectives: { en: 'Our Objectives', mr: 'आमची उद्दिष्टे' },
  rights: { en: "Workers' Rights", mr: 'कामगारांचे अधिकार' },
  activities: { en: 'Activities & Events', mr: 'कार्यक्रम आणि उपक्रम' },
  news: { en: 'News & Updates', mr: 'बातम्या आणि अपडेट्स' },
  contact: { en: 'Contact Us', mr: 'संपर्क करा' },
  membership: { en: 'Membership Registration', mr: 'सदस्यता नोंदणी' },
  member: { en: 'Become a Member', mr: 'सदस्य बना' },
  admin: { en: 'Admin Portal', mr: 'प्रशासक पोर्टल' },
  officialPortal: { en: 'Official Portal', mr: 'अधिकृत पोर्टल' },
  more: { en: 'More', mr: 'अधिक' },
  organization: { en: 'Organization', mr: 'संस्था' },
  resources: { en: 'Workers & Resources', mr: 'कामगार आणि साधने' },
  officialContact: { en: 'Official Contact', mr: 'अधिकृत संपर्क' },
  joinUnion: { en: 'Join Bhartiya Kamgar Union', mr: 'भारतीय कामगार युनियनमध्ये सामील व्हा' },
  adminDashboard: { en: 'Admin Dashboard', mr: 'प्रशासक डॅशबोर्ड' },
  legalNotice: { en: "General workers' rights information on this portal is educational and not personalized legal advice.", mr: 'या पोर्टलवरील कामगारांच्या अधिकारांची सामान्य माहिती ही शैक्षणिक आहे आणि वैयक्तिक कायदेशीर सल्ला नाही.' },
  heroTitle1: { en: 'Together We Stand.', mr: 'एकत्र उभे राहू.' },
  heroTitle2: { en: 'Together We Grow.', mr: 'एकत्र प्रगती करू.' },
  heroSubtitle: { en: "Committed to workers' welfare, rights, dignity, and fair representation. Bhartiya Kamgar Union brings workers together to build safer, fairer, and more respectful workplaces across every sector.", mr: 'कामगारांचे कल्याण, अधिकार, सन्मान आणि न्याय्य प्रतिनिधित्वासाठी वचनबद्ध. भारतीय कामगार युनियन कामगारांना सुरक्षित, न्याय्य आणि आदरयुक्त कार्यस्थळे निर्माण करण्यासाठी एकत्र आणतो.' },
  knowRights: { en: 'Know Your Rights', mr: 'आपले अधिकार जाणून घ्या' },
  unity: { en: 'Unity & Solidarity', mr: 'ऐक्य आणि एकजूट' },
  dignity: { en: 'Dignity of Labour', mr: 'कामाचा सन्मान' },
  representation: { en: 'Fair Representation', mr: 'न्याय्य प्रतिनिधित्व' },
  welfare: { en: "Workers' Welfare", mr: 'कामगार कल्याण' },
  aboutUnion: { en: 'About the Union', mr: 'संस्थेबद्दल' },
  aboutTitle: { en: "A Principled Platform for Every Worker’s Dignity & Voice", mr: 'प्रत्येक कामगाराच्या सन्मान आणि आवाजासाठी ध्येयवादी मंच' },
  readAbout: { en: 'Read About Us', mr: 'आमच्याबद्दल वाचा' },
  mission: { en: 'Our Mission', mr: 'आमचे ध्येय' },
  vision: { en: 'Our Vision', mr: 'आमची दृष्टि' },
  membershipPrivacy: { en: 'Privacy & Confidentiality', mr: 'गोपनीयता आणि विश्वासार्हता' },
  applicationProcess: { en: 'Application Process', mr: 'अर्ज प्रक्रिया' },
  contactAndEnquiries: { en: 'Contact & Enquiries', mr: 'संपर्क आणि चौकशी' },
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('bku-language');
    return saved === 'en' ? 'en' : 'mr';
  });

  useEffect(() => {
    localStorage.setItem('bku-language', language);
    document.documentElement.lang = language === 'mr' ? 'mr' : 'en';

    if (language !== 'mr') return;

    const marathiText: Record<string, string> = {
      'Bhartiya Kamgar Union': 'भारतीय कामगार युनियन',
      'Official Portal': 'अधिकृत पोर्टल',
      'Membership Registration': 'सदस्यता नोंदणी',
      'Admin Portal': 'प्रशासक पोर्टल',
      'Admin Dashboard': 'प्रशासक डॅशबोर्ड',
      'Become a Member': 'सदस्य बना',
      'Join Bhartiya Kamgar Union': 'भारतीय कामगार युनियनमध्ये सामील व्हा',
      'Workers & Resources': 'कामगार आणि साधने',
      'Workers’ Rights': 'कामगारांचे अधिकार',
      "Workers' Rights": 'कामगारांचे अधिकार',
      'Workers &amp; Resources': 'कामगार आणि साधने',
      'Contact & Enquiries': 'संपर्क आणि चौकशी',
      'Contact &amp; Enquiries': 'संपर्क आणि चौकशी',
      'Official Contact': 'अधिकृत संपर्क',
      'Office Address': 'कार्यालयाचा पत्ता',
      'Contact Number': 'संपर्क क्रमांक',
      'Email Address': 'ई-मेल पत्ता',
      'Office Hours': 'कार्यालयीन वेळ',
      'Social Media': 'सोशल मीडिया',
      'Organization': 'संस्था',
      'Our Leadership': 'आमचे नेतृत्व',
      'Our Objectives': 'आमची उद्दिष्टे',
      'Activities & Events': 'कार्यक्रम आणि उपक्रम',
      'Activities &amp; Events': 'कार्यक्रम आणि उपक्रम',
      'News & Updates': 'बातम्या आणि अपडेट्स',
      'News &amp; Updates': 'बातम्या आणि अपडेट्स',
      'Contact Us': 'संपर्क करा',
      'About Us': 'आमच्याबद्दल',
      'Home': 'मुख्यपृष्ठ',
      'More': 'अधिक',
      'Know Your Rights': 'आपले अधिकार जाणून घ्या',
      'Read About Us': 'आमच्याबद्दल वाचा',
      'Our Mission': 'आमचे ध्येय',
      'Our Vision': 'आमची दृष्टि',
      'About the Union': 'संस्थेबद्दल',
      'A Principled Platform for Every Worker&apos;s Dignity &amp; Voice': 'प्रत्येक कामगाराच्या सन्मान आणि आवाजासाठी ध्येयवादी मंच',
      'A Principled Platform for Every Worker’s Dignity & Voice': 'प्रत्येक कामगाराच्या सन्मान आणि आवाजासाठी ध्येयवादी मंच',
      'Together We Stand.': 'एकत्र उभे राहू.',
      'Together We Grow.': 'एकत्र प्रगती करू.',
      'Unity & Solidarity': 'ऐक्य आणि एकजूट',
      'Dignity of Labour': 'कामाचा सन्मान',
      'Fair Representation': 'न्याय्य प्रतिनिधित्व',
      'Workers’ Welfare': 'कामगार कल्याण',
      "Workers' Welfare": 'कामगार कल्याण',
      'Core Principle': 'मूलभूत तत्व',
      'Approach': 'दृष्टीकोन',
      'Representation': 'प्रतिनिधित्व',
      'Data Privacy': 'डेटा गोपनीयता',
      'Unity & Justice': 'ऐक्य आणि न्याय',
      'Collective Voice': 'सामूहिक आवाज',
      'Multi-Sector': 'बहुक्षेत्रीय',
      'Protected Portal': 'सुरक्षित पोर्टल',
      'Introduction': 'परिचय',
      'Guiding Principles': 'मार्गदर्शक तत्त्वे',
      'Our Core Values': 'आमची मूलभूत मूल्ये',
      'Strength in Unity': 'ऐक्यातच शक्ती',
      'Why Collective Representation Matters': 'सामूहिक प्रतिनिधित्व महत्त्वाचे आहे',
      'Meet Our Leadership': 'आमच्या नेतृत्वाला भेटा',
      'Office Bearers': 'पदाधिकारी',
      'Executive Committee': 'कार्यकारिणी समिती',
      'Adding Official Leader Photographs': 'अधिकृत नेतृत्वाची छायाचित्रे जोडणे',
      'Authorized administrators can upload and replace official photographs for every leadership profile anytime from the Admin Dashboard under': 'अधिकृत प्रशासक प्रशासक डॅशबोर्डमधून कोणत्याही वेळेला',
      'Leadership & Photos': 'नेतृत्व आणि छायाचित्रे',
      'Join the Union': 'युनियनमध्ये सामील व्हा',
      'Membership Application Form': 'सदस्यता अर्ज फॉर्म',
      'Privacy & Confidentiality': 'गोपनीयता आणि विश्वासार्हता',
      'Application Process': 'अर्ज प्रक्रिया',
      'Full Name': 'पूर्ण नाव',
      'Mobile Number': 'मोबाइल क्रमांक',
      'Email': 'ई-मेल',
      'Date of Birth': 'जन्मतारीख',
      'Gender': 'लिंग',
      'Residential Address': 'रहिवासी पत्ता',
      'Occupation': 'व्यवसाय',
      'Company / Organization': 'कंपनी / संस्था',
      'Work Location': 'कामाचे ठिकाण',
      'Membership Category': 'सदस्यता वर्ग',
      'Additional Information': 'अधिक माहिती',
      'Optional': 'ऐच्छिक',
      'Submit Application': 'अर्ज सादर करा',
      'Submitting...': 'सादर करत आहे...',
      'Fields marked with': 'अचूक चिन्हांकित केलेली क्षेत्रे',
      'are required': 'भरणे आवश्यक आहे',
      'Application Submitted Successfully': 'अर्ज यशस्वीरित्या सादर झाला',
      'Application Reference Code': 'अर्ज संदर्भ क्रमांक',
      'Submit Another Application': 'दुसरा अर्ज सादर करा',
      'Save this reference code for your records': 'आपल्या नोंदीसाठी हा संदर्भ क्रमांक जतन करा',
      'In Action': 'कृतीत',
      'All': 'सर्व',
      'No events in this category yet': 'या वर्गात अद्याप कोणतेही कार्यक्रम नाहीत',
      'New programs and event photos will be published here by the union administration': 'नवीन कार्यक्रम आणि छायाचित्रे संघ प्रशासन येथे प्रकाशित करेल.',
      'Event photos will be added afterwards': 'कार्यक्रमाची छायाचित्रे नंतर जोडली जातील',
      'Date To Be Announced': 'तारीख नंतर जाहीर केली जाईल',
      'Venue To Be Updated': 'स्थळ नंतर अद्ययावत केले जाईल',
      'Photo Gallery': 'छायाचित्र गॅलरी',
      'Close modal': 'पॉपअप बंद करा',
      'Official event photograph slot': 'अधिकृत कार्यक्रम छायाचित्रासाठी जागा',
      'Announcements & Notices': 'घोषणा आणि सूचना',
      'Search announcements...': 'घोषणा शोधा...',
      'No announcements match your search': 'आपल्या शोधाशी जुळणाऱ्या कोणत्याही घोषणा नाहीत',
      'Try clearing your filters or check back later for new union updates': 'फिल्टर काढून टाका किंवा नवीन अपडेट्ससाठी नंतर तपासा.',
      'Pinned': 'अग्रक्रम',
      'Read More': 'अधिक वाचा',
      'Close article': 'लेख बंद करा',
      'Get in Touch': 'संपर्क साधा',
      'Official Contact Details': 'अधिकृत संपर्क तपशील',
      'Placeholders shown below until official office details are published by the union administration': 'संघ प्रशासनाकडून अधिकृत कार्यालयीन तपशील प्रकाशित होईपर्यंत ही तात्पुरती माहिती आहे.',
      'General Enquiry': 'सामान्य चौकशी',
      'Submit Grievance': 'तक्रार नोंदवा',
      'Confidential Grievance': 'गोपनीय तक्रार',
      'Name': 'नाव',
      'Subject': 'विषय',
      'Message': 'संदेश',
      'Your full name': 'आपले पूर्ण नाव',
      'Reason for contacting': 'संपर्क करण्याचे कारण',
      'Write your message here...': 'आपला संदेश येथे लिहा...',
      'Submit': 'सादर करा',
      'Sending...': 'पाठवत आहे...',
      'Worker Awareness': 'कामगार जागृती',
      'Minimum Wages': 'किमान वेतन',
      'Workplace Safety': 'कामस्थळाची सुरक्षितता',
      'Fair Treatment': 'न्याय्य वागणूक',
      'Working Hours & Overtime': 'कामाचे तास आणि अधिवेतन',
      'Social Security Awareness': 'सामाजिक सुरक्षितता जागृती',
      'Employee Welfare': 'कामगार कल्याण',
      'Grievance Representation': 'तक्रारीचे प्रतिनिधित्व',
      'Protection Against Workplace Discrimination': 'कामस्थळातील भेदभावाविरुद्ध संरक्षण',
      'Important Notice': 'महत्त्वाची सूचना',
      'Need to Raise a Workplace Concern?': 'कामाच्या ठिकाणावरील समस्या मांडायची आहे?',
      'Submit a Confidential Grievance': 'गोपनीय तक्रार नोंदवा',
      'General Information': 'सामान्य माहिती',
      'Justice': 'न्याय',
      'Liberty': 'स्वातंत्र्य',
      'Equality': 'समता',
      'Fraternity': 'बंधुता',
      'Constitutional Integrity': 'संवैधानिक निष्ठा',
      'Our Founder’s Legacy': 'संस्थापकांचा वारसा',
      'Founder': 'संस्थापक',
      'President': 'अध्यक्ष',
      'Vice President': 'उपाध्यक्ष',
      'Treasurer': 'कोषाध्यक्ष',
      'General Secretary': 'सरचिटणीस',
      'Have a question for the union committee?': 'संघ समितीसाठी प्रश्न आहे?',
      'Reach out through our official contact page or submit a membership request online.': 'अधिकृत संपर्क पृष्ठाद्वारे संपर्क करा किंवा ऑनलाइन सदस्यता अर्ज भरा.',
      'No announcements': 'कोणत्याही घोषणा नाहीत',
      'No events': 'कोणतेही कार्यक्रम नाहीत',
      'Loading': 'लोड होत आहे',
      'Search': 'शोधा',
      'Cancel': 'रद्द करा',
      'Close': 'बंद करा',
      'Save': 'जतन करा',
      'Edit': 'संपादन',
      'Delete': 'हटवा',
      'View': 'पहा',
      'Status': 'स्थिती',
      'Pending': 'प्रलंबित',
      'Approved': 'मंजूर',
      'Rejected': 'नाकारले',
      'Name / Reference': 'नाव / संदर्भ',
      'Export CSV': 'CSV निर्यात',
      'Overview': 'आढावा',
      'Memberships': 'सदस्यता',
      'Grievances': 'तक्रारी',
      'News': 'बातम्या',
      'Events': 'कार्यक्रम',
      'Contacts': 'संपर्क',
      'Logout': 'बाहेर पडणे',
      'Sign in': 'साइन इन',
      'Sign In': 'साइन इन',
      'Username': 'वापरकर्ता नाव',
      'Password': 'पासवर्ड',
      'Login': 'लॉगिन',
      'Welcome': 'स्वागत',
      'Dashboard': 'डॅशबोर्ड',
      'General workers\' rights information on this portal is educational and not personalized legal advice.': 'या पोर्टलवरील कामगारांच्या अधिकारांची सामान्य माहिती ही शैक्षणिक आहे आणि वैयक्तिक कायदेशीर सल्ला नाही.',
      'Industrial / Factory Worker': 'औद्योगिक / कारखाना कामगार',
      'Contract / Casual Worker': 'कंत्राटी / तात्पुरता कामगार',
      'Transport / Logistics Worker': 'वाहतूक / लॉजिस्टिक कामगार',
      'Construction Worker': 'बांधकाम कामगार',
      'Service / Office Employee': 'सेवा / कार्यालय कर्मचारी',
      'Self-Employed / Gig Worker': 'स्वयंरोजगार / गिग कामगार',
      'Other': 'इतर',
      'Announcements': 'घोषणा',
      'Updates': 'अपडेट्स',
      'Awareness': 'जागृती',
      'Notices': 'सूचना',
      'Press Releases': 'प्रेस प्रकाशन',
      'Union Meeting': 'संघ बैठक',
      'Awareness Program': 'जागृती कार्यक्रम',
      'Welfare Initiative': 'कल्याण उपक्रम',
      'Community Activity': 'समुदाय उपक्रम',
      'Upcoming Event': 'आगामी कार्यक्रम',
      'Unpaid or Delayed Wages': 'न भरलेले किंवा विलंबित वेतन',
      'Workplace Safety Concern': 'कामस्थळाची सुरक्षितता संबंधी समस्या',
      'Working Hours / Overtime Issue': 'कामाचे तास / अधिवेतन समस्या',
      'Unfair Termination / Dispute': 'अन्यायकारक बडतर्फी / विवाद',
      'Harassment or Discrimination': 'छळ किंवा भेदभाव',
      'Social Security / Benefits': 'सामाजिक सुरक्षितता / लाभ',
      'Private member information is never displayed publicly on this website. Your application is stored securely in our backend database and accessible only to authorized union administrators for review.': 'या वेबसाइटवर सदस्यांची वैयक्तिक माहिती सार्वजनिकपणे कधीही दाखवली जात नाही. आपला अर्ज सुरक्षित डेटाबेसमध्ये जतन केला जातो आणि त्याचे पुनरावलोकन फक्त अधिकृत संघ प्रशासक करू शकतात.',
      'Complete all required fields accurately and submit the online form.': 'सर्व आवश्यक क्षेत्रे अचूक भरून ऑनलाइन फॉर्म सादर करा.',
      'Save the generated application reference code for your records.': 'आपल्या नोंदीसाठी तयार केलेला अर्ज संदर्भ क्रमांक जतन करा.',
      'Authorized committee members review your application through the admin portal.': 'अधिकृत समिती सदस्य प्रशासक पोर्टलद्वारे आपला अर्ज तपासतात.',
      'Thank you for applying to join': 'सदस्य होण्यासाठी अर्ज केल्याबद्दल धन्यवाद',
      'Your membership application has been securely recorded and is pending review by the administration.': 'आपला सदस्यता अर्ज सुरक्षितपणे नोंदवला गेला आहे आणि प्रशासनाच्या पुनरावलोकनासाठी प्रलंबित आहे.',
      'Submitted securely for authorized committee review only.': 'फक्त अधिकृत समितीच्या पुनरावलोकनासाठी सुरक्षितपणे सादर करा.',
      'Please enter your full name.': 'कृपया आपले पूर्ण नाव भरा.',
      'Please enter your name.': 'कृपया आपले नाव भरा.',
      'Enter a valid 10-digit Indian mobile number.': 'वैध १० अंकी भारतीय मोबाइल क्रमांक भरा.',
      'Enter a valid email address.': 'वैध ई-मेल पत्ता भरा.',
      'Please enter a subject.': 'कृपया विषय भरा.',
      'Message must be at least 10 characters.': 'संदेश किमान १० अक्षरांचा असावा.',
      'Unable to send enquiry. Please try again.': 'चौकशी पाठवता आली नाही. कृपया पुन्हा प्रयत्न करा.',
      'Unable to submit grievance. Please try again.': 'तक्रार सादर करता आली नाही. कृपया पुन्हा प्रयत्न करा.',
      'Please describe your grievance in at least 10 characters.': 'कृपया आपली तक्रार किमान १० अक्षरांत लिहा.',
      'Grievances are recorded confidentially and visible only to authorized union administrators.': 'तक्रारी गोपनीयपणे नोंदवल्या जातात आणि फक्त अधिकृत संघ प्रशासकांना दिसतात.',
      'Grievance Recorded Confidentially': 'तक्रार गोपनीयपणे नोंदवली',
      'Your grievance reference code:': 'आपला तक्रार संदर्भ क्रमांक:',
      'Describe Your Grievance': 'आपली तक्रार वर्णन करा',
      'Company / Site': 'कंपनी / ठिकाण',
      'upcoming': 'आगामी',
      'ongoing': 'चालू',
      'completed': 'पूर्ण',
      'Gallery photographs for this activity can be uploaded afterwards from the Admin Dashboard.': 'या उपक्रमाची छायाचित्रे प्रशासक डॅशबोर्डमधून नंतर अपलोड करता येतील.',
      'New programs and event photos will be published here by the union administration.': 'नवीन कार्यक्रम आणि छायाचित्रे संघ प्रशासन येथे प्रकाशित करेल.',
    };

    const originalText = new WeakMap<Text, string>();
    const originalAttributes = new WeakMap<Element, Map<string, string>>();

    const translateText = () => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      let node: Text | null;
      while ((node = walker.nextNode() as Text | null)) nodes.push(node);
      for (const textNode of nodes) {
        const original = textNode.textContent?.trim();
        if (!original) continue;
        if (marathiText[original]) {
          if (!originalText.has(textNode)) originalText.set(textNode, textNode.textContent || '');
          textNode.textContent = marathiText[original];
        }
      }

      document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((element) => {
        const placeholder = element.getAttribute('placeholder');
        if (placeholder && marathiText[placeholder]) {
          if (!originalAttributes.has(element)) originalAttributes.set(element, new Map());
          const attrs = originalAttributes.get(element)!;
          if (!attrs.has('placeholder')) attrs.set('placeholder', placeholder);
          element.setAttribute('placeholder', marathiText[placeholder]);
        }
      });
      document.querySelectorAll('button[aria-label], a[aria-label], img[alt]').forEach((element) => {
        const value = element.getAttribute('aria-label') || element.getAttribute('alt');
        if (value && marathiText[value]) {
          if (!originalAttributes.has(element)) originalAttributes.set(element, new Map());
          const attrs = originalAttributes.get(element)!;
          if (element.hasAttribute('aria-label')) {
            if (!attrs.has('aria-label')) attrs.set('aria-label', value);
            element.setAttribute('aria-label', marathiText[value]);
          } else {
            if (!attrs.has('alt')) attrs.set('alt', value);
            element.setAttribute('alt', marathiText[value]);
          }
        }
      });
    };

    translateText();
    const observer = new MutationObserver(() => translateText());
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    return () => {
      observer.disconnect();
      document.querySelectorAll('body *').forEach((element) => {
        const attrs = originalAttributes.get(element);
        attrs?.forEach((original, attribute) => element.setAttribute(attribute, original));
      });
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node: Text | null;
      while ((node = walker.nextNode() as Text | null)) {
        const original = originalText.get(node);
        if (original) node.textContent = original;
      }
    };
  }, [language]);

  const setLanguage = (next: Language) => setLanguageState(next);
  const t = (key: string) => translations[key]?.[language] ?? key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
