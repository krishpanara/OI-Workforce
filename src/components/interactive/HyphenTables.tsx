// Step 5 demo: the Hyphen CRM pages (Workspace, People, Time & Attendance, Payroll, Talent, CRM, Sales, Projects, Reports).
// Static dummy data in the same tables, columns and tabs as the Hyphen OI web app.
import { useState, type ReactNode } from 'react';
import { TablePage, DTable, Hero, Tabs, Ic, type TabCfg } from './HyphenShell';

const T = (label: string, count: number, search: string, cols: string[], rows: TabCfg['rows']): TabCfg => ({ label, count, search, cols, rows });

const WORKSPACE: TabCfg[] = [
  T('Attendance', 128, 'Search attendance by employee, date, status…', ['Employee', 'Date', 'Clock in', 'Clock out', '>Worked', '>Break', '>Late / overtime', 'Status', 'Source'], [
    ['Sarah Mensah', '11 Dec 2026', '08:52', '17:34', '8h 42m', '45m', '+0h 42m', { p: 'present' }, 'Web'],
    ['James Carter', '11 Dec 2026', '09:21', '17:30', '8h 09m', '30m', '21m late', { p: 'late' }, 'Mobile'],
    ['Priya Shah', '11 Dec 2026', '08:45', '16:55', '8h 10m', '45m', '—', { p: 'present' }, 'Web'],
    ['Daniel Okoye', '11 Dec 2026', '—', '—', '—', '—', '—', { p: 'absent' }, '—'],
  ]),
  T('Leave', 24, 'Search leave by employee, type, status…', ['Employee', 'Leave type', 'Dates', '>Days', 'Reason', 'Status', 'Decided by', 'Applied'], [
    ['Emma Clarke', 'Annual leave', '21 – 31 Dec 2026', '7', 'Family holiday', { p: 'approved' }, 'Michael Carter', '2 Dec 2026'],
    ['Tom Fraser', 'Sick leave', '9 – 10 Dec 2026', '2', 'Flu', { p: 'approved' }, 'Rachel Adams', '9 Dec 2026'],
    ['Priya Shah', 'Annual leave', '4 – 8 Jan 2027', '5', 'Personal', { p: 'pending' }, '—', '10 Dec 2026'],
  ]),
  T('Payslips', 36, 'Search payslips by employee, period…', ['Employee', 'Period', '>Gross', '>Deductions', '>Net pay', 'Status', 'Paid on'], [
    [['Sarah Mensah', 'PS-2026-1101'], 'Nov 2026', '£5,200', '£1,184', { b: '£4,016' }, { p: 'paid' }, '28 Nov 2026'],
    [['James Carter', 'PS-2026-1102'], 'Nov 2026', '£3,400', '£712', { b: '£2,688' }, { p: 'paid' }, '28 Nov 2026'],
    [['Priya Shah', 'PS-2026-1103'], 'Nov 2026', '£3,950', '£840', { b: '£3,110' }, { p: 'paid' }, '28 Nov 2026'],
  ]),
  T('Expenses', 18, 'Search expenses by title, person, category…', ['Expense', 'Claimed by', '>Amount', 'Spent on', 'Status', 'Decided by', 'Submitted'], [
    [['Client lunch – Wellways', 'Meals'], 'Sarah Mensah', '£86.40', '3 Dec 2026', { p: 'approved' }, 'Michael Carter', '4 Dec 2026'],
    [['Train to Manchester', 'Travel'], 'James Carter', '£142.00', '8 Dec 2026', { p: 'pending' }, '—', '9 Dec 2026'],
    [['Conference ticket', 'Training'], 'Priya Shah', '£390.00', '1 Dec 2026', { p: 'rejected' }, 'Rachel Adams', '2 Dec 2026'],
  ]),
  T('Tasks', 42, 'Search tasks by title, project, status…', ['Task', 'Status', 'Priority', 'Assigned to', 'Reporter', 'Starts', 'Due'], [
    [['Prepare board pack', 'Finance Transformation'], { p: 'in_progress' }, { p: 'high' }, 'Sarah Mensah', 'Michael Carter', '8 Dec 2026', '15 Dec 2026'],
    [['Reconcile supplier invoices', 'Month-end Close'], { p: 'todo' }, { p: 'medium' }, 'James Carter', 'Sarah Mensah', '10 Dec 2026', '18 Dec 2026'],
    [['Update risk register', 'Treasury Review'], { p: 'done' }, { p: 'low' }, 'Rachel Adams', 'Sarah Mensah', '1 Dec 2026', '9 Dec 2026'],
  ]),
  T('Timesheet', 12, 'Search timesheets by employee, period…', ['Employee', 'Period', '>Total', 'Status', 'Decided by', 'Submitted'], [
    ['Sarah Mensah', '30 Nov – 6 Dec 2026', '38h 30m', { p: 'approved' }, 'Michael Carter', '7 Dec 2026'],
    ['James Carter', '30 Nov – 6 Dec 2026', '40h 00m', { p: 'submitted' }, '—', '7 Dec 2026'],
  ]),
  T('Goals', 9, 'Search goals by title, owner…', ['Goal', 'Owner', 'Progress', 'Status', 'Starts', 'Due'], [
    [['Cut month-end close to 5 days', 'Finance'], 'Sarah Mensah', { bar: 70 }, { p: 'on_track' }, '1 Oct 2026', '31 Dec 2026'],
    [['Launch client portal', 'Operations'], 'James Carter', { bar: 35 }, { p: 'at_risk' }, '1 Oct 2026', '31 Jan 2027'],
  ]),
  T('Approvals', 7, 'Search approvals by type, person…', ['Type', 'Requested by', 'Details', 'Dates', 'Status', 'Submitted'], [
    [{ chips: [['Leave', 'b']] }, 'Priya Shah', 'Annual leave · 5 days', '4 – 8 Jan 2027', { p: 'pending' }, '10 Dec 2026'],
    [{ chips: [['Expense', 'b']] }, 'James Carter', 'Train to Manchester · £142.00', '8 Dec 2026', { p: 'pending' }, '9 Dec 2026'],
  ]),
];

