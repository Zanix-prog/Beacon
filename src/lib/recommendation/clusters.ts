import type { CareerCluster, CareerClusterId } from './types'

export const CAREER_CLUSTERS: Record<CareerClusterId, CareerCluster> = {
  tech_builder: {
    id: 'tech_builder',
    name: 'Tech Builder',
    description: 'Software engineering, AI, data science, web development, and cybersecurity. Suited for those who enjoy logic, coding, automation, and building digital systems.',
    color: '#06b6d4',
    exampleCareers: ['Software Engineer', 'Data Scientist', 'AI Engineer', 'Full Stack Developer', 'Cybersecurity Analyst'],
  },
  health_science: {
    id: 'health_science',
    name: 'Health Science',
    description: 'Medicine, biotechnology, pharmaceutical research, and healthcare analytics. Suited for those interested in biology, patient care, and scientific discovery.',
    color: '#22c55e',
    exampleCareers: ['Doctor', 'Biotechnologist', 'Research Scientist', 'Pharmacist', 'Public Health Analyst'],
  },
  business_money: {
    id: 'business_money',
    name: 'Business and Money',
    description: 'Finance, entrepreneurship, marketing, management consulting, and business strategy. Suited for those who want to lead teams, understand markets, and drive growth.',
    color: '#eab308',
    exampleCareers: ['Financial Analyst', 'Entrepreneur', 'Marketing Manager', 'Management Consultant', 'Investment Banker'],
  },
  creative_media: {
    id: 'creative_media',
    name: 'Creative Media',
    description: 'Design, content creation, video production, writing, and visual arts. Suited for those who value self-expression, storytelling, and aesthetic craftsmanship.',
    color: '#a855f7',
    exampleCareers: ['UI/UX Designer', 'Content Creator', 'Video Editor', 'Graphic Designer', 'Writer'],
  },
  people_society: {
    id: 'people_society',
    name: 'People and Society',
    description: 'Education, law, government, social work, and human resources. Suited for those who want to teach, counsel, advocate, or improve community outcomes.',
    color: '#f97316',
    exampleCareers: ['Teacher', 'Lawyer', 'Social Worker', 'HR Manager', 'Civil Servant'],
  },
}

export const CLUSTER_LIST: CareerCluster[] = Object.values(CAREER_CLUSTERS)

export function getCluster(id: CareerClusterId): CareerCluster {
  return CAREER_CLUSTERS[id]
}

export function getClusterByCareerCategory(category: string): CareerClusterId {
  const map: Record<string, CareerClusterId> = {
    // Tech Builder
    'Engineering': 'tech_builder',
    'Data & Analytics': 'tech_builder',
    'Security': 'tech_builder',
    'Technology': 'tech_builder',
    // Health Science
    'Healthcare': 'health_science',
    'Science': 'health_science',
    // Business & Money
    'Finance': 'business_money',
    'Business': 'business_money',
    'Marketing': 'business_money',
    'Sales': 'business_money',
    'Consulting': 'business_money',
    'Product': 'business_money',
    'Management': 'business_money',
    // Creative Media
    'Design': 'creative_media',
    'Media': 'creative_media',
    'Communication': 'creative_media',
    // People & Society
    'Education': 'people_society',
    'Legal': 'people_society',
    'Operations': 'people_society',
    'Hospitality': 'people_society',
    // Default fallback
    'Trades': 'tech_builder',
  }
  return map[category] || 'tech_builder'
}
