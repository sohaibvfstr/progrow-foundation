/**
 * Attributed programme experience from the supplied CSR Partnership Profile.
 * These are trustees' professional experience, not beneficiary testimonials or
 * measured outcomes claimed for the Foundation established in 2026.
 */
export interface ImpactStory {
  id: string;
  name: string;
  location: string;
  programmeCategory: 'Skilling' | 'Entrepreneurship' | 'Career readiness';
  programmeTag: string;
  headline: string;
  period: string;
  summary: string;
  details: string[];
  evidence: string;
}

export const impactStories: ImpactStory[] = [
  {
    id: 'state-skilling-programmes',
    name: 'Sailaja Yellapu',
    location: 'Trustee programme experience',
    programmeCategory: 'Skilling',
    programmeTag: 'TASK and APSSDC',
    headline: 'State skilling programmes',
    period: 'Prior professional experience',
    summary: 'Sailaja has led TASK and APSSDC skilling projects, bringing hands-on programme delivery experience to the Foundation.',
    details: ['Leadership of state skilling projects', 'Experience in skill development and professional training'],
    evidence: 'The Foundation’s CSR Partnership Profile lists TASK and APSSDC skilling projects under Sailaja Yellapu’s programmes led.'
  },
  {
    id: 'community-skilling-2019',
    name: 'Sailaja Yellapu',
    location: 'Trustee programme experience',
    programmeCategory: 'Skilling',
    programmeTag: 'Community skill development',
    headline: 'Skills that reach underserved communities',
    period: '2019',
    summary: 'Sailaja led a skilling programme for SC, ST, Christian and Muslim minority communities in 2019.',
    details: ['Skilling programme leadership', 'Experience working with underserved communities'],
    evidence: 'The 2019 programme and its participating communities are stated in Sailaja Yellapu’s leadership profile.'
  },
  {
    id: 'women-enterprise-2026',
    name: 'Sailaja Yellapu',
    location: 'Trustee programme experience',
    programmeCategory: 'Entrepreneurship',
    programmeTag: 'Women’s entrepreneurship',
    headline: 'Practical experience in women’s enterprise',
    period: '2026',
    summary: 'Sailaja led a cattle-feed women’s entrepreneurship project in 2026, adding practical enterprise experience to the Foundation’s livelihood focus.',
    details: ['Women’s entrepreneurship project', 'Cattle-feed enterprise context'],
    evidence: 'The cattle-feed women’s entrepreneurship project is listed as a 2026 programme led by Sailaja Yellapu.'
  },
  {
    id: 'career-readiness-and-placements',
    name: 'Pranavi Kantamneni',
    location: 'Trustee professional experience',
    programmeCategory: 'Career readiness',
    programmeTag: 'Training, corporate relations and placements',
    headline: 'Connecting readiness with recruiter relationships',
    period: 'Over 8 years of experience',
    summary: 'Pranavi has worked across training delivery, corporate relations and placement operations, including at VIT-Vellore.',
    details: ['Student-readiness programmes', 'Recruiter partnerships', 'End-to-end project management'],
    evidence: 'These responsibilities and the VIT-Vellore affiliation are documented in Pranavi Kantamneni’s leadership profile.'
  }
];
