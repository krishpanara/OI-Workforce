'use client';
import { useState, useRef, useEffect, type CSSProperties } from 'react';
import type { OrgResult } from '@/lib/orgSearch';
import { findOrgs, lookupOrgProfile, type OrgProfile } from '@/lib/orgLookup';
import { registerAccount, type RegisterPayload, type RegisterResult } from '@/lib/hyphenRegister';
import { fetchIndustryTypes, fetchRoleCatalog, type IndustryType } from '@/lib/hyphenCatalog';
import { IMAGES } from '@/lib/images';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { ShellPage } from './ShellPages';
import { buildShellData } from './shellData';
import { answerFromData, suggestFromData } from './davidAnswers';

type ChatMsg = { id: number; from: 'david' | 'user'; text: string } | { id: number; from: 'thinking' };

const MOCK_BUSINESSES: Record<string, { name: string; desc: string; employees: string; location: string; tagline: string; stats: [string, string][] }> = {
  Banking: { name: 'Meridian Trust Bank', desc: 'We provide retail and commercial banking services across three branches.', employees: '40 Management, 180 Staff', location: 'London, UK', tagline: 'A fictional bank for us to play with.', stats: [['3','Branches'],['220','Employees'],['Retail &','Commercial'],['Fully','Regulated']] },
  FMCG: { name: 'Sunburst Consumer Goods', desc: 'We manufacture and distribute fast-moving consumer goods to retail partners nationwide.', employees: '25 Management, 210 Staff', location: 'Accra, Ghana', tagline: 'A fictional consumer goods company for us to play with.', stats: [['4','Product lines'],['235','Employees'],['Nationwide','Distribution'],['Retail','Partners']] },
  Restaurants: { name: 'Copperleaf Kitchens Group', desc: 'We operate a group of casual dining restaurants across the region.', employees: '12 Management, 140 Staff', location: 'Mumbai, India', tagline: 'A fictional restaurant group for us to play with.', stats: [['12','Restaurants'],['140','Employees'],['Multiple','Locations'],['Events &','Catering']] },
  Insurance: { name: 'Ashcombe Mutual Insurance', desc: 'We provide commercial and personal lines insurance and claims handling.', employees: '18 Management, 90 Staff', location: 'London, UK', tagline: 'A fictional insurer for us to play with.', stats: [['2','Offices'],['108','Employees'],['Commercial','& Personal'],['Claims','Handling']] },
  Construction: { name: 'Kaine & Holt Construction Group', desc: 'We deliver commercial and infrastructure construction projects across the region.', employees: '22 Management, 140 Site Workers', location: 'Manchester, UK', tagline: 'A fictional construction group for us to play with.', stats: [['8','Live projects'],['162','Employees'],['Multiple','Sites'],['Commercial &','Infrastructure']] },
  Manufacturing: { name: 'Demo Manufacturing Limited', desc: 'We manufacture plastic bottles and containers for other industries.', employees: '14 Management, 87 Workers', location: 'Accra, Ghana', tagline: 'A fictional manufacturer for us to play with.', stats: [['2','Production lines'],['101','Employees'],['1','Factory'],['B2B','Supply']] },
  Healthcare: { name: 'Riverside Health Partners', desc: 'We provide outpatient and diagnostic healthcare services across three clinics.', employees: '18 Management, 210 Clinical & Support Staff', location: 'Mumbai, India', tagline: 'A fictional healthcare group for us to play with.', stats: [['3','Clinics'],['228','Employees'],['Outpatient','Care'],['Diagnostic','Services']] },
  Legal: { name: 'Hartley Dunmore Solicitors', desc: 'We provide commercial and corporate legal advisory services.', employees: '12 Partners & Management, 58 Staff', location: 'London, UK', tagline: 'A fictional law firm for us to play with.', stats: [['12','Partners'],['70','Employees'],['Corporate','Practice'],['Client','Advisory']] },
  Retail: { name: 'Kofi & Sons Retail Group', desc: 'We operate a regional chain of consumer goods retail stores.', employees: '16 Management, 95 Store Staff', location: 'Accra, Ghana', tagline: 'A fictional retail group for us to play with.', stats: [['14','Stores'],['111','Employees'],['Regional','Chain'],['1','Warehouse']] },
  Hospitality: { name: 'Bluewater Hotels Group', desc: 'We operate a group of boutique hotels and guest services.', employees: '20 Management, 160 Staff', location: 'Mumbai, India', tagline: 'A fictional hotel group for us to play with.', stats: [['6','Hotels'],['180','Employees'],['Boutique','Stays'],['Guest','Services']] },
  'Professional Services': { name: 'Meridian Advisory Partners', desc: 'We provide strategic and financial advisory services to mid-market clients.', employees: '15 Partners & Management, 70 Staff', location: 'London, UK', tagline: 'A fictional advisory firm for us to play with.', stats: [['15','Partners'],['85','Employees'],['Mid-market','Clients'],['Strategy &','Finance']] },
  Education: { name: 'Crestview Academy Trust', desc: 'We run primary and secondary education across two campuses.', employees: '25 Management & Faculty, 180 Staff', location: 'Accra, Ghana', tagline: 'A fictional school trust for us to play with.', stats: [['2','Campuses'],['205','Employees'],['Primary','Education'],['Secondary','Education']] },
  Mining: { name: 'Northstar Minerals Limited', desc: 'We operate mineral extraction and processing sites across two regions.', employees: '30 Management, 420 Site Workers', location: 'Kumasi, Ghana', tagline: 'A fictional mining company for us to play with.', stats: [['2','Regions'],['450','Employees'],['Mineral','Extraction'],['On-site','Processing']] },
};
const POSITION_OPTIONS = ['CEO','Finance Manager','Operations Manager','HR Manager','Sales Manager','Marketing Manager','Procurement Manager'];
const POSITION_LABELS: Record<string, Record<string, string>> = {
  Banking: { 'Operations Manager': 'Branch Operations Manager', 'Sales Manager': 'Relationship Manager' },
  FMCG: { 'Marketing Manager': 'Brand Manager' },
  Restaurants: { CEO: 'Owner / CEO', 'Operations Manager': 'General Manager', 'Sales Manager': 'Front of House Manager' },
  Healthcare: { 'Operations Manager': 'Clinical Operations Manager', 'Sales Manager': 'Patient Services Manager' },
  Legal: { CEO: 'Managing Partner', 'Operations Manager': 'Practice Operations Manager', 'Sales Manager': 'Business Development Manager' },
  Insurance: { 'Sales Manager': 'Underwriting Manager' },
};
// "Employee" shows as a real job title for the chosen industry.
const EMPLOYEE_TITLES: Record<string, string> = {
  Restaurants: 'Head Chef', Banking: 'Customer Service Officer', Legal: 'Associate Solicitor', Healthcare: 'Staff Nurse',
  Manufacturing: 'Production Technician', Construction: 'Site Engineer', FMCG: 'Sales Representative', Insurance: 'Claims Handler',
  Retail: 'Store Associate', Hospitality: 'Guest Relations Executive', 'Professional Services': 'Consultant', Education: 'Teacher', Mining: 'Mine Engineer',
};
// Roles from the API that aren't offered, and extra ones always offered alongside the API's list.
const HIDDEN_ROLES = new Set(['Viewer']);
const EXTRA_ROLES = ['CEO', 'Operations Manager', 'Sales Manager'];
function posLabel(industry: string, pos: string) {
  if (pos === 'Employee' && EMPLOYEE_TITLES[industry]) return EMPLOYEE_TITLES[industry];
  return (POSITION_LABELS[industry] || {})[pos] || pos;
}

const CONSULTANT_PHOTOS: Record<string, string> = {
  'Adwoa Mensah': IMAGES.avatarConsult1, 'James Whitfield': IMAGES.avatarConsult2, 'Kwame Asante': IMAGES.avatarConsult3,
  'Priya Sharma': IMAGES.avatarConsult4, 'Kofi Boateng': IMAGES.avatarConsult5, 'Funmilayo Adeyemi': IMAGES.avatarConsult6,
  'Sarah Mitchell': IMAGES.avatarConsult7, 'Ravi Kumar': IMAGES.avatarConsult8, 'Chidinma Okafor': IMAGES.avatarConsult9,
  'Michael Osei': IMAGES.avatarConsult10, 'Abena Owusu': IMAGES.avatarConsult11,
  'Amara Diallo': IMAGES.avatarConsult12, 'Yaw Darko': IMAGES.avatarConsult13, 'Nneka Obi': IMAGES.avatarConsult14,
};
const AVATAR_NAMES = ['James Whitfield','Priya Sharma','Kwame Asante','Sarah Mitchell','Kofi Boateng','Chidinma Okafor'];
const PERSONAL_OI_PHOTO = IMAGES.avatarConsult1;
const DAVID_PHOTO = IMAGES.avatarConsult2;

const INDUSTRY_PROFILES: Record<string, { depts: string[] }> = {
  Banking: { depts: ['Operations','Risk & Compliance','Finance','Customer Service','Credit'] },
  FMCG: { depts: ['Operations','Sales','Marketing','Warehouse','Finance'] },
  Restaurants: { depts: ['Operations','Kitchen','Finance','HR','Front of House'] },
  Insurance: { depts: ['Underwriting','Claims','Risk & Compliance','Finance','Customer Service'] },
  Construction: { depts: ['Operations','Projects','Finance','Procurement','Health & Safety'] },
  Manufacturing: { depts: ['Operations','Production','Finance','Sales','Procurement','Warehouse','Quality'] },
  Healthcare: { depts: ['Clinical Operations','Finance','HR','Administration','Compliance'] },
  Legal: { depts: ['Legal','Finance','Client Services','Compliance'] },
  Retail: { depts: ['Operations','Sales','Finance','Warehouse','Marketing'] },
  Hospitality: { depts: ['Operations','Finance','HR','Guest Services'] },
  'Professional Services': { depts: ['Client Services','Finance','Operations','Business Development'] },
  Education: { depts: ['Academic Operations','Finance','Admissions','HR'] },
  Mining: { depts: ['Operations','Safety','Finance','Procurement','Logistics'] },
};

const OTHER_OPTION = 'Other (please specify)';
type DiscoveryQuestion = { key: string; multi: boolean; text: string; options: string[]; freeText?: false } | { key: string; freeText: true; text: string; placeholder: string };
const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  { key: 'goals', multi: true, text: 'What are your main goals right now?', options: ['Grow revenue','Improve operational efficiency','Improve customer service','Reduce costs','Improve compliance and risk management',OTHER_OPTION] },
  { key: 'challenges', multi: true, text: 'What are your biggest challenges?', options: ['Finding information','Too many tools and systems','Manual and repetitive work','Slow decision-making','Team capacity and workload','Keeping knowledge when people leave',OTHER_OPTION] },
  { key: 'whoUses', multi: false, text: 'Who will be using OI?', options: ['Just me','A small team (1–10 people)','Multiple teams (11–50 people)','Most of the organisation (51–250 people)','Entire organisation (250+ people)','Not sure yet'] },
  { key: 'infoManagement', multi: true, text: 'How do you currently manage information?', options: ['Emails','Shared drives (e.g. OneDrive, Google Drive)','Documents and folders','CRM or business systems','Team chat (e.g. Teams, Slack, WhatsApp)','Individual files and spreadsheets',"Not sure / it's spread across multiple places"] },
  { key: 'tools', multi: true, text: 'What systems and tools do you currently use?', options: ['Microsoft 365','Google Workspace','Slack','Teams','Salesforce','HubSpot','Xero','SAP','Notion','Jira','Outlook','Microsoft Calendar','Teams Meetings','SharePoint','Gmail','Google Meet','Zoom','Dropbox','Workday','Odoo ERP','ERPNext','hyphenOne','OI Pro','IMAP / Custom',OTHER_OPTION,"We don't use many tools yet"] },
  { key: 'workTypes', multi: true, text: 'What type of work would you like OI to help with?', options: ['Research and analysis','Meetings and follow-up','Document creation and management','Project and task management','Customer and stakeholder support','Data and reporting','Process improvement and automation','Compliance and risk',OTHER_OPTION] },
  { key: 'successLooks', multi: true, text: 'What does success look like for you?', options: ['Save time and reduce manual work','Improve decision-making','Increase productivity and capacity','Better customer experience','Reduce costs','Stronger compliance and governance',OTHER_OPTION] },
  { key: 'notes', freeText: true, text: 'Anything else I should know?', placeholder: "Is there anything you'd like to share about your organisation, plans or the challenges you're facing?" },
];
// Step 9: why David asks each question (shown under it).
const DISCOVERY_WHY: Record<string, string> = {
  goals: 'Your goals tell me where to focus first, so my research and recommendations work towards what matters most to you.',
  challenges: 'Knowing what slows you down helps me spot where OI can take work off your team’s plate straight away.',
  whoUses: 'This helps me size your OI Workforce and plan how I’ll support each person and team.',
  infoManagement: 'Where your information lives shapes how I’ll connect to it and keep everyone working from the same facts.',
  tools: 'I work inside the tools you already use, so there’s nothing new for your team to learn.',
  workTypes: 'This tells me which OI Consultants to recommend and the first pieces of work we can take on together.',
  successLooks: 'I’ll measure my work against this, so you can see the value I bring in your first 7 days.',
  notes: 'Plans, deadlines, worries — anything you share helps me tailor your Operational Intelligence Brief.',
};
const DEFAULT_HOOK = { driverName: 'Knowledge Capture', question: "How much of your team's best thinking is captured somewhere reusable?", options: [{ text: 'Well captured and reusable', level: 2, why: 'Strong knowledge capture is a real asset.' },{ text: 'Some of it, not consistently', level: 1, why: 'Partial capture is common at this stage.' },{ text: 'Mostly known only by individuals', level: 0, why: 'Knowledge concentrated in individuals is the most common risk at this size.' },{ text: 'Not sure', level: 0, why: 'Worth mapping directly.' }] };
const INDUSTRY_HOOKS: Record<string, typeof DEFAULT_HOOK> = {
  Banking: { driverName: 'Audit Trail Readiness', question: 'If a regulator asked for the full history behind a recent decision — who approved it, when, and why — how quickly could you produce it?', options: [{ text: 'Within minutes, it\'s all logged', level: 2, why: 'A fast, complete audit trail is a strong foundation.' },{ text: 'We\'d need to pull it together manually', level: 1, why: 'Manual reconstruction is a real regulatory exposure.' },{ text: 'We\'re not sure we could reconstruct it', level: 0, why: 'An unreconstructable decision trail is a compliance finding waiting to happen.' },{ text: 'Not applicable to us', level: 1, why: 'Worth revisiting as obligations evolve.' }] },
  Healthcare: { driverName: 'Care Continuity', question: 'When a shift changes, does the next person start with full context, or from a blank page?', options: [{ text: 'Full context every time', level: 2, why: 'Consistent handoff quality is a genuine safety strength.' },{ text: 'Depends who\'s on shift', level: 1, why: 'Handoff quality depending on who\'s working is a well-documented risk.' },{ text: 'Mostly starts from scratch', level: 0, why: 'Context loss at handoff is a consistently cited root cause in care-quality incidents.' },{ text: 'Not sure', level: 0, why: 'Worth mapping directly.' }] },
  Legal: { driverName: 'Knowledge Reuse', question: 'How much of your associates\' time goes into re-researching something the firm has already solved before?', options: [{ text: 'Very little — we reuse prior work well', level: 2, why: 'Strong knowledge reuse is a real competitive edge.' },{ text: 'A noticeable amount', level: 1, why: 'Re-researched work is time paid for twice.' },{ text: 'A significant amount — we repeat ourselves often', level: 0, why: 'Repeated research at scale is one of the largest hidden costs.' },{ text: 'Not sure', level: 0, why: 'Worth measuring directly.' }] },
  Insurance: { driverName: 'Decision Consistency', question: 'If two different underwriters reviewed the same case, would they reach the same decision?', options: [{ text: 'Yes, very consistently', level: 2, why: 'Strong decision consistency is a regulatory strength.' },{ text: 'Mostly, with some variation', level: 1, why: 'Some variation is common, but it\'s an exposure worth tightening.' },{ text: 'Not reliably — it depends who handles it', level: 0, why: 'Inconsistent decisions is a direct fairness and cost exposure.' },{ text: 'Not sure', level: 0, why: 'Worth testing directly.' }] },
  Manufacturing: { driverName: 'Production Capacity Alignment', question: 'Are you able to fulfil every order you receive, or is production capacity holding you back?', options: [{ text: 'We fulfil everything, no issue', level: 2, why: 'Full order fulfilment is a strong position.' },{ text: 'We\'re leaving some revenue on the table', level: 1, why: 'This is a supply-side bottleneck — usually the more fixable of the two.' },{ text: 'This is a significant, ongoing constraint', level: 0, why: 'An unmet-demand business is leaving revenue on the table today.' },{ text: 'Not sure', level: 0, why: 'Worth quantifying directly.' }] },
};

