export const YOUTUBE_CHANNEL_URL =
  import.meta.env.VITE_YOUTUBE_CHANNEL_URL || 'https://www.youtube.com/@EarnWithShalini';

/**
 * Editable default copy for SiteSettings when the backend is initializing or fields are blank.
 * Strictly avoids any fabricated personal achievements, certifications, earnings, or testimonials.
 */
export const DEFAULT_SITE_SETTINGS = {
  brandName: 'Earn With Shalini',
  hero: {
    eyebrow: 'Welcome to Earn With Shalini',
    headline: 'Learn, Grow & Build Your Knowledge with Shalini',
    subheadline:
      'Explore educational videos, learning resources and structured courses designed to help you understand business concepts and develop your skills.',
    portraitUrl: '',
    primaryCtaText: 'Explore Courses',
    secondaryCtaText: 'Watch Videos',
  },
  about: {
    heading: 'Practical Learning Built on Clarity & Consistency',
    shortBio:
      'Shalini Shekhawat shares structured educational lessons, practical study guides, and video resources through Earn With Shalini to help learners understand business concepts and build everyday skills.',
    journey:
      'Through her educational platform and YouTube channel @EarnWithShalini, Shalini organizes clear learning resources, topic-based courses, and downloadable PDF notes so visitors can study at their own pace.',
    mission:
      'To provide accessible, structured, and transparent educational resources that support continuous personal growth and practical business understanding.',
    vision:
      'A well-organized digital learning space where learners can revisit foundational concepts, structured notes, and curated video sessions whenever they need them.',
    educationalFocus:
      'Content across videos, courses, and PDF study notes focuses on conceptual understanding, skill development, communication, and organized learning workflows.',
    flpAssociation:
      'Shalini Shekhawat is an independent businesswoman associated with Forever Living Products (FLP). This website is her independent personal branding and educational platform—it is not an official corporate website of Forever Living Products.',
    portraitUrl: '',
    pullQuote: 'Consistent learning builds lasting clarity.',
  },
  socialLinks: {
    youtube: YOUTUBE_CHANNEL_URL,
    instagram: '',
    facebook: '',
    linkedin: '',
    whatsapp: '',
  },
  contact: {
    showPublicContactInfo: false,
    publicEmail: '',
    publicPhone: '',
    location: '',
  },
  compliance: {
    flpDisclaimer:
      'Earn With Shalini is an independent personal educational platform created by Shalini Shekhawat, who is independently associated with Forever Living Products (FLP). This website is not the official Forever Living Products corporate website. All videos, courses, and notes are shared strictly for educational and informational purposes. Individual outcomes depend on personal effort, dedication, and skills—no earnings, financial success, or product/medical claims are guaranteed.',
    privacyPolicy:
      'We respect your privacy. Information submitted through the contact form (such as your name, email address, optional phone number, subject, and message) is used solely to respond to your enquiry. We do not sell or rent visitor contact information to third parties. Embedded YouTube videos and hosted PDF resources may follow standard third-party privacy practices of YouTube and our cloud media provider.',
    termsAndConditions:
      'All courses, PDF study notes, and original written materials published on Earn With Shalini are intended for personal educational use. Unauthorized redistribution, commercial resale, or misrepresentation of content as official corporate Forever Living Products material is prohibited. Embedded YouTube videos remain subject to YouTube Terms of Service.',
  },
};