const PEOPLE: TabCfg[] = [
  T('Departments', 7, 'Search departments by name, code…', ['Department', 'Code', 'Part of', 'Head', 'Status'], [
    [['Finance', 'Budgets, treasury and reporting'], 'FIN', '—', 'Michael Carter', { p: 'active' }],
    [['Operations', 'Delivery and customer service'], 'OPS', '—', 'James Carter', { p: 'active' }],
    [['People & Culture', 'HR, hiring and wellbeing'], 'HR', 'Operations', 'Rachel Adams', { p: 'active' }],
    [['Legacy Systems', 'Retired in 2025'], 'LEG', 'Operations', '—', { p: 'inactive' }],
  ]),
  T('Designations', 14, 'Search designations by name…', ['Designation', 'Department', '>Level', 'Status'], [
    [['Finance Director', 'Leads the finance function'], 'Finance', '6', { p: 'active' }],
    [['Senior Accountant', 'Month-end and reporting'], 'Finance', '4', { p: 'active' }],
    [['Operations Analyst', 'Process and performance'], 'Operations', '3', { p: 'active' }],
  ]),
  T('Onboarding', 11, 'Search onboarding tasks…', ['Task', 'Employee', 'Due', 'Status', 'Completed'], [
    [['Set up laptop and accounts', 'IT starter checklist'], 'Emma Clarke', '14 Dec 2026', { p: 'pending' }, '—'],
    [['Sign employment contract', 'HR starter checklist'], 'Emma Clarke', '10 Dec 2026', { p: 'completed' }, '9 Dec 2026 · Rachel Adams'],
  ]),
  T('Announcements', 5, 'Search announcements…', ['Announcement', 'By', 'Audience', 'Published'], [
    [['Year-end office closure', 'The office is closed from 24 Dec to 1 Jan. Support cover is listed on the intranet.', 'Pinned'], 'Rachel Adams', 'Everyone', '8 Dec 2026'],
    [['New expenses policy', 'From January, claims over £250 need a receipt and manager approval.'], 'Michael Carter', 'Everyone', '2 Dec 2026'],
  ]),
  T('Company Assets', 62, 'Search assets by name, tag, assignee…', ['Asset', 'Category', 'Assigned to', 'Location', 'Status', '>Cost', 'Purchased'], [
    [['MacBook Pro 14"', 'AST-0231'], 'Laptop', 'Sarah Mensah', 'London', { p: 'active' }, '£1,899', '3 Mar 2026'],
    [['Dell UltraSharp 27"', 'AST-0310'], 'Monitor', 'James Carter', 'London', { p: 'active' }, '£420', '9 Jun 2026'],
  ]),
  T('Locations', 4, 'Search locations by name, city…', ['Location', 'City / country', 'Time zone', 'Status'], [
    [['Head office', 'LON-01', 'Default'], 'London, United Kingdom', 'Europe/London', { p: 'active' }],
    [['Manchester hub', 'MAN-01'], 'Manchester, United Kingdom', 'Europe/London', { p: 'active' }],
  ]),
];