const RESPONSES = [
  { prompt: "Prepare tomorrow's board pack", trigger: ['board pack','board meeting'], roles: ['CEO','Finance Manager'], reply: "On it — I've pulled Q3 numbers, project status and this week's risk flags. Want the board pack as a Word doc, a slide deck, or both?" },
  { prompt: "Show me this month's biggest operational risks", trigger: ['operational risk','biggest risk','risks'], roles: ['Operations Manager','CEO'], reply: "Three stand out: a supplier renewal 9 days overdue, warehouse capacity at 94%, and a repeated shipping delay. Want me to draft next steps?" },
  { prompt: "Summarise last week's leadership meeting", trigger: ['summarise','summarize','leadership meeting','last week'], roles: ['CEO'], reply: "Q2 budget approved, new supplier selected and the Kumasi hiring freeze lifted. Two actions are still open with Michael and Sarah — both due Friday." },
  { prompt: "Which customers are at risk?", trigger: ['customers at risk','at-risk customer','churn'], roles: ['Sales Manager','CEO'], reply: "Two accounts are ordering less and have an unanswered support ticket. Want a save-plan brief for both, or shall I route them to their owners?" },
  { prompt: "Review our cashflow", trigger: ['cashflow','cash flow'], roles: ['Finance Manager'], reply: "Cashflow is healthy for six weeks, but week eight is tight if the Fortwell invoice slips again. Want me to send them a reminder?" },
  { prompt: "Show outstanding actions", trigger: ['outstanding action','overdue','outstanding task'], roles: ['Operations Manager','HR Manager'], reply: "Six open actions, two overdue: a vendor contract review with Sarah Johnson and a policy update with Marcus Webb. The rest are on track." },
  { prompt: "Who approved this project?", trigger: ['who approved','approval','approved this'], roles: ['CEO','Operations Manager'], reply: "Cliff Williams approved it on the 14th, after Sarah Johnson's risk review came back green. The full trail is in the organisation ledger." },
  { prompt: "How's our supplier performance this quarter?", trigger: ['supplier performance','supplier review','vendor performance'], roles: ['Procurement Manager'], reply: "Two suppliers are behind on deliveries, and one contract renews in three weeks. Want me to draft a renegotiation brief before then?" },
];
const FOLLOWUPS = [
  { trigger: ['both'], reply: "Perfect. I'll prepare both. You'll find the Word doc and the slide deck in your Outputs panel shortly, ready to share." },
  { trigger: ['yes please','sure','please do'], reply: "On it. I'll get that ready for you now." },
  { trigger: ['word doc','word document'], reply: "Done. The Word version will be in your Outputs panel in a moment." },
  { trigger: ['slide deck','presentation'], reply: "Done. The slide deck will be in your Outputs panel in a moment." },
  { trigger: ['thank you','thanks'], reply: "Anytime. Let me know if there's anything else you'd like me to pull together." },
];
const MOMENT_LINES: { t: string; cls: string }[] = [
  { t: 'In the last few minutes, we’ve looked at performance, prepared for a meeting and joined information across several parts of Copperleaf.', cls: '' },
  { t: 'Now imagine if everything we’d just worked with belonged to your organisation.', cls: '' },
  { t: 'That’s what OI can do for you.', cls: 'accent' },
];
const MOMENT_FEATURES: { icon: string; title: string; text: string }[] = [
  { icon: 'book', title: 'All your knowledge', text: 'Connected and available in seconds' },
  { icon: 'bolt', title: 'Your team prepared', text: 'With the right information at the right time' },
  { icon: 'briefcase', title: 'Real work completed', text: 'Not just answers, but outcomes' },
];
const HOW_IT_WORKS: { icon: string; title: string; text: string }[] = [
  { icon: 'search', title: 'I learn about your organisation', text: 'You give me a few basic details, I research what I can and ask you a few quick questions.' },
  { icon: 'file', title: 'I show you what I understand', text: 'You’ll get a personalised Operational Intelligence Brief based on my research and your answers.' },
  { icon: 'calendar', title: 'You decide whether we work together', text: 'If you like what you see, you can invite me to work with you for the next 7 days — FREE.' },
  { icon: 'shield', title: 'No obligation', text: 'You’re in control. You can stop at any time.' },
];
const BRIEF_CARDS: { icon: string; title: string; text: string }[] = [
  { icon: 'store', title: 'Your Organisation', text: 'What you do, your market, and recent developments.' },
  { icon: 'mic', title: 'What You Told Me', text: 'Your priorities, challenges and goals.' },
  { icon: 'search', title: 'What I Found', text: 'Public information from your website, news and online sources.' },
  { icon: 'people', title: 'How You Appear to Work', text: 'Team structure, systems and ways of working.' },
  { icon: 'lightbulb', title: 'What I Notice', text: 'Key observations and opportunities.' },
  { icon: 'pin', title: 'Potential Opportunities', text: 'Areas where OI could help.' },
  { icon: 'gear', title: 'Your Current Technology', text: 'Systems and tools identified.' },
  { icon: 'bolt', title: 'Where OI Could Work With You', text: 'Initial use cases and ideas.' },
];
// Step 10: the benefits OI brings (no money figures).
const OI_BENEFITS: { icon: string; title: string; text: string; points: string[] }[] = [
  { icon: 'briefcase', title: 'Work taken off your plate', text: 'Routine work handled by OI, so your people focus on what matters.', points: ['Meeting notes and follow-ups', 'Reports and updates drafted', 'Requests answered in seconds'] },
  { icon: 'bolt', title: 'New capability', text: 'Things your team never had time for, now done every day.', points: ['Research and analysis on demand', 'Insights across all departments', 'Knowledge kept when people leave'] },
  { icon: 'chart', title: 'More done, faster', text: 'Quicker decisions and less time lost searching for information.', points: ['Answers from all your information', 'Everyone prepared for every meeting', 'Clear priorities and next steps'] },
];
const BRIEF_COLORS = ['#1D5FD4', '#D6558C', '#7C5CFC', '#2C8C8A', '#7C5CFC', '#27AE60', '#F2994A', '#1D5FD4'];
const EXPERIENCE_STATS: { icon: string; value: number; label: string; text: string }[] = [
  { icon: 'check', value: 28, label: 'Tasks completed', text: 'From meetings, emails and internal requests' },
  { icon: 'file', value: 42, label: 'Documents analysed', text: 'Reports, policies, emails and project files' },
  { icon: 'question', value: 67, label: 'Questions answered', text: 'From you and your team' },
  { icon: 'calendar', value: 6, label: 'Meetings supported', text: 'Summaries, actions and follow-ups' },
  { icon: 'lightbulb', value: 12, label: 'Insights identified', text: 'Opportunities and recommendations' },
  { icon: 'gear', value: 4, label: 'Workflows improved', text: 'Automations and better processes' },
];
const WELCOME_CHECKLIST = ['Confirm your package','Set up your OI Consultants','Connect your tools and integrations','Align your workforce to your goals'];
const WELCOME_TIMELINE = [
  { when: 'Today', text: 'Confirm your order and complete onboarding' },
  { when: 'Within 24 hours', text: 'Set up your OI Consultants and integrations' },
  { when: 'Ongoing', text: 'Review progress and add more OI Consultants' },
];
const LOADING_LINES = ["I'm creating your organisation…","I'm preparing your departments…","I'm setting up your Organisation Memory…","I'm preparing your Executive Office…","I'm creating your first OI Consultants…","I'm setting you up on secure cloud…","I'm getting everything ready…"];
const WORKFORCE_LIBRARY: Record<string, { title: string; color: string; benchmark: number; reason: string }> = {
  'Adwoa Mensah': { title: 'CEO Assistant', color: '#1D5FD4', benchmark: 48000, reason: 'Board packs, minutes and decision registers, ready before the meeting starts.' },
  'James Whitfield': { title: 'OI CFO Analyst', color: '#2C8C8A', benchmark: 52000, reason: 'Cashflow forecasts and board-ready financial summaries, always current.' },
  'Kwame Asante': { title: 'Risk Intelligence Officer', color: '#2A7DE1', benchmark: 50000, reason: 'Monitors operational risk continuously and flags what needs a human call.' },
  'Priya Sharma': { title: 'People Intelligence Lead', color: '#267A76', benchmark: 48000, reason: 'Tracks workforce health and prepares people decisions with full context.' },
  'Kofi Boateng': { title: 'OI Finance', color: '#1D5FD4', benchmark: 42000, reason: 'Tracks spend against budget in real time and flags variances before month-end close.' },
  'Funmilayo Adeyemi': { title: 'OI Risk Analyst', color: '#2A7DE1', benchmark: 40000, reason: 'Flags contract and compliance risk the moment it appears.' },
  'Sarah Mitchell': { title: 'OI HR Manager', color: '#267A76', benchmark: 45000, reason: 'Tracks workforce sentiment and retention risk across every team.' },
  'Ravi Kumar': { title: 'OI Operations Manager', color: '#2C8C8A', benchmark: 48000, reason: 'Keeps daily operations on schedule and flags bottlenecks before they cost you a day.' },
  'Chidinma Okafor': { title: 'OI Sales Manager', color: '#1D5FD4', benchmark: 50000, reason: 'Tracks pipeline health and flags deals losing momentum before they\'re lost.' },
  'Abena Owusu': { title: 'OI Warehouse Manager', color: '#2A7DE1', benchmark: 36000, reason: 'Tracks inventory levels and flags stock-outs before they hit the warehouse floor.' },
  'Emeka Nwosu': { title: 'OI Procurement Manager', color: '#267A76', benchmark: 44000, reason: 'Tracks supplier performance and flags contract renewals before they lapse.' },
  'Grace Appiah': { title: 'OI Medical Receptionist', color: '#1D5FD4', benchmark: 23000, reason: 'Manages appointment scheduling and flags gaps in patient follow-up.' },
  'Thomas Bennett': { title: 'OI Legal Assistant', color: '#001B5C', benchmark: 30000, reason: 'Tracks contract deadlines and flags clauses that need review before signature.' },
  'Elizabeth Turner': { title: 'Executive OI', color: '#1D5FD4', benchmark: 55000, reason: 'Board packs, minutes and decision registers, ready before the meeting starts.' },
  'Yaw Darko': { title: 'Quality OI', color: '#267A76', benchmark: 42000, reason: 'Tracks defect patterns across production lines and flags them before they reach a customer.' },
};
const INDUSTRY_WORKFORCE: Record<string, string[]> = {
  Banking: ['Elizabeth Turner','Kwame Asante','Funmilayo Adeyemi','Kofi Boateng'],
  FMCG: ['Elizabeth Turner','Chidinma Okafor','Abena Owusu','Kofi Boateng'],
  Restaurants: ['Elizabeth Turner','Sarah Mitchell','Ravi Kumar','Kofi Boateng'],
  Insurance: ['Elizabeth Turner','Funmilayo Adeyemi','Kwame Asante','Kofi Boateng'],
  Construction: ['Elizabeth Turner','Ravi Kumar','Kofi Boateng','Emeka Nwosu'],
  Manufacturing: ['Elizabeth Turner','Ravi Kumar','Abena Owusu','Yaw Darko'],
  Healthcare: ['Elizabeth Turner','Grace Appiah','Kofi Boateng','Priya Sharma'],
  Legal: ['Elizabeth Turner','Thomas Bennett','Kofi Boateng','Funmilayo Adeyemi'],
  Retail: ['Elizabeth Turner','Chidinma Okafor','Abena Owusu','Kofi Boateng'],
  Hospitality: ['Elizabeth Turner','Sarah Mitchell','Chidinma Okafor','Kofi Boateng'],
  'Professional Services': ['Adwoa Mensah','James Whitfield','Chidinma Okafor','Sarah Mitchell'],
  Education: ['Elizabeth Turner','Sarah Mitchell','Kofi Boateng','Priya Sharma'],
  Mining: ['Elizabeth Turner','Kwame Asante','Abena Owusu','Emeka Nwosu'],
};
function staffingPhrase(a: Record<string, string | string[]>): string {
  if (hasAnswer(a,'challenges','Team capacity and workload')) return 'stretched thin right now';
  if (hasAnswer(a,'challenges','Manual and repetitive work')) return 'about the right size, though a lot of the work still runs through manual systems';
  if (hasAnswer(a,'whoUses','Just me')) return 'a team of one, for now';
  return "sized appropriately, though that's not fully clear yet";
}
function growthPhrase(a: Record<string, string | string[]>): string {
  if (hasAnswer(a,'goals','Grow revenue')) return 'growing revenue';
  if (hasAnswer(a,'goals','Improve customer service')) return 'improving customer service';
  if (hasAnswer(a,'goals','Reduce costs')) return 'reducing costs';
  if (hasAnswer(a,'challenges','Team capacity and workload')) return 'building the operational capacity to meet demand';
  return "not yet clear — worth a quick check with whoever owns customer relationships";
}
const HIGH_STAKES = ['Legal','Healthcare','Mining','Construction'];
const SMALL_SIZES = ['1–10','11–50'];
const LARGE_SIZES = ['251–1,000','1,000+'];
const COUNTRY_OPTIONS = ['Ghana','Nigeria','Kenya','South Africa','United Kingdom','Ireland','United States','Canada','India','United Arab Emirates','Other'];

const INDUSTRY_ICONS: Record<string, string> = {
  Banking: '<path d="M3 21h18M4 21V10M20 21V10M3 10l9-6 9 6M7 10v11M12 10v11M17 10v11"/>',
  FMCG: '<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/>',
  Restaurants: '<path d="M7 2v7a2 2 0 002 2h0a2 2 0 002-2V2M9 11v11M17 2v20M17 2a3 3 0 013 3v4a3 3 0 01-3 3"/>',
  Healthcare: '<circle cx="12" cy="12" r="10"/><path d="M12 7v10M7 12h10"/>',
  Manufacturing: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  Legal: '<path d="M12 2v20M5 8l-3 6a3 3 0 006 0l-3-6zM19 8l-3 6a3 3 0 006 0l-3-6zM5 8h14M8 22h8"/>',
  Insurance: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/>',
  Construction: '<path d="M2 20h20M4 20v-4a8 8 0 0116 0v4M12 8V4M9 8V5M15 8V5"/>',
  Retail: '<path d="M6 2l1.5 5h9L18 2M4 7h16l-1.5 13a2 2 0 01-2 2H7.5a2 2 0 01-2-2L4 7zM9 11v4M15 11v4"/>',
  Hospitality: '<path d="M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6"/>',
  'Professional Services': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/>',
  Education: '<path d="M2 9l10-5 10 5-10 5-10-5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  Mining: '<path d="M17 2l4 4-9 9-4-4 9-9zM12.5 6.5L3 16v5h5l9.5-9.5"/>',
};
// Featured tiles on "Play with" (photo cards); the rest sit behind "More industries".
const FEATURED_INDUSTRIES: { key: string; label: string; photo: string }[] = [
  { key: 'Restaurants', label: 'Restaurants', photo: '/images/industries/restaurants.jpg' },
  { key: 'Banking', label: 'Banking & Financial Services', photo: '/images/industries/banking.jpg' },
  { key: 'Legal', label: 'Legal & Professional Services', photo: '/images/industries/legal.jpg' },
  { key: 'Healthcare', label: 'Healthcare', photo: '/images/industries/healthcare.jpg' },
  { key: 'Manufacturing', label: 'Manufacturing', photo: '/images/industries/manufacturing.jpg' },
  { key: 'Construction', label: 'Construction & Property', photo: '/images/industries/construction.jpg' },
];
const INDUSTRY_PHOTOS: Record<string, string> = Object.fromEntries(FEATURED_INDUSTRIES.map(i => [i.key, i.photo]));
// The other industries' photos: drop a file at this path and it shows in steps 3 and 5; until then the office photo shows.
const MORE_INDUSTRY_PHOTOS: Record<string, string> = {
  FMCG: '/images/industries/fmcg.jpg', Insurance: '/images/industries/insurance.jpg', Retail: '/images/industries/retail.jpg',
  Hospitality: '/images/industries/hospitality.jpg', 'Professional Services': '/images/industries/professional-services.jpg',
  Education: '/images/industries/education.jpg', Mining: '/images/industries/mining.jpg',
};
// Hyphen Labs industry slug → this file's industry key (demo company, departments, hooks…); an unknown slug uses its name and the Professional Services defaults.
const INDUSTRY_BY_SLUG: Record<string, string> = {
  restaurants: 'Restaurants', banking_financial: 'Banking', legal_professional: 'Legal', healthcare: 'Healthcare', manufacturing: 'Manufacturing',
  construction_property: 'Construction', fmcg: 'FMCG', insurance: 'Insurance', retail: 'Retail', hospitality: 'Hospitality',
  professional_services: 'Professional Services', education: 'Education', mining: 'Mining',
};
// Hyphen Labs catalog role → the demo position whose chat prompts it gets first.
const PROMPTS_FOR_ROLE: Record<string, string> = {
  'Org Admin': 'CEO', 'Finance Officer': 'Finance Manager', 'HR Officer': 'HR Manager', Manager: 'Operations Manager',
  'Department Head': 'Operations Manager', 'Team Lead': 'Operations Manager', 'Legal Officer': 'CEO', Employee: 'Operations Manager',
};
const OFFICE_PHOTO = '/images/industries/office.jpg';

