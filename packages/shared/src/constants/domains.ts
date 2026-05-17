export interface SubField {
  id: string;
  label: string;
}

export interface SubDomain {
  id: string;
  label: string;
  icon: string;
  subFields: SubField[];
}

export interface Domain {
  id: string;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  subDomains: SubDomain[];
}

export const DOMAINS: Domain[] = [
  {
    id: 'sci-tech',
    label: 'Science & Technology',
    icon: 'cpu',
    color: '#1565C0',
    bgColor: '#E3F2FD',
    subDomains: [
      {
        id: 'it-computing',
        label: 'IT & Computing',
        icon: 'device-laptop',
        subFields: [
          { id: 'ai-ml', label: 'Artificial Intelligence & Machine Learning' },
          { id: 'data-science', label: 'Data Science & Analytics' },
          { id: 'computer-science', label: 'Computer Science' },
          { id: 'cybersecurity', label: 'Cybersecurity' },
          { id: 'cloud-devops', label: 'Cloud Computing & DevOps' },
          { id: 'software-eng', label: 'Software Engineering' },
          { id: 'fintech', label: 'FinTech & Blockchain' },
          { id: 'ux-design', label: 'UX/UI & Interaction Design' },
        ],
      },
      {
        id: 'biotech',
        label: 'Biotechnology & Life Sciences',
        icon: 'microscope',
        subFields: [
          { id: 'biotechnology', label: 'Biotechnology' },
          { id: 'pharmaceutical', label: 'Pharmaceutical Science' },
          { id: 'bioinformatics', label: 'Bioinformatics' },
          { id: 'environmental', label: 'Environmental Science' },
          { id: 'food-science', label: 'Food Science & Technology' },
        ],
      },
      {
        id: 'physical-sciences',
        label: 'Physical Sciences',
        icon: 'atom',
        subFields: [
          { id: 'physics', label: 'Physics' },
          { id: 'chemistry', label: 'Chemistry' },
          { id: 'materials', label: 'Materials Science' },
          { id: 'mathematics', label: 'Mathematics & Statistics' },
        ],
      },
    ],
  },
  {
    id: 'business',
    label: 'Business & Management',
    icon: 'briefcase',
    color: '#6A1B9A',
    bgColor: '#F3E5F5',
    subDomains: [
      {
        id: 'mba-general',
        label: 'MBA & General Management',
        icon: 'building-skyscraper',
        subFields: [
          { id: 'mba', label: 'MBA (Full-time)' },
          { id: 'business-mgmt', label: 'Business Management' },
          { id: 'international-business', label: 'International Business' },
          { id: 'strategy', label: 'Strategy & Innovation' },
        ],
      },
      {
        id: 'finance',
        label: 'Finance & Accounting',
        icon: 'coin',
        subFields: [
          { id: 'finance', label: 'Finance' },
          { id: 'accounting', label: 'Accounting & Professional Accountancy' },
          { id: 'investment', label: 'Investment & Wealth Management' },
          { id: 'fintech-msc', label: 'MSc FinTech' },
        ],
      },
      {
        id: 'marketing',
        label: 'Marketing & Digital Media',
        icon: 'speakerphone',
        subFields: [
          { id: 'marketing', label: 'Marketing' },
          { id: 'digital-marketing', label: 'Digital Marketing' },
          { id: 'pr-comms', label: 'Public Relations & Communications' },
          { id: 'ecommerce', label: 'E-Commerce & Retail Management' },
        ],
      },
      {
        id: 'supply-chain',
        label: 'Operations & Supply Chain',
        icon: 'truck',
        subFields: [
          { id: 'supply-chain', label: 'Supply Chain Management' },
          { id: 'logistics', label: 'Logistics & Transport' },
          { id: 'project-mgmt', label: 'Project Management' },
        ],
      },
    ],
  },
  {
    id: 'healthcare',
    label: 'Healthcare & Nursing',
    icon: 'heart-rate-monitor',
    color: '#B71C1C',
    bgColor: '#FFEBEE',
    subDomains: [
      {
        id: 'nursing',
        label: 'Nursing',
        icon: 'stethoscope',
        subFields: [
          { id: 'general-nursing', label: 'General Nursing (RGN)' },
          { id: 'mental-health-nursing', label: 'Mental Health Nursing' },
          { id: 'childrens-nursing', label: "Children's Nursing" },
        ],
      },
      {
        id: 'public-health',
        label: 'Public Health & Management',
        icon: 'shield-heart',
        subFields: [
          { id: 'public-health', label: 'Public Health' },
          { id: 'healthcare-mgmt', label: 'Healthcare Management' },
          { id: 'health-informatics', label: 'Health Informatics' },
        ],
      },
      {
        id: 'medicine',
        label: 'Medicine & Allied Health',
        icon: 'vaccine',
        subFields: [
          { id: 'medicine', label: 'Medicine (MBBS equivalent)' },
          { id: 'pharmacy', label: 'Pharmacy' },
          { id: 'physiotherapy', label: 'Physiotherapy' },
          { id: 'occupational-therapy', label: 'Occupational Therapy' },
        ],
      },
    ],
  },
  {
    id: 'engineering',
    label: 'Engineering',
    icon: 'tools',
    color: '#E65100',
    bgColor: '#FBE9E7',
    subDomains: [
      {
        id: 'civil',
        label: 'Civil & Structural',
        icon: 'building-bridge',
        subFields: [
          { id: 'civil-eng', label: 'Civil Engineering' },
          { id: 'structural-eng', label: 'Structural Engineering' },
          { id: 'environmental-eng', label: 'Environmental Engineering' },
        ],
      },
      {
        id: 'mechanical',
        label: 'Mechanical & Manufacturing',
        icon: 'settings',
        subFields: [
          { id: 'mechanical-eng', label: 'Mechanical Engineering' },
          { id: 'manufacturing', label: 'Manufacturing Engineering' },
          { id: 'automotive', label: 'Automotive Engineering' },
        ],
      },
      {
        id: 'electrical',
        label: 'Electrical & Electronic',
        icon: 'bolt',
        subFields: [
          { id: 'electrical-eng', label: 'Electrical Engineering' },
          { id: 'electronic-eng', label: 'Electronic Engineering' },
          { id: 'embedded', label: 'Embedded Systems' },
          { id: 'power', label: 'Power Systems & Renewables' },
        ],
      },
    ],
  },
  {
    id: 'arts-humanities',
    label: 'Arts & Humanities',
    icon: 'palette',
    color: '#00695C',
    bgColor: '#E0F2F1',
    subDomains: [
      {
        id: 'design-creative',
        label: 'Design & Creative Arts',
        icon: 'brush',
        subFields: [
          { id: 'graphic-design', label: 'Graphic & Communication Design' },
          { id: 'ux-design-arts', label: 'UX & Interaction Design' },
          { id: 'animation', label: 'Animation & Game Design' },
          { id: 'architecture', label: 'Architecture' },
          { id: 'interior-design', label: 'Interior Design' },
        ],
      },
      {
        id: 'education',
        label: 'Education & Teaching',
        icon: 'school',
        subFields: [
          { id: 'primary-edu', label: 'Primary Education (BEd)' },
          { id: 'secondary-edu', label: 'Secondary Education' },
          { id: 'early-childhood', label: 'Early Childhood Education' },
          { id: 'tefl', label: 'TEFL / English Language Teaching' },
        ],
      },
    ],
  },
  {
    id: 'law',
    label: 'Law',
    icon: 'scale',
    color: '#37474F',
    bgColor: '#ECEFF1',
    subDomains: [
      {
        id: 'law-general',
        label: 'Law & Legal Studies',
        icon: 'gavel',
        subFields: [
          { id: 'llb', label: 'LLB (Law)' },
          { id: 'llm', label: 'LLM (Masters in Law)' },
          { id: 'corporate-law', label: 'Corporate & Commercial Law' },
          { id: 'international-law', label: 'International & EU Law' },
        ],
      },
    ],
  },
];

export const DOMAIN_MAP: Record<string, Domain> = Object.fromEntries(
  DOMAINS.map(d => [d.id, d])
);

export const ALL_FIELDS: string[] = DOMAINS.flatMap(d =>
  d.subDomains.flatMap(sd => sd.subFields.map(sf => sf.label))
);
