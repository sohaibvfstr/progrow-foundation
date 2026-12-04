/** Leadership facts supplied in the Foundation's CSR Partnership Profile. */
export interface TeamMember {
  name: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  imageWidth: number;
  imageHeight: number;
  role: string;
  background: string;
  bio: string;
  qualifications: string;
  experience: string[];
  recognition?: string[];
}

export const teamMembers: TeamMember[] = [
  {
    name: 'Sailaja Yellapu',
    image: '/assets/sailaja-yellapu.webp',
    imageAlt: 'Sailaja Yellapu, Trustee of ProGrow Foundation',
    imagePosition: '50% 0%',
    imageWidth: 1000,
    imageHeight: 1139,
    role: 'Trustee',
    background: 'Educationist · Entrepreneur · Skill Development Leader',
    bio: 'Sailaja brings 16 years of teaching and academic leadership, including serving as Principal of Air Force School and teaching at Montfort and Johnson Group institutions, plus 8 years in skill development, professional training and business management.',
    qualifications: 'B.Com, M.Com, PGDCA and B.Ed.',
    experience: [
      'Founded ProGrow in 2018 to bridge the gap between academic learning and industry needs.',
      'Six years as Telangana State Master Franchisee of UC Kindies International Kindergarten, helping entrepreneurs launch their own preschools.',
      'Directed skill-development projects and training programs in partnership with TASK and APSSDC to empower SC, ST, and Christian and Muslim minority communities throughout 2019.',
      'Led a cattle-feed women’s entrepreneurship project in 2026.'
    ],
    recognition: ['CII IWN Woman Award, 2019–20', 'Stri Shakti Award, 2026']
  },
  {
    name: 'Pranavi Kantamneni',
    image: '/assets/pranavi-kantamneni.webp',
    imageAlt: 'Pranavi Kantamneni, Trustee of ProGrow Foundation',
    imagePosition: '50% 0%',
    imageWidth: 1200,
    imageHeight: 800,
    role: 'Trustee',
    background: 'Training Expert · Career Coach · Edupreneur',
    bio: 'Over 8 years, Pranavi has worked across training delivery, corporate relations and placement operations, including at VIT-Vellore. She brings industry-facing execution to the Foundation.',
    qualifications: 'B.Tech in Electronics and Communication Engineering; MBA in HR.',
    experience: [
      'Ran student-readiness programmes to prepare learners for the transition to work.',
      'Built recruiter partnerships and worked across corporate relations and placement operations.',
      'Managed large projects end to end across training delivery and placements.'
    ]
  }
];
