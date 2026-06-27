import type { CareerClusterId, InterestNode, SkillInference } from './types'

// ===================================================================
// Interest → skill inference graph
// Each interest maps to inferred skills (things you'd learn/develop
// by pursuing that interest), relevant career clusters, and related
// interests for graph traversal.
// ===================================================================

const INTEREST_GRAPH: Record<string, InterestNode> = {
  // === TECH INTERESTS ===
  'gaming': {
    label: 'Gaming',
    inferredSkills: ['Strategic Thinking', 'Hand-Eye Coordination', 'Systems Thinking', 'Problem Solving', 'Persistence'],
    relevantClusters: ['tech_builder', 'creative_media'],
    relatedInterests: ['Coding', 'Game Development', 'Technology', 'Creative Work', 'Building Things'],
  },
  'coding': {
    label: 'Coding',
    inferredSkills: ['Programming Logic', 'Problem Solving', 'Debugging', 'Algorithmic Thinking', 'Attention to Detail'],
    relevantClusters: ['tech_builder'],
    relatedInterests: ['Technology', 'Building Things', 'Problem Solving', 'Game Development', 'Automation'],
  },
  'technology': {
    label: 'Technology',
    inferredSkills: ['Digital Literacy', 'Technical Problem Solving', 'System Design', 'Research', 'Adaptability'],
    relevantClusters: ['tech_builder', 'business_money'],
    relatedInterests: ['Coding', 'AI/ML', 'Cybersecurity', 'Building Things', 'Automation'],
  },
  'ai/ml': {
    label: 'AI/ML',
    inferredSkills: ['Machine Learning', 'Data Analysis', 'Python', 'Statistics', 'Critical Thinking'],
    relevantClusters: ['tech_builder', 'health_science'],
    relatedInterests: ['Coding', 'Technology', 'Data Analysis', 'Mathematics', 'Research'],
  },
  'cybersecurity': {
    label: 'Cybersecurity',
    inferredSkills: ['Network Security', 'Ethical Thinking', 'Risk Assessment', 'System Administration', 'Attention to Detail'],
    relevantClusters: ['tech_builder'],
    relatedInterests: ['Technology', 'Problem Solving', 'Coding', 'Building Things'],
  },
  'automation': {
    label: 'Automation',
    inferredSkills: ['Process Optimization', 'Scripting', 'System Design', 'Analytical Thinking', 'Efficiency'],
    relevantClusters: ['tech_builder', 'business_money'],
    relatedInterests: ['Technology', 'Coding', 'Building Things', 'Problem Solving'],
  },
  'building things': {
    label: 'Building Things',
    inferredSkills: ['Project Planning', 'Creative Construction', 'Problem Solving', 'Hands-on Skills', 'Persistence'],
    relevantClusters: ['tech_builder', 'creative_media', 'business_money'],
    relatedInterests: ['Coding', 'Designing', 'Technology', 'Entrepreneurship', 'Hands-on Work'],
  },
  'web development': {
    label: 'Web Development',
    inferredSkills: ['HTML/CSS', 'JavaScript', 'Responsive Design', 'API Integration', 'Version Control'],
    relevantClusters: ['tech_builder', 'creative_media'],
    relatedInterests: ['Coding', 'Designing', 'Technology', 'Building Things', 'Creative Work'],
  },
  'app development': {
    label: 'App Development',
    inferredSkills: ['Mobile UI Design', 'Cross-platform Development', 'API Design', 'User Experience', 'Problem Solving'],
    relevantClusters: ['tech_builder'],
    relatedInterests: ['Coding', 'Technology', 'Building Things', 'Designing'],
  },
  'cloud computing': {
    label: 'Cloud Computing',
    inferredSkills: ['Cloud Architecture', 'DevOps', 'Infrastructure as Code', 'Scalability', 'Networking'],
    relevantClusters: ['tech_builder'],
    relatedInterests: ['Technology', 'Automation', 'Building Things', 'Cybersecurity'],
  },
  'data analysis': {
    label: 'Data Analysis',
    inferredSkills: ['Statistical Analysis', 'Data Visualization', 'Critical Thinking', 'SQL', 'Pattern Recognition'],
    relevantClusters: ['tech_builder', 'business_money', 'health_science'],
    relatedInterests: ['Numbers', 'Technology', 'Research', 'Problem Solving', 'Business'],
  },
  'data science': {
    label: 'Data Science',
    inferredSkills: ['Machine Learning', 'Statistical Modeling', 'Python', 'Data Wrangling', 'Experimental Design'],
    relevantClusters: ['tech_builder', 'health_science', 'business_money'],
    relatedInterests: ['Data Analysis', 'AI/ML', 'Mathematics', 'Research', 'Technology'],
  },
  'problem solving': {
    label: 'Problem Solving',
    inferredSkills: ['Critical Thinking', 'Analytical Reasoning', 'Creative Solution Design', 'Persistence', 'Research'],
    relevantClusters: ['tech_builder', 'health_science', 'business_money', 'people_society'],
    relatedInterests: ['Coding', 'Technology', 'Research', 'Mathematics', 'Strategy'],
  },

  // === CREATIVE INTERESTS ===
  'designing': {
    label: 'Designing',
    inferredSkills: ['Visual Design', 'Color Theory', 'Typography', 'User Empathy', 'Prototyping'],
    relevantClusters: ['creative_media', 'tech_builder'],
    relatedInterests: ['Art', 'Creative Work', 'Building Things', 'Photography', 'Fashion'],
  },
  'creative work': {
    label: 'Creative Work',
    inferredSkills: ['Creative Thinking', 'Self-Expression', 'Idea Generation', 'Visual Communication', 'Adaptability'],
    relevantClusters: ['creative_media', 'people_society'],
    relatedInterests: ['Designing', 'Writing', 'Art', 'Storytelling', 'Content Creation'],
  },
  'writing': {
    label: 'Writing',
    inferredSkills: ['Written Communication', 'Research', 'Storytelling', 'Editing', 'Persuasion'],
    relevantClusters: ['creative_media', 'people_society', 'business_money'],
    relatedInterests: ['Storytelling', 'Creative Work', 'Research', 'Journalism', 'Content Creation'],
  },
  'storytelling': {
    label: 'Storytelling',
    inferredSkills: ['Narrative Design', 'Engagement', 'Creative Writing', 'Audience Awareness', 'Scriptwriting'],
    relevantClusters: ['creative_media', 'people_society'],
    relatedInterests: ['Writing', 'Video Editing', 'Content Creation', 'Creative Work', 'Marketing'],
  },
  'video editing': {
    label: 'Video Editing',
    inferredSkills: ['Post-Production', 'Timing and Pacing', 'Visual Storytelling', 'Audio Editing', 'Color Grading'],
    relevantClusters: ['creative_media'],
    relatedInterests: ['Creative Work', 'Storytelling', 'Photography', 'Content Creation', 'Technology'],
  },
  'art': {
    label: 'Art',
    inferredSkills: ['Visual Expression', 'Composition', 'Creative Techniques', 'Observation', 'Patience'],
    relevantClusters: ['creative_media'],
    relatedInterests: ['Designing', 'Creative Work', 'Photography', 'Fashion', 'Illustration'],
  },
  'photography': {
    label: 'Photography',
    inferredSkills: ['Composition', 'Visual Storytelling', 'Technical Camera Skills', 'Editing', 'Attention to Detail'],
    relevantClusters: ['creative_media'],
    relatedInterests: ['Art', 'Creative Work', 'Video Editing', 'Travel', 'Designing'],
  },
  'music': {
    label: 'Music',
    inferredSkills: ['Pattern Recognition', 'Practice Discipline', 'Creative Expression', 'Performance', 'Collaboration'],
    relevantClusters: ['creative_media', 'people_society'],
    relatedInterests: ['Creative Work', 'Art', 'Content Creation', 'Teaching'],
  },
  'content creation': {
    label: 'Content Creation',
    inferredSkills: ['Content Strategy', 'Audience Growth', 'Video Production', 'Social Media', 'Brand Building'],
    relevantClusters: ['creative_media', 'business_money'],
    relatedInterests: ['Storytelling', 'Video Editing', 'Writing', 'Marketing', 'Social Media'],
  },
  'fashion': {
    label: 'Fashion',
    inferredSkills: ['Trend Awareness', 'Visual Design', 'Brand Understanding', 'Creative Expression', 'Attention to Detail'],
    relevantClusters: ['creative_media', 'business_money'],
    relatedInterests: ['Designing', 'Art', 'Creative Work', 'Business', 'Photography'],
  },

  // === BUSINESS INTERESTS ===
  'marketing': {
    label: 'Marketing',
    inferredSkills: ['Audience Analysis', 'Campaign Strategy', 'Content Planning', 'Data-Driven Decision Making', 'Persuasion'],
    relevantClusters: ['business_money', 'creative_media'],
    relatedInterests: ['Business', 'Creative Work', 'Writing', 'Social Media', 'Strategy'],
  },
  'business': {
    label: 'Business',
    inferredSkills: ['Strategic Thinking', 'Financial Literacy', 'Communication', 'Negotiation', 'Leadership'],
    relevantClusters: ['business_money', 'people_society'],
    relatedInterests: ['Marketing', 'Finance', 'Entrepreneurship', 'Sales', 'Strategy'],
  },
  'finance': {
    label: 'Finance',
    inferredSkills: ['Financial Analysis', 'Risk Assessment', 'Numerical Reasoning', 'Attention to Detail', 'Decision Making'],
    relevantClusters: ['business_money'],
    relatedInterests: ['Numbers', 'Business', 'Investing', 'Analysis', 'Strategy'],
  },
  'entrepreneurship': {
    label: 'Entrepreneurship',
    inferredSkills: ['Risk Management', 'Leadership', 'Resourcefulness', 'Sales', 'Vision Setting'],
    relevantClusters: ['business_money', 'tech_builder', 'creative_media'],
    relatedInterests: ['Business', 'Strategy', 'Leadership', 'Building Things', 'Sales'],
  },
  'sales': {
    label: 'Sales',
    inferredSkills: ['Persuasion', 'Relationship Building', 'Negotiation', 'Communication', 'Resilience'],
    relevantClusters: ['business_money'],
    relatedInterests: ['Business', 'Communication', 'Marketing', 'Entrepreneurship'],
  },
  'strategy': {
    label: 'Strategy',
    inferredSkills: ['Strategic Planning', 'Analytical Thinking', 'Decision Making', 'Competitive Analysis', 'Problem Structuring'],
    relevantClusters: ['business_money', 'people_society', 'tech_builder'],
    relatedInterests: ['Business', 'Problem Solving', 'Consulting', 'Leadership', 'Analysis'],
  },
  'numbers': {
    label: 'Numbers',
    inferredSkills: ['Quantitative Reasoning', 'Data Interpretation', 'Mathematical Modeling', 'Precision', 'Logical Thinking'],
    relevantClusters: ['business_money', 'tech_builder', 'health_science'],
    relatedInterests: ['Finance', 'Data Analysis', 'Mathematics', 'Analysis', 'Accounting'],
  },
  'accounting': {
    label: 'Accounting',
    inferredSkills: ['Financial Recording', 'Attention to Detail', 'Tax Knowledge', 'Auditing', 'Accuracy'],
    relevantClusters: ['business_money'],
    relatedInterests: ['Numbers', 'Finance', 'Business', 'Organization'],
  },
  'leadership': {
    label: 'Leadership',
    inferredSkills: ['Team Management', 'Decision Making', 'Communication', 'Conflict Resolution', 'Vision Setting'],
    relevantClusters: ['business_money', 'people_society', 'tech_builder'],
    relatedInterests: ['Strategy', 'Business', 'Teaching', 'Communication', 'Organization'],
  },

  // === PEOPLE & SOCIETY INTERESTS ===
  'teaching': {
    label: 'Teaching',
    inferredSkills: ['Communication', 'Patience', 'Curriculum Design', 'Mentoring', 'Public Speaking'],
    relevantClusters: ['people_society', 'health_science'],
    relatedInterests: ['Communication', 'Leadership', 'Psychology', 'Training & Development'],
  },
  'communication': {
    label: 'Communication',
    inferredSkills: ['Public Speaking', 'Writing', 'Active Listening', 'Persuasion', 'Interpersonal Skills'],
    relevantClusters: ['people_society', 'business_money', 'creative_media'],
    relatedInterests: ['Writing', 'Teaching', 'Sales', 'Leadership', 'Public Relations'],
  },
  'psychology': {
    label: 'Psychology',
    inferredSkills: ['Empathy', 'Active Listening', 'Behavioral Analysis', 'Research', 'Critical Thinking'],
    relevantClusters: ['health_science', 'people_society', 'business_money'],
    relatedInterests: ['Healthcare', 'Teaching', 'Research', 'Counseling', 'Social Work'],
  },
  'healthcare': {
    label: 'Healthcare',
    inferredSkills: ['Patient Care', 'Scientific Knowledge', 'Empathy', 'Attention to Detail', 'Stress Management'],
    relevantClusters: ['health_science', 'people_society'],
    relatedInterests: ['Science', 'Biology', 'Teaching', 'Psychology', 'Research'],
  },
  'research': {
    label: 'Research',
    inferredSkills: ['Critical Thinking', 'Experimental Design', 'Data Analysis', 'Scientific Writing', 'Patience'],
    relevantClusters: ['health_science', 'tech_builder', 'people_society'],
    relatedInterests: ['Science', 'Biology', 'Data Analysis', 'Psychology', 'Problem Solving'],
  },
  'science': {
    label: 'Science',
    inferredSkills: ['Scientific Method', 'Lab Techniques', 'Analytical Thinking', 'Hypothesis Testing', 'Documentation'],
    relevantClusters: ['health_science', 'tech_builder'],
    relatedInterests: ['Research', 'Biology', 'Healthcare', 'Problem Solving', 'Data Analysis'],
  },
  'biology': {
    label: 'Biology',
    inferredSkills: ['Life Sciences Knowledge', 'Lab Skills', 'Systematic Thinking', 'Research', 'Data Recording'],
    relevantClusters: ['health_science'],
    relatedInterests: ['Science', 'Healthcare', 'Research', 'Psychology', 'Environmental Science'],
  },
  'law': {
    label: 'Law',
    inferredSkills: ['Critical Thinking', 'Argumentation', 'Research', 'Attention to Detail', 'Persuasive Writing'],
    relevantClusters: ['people_society', 'business_money'],
    relatedInterests: ['Communication', 'Strategy', 'Writing', 'Government', 'Social Justice'],
  },
  'government': {
    label: 'Government',
    inferredSkills: ['Policy Knowledge', 'Public Administration', 'Communication', 'Civic Understanding', 'Ethics'],
    relevantClusters: ['people_society'],
    relatedInterests: ['Law', 'Leadership', 'Organization', 'Social Work', 'Strategy'],
  },
  'social media': {
    label: 'Social Media',
    inferredSkills: ['Content Strategy', 'Audience Engagement', 'Analytics', 'Trend Spotting', 'Community Management'],
    relevantClusters: ['creative_media', 'business_money'],
    relatedInterests: ['Marketing', 'Content Creation', 'Communication', 'Creative Work', 'Technology'],
  },
  'organization': {
    label: 'Organization',
    inferredSkills: ['Project Planning', 'Time Management', 'System Design', 'Attention to Detail', 'Coordination'],
    relevantClusters: ['business_money', 'people_society'],
    relatedInterests: ['Leadership', 'Event Planning', 'Business', 'Strategy', 'Operations'],
  },

  // === HEALTH & LIFESTYLE ===
  'sports': {
    label: 'Sports',
    inferredSkills: ['Physical Discipline', 'Teamwork', 'Coaching', 'Performance Analysis', 'Dedication'],
    relevantClusters: ['people_society', 'health_science'],
    relatedInterests: ['Fitness', 'Healthcare', 'Teaching', 'Psychology', 'Outdoors'],
  },
  'fitness': {
    label: 'Fitness',
    inferredSkills: ['Exercise Science', 'Nutrition Knowledge', 'Motivation', 'Coaching', 'Discipline'],
    relevantClusters: ['health_science', 'people_society'],
    relatedInterests: ['Sports', 'Healthcare', 'Teaching', 'Nutrition', 'Psychology'],
  },
  'travel': {
    label: 'Travel',
    inferredSkills: ['Adaptability', 'Cultural Awareness', 'Planning', 'Communication', 'Language Skills'],
    relevantClusters: ['creative_media', 'business_money', 'people_society'],
    relatedInterests: ['Photography', 'Content Creation', 'Hospitality', 'Outdoors', 'Language'],
  },
  'animals': {
    label: 'Animals',
    inferredSkills: ['Animal Care', 'Patience', 'Observation', 'Empathy', 'Responsibility'],
    relevantClusters: ['health_science', 'people_society'],
    relatedInterests: ['Healthcare', 'Science', 'Biology', 'Outdoors', 'Environmental Science'],
  },

  // === TRADES & HANDS-ON ===
  'hands-on work': {
    label: 'Hands-on Work',
    inferredSkills: ['Practical Building', 'Tool Proficiency', 'Spatial Reasoning', 'Physical Stamina', 'Craftsmanship'],
    relevantClusters: ['tech_builder'],
    relatedInterests: ['Building Things', 'Automotive', 'Electrical Work', 'Construction', 'Mechanics'],
  },
  'automotive': {
    label: 'Automotive',
    inferredSkills: ['Mechanical Knowledge', 'Diagnostic Skills', 'Tool Proficiency', 'Problem Solving', 'Precision'],
    relevantClusters: ['tech_builder'],
    relatedInterests: ['Hands-on Work', 'Building Things', 'Electronics', 'Mechanics'],
  },
}