const TIME: TabCfg[] = [
  T('Shifts & Schedules', 4, 'Search shifts by name…', ['Shift', 'Hours', 'Break', 'Days', 'Status'], [
    [['Standard day', 'Office staff', 'Default'], '9:00 AM – 6:00 PM', '1h', 'Mon–Fri', { p: 'active' }],
    [['Early shift', 'Support team'], '7:00 AM – 3:00 PM', '30m', 'Mon–Fri', { p: 'active' }],
    [['Weekend cover', 'On-call'], '10:00 AM – 4:00 PM', '30m', 'Sat–Sun', { p: 'inactive' }],
  ]),
  T('Holidays', 11, 'Search holidays by name, date, location…', ['Holiday', 'Date', 'Location', 'Paid'], [
    ['Christmas Day', '25 Dec 2026', 'All locations', 'Paid'], ['Boxing Day', '28 Dec 2026', 'All locations', 'Paid'], ['New Year’s Day', '1 Jan 2027', 'All locations', 'Paid'],
  ]),
  T('Leave Types', 6, 'Search leave types by name…', ['Leave type', '>Days a year', 'Paid', 'Carry over (max)', 'Notice (days)', 'Needs attachment', 'Status'], [
    [['Annual leave', 'Accrues monthly'], '25', 'Paid', '5', '14', 'No', { p: 'active' }],
    [['Sick leave', 'Accrues monthly'], '10', 'Paid', '0', '0', 'Yes', { p: 'active' }],
    [['Unpaid leave', 'Manager approval'], '—', 'Unpaid', '0', '30', 'No', { p: 'active' }],
  ]),
  T('Leave Balances', 48, 'Search leave balances by employee, type, year…', ['Employee', 'Leave type', 'Year', '>Allocated', '>Carried over', '>Adjustments', '>Used', '>Remaining'], [
    ['Sarah Mensah', 'Annual leave', '2026', '25', '3', '0', '21', { b: '7' }],
    ['James Carter', 'Annual leave', '2026', '25', '2', '1', '18', { b: '10' }],
    ['Priya Shah', 'Sick leave', '2026', '10', '0', '0', '3', { b: '7' }],
  ]),
];

const PAYROLL: TabCfg[] = [
  T('Pay Runs', 12, 'Search pay runs by name, status…', ['Pay run', '>Employees', '>Gross', '>Deductions', '>Net pay', 'Status', 'Pay date', 'Processed by'], [
    [['November payroll', '1 Nov – 30 Nov 2026'], '48', '£182,400', '£41,950', { b: '£140,450' }, { p: 'paid' }, '28 Nov 2026', 'Rachel Adams'],
    [['December payroll', '1 Dec – 31 Dec 2026'], '49', '£184,900', '£42,500', { b: '£142,400' }, { p: 'processing' }, '23 Dec 2026', 'Rachel Adams'],
    [['January payroll', '1 Jan – 31 Jan 2027'], '49', '—', '—', '—', { p: 'draft' }, '28 Jan 2027', '—'],
  ]),
  T('Salary Structures', 5, 'Search structures by name or component…', ['Structure', 'Components', 'Status', 'Created'], [
    [['Standard monthly', 'Salaried employees'], { chips: [['Basic £3,200', 'g'], ['Housing £600', 'g'], ['Tax £640', 'r'], ['Pension £160', 'r']] }, { p: 'active' }, '4 Jan 2026'],
    [['Contractor', 'Day-rate contractors'], { chips: [['Day rate £320', 'g']] }, { p: 'active' }, '4 Jan 2026'],
  ]),
  T('Salary Components', 9, 'Search components by name, type…', ['Component', 'Type', 'Calculation', 'Taxable', '>Default amount', 'Status'], [
    ['Basic salary', { chips: [['earning', 'g']] }, 'fixed amount', 'Yes', '£3,200', { p: 'active' }],
    ['Income tax', { chips: [['deduction', 'r']] }, 'percentage of basic', 'No', '20%', { p: 'active' }],
    ['Pension', { chips: [['deduction', 'r']] }, 'percentage of basic', 'No', '5%', { p: 'active' }],
  ]),
  T('Loans & Advances', 3, 'Search loans by employee, status…', ['Employee', '>Amount', '>Installment', '>Repaid', '>Balance', 'Status', 'Starts', 'Approved by'], [
    [['James Carter', 'Season ticket loan'], '£1,800', '£150', '£600', { b: '£1,200' }, { p: 'active' }, '1 Oct 2026', 'Michael Carter'],
    [['Emma Clarke', 'Salary advance'], '£500', '£500', '£500', { b: '£0' }, { p: 'completed' }, '1 Nov 2026', 'Rachel Adams'],
  ]),
];

