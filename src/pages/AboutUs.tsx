import React from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { teamMembers } from '../data/teamData';

interface AboutUsProps { onOpenCsrModal: () => void; }

const pillars = [
  { name: 'Learn', title: 'Education and skills', text: 'Make quality education and job-ready skill training accessible, preparing underserved students, youth and women for meaningful careers.' },
  { name: 'Earn', title: 'Livelihoods and women’s enterprise', text: 'Build sustainable livelihoods and help women start and grow their own businesses, supporting women and rural households.' },
  { name: 'Thrive', title: 'Health and well-being', text: 'Bring care to the doorstep through maternity kits, health camps and dental camps for mothers, children, rural and marginalised families.' },
  { name: 'Uplift', title: 'Communities and defence families', text: 'Connect corporates, government and institutions with economically weaker sections, rural and marginalised communities, and defence families.' }
];

export const AboutUs: React.FC<AboutUsProps> = ({ onOpenCsrModal }) => (
  <div className="official-profile">
    <PageHero
      eyebrow="Women-led · Established 2026 · Hyderabad"
      title="Helping Hands. Empowered Youth."
      highlightWord="Sustainable Futures."
      subtitle="ProGrow Foundation is a women-led, not-for-profit trust connecting corporates, government and institutions with the communities that need them most."
      breadcrumb={[{ label: 'Our story' }]}
      primaryCta={{ label: 'Partner with us', onClick: onOpenCsrModal }}
      secondaryCta={{ label: 'Meet our trustees', to: '/about#leadership' }}
    />

    <section className="profile-section profile-introduction">
      <div className="profile-container profile-split">
        <div><p className="profile-eyebrow">Our beginnings</p><h2>Experience behind us.<br /><em>Opportunity ahead.</em></h2></div>
        <div className="profile-prose"><p>We focus on four things that change a family’s future: education, skills, livelihoods and health.</p><p>Established in 2026 in Hyderabad, Telangana, ProGrow Foundation builds on the on-ground experience of ProGrow, the venture founded by Sailaja Yellapu in 2018 to bridge the gap between classrooms and careers.</p><p>Our trustees bring experience in state skilling programmes, placement operations and women’s entrepreneurship projects. The Foundation carries that experience into partnerships for students, youth, women, defence families, farmers and communities seeking a first step forward.</p><Link to="/impact-stories" className="profile-text-link">Explore our cattle-feed project with Neuland Pharma</Link></div>
      </div>
      <div className="profile-container profile-timeline"><div><strong>2018</strong><p>Sailaja Yellapu founded <b>ProGrow</b> to bridge academic learning and industry needs.</p></div><div><strong>2026</strong><p><b>ProGrow Foundation</b> was established as a women-led, not-for-profit trust in Hyderabad.</p></div></div>
    </section>

    <section id="mission" className="profile-section profile-purpose">
      <div className="profile-container"><div className="profile-split"><div><p className="profile-eyebrow">Our vision</p><h2>Learn, earn and grow<br /><em>with dignity.</em></h2></div><div className="profile-prose"><p>A society where every person, whatever their starting point, can learn, earn and grow with dignity.</p><p>We see a future where quality education, practical skills and sustainable livelihoods are a right, not a privilege, and where every individual has the opportunity to stand on their own feet.</p></div></div><h3 className="profile-pillar-heading">Our mission: four pillars of impact</h3><div className="profile-pillars">{pillars.map(pillar => <article key={pillar.name}><span>{pillar.name}</span><h4>{pillar.title}</h4><p>{pillar.text}</p></article>)}</div><Link to="/focus-areas" className="profile-text-link">Explore our focus areas</Link></div>
    </section>

    <section id="leadership" className="profile-section">
      <div className="profile-container"><div className="profile-section-heading"><div><p className="profile-eyebrow">Leadership and trustees</p><h2>Led by women.<br /><em>Grounded in experience.</em></h2></div><p>Two trustees bring over 30 years of combined experience in education, skilling and placements.</p></div><div className="profile-trustees">{teamMembers.map(member => <article key={member.name} className="profile-trustee"><figure className="profile-trustee-photo"><img src={member.image} alt={member.imageAlt} width={member.imageWidth} height={member.imageHeight} style={{ objectPosition: member.imagePosition }} loading="lazy" /></figure><div className="profile-trustee-content"><div className="profile-trustee-heading"><div><span>{member.role}</span><h3>{member.name}</h3></div></div><p className="profile-trustee-specialism">{member.background}</p><p>{member.bio}</p><div className="profile-trustee-detail"><h4>Education</h4><p>{member.qualifications}</p></div><div className="profile-trustee-detail"><h4>Professional experience</h4><ul>{member.experience.map(item => <li key={item}>{item}</li>)}</ul></div>{member.recognition && <div className="profile-trustee-detail"><h4>Recognition</h4><ul>{member.recognition.map(item => <li key={item}>{item}</li>)}</ul></div>}</div></article>)}</div><blockquote className="profile-founder-quote"><p>“We started ProGrow Foundation because we have seen how education and the right opportunity can change a family’s future. We want that chance to reach those who need it most.”</p><cite>Sailaja Yellapu and Pranavi Kantamneni, Trustees</cite></blockquote></div>
    </section>

    <section id="governance" className="profile-section profile-governance"><div className="profile-container profile-split"><div><p className="profile-eyebrow">Working together</p><h2>Clear commitments.<br /><em>Accountable partnerships.</em></h2><p className="profile-governance-intro">Our approach starts with clear budgets, regular progress updates and impact reports shaped around each programme.</p></div><div className="profile-prose"><h3>Outcomes that matter</h3><p>Each programme is built around a result partners can report, such as learners placed, women earning or families reached.</p><h3>Sustainable by design</h3><p>We focus on skills and livelihoods that can continue creating value after a project ends.</p><h3>Start a partnership conversation</h3><p>Discuss programme goals, reporting expectations and organisational documentation directly with our team.</p><a className="profile-text-link" href="mailto:connect@progrowfoundation.com">connect@progrowfoundation.com</a></div></div></section>
  </div>
);
