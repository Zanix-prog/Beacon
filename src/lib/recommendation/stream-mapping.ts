import type { AcademicStream, CareerClusterId } from './types'

interface StreamMapping {
  label: string
  description: string
  clusterRelevance: Record<CareerClusterId, number> // 0-10
  exampleCareers: string[]
}

export const STREAM_MAP: Record<AcademicStream, StreamMapping> = {
  science_pcm: {
    label: 'Science (PCM)',
    description: 'Physics, Chemistry, Mathematics — strong analytical and problem-solving foundation.',
    clusterRelevance: {
      tech_builder: 10,
      health_science: 4,
      business_money: 5,
      creative_media: 2,
      people_society: 3,
    },
    exampleCareers: ['Software Engineer', 'Data Scientist', 'Engineer', 'Architect', 'Physicist'],
  },
  science_pcb: {
    label: 'Science (PCB)',
    description: 'Physics, Chemistry, Biology — ideal for medical and life science careers.',
    clusterRelevance: {
      tech_builder: 3,
      health_science: 10,
      business_money: 3,
      creative_media: 2,
      people_society: 4,
    },
    exampleCareers: ['Doctor', 'Biotechnologist', 'Pharmacist', 'Research Scientist', 'Psychologist'],
  },
  science_pcmb: {
    label: 'Science (PCMB)',
    description: 'All four subjects — broadest science foundation, maximum flexibility.',
    clusterRelevance: {
      tech_builder: 8,
      health_science: 9,
      business_money: 5,
      creative_media: 3,
      people_society: 4,
    },
    exampleCareers: ['Biomedical Engineer', 'Data Scientist', 'Research Scientist', 'Environmental Scientist', 'AI in Healthcare'],
  },
  commerce: {
    label: 'Commerce',
    description: 'Accounts, Economics, Business Studies — foundation in finance and business.',
    clusterRelevance: {
      tech_builder: 4,
      health_science: 1,
      business_money: 10,
      creative_media: 3,
      people_society: 4,
    },
    exampleCareers: ['Chartered Accountant', 'Financial Analyst', 'Entrepreneur', 'Marketing Manager', 'Investment Banker'],
  },
  arts_humanities: {
    label: 'Arts / Humanities',
    description: 'History, Political Science, Sociology, Literature — strong communication and critical thinking.',
    clusterRelevance: {
      tech_builder: 2,
      health_science: 2,
      business_money: 5,
      creative_media: 9,
      people_society: 10,
    },
    exampleCareers: ['Lawyer', 'Journalist', 'Teacher', 'Designer', 'Civil Servant', 'Psychologist'],
  },
  not_decided: {
    label: 'Not Decided Yet',
    description: 'Still exploring — no fixed academic stream.',
    clusterRelevance: {
      tech_builder: 5,
      health_science: 5,
      business_money: 5,
      creative_media: 5,
      people_society: 5,
    },
    exampleCareers: ['Exploration Mode — discover what fits you'],
  },
}

export function getStreamRelevance(stream: AcademicStream | null | undefined): Record<CareerClusterId, number> {
  if (!stream || stream === 'not_decided') {
    return {
      tech_builder: 5,
      health_science: 5,
      business_money: 5,
      creative_media: 5,
      people_society: 5,
    }
  }
  return { ...STREAM_MAP[stream].clusterRelevance }
}

export function getStreamLabel(stream: AcademicStream): string {
  return STREAM_MAP[stream]?.label ?? 'Not Decided'
}