const TALENT: TabCfg[] = [
  T('Job Openings', 6, 'Search jobs by title, department, location…', ['Job', 'Location', '>Openings', '>Candidates', 'Status', 'Hiring manager', 'Posted', 'Closes'], [
    [['Senior Accountant', 'Finance'], ['London', 'full time'], '2', { b: '14' }, { p: 'open' }, 'Michael Carter', '20 Nov 2026', '31 Dec 2026'],
    [['Operations Analyst', 'Operations'], ['Remote', 'full time'], '1', { b: '9' }, { p: 'on_hold' }, 'James Carter', '1 Nov 2026', '15 Dec 2026'],
  ]),
  T('Candidates', 31, 'Search candidates by name, job, stage…', ['Candidate', 'Applied for', 'Stage', 'Source', 'Phone', '>Rating', 'Applied'], [
    [['Olivia Bennett', 'olivia.b@example.com'], 'Senior Accountant', { p: 'interview' }, 'LinkedIn', '+44 7700 900123', '4.5', '2 Dec 2026'],
    [['Marcus Hill', 'marcus.hill@example.com'], 'Senior Accountant', { p: 'screening' }, 'Referral', '+44 7700 900456', '3.8', '5 Dec 2026'],
  ]),
  T('Interviews', 8, 'Search interviews by candidate, job, panel…', ['Candidate', 'Round', 'When', 'Where / how', 'Panel', 'Status', 'Result'], [
    [['Olivia Bennett', 'Senior Accountant'], 'Round 2', '14 Dec 2026, 10:00 AM', 'Video call', 'Michael Carter, Rachel Adams', { p: 'scheduled' }, { p: 'pending' }],
    [['Marcus Hill', 'Senior Accountant'], 'Round 1', '9 Dec 2026, 2:00 PM', 'Head office', 'Rachel Adams', { p: 'completed' }, { p: 'passed' }],
  ]),
  T('Reviews', 22, 'Search reviews by employee, reviewer, cycle…', ['Employee', 'Reviewer', '>Rating', 'Status', 'Submitted'], [
    [['Sarah Mensah', 'H2 2026 review'], 'Michael Carter', { b: '4.6' }, { p: 'submitted' }, '8 Dec 2026'],
    [['James Carter', 'H2 2026 review'], 'Michael Carter', { b: '—' }, { p: 'in_progress' }, '—'],
  ]),
  T('Review Cycles', 4, 'Search review cycles by name, status…', ['Review cycle', 'Period', 'Due', 'Reviews done', 'Status'], [
    [['H2 2026 review', 'Half-yearly'], 'Jul – Dec 2026', '20 Dec 2026', { bar: 67 }, { p: 'in_progress' }],
    [['H1 2026 review', 'Half-yearly'], 'Jan – Jun 2026', '20 Jun 2026', { bar: 100 }, { p: 'completed' }],
  ]),
  T('Training', 10, 'Search trainings by title, trainer…', ['Training', 'Dates', 'Where / how', '>Attendees', '>Cost', 'Status'], [
    [['Leadership essentials', 'Trainer: Hannah Cole'], '12 – 13 Jan 2027', 'Head office', '12', '£2,400', { p: 'scheduled' }],
    [['Data protection basics', 'Trainer: Online course'], '1 Dec 2026', 'Online', '48', '£0', { p: 'completed' }],
  ]),
  T('Warnings', 2, 'Search warnings by employee, reason, severity…', ['Employee', 'Severity', 'Issued', 'Issued by', 'Status', 'Acknowledged'], [
    [['Tom Fraser', 'Repeated lateness'], { p: 'medium' }, '3 Nov 2026', 'Rachel Adams', { p: 'active' }, '4 Nov 2026'],
  ]),
];