// ===================================================================
// Lookup helpers
// ===================================================================

const NORMALIZATIONS: Record<string, string> = {
  'ai': 'ai/ml',
  'machine learning': 'ai/ml',
  'artificial intelligence': 'ai/ml',
  'data': 'data analysis',
  'analytics': 'data analysis',
  'code': 'coding',
  'programming': 'coding',
  'software': 'coding',
  'tech': 'technology',
  'it': 'technology',
  'computer': 'technology',
  'design': 'designing',
  'graphic design': 'designing',
  'ui/ux': 'designing',
  'ui design': 'designing',
  'ux design': 'designing',
  'video': 'video editing',
  'film': 'video editing',
  'content': 'content creation',
  'youtube': 'content creation',
  'social': 'social media',
  'marketing': 'marketing',
  'digital marketing': 'marketing',
  'startup': 'entrepreneurship',
  'business owner': 'entrepreneurship',
  'money': 'finance',
  'investing': 'finance',
  'stocks': 'finance',
  'account': 'accounting',
  'teach': 'teaching',
  'educate': 'teaching',
  'training': 'teaching',
  'lead': 'leadership',
  'manage': 'leadership',
  'manage people': 'leadership',
  'draw': 'art',
  'painting': 'art',
  'sketch': 'art',
  'write': 'writing',
  'blog': 'writing',
  'journalism': 'writing',
  'doctor': 'healthcare',
  'medical': 'healthcare',
  'medicine': 'healthcare',
  'nurse': 'healthcare',
  'bio': 'biology',
  'life science': 'biology',
  'environment': 'science',
  'psych': 'psychology',
  'mental health': 'psychology',
  'counsel': 'psychology',
  'game': 'gaming',
  'gamedev': 'gaming',
  'sport': 'sports',
  'workout': 'fitness',
  'gym': 'fitness',
  'photo': 'photography',
  'pictures': 'photography',
  'fashion': 'fashion',
  'style': 'fashion',
  'clothes': 'fashion',
  'lawyer': 'law',
  'legal': 'law',
  'govt': 'government',
  'civil services': 'government',
  'upsc': 'government',
  'policy': 'government',
  'music': 'music',
  'sing': 'music',
  'instruments': 'music',
  'travel': 'travel',
  'wander': 'travel',
  'explore': 'travel',
  'animal': 'animals',
  'pet': 'animals',
  'veterinary': 'animals',
  'science': 'science',
  'physics': 'science',
  'chemistry': 'science',
  'math': 'numbers',
  'mathematics': 'numbers',
  'calculate': 'numbers',
  'creative': 'creative work',
  'artistic': 'creative work',
  'invent': 'building things',
  'make things': 'building things',
  'build': 'building things',
  'problem solve': 'problem solving',
  'puzzle': 'problem solving',
  'strategy': 'strategy',
  'plan': 'strategy',
  'organize': 'organization',
  'planning': 'organization',
  'sale': 'sales',
  'sell': 'sales',
  'negotiate': 'sales',
  'communicate': 'communication',
  'talk': 'communication',
  'public speaking': 'communication',
  'nature': 'outdoors',
}

