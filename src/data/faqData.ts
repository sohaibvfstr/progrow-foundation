export interface FAQItem {
  id: string;
  category: 'CSR & Compliance' | 'Programmes & Impact' | 'Volunteering & Mentorship' | 'General';
  question: string;
  answer: string;
}

export const faqs: FAQItem[] = [
  { id: 'csr-1', category: 'CSR & Compliance', question: 'How can our organisation partner with ProGrow Foundation?', answer: 'You can support a skilling and placement cohort, a women’s entrepreneurship programme, a health drive, or a project for defence families and rural communities. We also welcome conversations about a custom programme aligned with your company’s priorities.' },
  { id: 'csr-2', category: 'CSR & Compliance', question: 'What does the partnership approach include?', answer: 'The Foundation’s approach centres on clear budgets, regular progress updates and impact reports. The project scope, outcomes and reporting arrangements are discussed with each partner.' },
  { id: 'csr-3', category: 'CSR & Compliance', question: 'Who can provide registration and partnership documentation?', answer: 'Contact connect@progrowfoundation.com to request the applicable registration and partnership documents and discuss your organisation’s requirements.' },
  { id: 'prog-1', category: 'Programmes & Impact', question: 'What are the Foundation’s four pillars?', answer: 'Learn supports education and skills. Earn focuses on livelihoods and women’s enterprise. Thrive brings attention to health and well-being. Uplift brings partners together for communities and defence families.' },
  { id: 'prog-2', category: 'Programmes & Impact', question: 'What experience does the team bring?', answer: 'The trustees bring over 30 years of combined experience in education, skilling and placements. Their work includes TASK and APSSDC skilling projects, minority-community skilling programmes, placement operations and a women’s entrepreneurship project.' },
  { id: 'vol-1', category: 'Volunteering & Mentorship', question: 'Can employees and individuals get involved?', answer: 'Yes. Mentoring and volunteering are among the Foundation’s partnership pathways. Tell us about your skills, interests and availability so we can discuss how you might contribute.' },
  { id: 'gen-1', category: 'General', question: 'Where is ProGrow Foundation based?', answer: 'ProGrow Foundation is a women-led, not-for-profit trust established in 2026 in Hyderabad, Telangana.' },
  { id: 'gen-2', category: 'General', question: 'How does the Foundation connect to ProGrow’s earlier work?', answer: 'The Foundation builds on the on-ground experience of ProGrow, founded by Sailaja Yellapu in 2018 to bridge the gap between academic learning and industry needs. The Foundation itself was established in 2026.' },
];