const CRM: TabCfg[] = [
  T('Leads', 64, 'Search leads by name, company, email, status…', ['Lead', 'Email / phone', 'Source', 'Status', '>Value', 'Owner', 'Created'], [
    [['Hannah Wright', 'Northwind Traders'], ['hannah@northwind.example', '+44 20 7946 0101'], 'Website', { p: 'qualified' }, '£18,000', 'Sarah Mensah', '8 Dec 2026'],
    [['Ravi Menon', 'Atlas Logistics'], ['ravi@atlas.example', '+44 161 496 0202'], 'Referral', { p: 'new' }, '£42,000', 'James Carter', '10 Dec 2026'],
  ]),
  T('Deals', 27, 'Search deals by title, contact, stage, owner…', ['Deal', 'Stage', '>Value', '>Probability', 'Status', 'Expected close', 'Owner'], [
    [['Wellways annual licence', 'Wellways Health'], ['Proposal', 'Sales pipeline'], { b: '£64,000' }, '60%', { p: 'open' }, '20 Jan 2027', 'Sarah Mensah'],
    [['GCB onboarding package', 'GCB Bank'], ['Won', 'Sales pipeline'], { b: '£120,000' }, '100%', { p: 'won' }, '1 Dec 2026', 'James Carter'],
  ]),
  T('Contacts', 143, 'Search contacts by name, company, email…', ['Contact', 'Company', 'Email / phone', 'Portal', 'Owner', 'Created'], [
    [['Hannah Wright', 'Procurement Lead'], 'Northwind Traders', ['hannah@northwind.example', '+44 20 7946 0101'], 'Enabled', 'Sarah Mensah', '2 Oct 2026'],
    [['Daniel Cho', 'Finance Manager'], 'Globex Ltd', ['daniel@globex.example', '+44 20 7946 0303'], 'Off', 'James Carter', '19 Oct 2026'],
  ]),
  T('Companies', 58, 'Search companies by name, industry, city…', ['Company', 'Website', 'Email / phone', 'City / country', 'Owner', 'Created'], [
    [['Northwind Traders', 'Wholesale'], 'northwind.example', ['info@northwind.example', '+44 20 7946 0100'], 'London, UK', 'Sarah Mensah', '1 Sep 2026'],
    [['Wellways Health', 'Healthcare'], 'wellways.example', ['hello@wellways.example', '+44 113 496 0404'], 'Leeds, UK', 'James Carter', '14 Sep 2026'],
  ]),
  T('Activities', 96, 'Search activities by subject, type, contact…', ['Activity', 'Related to', 'Due', 'Status', 'Owner'], [
    [['Follow-up call', 'call'], ['Wellways annual licence', 'Hannah Wright'], '12 Dec 2026', { p: 'open' }, 'Sarah Mensah'],
    [['Send proposal', 'email'], ['Atlas onboarding', 'Ravi Menon'], '11 Dec 2026', { p: 'done' }, 'James Carter'],
  ]),
  T('Campaigns', 7, 'Search campaigns by name, type, status…', ['Campaign', 'Status', 'Runs', '>Recipients', '>Budget', 'Owner'], [
    [['Winter product update', 'Email'], { p: 'active' }, '1 – 20 Dec 2026', '2,400', '£1,500', 'Sarah Mensah'],
    [['Q1 webinar series', 'Event'], { p: 'draft' }, '5 Jan – 28 Feb 2027', '—', '£3,000', 'James Carter'],
  ]),
  T('Email Templates', 12, 'Search templates by name, subject…', ['Template', 'Preview', 'Status', 'Updated'], [
    [['Proposal follow-up', 'Following up on our proposal'], 'Hi {{first_name}}, thanks for your time last week. I’ve attached the proposal we discussed…', { p: 'active' }, '4 Dec 2026'],
    [['Welcome pack', 'Welcome to Hyphen'], 'Welcome aboard! Here is everything you need to get started with your new workspace…', { p: 'active' }, '28 Nov 2026'],
  ]),
  T('Web Forms', 5, 'Search forms by name…', ['Form', '>Submissions', 'Status', 'Created'], [
    [['Contact us', '/contact-us'], '312', { p: 'active' }, '3 Mar 2026'], [['Request a demo', '/demo'], '148', { p: 'active' }, '3 Mar 2026'],
  ]),
  T('Pipelines', 3, 'Search pipelines by name or stage…', ['Pipeline', 'Stages (win probability)', 'Created'], [
    [['Sales pipeline', '', 'Default'], { chips: [['Qualified 20%'], ['Proposal 50%'], ['Negotiation 75%'], ['Won 100%', 'g'], ['Lost 0%', 'r']] }, '3 Mar 2026'],
    [['Partnerships'], { chips: [['Intro 10%'], ['Pilot 50%'], ['Signed 100%', 'g']] }, '19 May 2026'],
  ]),
];

