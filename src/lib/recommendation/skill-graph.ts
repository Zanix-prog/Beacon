import type { SkillNode, SkillGraph, SkillEdge, EducationStage, TraversalResult } from './types'
import { CAREER_ENTRIES } from './career-data'
import { getPhaseResources } from './resource-aggregator'

// ===================================================================
// Structured skill graph with prerequisites, typical year mapping,
// estimated hours, and resource links.
//
// This replaces the template-based 5-phase roadmap with a graph
// traversal: given an education state, find the shortest valid path
// through prerequisite-constrained skill nodes to career-relevant
// skills.
// ===================================================================

/**
 * All skill nodes in the graph.
 * Each node has a unique ID, human label, category, difficulty,
 * typical education year, prerequisites, and unlocked skills.
 */
export const SKILL_NODES: SkillNode[] = [
  // ===================================================================
  // PROGRAMMING FUNDAMENTALS
  // ===================================================================
  {
    id: 'logic-basics',
    label: 'Logical Reasoning and Problem Solving',
    category: 'Fundamentals',
    description: 'Core logical thinking skills: understanding boolean logic, flowcharts, cause-effect analysis, and structured decomposition of problems.',
    estimatedHours: 20,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 9 },
    relevantCareers: ['software-engineer', 'data-analyst', 'ml-engineer', 'backend-developer'],
    prerequisites: [],
    unlocks: ['programming-basics', 'math-foundations'],
    resources: [],
  },
  {
    id: 'math-foundations',
    label: 'Mathematics for Computing',
    category: 'Fundamentals',
    description: 'Sets, relations, functions, combinatorics, number systems, and basic probability — the mathematical foundation required for programming and data analysis.',
    estimatedHours: 30,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 9 },
    relevantCareers: ['software-engineer', 'data-analyst', 'ml-engineer', 'quant-analyst'],
    prerequisites: ['logic-basics'],
    unlocks: ['programming-basics', 'statistics-basics'],
    resources: [],
  },
  {
    id: 'programming-basics',
    label: 'Introduction to Programming',
    category: 'Programming',
    description: 'Variables, control flow, functions, arrays, and basic input/output. First contact with writing code in any language.',
    estimatedHours: 40,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 10 },
    relevantCareers: ['software-engineer', 'data-analyst', 'ml-engineer', 'frontend-developer', 'backend-developer'],
    prerequisites: ['logic-basics', 'math-foundations'],
    unlocks: ['python-basics', 'javascript-basics', 'dsa-basics'],
    resources: [],
  },

  // ===================================================================
  // LANGUAGES
  // ===================================================================
  {
    id: 'python-basics',
    label: 'Python Fundamentals',
    category: 'Programming Languages',
    description: 'Python syntax, data types, functions, modules, file I/O, error handling, and standard library essentials.',
    estimatedHours: 40,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 11 },
    relevantCareers: ['data-analyst', 'data-scientist', 'ml-engineer', 'backend-developer', 'ai-consultant'],
    prerequisites: ['programming-basics'],
    unlocks: ['python-advanced', 'python-data-science', 'python-automation'],
    resources: [],
  },
  {
    id: 'javascript-basics',
    label: 'JavaScript Fundamentals',
    category: 'Programming Languages',
    description: 'JavaScript syntax, DOM manipulation, events, ES6+ features, async programming, and browser APIs.',
    estimatedHours: 40,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 11 },
    relevantCareers: ['software-engineer', 'frontend-developer', 'fullstack-developer', 'mobile-developer'],
    prerequisites: ['programming-basics'],
    unlocks: ['react-js', 'node-js', 'typescript-basics'],
    resources: [],
  },
  {
    id: 'typescript-basics',
    label: 'TypeScript Fundamentals',
    category: 'Programming Languages',
    description: 'Type annotations, interfaces, generics, enums, type inference, and advanced type system features.',
    estimatedHours: 25,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['software-engineer', 'frontend-developer', 'fullstack-developer'],
    prerequisites: ['javascript-basics'],
    unlocks: ['react-js', 'node-js'],
    resources: [],
  },
  {
    id: 'java-basics',
    label: 'Java Fundamentals',
    category: 'Programming Languages',
    description: 'Java syntax, OOP (classes, inheritance, polymorphism, interfaces), collections, exceptions, and basic I/O.',
    estimatedHours: 50,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['software-engineer', 'backend-developer', 'android-developer'],
    prerequisites: ['programming-basics'],
    unlocks: ['dsa-advanced', 'spring-boot'],
    resources: [],
  },
  {
    id: 'c-basics',
    label: 'C Programming',
    category: 'Programming Languages',
    description: 'C syntax, pointers, memory management, structures, file handling, and system-level programming concepts.',
    estimatedHours: 45,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['embedded-systems', 'sre', 'systems-programmer'],
    prerequisites: ['programming-basics'],
    unlocks: ['cpp-basics', 'embedded-systems-skills'],
    resources: [],
  },
  {
    id: 'cpp-basics',
    label: 'C++ Fundamentals',
    category: 'Programming Languages',
    description: 'C++ syntax, OOP, templates, STL, smart pointers, RAII, and performance-oriented programming.',
    estimatedHours: 50,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['game-developer', 'embedded-systems', 'systems-programmer'],
    prerequisites: ['c-basics', 'programming-basics'],
    unlocks: ['game-development-skills', 'dsa-advanced'],
    resources: [],
  },
  {
    id: 'sql-basics',
    label: 'SQL and Databases',
    category: 'Data',
    description: 'SQL queries, joins, aggregations, subqueries, indexing, and relational database design principles.',
    estimatedHours: 30,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['data-analyst', 'backend-developer', 'dba', 'bi-analyst', 'software-engineer'],
    prerequisites: ['logic-basics'],
    unlocks: ['advanced-sql', 'database-design'],
    resources: [],
  },
  {
    id: 'python-advanced',
    label: 'Advanced Python',
    category: 'Programming Languages',
    description: 'Decorators, generators, context managers, metaclasses, concurrency, async/await, and performance optimization.',
    estimatedHours: 35,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['data-scientist', 'ml-engineer', 'backend-developer', 'sre'],
    prerequisites: ['python-basics'],
    unlocks: ['machine-learning-basics', 'python-data-science', 'python-automation'],
    resources: [],
  },
  {
    id: 'python-data-science',
    label: 'Python for Data Science',
    category: 'Data',
    description: 'NumPy, Pandas, Matplotlib, Seaborn, Scikit-learn basics, exploratory data analysis, and data visualization.',
    estimatedHours: 45,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['data-analyst', 'data-scientist', 'bi-analyst', 'healthcare-data-analyst'],
    prerequisites: ['python-basics', 'statistics-basics'],
    unlocks: ['machine-learning-basics', 'deep-learning-basics'],
    resources: [],
  },

  // ===================================================================
  // DATA SCIENCE & ML
  // ===================================================================
  {
    id: 'statistics-basics',
    label: 'Statistics and Probability',
    category: 'Data',
    description: 'Descriptive statistics, probability distributions, hypothesis testing, confidence intervals, and regression analysis.',
    estimatedHours: 35,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['data-analyst', 'data-scientist', 'ml-engineer', 'bi-analyst', 'quant-analyst'],
    prerequisites: ['math-foundations'],
    unlocks: ['machine-learning-basics', 'python-data-science'],
    resources: [],
  },
  {
    id: 'machine-learning-basics',
    label: 'Machine Learning Fundamentals',
    category: 'AI/ML',
    description: 'Supervised and unsupervised learning, linear/logistic regression, decision trees, SVMs, clustering, model evaluation, and cross-validation.',
    estimatedHours: 60,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['data-scientist', 'ml-engineer', 'ai-consultant', 'quant-analyst'],
    prerequisites: ['python-advanced', 'statistics-basics', 'python-data-science'],
    unlocks: ['deep-learning-basics', 'mlops-basics', 'nlp-basics'],
    resources: [],
  },
  {
    id: 'deep-learning-basics',
    label: 'Deep Learning Fundamentals',
    category: 'AI/ML',
    description: 'Neural networks, backpropagation, CNNs, RNNs, transformers, attention mechanisms, and frameworks like PyTorch/TensorFlow.',
    estimatedHours: 60,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['ml-engineer', 'data-scientist', 'ai-consultant'],
    prerequisites: ['machine-learning-basics', 'python-advanced'],
    unlocks: ['nlp-basics', 'computer-vision-basics'],
    resources: [],
  },
  {
    id: 'nlp-basics',
    label: 'Natural Language Processing',
    category: 'AI/ML',
    description: 'Tokenization, word embeddings, transformers, BERT, GPT, sequence models, and text classification.',
    estimatedHours: 45,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 4 },
    relevantCareers: ['ml-engineer', 'data-scientist', 'ai-consultant'],
    prerequisites: ['deep-learning-basics', 'machine-learning-basics'],
    unlocks: ['llm-engineering'],
    resources: [],
  },
  {
    id: 'computer-vision-basics',
    label: 'Computer Vision',
    category: 'AI/ML',
    description: 'Image processing, CNNs, object detection (YOLO, R-CNN), image segmentation, and generative models.',
    estimatedHours: 45,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 4 },
    relevantCareers: ['ml-engineer', 'data-scientist', 'ai-consultant'],
    prerequisites: ['deep-learning-basics', 'machine-learning-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'mlops-basics',
    label: 'MLOps and Model Deployment',
    category: 'AI/ML',
    description: 'Model serving, ML pipelines, experiment tracking, Docker containerization, model monitoring, and A/B testing.',
    estimatedHours: 35,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 4 },
    relevantCareers: ['ml-engineer', 'devops-engineer', 'data-scientist'],
    prerequisites: ['machine-learning-basics', 'docker-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'advanced-sql',
    label: 'Advanced SQL',
    category: 'Data',
    description: 'Window functions, CTEs, query optimization, execution plans, indexing strategies, and data warehousing concepts.',
    estimatedHours: 25,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['data-analyst', 'backend-developer', 'dba', 'bi-analyst'],
    prerequisites: ['sql-basics'],
    unlocks: ['database-design', 'data-engineering-skills'],
    resources: [],
  },
  {
    id: 'database-design',
    label: 'Database Design and Modeling',
    category: 'Data',
    description: 'ER modeling, normalization, denormalization, schema design, ACID properties, transactions, and NoSQL concepts.',
    estimatedHours: 25,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['dba', 'backend-developer', 'software-engineer', 'data-engineer'],
    prerequisites: ['sql-basics'],
    unlocks: ['data-engineering-skills'],
    resources: [],
  },

  // ===================================================================
  // WEB DEVELOPMENT
  // ===================================================================
  {
    id: 'html-css',
    label: 'HTML and CSS',
    category: 'Web Development',
    description: 'Semantic HTML, CSS layout (flexbox, grid), responsive design, CSS variables, and basic accessibility.',
    estimatedHours: 25,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 10 },
    relevantCareers: ['frontend-developer', 'fullstack-developer', 'web-designer'],
    prerequisites: ['logic-basics'],
    unlocks: ['javascript-basics', 'react-js'],
    resources: [],
  },
  {
    id: 'react-js',
    label: 'React.js',
    category: 'Web Development',
    description: 'Components, props, state, hooks, context, routing, performance optimization, and testing.',
    estimatedHours: 50,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['frontend-developer', 'fullstack-developer', 'software-engineer'],
    prerequisites: ['javascript-basics', 'html-css', 'typescript-basics'],
    unlocks: ['next-js', 'react-native'],
    resources: [],
  },
  {
    id: 'next-js',
    label: 'Next.js Framework',
    category: 'Web Development',
    description: 'Server-side rendering, static generation, API routes, middleware, file-based routing, and full-stack Next.js development.',
    estimatedHours: 35,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['fullstack-developer', 'frontend-developer', 'software-engineer'],
    prerequisites: ['react-js', 'node-js'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'node-js',
    label: 'Node.js',
    category: 'Web Development',
    description: 'Event loop, Express.js, REST APIs, middleware, authentication, file system, and npm package management.',
    estimatedHours: 35,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['backend-developer', 'fullstack-developer', 'software-engineer'],
    prerequisites: ['javascript-basics'],
    unlocks: ['next-js', 'databases-integration'],
    resources: [],
  },
  {
    id: 'react-native',
    label: 'React Native',
    category: 'Mobile Development',
    description: 'Mobile components, navigation, native modules, Expo, and cross-platform mobile app development.',
    estimatedHours: 40,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['mobile-developer', 'fullstack-developer'],
    prerequisites: ['react-js', 'javascript-basics'],
    unlocks: [],
    resources: [],
  },

  // ===================================================================
  // DATA STRUCTURES & ALGORITHMS
  // ===================================================================
  {
    id: 'dsa-basics',
    label: 'Data Structures and Algorithms — Foundations',
    category: 'Computer Science',
    description: 'Arrays, linked lists, stacks, queues, trees, graphs, sorting, searching, recursion, and time/space complexity analysis.',
    estimatedHours: 60,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['software-engineer', 'backend-developer', 'ml-engineer'],
    prerequisites: ['programming-basics'],
    unlocks: ['dsa-advanced', 'system-design-basics'],
    resources: [],
  },
  {
    id: 'dsa-advanced',
    label: 'Advanced Data Structures and Algorithms',
    category: 'Computer Science',
    description: 'Dynamic programming, graph algorithms (BFS, DFS, Dijkstra, Floyd-Warshall), segment trees, tries, and competitive programming techniques.',
    estimatedHours: 60,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['software-engineer', 'backend-developer', 'quant-analyst', 'ml-engineer'],
    prerequisites: ['dsa-basics', 'cpp-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'system-design-basics',
    label: 'System Design Fundamentals',
    category: 'Computer Science',
    description: 'Load balancing, caching, database sharding, CAP theorem, microservices, message queues, and designing scalable systems.',
    estimatedHours: 40,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['software-engineer', 'solutions-architect', 'backend-developer', 'devops-engineer'],
    prerequisites: ['dsa-basics', 'database-design'],
    unlocks: ['cloud-architecture'],
    resources: [],
  },

  // ===================================================================
  // DEVOPS & INFRASTRUCTURE
  // ===================================================================
  {
    id: 'linux-basics',
    label: 'Linux Fundamentals',
    category: 'Infrastructure',
    description: 'Command line, file permissions, process management, shell scripting, package management, and server administration.',
    estimatedHours: 25,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['devops-engineer', 'sre', 'sysadmin', 'security-engineer', 'backend-developer'],
    prerequisites: ['logic-basics'],
    unlocks: ['docker-basics', 'networking-basics'],
    resources: [],
  },
  {
    id: 'docker-basics',
    label: 'Docker and Containerization',
    category: 'Infrastructure',
    description: 'Docker containers, images, Dockerfile, Docker Compose, registry, and container orchestration fundamentals.',
    estimatedHours: 25,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['devops-engineer', 'sre', 'backend-developer', 'ml-engineer', 'data-engineer'],
    prerequisites: ['linux-basics'],
    unlocks: ['kubernetes-basics', 'mlops-basics'],
    resources: [],
  },
  {
    id: 'kubernetes-basics',
    label: 'Kubernetes',
    category: 'Infrastructure',
    description: 'Pods, deployments, services, ingress, configmaps, secrets, Helm, and production cluster management.',
    estimatedHours: 40,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 4 },
    relevantCareers: ['devops-engineer', 'sre', 'cloud-architect'],
    prerequisites: ['docker-basics'],
    unlocks: ['cloud-architecture'],
    resources: [],
  },
  {
    id: 'cloud-basics',
    label: 'Cloud Computing Fundamentals',
    category: 'Infrastructure',
    description: 'AWS/GCP/Azure core services: compute, storage, networking, IAM, and serverless architectures.',
    estimatedHours: 35,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['cloud-architect', 'devops-engineer', 'sre', 'backend-developer', 'solutions-architect'],
    prerequisites: ['linux-basics', 'networking-basics'],
    unlocks: ['cloud-architecture', 'devops-skills'],
    resources: [],
  },
  {
    id: 'cloud-architecture',
    label: 'Cloud Architecture and Design',
    category: 'Infrastructure',
    description: 'Well-architected frameworks, multi-cloud strategies, disaster recovery, cost optimization, and enterprise cloud migration.',
    estimatedHours: 40,
    difficulty: 'advanced',
    typicalYear: { stage: 'pg', year: 1 },
    relevantCareers: ['cloud-architect', 'solutions-architect', 'devops-engineer'],
    prerequisites: ['cloud-basics', 'system-design-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'networking-basics',
    label: 'Computer Networking',
    category: 'Infrastructure',
    description: 'TCP/IP, DNS, HTTP/HTTPS, routing, switching, firewalls, VPNs, and network security fundamentals.',
    estimatedHours: 30,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['network-engineer', 'security-engineer', 'sysadmin', 'devops-engineer'],
    prerequisites: ['logic-basics'],
    unlocks: ['cloud-basics', 'cybersecurity-basics'],
    resources: [],
  },

  // ===================================================================
  // CYBERSECURITY
  // ===================================================================
  {
    id: 'cybersecurity-basics',
    label: 'Cybersecurity Fundamentals',
    category: 'Security',
    description: 'Security principles, threat modeling, encryption, authentication, OWASP Top 10, and security best practices.',
    estimatedHours: 30,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['cybersecurity-analyst', 'security-analyst', 'security-engineer'],
    prerequisites: ['networking-basics', 'linux-basics'],
    unlocks: ['ethical-hacking', 'security-operations'],
    resources: [],
  },
  {
    id: 'ethical-hacking',
    label: 'Ethical Hacking and Penetration Testing',
    category: 'Security',
    description: 'Kali Linux, Metasploit, vulnerability scanning, web app penetration testing, social engineering, and reporting.',
    estimatedHours: 50,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['security-engineer', 'cybersecurity-analyst'],
    prerequisites: ['cybersecurity-basics', 'networking-basics', 'linux-basics'],
    unlocks: ['security-operations'],
    resources: [],
  },
  {
    id: 'security-operations',
    label: 'Security Operations and Incident Response',
    category: 'Security',
    description: 'SIEM, SOC operations, threat hunting, digital forensics, incident response workflows, and compliance frameworks.',
    estimatedHours: 40,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 4 },
    relevantCareers: ['cybersecurity-analyst', 'security-analyst', 'security-engineer'],
    prerequisites: ['cybersecurity-basics', 'networking-basics'],
    unlocks: [],
    resources: [],
  },

  // ===================================================================
  // DATA ENGINEERING
  // ===================================================================
  {
    id: 'data-engineering-skills',
    label: 'Data Engineering',
    category: 'Data',
    description: 'ETL pipelines, data warehousing, Spark, Airflow, streaming (Kafka), and big data processing.',
    estimatedHours: 50,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['data-engineer', 'data-scientist', 'ml-engineer'],
    prerequisites: ['python-advanced', 'advanced-sql', 'database-design', 'docker-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'python-automation',
    label: 'Python for Automation and Scripting',
    category: 'Programming',
    description: 'Automation scripts, web scraping, API clients, task scheduling, and system administration with Python.',
    estimatedHours: 25,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['sre', 'sysadmin', 'devops-engineer', 'data-analyst'],
    prerequisites: ['python-basics', 'linux-basics'],
    unlocks: [],
    resources: [],
  },

  // ===================================================================
  // DOMAIN-SPECIFIC SKILLS
  // ===================================================================
  {
    id: 'game-development-skills',
    label: 'Game Development',
    category: 'Creative Technology',
    description: 'Unity, Unreal Engine, C# scripting, game physics, 2D/3D asset integration, game loop architecture, and optimization.',
    estimatedHours: 60,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['game-developer'],
    prerequisites: ['cpp-basics', 'programming-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'embedded-systems-skills',
    label: 'Embedded Systems',
    category: 'Hardware',
    description: 'Microcontrollers, Arduino, Raspberry Pi, sensors, real-time operating systems, and hardware-software integration.',
    estimatedHours: 50,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['embedded-systems'],
    prerequisites: ['c-basics', 'cpp-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'llm-engineering',
    label: 'LLM Engineering and Prompt Engineering',
    category: 'AI/ML',
    description: 'Large language model APIs, prompt engineering patterns, RAG, fine-tuning, embeddings, and LLM application development.',
    estimatedHours: 30,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 4 },
    relevantCareers: ['ai-consultant', 'ml-engineer', 'software-engineer'],
    prerequisites: ['python-basics', 'machine-learning-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'devops-skills',
    label: 'CI/CD and DevOps Practices',
    category: 'Infrastructure',
    description: 'GitHub Actions, Jenkins, GitLab CI, infrastructure as code (Terraform), monitoring, and incident management.',
    estimatedHours: 30,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['devops-engineer', 'sre', 'software-engineer'],
    prerequisites: ['docker-basics', 'cloud-basics', 'linux-basics'],
    unlocks: [],
    resources: [],
  },

  // ===================================================================
  // DESIGN SKILLS
  // ===================================================================
  {
    id: 'design-fundamentals',
    label: 'Design Fundamentals',
    category: 'Design',
    description: 'Color theory, typography, layout principles, visual hierarchy, contrast, and design thinking methodology.',
    estimatedHours: 20,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 10 },
    relevantCareers: ['ui-ux-designer', 'graphic-designer', 'product-designer', 'frontend-developer'],
    prerequisites: [],
    unlocks: ['figma-basics', 'visual-design'],
    resources: [],
  },
  {
    id: 'figma-basics',
    label: 'Figma and Prototyping',
    category: 'Design',
    description: 'Figma interface, components, auto-layout, prototyping, design systems, variants, and developer handoff.',
    estimatedHours: 30,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['ui-ux-designer', 'product-designer', 'graphic-designer'],
    prerequisites: ['design-fundamentals'],
    unlocks: ['ux-research', 'design-systems'],
    resources: [],
  },
  {
    id: 'ux-research',
    label: 'User Research and Usability',
    category: 'Design',
    description: 'User interviews, surveys, usability testing, persona creation, journey mapping, and data-driven design decisions.',
    estimatedHours: 25,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['ui-ux-designer', 'product-designer'],
    prerequisites: ['design-fundamentals'],
    unlocks: ['product-management-skills'],
    resources: [],
  },
  {
    id: 'visual-design',
    label: 'Visual Design and Branding',
    category: 'Design',
    description: 'Logo design, branding systems, illustration, iconography, mood boards, and visual identity development.',
    estimatedHours: 30,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['graphic-designer', 'ui-ux-designer', 'product-designer'],
    prerequisites: ['design-fundamentals'],
    unlocks: ['figma-basics'],
    resources: [],
  },
  {
    id: 'design-systems',
    label: 'Design Systems',
    category: 'Design',
    description: 'Component libraries, design tokens, accessibility standards, documentation, and cross-team design governance.',
    estimatedHours: 30,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['ui-ux-designer', 'product-designer', 'frontend-developer'],
    prerequisites: ['figma-basics', 'visual-design'],
    unlocks: [],
    resources: [],
  },

  // ===================================================================
  // BUSINESS SKILLS
  // ===================================================================
  {
    id: 'business-fundamentals',
    label: 'Business Fundamentals',
    category: 'Business',
    description: 'Business models, revenue streams, value proposition, market analysis, basic accounting, and organizational structure.',
    estimatedHours: 20,
    difficulty: 'beginner',
    typicalYear: { stage: 'school', year: 11 },
    relevantCareers: ['entrepreneur', 'product-manager', 'management-consultant', 'financial-analyst'],
    prerequisites: [],
    unlocks: ['financial-modeling', 'marketing-basics', 'product-management-skills'],
    resources: [],
  },
  {
    id: 'financial-modeling',
    label: 'Financial Modeling and Analysis',
    category: 'Business',
    description: 'Excel financial models, DCF valuation, LBO modeling, sensitivity analysis, and financial statement analysis.',
    estimatedHours: 40,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['financial-analyst', 'investment-banker', 'venture-capital-analyst', 'management-consultant'],
    prerequisites: ['business-fundamentals', 'statistics-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'marketing-basics',
    label: 'Marketing and Growth',
    category: 'Business',
    description: 'Marketing channels, customer acquisition, content marketing, SEO, paid advertising, and growth metrics.',
    estimatedHours: 25,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['marketing-manager', 'digital-marketing-specialist', 'growth-hacker', 'entrepreneur'],
    prerequisites: ['business-fundamentals'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'product-management-skills',
    label: 'Product Management',
    category: 'Business',
    description: 'Roadmapping, stakeholder management, user stories, sprint planning, A/B testing, OKRs, and go-to-market strategy.',
    estimatedHours: 30,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['product-manager', 'entrepreneur', 'management-consultant'],
    prerequisites: ['business-fundamentals', 'ux-research'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'accounting-basics',
    label: 'Accounting and Bookkeeping',
    category: 'Business',
    description: 'Double-entry bookkeeping, financial statements, GAAP, trial balance, and accounting software.',
    estimatedHours: 30,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['accountant', 'auditor', 'tax-consultant', 'financial-analyst'],
    prerequisites: ['business-fundamentals'],
    unlocks: ['financial-modeling'],
    resources: [],
  },

  // ===================================================================
  // RESEARCH SKILLS
  // ===================================================================
  {
    id: 'research-methods',
    label: 'Research Methods and Scientific Writing',
    category: 'Research',
    description: 'Experimental design, literature review, data collection, statistical analysis, academic writing, and peer review process.',
    estimatedHours: 30,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['research-scientist', 'public-health-analyst', 'environmental-scientist', 'biologist'],
    prerequisites: ['statistics-basics'],
    unlocks: ['phd-preparation'],
    resources: [],
  },
  {
    id: 'phd-preparation',
    label: 'PhD and Advanced Research Preparation',
    category: 'Research',
    description: 'Research proposal writing, grant applications, conference presentations, thesis planning, and academic networking.',
    estimatedHours: 40,
    difficulty: 'advanced',
    typicalYear: { stage: 'pg', year: 1 },
    relevantCareers: ['research-scientist', 'biologist', 'environmental-scientist'],
    prerequisites: ['research-methods'],
    unlocks: [],
    resources: [],
  },

  // ===================================================================
  // HEALTHCARE SKILLS
  // ===================================================================
  {
    id: 'healthcare-basics',
    label: 'Healthcare Fundamentals',
    category: 'Healthcare',
    description: 'Healthcare systems, medical terminology, patient care principles, ethics, and healthcare regulations.',
    estimatedHours: 25,
    difficulty: 'beginner',
    typicalYear: { stage: 'ug', year: 1 },
    relevantCareers: ['registered-nurse', 'health-informatics', 'public-health-analyst', 'healthcare-data-analyst'],
    prerequisites: [],
    unlocks: ['clinical-skills', 'health-informatics-skills'],
    resources: [],
  },
  {
    id: 'clinical-skills',
    label: 'Clinical Skills and Patient Care',
    category: 'Healthcare',
    description: 'Patient assessment, vital signs, clinical procedures, medication administration, and documentation.',
    estimatedHours: 60,
    difficulty: 'advanced',
    typicalYear: { stage: 'ug', year: 2 },
    relevantCareers: ['registered-nurse', 'physical-therapist'],
    prerequisites: ['healthcare-basics'],
    unlocks: [],
    resources: [],
  },
  {
    id: 'health-informatics-skills',
    label: 'Health Informatics',
    category: 'Healthcare',
    description: 'EMR/EHR systems, health data standards (HL7, FHIR), clinical decision support, and healthcare data analytics.',
    estimatedHours: 30,
    difficulty: 'intermediate',
    typicalYear: { stage: 'ug', year: 3 },
    relevantCareers: ['health-informatics', 'healthcare-data-analyst'],
    prerequisites: ['healthcare-basics', 'sql-basics'],
    unlocks: [],
    resources: [],
  },
]

// ===================================================================
// Build the skill graph (node map + edges)
// ===================================================================

export function buildSkillGraph(): SkillGraph {
  const nodes = new Map<string, SkillNode>()
  for (const node of SKILL_NODES) {
    nodes.set(node.id, node)
  }

  const edges: SkillEdge[] = []
  for (const node of SKILL_NODES) {
    for (const prereqId of node.prerequisites) {
      edges.push({ from: prereqId, to: node.id, type: 'requires' })
    }
    for (const unlockId of node.unlocks) {
      edges.push({ from: node.id, to: unlockId, type: 'recommends' })
    }
  }

  return { nodes, edges }
}

// ===================================================================
// Graph traversal: get shortest valid path through skill prerequisites
// ===================================================================

interface TraversalConfig {
  /** Target skill IDs to reach */
  targetSkills: string[]
  /** Skills the user already has */
  currentSkills?: string[]
  /** Maximum nodes to return */
  maxNodes?: number
  /** Education state for year-based filtering */
  educationStage?: EducationStage
  educationYear?: number
}

/**
 * BFS-based graph traversal that finds the shortest valid path
 * from current skills to target skills, respecting prerequisites.
 *
 * Returns an ordered list of skill nodes sorted by optimal learning
 * sequence (prerequisites first, targets last).
 */
export function traverseToTargets(config: TraversalConfig): TraversalResult {
  const { targetSkills, currentSkills = [], maxNodes = 20 } = config
  const graph = buildSkillGraph()
  const skillSet = new Set(currentSkills)

  // Collect all required nodes: BFS from targets backward through prerequisites
  const required = new Set<string>()
  const queue = [...targetSkills]

  while (queue.length > 0) {
    const skillId = queue.shift()!
    if (required.has(skillId) || skillSet.has(skillId)) continue
    required.add(skillId)

    const node = graph.nodes.get(skillId)
    if (node) {
      // Filter prereqs by education stage if applicable
      const prereqs = config.educationStage
        ? node.prerequisites.filter(p => {
            const pNode = graph.nodes.get(p)
            if (!pNode) return true
            const stageOrder: Record<string, number> = { school: 0, diploma: 1, ug: 2, pg: 3, phd: 4 }
            const currentOrder = stageOrder[config.educationStage!] ?? 0
            const nodeOrder = stageOrder[pNode.typicalYear.stage] ?? 0
            // Allow prereqs up to one stage ahead (for ambitious learners)
            return nodeOrder <= currentOrder + 1
          })
        : node.prerequisites

      for (const prereq of prereqs) {
        if (!skillSet.has(prereq)) {
          queue.push(prereq)
        }
      }
    }
  }

  // Sort topologically: prerequisites must come before dependents
  const sorted = topologicalSort(Array.from(required), graph)

  // Apply max nodes limit (prioritize foundation first)
  const limited = sorted.slice(0, maxNodes)

  // Compute total hours
  const totalHours = limited.reduce((sum, id) => {
    const node = graph.nodes.get(id)
    return sum + (node?.estimatedHours ?? 0)
  }, 0)

  const estimatedMonths = Math.max(1, Math.round(totalHours / 30))

  const depth = limited.length

  return {
    nodes: limited.map(id => graph.nodes.get(id)!).filter(Boolean),
    totalHours,
    estimatedMonths,
    depth,
  }
}

/**
 * Topological sort via Kahn's algorithm.
 * Ensures prerequisites appear before dependent skills.
 */
function topologicalSort(nodeIds: string[], graph: SkillGraph): string[] {
  const inDegree = new Map<string, number>()
  const adj = new Map<string, string[]>()

  for (const id of nodeIds) {
    inDegree.set(id, 0)
    adj.set(id, [])
  }

  for (const edge of graph.edges) {
    if (nodeIds.includes(edge.from) && nodeIds.includes(edge.to)) {
      if (edge.type === 'requires') {
        adj.get(edge.from)!.push(edge.to)
        inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1)
      }
    }
  }

  const queue: string[] = []
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id)
  }

  const sorted: string[] = []
  while (queue.length > 0) {
    const node = queue.shift()!
    sorted.push(node)
    for (const neighbor of adj.get(node) ?? []) {
      const newDeg = (inDegree.get(neighbor) ?? 1) - 1
      inDegree.set(neighbor, newDeg)
      if (newDeg === 0) queue.push(neighbor)
    }
  }

  // If some nodes remain unsorted (cycle), append them anyway
  const remaining = nodeIds.filter(id => !sorted.includes(id))
  return [...sorted, ...remaining]
}

/**
 * Get career-relevant skill IDs for a given career entry.
 */
export function getSkillsForCareer(careerId: string): string[] {
  const career = CAREER_ENTRIES.find(c => c.id === careerId)
  if (!career) return []

  const skillIds: string[] = []
  const graph = buildSkillGraph()

  for (const requiredSkill of career.skillsRequired) {
    // Try to match by label (fuzzy)
    const lower = requiredSkill.toLowerCase()
    const matches = SKILL_NODES.filter(n =>
      n.label.toLowerCase().includes(lower) ||
      n.category.toLowerCase().includes(lower) ||
      n.relevantCareers.includes(careerId)
    )
    for (const match of matches) {
      if (!skillIds.includes(match.id)) {
        skillIds.push(match.id)
      }
    }
  }

  // Fallback: if no matches, try to find any node that lists this career
  if (skillIds.length === 0) {
    const careerNodes = SKILL_NODES.filter(n => n.relevantCareers.includes(careerId))
    for (const node of careerNodes) {
      skillIds.push(node.id)
    }
  }

  return skillIds
}

/**
 * Get stage relevance score (0-10) for a career based on difficulty and cluster.
 * Used for education-aware career filtering.
 */
export function getStageRelevance(
  difficulty: 'beginner' | 'intermediate' | 'advanced',
  stage: EducationStage
): number {
  const stageOrder: Record<EducationStage, number> = {
    school: 0,
    diploma: 1,
    ug: 2,
    pg: 3,
    phd: 4,
  }

  const currentStage = stageOrder[stage] ?? 0

  // Beginner careers are accessible from school
  // Intermediate from ug
  // Advanced from ug 3+ or pg
  const minStage = difficulty === 'beginner' ? 0
    : difficulty === 'intermediate' ? 2
    : 3

  if (currentStage < minStage) return 2 // accessible but hard
  if (currentStage === minStage) return 8
  if (currentStage === minStage + 1) return 10
  return 7 // overqualified but still relevant
}

/**
 * Get typical education stage for a given difficulty level.
 */
export function difficultyToStage(difficulty: 'beginner' | 'intermediate' | 'advanced'): EducationStage {
  switch (difficulty) {
    case 'beginner': return 'school'
    case 'intermediate': return 'ug'
    case 'advanced': return 'pg'
  }
}
