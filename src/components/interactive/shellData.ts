// Step 5 demo My OI: the data behind Command Centre, Projects, Work, Documents, People, Meetings and Knowledge Bank.
// Built from what we really know at this point: the visitor's name and role, the industry and demo organisation they
// picked (and where it is), and today's date and time. The organisation's profile (departments, services, processes,
// values, objective) comes from src/data/demoOrganisations.ts; tasks, files and meetings are that industry's typical work.
import { DEMO_ORGANISATIONS, type DemoOrganisation } from '../../data/demoOrganisations';

type Industry = {
  roles: string[];        // 5 team members' roles
  projects: string[];     // 5
  tasks: string[];        // 7
  docs: string[];         // 5 files (extension decides the icon)
  folder: string;         // 1 shared folder
  meetings: string[];     // 4, in time order
  kb: [string, string][]; // 6 knowledge categories [name, icon key]
  articles: string[];     // 4 recently updated
  kpi: [string, string];  // industry measure [value, label]
};

const IND: Record<string, Industry> = {
  Banking: {
    roles: ['Head of Retail Banking', 'Chief Risk Officer', 'Branch Manager', 'Compliance Manager', 'Finance Controller'],
    projects: ['Branch Network Review', 'Digital Onboarding Launch', 'Loan Book Quality Programme', 'Regulatory Reporting Upgrade', 'Customer Complaints Reduction'],
    tasks: ['Review this week’s large-exposure report', 'Approve the revised lending policy', 'Prepare the ALCO pack', 'Chase overdue KYC refreshes', 'Summarise branch footfall trends', 'Reconcile suspense accounts', 'Send the monthly risk dashboard'],
    docs: ['Lending Policy v4.docx', 'ALCO Pack – This Month.pptx', 'Liquidity Report.xlsx', 'Regulator Correspondence.pdf', 'Branch Performance.xlsx'],
    folder: 'Credit Committee Papers',
    meetings: ['Morning risk huddle', 'Credit committee', 'Branch managers call', 'Complaints review'],
    kb: [['Lending', 'coins'], ['Compliance', 'shield'], ['Branch operations', 'target'], ['Products', 'book'], ['Customer service', 'phone'], ['People & HR', 'people']],
    articles: ['How to escalate a suspicious transaction', 'Loan approval limits by grade', 'Opening an account for a new business customer', 'Handling a vulnerable customer'],
    kpi: ['£48.2m', 'Loans under review'],
  },
  FMCG: {
    roles: ['Head of Sales', 'Supply Chain Manager', 'Marketing Manager', 'Plant Manager', 'Finance Manager'],
    projects: ['New Product Launch – Citrus Range', 'Distributor Network Expansion', 'Warehouse Optimisation', 'Packaging Cost Reduction', 'Trade Promotion Review'],
    tasks: ['Confirm next month’s production plan', 'Review distributor stock levels', 'Approve the promotion calendar', 'Chase the late raw material delivery', 'Summarise last week’s sell-out data', 'Update the price list', 'Send the weekly sales report'],
    docs: ['Sales Forecast Q1.xlsx', 'Launch Plan – Citrus Range.pptx', 'Distributor Agreement.pdf', 'Promotion Calendar.xlsx', 'Quality Audit Findings.docx'],
    folder: 'Product Specifications',
    meetings: ['Sales stand-up', 'S&OP planning meeting', 'Distributor review', 'Marketing check-in'],
    kb: [['Products', 'book'], ['Supply chain', 'target'], ['Quality', 'shield'], ['Pricing', 'coins'], ['Distributors', 'phone'], ['People & HR', 'people']],
    articles: ['How we onboard a new distributor', 'Product recall procedure', 'Promotion approval process', 'Month-end stock count'],
    kpi: ['96%', 'Order fill rate'],
  },
  Restaurants: {
    roles: ['Operations Director', 'Head Chef', 'Restaurant Manager', 'Procurement Manager', 'Finance Manager'],
    projects: ['Festive Menu Launch', 'Food Cost Reduction', 'Customer Loyalty Programme', 'Private Dining Packages', 'New Employee Training Programme'],
    tasks: ['Approve this week’s staff rotas', 'Review food costs against the menu', 'Confirm tonight’s private dining bookings', 'Chase the vegetable supplier invoice', 'Summarise customer feedback from the weekend', 'Update the chef-special menu card', 'Record and send daily sales'],
    docs: ['Menu Costings.xlsx', 'Festive Menu & Offers Plan.pptx', 'Supplier Contract – Vegetables & Dairy.pdf', 'Food Safety Audit.docx', 'Daily Sales Record.xlsx'],
    folder: 'Recipes & Allergens',
    meetings: ['Pre-service briefing', 'Menu tasting', 'Site managers call', 'Supplier review'],
    kb: [['Recipes', 'book'], ['Food safety', 'shield'], ['Service standards', 'target'], ['Suppliers', 'coins'], ['Guest care', 'phone'], ['People & HR', 'people']],
    articles: ['Allergen handling at the pass', 'Opening and closing checklist', 'Handling a guest complaint', 'Stock take procedure'],
    kpi: ['1,240', 'Covers this week'],
  },
  Insurance: {
    roles: ['Head of Underwriting', 'Claims Manager', 'Broker Relationship Manager', 'Compliance Manager', 'Finance Manager'],
    projects: ['Claims Handling Transformation', 'Broker Portal Launch', 'Pricing Model Refresh', 'Fraud Detection Programme', 'Renewals Retention Drive'],
    tasks: ['Review claims over the authority limit', 'Approve the renewal pricing changes', 'Prepare the broker performance pack', 'Chase outstanding loss adjuster reports', 'Summarise this month’s complaints', 'Update the underwriting guidelines', 'Send the weekly claims dashboard'],
    docs: ['Underwriting Guidelines.docx', 'Claims MI – This Month.xlsx', 'Broker Agreement.pdf', 'Pricing Review.pptx', 'Reinsurance Summary.xlsx'],
    folder: 'Policy Wordings',
    meetings: ['Claims huddle', 'Underwriting committee', 'Broker review', 'Fraud panel'],
    kb: [['Underwriting', 'shield'], ['Claims', 'target'], ['Products', 'book'], ['Pricing', 'coins'], ['Brokers', 'phone'], ['People & HR', 'people']],
    articles: ['Claims authority limits', 'Spotting a potentially fraudulent claim', 'Renewal process for commercial lines', 'Complaint handling timescales'],
    kpi: ['184', 'Open claims'],
  },
  Construction: {
    roles: ['Projects Director', 'Site Manager', 'Quantity Surveyor', 'Health & Safety Manager', 'Commercial Manager'],
    projects: ['City Centre Office Block', 'Riverside Housing Phase 2', 'Bridge Refurbishment', 'School Extension', 'Depot Consolidation'],
    tasks: ['Review this week’s site safety reports', 'Approve the variation for Phase 2', 'Prepare the monthly valuation', 'Chase the steel delivery date', 'Summarise subcontractor progress', 'Update the programme of works', 'Send the client progress report'],
    docs: ['Programme of Works.xlsx', 'Monthly Valuation.xlsx', 'Subcontract – Groundworks.pdf', 'Site Safety Audit.docx', 'Client Progress Report.pptx'],
    folder: 'Drawings & Specifications',
    meetings: ['Site start-up briefing', 'Client progress meeting', 'Subcontractor coordination', 'Safety review'],
    kb: [['Health & safety', 'shield'], ['Site procedures', 'target'], ['Commercial', 'coins'], ['Design standards', 'book'], ['Clients', 'phone'], ['People & HR', 'people']],
    articles: ['Permit to work procedure', 'Raising a variation', 'Near-miss reporting', 'Site induction checklist'],
    kpi: ['6', 'Live sites'],
  },
  Manufacturing: {
    roles: ['Operations Manager', 'Production Supervisor', 'Quality Manager', 'Maintenance Engineer', 'Finance Manager'],
    projects: ['Line 2 Efficiency Programme', 'New Mould Installation', 'Scrap Reduction', 'Preventive Maintenance Rollout', 'Customer Quality Audit'],
    tasks: ['Review yesterday’s downtime report', 'Approve the resin purchase order', 'Prepare the weekly OEE summary', 'Chase the spare parts delivery', 'Summarise last week’s customer complaints', 'Update the production schedule', 'Send the daily output report'],
    docs: ['Production Schedule.xlsx', 'OEE Report – This Week.xlsx', 'Customer Specification.pdf', 'Quality Audit Findings.docx', 'Maintenance Plan.pptx'],
    folder: 'Standard Operating Procedures',
    meetings: ['Production stand-up', 'Quality review', 'Maintenance planning', 'Customer call'],
    kb: [['Production', 'target'], ['Quality', 'shield'], ['Maintenance', 'book'], ['Purchasing', 'coins'], ['Customers', 'phone'], ['People & HR', 'people']],
    articles: ['Machine changeover procedure', 'Handling a non-conformance', 'Lock-out tag-out', 'Shift handover checklist'],
    kpi: ['82%', 'Line efficiency (OEE)'],
  },
  Healthcare: {
    roles: ['Medical Director', 'Head of Nursing', 'Practice Manager', 'Clinical Governance Lead', 'Finance Manager'],
    projects: ['Patient Waiting Time Reduction', 'New Clinic Opening', 'Electronic Records Upgrade', 'Staff Wellbeing Programme', 'Infection Control Audit'],
    tasks: ['Review today’s clinic capacity', 'Approve the locum cover request', 'Prepare the clinical governance report', 'Chase outstanding test results', 'Summarise patient feedback', 'Update the rota for next week', 'Send the weekly activity report'],
    docs: ['Clinic Capacity Plan.xlsx', 'Governance Report.pptx', 'Supplier Contract – Diagnostics.pdf', 'Infection Control Audit.docx', 'Patient Feedback Summary.xlsx'],
    folder: 'Clinical Policies',
    meetings: ['Morning safety huddle', 'Clinical governance meeting', 'Department heads call', 'Patient experience review'],
    kb: [['Clinical policies', 'shield'], ['Patient care', 'target'], ['Procedures', 'book'], ['Finance', 'coins'], ['Patient contact', 'phone'], ['People & HR', 'people']],
    articles: ['Escalating a deteriorating patient', 'Consent procedure', 'Handling a patient complaint', 'Medicines management'],
    kpi: ['312', 'Appointments today'],
  },
  Legal: {
    roles: ['Managing Partner', 'Head of Litigation', 'Senior Associate', 'Practice Manager', 'Finance Manager'],
    projects: ['Case Management System Rollout', 'Client Onboarding Review', 'Billing Recovery Programme', 'Knowledge Base Refresh', 'Regulatory Compliance Review'],
    tasks: ['Review this week’s court deadlines', 'Approve the engagement letter for a new client', 'Prepare the WIP and billing report', 'Chase unpaid invoices over 60 days', 'Summarise new matters this month', 'Update conflict-check records', 'Send the partners’ weekly update'],
    docs: ['Engagement Letter Template.docx', 'WIP & Billing Report.xlsx', 'Counsel Opinion.pdf', 'Matter Plan.docx', 'Partners Meeting Pack.pptx'],
    folder: 'Precedents',
    meetings: ['Partners’ briefing', 'Case strategy review', 'Client call', 'Billing review'],
    kb: [['Precedents', 'book'], ['Compliance', 'shield'], ['Procedures', 'target'], ['Billing', 'coins'], ['Clients', 'phone'], ['People & HR', 'people']],
    articles: ['Running a conflict check', 'Client due diligence steps', 'Time recording rules', 'Filing deadlines by court'],
    kpi: ['87', 'Open matters'],
  },
  Retail: {
    roles: ['Head of Retail Operations', 'Store Manager', 'Buying Manager', 'E-commerce Manager', 'Finance Manager'],
    projects: ['Store Refit Programme', 'Online Store Relaunch', 'Stock Accuracy Programme', 'Loyalty Scheme Launch', 'Seasonal Range Planning'],
    tasks: ['Review weekend sales by store', 'Approve the markdown plan', 'Prepare the range review', 'Chase the late delivery from the supplier', 'Summarise stock-outs this week', 'Update the store rota', 'Send the weekly trading report'],
    docs: ['Weekly Trading Report.xlsx', 'Range Plan – Next Season.pptx', 'Supplier Terms.pdf', 'Store Audit Findings.docx', 'Stock Position.xlsx'],
    folder: 'Planograms',
    meetings: ['Trading call', 'Buying review', 'Store managers call', 'E-commerce check-in'],
    kb: [['Store operations', 'target'], ['Products', 'book'], ['Loss prevention', 'shield'], ['Pricing', 'coins'], ['Customer service', 'phone'], ['People & HR', 'people']],
    articles: ['Processing a customer refund', 'Store opening checklist', 'Markdown approval process', 'Receiving a delivery'],
    kpi: ['14', 'Stores trading'],
  },
  Hospitality: {
    roles: ['General Manager', 'Front Office Manager', 'Revenue Manager', 'Executive Housekeeper', 'Finance Manager'],
    projects: ['Room Refurbishment Programme', 'Direct Booking Growth', 'Guest Experience Programme', 'Energy Saving Initiative', 'Events Business Expansion'],
    tasks: ['Review tonight’s occupancy and arrivals', 'Approve the weekend rate changes', 'Prepare the revenue meeting pack', 'Chase the linen supplier invoice', 'Summarise guest reviews this week', 'Update the housekeeping rota', 'Send the daily flash report'],
    docs: ['Daily Flash Report.xlsx', 'Revenue Strategy.pptx', 'OTA Contract.pdf', 'Brand Standards Audit.docx', 'Events Pipeline.xlsx'],
    folder: 'Brand Standards',
    meetings: ['Morning operations briefing', 'Revenue meeting', 'Heads of department call', 'Events planning'],
    kb: [['Brand standards', 'book'], ['Front office', 'target'], ['Health & safety', 'shield'], ['Revenue', 'coins'], ['Guest care', 'phone'], ['People & HR', 'people']],
    articles: ['Handling a VIP arrival', 'Overbooking procedure', 'Guest complaint recovery', 'Night audit checklist'],
    kpi: ['87%', 'Occupancy tonight'],
  },
  'Professional Services': {
    roles: ['Managing Partner', 'Head of Advisory', 'Senior Consultant', 'Practice Manager', 'Finance Manager'],
    projects: ['Client Delivery Framework', 'New Service Line Launch', 'Utilisation Improvement', 'Proposal Library Refresh', 'Annual Client Review'],
    tasks: ['Review this week’s utilisation', 'Approve the proposal for a new client', 'Prepare the pipeline report', 'Chase unpaid invoices over 60 days', 'Summarise client feedback', 'Update the resourcing plan', 'Send the partners’ weekly update'],
    docs: ['Pipeline Report.xlsx', 'Proposal – New Client.pptx', 'Engagement Letter.pdf', 'Client Review Findings.docx', 'Resourcing Plan.xlsx'],
    folder: 'Proposals & Templates',
    meetings: ['Team stand-up', 'Pipeline review', 'Client workshop', 'Resourcing call'],
    kb: [['Methodologies', 'book'], ['Quality & risk', 'shield'], ['Delivery', 'target'], ['Commercial', 'coins'], ['Clients', 'phone'], ['People & HR', 'people']],
    articles: ['How we scope a new engagement', 'Proposal approval process', 'Client onboarding checklist', 'Timesheet rules'],
    kpi: ['78%', 'Team utilisation'],
  },
  Education: {
    roles: ['Head Teacher', 'Deputy Head', 'Head of Admissions', 'Business Manager', 'SEN Coordinator'],
    projects: ['Curriculum Review', 'New Classroom Block', 'Attendance Improvement Plan', 'Digital Learning Rollout', 'Parent Engagement Programme'],
    tasks: ['Review this week’s attendance', 'Approve the trip risk assessment', 'Prepare the governors’ report', 'Chase outstanding fee payments', 'Summarise the latest assessment results', 'Update the cover timetable', 'Send the weekly parent newsletter'],
    docs: ['Attendance Report.xlsx', 'Governors’ Report.pptx', 'Admissions Policy.pdf', 'Curriculum Plan.docx', 'Budget Monitoring.xlsx'],
    folder: 'Policies & Safeguarding',
    meetings: ['Staff briefing', 'Senior leadership meeting', 'Admissions review', 'Parent meeting'],
    kb: [['Safeguarding', 'shield'], ['Curriculum', 'book'], ['Admissions', 'target'], ['Finance', 'coins'], ['Parents', 'phone'], ['People & HR', 'people']],
    articles: ['Reporting a safeguarding concern', 'Exam access arrangements', 'Trip approval process', 'Absence follow-up procedure'],
    kpi: ['94%', 'Attendance this week'],
  },
  Mining: {
    roles: ['Mine Manager', 'Head of Safety', 'Processing Plant Manager', 'Geologist', 'Finance Manager'],
    projects: ['Pit Expansion – North Zone', 'Plant Throughput Improvement', 'Fleet Maintenance Programme', 'Community Relations Plan', 'Environmental Compliance Review'],
    tasks: ['Review last night’s shift production', 'Approve the blasting schedule', 'Prepare the monthly production report', 'Chase the spare parts for the haul trucks', 'Summarise safety incidents this week', 'Update the mine plan', 'Send the daily tonnage report'],
    docs: ['Daily Tonnage Report.xlsx', 'Mine Plan – This Quarter.pptx', 'Environmental Permit.pdf', 'Safety Audit Findings.docx', 'Fleet Availability.xlsx'],
    folder: 'Safety Procedures',
    meetings: ['Pre-shift safety talk', 'Production review', 'Plant maintenance meeting', 'Community liaison'],
    kb: [['Safety', 'shield'], ['Mining operations', 'target'], ['Processing', 'book'], ['Costs', 'coins'], ['Community', 'phone'], ['People & HR', 'people']],
    articles: ['Blast clearance procedure', 'Reporting a near miss', 'Vehicle pre-start checks', 'Emergency evacuation plan'],
    kpi: ['12,400 t', 'Ore mined this week'],
  },
};