const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  store: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0M16 4.5a3 3 0 010 6M21 20a5 5 0 00-4-4.9"/>',
  pin: '<path d="M12 22s7-6.3 7-12a7 7 0 10-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  myoi: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/>',
  file: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM20 17v4H6.5"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  bell: '<path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v5M8 22h8"/>',
  bolt: '<path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
  shield: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/>',
  lightbulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0012 2z"/>',
  question: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 115.8 1c0 2-3 2-3 4"/><path d="M12 17h.01"/>',
  infinity: '<path d="M7 9a3 3 0 100 6 5 5 0 004-2 5 5 0 004 2 3 3 0 100-6 5 5 0 00-4 2 5 5 0 00-4-2z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/>',
  directions: '<path d="M12 2l10 10-10 10L2 12z"/><path d="M9 13v-2h5M12 8.5l2.5 2.5L12 13.5"/>',
  link: '<path d="M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 11v7M17 7v11"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.5"/>',
};
const GOALS_ICONS: Record<string, string> = {
  'Grow revenue': ICONS.chart,
  'Improve operational efficiency': ICONS.bolt,
  'Improve customer service': '<circle cx="9" cy="7" r="3.5"/><path d="M2 21a7 7 0 0114 0M16 11l2 2 4-4"/>',
  'Reduce costs': '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  'Improve compliance and risk management': ICONS.shield,
  [OTHER_OPTION]: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
};
const ICON_LIST = '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>';
const ICON_CHAT = '<path d="M8 10h8M8 14h5"/><path d="M21 12c0 4.4-4 8-9 8-1.1 0-2.2-.2-3.2-.5L3 21l1.5-4.3C3.6 15.4 3 13.8 3 12c0-4.4 4-8 9-8s9 3.6 9 8z"/>';
const ICON_HEART_PEOPLE = '<circle cx="9" cy="7" r="3.5"/><path d="M2 21a7 7 0 0114 0M16 11l2 2 4-4"/>';
const ICON_COINS = '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>';
const ICON_OTHER = '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>';
const QUESTION_ICONS: Record<string, string> = {
  'Finding information': ICONS.search, 'Too many tools and systems': ICONS.grid, 'Manual and repetitive work': ICONS.gear,
  'Slow decision-making': ICONS.target, 'Team capacity and workload': ICONS.people, 'Keeping knowledge when people leave': ICONS.book,
  Emails: ICONS.mail, 'Shared drives (e.g. OneDrive, Google Drive)': ICONS.folder, 'Documents and folders': ICONS.file,
  'CRM or business systems': ICONS.briefcase, 'Team chat (e.g. Teams, Slack, WhatsApp)': ICON_CHAT, 'Individual files and spreadsheets': ICONS.grid,
  "Not sure / it's spread across multiple places": ICONS.question,
  'Research and analysis': ICONS.search, 'Meetings and follow-up': ICONS.calendar, 'Document creation and management': ICONS.file,
  'Project and task management': ICON_LIST, 'Customer and stakeholder support': ICONS.people, 'Data and reporting': ICONS.chart,
  'Process improvement and automation': ICONS.gear, 'Compliance and risk': ICONS.shield,
  'Save time and reduce manual work': ICONS.bolt, 'Improve decision-making': ICONS.lightbulb, 'Increase productivity and capacity': ICONS.chart,
  'Better customer experience': ICON_HEART_PEOPLE, 'Reduce costs': ICON_COINS, 'Stronger compliance and governance': ICONS.shield,
  [OTHER_OPTION]: ICON_OTHER,
};
// More people → more faces: 1 for "Just me", up to 4 for the larger groups.
const WHOUSES_PHOTOS: Record<string, string[]> = {
  'Just me': [IMAGES.avatarConsult2],
  'A small team (1–10 people)': [IMAGES.avatarConsult4, IMAGES.avatarConsult5],
  'Multiple teams (11–50 people)': [IMAGES.avatarConsult7, IMAGES.avatarConsult1, IMAGES.avatarConsult8],
  'Most of the organisation (51–250 people)': [IMAGES.avatarConsult9, IMAGES.avatarConsult3, IMAGES.avatarConsult10, IMAGES.avatarConsult6],
  'Entire organisation (250+ people)': [IMAGES.avatarConsult11, IMAGES.avatarConsult12, IMAGES.avatarConsult13, IMAGES.avatarConsult14],
};
// Real brand marks for the tools question (Simple Icons, CC0; Microsoft, Teams, Workday, calendar, hyphenOne, OI Pro and IMAP drawn by hand). [fill, path] pairs on a 24×24 grid.
const BRAND_PATHS: Record<string, [string, string][]> = {
  "Slack": [['#E01E5A', 'M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z'], ['#36C5F0', 'M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z'], ['#2EB67D', 'M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312z'], ['#ECB22E', 'M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z']],
  "Salesforce": [['#00A1E0', 'M10.006 5.415a4.195 4.195 0 013.045-1.306c1.56 0 2.954.9 3.69 2.205.63-.3 1.35-.45 2.1-.45 2.85 0 5.159 2.34 5.159 5.22s-2.31 5.22-5.176 5.22c-.345 0-.69-.044-1.02-.104a3.75 3.75 0 01-3.3 1.95c-.6 0-1.155-.15-1.65-.375A4.314 4.314 0 018.88 20.4a4.302 4.302 0 01-4.05-2.82c-.27.062-.54.076-.825.076-2.204 0-4.005-1.8-4.005-4.05 0-1.5.811-2.805 2.01-3.51-.255-.57-.39-1.2-.39-1.846 0-2.58 2.1-4.65 4.65-4.65 1.53 0 2.85.705 3.72 1.8']],
  "HubSpot": [['#FF7A59', 'M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z']],
  "Xero": [['#13B5EA', 'M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm6.585 14.655c-1.485 0-2.69-1.206-2.69-2.689 0-1.485 1.207-2.691 2.69-2.691 1.485 0 2.69 1.207 2.69 2.691s-1.207 2.689-2.69 2.689zM7.53 14.644c-.099 0-.192-.041-.267-.116l-2.043-2.04-2.052 2.047c-.069.068-.16.108-.258.108-.202 0-.368-.166-.368-.368 0-.099.04-.191.111-.263l2.04-2.05-2.038-2.047c-.075-.069-.113-.162-.113-.261 0-.203.166-.366.368-.366.098 0 .188.037.258.105l2.055 2.048 2.048-2.045c.069-.071.162-.108.26-.108.211 0 .375.165.375.366 0 .098-.029.188-.104.258l-2.056 2.055 2.055 2.051c.068.069.104.16.104.258 0 .202-.165.368-.365.368h-.01zm8.017-4.591c-.796.101-.882.476-.882 1.404v2.787c0 .202-.165.366-.366.366-.203 0-.367-.165-.368-.366v-4.53c0-.204.16-.366.362-.366.166 0 .316.125.346.289.27-.209.6-.317.93-.317h.105c.195 0 .359.165.359.368 0 .201-.164.352-.375.359 0 0-.09 0-.164.008l.053-.002zm-3.091 2.205H8.625c0 .019.003.037.006.057.02.105.045.211.083.31.194.531.765 1.275 1.829 1.29.33-.003.631-.086.9-.229.21-.12.391-.271.525-.428.045-.058.09-.112.12-.168.18-.229.405-.186.54-.083.164.135.18.391.045.57l-.016.016c-.21.27-.435.495-.689.66-.255.164-.525.284-.811.345-.33.09-.645.104-.975.06-1.095-.135-2.01-.93-2.28-2.01-.06-.21-.09-.42-.09-.645 0-.855.421-1.695 1.125-2.205.885-.615 2.085-.66 3-.075.63.405 1.035 1.021 1.185 1.771.075.419-.21.794-.734.81l.068-.046zm6.129-2.223c-1.064 0-1.931.865-1.931 1.931 0 1.064.866 1.931 1.931 1.931s1.931-.867 1.931-1.931c0-1.065-.866-1.933-1.931-1.933v.002zm0 2.595c-.367 0-.666-.297-.666-.666 0-.367.3-.665.666-.665.367 0 .667.299.667.665 0 .369-.3.667-.667.666zm-8.04-2.603c-.91 0-1.672.623-1.886 1.466v.03h3.776c-.203-.855-.973-1.494-1.891-1.494v-.002z']],
  "SAP": [['#0FAAFF', 'M0 6.064v11.872h12.13L24 6.064zm3.264 2.208h.005c.863.001 1.915.245 2.676.633l-.82 1.43c-.835-.404-1.255-.442-1.73-.467-.708-.038-1.064.215-1.069.488-.007.332.669.633 1.305.838.964.306 2.19.715 2.377 1.9L7.77 8.437h2.046l2.064 5.576-.007-5.575h2.37c2.257 0 3.318.764 3.318 2.519 0 1.575-1.09 2.514-2.936 2.514h-.763l-.01 2.094-3.588-.003-.25-.908c-.37.122-.787.189-1.23.189-.456 0-.885-.071-1.263-.2l-.358.919-2 .006.09-.462c-.029.025-.057.05-.087.074-.535.43-1.208.629-2.037.644l-.213.002a5.075 5.075 0 0 1-2.581-.675l.73-1.448c.79.467 1.286.572 1.956.558.347-.007.598-.07.761-.239a.557.557 0 0 0 .156-.369c.007-.376-.53-.553-1.185-.756-.531-.164-1.135-.389-1.606-.735-.559-.41-.825-.924-.812-1.65a1.99 1.99 0 0 1 .566-1.377c.519-.537 1.357-.863 2.363-.863zm10.597 1.67v1.904h.521c.694 0 1.247-.23 1.248-.964 0-.709-.554-.94-1.248-.94zm-5.087.767l-.748 2.362c.223.085.481.133.757.133.268 0 .52-.047.742-.126l-.736-2.37z']],
  "Notion": [['#000000', 'M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z']],
  "Jira": [['#0052CC', 'M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.005-1.005zm5.723-5.756H5.736a5.215 5.215 0 0 0 5.215 5.214h2.129v2.058a5.218 5.218 0 0 0 5.215 5.214V6.758a1.001 1.001 0 0 0-1.001-1.001zM23.013 0H11.455a5.215 5.215 0 0 0 5.215 5.215h2.129v2.057A5.215 5.215 0 0 0 24 12.483V1.005A1.001 1.001 0 0 0 23.013 0Z']],
  "Outlook": [['#0078D4', 'M7.88 12.04q0 .45-.11.87-.1.41-.33.74-.22.33-.58.52-.37.2-.87.2t-.85-.2q-.35-.21-.57-.55-.22-.33-.33-.75-.1-.42-.1-.86t.1-.87q.1-.43.34-.76.22-.34.59-.54.36-.2.87-.2t.86.2q.35.21.57.55.22.34.31.77.1.43.1.88zM24 12v9.38q0 .46-.33.8-.33.32-.8.32H7.13q-.46 0-.8-.33-.32-.33-.32-.8V18H1q-.41 0-.7-.3-.3-.29-.3-.7V7q0-.41.3-.7Q.58 6 1 6h6.5V2.55q0-.44.3-.75.3-.3.75-.3h12.9q.44 0 .75.3.3.3.3.75V10.85l1.24.72h.01q.1.07.18.18.07.12.07.25zm-6-8.25v3h3v-3zm0 4.5v3h3v-3zm0 4.5v1.83l3.05-1.83zm-5.25-9v3h3.75v-3zm0 4.5v3h3.75v-3zm0 4.5v2.03l2.41 1.5 1.34-.8v-2.73zM9 3.75V6h2l.13.01.12.04v-2.3zM5.98 15.98q.9 0 1.6-.3.7-.32 1.19-.86.48-.55.73-1.28.25-.74.25-1.61 0-.83-.25-1.55-.24-.71-.71-1.24t-1.15-.83q-.68-.3-1.55-.3-.92 0-1.64.3-.71.3-1.2.85-.5.54-.75 1.3-.25.74-.25 1.63 0 .85.26 1.56.26.72.74 1.23.48.52 1.17.81.69.3 1.56.3zM7.5 21h12.39L12 16.08V17q0 .41-.3.7-.29.3-.7.3H7.5zm15-.13v-7.24l-5.9 3.54Z']],
  "SharePoint": [['#0078D4', 'M24 13.5q0 1.242-.475 2.332-.474 1.09-1.289 1.904-.814.815-1.904 1.29-1.09.474-2.332.474-.762 0-1.523-.2-.106.997-.557 1.858-.451.862-1.154 1.494-.704.633-1.606.99-.902.358-1.91.358-1.09 0-2.045-.416-.955-.416-1.664-1.125-.709-.709-1.125-1.664Q6 19.84 6 18.75q0-.188.018-.375.017-.188.04-.375H.997q-.41 0-.703-.293T0 17.004V6.996q0-.41.293-.703T.996 6h3.54q.14-1.277.726-2.373.586-1.096 1.488-1.904Q7.652.914 8.807.457 9.96 0 11.25 0q1.395 0 2.625.533T16.02 1.98q.914.915 1.447 2.145T18 6.75q0 .188-.012.375-.011.188-.035.375 1.242 0 2.344.469 1.101.468 1.928 1.277.826.809 1.3 1.904Q24 12.246 24 13.5zm-12.75-12q-.973 0-1.857.34-.885.34-1.577.943-.691.604-1.154 1.43Q6.2 5.039 6.06 6h4.945q.41 0 .703.293t.293.703v4.945l.21-.035q.212-.75.61-1.424.399-.673.944-1.218.545-.545 1.213-.944.668-.398 1.43-.61.093-.503.093-.96 0-1.09-.416-2.045-.416-.955-1.125-1.664-.709-.709-1.664-1.125Q12.34 1.5 11.25 1.5zM6.117 15.902q.54 0 1.06-.111.522-.111.932-.37.41-.257.662-.679.252-.422.252-1.055 0-.632-.263-1.054-.264-.422-.662-.703-.399-.282-.856-.463l-.855-.34q-.399-.158-.662-.334-.264-.176-.264-.445 0-.2.14-.323.141-.123.335-.193.193-.07.404-.094.21-.023.351-.023.598 0 1.055.152.457.153.95.457V8.543q-.282-.082-.522-.14-.24-.06-.475-.1-.234-.041-.486-.059-.252-.017-.557-.017-.515 0-1.054.117-.54.117-.979.375-.44.258-.715.68-.275.421-.275 1.03 0 .598.263.997.264.398.663.68.398.28.855.474l.856.363q.398.17.662.358.263.187.263.457 0 .222-.123.351-.123.13-.31.2-.188.07-.393.087-.205.018-.369.018-.703 0-1.248-.234-.545-.235-1.107-.621v1.875q1.195.468 2.472.468zM11.25 22.5q.773 0 1.453-.293t1.19-.803q.51-.51.808-1.195.299-.686.299-1.459 0-.668-.223-1.277-.222-.61-.62-1.096-.4-.486-.95-.826-.55-.34-1.207-.48v1.933q0 .41-.293.703t-.703.293H7.57q-.07.375-.07.75 0 .773.293 1.459t.803 1.195q.51.51 1.195.803.686.293 1.459.293zM18 18q.926 0 1.746-.352.82-.351 1.436-.966.615-.616.966-1.43.352-.815.352-1.752 0-.926-.352-1.746-.351-.82-.966-1.436-.616-.615-1.436-.966Q18.926 9 18 9t-1.74.357q-.815.358-1.43.973t-.973 1.43q-.357.814-.357 1.74 0 .129.006.258t.017.258q.551.27 1.02.65t.838.855q.369.475.627 1.026.258.55.387 1.148Q17.18 18 18 18Z']],
  "Gmail": [['#EA4335', 'M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z']],
  "Google Meet": [['#00897B', 'M5.53 2.13 0 7.75h5.53zm.398 0v5.62h7.608v3.65l5.47-4.45c-.014-1.22.031-2.25-.025-3.46-.148-1.09-1.287-1.47-2.236-1.36zM23.1 4.32c-.802.295-1.358.995-2.047 1.49-2.506 2.05-4.982 4.12-7.468 6.19 3.025 2.59 6.04 5.18 9.065 7.76 1.218.671 1.428-.814 1.328-1.64v-13a.828.828 0 0 0-.877-.825zM.038 8.15v7.7h5.53v-7.7zm13.577 8.1H6.008v5.62c3.864-.006 7.737.011 11.58-.009 1.02-.07 1.618-1.12 1.468-2.07v-2.51l-5.47-4.68v3.65zm-13.577 0c.02 1.44-.041 2.88.033 4.31.162.948 1.158 1.43 2.047 1.31h3.464v-5.62z']],
  "Zoom": [['#0B5CFF', 'M5.033 14.649H.743a.74.74 0 0 1-.686-.458.74.74 0 0 1 .16-.808L3.19 10.41H1.06A1.06 1.06 0 0 1 0 9.35h3.957c.301 0 .57.18.686.458a.74.74 0 0 1-.161.808L1.51 13.59h2.464c.585 0 1.06.475 1.06 1.06zM24 11.338c0-1.14-.927-2.066-2.066-2.066-.61 0-1.158.265-1.537.686a2.061 2.061 0 0 0-1.536-.686c-1.14 0-2.066.926-2.066 2.066v3.311a1.06 1.06 0 0 0 1.06-1.06v-2.251a1.004 1.004 0 0 1 2.013 0v2.251c0 .586.474 1.06 1.06 1.06v-3.311a1.004 1.004 0 0 1 2.012 0v2.251c0 .586.475 1.06 1.06 1.06zM16.265 12a2.728 2.728 0 1 1-5.457 0 2.728 2.728 0 0 1 5.457 0zm-1.06 0a1.669 1.669 0 1 0-3.338 0 1.669 1.669 0 0 0 3.338 0zm-4.82 0a2.728 2.728 0 1 1-5.458 0 2.728 2.728 0 0 1 5.457 0zm-1.06 0a1.669 1.669 0 1 0-3.338 0 1.669 1.669 0 0 0 3.338 0z']],
  "Dropbox": [['#0061FF', 'M6 1.807L0 5.629l6 3.822 6.001-3.822L6 1.807zM18 1.807l-6 3.822 6 3.822 6-3.822-6-3.822zM0 13.274l6 3.822 6.001-3.822L6 9.452l-6 3.822zM18 9.452l-6 3.822 6 3.822 6-3.822-6-3.822zM6 18.371l6.001 3.822 6-3.822-6-3.822L6 18.371z']],
  "Odoo ERP": [['#714B67', 'M21.1002 15.7957c-1.6015 0-2.8997-1.2983-2.8997-2.8998s1.2983-2.8997 2.8997-2.8997c1.6015 0 2.8998 1.2982 2.8998 2.8997 0 1.5999-1.2979 2.8998-2.8998 2.8998zm0-1.2c.9388.0006 1.7003-.7601 1.7008-1.6989.0004-.9388-.7602-1.7003-1.699-1.7007h-.0018c-.9388.0004-1.6994.7619-1.699 1.7007.0005.9381.761 1.6985 1.699 1.699zm-6.0655 1.2c-1.6014 0-2.8997-1.2983-2.8997-2.8998s1.2983-2.8997 2.8997-2.8997c1.6015 0 2.8998 1.2982 2.8998 2.8997 0 1.5999-1.2999 2.8998-2.8998 2.8998zm0-1.2c.9389.0006 1.7003-.7601 1.7008-1.6989.0005-.9388-.7602-1.7003-1.699-1.7007h-.0018c-.9388.0004-1.6994.7619-1.699 1.7007.0005.9381.761 1.6985 1.699 1.699zM11.865 12.858c0 1.6199-1.2979 2.9378-2.8977 2.9378s-2.8998-1.314-2.8998-2.9358 1.1799-2.8597 2.8998-2.8597c.6359 0 1.2239.134 1.6998.484v-1.68a.6.6 0 0 1 1.2 0v4.0537h-.002zm-2.8977 1.7399c.9388.0005 1.7002-.7602 1.7007-1.699.0005-.9388-.7602-1.7003-1.699-1.7007h-.0017c-.9389.0004-1.6995.7619-1.699 1.7007.0004.9381.7608 1.6985 1.699 1.699zm-6.0675 1.1979C1.2983 15.7957 0 14.4974 0 12.8959s1.2983-2.8997 2.8998-2.8997 2.8997 1.2982 2.8997 2.8997c0 1.5999-1.2999 2.8998-2.8997 2.8998zm0-1.2c.9388.0006 1.7002-.7601 1.7007-1.699.0005-.9387-.7602-1.7002-1.699-1.7006h-.0017c-.9388.0004-1.6995.7619-1.699 1.7007.0004.9381.7608 1.6985 1.699 1.699z']],
  "ERPNext": [['#0089FF', 'M2.88 0C1.29 0 0 1.29 0 2.88v18.24C0 22.71 1.29 24 2.88 24h18.24c1.59 0 2.88-1.29 2.88-2.88V2.88C24 1.29 22.71 0 21.12 0Zm5.04 5.76h8.254v2.146H7.92Zm0 5.033h7.85v2.146h-5.233v2.954h5.703v2.146H7.92Z']],
};
const TOOL_ICONS: Record<string, string> = {
  [OTHER_OPTION]: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  "We don't use many tools yet": '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
};
// Step 8 "Also found" sources in their real brand colours (Simple Icons, CC0; the news mark drawn by hand).
const SOURCE_LOGOS: Record<string, [string, string][]> = {
  LinkedIn: [['#0A66C2', 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z']],
  Facebook: [['#0866FF', 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z']],
  'X (Twitter)': [['#000000', 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z']],
  'Company news': [['#F2994A', 'M5 3h11a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2z'], ['#FFFFFF', 'M6.5 7h8v3.5h-8zM6.5 12.5h8V14h-8zM6.5 16h8v1.5h-8zM18 8.5h1.5V19a1.5 1.5 0 0 1-1.5 1.5z']],
};
function SourceLogo({ name, size = 13 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{SOURCE_LOGOS[name].map(([fill, d], i) => <path key={i} fill={fill} d={d} />)}</svg>;
}
function BrandLogo({ name }: { name: string }) {
  if (name === 'Microsoft 365') return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F35325" /><rect x="12" y="1" width="9" height="9" fill="#81BC06" />
      <rect x="1" y="12" width="9" height="9" fill="#05A6F0" /><rect x="12" y="12" width="9" height="9" fill="#FFBA08" />
    </svg>
  );
  if (name === 'Google Workspace') return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
  if (name === 'Teams' || name === 'Teams Meetings') return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="19.2" cy="6.6" r="2.4" fill="#7B83EB" /><rect x="15.6" y="10" width="7.4" height="8.6" rx="2.6" fill="#7B83EB" />
      <circle cx="13" cy="5.4" r="3" fill="#5059C9" /><rect x="8.6" y="9.4" width="9.6" height="11" rx="3" fill="#5059C9" />
      <rect x="1" y="6.5" width="12" height="12" rx="2" fill="#4B53BC" /><path d="M4 9.5h6v1.8H7.9V16H6.1v-4.7H4z" fill="#fff" />
    </svg>
  );
  if (name === 'Microsoft Calendar') return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="20" height="18" rx="2.5" fill="#0078D4" /><rect x="2" y="4" width="20" height="5" rx="2.5" fill="#0358A7" />
      <rect x="6" y="2" width="2.2" height="5" rx="1.1" fill="#0358A7" /><rect x="15.8" y="2" width="2.2" height="5" rx="1.1" fill="#0358A7" />
      <path d="M6 12h3v3H6zM10.5 12h3v3h-3zM15 12h3v3h-3zM6 16.5h3v3H6zM10.5 16.5h3v3h-3z" fill="#fff" />
    </svg>
  );
  if (name === 'Workday') return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5.5 9.5a6.5 6.5 0 0113 0" fill="none" stroke="#F38B00" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M2.5 12.5l3.2 9 3.3-7 3 7 3-7 3.3 7 3.2-9" fill="none" stroke="#0875E1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (name === 'hyphenOne') return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="5" fill="#001B5C" />
      <text x="12" y="16.2" textAnchor="middle" fontFamily="Manrope,sans-serif" fontWeight="800" fontSize="11" fill="#fff">h<tspan fill="#5BB0F0">1</tspan></text>
    </svg>
  );
  if (name === 'OI Pro') return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <text x="12" y="18" textAnchor="middle" fontFamily="Manrope,sans-serif" fontWeight="800" fontSize="17" letterSpacing="-1" fill="#001B5C">OI</text>
    </svg>
  );
  if (name === 'IMAP / Custom') return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5B6475" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M3 6.5l9 6.5 9-6.5" />
    </svg>
  );
  const parts = BRAND_PATHS[name]; if (!parts) return null;
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{parts.map(([fill, d], i) => <path key={i} fill={fill} d={d} />)}</svg>;
}
const SHELL_NAV: [string, string][] = [['My OI', ICONS.myoi],['Projects', ICONS.folder],['Work', ICONS.briefcase],['Documents', ICONS.file],['People', ICONS.people],['Meetings', ICONS.calendar],['Knowledge Bank', ICONS.book],['More', ICONS.more]];

// Where "Complete and start" on the last step takes them: their new OI. Set at build time (it's baked into the page).
const OI_APP_URL = process.env.NEXT_PUBLIC_OI_APP_URL || 'https://hyphenconnect.oiworkforce.com/my-oi/new-design';
// Signs the new account straight in: e.g. https://hyphenconnect.oiworkforce.com/my-oi/new-design#username=…&password=…
// That app carries the #fragment to its login, signs in, comes back to this page and clears it from the address bar.
// A #fragment never reaches any server or its logs. Without an account, the plain page.
function oiAppLink(email: string, password: string): string {
  if (!email || !password) return OI_APP_URL;
  return OI_APP_URL.split('#')[0] + '#' + new URLSearchParams({ username: email, password });
}
const STEP_LABELS = ['Meet','Play with','We create','Choose role','My OI (Demo)','Imagine if','Work together','Tell us','Quick questions','Your report','Welcome'];
const TRANSIENT_SCREENS = new Set(['play-intro', 'play-ask', 'connecting', 'loading']);
const SCREEN_STEP: Record<string, number> = {
  intro: 1, 'play-intro': 2, industry: 2, 'play-ask': 3, 'business-intro': 3, role: 4, connecting: 5, chat: 5, moment: 6, offer: 7, arrange: 7,
  company: 8, discovery: 9, report: 10, 'capacity-report': 10,
  welcome: 11,
};

// Helpers
function toArr(v: string | string[] | undefined): string[] { if (!v) return []; return Array.isArray(v) ? v : [v]; }
function answerText(a: Record<string, string | string[]>, k: string, fb: string, keepCase = false): string {
  const arr = toArr(a[k]); if (!arr.length) return fb;
  const l = keepCase ? arr : arr.map(x => x.toLowerCase());
  return l.length === 1 ? l[0] : l.slice(0,-1).join(', ') + ' and ' + l[l.length-1];
}
function hasAnswer(a: Record<string, string | string[]>, k: string, v: string): boolean { return toArr(a[k]).includes(v); }
function timeOfDay(): string { const h = new Date().getHours(); return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'; }
const STOPWORDS = new Set(['a','an','the','is','are','of','in','on','to','this','that','our','my','your','it','be','do']);
function looseMatch(trigger: string, lower: string): boolean { return trigger.split(/\s+/).filter(w => w && !STOPWORDS.has(w)).every(w => lower.includes(w)); }
function initialsOf(name: string): string { return name.split(/\s+/).filter(Boolean).map(x => x[0]).join('').slice(0,2).toUpperCase() || 'OI'; }

function Ico({ d, size = 18, sw = 1.8 }: { d: string; size?: number; sw?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />;
}
function CheckDot({ i }: { i: number }) {
  return <span className="oi-check-dot" style={{ background:BRIEF_COLORS[i % BRIEF_COLORS.length] }}><Ico d={ICONS.check} size={10} sw={3} /></span>;
}

type SpeechRecognitionLike = { lang: string; interimResults: boolean; start: () => void; stop: () => void; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; onerror: ((e: { error?: string }) => void) | null };

// ── Component ──────────────────────────────────────────────────────────────
export default function DavidModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [screen, setScreen] = useState('intro');
  const [slideDir, setSlideDir] = useState<'fwd' | 'back'>('fwd');
  const [signup, setSignup] = useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [selIndustry, setSelIndustry] = useState('');
  const [showAllIndustries, setShowAllIndustries] = useState(false);
  const [selRole, setSelRole] = useState('');
  // Industries and roles from the Hyphen Labs API; empty until loaded (or if it fails), when the built-in lists show instead.
  const [apiIndustries, setApiIndustries] = useState<IndustryType[]>([]);
  const [apiRoles, setApiRoles] = useState<string[]>([]);
  const [chatMsgs, setChatMsgs] = useState<ChatMsg[]>([]);
  const [shellTab, setShellTab] = useState('My OI'); // step 5 sidebar: which section of the demo My OI is showing
  const [continueVisible, setContinueVisible] = useState(false);
  const [askLocked, setAskLocked] = useState(false);
  const [listening, setListening] = useState(false);
  const [micMessage, setMicMessage] = useState('');
  const [, setMomentCount] = useState(0);
  const [invite, setInvite] = useState({ name: '', email: '', sent: false });
  const [company, setCompany] = useState({ company: '', website: '', email: '', industry: '', country: '', size: '', role: '', none: false });
  const [orgStage, setOrgStage] = useState<'form' | 'searching' | 'pick' | 'none' | 'found'>('form');
  const [orgResults, setOrgResults] = useState<OrgResult[]>([]);
  const orgSearchId = useRef(0);
  const pickedSite = useRef('');
  // Account creation on "Employ my OI Workforce": one Idempotency-Key per popup session, so a retry can't make a second account.
  const [reg, setReg] = useState<{ status: 'idle' | 'pending' | 'done' | 'error'; message?: string; result?: RegisterResult }>({ status: 'idle' });
  const regKey = useRef('');
  const regAttempt = useRef(0);
  const [orgPick, setOrgPick] = useState<OrgResult | null>(null);
  // The organisation's real details (its website + web search) for the "I think I've found you" card; null with no company.
  const [orgProfile, setOrgProfile] = useState<OrgProfile | null>(null);
  const [failedLogo, setFailedLogo] = useState(''); // a logo URL that wouldn't load
  const [orgPct, setOrgPct] = useState(0);
  const [discIdx, setDiscIdx] = useState(0);
  const [discSel, setDiscSel] = useState<string[]>([]);
  const [otherText, setOtherText] = useState('');
  const [loadingLine, setLoadingLine] = useState('');
  const [loadingPct, setLoadingPct] = useState(0);
  const [workforceSelection, setWorkforceSelection] = useState<string[]>([]);
  const [voiceGender, setVoiceGender] = useState('');
  const [avatarPhotoSel, setAvatarPhotoSel] = useState<string | null>(null);
  const [personalName, setPersonalName] = useState('');
  const [personalStyle, setPersonalStyle] = useState('');
  const [voiceOn, setVoiceOn] = useState(false);
  const voiceOnRef = useRef(false);
  useEffect(() => { voiceOnRef.current = voiceOn; }, [voiceOn]);
  const [showAvatarSection, setShowAvatarSection] = useState(false);
  const [crData, setCrData] = useState<{ company: string; country: string; industry: string; date: string; summary: string; driversHTML: string; findingsHTML: string } | null>(null);

  const sr = useRef({ name: '', lastName: '', email: '', phone: '', password: '', industry: '', position: '', orgAnswers: {} as Record<string,string|string[]>, chatCount: 0, mockBusiness: null as (typeof MOCK_BUSINESSES)[string] | null, momentStarted: false, activeQuestions: [] as typeof DISCOVERY_QUESTIONS, usedResponses: new Set<string>() });
  const chatLogRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Step 10 is a long scroll: each later section (7-day experience, what happened, value report, workforce) waits
  // hidden and plays its build-up animation when it scrolls into view, instead of all at once off-screen.
  useEffect(() => {
    const body = bodyRef.current;
    if (screen !== 'report' || !body || typeof IntersectionObserver === 'undefined') return;
    const parts = [...body.querySelectorAll<HTMLElement>('[data-screen="report"] .oi-report-part')];
    parts.forEach(el => { el.classList.remove('oi-in'); el.classList.add('oi-wait'); });
    // A section already in view when the step opens waits for the top of the page to finish first.
    const opened = Date.now(); const pending: number[] = [];
    const reveal = (el: Element) => { el.classList.add('oi-in'); el.classList.remove('oi-wait'); };
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const wait = Math.max(0, 3200 - (Date.now() - opened));
      if (wait) pending.push(window.setTimeout(() => reveal(e.target), wait)); else reveal(e.target);
    }), { root: body, threshold: 0.12 });
    parts.forEach(el => io.observe(el));
    return () => { io.disconnect(); pending.forEach(clearTimeout); parts.forEach(reveal); };
  }, [screen]);
  const recogRef = useRef<SpeechRecognitionLike | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const msgId = useRef(0);
  const historyRef = useRef<string[]>([]);

  // Steps the visitor actually finished by moving forward from them; jumping via the header numbers doesn't count.
  const [completed, setCompleted] = useState<Set<number>>(() => new Set());
  const [stepWin, setStepWin] = useState(0);
  const screenRef = useRef('intro');
  const jumpingRef = useRef(false);

  function later(fn: () => void, ms: number) { timers.current.push(setTimeout(fn, ms)); }
  function nav(s: string) {
    const from = SCREEN_STEP[screenRef.current], to = SCREEN_STEP[s];
    if (!jumpingRef.current && from && (!to || to > from)) setCompleted(c => c.has(from) ? c : new Set(c).add(from));
    screenRef.current = s;
    setSlideDir('fwd'); setScreen(prev => { if (!TRANSIENT_SCREENS.has(prev)) historyRef.current.push(prev); return s; });
  }
  function goBack() { const prev = historyRef.current.pop(); if (prev) { screenRef.current = prev; setSlideDir('back'); setScreen(prev); } }

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    let live = true;
    fetchIndustryTypes().then(list => { if (live) setApiIndustries([...list].sort((a, b) => a.sortOrder - b.sortOrder)); });
    fetchRoleCatalog().then(list => { if (live) setApiRoles([...new Set(list.map(r => r.displayName))]); });
    return () => { live = false; };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setScreen('intro'); screenRef.current = 'intro'; setCompleted(new Set()); setStepWin(0); setSlideDir('fwd'); historyRef.current = []; setSignup({ firstName: '', lastName: '', email: '', phone: '' }); setSelIndustry(''); setShowAllIndustries(false); setSelRole('');
      setChatMsgs([]); setContinueVisible(false); setListening(false); setMicMessage(''); setMomentCount(0);
      setInvite({ name: '', email: '', sent: false }); setCompany({ company: '', website: '', email: '', industry: '', country: '', size: '', role: '', none: false });
      setOrgStage('form'); setOrgPct(0); setOrgProfile(null);
      setDiscIdx(0); setDiscSel([]); setOtherText(''); setLoadingLine(''); setLoadingPct(0); setWorkforceSelection([]);
      setVoiceGender(''); setAvatarPhotoSel(null); setPersonalName(''); setPersonalStyle(''); setShowAvatarSection(false); setCrData(null);
      setReg({ status: 'idle' }); regKey.current = 'oi-popup-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
      setVoiceOn(false); voiceOnRef.current = false; try { if (hasSpeech) speechSynthesis.cancel(); } catch {}
      sr.current = { name: '', lastName: '', email: '', phone: '', password: '', industry: '', position: '', orgAnswers: {}, chatCount: 0, mockBusiness: null, momentStarted: false, activeQuestions: [], usedResponses: new Set() };
    }
    return () => {
      timers.current.forEach(clearTimeout); timers.current = [];
      try { recogRef.current?.stop(); } catch {}
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch {} }
    };
  }, [isOpen]);

  useEffect(() => { if (chatLogRef.current) chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight; }, [chatMsgs]);
  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = 0; }, [screen, discIdx]);

  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const hasRecognition = typeof window !== 'undefined' && !!((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition || (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

  useEffect(() => {
    if (!isOpen || !hasSpeech) return;
    speechSynthesis.getVoices();
  }, [isOpen, hasSpeech]);

  function speak(text: string) {
    if (!voiceOnRef.current || !hasSpeech) return;
    try {
      speechSynthesis.cancel();
      later(() => {
        if (!voiceOnRef.current) return;
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 1.02; u.lang = 'en-GB';
        try { speechSynthesis.speak(u); } catch {}
      }, 60);
    } catch {}
  }

  // ── Steps 1–4: meet, industry, demo company, role ──
  // 12 characters with at least one upper, lower, digit and symbol (it becomes the real account password), from the secure RNG.
  function genPassword(): string {
    const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789', '@#$%&*!?'];
    const all = sets.join('');
    const rnd = (n: number) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
    const chars = sets.map(s => s[rnd(s.length)]);
    while (chars.length < 12) chars.push(all[rnd(all.length)]);
    for (let i = chars.length - 1; i > 0; i--) { const j = rnd(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
    return chars.join('');
  }
  function submitSignup() {
    sr.current.name = signup.firstName.trim() || 'there';
    sr.current.lastName = signup.lastName.trim();
    sr.current.email = signup.email.trim();
    sr.current.phone = signup.phone.trim();
    sr.current.password = genPassword();
    // A short welcome screen (5 s), then the industry pictures — unless they've already jumped elsewhere.
    nav('play-intro');
    later(() => { if (screenRef.current === 'play-intro') nav('industry'); }, 5000);
  }
  function pickIndustry(ind: string) {
    setSelIndustry(ind);
    sr.current.industry = ind; sr.current.mockBusiness = MOCK_BUSINESSES[ind] || MOCK_BUSINESSES['Professional Services'];
    // "Let's play, <name>." for 3 s, then step 3.
    later(() => nav('play-ask'), 320);
    later(() => { if (screenRef.current === 'play-ask') nav('business-intro'); }, 320 + 3000);
  }
  function pickPosition(pos: string) {
    setSelRole(pos);
    sr.current.position = pos;
    // A short welcome screen (like the one before step 2), then My OI.
    later(() => nav('connecting'), 280);
    later(() => { if (screenRef.current === 'connecting') { nav('chat'); startChat(); } }, 280 + 5500);
  }

  // ── Step 5: My OI demo ──
  function startChat() {
    setShellTab('My OI');
    const name = sr.current.name && sr.current.name !== 'there' ? ', '+sr.current.name : '';
    const greeting = 'Good '+timeOfDay()+name+'. How can I help you today?';
    msgId.current++; setChatMsgs([{ id: msgId.current, from: 'david', text: greeting }]);
    speak(greeting); sr.current.chatCount = 0; setContinueVisible(false); setAskLocked(false);
  }
  // The demo organisation's data (step 5 sections and David's answers), from what the visitor chose.
  function currentShellData() {
    const b = sr.current.mockBusiness;
    return buildShellData({ industry: sr.current.industry, org: b?.name || 'your organisation', location: b?.location || '', userName: [sr.current.name === 'there' ? '' : sr.current.name, sr.current.lastName].filter(Boolean).join(' '), userRole: sr.current.position ? posLabel(sr.current.industry, sr.current.position) : '' });
  }
  function sendChat(text: string) {
    const trimmed = text.trim(); if (!trimmed) return;
    if (chatInputRef.current) chatInputRef.current.value = '';
    const uid = ++msgId.current; const thinkId = ++msgId.current;
    setChatMsgs(prev => [...prev, { id: uid, from: 'user', text: trimmed }, { id: thinkId, from: 'thinking' }]);
    const lower = trimmed.toLowerCase();
    // First choice: an answer from the chosen organisation's own data; then the scripted demo replies.
    const dataReply = answerFromData(trimmed, currentShellData());
    const main = dataReply ? null : RESPONSES.find(r => !sr.current.usedResponses.has(r.prompt) && r.trigger.some(t => looseMatch(t, lower)));
    const fup = !main ? FOLLOWUPS.find(r => r.trigger.some(t => looseMatch(t, lower))) : null;
    const match = dataReply ? { reply: dataReply } : main || fup;
    if (main) sr.current.usedResponses.add(main.prompt);
    later(() => {
      if (!match) {
        const fallback = suggestFromData(currentShellData());
        setChatMsgs(prev => prev.filter(m => m.id !== thinkId).concat({ id: ++msgId.current, from: 'david', text: fallback }));
        speak(fallback); setContinueVisible(true); return;
      }
      sr.current.chatCount++;
      setChatMsgs(prev => prev.filter(m => m.id !== thinkId).concat({ id: ++msgId.current, from: 'david', text: match.reply }));
      speak(match.reply);
      if (sr.current.chatCount >= 1) setContinueVisible(true);
      if (sr.current.chatCount >= 5) later(startMoment, 1400);
    }, 1100);
  }
  function toggleMic() {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
    const Recog = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recog) { setMicMessage("Voice input isn't supported in this browser — try Chrome or Edge, or just type below."); chatInputRef.current?.focus(); return; }
    if (listening) { try { recogRef.current?.stop(); } catch {} return; }
    setMicMessage('');
    const r = new Recog(); r.lang = 'en-GB'; r.interimResults = false;
    r.onresult = e => { const t = e.results[0]?.[0]?.transcript; if (t) sendChat(t); };
    r.onend = () => setListening(false);
    r.onerror = e => {
      setListening(false);
      const reason = e?.error === 'not-allowed' || e?.error === 'service-not-allowed'
        ? 'Microphone access was blocked — allow it in your browser settings and try again.'
        : e?.error === 'no-speech' ? "Didn't catch that — tap the mic and try again."
        : "Voice input isn't available right now — try typing instead.";
      setMicMessage(reason);
    };
    recogRef.current = r; setListening(true);
    try { r.start(); } catch { setListening(false); setMicMessage("Couldn't start the microphone — try typing instead."); }
  }

  // ── Step 6: Imagine if ──
  function startMoment() {
    try { recogRef.current?.stop(); } catch {}
    // Seen it already (came back to the chat): go straight to the finished step 6 instead of doing nothing.
    if (sr.current.momentStarted) { nav('moment'); setMomentCount(MOMENT_LINES.length); return; }
    sr.current.momentStarted = true;
    nav('moment'); setMomentCount(0);
    let idx = 0;
    function next() {
      if (idx >= MOMENT_LINES.length) return;
      speak(MOMENT_LINES[idx].t.replace('Copperleaf', sr.current.mockBusiness?.name.split(' ')[0] || 'your organisation')); idx++; setMomentCount(idx);
      later(next, 1900);
    }
    later(next, 300);
  }

  // ── Step 8: find the organisation ──
  // No website given: search with Gemini and let them pick from Google Business-style listings.
  // Show the searching bar while `task` runs (at least ~1.6s, creeping towards 95%), then hand over its result unless a newer search started.
  function runOrgTask<T>(task: Promise<T>, then: (v: T) => void) {
    const id = ++orgSearchId.current;
    setOrgStage('searching'); setOrgPct(0);
    let pct = 0; let ready = false; let value: T;
    task.then(v => { value = v; ready = true; });
    function step() {
      if (id !== orgSearchId.current) return;
      pct = Math.min(95, pct + (pct < 60 ? 12 : 3)); setOrgPct(pct);
      if (ready && pct >= 60) { later(() => { if (id === orgSearchId.current) then(value); }, 250); return; }
      later(step, 320);
    }
    step();
  }
  // No website given: list the matching organisations to pick from. Website given: read it straight away.
  function startOrgSearch() {
    const name = company.company.trim(), site = company.website.trim();
    if (company.none) { setOrgProfile(null); setOrgStage('found'); return; }
    if (site) { runOrgTask(lookupOrgProfile(site, name, company.country), p => { setOrgProfile(p); setOrgStage('found'); }); return; }
    runOrgTask(findOrgs(name, company.country), results => { setOrgResults(results); setOrgStage(results.length ? 'pick' : 'none'); });
  }
  function pickOrgResult(r: OrgResult) {
    pickedSite.current = r.link; setOrgPick(r); setCompany(c => ({ ...c, website: r.link }));
    // The search listing fills anything the website doesn't say.
    runOrgTask(lookupOrgProfile(r.link, r.title, company.country, { category: r.category, address: r.address, phone: r.phone }), p => {
      setOrgProfile({ ...p, name: p.name || r.title, category: p.category || r.category || '', address: p.address || r.address || '', phone: p.phone || r.phone || '', description: p.description || r.snippet });
      setOrgStage('found');
    });
  }
  // A website filled in from search results belongs to that name: clear it when the name changes so the next name is searched.
  function setOrgName(name: string) { setOrgPick(null); setOrgProfile(null); setCompany(c => ({ ...c, company: name, website: c.website && c.website === pickedSite.current ? '' : c.website })); }
  function orgTryAgain() { orgSearchId.current++; setOrgStage('form'); }
  function submitCompany() {
    const a = sr.current.orgAnswers;
    a.company = company.none ? (sr.current.name !== 'there' ? sr.current.name + '’s future organisation' : 'Your future organisation') : (company.company.trim() || orgProfile?.name || 'Your organisation');
    a.website = company.none ? '' : company.website.trim();
    if (company.industry) sr.current.industry = company.industry;
    a.country = company.country || 'your region';
    if (company.size) a.size = company.size;
    a.role = company.role;
    startDiscovery();
  }

  // ── Step 9: quick questions ──
  function startDiscovery() {
    sr.current.activeQuestions = DISCOVERY_QUESTIONS;
    setDiscIdx(0); setDiscSel([]); setOtherText(''); nav('discovery'); speak(sr.current.activeQuestions[0].text);
  }
  function toggleDisc(opt: string) {
    const q = sr.current.activeQuestions[discIdx]; if (q.freeText) return;
    if (!q.multi) { setDiscSel([opt]); return; }
    setDiscSel(prev => prev.includes(opt) ? prev.filter(x => x !== opt) : [...prev, opt]);
  }
  function discBack() {
    const prev = discIdx - 1;
    if (prev < 0) { setOrgStage('found'); goBack(); return; }
    const q = sr.current.activeQuestions[prev]; const existing = sr.current.orgAnswers[q.key];
    setSlideDir('back'); setDiscIdx(prev); setDiscSel(q.freeText ? [] : toArr(existing)); setOtherText(q.freeText ? String(existing || '') : '');
  }
  function confirmDisc() {
    const q = sr.current.activeQuestions[discIdx];
    if (q.freeText) { sr.current.orgAnswers[q.key] = otherText.trim(); }
    else { const vals = discSel.map(v => v === OTHER_OPTION ? otherText.trim() : v).filter(Boolean); sr.current.orgAnswers[q.key] = q.multi ? vals : (vals[0] || ''); }
    const next = discIdx + 1;
    if (next >= sr.current.activeQuestions.length) { startCapacityReport(); }
    else { setSlideDir('fwd'); setDiscIdx(next); setDiscSel([]); setOtherText(''); speak(sr.current.activeQuestions[next].text); }
  }

  // ── Step 10: report ──
  function scoreDrivers(): { name: string; level: number; why: string }[] {
    const a = sr.current.orgAnswers; const ind = sr.current.industry || 'Professional Services';
    const size = String(a.size || '1–10');
    const toolCount = toArr(a.tools).filter(t => t!==OTHER_OPTION && t!=="We don't use many tools yet").length;
    const central = hasAnswer(a,'infoManagement','CRM or business systems') && toolCount<=2;
    const fragmented = toolCount>=3 || hasAnswer(a,'challenges','Too many tools and systems');
    const informal = hasAnswer(a,'infoManagement','Emails') || hasAnswer(a,'infoManagement',"Not sure / it's spread across multiple places");
    const st = answerText(a,'tools','a mix of tools',true);
    const stretched = hasAnswer(a,'challenges','Team capacity and workload'); const manual = hasAnswer(a,'challenges','Manual and repetitive work');
    const findingInfo = hasAnswer(a,'challenges','Finding information'); const slowDecisions = hasAnswer(a,'challenges','Slow decision-making');
    const growingRevenue = hasAnswer(a,'goals','Grow revenue'); const custService = hasAnswer(a,'goals','Improve customer service');
    const reduceCosts = hasAnswer(a,'goals','Reduce costs'); const compliance = hasAnswer(a,'goals','Improve compliance and risk management');
    const hook = INDUSTRY_HOOKS[ind] || DEFAULT_HOOK; const hookAnswer = String(a.industryHook || ''); const hookOpt = hook.options.find(o => o.text === hookAnswer);
    return [
      { name:'Knowledge Continuity', level: central?2:(fragmented?1:0), why: central?'A central system gives knowledge somewhere to live beyond individual people.':informal?'With information spread across emails and individual files, very little knowledge is likely captured.':'With tools like '+st+', knowledge is likely still tied to individuals.' },
      { name:'System Cohesion', level: central?2:(fragmented?1:0), why:'Based on the tools in use today: '+st+'.' },
      { name:'Decision Velocity', level: slowDecisions?0:1, why: slowDecisions?'You flagged slow decision-making — usually a visibility problem more than a headcount one.':'Not flagged as a top challenge, but worth monitoring as you grow.' },
      { name:'Workforce Leverage', level:(reduceCosts||SMALL_SIZES.includes(size))?0:1, why: reduceCosts?'You flagged reducing costs — workforce leverage is usually the fastest lever.':'At '+size+' employees, coordination overhead is worth watching.' },
      { name:'Risk Visibility', level:((HIGH_STAKES.includes(ind)||compliance)&&!central)?0:1, why: HIGH_STAKES.includes(ind)?'Higher-stakes industries need risk surfaced earlier, not just at review.':compliance?'You flagged compliance and risk management — that needs risk surfaced continuously, not at review.':'Standard risk exposure for your industry at this size.' },
      { name:'Scale Readiness', level: central?(LARGE_SIZES.includes(size)?2:1):0, why: central?'A central system supports growth without a rebuild.':'Worth establishing a central system before headcount grows further.' },
      { name:'Team Capacity', level: stretched?0:(manual?1:0), why: stretched?'Team capacity and workload was flagged — the fastest gain is rarely more headcount, it\'s removing manual work.':manual?'Manual and repetitive work was flagged — processes absorb capacity that could go elsewhere.':'Team capacity wasn\'t flagged as a constraint.' },
      { name:'Growth & Retention Exposure', level: growingRevenue?1:(custService||reduceCosts?0:1), why: growingRevenue?'Growing revenue is a stated goal — referral and pipeline systems are usually the fastest lever.':custService?'Customer service is a stated goal — service gaps are often more expensive than they look.':findingInfo?'Finding information was flagged as a challenge — that slows everything downstream.':'Not flagged as a clear constraint yet.' },
      { name: hook.driverName, level: hookOpt?hookOpt.level:0, why: hookOpt?hookOpt.why:'Worth mapping directly — this wasn\'t confirmed in discovery.' },
    ];
  }
  function startCapacityReport() {
    const a = sr.current.orgAnswers; const ind = sr.current.industry || 'Professional Services';
    const companyName = String(a.company || 'Your organisation'); const country = String(a.country || 'your region');
    const sizeKnown = Boolean(a.size); const size = String(a.size || 'a growing');
    const profile = INDUSTRY_PROFILES[ind] || INDUSTRY_PROFILES['Professional Services'];
    const st = answerText(a,'tools','a mix of tools',true); const staffingT = staffingPhrase(a); const growthT = growthPhrase(a);
    const objT = answerText(a,'goals','improve execution');
    const levels = ['Early','Developing','Established'];
    const check = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>';
    const driversHTML = scoreDrivers().map(d => '<div class="cr-driver-card"><div class="cr-driver-name">'+d.name+'</div><div class="cr-driver-dots">'+[0,1,2].map(i=>'<span class="'+(i<=d.level?'filled':'')+'"></span>').join('')+'</div><div class="cr-driver-level">'+levels[d.level]+'</div><div class="cr-driver-why">'+d.why+'</div></div>').join('');
    const findings = [
      { label:'Organisational maturity', text: hasAnswer(a,'infoManagement','CRM or business systems')?'Developing well — you already have a central system in place.':'Developing — core functions exist, but with work through '+st+', knowledge is spread across people.' },
      { label:'Strengths', text:'A clear departmental structure already in place across '+profile.depts.slice(0,3).join(', ')+'.' },
      { label:'Potential risk', text:'Knowledge tied to individual people is the most common risk at '+(sizeKnown?size+'-employee':'this size of')+' organisations relying on '+st+'.' },
      { label:'Priority opportunity', text:'The fastest wins are the priorities you already chose: '+objT+'.' },
      { label:'What this could look like in 90 days', text:'A working OI Workforce covering your core departments, actively reducing the manual coordination '+st+' currently requires.' },
      { label:'Suggested next priority', text:'Confirm your organisational structure, then connect the systems your team already uses.' },
    ];
    const findingsHTML = findings.map(f => '<div class="cr-finding">'+check+'<div><div class="cr-finding-label">'+f.label+'</div><div class="cr-finding-text">'+f.text+'</div></div></div>').join('');
    const summary = companyName+' is a '+(sizeKnown?size+'-employee ':'')+ind.toLowerCase()+' organisation based in '+country+'. The clearest priorities are '+objT+', and most work runs through '+st+' today. The team is '+staffingT+', and the bigger constraint on the customer side is '+growthT+'.';
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    setCrData({ company: companyName, country, industry: ind, date, summary, driversHTML, findingsHTML });
    populateWorkforce(); nav('report');
    speak('Here is what I understand about '+companyName+'.');
  }

  // ── Next steps: workforce (shown in the report), setup ──
  function populateWorkforce() {
    const names = INDUSTRY_WORKFORCE[sr.current.industry] || INDUSTRY_WORKFORCE['Professional Services'];
    setWorkforceSelection(prev => prev.length ? prev : [...names]);
  }
  function valueLineFor(name: string): string {
    const person = WORKFORCE_LIBRARY[name]; if (!person) return '';
    const title = person.title.toLowerCase(); const a = sr.current.orgAnswers; const obj = toArr(a.goals);
    if (title.includes('finance')||title.includes('cfo')) return obj.includes('Reduce costs')?'Directly targets the cost reduction you flagged.':'Keeps financial visibility current, not just at month-end.';
    if (title.includes('operations')||title.includes('warehouse')||title.includes('quality')) return hasAnswer(a,'challenges','Team capacity and workload')?'Takes manual coordination off a stretched team.':'Removes fragmented-systems overhead slowing execution.';
    if (title.includes('hr')||title.includes('people')) return obj.includes('Improve operational efficiency')?'Directly supports the operational efficiency priority you flagged.':'Keeps workforce risk visible before it becomes a retention problem.';
    if (title.includes('sales')) { if (growingRevenue(a)) return 'Built for the growth priority you flagged: growing revenue.'; if (obj.includes('Improve customer service')) return 'Targets the customer service priority you flagged.'; return 'Keeps pipeline and account risk visible before deals are lost.'; }
    if (title.includes('risk')||title.includes('compliance')||title.includes('legal')) return obj.includes('Improve compliance and risk management')?'Directly supports the compliance and risk priority you flagged.':'Surfaces risk earlier than a periodic review would.';
    if (title.includes('procurement')) return obj.includes('Reduce costs')?'Targets supplier cost, supporting the cost reduction you flagged.':'Keeps contract risk visible before renewal deadlines.';
    if (title.includes('executive')||title.includes('ceo')) return hasAnswer(a,'challenges','Finding information')?'Keeps every document, decision and board pack organised in one place.':'Takes the coordination off your plate, so you can focus on '+(obj[0] ? 'what you flagged: '+obj[0].toLowerCase() : 'your top priority')+'.';
    return 'Takes the coordination off your plate, so you can focus on '+(obj[0] ? 'what you flagged: '+obj[0].toLowerCase() : 'your top priority')+'.';
  }
  function growingRevenue(a: Record<string,string|string[]>) { return hasAnswer(a,'goals','Grow revenue'); }
  // ── Create the account (Hyphen Labs /reg/register) from everything gathered in steps 1–9 ──
  function registrationPayload(): RegisterPayload {
    const a = sr.current.orgAnswers; const ind = sr.current.industry || 'Professional Services';
    const slug = Object.keys(INDUSTRY_BY_SLUG).find(s => INDUSTRY_BY_SLUG[s] === ind) || apiIndustries.find(i => i.name === ind)?.slug || ind.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    // Only the quick-question answers that were actually given.
    const answers = Object.fromEntries(DISCOVERY_QUESTIONS.map(q => [q.key, a[q.key]] as const).filter(([, v]) => Array.isArray(v) ? v.length : typeof v === 'string' && v.trim())) as Record<string, string | string[]>;
    const site = !company.none && company.website.trim();
    if (!sr.current.password) sr.current.password = genPassword();
    return {
      first_name: signup.firstName.trim(), last_name: signup.lastName.trim(), email: signup.email.trim(),
      ...(signup.phone.trim() ? { phone: signup.phone.trim() } : {}),
      password: sr.current.password, industry: slug,
      position: sr.current.position ? posLabel(ind, sr.current.position) : '',
      organisation: {
        // No company yet: say so (the API then needs no name) rather than inventing one.
        ...(company.none ? { no_company: true } : { name: String(a.company || '') || company.company.trim() || orgProfile?.name || futureOrgName }),
        // The API only takes its own country list (the same as the form's), so a blank one is left out.
        ...(COUNTRY_OPTIONS.includes(company.country) ? { country: company.country } : {}),
        ...(site ? { website: /^https?:\/\//i.test(site) ? site : 'https://' + site } : {}),
      },
      answers,
    };
  }
  // Resolves true once the account exists. Same details → same Idempotency-Key, so retries are safe; changed details get a new key.
  function createAccount(): Promise<boolean> {
    if (reg.status === 'done') return Promise.resolve(true);
    const payload = registrationPayload();
    const body = JSON.stringify(payload); let h = 0; for (let i = 0; i < body.length; i++) h = (h * 31 + body.charCodeAt(i)) | 0;
    setReg({ status: 'pending' });
    return registerAccount(payload, regKey.current + '-' + (h >>> 0).toString(36) + '-' + regAttempt.current).then(r => {
      // A clear 4xx means nothing was created, so the next try gets a fresh key (the server may remember this answer for the old one).
      // No answer (network) or 5xx keeps the key: the account might exist, and the same key stops a duplicate.
      if (!r.ok && r.status >= 400 && r.status < 500) regAttempt.current++;
      setReg(r.ok ? { status: 'done', result: r.data } : { status: 'error', message: r.message });
      return r.ok;
    });
  }
  function startLoading() {
    nav('loading'); let idx = 0; let ok: boolean | null = null;
    createAccount().then(v => { ok = v; });
    // The loading lines play while the account is created; the welcome screen only opens once it exists.
    function step() { if (idx>=LOADING_LINES.length) { waitForAccount(); return; } setLoadingLine(LOADING_LINES[idx]); setLoadingPct(Math.round(((idx+1)/LOADING_LINES.length)*100)); idx++; later(step,750); }
    function waitForAccount() { if (ok === null) { later(waitForAccount, 300); return; } if (ok) later(startWelcome, 500); }
    step();
  }
  function startWelcome() { nav('welcome'); speak('Welcome, '+sr.current.name+". Everything's ready. I'm looking forward to working with you."); }
  // Header step numbers: jump straight to any step, filling in demo defaults for anything skipped.
  function goToStep(n: number) {
    if (n === stepNum && !isNextSteps) return;
    const backward = n < stepNum;
    timers.current.forEach(clearTimeout); timers.current = [];
    try { recogRef.current?.stop(); } catch {}
    try { if (hasSpeech) speechSynthesis.cancel(); } catch {}
    if (n >= 3 && !sr.current.mockBusiness) {
      const ind = sr.current.industry || 'Professional Services';
      sr.current.industry = ind; sr.current.mockBusiness = MOCK_BUSINESSES[ind] || MOCK_BUSINESSES['Professional Services']; setSelIndustry(ind);
    }
    if (n >= 5 && !sr.current.position) { sr.current.position = roleOptions[0]; setSelRole(roleOptions[0]); }
    if (n >= 10) populateWorkforce();
    jumpingRef.current = true;
    switch (n) {
      case 1: nav('intro'); break;
      case 2: nav('industry'); break;
      case 3: nav('business-intro'); break;
      case 4: nav('role'); break;
      case 5: nav('chat'); if (!chatMsgs.length) startChat(); break;
      case 6: if (sr.current.momentStarted) { nav('moment'); setMomentCount(MOMENT_LINES.length); } else startMoment(); break;
      case 7: nav('offer'); break;
      case 8: if (orgStage === 'searching') orgTryAgain(); nav('company'); break;
      case 9: startDiscovery(); break;
      case 10: startCapacityReport(); break;
      case 11: startWelcome(); break;
    }
    jumpingRef.current = false;
    if (backward) setSlideDir('back');
  }
  function startPersonalise() { setVoiceGender(''); setAvatarPhotoSel(null); setPersonalName(''); setPersonalStyle(''); setShowAvatarSection(false); nav('personalise'); }


  const biz = sr.current.mockBusiness;
  const currentDiscQ = sr.current.activeQuestions[discIdx];
  const discNeedsOther = !currentDiscQ?.freeText && discSel.includes(OTHER_OPTION) && !otherText.trim();
  const futureOrgName = sr.current.name && sr.current.name !== 'there' ? sr.current.name + '’s future organisation' : 'Your future organisation';
  // Step 2 from the API: industries with a photo are the tiles, the rest sit behind "More industries". Built-in lists until it loads.
  const apiIndustry = (i: IndustryType) => ({ key: INDUSTRY_BY_SLUG[i.slug] || i.name, label: i.name, photo: i.imageUrl || '' });
  // The chosen industry's photo (the API's own picture first), with the office photo underneath in case it's missing.
  const industryPhotoCss = (ind: string) => {
    const api = apiIndustries.find(i => (INDUSTRY_BY_SLUG[i.slug] || i.name) === ind && i.imageUrl)?.imageUrl;
    const photo = api || INDUSTRY_PHOTOS[ind] || MORE_INDUSTRY_PHOTOS[ind];
    return (photo ? 'url("' + photo + '"), ' : '') + 'url("' + OFFICE_PHOTO + '")';
  };
  const industryTiles = apiIndustries.length ? apiIndustries.filter(i => i.imageUrl).map(apiIndustry) : FEATURED_INDUSTRIES;
  const moreIndustries = apiIndustries.length ? apiIndustries.filter(i => !i.imageUrl).map(apiIndustry) : Object.keys(INDUSTRY_ICONS).filter(k => !INDUSTRY_PHOTOS[k]).map(k => ({ key: k, label: k, photo: '' }));
  const roleOptions = apiRoles.length
    ? [...apiRoles.filter(r => !HIDDEN_ROLES.has(r)), ...EXTRA_ROLES.filter(r => !apiRoles.includes(r))]
        .sort((a, b) => posLabel(sr.current.industry, a).localeCompare(posLabel(sr.current.industry, b)))
    : POSITION_OPTIONS;
  const promptRole = PROMPTS_FOR_ROLE[sr.current.position] || sr.current.position;
  const quickPrompts = [...RESPONSES.filter(r => r.roles.includes(promptRole)), ...RESPONSES.filter(r => !r.roles.includes(promptRole))].slice(0,4);
  const stepNum = SCREEN_STEP[screen] || STEP_LABELS.length;
  const isNextSteps = !SCREEN_STEP[screen];
  const canGoBack = screen === 'discovery' || (!TRANSIENT_SCREENS.has(screen) && historyRef.current.length > 0);
  const headerBack = screen === 'discovery' ? discBack : goBack;
  // The header shows five step numbers at a time, sliding so the current step sits in the middle (two either side).
  const STEP_WIN = 5, maxWin = STEP_LABELS.length - STEP_WIN;
  useEffect(() => { setStepWin(Math.max(0, Math.min(stepNum - 3, maxWin))); }, [stepNum, maxWin]);
  const userInitials = initialsOf(sr.current.name === 'there' ? '' : sr.current.name);
  function sevenDayRange(): string {
    const start = new Date(); const end = new Date(); end.setDate(end.getDate()+6);
    const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    return fmt(start)+' – '+fmt(end)+', '+end.getFullYear();
  }

  const sc = (name: string) => screen === name;

  if (!isOpen) return null;

  return (
    // Only the × closes it: a stray click outside or Esc would throw away everything filled in so far.
    <div className="david-modal open" role="dialog" aria-modal="true" aria-label="Meet your Personal OI">
      <div className={'david-panel oi-panel'+(slideDir === 'back' ? ' oi-slide-back' : '')+(stepNum === 5 && screen !== 'connecting' ? ' oi-step5' : '')+(screen === 'moment' ? ' oi-wide6' : '')+(screen === 'offer' ? ' oi-wide7' : '')+(screen === 'chat' ? ' oi-fixed-h' : '')}>
        <button className="david-close" onClick={onClose} aria-label="Close">&times;</button>
        <div className="david-topbar">
          {canGoBack && <button type="button" className="oi-top-back" onClick={headerBack} aria-label="Back" title="Back"><Ico d={ICONS.back} size={15} sw={2.2} /></button>}
          <div className="oi-top-avatar"><img src={PERSONAL_OI_PHOTO} alt="" /><span className="live-dot"></span></div>
          <div className="david-topbar-text"><strong>Personal OI</strong><span>Your OI Consultant</span></div>
          <div className="oi-steps">
            <button type="button" className="oi-steps-arrow" disabled={stepWin === 0} onClick={() => setStepWin(w => Math.max(0, w - STEP_WIN))} aria-label="Previous steps"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>
            <div className="oi-steps-view">
              <ol className="oi-steps-track" style={{ '--win': stepWin } as CSSProperties} aria-label={isNextSteps ? 'All steps complete' : 'Step '+stepNum+' of '+STEP_LABELS.length+': '+STEP_LABELS[stepNum-1]}>
                {STEP_LABELS.map((l,i) => {
                  const state = !isNextSteps && i === stepNum-1 ? 'current' : completed.has(i+1) ? 'done' : '';
                  const near = !isNextSteps && Math.abs(i - (stepNum-1)) === 1 ? ' near' : '';
                  return <li key={l} className={state+near}aria-current={state === 'current' ? 'step' : undefined}><button type="button" tabIndex={i >= stepWin && i < stepWin + STEP_WIN ? 0 : -1} title={(i+1)+'. '+l} aria-label={'Go to step '+(i+1)+': '+l} onClick={() => goToStep(i+1)}>{i+1}</button></li>;
                })}
              </ol>
            </div>
            <button type="button" className="oi-steps-arrow" disabled={stepWin >= maxWin} onClick={() => setStepWin(w => Math.min(maxWin, w + STEP_WIN))} aria-label="Next steps"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>
          </div>
          {hasSpeech && (
            <button className={'david-voice-toggle'+(voiceOn?' on':'')} type="button" aria-pressed={voiceOn} aria-label={voiceOn ? 'Turn voice off' : 'Turn voice on'} title={voiceOn ? 'Voice on' : 'Voice off'} onClick={() => { setVoiceOn(v => { if (v) { try { speechSynthesis.cancel(); } catch {} } return !v; }); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/>{voiceOn ? <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/> : <path d="M23 9l-6 6M17 9l6 6"/>}</svg>
            </button>
          )}
        </div>

        <div className="david-body" ref={bodyRef}>
          {/* 1 · Meet Personal OI */}
          <div className={'david-screen oi-screen oi-center'+(sc('intro')?' active':'')} data-screen="intro">
            <div className="oi-meet-card">
              <div className="oi-meet-glow"></div>
              <img className="oi-meet-photo" src={PERSONAL_OI_PHOTO} alt="Your Personal OI" />
              <h3>Hi, I&rsquo;m your Personal OI.</h3>
              <p className="oi-meet-tag">Your Organisational Intelligence partner &mdash; I learn how your organisation works and help your team get more done.</p>
              <p>Let&rsquo;s explore what We can do together.</p>
              <p className="oi-meet-ask">Let me grab some information .</p>
              <form className="oi-meet-form" onSubmit={e => { e.preventDefault(); submitSignup(); }}>
                <div className="oi-meet-form-row">
                  <input type="text" placeholder="First name" maxLength={30} value={signup.firstName} autoCapitalize="words" onChange={e => { const v = e.target.value; setSignup(s => ({ ...s, firstName: v.charAt(0).toUpperCase() + v.slice(1) })); }} required autoFocus aria-label="First name" />
                  <input type="text" placeholder="Last name" maxLength={30} value={signup.lastName} autoCapitalize="words" onChange={e => { const v = e.target.value; setSignup(s => ({ ...s, lastName: v.charAt(0).toUpperCase() + v.slice(1) })); }} required aria-label="Last name" />
                </div>
                {/* Phone and email side by side (phone on the left). */}
                <div className="oi-meet-form-row">
                  <input type="tel" placeholder="Phone (optional)" value={signup.phone} onChange={e => setSignup(s => ({ ...s, phone: e.target.value }))} aria-label="Phone number" />
                  <input type="email" placeholder="Email" value={signup.email} onChange={e => setSignup(s => ({ ...s, email: e.target.value }))} required aria-label="Email" />
                </div>
                <button type="submit" className="oi-btn oi-btn-white oi-btn-block" disabled={!signup.firstName.trim() || !signup.lastName.trim() || !signup.email.trim()}>Continue <Ico d={ICONS.arrow} size={16} sw={2} /></button>
              </form>
              <p className="oi-meet-small">I&rsquo;ll generate a secure password for you automatically &mdash; no need to create one.</p>
            </div>
          </div>

          {/* 2a · Let's play: a short welcome before the industry pictures */}
          <div className={'david-screen oi-screen oi-center'+(sc('play-intro')?' active':'')} data-screen="play-intro">
            <div className="oi-play-intro oi-play-welcome">
              <h3>Welcome to OI Workforce!</h3>
              <p>You&rsquo;re now inside your company&rsquo;s full My OI experience. Take a look around, explore and discover what you can do.</p>
              <p>Go ahead, click around, experiment with the tools and have some fun exploring!</p>
            </div>
          </div>

          {/* 2b · Let's play: asks which kind of organisation, just before the industry pictures */}
          <div className={'david-screen oi-screen oi-center'+(sc('play-ask')?' active':'')} data-screen="play-ask">
            <div className="oi-play-intro">
              <h3>Let&rsquo;s play, {sr.current.name || 'there'}.</h3>
              <p>What type of organisation would you like to play with?</p>
            </div>
          </div>

          {/* 2 · Play with */}
          <div className={'david-screen oi-screen'+(sc('industry')?' active':'')} data-screen="industry">
            <div className="oi-head">
              <h3>Do you want to know how this software works?</h3>
              <p>Let me set up a demo for you.</p>
            </div>
            <div className="oi-industry-grid">
              {industryTiles.map(ind => (
                <button key={ind.key} type="button" className={'oi-industry-tile'+(selIndustry===ind.key?' selected':'')} onClick={() => pickIndustry(ind.key)}>
                  <span className="oi-industry-photo" style={{ backgroundImage: 'url('+ind.photo+')' }}>{selIndustry===ind.key && <span className="oi-tick"><Ico d={ICONS.check} size={13} sw={3} /></span>}</span>
                  <span className="oi-industry-label"><Ico d={INDUSTRY_ICONS[ind.key]} size={20} /><span>{ind.label}</span></span>
                </button>
              ))}
            </div>
            {!showAllIndustries ? (
              <button type="button" className="oi-link-btn" onClick={() => setShowAllIndustries(true)}>More industries</button>
            ) : (
              <div className="oi-chip-grid">
                {moreIndustries.map(ind => (
                  <button key={ind.key} type="button" className={'oi-chip'+(selIndustry===ind.key?' selected':'')} onClick={() => pickIndustry(ind.key)}><Ico d={INDUSTRY_ICONS[ind.key] || ICONS.briefcase} size={16} />{ind.label}</button>
                ))}
              </div>
            )}
          </div>

          {/* 3 · We create */}
          <div className={'david-screen oi-screen'+(sc('business-intro')?' active':'')} data-screen="business-intro">
            <div className="oi-head">
              <p>I&rsquo;ve created a fictional organisation for us to play with.</p>
            </div>
            {biz && (
              <div className="oi-biz-card">
                <div className="oi-biz-photo" style={{ backgroundImage: industryPhotoCss(sr.current.industry) }}></div>
                <div className="oi-biz-title">
                  <span className="oi-biz-icon"><Ico d={INDUSTRY_ICONS[sr.current.industry] || ICONS.store} size={26} /></span>
                  <div><strong>{biz.name}</strong><span>{biz.tagline}</span></div>
                </div>
                <div className="oi-biz-stats">
                  {biz.stats.map(([v,l],i) => (
                    <div key={i} className="oi-biz-stat"><Ico d={[ICONS.store, ICONS.people, ICONS.pin, ICONS.calendar][i]} size={20} /><b>{v}</b><span>{l}</span></div>
                  ))}
                </div>
                <p className="oi-biz-note">It&rsquo;s completely fictional, so we can look around, ask questions and mess around.<strong>We can&rsquo;t break anything.</strong></p>
                <div style={{ display:'flex', gap:10 }}>
                  <button type="button" className="oi-btn oi-btn-navy" style={{ flex:1 }} onClick={() => nav('role')}>Continue <Ico d={ICONS.arrow} size={16} sw={2} /></button>
                </div>
              </div>
            )}
          </div>

          {/* 4 · Choose role */}
          <div className={'david-screen oi-screen'+(sc('role')?' active':'')} data-screen="role">
            <div className="oi-head">
              <h3>Choose role</h3>
              <p>What role would you like to take at {biz?.name ? <strong className="oi-org-name">{biz.name}</strong> : 'your demo organisation'}?</p>
            </div>
            <div className="oi-role-grid">
              {roleOptions.map(pos => (
                <button key={pos} type="button" className={'oi-role'+(selRole===pos?' selected':'')} onClick={() => pickPosition(pos)}>{posLabel(sr.current.industry, pos)}</button>
              ))}
            </div>
          </div>

          {/* 5 · connecting */}
          <div className={'david-screen oi-screen oi-center'+(sc('connecting')?' active':'')} data-screen="connecting">
            <div className="oi-play-intro">
              <h3>Let&rsquo;s play &mdash; Welcome to My OI.</h3>
              <p>You&rsquo;re now in the full My OI experience, using <strong>{biz?.name || 'your demo organisation'}</strong>.</p>
            </div>
          </div>

          {/* 5 · My OI (Demo) */}
          <div className={'david-screen oi-chat-screen'+(sc('chat')?' active':'')} data-screen="chat">
            <div className="oi-shell">
              <nav className="oi-shell-side" aria-label="My OI sections">
                <img className="oi-shell-logo" src={IMAGES.logo} alt="" />
                {SHELL_NAV.map(([label, icon]) => <button type="button" key={label} className={'oi-shell-nav'+(shellTab===label?' active':'')} aria-current={shellTab===label ? 'page' : undefined} onClick={() => setShellTab(label)}><Ico d={icon} size={15} />{label}</button>)}
              </nav>
              {shellTab !== 'My OI' && (
                <div className="oi-shell-main">
                  <div className="oi-shell-top">
                    <label className="oi-shell-search"><Ico d={ICONS.search} size={14} /><input type="search" placeholder="Search or ask David about people, projects, meetings…" aria-label="Search or ask David" onKeyDown={e => { const v = (e.target as HTMLInputElement).value.trim(); if (e.key === 'Enter' && v) { (e.target as HTMLInputElement).value = ''; setShellTab('My OI'); sendChat(v); } }} /></label>
                    <span className="oi-shell-ico"><Ico d={ICONS.bell} size={16} /></span>
                    <span className="oi-shell-ico"><Ico d={ICONS.gear} size={16} /></span>
                    <span className="oi-shell-me">{userInitials}</span>
                  </div>
                  <ShellPage tab={shellTab} data={currentShellData()} />
                </div>
              )}
              {/* My OI stays mounted (hidden) while another section is open, so the chat and voice keep their state. */}
              <div className="oi-shell-main" hidden={shellTab !== 'My OI'}>
                <div className="oi-shell-top">
                  <label className="oi-shell-search"><Ico d={ICONS.search} size={14} /><input type="search" placeholder="Search or ask David about people, projects, meetings…" aria-label="Search or ask David" onKeyDown={e => { const v = (e.target as HTMLInputElement).value.trim(); if (e.key === 'Enter' && v) { (e.target as HTMLInputElement).value = ''; setShellTab('My OI'); sendChat(v); } }} /></label>
                  <span className="oi-shell-ico"><Ico d={ICONS.bell} size={16} /></span>
                  <span className="oi-shell-ico"><Ico d={ICONS.gear} size={16} /></span>
                  <span className="oi-shell-me">{userInitials}</span>
                </div>
                <div className="oi-david-card" style={{ backgroundImage: 'linear-gradient(100deg, rgba(11,30,63,.92) 0%, rgba(11,30,63,.7) 32%, rgba(11,30,63,.15) 62%, rgba(11,30,63,.35) 100%), '+industryPhotoCss(sr.current.industry) }}>
                  <img src={DAVID_PHOTO} alt="David, your Executive OI" />
                  <div className="oi-david-text">
                    <strong>David <span className="oi-online"><i></i>Online</span></strong>
                    <span>Your Executive OI &middot; {posLabel(sr.current.industry, sr.current.position)}</span>
                    <em>Think. Plan. Do. With you, always.</em>
                  </div>
                  <div className="oi-david-brand">{biz?.name}</div>
                </div>
                <div className="oi-prompts">
                  {quickPrompts.map(r => <button key={r.prompt} type="button" disabled={sr.current.usedResponses.has(r.prompt)} onClick={() => sendChat(r.prompt)}>{r.prompt}</button>)}
                </div>
                <div className="oi-chat-log" ref={chatLogRef}>
                  {chatMsgs.map(msg => msg.from==='thinking'
                    ? <div key={msg.id} className="david-msg from-david thinking"><span></span><span></span><span></span></div>
                    : <div key={msg.id} className={'david-msg from-'+msg.from}>{(msg as {text:string}).text}</div>
                  )}
                </div>
                <div className={'oi-voice'+(listening?' listening':'')}>
                  <span className="oi-wave">{Array.from({ length: 9 }).map((_,i) => <i key={i}></i>)}</span>
                  <button type="button" className={'oi-mic'+(!hasRecognition?' unsupported':'')} onClick={toggleMic} aria-label={listening ? 'Stop listening' : 'Speak to David'}><Ico d={ICONS.mic} size={20} sw={2} /></button>
                  <span className="oi-wave">{Array.from({ length: 9 }).map((_,i) => <i key={i}></i>)}</span>
                  <div className={'oi-voice-label'+(micMessage?' oi-voice-error':'')}>{micMessage || (listening ? 'David is listening…' : hasRecognition ? 'Tap the mic to talk to David' : 'Voice input not supported here — type below')}</div>
                </div>
                <div className={'oi-ask'+(askLocked?' locked':'')}>
                  <input type="text" ref={chatInputRef} disabled={askLocked} placeholder="Ask me anything…" onKeyDown={e => { if (e.key==='Enter') sendChat((e.target as HTMLInputElement).value); }} />
                  <button type="button" disabled={askLocked} onClick={() => sendChat(chatInputRef.current?.value || '')} aria-label="Send"><Ico d={ICONS.arrow} size={16} sw={2.2} /></button>
                </div>
                {continueVisible && <div className="oi-chat-next"><button className="david-continue-btn" type="button" onClick={startMoment}>I&rsquo;ve seen enough &mdash; what&rsquo;s next? &rarr;</button></div>}
              </div>
            </div>
          </div>

          {/* 6 · Imagine if */}
          <div className={'david-screen oi-screen oi-center'+(sc('moment')?' active':'')} data-screen="moment">
            <div className="oi-imagine">
              <div className="oi-head" style={{ marginBottom:16 }}><h3>Imagine&hellip;</h3><p>Now picture this working for your organisation.</p></div>
              <div className="oi-imagine-body">
                <div className="oi-imagine-lines">
                  {MOMENT_LINES.map((l,i) => <p key={i} className={'oi-line '+l.cls}>{l.t.replace('Copperleaf', biz?.name.split(' ')[0] || 'your organisation')}</p>)}
                </div>
              </div>
              <div className="oi-feature-photo" style={{ backgroundImage: 'linear-gradient(100deg, rgba(0,27,92,.88) 0%, rgba(0,27,92,.55) 48%, rgba(0,27,92,.15) 100%), '+industryPhotoCss(sr.current.industry) }}>
                <div className="oi-feature-rows">
                  {MOMENT_FEATURES.map(f => (
                    <div key={f.title} className="oi-feature-row"><span className="oi-feature-icon"><Ico d={ICONS[f.icon as keyof typeof ICONS]} size={18} /></span><div><strong>{f.title}</strong><span>{f.text}</span></div></div>
                  ))}
                </div>
                <div className="oi-infinity-banner"><span className="oi-feature-icon"><Ico d={ICONS.infinity} size={22} /></span><p>A workforce that understands your organisation, uses your knowledge and helps your people do more of what matters.</p></div>
              </div>
              <div className="oi-imagine-actions show" style={{ display:'flex', justifyContent:'flex-end', alignItems:'center', gap:10 }}>
                <button type="button" className="oi-btn oi-btn-blue" onClick={() => nav('offer')}>Show me what this could look like for my organisation <Ico d={ICONS.arrow} size={16} sw={2} /></button>
              </div>
            </div>
          </div>

          {/* 7 · Would you like me to come and work with you? */}
          <div className={'david-screen oi-screen'+(sc('offer')?' active':'')} data-screen="offer">
            <div className="oi-card oi-narrow">
              <h3 className="oi-card-title" style={{ textAlign:'center' }}>Would you like me to come and work with you?</h3>
              <p className="oi-card-sub" style={{ textAlign:'center' }}>First, let me get to know your organisation.</p>
              <p className="oi-offer-intro">I&rsquo;ll research your organisation, ask a few short questions and show you what I understand in a personalised Operational Intelligence Brief you can download and share.</p>
              <p className="oi-offer-intro">If you like what you see, you can then invite me to work with you for the next 7 days &mdash; <strong>FREE</strong> &mdash; so I can show you what I can actually do for you.</p>
              <div className="oi-howitworks">
                <div className="oi-howitworks-title">Here&rsquo;s how it works</div>
                {HOW_IT_WORKS.map((s,i) => (
                  <div key={s.title} className="oi-step-row">
                    <span className="oi-step-num">{i+1}</span>
                    <span className="oi-feature-icon"><Ico d={ICONS[s.icon as keyof typeof ICONS]} size={17} /></span>
                    <div><strong>{s.title}</strong><span>{s.text}</span></div>
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', gap:10, marginTop:14 }}>
                <button type="button" className="oi-btn oi-btn-blue" style={{ flex:1 }} onClick={() => { setOrgStage('form'); nav('company'); }}>Get to know my organisation <Ico d={ICONS.arrow} size={16} sw={2} /></button>
              </div>
            </div>
          </div>

          {/* 7b · Arrange a conversation (secondary entry point) */}
          <div className={'david-screen oi-screen'+(sc('arrange')?' active':'')} data-screen="arrange">
            <div className="oi-card oi-narrow oi-form">
              {!invite.sent ? (<>
                <h3 className="oi-card-title">Who should join us?</h3>
                <p className="oi-card-sub">I&rsquo;ll invite them to a short conversation so you can explore OI Workforce together.</p>
                <form onSubmit={e => { e.preventDefault(); if (invite.email.includes('@')) setInvite(v => ({ ...v, sent: true })); }}>
                  <label className="oi-field"><span>Their name</span><input type="text" value={invite.name} onChange={e => setInvite(v => ({ ...v, name: e.target.value }))} placeholder="e.g. Ama Mensah" /></label>
                  <label className="oi-field"><span>Their work email</span><input type="email" required value={invite.email} onChange={e => setInvite(v => ({ ...v, email: e.target.value }))} placeholder="name@company.com" /></label>
                  <button type="submit" className="oi-btn oi-btn-blue oi-btn-block" disabled={!invite.email.includes('@')}>Send invitation <Ico d={ICONS.arrow} size={16} sw={2} /></button>
                </form>
              </>) : (
                <div className="oi-sent">
                  <span className="oi-offer-icon"><Ico d={ICONS.mail} size={26} /></span>
                  <h3 className="oi-card-title">Invitation on its way</h3>
                  <p className="oi-card-sub">I&rsquo;ll be in touch with {invite.name.trim() || invite.email} to find a time that works. In the meantime, you can start the experience yourself.</p>
                  <button type="button" className="oi-btn oi-btn-blue oi-btn-block" onClick={() => { setOrgStage('form'); nav('company'); }}>Start my 7-Day Experience</button>
                  <button type="button" className="oi-link-btn" onClick={onClose}>Close for now</button>
                </div>
              )}
            </div>
          </div>

          {/* 8 · Tell us about your company */}
          <div className={'david-screen oi-screen'+(sc('company')?' active':'')} data-screen="company">
            <div className="oi-card oi-narrow oi-form">
              {orgStage === 'form' && (<>
                <h3 className="oi-card-title">Let me find your organisation.</h3>
                <p className="oi-card-sub">Tell me the name of your organisation and if possible, your website or work email. It will search and find publicly available information to build an initial understanding of your organisation.</p>
                <form className="oi-form-grid" onSubmit={e => { e.preventDefault(); startOrgSearch(); }}>
                  <label className="oi-row"><span>Organisation name</span><input type="text" value={company.company} disabled={company.none} onChange={e => setOrgName(e.target.value)} placeholder="Rockstone's Office" /></label>
                  <label className="oi-row"><span>Website <em>(optional)</em></span><input type="text" value={company.website} disabled={company.none} onChange={e => setCompany(c => ({ ...c, website: e.target.value }))} placeholder="https://yourcompany.com" /></label>
                  <label className="oi-row"><span>Work email <em>(optional)</em></span><input type="text" value={company.email} disabled={company.none} onChange={e => setCompany(c => ({ ...c, email: e.target.value }))} placeholder="name@yourcompany.com" /></label>
                  <label className="oi-row"><span>Country / Region</span>
                    <select value={company.country} onChange={e => setCompany(c => ({ ...c, country: e.target.value }))}><option value="">Select</option>{COUNTRY_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                  </label>
                  <label className="oi-check"><input type="checkbox" checked={company.none} onChange={e => setCompany(c => ({ ...c, none: e.target.checked }))} /><span>I don&rsquo;t have a company yet</span></label>
                  <button type="submit" className="oi-btn oi-btn-blue oi-btn-block" disabled={!company.none && !company.company.trim()}><Ico d={ICONS.search} size={16} sw={2} /> Find my organisation <Ico d={ICONS.arrow} size={16} sw={2} /></button>
                </form>
              </>)}
              {orgStage === 'searching' && (
                <div className="oi-searching">
                  <div className="oi-searching-top">
                    <p>Give me a moment&hellip; I&rsquo;m searching and gathering publicly available information about your organisation.</p>
                    <span className="oi-searching-icon"><Ico d={ICONS.search} size={18} sw={2} /></span>
                  </div>
                  <div className="david-loading-track"><div className="david-loading-fill" style={{ width:orgPct+'%' }}></div></div>
                </div>
              )}
              {orgStage === 'pick' && (<>
                <h3 className="oi-card-title">{orgResults.length === 1 ? 'I found this website.' : 'I found '+orgResults.length+' websites.'}</h3>
                <p className="oi-card-sub">Which one is {company.company.trim()}?</p>
                {/* Laid out like a Google Business listing: logo, name, category, address, phone, Website / Directions. */}
                <div className="oi-org-results">
                  {orgResults.map(r => (
                    <div key={r.host} role="button" tabIndex={0} className="oi-org-result" onClick={() => pickOrgResult(r)} onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickOrgResult(r); } }}>
                      <div className="oi-org-result-main">
                        <span className="oi-org-result-logo"><img src={'https://www.google.com/s2/favicons?sz=64&domain=' + r.host} alt="" /></span>
                        <div className="oi-org-result-text">
                          <strong>{r.title}</strong>
                          <span className="oi-org-result-meta">{[r.category, r.host].filter(Boolean).join(' · ')}</span>
                          {r.address && <span className="oi-org-result-row"><Ico d={ICONS.pin} size={13} />{r.address}</span>}
                          {r.phone && <span className="oi-org-result-row"><Ico d={ICONS.phone} size={13} />{r.phone}</span>}
                          {r.snippet && <span className="oi-org-result-desc">{r.snippet}</span>}
                        </div>
                      </div>
                      <div className="oi-org-result-actions">
                        <a href={r.link} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}><Ico d={ICONS.link} size={13} />Website</a>
                        <a href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.title + (r.address ? ', ' + r.address : company.country ? ', ' + company.country : ''))} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}><Ico d={ICONS.directions} size={13} />Directions</a>
                        <span className="oi-org-result-pick">This is us<Ico d={ICONS.arrow} size={13} sw={2} /></span>
                      </div>
                    </div>
                  ))}
                </div>
              </>)}
              {orgStage === 'none' && (<>
                <h3 className="oi-card-title">I couldn&rsquo;t find a website.</h3>
                <p className="oi-card-sub">I searched for &ldquo;{company.company.trim()}&rdquo; but found no matching website. Check the name, or add your website or work email, and try again.</p>
                <button type="button" className="oi-btn oi-btn-blue oi-btn-block" onClick={orgTryAgain}>Try again</button>
              </>)}
              {orgStage === 'found' && (<>
                <h3 className="oi-card-title">I think I&rsquo;ve found you.</h3>
                {/* Only what was really found on the organisation's website or the web; anything unknown is left out, never guessed. */}
                <div className="oi-found-card">
                  <div className="oi-found-photo-col">
                    {/* The organisation's own logo from its website; its initials if it has none (or it won't load). */}
                    <div className="oi-found-logo">
                      {orgProfile?.logo && orgProfile.logo !== failedLogo
                        ? <img src={orgProfile.logo} alt={(orgProfile.name || futureOrgName) + ' logo'} referrerPolicy="no-referrer" onError={() => setFailedLogo(orgProfile.logo)} />
                        : <b>{initialsOf(orgProfile?.name || futureOrgName)}</b>}
                    </div>
                    <span>{(orgProfile?.name || futureOrgName).toUpperCase()}</span>
                  </div>
                  <div className="oi-found-info">
                    <strong>{orgProfile?.name || futureOrgName}</strong>
                    {orgProfile?.category && <span className="oi-found-meta">{orgProfile.category}</span>}
                    {orgProfile?.address && <div className="oi-found-row"><Ico d={ICONS.pin} size={14} /><span>{orgProfile.address}</span></div>}
                    {orgProfile?.phone && <div className="oi-found-row"><Ico d={ICONS.phone} size={14} /><a href={'tel:' + orgProfile.phone.replace(/[^\d+]/g, '')}>{orgProfile.phone}</a></div>}
                    {orgProfile?.email && <div className="oi-found-row"><Ico d={ICONS.mail} size={14} /><a href={'mailto:' + orgProfile.email}>{orgProfile.email}</a></div>}
                    {orgProfile?.website && <div className="oi-found-row"><Ico d={ICONS.link} size={14} /><a href={orgProfile.website} target="_blank" rel="noopener noreferrer">{orgProfile.host}</a></div>}
                    <p className="oi-found-desc">{orgProfile
                      ? orgProfile.description || (orgProfile.sources.length ? '' : 'I couldn’t read any details from ' + orgProfile.host + '. You can still carry on, and we’ll fill them in together.')
                      : 'A new organisation. We’ll build its profile together as we go.'}</p>
                  </div>
                  {orgProfile && Object.keys(orgProfile.socials).some(n => SOURCE_LOGOS[n]) && (
                    <div className="oi-found-also-col">
                      <div className="oi-found-also">Also found</div>
                      <div className="oi-found-tags">
                        {Object.entries(orgProfile.socials).filter(([n]) => SOURCE_LOGOS[n]).map(([n, href]) => <a key={n} className="oi-chip-sm" href={href} target="_blank" rel="noopener noreferrer"><SourceLogo name={n} />{n}</a>)}
                      </div>
                    </div>
                  )}
                </div>
                <p className="oi-found-q">Is this your organisation?</p>
                <button type="button" className="oi-btn oi-btn-blue oi-btn-block" onClick={submitCompany}>Yes, that&rsquo;s us</button>
              </>)}
            </div>
          </div>

          {/* 9 · Whilst I'm getting to know your company */}
          <div className={'david-screen oi-screen'+(sc('discovery')?' active':'')} data-screen="discovery">
            {currentDiscQ && (
              // Re-mounts per question so each one animates in; options come one by one (quicker steps when there are many).
              <div className="oi-card oi-narrow" key={discIdx} style={{ '--oi-n': currentDiscQ.freeText ? 1 : currentDiscQ.options.length, '--oi-step': currentDiscQ.freeText ? '0s' : currentDiscQ.options.length > 12 ? '.06s' : '.14s' } as CSSProperties}>
                <p className="oi-q-intro">{discIdx === 0 ? <>Whilst I&rsquo;m getting to know your company, let me ask you&hellip;</> : 'A few quick questions so I can prepare for you.'}</p>
                <div className="oi-q-row">
                  <div className="oi-q-bubble">
                    <div className="oi-q-count">Question {discIdx+1} of {sr.current.activeQuestions.length}</div>
                    <h3 className="oi-q-text">{currentDiscQ.text}</h3>
                    <p className="oi-q-hint">{currentDiscQ.freeText ? 'Optional, but every detail helps me prepare for you.' : currentDiscQ.multi ? 'You can select a few, or tell me in your own words.' : 'Choose the option that fits best.'}</p>
                  </div>
                </div>
                {DISCOVERY_WHY[currentDiscQ.key] && <p className="oi-q-why"><Ico d={ICONS.lightbulb} size={16} /><span><b>Why I&rsquo;m asking:</b> {DISCOVERY_WHY[currentDiscQ.key]}</span></p>}
                {currentDiscQ.freeText ? (
                  <div>
                    <textarea className="oi-other-input oi-textarea" placeholder={currentDiscQ.placeholder} maxLength={500} value={otherText} onChange={e => setOtherText(e.target.value)} rows={5} />
                    <div className="oi-char-count">{otherText.length}/500</div>
                  </div>
                ) : currentDiscQ.key === 'tools' ? (<>
                  <div className="oi-opt-grid oi-opt-grid-icons">
                    {currentDiscQ.options.filter(o => o!==OTHER_OPTION && o!=="We don't use many tools yet").map((opt, i) => {
                      const on = discSel.includes(opt);
                      return (
                        <button key={opt} type="button" style={{ '--oi-i': i } as CSSProperties} className={'oi-opt oi-opt-icon-btn'+(on?' selected':'')} aria-pressed={on} onClick={() => toggleDisc(opt)}>
                          {on ? <span className="oi-opt-check"><Ico d={ICONS.check} size={13} sw={3} /></span> : <span className="oi-opt-logo"><BrandLogo name={opt} /></span>}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="oi-opt-grid">
                    {[OTHER_OPTION, "We don't use many tools yet"].map((opt, i) => {
                      const on = discSel.includes(opt);
                      return (
                        <button key={opt} type="button" style={{ '--oi-i': currentDiscQ.options.length - 2 + i } as CSSProperties} className={'oi-opt wide'+(on?' selected':'')} aria-pressed={on} onClick={() => toggleDisc(opt)}>
                          {on ? <span className="oi-opt-check"><Ico d={ICONS.check} size={13} sw={3} /></span> : <span className="oi-opt-icon"><Ico d={TOOL_ICONS[opt]} size={20} /></span>}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {discSel.includes(OTHER_OPTION) && <input className="oi-other-input" type="text" placeholder="Tell me more…" value={otherText} onChange={e => setOtherText(e.target.value)} autoFocus />}
                </>) : (<>
                  <div className={'oi-opt-grid'+(currentDiscQ.key==='whoUses'?' oi-opt-grid-photo':'')}>
                    {currentDiscQ.options.map((opt, i) => {
                      const on = discSel.includes(opt);
                      const photos = currentDiscQ.key === 'whoUses' ? WHOUSES_PHOTOS[opt] : undefined;
                      const icon = currentDiscQ.key === 'goals' ? GOALS_ICONS[opt] : QUESTION_ICONS[opt] || '';
                      return (
                        <button key={opt} type="button" style={{ '--oi-i': i } as CSSProperties} className={'oi-opt'+(on?' selected':'')+(opt===OTHER_OPTION && (currentDiscQ.options.length-1) % 2 === 0 ? ' wide' : '') /* Other fills the empty slot beside an odd last option */+(photos?' oi-opt-photo-btn':'')} aria-pressed={on} onClick={() => toggleDisc(opt)}>
                          {on ? <span className="oi-opt-check"><Ico d={ICONS.check} size={13} sw={3} /></span>
                            : photos ? <span className={'oi-opt-photos n'+photos.length}>{photos.map(p => <span key={p} className="oi-opt-photo" style={{ backgroundImage:'url('+p+')' }}></span>)}</span>
                            : currentDiscQ.key === 'whoUses' ? <span className="oi-opt-icon"><Ico d={ICONS.people} size={20} /></span>
                            : icon ? <span className="oi-opt-icon"><Ico d={icon} size={20} /></span> : <span className="oi-opt-dot"></span>}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {discSel.includes(OTHER_OPTION) && <input className="oi-other-input" type="text" placeholder="Tell me more…" value={otherText} onChange={e => setOtherText(e.target.value)} autoFocus />}
                </>)}
                <div className="oi-q-actions">
                  <p className="oi-q-privacy"><Ico d={ICONS.shield} size={14} /> Your answers stay private and are only used to prepare your Operational Intelligence Brief.</p>
                  <button type="button" className="oi-btn oi-btn-blue" disabled={!currentDiscQ.freeText && (discSel.length===0 || discNeedsOther)} onClick={confirmDisc}>{discIdx === sr.current.activeQuestions.length-1 ? 'Continue' : 'Next'} <Ico d={ICONS.arrow} size={16} sw={2} /></button>
                </div>
              </div>
            )}
          </div>

          {/* 10 · What I understand about your company */}
          <div className={'david-screen oi-screen'+(sc('report')?' active':'')} data-screen="report">
            {crData && (
              <div className="david-wizard" style={{ maxWidth:680 }}>
                <div className="oi-brief-head">
                  <div>
                    <div className="david-eyebrow">Your Operational Intelligence Brief</div>
                    <p className="oi-brief-head-sub">Here is what I understand about your organisation.</p>
                  </div>
                  <button type="button" className="oi-link-btn oi-edit-details" onClick={() => { setOrgStage('found'); nav('company'); }}><Ico d={ICONS.gear} size={13} sw={2} /> Edit details</button>
                </div>
                <div className="oi-brief">
                  <div className="oi-brief-text">
                    <p>I&rsquo;ve combined what you told me with publicly available information to create an initial Operational Intelligence Brief about your organisation.</p>
                    <p>You can review it below.</p>
                  </div>
                  {/* The organisation found in step 8: its website's own picture (industry photo underneath in case it won't load) and its logo. */}
                  <div className="oi-brief-photo" style={{ backgroundImage: (orgProfile?.image ? 'url("'+orgProfile.image+'"), ' : '')+industryPhotoCss(crData.industry) }}>
                    {orgProfile?.logo && orgProfile.logo !== failedLogo && <span className="oi-brief-logo"><img src={orgProfile.logo} alt={crData.company+' logo'} referrerPolicy="no-referrer" onError={() => setFailedLogo(orgProfile.logo)} /></span>}
                    <span>{crData.company}</span>
                    <em>{crData.industry} &middot; {crData.country}{company.size ? ' · '+company.size+' people' : ''}</em>
                  </div>
                </div>
                <div className="oi-brief-grid">
                  {BRIEF_CARDS.map((c,i) => (
                    <div key={c.title} className="oi-brief-card">
                      <span className="oi-brief-card-icon" style={{ background:BRIEF_COLORS[i % BRIEF_COLORS.length] }}><Ico d={ICONS[c.icon as keyof typeof ICONS]} size={16} sw={2} /></span>
                      <strong>{c.title}</strong>
                      <span>{c.text}</span>
                    </div>
                  ))}
                </div>
                {/* The later sections live inside step 10, one after another in the scroll. */}
                <section className="oi-report-part" data-screen="what-happened">
                  <div className="oi-card">
                    <h3 className="oi-card-title">What happened during your 7-day Experience?</h3>
                    <p className="oi-wh-intro">Over the past 7 days, I&rsquo;ve been learning from your organisation, completing real work and connecting your information.</p>
                    <p className="oi-wh-lead">Here&rsquo;s what I&rsquo;ve done so far.</p>
                    <div className="oi-stat-toolbar"><span>Show: Last 7 days &#9662;</span><span>{sevenDayRange()}</span></div>
                    <div className="oi-stat-grid">
                      {EXPERIENCE_STATS.map((s,i) => (
                        <div key={s.label} className="oi-stat-tile"><span className="oi-feature-icon" style={{ background:BRIEF_COLORS[i % BRIEF_COLORS.length], color:'#fff' }}><Ico d={ICONS[s.icon as keyof typeof ICONS]} size={18} /></span><strong>{s.value}</strong><span className="oi-stat-label">{s.label}</span><span className="oi-stat-text">{s.text}</span></div>
                      ))}
                    </div>
                  </div>
                </section>

                <section className="oi-report-part" data-screen="benefits">
                  <div className="oi-card">
                    <h3 className="oi-card-title">The benefits for your organisation</h3>
                    <p className="oi-wh-intro">Here&rsquo;s where OI is already making a difference, and where it can take you next.</p>
                    <div className="oi-value-grid">
                      {OI_BENEFITS.map((b, i) => (
                        <div key={b.title} className="oi-value-card oi-benefit-card">
                          <span className="oi-feature-icon" style={{ background:BRIEF_COLORS[i % BRIEF_COLORS.length], color:'#fff' }}><Ico d={ICONS[b.icon as keyof typeof ICONS]} size={18} /></span>
                          <span>{b.title}</span>
                          <em>{b.text}</em>
                          <ul>{b.points.map(pt => <li key={pt}>{pt}</li>)}</ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                <section className="oi-report-part" data-screen="build-workforce">
                  <div className="david-eyebrow">Your Recommended Workforce&trade;</div>
                  <div className="david-wizard-q">Based on our chat, here&rsquo;s the OI Workforce I&rsquo;d recommend — built around what you told me matters: {answerText(sr.current.orgAnswers,'goals','your top priorities')}.</div>
                  <div className="oi-wf-list">
                    {workforceSelection.map(name => {
                      const p = WORKFORCE_LIBRARY[name]; if (!p) return null;
                      const initials = name.split(' ').map(x=>x[0]).join(''); const photo = CONSULTANT_PHOTOS[name];
                      return (
                        <div key={name} className="david-workforce-card">
                          {photo ? <img className="wf-avatar" src={photo} alt={name} /> : <div className="wf-avatar" style={{ background:p.color, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontFamily:'Manrope,sans-serif', fontWeight:700, fontSize:13 }}>{initials}</div>}
                          <div className="wf-text"><span className="wf-role">{p.title}</span><strong>{name}</strong><p>{p.reason}</p><div className="wf-value"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>{valueLineFor(name)}</div></div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <div className="oi-report-cta">
                  <button type="button" className="oi-btn oi-btn-blue oi-btn-block" onClick={startLoading}>Employ my OI Workforce <Ico d={ICONS.arrow} size={16} sw={2} /></button>
                </div>
              </div>
            )}
          </div>

          {/* 10 · full report */}
          <div className={'david-screen oi-screen oi-tint'+(sc('capacity-report')?' active':'')} data-screen="capacity-report">
            {crData && (
              <div className="cr-paper">
                <div className="cr-paper-head"><div className="cr-paper-logo"><span className="cr-logo-mark">OI</span><span className="cr-logo-word">Hyphen OI Workforce</span></div><div className="cr-paper-tag">Confidential &middot; Prepared for {crData.company}</div></div>
                <div className="david-eyebrow">An Operational Intelligence Brief</div>
                <div className="david-wizard-q">What I understand about {crData.company}, and how OI Workforce can help.</div>
                <div className="cr-paper-section-label">Executive Summary</div>
                <div className="cr-summary-box" style={{ marginBottom:22 }}>{crData.summary}</div>
                <div className="cr-paper-section-label">Capacity Drivers</div>
                <div className="cr-drivers-grid" style={{ marginBottom:26 }} dangerouslySetInnerHTML={{ __html: crData.driversHTML }} />
                <div className="cr-paper-section-label">Findings &amp; Recommendations</div>
                <div dangerouslySetInnerHTML={{ __html: crData.findingsHTML }} />
                <div className="cr-paper-footer"><span>Generated by OI Workforce &middot; {crData.date} &middot; Illustrative demo data</span></div>
              </div>
            )}
            <div className="cr-paper-actions">
              <button type="button" className="oi-btn oi-btn-outline" onClick={() => window.print()}><Ico d={ICONS.download} size={17} sw={2} /> Download PDF</button>
              <button type="button" className="oi-btn oi-btn-blue" onClick={startLoading}>Continue <Ico d={ICONS.arrow} size={16} sw={2} /></button>
            </div>
          </div>

          {/* Next steps · loading */}
          <div className={'david-screen oi-screen oi-center'+(sc('loading')?' active':'')} data-screen="loading">
            {reg.status === 'error' ? (
              <div className="oi-card oi-narrow oi-reg-error" role="alert">
                <h3 className="oi-card-title">I couldn&rsquo;t create your account.</h3>
                <p className="oi-card-sub">{reg.message}</p>
                <div style={{ display:'flex', gap:10 }}>
                  <button type="button" className="oi-btn oi-btn-navy" style={{ flex:1 }} onClick={() => nav('report')}>Back</button>
                  <button type="button" className="oi-btn oi-btn-blue" style={{ flex:1 }} onClick={startLoading}>Try again</button>
                </div>
              </div>
            ) : (
              <div className="david-loading">
                <div className="david-loading-line">{loadingLine}</div>
                <div className="david-loading-track"><div className="david-loading-fill" style={{ width:loadingPct+'%' }}></div></div>
              </div>
            )}
          </div>

          {/* 11 · Let's start working together */}
          <div className={'david-screen oi-screen'+(sc('welcome')?' active':'')} data-screen="welcome">
            <div className="oi-card oi-narrow">
              <h3 className="oi-card-title">Let&rsquo;s start working together</h3>
              <p className="oi-card-sub">Great! Your OI Workforce is ready to go.</p>
              {reg.result && (
                <div className="oi-account">
                  <div className="oi-account-title">Your account &middot; {reg.result.organisation.name}</div>
                  <div className="oi-account-row"><span>Email</span><strong>{reg.result.user.email}</strong></div>
                  <div className="oi-account-row"><span>Password</span><strong className="oi-account-pass">{sr.current.password}</strong>
                    <button type="button" className="oi-link-btn" onClick={() => { try { navigator.clipboard.writeText(sr.current.password); } catch {} }}>Copy</button></div>
                  <p className="oi-account-note">Save this password now. Your {reg.result.trial_days}-day free trial runs until {new Date(reg.result.trial_ends_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
                </div>
              )}
              <ul className="oi-check-list">
                {WELCOME_CHECKLIST.map((t,i) => <li key={t}><CheckDot i={i} />{t}</li>)}
              </ul>
              <div className="oi-howitworks">
                <div className="oi-howitworks-title">What happens next?</div>
                <div className="oi-timeline">
                  {WELCOME_TIMELINE.map(row => (
                    <div key={row.when} className="oi-timeline-row"><span className="oi-timeline-when">{row.when}</span><span className="oi-timeline-text">{row.text}</span></div>
                  ))}
                </div>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button type="button" className="oi-btn oi-btn-blue" style={{ flex:1 }} onClick={() => window.location.assign(reg.result ? oiAppLink(reg.result.user.email, sr.current.password) : OI_APP_URL)}>Complete and start <Ico d={ICONS.arrow} size={16} sw={2} /></button>
              </div>
            </div>
          </div>

          {/* Next steps · personalise */}
          <div className={'david-screen oi-screen'+(sc('personalise')?' active':'')} data-screen="personalise">
            <div className="david-wizard" style={{ maxWidth:480 }}>
              <div className="david-wizard-q">Want to make me feel more like yours? Entirely optional.</div>
              <div className="david-wizard-q" style={{ fontSize:14, marginTop:4 }}>Would you like me to be a female Personal OI Assistant instead?</div>
              <div className="david-wizard-options">
                <button type="button" className={voiceGender==='female'?'selected':''} onClick={() => { setVoiceGender('female'); setShowAvatarSection(true); speak('Hi, this is how I\'ll sound from now on.'); }}>Yes, switch to a female voice</button>
                <button type="button" className={voiceGender==='male'?'selected':''} onClick={() => { setVoiceGender('male'); setShowAvatarSection(true); speak('Sure, I\'ll keep this voice.'); }}>No, keep this voice</button>
              </div>
              {showAvatarSection && (
                <div style={{ marginTop:20 }}>
                  <div className="david-wizard-q" style={{ fontSize:14 }}>Pick an avatar to go with the voice.</div>
                  <div className="david-avatar-picker">
                    <div className="david-avatar-preview">{avatarPhotoSel ? <img src={avatarPhotoSel} alt="Your Personal OI avatar" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block', borderRadius:'50%' }} /> : 'OI'}</div>
                    <div className="david-avatar-suggestions">
                      {AVATAR_NAMES.map(name => { const photo=CONSULTANT_PHOTOS[name]; if (!photo) return null; return <button key={name} type="button" className={avatarPhotoSel===photo?'selected':''} style={{ padding:0, overflow:'hidden' }} aria-label="Choose this avatar" onClick={() => setAvatarPhotoSel(photo)}><img src={photo} alt="Avatar option" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} /></button>; })}
                    </div>
                  </div>
                </div>
              )}
              <div className="david-wizard-q" style={{ marginTop:18, fontSize:14 }}>What would you like to call me?</div>
              <input type="text" placeholder="Give me a name, if you'd like" value={personalName} onChange={e => setPersonalName(e.target.value)} />
              <div className="david-wizard-q" style={{ marginTop:16, fontSize:14 }}>How should I talk to you?</div>
              <div className="david-wizard-options">
                <button type="button" className={personalStyle==='Direct and concise'?'selected':''} onClick={() => setPersonalStyle('Direct and concise')}>Direct and concise</button>
                <button type="button" className={personalStyle==='Warm and detailed'?'selected':''} onClick={() => setPersonalStyle('Warm and detailed')}>Warm and detailed</button>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button className="oi-btn oi-btn-blue" style={{ flex:1 }} type="button" onClick={onClose}>Take me to My OI</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
