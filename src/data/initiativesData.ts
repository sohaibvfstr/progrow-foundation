import type { FocusAreaId } from './focusAreasData';

export interface Initiative {
  id: string;
  name: string;
  category: 'Learn' | 'Earn' | 'Thrive' | 'Uplift' | 'Together';
  tagline: string;
  summary: string;
  targetBeneficiaries: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  pillarId: FocusAreaId | null;
  legacyIds: string[];
}

// Partnership opportunities described in the supplied CSR Partnership Profile.
// Programme scope and terms are discussed with the partner; no projections are implied.
export const initiatives: Initiative[] = [
  {
    id: 'skilling-placement-cohort',
    name: 'Sponsor a skilling and placement cohort',
    category: 'Learn',
    tagline: 'Help students and youth take their next step.',
    summary: 'Support a cohort that connects accessible skill training with preparation for meaningful careers.',
    targetBeneficiaries: 'Underserved students and youth',
    image: '/images/skills.jpg',
    imageAlt: 'Learners collaborating on a project',
    highlights: ['Sponsor a cohort of students or youth', 'Support job-ready skill training and placement preparation', 'Explore employee involvement as mentors or volunteers'],
    pillarId: 'learn',
    legacyIds: ['digital-skills-for-tomorrow', 'career-readiness-and-employability'],
  },
  {
    id: 'women-enterprise-livelihoods',
    name: 'Back women’s enterprise and livelihoods',
    category: 'Earn',
    tagline: 'Create room for an independent future.',
    summary: 'Fund an entrepreneurship and livelihood programme that helps women start and grow businesses and supports rural households.',
    targetBeneficiaries: 'Women and rural households',
    image: '/images/rural-livelihoods.jpg',
    imageAlt: 'Rural livelihoods and community life',
    highlights: ['Fund a women’s entrepreneurship programme', 'Support sustainable livelihoods', 'Build a partnership around the community’s needs'],
    pillarId: 'earn',
    legacyIds: ['women-and-youth-entrepreneurship'],
  },
  {
    id: 'health-drives',
    name: 'Adopt a health drive',
    category: 'Thrive',
    tagline: 'Bring care closer to the people who need it.',
    summary: 'Support maternity kits, health camps or dental camps for mothers, children, and rural and marginalised families.',
    targetBeneficiaries: 'Mothers, children, rural and marginalised families',
    image: '/images/health.jpg',
    imageAlt: 'Health and well-being',
    highlights: ['Support maternity kits', 'Sponsor a health camp', 'Adopt a dental camp'],
    pillarId: 'thrive',
    legacyIds: [],
  },
  {
    id: 'defence-rural-projects',
    name: 'Support defence families and rural communities',
    category: 'Uplift',
    tagline: 'Build a dedicated project around a shared purpose.',
    summary: 'Partner on a dedicated project for defence families and rural communities, working with the Foundation towards lasting change.',
    targetBeneficiaries: 'Defence families, rural and marginalised communities',
    image: '/images/photo-1488521787991-ed7bbaae773c.jpg',
    imageAlt: 'Children gathering together outdoors',
    highlights: ['Support defence families', 'Work with rural communities', 'Develop a dedicated CSR project together'],
    pillarId: 'uplift',
    legacyIds: [],
  },
  {
    id: 'custom-csr-programme',
    name: 'Co-create a CSR programme',
    category: 'Together',
    tagline: 'Start with the goals that matter to you.',
    summary: 'Shape a custom CSR programme aligned with your company’s focus areas, drawing on the Foundation’s four pillars.',
    targetBeneficiaries: 'Communities identified together with the partner',
    image: '/images/together.jpg',
    imageAlt: 'People planning a project together',
    highlights: ['Share your company’s focus areas', 'Choose a full programme, cohort or camp', 'Discuss employee mentoring and volunteering'],
    pillarId: null,
    legacyIds: ['community-learning-initiatives', 'green-skills-and-livelihoods'],
  },
];