const NAMES: Record<string, string[]> = {
  UK: ['Sarah Mitchell', 'James Carter', 'Priya Shah', 'Tom Becker', 'Laura Mills'],
  India: ['Ananya Iyer', 'Rohan Mehta', 'Kavya Nair', 'Arjun Desai', 'Neha Kapoor'],
  Ghana: ['Ama Mensah', 'Kwame Boateng', 'Efua Owusu', 'Kofi Asante', 'Abena Darko'],
};

export type ShellPerson = { name: string; role: string; you?: boolean; oi?: boolean };
export type ShellData = {
  org: string; you: ShellPerson; team: ShellPerson[]; kpi: [string, string];
  priorities: [string, string][]; activity: [string, string, string][];
  projects: { name: string; owner: string; status: string; progress: number; due: string }[];
  board: [string, { task: string; owner: string; priority: string }[]][];
  docs: { name: string; owner: string; when: string }[]; folder: [string, number];
  meetings: { time: string; title: string; detail: string; who: string; brief: boolean; past: boolean }[];
  kb: [string, string, number][]; articles: string[]; today: string; profile: DemoOrganisation | null; meetingsDay: string; meetingsTomorrow: boolean;
};

const DAY = 864e5;
const fmtDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long' });
const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const fmtTime = (h: number, m: number) => String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');

