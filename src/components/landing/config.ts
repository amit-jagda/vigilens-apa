export const DEMO_VIDEO_URL = '/demo/demo.mp4';
export const DEMO_POSTER_URL = '/demo/poster-frame.jpg';
export const CONTACT_EMAIL = 'contact@vigilens.ai';
export const PHONE = '+1 (800) 555-0199';

export interface DemoModule {
  id: string;
  step: string;
  title: string;
  tagline: string;
  description: string;
  duration: string;
  videoUrl: string;
  posterUrl: string;
  keyOutcomes: string[];
}

export const DEMO_MODULES: DemoModule[] = [
  {
    id: 'upload-configure',
    step: '01',
    title: 'Upload & Configure Analysis',
    tagline: 'Connect RTSP feeds, upload footage, and map camera topology.',
    description:
      'Learn how to register camera streams, calibrate floor-plan topology, and designate spatial detection zones in just a few clicks.',
    duration: '2m 10s',
    videoUrl: '/demo/demo.mp4',
    posterUrl: '/demo/poster-frame.jpg',
    keyOutcomes: ['Stream & batch video ingestion', 'Floor plan coordinate mapping', 'Zone polygon designation'],
  },
  {
    id: 'view-analytics',
    step: '02',
    title: 'Review Spatial Insights & Occupancy',
    tagline: 'Track real-time occupancy, multi-camera journeys, and dwell times.',
    description:
      'Inspect how the vision engine performs ReID tracking across blind spots, separates staff from visitors, and calculates zone occupancy.',
    duration: '3m 45s',
    videoUrl: '/demo/demo.mp4',
    posterUrl: '/demo/poster-frame.jpg',
    keyOutcomes: ['Live occupancy density graphs', 'Cross-camera ReID tracking', 'Staff vs. visitor separation'],
  },
  {
    id: 'ai-assistant',
    step: '03',
    title: 'Ask Questions with AI Assistant',
    tagline: 'Query your CCTV data using natural language conversational AI.',
    description:
      'Ask plain-English questions like "How many visitors entered meeting room B between 2 and 4 PM?" and get instant answers with video proof.',
    duration: '1m 55s',
    videoUrl: '/demo/demo.mp4',
    posterUrl: '/demo/poster-frame.jpg',
    keyOutcomes: ['Natural language spatial queries', 'Instant subject timeline lookup', 'Automated executive audits'],
  },
];

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
}

export interface StepItem {
  number: string;
  title: string;
  description: string;
}

export interface AchievementItem {
  id: string;
  text: string;
}

export const LANDING_CONTENT = {
  brand: {
    name: 'Vigilens APA',
    fullName: 'Vigilens Advanced People Analytics',
    tagline: 'Understand who is in your space, and where — using the cameras you already have.',
    subheadline:
      'Connect or upload CCTV footage to get an immediate, accurate view of foot traffic, room occupancy, and staff activity without installing new sensors.',
  },
  whatItDoes: {
    heading: 'Turn ordinary video into everyday spatial intelligence',
    description:
      'Connect live camera streams or upload recorded footage to get a clear, consolidated picture of people flow and presence across your entire site. Vigilens processes footage automatically, giving facility, office, and retail managers reliable spatial insights without technical complexity.',
  },
  features: [
    {
      id: 'occupancy',
      title: 'People counting and occupancy',
      description:
        'Know exactly how many people are in each room, floor, or entrance at any given moment.',
    },
    {
      id: 'employee-recognition',
      title: 'Employee recognition',
      description:
        'Tells registered staff members apart from visitors while maintaining visitor anonymity.',
    },
    {
      id: 'multi-camera',
      title: 'Multi-camera tracking across zones',
      description:
        'Follows movement smoothly as individuals walk between different cameras and zones.',
    },
    {
      id: 'reporting',
      title: 'Timelines, zones and line-crossing reports',
      description:
        'Generates clear movement timelines, zone dwell summaries, and directional entry/exit counts.',
    },
  ] as FeatureItem[],
  howItWorks: [
    {
      number: '01',
      title: 'Add camera footage',
      description:
        'Connect your existing IP or CCTV camera feeds, or simply upload recorded video files from your site.',
    },
    {
      number: '02',
      title: 'Vigilens analyzes it',
      description:
        'The vision engine detects people, tracks pathways across cameras, and calculates occupancy patterns.',
    },
    {
      number: '03',
      title: 'Review results',
      description:
        'Access clean summaries, zone heatmaps, and staff presence reports directly in your browser.',
    },
  ] as StepItem[],
  achievements: [
    {
      id: 'ach-1',
      text: 'Works across multiple cameras and zones with real recording timestamps.',
    },
    {
      id: 'ach-2',
      text: 'Recognizes registered employees and separates them from visitors.',
    },
    {
      id: 'ach-3',
      text: 'Prevents one person being named twice in a scene or appearing in two places at once.',
    },
    {
      id: 'ach-4',
      text: 'Produces timelines, zone occupancy and line-crossing counts after each session.',
    },
  ] as AchievementItem[],
  contact: {
    heading: 'Get in touch with our team',
    subheading:
      'Have questions about deploying Vigilens APA on your existing camera system? Send us a message or contact us directly.',
  },
  footer: {
    copyright: '© 2026 Vigilens. All rights reserved.',
    privacyNote: 'Recognition applies only to people registered by the site owner.',
  },
};
