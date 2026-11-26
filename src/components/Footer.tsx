import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => (
  <footer className="pg-footer">
    <div className="pg-footer-inner">
      <div className="pg-footer-top">
        <div><h2>Let’s build impact<br /><em>together.</em></h2></div>
        <div className="pg-footer-invitation"><p>Talk to us about a CSR programme<br />shaped around your goals.</p><Link to="/get-involved">Explore ways to partner</Link></div>
      </div>
      <div className="pg-footer-links">
        <div className="pg-footer-mission"><Link to="/" className="pg-footer-logo-panel" aria-label="ProGrow Foundation home"><img src="/assets/progrow-logo.webp" alt="ProGrow Foundation — Inspired Family · Igniting Minds" width="874" height="368" loading="lazy" /></Link><p>Helping Hands.<br />Empowered Youth.<br />Sustainable Futures.</p><Link to="/contact" className="pg-footer-contact">Let’s start a conversation </Link></div>
        <div><h3>Get to know us</h3><Link to="/about">Our story</Link><Link to="/about#mission">Our purpose</Link><Link to="/about#leadership">Our trustees</Link><Link to="/about#governance">Our governance</Link></div>
        <div><h3>Explore our world</h3><Link to="/focus-areas">Focus areas</Link><Link to="/initiatives">Our initiatives</Link><Link to="/youth-empowerment">Youth empowerment</Link><Link to="/impact-stories">Programme experience</Link></div>
        <div><h3>Be part of it</h3><Link to="/get-involved">Get involved</Link><Link to="/csr-partnerships">Partner with us</Link><Link to="/media-resources">Resources & insights</Link><Link to="/contact">Say hello </Link></div>
      </div>
      <div className="pg-footer-contacts"><p>Hyderabad, Telangana<br /><span>Women-led trust · Established 2026</span></p><div><span>Partnerships and general enquiries</span><a href="mailto:connect@progrowfoundation.com">connect@progrowfoundation.com</a></div><div><span>Trustees</span><a href="mailto:trustee@progrowfoundation.com">trustee@progrowfoundation.com</a></div><div><span>Office of the CEO</span><a href="mailto:ceo@progrowfoundation.com">ceo@progrowfoundation.com</a></div></div>
      <div className="pg-footer-bottom"><p>© {new Date().getFullYear()} ProGrow Foundation</p><a href="#root">Back to the top </a></div>
    </div>
  </footer>
);
