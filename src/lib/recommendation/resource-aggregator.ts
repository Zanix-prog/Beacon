import type { ResourceItem, ResourceSource } from './types'

// ===================================================================
// Free resource aggregation with ranked source priority
// Source priority: YouTube > GitHub > Official docs > Free platforms > Blogs
// ===================================================================

const SOURCE_PRIORITY: Record<ResourceSource, number> = {
  youtube: 1,
  github: 2,
  docs: 3,
  freecodecamp: 4,
  kaggle: 5,
  khan_academy: 6,
  coursera: 7,
  medium: 8,
  udemy: 9,
  other: 10,
}

interface ResourceTemplate {
  skill: string
  resources: Omit<ResourceItem, 'priority'>[]
}

// Curated resource templates mapped to skills/careers
const RESOURCE_TEMPLATES: Record<string, ResourceTemplate> = {
  'Python': {
    skill: 'Python',
    resources: [
      { title: 'Python for Beginners (full course)', url: 'https://youtube.com/watch?v=_uQrJ0TkZlc', type: 'video', source: 'youtube', isFree: true },
      { title: 'freeCodeCamp Python Certification', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', type: 'course', source: 'freecodecamp', isFree: true },
      { title: 'Python Official Docs', url: 'https://docs.python.org/3/tutorial/', type: 'documentation', source: 'docs', isFree: true },
      { title: 'Kaggle Python Micro-Course', url: 'https://www.kaggle.com/learn/python', type: 'course', source: 'kaggle', isFree: true },
    ],
  },
  'JavaScript': {
    skill: 'JavaScript',
    resources: [
      { title: 'JavaScript Crash Course', url: 'https://youtube.com/watch?v=hdI2bqOjy3c', type: 'video', source: 'youtube', isFree: true },
      { title: 'freeCodeCamp JavaScript Course', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', type: 'course', source: 'freecodecamp', isFree: true },
      { title: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', type: 'documentation', source: 'docs', isFree: true },
    ],
  },
  'SQL': {
    skill: 'SQL',
    resources: [
      { title: 'SQL Tutorial for Beginners', url: 'https://youtube.com/watch?v=HXV3zeQKqGY', type: 'video', source: 'youtube', isFree: true },
      { title: 'Kaggle SQL Course', url: 'https://www.kaggle.com/learn/intro-to-sql', type: 'course', source: 'kaggle', isFree: true },
      { title: 'SQLBolt Interactive Tutorial', url: 'https://sqlbolt.com/', type: 'course', source: 'other', isFree: true },
    ],
  },
  'HTML/CSS': {
    skill: 'HTML/CSS',
    resources: [
      { title: 'HTML & CSS Full Course', url: 'https://youtube.com/watch?v=G3e-cpL7ofc', type: 'video', source: 'youtube', isFree: true },
      { title: 'freeCodeCamp Responsive Web Design', url: 'https://www.freecodecamp.org/learn/responsive-web-design/', type: 'course', source: 'freecodecamp', isFree: true },
      { title: 'MDN HTML Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', type: 'documentation', source: 'docs', isFree: true },
    ],
  },
  'React': {
    skill: 'React',
    resources: [
      { title: 'React Tutorial for Beginners', url: 'https://youtube.com/watch?v=SqcY0GlETPk', type: 'video', source: 'youtube', isFree: true },
      { title: 'React Official Docs', url: 'https://react.dev/learn', type: 'documentation', source: 'docs', isFree: true },
      { title: 'freeCodeCamp React Course', url: 'https://www.freecodecamp.org/learn/front-end-development-libraries/#react', type: 'course', source: 'freecodecamp', isFree: true },
    ],
  },
  'Node.js': {
    skill: 'Node.js',
    resources: [
      { title: 'Node.js Crash Course', url: 'https://youtube.com/watch?v=fBNz5xF-Kx4', type: 'video', source: 'youtube', isFree: true },
      { title: 'Node.js Official Docs', url: 'https://nodejs.org/en/docs/guides/', type: 'documentation', source: 'docs', isFree: true },
      { title: 'freeCodeCamp Backend Course', url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/', type: 'course', source: 'freecodecamp', isFree: true },
    ],
  },
  'Excel': {
    skill: 'Excel',
    resources: [
      { title: 'Excel Full Course', url: 'https://youtube.com/watch?v=Vl0H-qTclOg', type: 'video', source: 'youtube', isFree: true },
      { title: 'Microsoft Excel for Beginners', url: 'https://support.microsoft.com/en-us/office/excel-for-beginners-54a0e3a1-8a1e-4a3e-9b5c-3a1e7b7e1b1c', type: 'course', source: 'docs', isFree: true },
      { title: 'Khan Academy Statistics with Excel', url: 'https://www.khanacademy.org/', type: 'course', source: 'khan_academy', isFree: true },
    ],
  },
  'Data Visualization': {
    skill: 'Data Visualization',
    resources: [
      { title: 'Data Visualization with Python', url: 'https://youtube.com/watch?v=MP9ASfRqV04', type: 'video', source: 'youtube', isFree: true },
      { title: 'freeCodeCamp Data Visualization', url: 'https://www.freecodecamp.org/learn/data-visualization/', type: 'course', source: 'freecodecamp', isFree: true },
      { title: 'Kaggle Data Visualization Course', url: 'https://www.kaggle.com/learn/data-visualization', type: 'course', source: 'kaggle', isFree: true },
    ],
  },
  'Machine Learning': {
    skill: 'Machine Learning',
    resources: [
      { title: 'Andrew Ng ML Course (free)', url: 'https://youtube.com/playlist?list=PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU', type: 'course', source: 'youtube', isFree: true },
      { title: 'Kaggle Learn ML', url: 'https://www.kaggle.com/learn/intro-to-machine-learning', type: 'course', source: 'kaggle', isFree: true },
      { title: 'Scikit-learn Official Docs', url: 'https://scikit-learn.org/stable/tutorial/index.html', type: 'documentation', source: 'docs', isFree: true },
      { title: 'Google ML Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', type: 'course', source: 'other', isFree: true },
    ],
  },
  'Git': {
    skill: 'Git',
    resources: [
      { title: 'Git & GitHub Crash Course', url: 'https://youtube.com/watch?v=RGOj5yH7evk', type: 'video', source: 'youtube', isFree: true },
      { title: 'GitHub Skills (free)', url: 'https://skills.github.com/', type: 'course', source: 'github', isFree: true },
      { title: 'Git Official Documentation', url: 'https://git-scm.com/doc', type: 'documentation', source: 'docs', isFree: true },
    ],
  },
  'Docker': {
    skill: 'Docker',
    resources: [
      { title: 'Docker Tutorial for Beginners', url: 'https://youtube.com/watch?v=3c8mBr4B_4c', type: 'video', source: 'youtube', isFree: true },
      { title: 'Docker Official Docs', url: 'https://docs.docker.com/get-started/', type: 'documentation', source: 'docs', isFree: true },
      { title: 'freeCodeCamp Docker Course', url: 'https://youtube.com/watch?v=9zUHg7xjIqQ', type: 'video', source: 'freecodecamp', isFree: true },
    ],
  },
  'Statistics': {
    skill: 'Statistics',
    resources: [
      { title: 'Khan Academy Statistics', url: 'https://www.khanacademy.org/math/statistics-probability', type: 'course', source: 'khan_academy', isFree: true },
      { title: 'StatQuest YouTube Channel', url: 'https://youtube.com/@statquest', type: 'video', source: 'youtube', isFree: true },
      { title: 'freeCodeCamp Statistics Course', url: 'https://youtube.com/watch?v=xxpc-HPKN28', type: 'video', source: 'freecodecamp', isFree: true },
    ],
  },
  'Figma': {
    skill: 'Figma',
    resources: [
      { title: 'Figma Tutorial for Beginners', url: 'https://youtube.com/watch?v=3q3FV65ZrUs', type: 'video', source: 'youtube', isFree: true },
      { title: 'Figma Official Docs', url: 'https://help.figma.com/hc/en-us/categories/360002042553-Get-started', type: 'documentation', source: 'docs', isFree: true },
      { title: 'freeCodeCamp UI Design Course', url: 'https://youtube.com/watch?v=wIuVnC1e1kA', type: 'video', source: 'freecodecamp', isFree: true },
    ],
  },
  'Communication': {
    skill: 'Communication',
    resources: [
      { title: 'Communication Skills Masterclass', url: 'https://youtube.com/watch?v=YlF9QFGcC_c', type: 'video', source: 'youtube', isFree: true },
      { title: 'Coursera Improving Communication Skills', url: 'https://www.coursera.org/learn/wharton-communication', type: 'course', source: 'coursera', isFree: true },
    ],
  },
  'Leadership': {
    skill: 'Leadership',
    resources: [
      { title: 'Leadership Skills: How to Lead', url: 'https://youtube.com/watch?v=1Lp-7T9KxYo', type: 'video', source: 'youtube', isFree: true },
      { title: 'Coursera Leadership Principles', url: 'https://www.coursera.org/learn/leadership-principles', type: 'course', source: 'coursera', isFree: true },
    ],
  },
  'Data Analysis': {
    skill: 'Data Analysis',
    resources: [
      { title: 'Data Analysis with Python', url: 'https://youtube.com/watch?v=r-uOLxNrNk8', type: 'video', source: 'youtube', isFree: true },
      { title: 'Kaggle Data Analysis Projects', url: 'https://www.kaggle.com/learn/data-analysis', type: 'course', source: 'kaggle', isFree: true },
      { title: 'freeCodeCamp Data Analysis', url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/', type: 'course', source: 'freecodecamp', isFree: true },
    ],
  },
  'Digital Marketing': {
    skill: 'Digital Marketing',
    resources: [
      { title: 'Digital Marketing Full Course', url: 'https://youtube.com/watch?v=4VQGh6LgGq4', type: 'video', source: 'youtube', isFree: true },
      { title: 'Google Digital Marketing Certification', url: 'https://skillshop.withgoogle.com/', type: 'course', source: 'other', isFree: true },
      { title: 'HubSpot Marketing Certification', url: 'https://academy.hubspot.com/courses', type: 'course', source: 'other', isFree: true },
    ],
  },
  'SEO': {
    skill: 'SEO',
    resources: [
      { title: 'SEO Full Course for Beginners', url: 'https://youtube.com/watch?v=xsVTqzratPs', type: 'video', source: 'youtube', isFree: true },
      { title: 'Google SEO Starter Guide', url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide', type: 'documentation', source: 'docs', isFree: true },
    ],
  },
  'Financial Modeling': {
    skill: 'Financial Modeling',
    resources: [
      { title: 'Financial Modeling for Beginners', url: 'https://youtube.com/watch?v=P9JLSdTnx2o', type: 'video', source: 'youtube', isFree: true },
      { title: 'Corporate Finance Institute (free)', url: 'https://corporatefinanceinstitute.com/', type: 'course', source: 'other', isFree: true },
    ],
  },
  'Writing': {
    skill: 'Writing',
    resources: [
      { title: 'Writing Skills Crash Course', url: 'https://youtube.com/watch?v=YlF9QFGcC_c', type: 'video', source: 'youtube', isFree: true },
      { title: 'freeCodeCamp Technical Writing', url: 'https://www.freecodecamp.org/news/technical-writing-course/', type: 'course', source: 'freecodecamp', isFree: true },
    ],
  },
  'Video Editing': {
    skill: 'Video Editing',
    resources: [
      { title: 'DaVinci Resolve Tutorial (free)', url: 'https://youtube.com/watch?v=HMOr3Rf2LqA', type: 'video', source: 'youtube', isFree: true },
      { title: 'freeCodeCamp Video Editing Guide', url: 'https://youtube.com/watch?v=9zUHg7xjIqQ', type: 'video', source: 'freecodecamp', isFree: true },
    ],
  },
  'AWS': {
    skill: 'AWS',
    resources: [
      { title: 'AWS Free Tier Tutorials', url: 'https://youtube.com/watch?v=3hLmDS179YE', type: 'video', source: 'youtube', isFree: true },
      { title: 'AWS Official Documentation', url: 'https://docs.aws.amazon.com/', type: 'documentation', source: 'docs', isFree: true },
      { title: 'freeCodeCamp AWS Course', url: 'https://youtube.com/watch?v=SOTamWNgDKc', type: 'video', source: 'freecodecamp', isFree: true },
    ],
  },
  'Deep Learning': {
    skill: 'Deep Learning',
    resources: [
      { title: 'Deep Learning Specialization (Andrew Ng)', url: 'https://youtube.com/playlist?list=PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU', type: 'course', source: 'youtube', isFree: true },
      { title: 'fast.ai Practical Deep Learning', url: 'https://course.fast.ai/', type: 'course', source: 'other', isFree: true },
      { title: 'Kaggle Deep Learning Course', url: 'https://www.kaggle.com/learn/intro-to-deep-learning', type: 'course', source: 'kaggle', isFree: true },
    ],
  },
  'Cyber Security': {
    skill: 'Cyber Security',
    resources: [
      { title: 'Cybersecurity Full Course', url: 'https://youtube.com/watch?v=JII5Kp32FcE', type: 'video', source: 'youtube', isFree: true },
      { title: 'TryHackMe (free tier)', url: 'https://tryhackme.com/', type: 'course', source: 'other', isFree: true },
      { title: 'freeCodeCamp Cybersecurity', url: 'https://youtube.com/watch?v=3Kq1MIfTWCE', type: 'video', source: 'freecodecamp', isFree: true },
    ],
  },
  'Accounting': {
    skill: 'Accounting',
    resources: [
      { title: 'Accounting Basics for Beginners', url: 'https://youtube.com/watch?v=9yVYfp-yC0o', type: 'video', source: 'youtube', isFree: true },
      { title: 'Khan Academy Accounting', url: 'https://www.khanacademy.org/economics-finance-domain/core-finance', type: 'course', source: 'khan_academy', isFree: true },
    ],
  },
  'Photoshop': {
    skill: 'Photoshop',
    resources: [
      { title: 'Photoshop Full Course', url: 'https://youtube.com/watch?v=6LAC3WfAy8o', type: 'video', source: 'youtube', isFree: true },
      { title: 'Adobe Photoshop Docs', url: 'https://helpx.adobe.com/photoshop/tutorials.html', type: 'documentation', source: 'docs', isFree: true },
    ],
  },
  'Public Speaking': {
    skill: 'Public Speaking',
    resources: [
      { title: 'Public Speaking for Beginners', url: 'https://youtube.com/watch?v=z2Z9NXI88r8', type: 'video', source: 'youtube', isFree: true },
      { title: 'Coursera Public Speaking', url: 'https://www.coursera.org/learn/public-speaking', type: 'course', source: 'coursera', isFree: true },
    ],
  },
  'TypeScript': {
    skill: 'TypeScript',
    resources: [
      { title: 'TypeScript Full Course', url: 'https://youtube.com/watch?v=30FbJ0rc5eI', type: 'video', source: 'youtube', isFree: true },
      { title: 'TypeScript Official Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', type: 'documentation', source: 'docs', isFree: true },
    ],
  },
}

// Fallback resources for unmatched skills
const FALLBACK_RESOURCES: Omit<ResourceItem, 'priority'>[] = [
  { title: 'Search YouTube for free tutorials', url: 'https://youtube.com', type: 'video', source: 'youtube', isFree: true },
  { title: 'Explore freeCodeCamp courses', url: 'https://www.freecodecamp.org/learn', type: 'course', source: 'freecodecamp', isFree: true },
  { title: 'Check Kaggle Learn', url: 'https://www.kaggle.com/learn', type: 'course', source: 'kaggle', isFree: true },
  { title: 'Browse Khan Academy', url: 'https://www.khanacademy.org/', type: 'course', source: 'khan_academy', isFree: true },
]

/**
 * Get ranked resources for a specific skill
 */
export function getResourcesForSkill(skill: string): ResourceItem[] {
  const normalized = skill.trim()
  const template = RESOURCE_TEMPLATES[normalized]

  if (!template) {
    // Return fallback resources with priority
    return FALLBACK_RESOURCES.map((r, i) => ({ ...r, priority: SOURCE_PRIORITY[r.source] + i * 0.1 }))
  }

  return template.resources
    .map(r => ({ ...r, priority: SOURCE_PRIORITY[r.source] }))
    .sort((a, b) => a.priority - b.priority)
}

/**
 * Get resources for a list of skills, deduplicated by title
 */
export function getResourcesForSkills(skills: string[]): ResourceItem[] {
  const seen = new Set<string>()
  const allResources: ResourceItem[] = []

  for (const skill of skills) {
    const resources = getResourcesForSkill(skill)
    for (const r of resources) {
      if (!seen.has(r.title)) {
        seen.add(r.title)
        allResources.push(r)
      }
    }
  }

  return allResources.sort((a, b) => a.priority - b.priority)
}

/**
 * Get top N free resources for a roadmap phase
 */
export function getPhaseResources(skills: string[], maxPerPhase: number = 5): ResourceItem[] {
  return getResourcesForSkills(skills).slice(0, maxPerPhase)
}

/**
 * Generate project ideas based on career
 */
export function getProjectIdeas(careerTitle: string): { title: string; description: string; difficulty: 'beginner' | 'intermediate' | 'advanced' }[] {
  const projectMap: Record<string, { title: string; description: string; difficulty: 'beginner' | 'intermediate' | 'advanced' }[]> = {
    'Data Analyst': [
      { title: 'Sales Dashboard', description: 'Build an interactive dashboard analyzing sales data using Python/Tableau', difficulty: 'beginner' },
      { title: 'Customer Segmentation', description: 'Use clustering to segment customers based on purchase behavior', difficulty: 'intermediate' },
      { title: 'Netflix Data Analysis', description: 'Analyze Netflix content and viewing patterns with Python', difficulty: 'beginner' },
    ],
    'Data Scientist': [
      { title: 'Predictive Model for Housing', description: 'Build ML model to predict house prices using regression', difficulty: 'intermediate' },
      { title: 'NLP Sentiment Analysis', description: 'Analyze Twitter sentiment using NLP techniques', difficulty: 'advanced' },
      { title: 'Recommendation System', description: 'Build a movie recommendation engine with collaborative filtering', difficulty: 'advanced' },
    ],
    'Software Engineer': [
      { title: 'Task Management App', description: 'Full-stack todo app with auth, database, and real-time updates', difficulty: 'beginner' },
      { title: 'E-commerce API', description: 'RESTful API for an e-commerce platform with payment integration', difficulty: 'intermediate' },
      { title: 'Real-time Chat Application', description: 'Build WebSocket-based chat with rooms and file sharing', difficulty: 'intermediate' },
    ],
    'Web Developer': [
      { title: 'Portfolio Website', description: 'Build a responsive personal portfolio showcasing your projects', difficulty: 'beginner' },
      { title: 'Blog Platform', description: 'CMS-style blog with markdown support and comments', difficulty: 'intermediate' },
      { title: 'Clone a Popular App', description: 'Rebuild a simplified version of Twitter, Trello, or Airbnb', difficulty: 'advanced' },
    ],
    'UI/UX Designer': [
      { title: 'Mobile App Redesign', description: 'Redesign a popular app with improved UX and modern UI', difficulty: 'beginner' },
      { title: 'Design System', description: 'Create a comprehensive design system with components and guidelines', difficulty: 'intermediate' },
      { title: 'Case Study Portfolio', description: 'Document a full design process from research to prototype', difficulty: 'intermediate' },
    ],
    'Content Creator': [
      { title: 'YouTube Channel Launch', description: 'Create and publish your first 5 videos with consistent branding', difficulty: 'beginner' },
      { title: 'Blog + Newsletter', description: 'Start a blog with email newsletter, grow to 100 subscribers', difficulty: 'beginner' },
      { title: 'Multi-platform Strategy', description: 'Repurpose content across YouTube, Instagram, and TikTok', difficulty: 'intermediate' },
    ],
    'Financial Analyst': [
      { title: 'Stock Portfolio Tracker', description: 'Build a spreadsheet model to track and analyze stock performance', difficulty: 'beginner' },
      { title: 'Company Valuation Model', description: 'Create a DCF valuation model for a public company', difficulty: 'intermediate' },
      { title: 'Financial Dashboard', description: 'Build a Power BI dashboard showing key financial metrics', difficulty: 'intermediate' },
    ],
    'Entrepreneur': [
      { title: 'One-Page Business Plan', description: 'Validate one business idea with customer interviews and a lean canvas', difficulty: 'beginner' },
      { title: 'MVP in 30 Days', description: 'Build and launch a minimum viable product with real users', difficulty: 'intermediate' },
      { title: 'Revenue Growth Experiment', description: 'Run A/B tests to optimize your landing page conversion', difficulty: 'intermediate' },
    ],
  }

  // Try exact match, then partial match
  const exact = projectMap[careerTitle]
  if (exact) return exact

  // Fallback: generic projects
  return [
    { title: 'Personal Portfolio', description: 'Create a portfolio showcasing your skills and projects', difficulty: 'beginner' },
    { title: 'Real-world Case Study', description: 'Apply your skills to solve a real problem you care about', difficulty: 'intermediate' },
    { title: 'Open Source Contribution', description: 'Contribute to an open source project on GitHub', difficulty: 'intermediate' },
  ]
}