const SALES: TabCfg[] = [
  T('Products & Services', 18, 'Search products by name, code, category…', ['Product', 'Category', 'Description', '>Price', 'Tax', 'Status'], [
    [['OI Workforce – Team plan', 'OI-TEAM'], 'Software', 'Per-seat plan with up to 10 OI consultants.', '£5,000 / month', '20%', { p: 'active' }],
    [['Onboarding workshop', 'SVC-ONB'], 'Services', 'Two-day guided setup with a Hyphen specialist.', '£2,400', '20%', { p: 'active' }],
  ]),
  T('Quotes', 21, 'Search quotes by number, title, client, status…', ['Quote', 'Client', 'Status', '>Total', 'Issued', 'Valid until'], [
    [['QUO-0412', 'Annual licence'], 'Wellways Health', { p: 'sent' }, '£64,000', '2 Dec 2026', '2 Jan 2027'],
    [['QUO-0409', 'Pilot programme'], 'Atlas Logistics', { p: 'accepted' }, '£18,500', '24 Nov 2026', '24 Dec 2026'],
  ]),
  T('Invoices', 54, 'Search invoices by number, client, status…', ['Invoice', 'Client', 'Status', '>Total', '>Paid', '>Balance due', 'Issued', 'Due'], [
    [['INV-1088', 'November licence'], 'GCB Bank', { p: 'paid' }, '£10,000', '£10,000', { b: '£0' }, '1 Nov 2026', '30 Nov 2026'],
    [['INV-1094', 'December licence'], 'GCB Bank', { p: 'unpaid' }, '£10,000', '£0', { b: '£10,000' }, '1 Dec 2026', '31 Dec 2026'],
    [['INV-1079', 'Workshop'], 'Globex Ltd', { p: 'overdue' }, '£2,400', '£0', { b: '£2,400' }, '2 Oct 2026', '2 Nov 2026'],
  ]),
  T('Payments', 49, 'Search payments by reference, invoice, client, method…', ['Payment', 'Client', 'Method', 'Status', '>Amount', 'Date'], [
    [['PAY-2231', 'Invoice INV-1088'], 'GCB Bank', 'bank transfer', { p: 'completed' }, { b: '£10,000' }, '28 Nov 2026'],
    [['PAY-2227', 'Invoice INV-1081'], 'Northwind Traders', 'card', { p: 'completed' }, { b: '£4,800' }, '19 Nov 2026'],
  ]),
  T('Contracts', 16, 'Search contracts by title, number, client, status…', ['Contract', 'Client', 'Status', '>Value', 'Starts', 'Ends', 'Signed'], [
    [['GCB master agreement', 'CON-0088'], ['GCB Bank', 'Subscription'], { p: 'signed' }, '£120,000', '1 Dec 2026', '30 Nov 2027', '28 Nov 2026'],
    [['Globex pilot', 'CON-0071'], ['Globex Ltd', 'Pilot'], { p: 'expired' }, '£8,000', '1 Jun 2026', '30 Nov 2026', '25 May 2026'],
  ]),
  T('Support Tickets', 33, 'Search tickets by subject, number, client, assignee…', ['Ticket', 'Raised by', 'Status', 'Priority', 'Assigned to', 'Opened', 'Due'], [
    [['Cannot export report', 'TKT-0921'], ['Wellways Health', 'Bug'], { p: 'open' }, { p: 'high' }, 'Priya Shah', '10 Dec 2026', '12 Dec 2026'],
    [['Add a new user', 'TKT-0918'], ['Atlas Logistics', 'Request'], { p: 'resolved' }, { p: 'low' }, 'Tom Fraser', '8 Dec 2026', '10 Dec 2026'],
  ]),
  T('Knowledge Base', 27, 'Search articles by title, category, author…', ['Article', 'Category', 'Status', 'Author', '>Views', 'Updated'], [
    [['Getting started with OI', 'A ten-minute tour of your workspace'], 'Onboarding', { p: 'published' }, 'Priya Shah', '1,284', '1 Dec 2026'],
    [['Troubleshooting exports', 'What to check when a report will not download'], 'Support', { p: 'draft' }, 'Tom Fraser', '0', '9 Dec 2026'],
  ]),
];