export function buildShellData(o: { industry: string; org: string; location: string; userName: string; userRole: string }): ShellData {
  const ind = IND[o.industry] || IND['Professional Services'];
  const region = /india/i.test(o.location) ? 'India' : /ghana/i.test(o.location) ? 'Ghana' : 'UK';
  const names = NAMES[region];
  const now = new Date();
  const you: ShellPerson = { name: o.userName || 'You', role: o.userRole || 'Leader', you: true };
  const profile = DEMO_ORGANISATIONS[o.industry] || null;
  // Team: the heads of the organisation's own departments (from its profile), else the industry's usual roles.
  const team: ShellPerson[] = names.map((n, i) => ({ name: n, role: profile?.departments[i] ? 'Head of ' + profile.departments[i].name : ind.roles[i] }));
  const david: ShellPerson = { name: 'David', role: 'Executive OI', oi: true };
  const [a, b, c, d, e] = team.map(t => t.name);
  const youName = you.name + ' (you)';

  // Due dates and deadlines from today's real date.
  const addDays = (n: number) => new Date(now.getTime() + n * DAY);
  const nextWeekday = (n: number) => { let x = now; let k = 0; while (k < n) { x = new Date(x.getTime() + DAY); if (x.getDay() % 6) k++; } return x; };
  const late = now.getHours() >= 15;
  const dueLabels = late
    ? ['Due tomorrow 10:00', 'Due tomorrow', 'Due ' + fmtDay(nextWeekday(2)), 'Due ' + fmtDay(nextWeekday(3))]
    : ['Due ' + fmtTime(now.getHours() + 2, 0), 'Due today', 'Due tomorrow', 'Due ' + fmtDay(nextWeekday(3))];

  // Today's meetings around the current time (some done, the next ones briefed). From 5pm on it shows tomorrow's day instead.
  const h = now.getHours();
  const tomorrow = h >= 17;
  const startH = tomorrow ? 9 : Math.max(8, h - 1);
  const slots: [number, number, string][] = [[startH, 0, '15 min · Teams'], [startH + 1, 30, '45 min · Meeting room'], [startH + 3, 0, '1 h · Boardroom'], [startH + 4, 0, '30 min · Teams']];
  const whoFor = [a + ', ' + b, b + ', ' + c, 'Leadership team', d];
  let upcoming = 0;
  const meetings = slots.map(([hh, mm, detail], i) => {
    const past = !tomorrow && hh * 60 + mm + 30 < h * 60 + now.getMinutes();
    const brief = past || upcoming++ < 2;
    return { time: fmtTime(hh, mm), title: ind.meetings[i], detail, who: whoFor[i], brief, past };
  });
  const meetingsDay = tomorrow ? 'Tomorrow, ' + addDays(1).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Today, ' + now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const statuses: [string, number][] = [['On track', 72], ['At risk', 45], ['Behind', 30], ['On track', 61], ['Done', 100]];
  const owners = [a, youName, d, c, e];
  const projects = ind.projects.map((name, i) => ({ name, owner: owners[i], status: statuses[i][0], progress: statuses[i][1], due: fmtDate(i === 4 ? addDays(-6) : addDays(21 + i * 16)) }));

  const t = ind.tasks;
  const board: ShellData['board'] = [
    ['To do', [{ task: t[0], owner: youName, priority: 'High' }, { task: t[3], owner: c, priority: 'Medium' }, { task: t[5], owner: e, priority: 'Low' }]],
    ['In progress', [{ task: t[2], owner: 'David (OI)', priority: 'High' }, { task: t[1], owner: b, priority: 'Medium' }]],
    ['Done', [{ task: t[6], owner: 'David (OI)', priority: 'Low' }, { task: t[4], owner: 'David (OI)', priority: 'Medium' }]],
  ];

  const docWhen = ['Today, ' + fmtTime(Math.max(0, h - 1), 15), 'Today, ' + fmtTime(Math.max(0, h - 2), 40), 'Yesterday', fmtDay(addDays(-3)), fmtDate(addDays(-8))];
  const docOwners = [e, 'David (OI)', d, c, a];

  return {
    org: o.org, you, team: [you, ...team, david].filter((p, i) => i < 5 || p.oi), kpi: ind.kpi,
    priorities: [t[1], t[0], t[2], t[5]].map((x, i) => [x, dueLabels[i]]),
    activity: [
      ['David', 'prepared your brief for the ' + ind.meetings[2].toLowerCase(), Math.max(2, now.getMinutes() % 9) + ' min ago'],
      [a, 'updated ' + ind.projects[0], '24 min ago'],
      ['David', 'flagged a risk on ' + ind.projects[2], '1 h ago'],
      [e, 'uploaded ' + ind.docs[0].replace(/\.\w+$/, ''), '2 h ago'],
    ],
    projects, board,
    docs: ind.docs.map((name, i) => ({ name, owner: docOwners[i], when: docWhen[i] })), folder: [ind.folder, 18 + ind.folder.length % 17],
    meetings, kb: ind.kb.map(([n, icon], i) => [n, icon, 14 + ((n.length * 7 + i * 5) % 30)]), articles: profile ? profile.processes.slice(0, 5) : ind.articles,
    meetingsDay, meetingsTomorrow: tomorrow, profile,
    today: now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  };
}