export function normalizeInterest(input: string): string {
  const key = input.toLowerCase().trim()
  return NORMALIZATIONS[key] || key
}

export function getInterestNode(interest: string): InterestNode | null {
  const normalized = normalizeInterest(interest)
  return INTEREST_GRAPH[normalized] ?? null
}

export function inferSkillsFromInterest(interest: string): SkillInference {
  const node = getInterestNode(interest)
  if (!node) {
    return { interest, inferredSkills: [], confidence: 0 }
  }
  return {
    interest: node.label,
    inferredSkills: node.inferredSkills,
    confidence: 0.8,
  }
}

export function getClustersFromInterest(interest: string): CareerClusterId[] {
  const node = getInterestNode(interest)
  return node?.relevantClusters ?? []
}

export function inferSkillsFromInterests(interests: string[]): SkillInference[] {
  return interests.map(inferSkillsFromInterest)
}

// Simple result caches for expensive computations
const inferredSkillsCache = new Map<string, string[]>()
const clusterScoresCache = new Map<string, Record<CareerClusterId, number>>()

export function getAllInferredSkills(interests: string[]): string[] {
  const key = interests.sort().join(',')
  const cached = inferredSkillsCache.get(key)
  if (cached) return cached

  const skillSet = new Set<string>()
  for (const interest of interests) {
    const result = inferSkillsFromInterest(interest)
    result.inferredSkills.forEach(s => skillSet.add(s))
  }
  const result = Array.from(skillSet)
  inferredSkillsCache.set(key, result)
  return result
}