const PROJECTS: TabCfg[] = [
  T('All Tasks', 58, 'Search tasks by title, project, assignee, status…', ['Task', 'Project', 'Status', 'Priority', 'Assigned to', 'Due', '>Estimate', '>Logged'], [
    [['Design onboarding flow', 'Milestone · Sprint 4'], 'Client Portal', { p: 'in_progress' }, { p: 'high' }, 'Priya Shah', '16 Dec 2026', '12h', '7h 30m'],
    [['Write API docs', 'Waits on: Design onboarding flow'], 'Client Portal', { p: 'todo' }, { p: 'medium' }, 'Tom Fraser', '22 Dec 2026', '8h', '0h'],
    [['Fix export bug', 'Sprint 4'], 'Reporting', { p: 'done' }, { p: 'urgent' }, 'James Carter', '9 Dec 2026', '4h', '5h'],
  ]),
  T('Time Tracking', 214, 'Search time by person, project, task, note…', ['Person', 'Project', 'Note', 'Date', '>Time', 'Billable', 'Status'], [
    ['Priya Shah', ['Client Portal', 'Design onboarding flow'], 'Wireframes for the first-run screens', '10 Dec 2026', '3h 30m', 'Yes', { p: 'approved' }],
    ['James Carter', ['Reporting', 'Fix export bug'], 'Reproduced the issue and patched the exporter', '9 Dec 2026', '5h 00m', 'Yes', { p: 'submitted' }],
  ]),
  T('Workload', 12, 'Search by person…', ['Person', '>Projects', '>Open tasks', '>Overdue', '>Done', '>Estimated left', '>Logged (7 days)', '>Logged (all)'], [
    ['Priya Shah', '3', { b: '9' }, '1', '24', '31h', '28h 30m', '312h'],
    ['James Carter', '2', { b: '6' }, '0', '31', '18h', '35h', '401h'],
    ['Tom Fraser', '2', { b: '4' }, '0', '12', '10h', '22h', '140h'],
  ]),
  T('Templates', 6, 'Search templates by name, category…', ['Template', 'Category', 'Duration', 'Status'], [
    [['Client onboarding', 'Standard 6-step client setup'], 'Delivery', '30 days', { p: 'active' }],
    [['Product launch', 'Plan, build, announce'], 'Marketing', '60 days', { p: 'active' }],
  ]),
];

export const TABLE_PAGES: Record<string, () => ReactNode> = {
  'Hyphen Workspace': () => <TablePage eyebrow="Hyphen CRM" title="Hyphen Workspace" desc="Attendance, leave, payslips, expenses, tasks, timesheets, goals and approvals from your Hyphen CRM workspace." tabs={WORKSPACE} />,
  'Hyphen People': () => <TablePage eyebrow="Hyphen CRM" title="Hyphen People" desc="Departments, designations, onboarding, announcements, company assets and locations from your Hyphen CRM workspace." tabs={PEOPLE} />,
  'Time & Attendance': () => <TablePage eyebrow="Hyphen CRM" title="Time & Attendance" desc="Shifts and schedules, holidays, leave types and leave balances from your Hyphen CRM workspace." tabs={TIME} />,
  Payroll: () => <TablePage eyebrow="Hyphen CRM" title="Payroll" desc="Pay runs, salary structures, salary components and loans & advances from your Hyphen CRM workspace." tabs={PAYROLL} />,
  Talent: () => <TablePage eyebrow="Hyphen CRM" title="Talent" desc="Job openings, candidates, interviews, reviews, review cycles, training and warnings from your Hyphen CRM workspace." tabs={TALENT} />,
  CRM: () => <TablePage eyebrow="Hyphen CRM" title="CRM" desc="Leads, deals, contacts, companies, activities, campaigns, email templates, web forms and pipelines from your Hyphen CRM workspace." tabs={CRM} />,
  Sales: () => <TablePage eyebrow="Hyphen CRM" title="Sales" desc="Products & services, quotes, invoices, payments, contracts, support tickets and knowledge base from your Hyphen CRM workspace." tabs={SALES} />,
  'Hyphen Projects': () => <TablePage eyebrow="Hyphen CRM" title="Hyphen Projects" desc="All tasks, time tracking, workload and project templates from your Hyphen CRM workspace." tabs={PROJECTS} />,
};

