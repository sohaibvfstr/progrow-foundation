export type FocusAreaId = 'learn' | 'earn' | 'thrive' | 'uplift';

export interface FocusArea {
  id: FocusAreaId;
  name: string;
  title: string;
  tagline: string;
  description: string;
  beneficiaries: string;
  keyInterventions: string[];
  image: string;
  imageAlt: string;
  iconName: string;
  initiativeId: string;
  legacyIds: string[];
}

// Content drawn from ProGrow Foundation's supplied CSR Partnership Profile.
// Images illustrate the themes; they are not evidence of delivered programmes.
export const focusAreas: FocusArea[] = [
  {
    id: 'learn',
    name: 'Learn',
    title: 'Education and skills',
    tagline: 'A first step towards a meaningful career.',
    description: 'We work to make quality education and job-ready skill training accessible, preparing learners for meaningful careers.',
    beneficiaries: 'Underserved students, youth and women',
    keyInterventions: ['Access to quality education', 'Job-ready skill training', 'Skilling and placement cohorts'],
    image: '/images/learning.jpg',
    imageAlt: 'Students learning together in a classroom',
    iconName: 'BookOpen',
    initiativeId: 'skilling-placement-cohort',
    legacyIds: ['education', 'skill-development', 'youth-empowerment'],
  },
  {
    id: 'earn',
    name: 'Earn',
    title: 'Livelihoods and women’s enterprise',
    tagline: 'The opportunity to stand on your own feet.',
    description: 'We build sustainable livelihoods and help women start and grow their own businesses, connecting enterprise with a stronger future for their households.',
    beneficiaries: 'Women and rural households',
    keyInterventions: ['Sustainable livelihoods', 'Women’s entrepreneurship', 'Support for starting and growing a business'],
    image: '/images/rural-livelihoods.jpg',
    imageAlt: 'Rural livelihoods and community life',
    iconName: 'Sprout',
    initiativeId: 'women-enterprise-livelihoods',
    legacyIds: ['entrepreneurship'],
  },
  {
    id: 'thrive',
    name: 'Thrive',
    title: 'Health and well-being',
    tagline: 'Bringing care closer to families.',
    description: 'Maternity kits, health camps and dental camps bring care to the doorstep of mothers, children, and rural and marginalised families.',
    beneficiaries: 'Mothers, children, rural and marginalised families',
    keyInterventions: ['Maternity kits', 'Health camps', 'Dental camps'],
    image: '/images/health.jpg',
    imageAlt: 'Health and well-being',
    iconName: 'HeartPulse',
    initiativeId: 'health-drives',
    legacyIds: [],
  },
  {
    id: 'uplift',
    name: 'Uplift',
    title: 'Communities and defence families',
    tagline: 'Lasting change begins with working together.',
    description: 'We partner with corporates, government and institutions on CSR projects for economically weaker sections, rural and marginalised communities, and defence families.',
    beneficiaries: 'Economically weaker sections, rural and marginalised communities, and defence families',
    keyInterventions: ['Dedicated community projects', 'Support for defence families', 'Partnerships with corporates, government and institutions'],
    image: '/images/photo-1488521787991-ed7bbaae773c.jpg',
    imageAlt: 'Children gathering together outdoors',
    iconName: 'Users',
    initiativeId: 'defence-rural-projects',
    legacyIds: ['community-development'],
  },
];

export function findFocusArea(id: string): FocusArea | undefined {
  return focusAreas.find(area => area.id === id || area.legacyIds.includes(id));
}