export function getClusterScoresFromInterests(interests: string[]): Record<CareerClusterId, number> {
  const key = interests.sort().join(',')
  const cached = clusterScoresCache.get(key)
  if (cached) return cached

  const scores: Record<CareerClusterId, number> = {
    tech_builder: 0,
    health_science: 0,
    business_money: 0,
    creative_media: 0,
    people_society: 0,
  }

  for (const interest of interests) {
    const clusters = getClustersFromInterest(interest)
    for (const cluster of clusters) {
      scores[cluster] += 1
    }
  }

  // Normalize to 0-10 scale (cap at 10)
  const max = Math.max(...Object.values(scores), 1)
  for (const key of Object.keys(scores) as CareerClusterId[]) {
    scores[key] = Math.round((scores[key] / max) * 10)
  }

  clusterScoresCache.set(key, scores)
  return scores
}

// Return all known interest labels for UI suggestions
export const ALL_INTEREST_LABELS = Object.keys(INTEREST_GRAPH).sort()

// Interest categories for UI grouping
export const INTEREST_CATEGORIES: Record<string, string[]> = {
  'Tech & Building': ['coding', 'technology', 'web development', 'app development', 'ai/ml', 'cybersecurity', 'cloud computing', 'automation', 'game development', 'data analysis', 'data science', 'building things'],
  'Creative & Design': ['designing', 'creative work', 'art', 'photography', 'video editing', 'music', 'fashion', 'writing', 'storytelling', 'content creation'],
  'Business & Money': ['business', 'marketing', 'finance', 'entrepreneurship', 'sales', 'strategy', 'numbers', 'accounting', 'leadership', 'social media'],
  'People & Help': ['teaching', 'communication', 'psychology', 'healthcare', 'law', 'government', 'organization', 'sports', 'fitness'],
  'Science & Research': ['science', 'research', 'biology', 'problem solving', 'animals', 'environmental science'],
  'Hands-on & Lifestyle': ['hands-on work', 'automotive', 'travel', 'gaming'],
}