// Hyphen Reports: KPI cards plus small report tables, three tabs.
type Rep = { kpis: [string, string][]; tables: { title: string; cols: string[]; rows: TabCfg['rows'] }[] };
const REPORTS: Record<string, Rep> = {
  'HR Reports': { kpis: [['Employees', '49'], ['On leave today', '3'], ['Open jobs', '6'], ['Pending leave', '4'], ['Payroll this month', '£142,400'], ['Avg. attendance', '94.2%']], tables: [
    { title: 'Headcount by department', cols: ['Department', '>Employees', '>Share'], rows: [['Operations', '18', '37%'], ['Finance', '9', '18%'], ['Sales', '12', '24%'], ['People & Culture', '4', '8%'], ['Technology', '6', '12%']] },
    { title: 'Leave by type (this year)', cols: ['Leave type', '>Days taken', 'Status'], rows: [['Annual leave', '412', { p: 'on_track' }], ['Sick leave', '96', { p: 'on_track' }], ['Unpaid leave', '14', { p: 'on_track' }]] },
  ] },
  'Sales Reports': { kpis: [['Revenue', '£812,400'], ['Outstanding', '£36,200'], ['Invoices', '54'], ['Quotes', '21'], ['Win rate', '38%'], ['Open tickets', '9']], tables: [
    { title: 'Revenue by month', cols: ['Month', '>Invoiced', '>Collected'], rows: [['Oct 2026', '£118,200', '£112,400'], ['Nov 2026', '£131,900', '£124,300'], ['Dec 2026', '£86,400', '£52,100']] },
    { title: 'Invoices by status', cols: ['Status', '>Invoices', '>Value'], rows: [[{ p: 'paid' }, '41', '£640,200'], [{ p: 'unpaid' }, '9', '£33,800'], [{ p: 'overdue' }, '4', '£2,400']] },
  ] },
  'Project Reports': { kpis: [['Active projects', '11'], ['Open tasks', '58'], ['Overdue', '5'], ['Hours logged', '1,284'], ['Billable', '72%'], ['Completed', '27']], tables: [
    { title: 'Tasks by status', cols: ['Status', '>Tasks'], rows: [[{ p: 'todo' }, '21'], [{ p: 'in_progress' }, '37'], [{ p: 'done' }, '142']] },
    { title: 'Hours by project', cols: ['Project', '>Logged', '>Billable'], rows: [['Client Portal', '412h', '88%'], ['Reporting', '236h', '64%'], ['Mobile App', '188h', '71%']] },
  ] },
};
export function HyphenReports() {
  const [on, setOn] = useState(0);
  const names = Object.keys(REPORTS);
  const r = REPORTS[names[on]];
  return (
    <div className="hx-pad">
      <Hero eyebrow="Hyphen CRM" title="Hyphen Reports" desc="HR, sales and project reports worked out from your Hyphen CRM workspace." picker />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}><div style={{ flex: 1, minWidth: 0 }}><Tabs items={names.map(label => ({ label }))} on={on} set={setOn} /></div><span className="hx-btn sm" style={{ marginBottom: 6 }}><Ic n="refresh" s={12} />Refresh</span></div>
      <div className="hx-kpis" style={{ gridTemplateColumns: 'repeat(3,1fr)' }} key={names[on]}>{r.kpis.map(([l, v]) => <div key={l} className="hx-kpi plain"><span>{l}</span><b>{v}</b></div>)}</div>
      <div className="hx-2" style={{ marginTop: 12 }}>{r.tables.map(t => <div key={t.title} className="hx-card"><div style={{ padding: '10px 12px 0' }}><h4 className="hx-h" style={{ fontSize: 12.5 }}>{t.title}</h4></div><DTable cols={t.cols} rows={t.rows} /></div>)}</div>
      <p className="hx-note" style={{ textAlign: 'left' }}><Ic n="chart" s={12} /> Worked out from your Hyphen CRM records at 10:42. Hyphen CRM’s own report screens may count differently.</p>
    </div>
  );
}
