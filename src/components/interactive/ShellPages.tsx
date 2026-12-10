// Step 5 demo: what each sidebar section of My OI shows when clicked (Command Centre, Projects, Work, …).
// Data from shellData.ts: the visitor's name and role, their chosen industry and demo organisation, today's date and time.
// My OI itself stays in DavidModal.
import { useState, type ReactNode } from 'react';
import type { ShellData } from './shellData';


const P = {
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  file: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>',
  sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  slides: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>',
  pin: '<path d="M12 22s7-6.3 7-12a7 7 0 10-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM20 17v4H6.5"/>',
  shield: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0M16 4.5a3 3 0 010 6M21 20a5 5 0 00-4-4.9"/>',
  coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 11v7M17 7v11"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 01-12 0zM12 18v4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',
  phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>',
};
function I({ d, size = 16 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />;
}
const initials = (n: string) => n.replace(/\(.*?\)/g, '').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('');
const TONES = ['#1D5FD4', '#7C4DDB', '#D9468F', '#1E9E7A', '#E08A1E', '#2E8FD6'];
const Avatar = ({ name, i }: { name: string; i: number }) => <span className="sp-avatar" style={{ background: TONES[i % TONES.length] }}>{initials(name)}</span>;

const pill = (s: string) => <span className={'sp-pill sp-' + s.toLowerCase().replace(/[^a-z]+/g, '-')}>{s}</span>;
const docIcon = (n: string) => /\.xlsx$/.test(n) ? P.sheet : /\.pptx$/.test(n) ? P.slides : P.file;
const firstName = (n: string) => n.split(' ')[0];

function Head({ title, sub, action }: { title: string; sub: string; action?: string }) {
  return (
    <div className="sp-head">
      <div><h4>{title}</h4><p>{sub}</p></div>
      {action && <span className="sp-action"><I d={P.spark} size={13} />{action}</span>}
    </div>
  );
}

function CommandCentre({ d }: { d: ShellData }) {
  const open = d.board.reduce((n, [c, cards]) => n + (c === 'Done' ? 0 : cards.length), 0) + d.priorities.length;
  const onTrack = d.projects.filter(p => p.status === 'On track' || p.status === 'Done').length;
  const upcoming = d.meetings.filter(m => !m.past);
  const kpis: [string, string, string, string][] = [
    [String(open), 'Open actions', d.priorities.filter(p => /today|Due \d/.test(p[1])).length + ' due today', P.check],
    [onTrack + ' / ' + d.projects.length, 'Projects on track', (d.projects.length - onTrack) + ' need attention', P.target],
    [String(d.meetings.length), d.meetingsTomorrow ? 'Meetings tomorrow' : 'Meetings today', upcoming.length ? 'First at ' + upcoming[0].time : 'All done for today', P.clock],
    [d.kpi[0], d.kpi[1], 'Updated by David today', P.chart],
  ];
  return (
    <>
      <Head title="Command Centre" sub={d.today + ' · everything happening at ' + d.org + '.'} action="Updated live by David" />
      <div className="sp-kpis">{kpis.map(([v, l, s, ic], i) => <div key={l} className="sp-kpi"><span className="sp-kpi-ico" style={{ color: TONES[i] }}><I d={ic} /></span><strong>{v}</strong><b>{l}</b><small>{s}</small></div>)}</div>
      {d.profile && (
        <section className="sp-box sp-about">
          <h5>About {d.org} <small>{d.profile.sector}</small></h5>
          <p>{d.profile.summary}</p>
          <div className="sp-chips">{d.profile.offerings.map(o => <span key={o}>{o}</span>)}</div>
        </section>
      )}
      <div className="sp-cols">
        <section className="sp-box"><h5>{d.you.name === 'You' ? 'Your priorities' : firstName(d.you.name) + '’s priorities'}</h5>{d.priorities.map(([t, due]) => <div key={t} className="sp-row"><span className="sp-tick"></span><span className="sp-grow">{t}</span><small>{due}</small></div>)}</section>
        <section className="sp-box"><h5>Live activity</h5>{d.activity.map(([who, what, when], i) => <div key={i} className="sp-row"><Avatar name={who} i={i} /><span className="sp-grow"><b>{who}</b> {what}</span><small>{when}</small></div>)}</section>
      </div>
    </>
  );
}

function Projects({ d }: { d: ShellData }) {
  return (
    <>
      <Head title="Projects" sub={d.projects.filter(p => p.status !== 'Done').length + ' active projects at ' + d.org + '.'} action="David tracks progress and risks" />
      <div className="sp-table">
        <div className="sp-tr sp-th"><span>Project</span><span>Owner</span><span>Status</span><span>Progress</span><span>Due</span></div>
        {d.projects.map((p, i) => (
          <div key={p.name} className="sp-tr"><span className="sp-strong">{p.name}</span><span className="sp-owner"><Avatar name={p.owner} i={i} />{p.owner}</span><span>{pill(p.status)}</span><span className="sp-progress"><span className="sp-bar"><i style={{ width: p.progress + '%' }}></i></span><em>{p.progress}%</em></span><span>{p.due}</span></div>
        ))}
      </div>
    </>
  );
}

function Work({ d }: { d: ShellData }) {
  const byDavid = d.board.find(([c]) => c === 'Done')?.[1].filter(t => t.owner.startsWith('David')).length || 0;
  return (
    <>
      <Head title="Work" sub={'Tasks across ' + d.org + ', including the ones David does for you.'} action={'David completed ' + byDavid + ' tasks today'} />
      <div className="sp-board">
        {d.board.map(([c, cards]) => (
          <div key={c} className="sp-col"><h5>{c} <small>{cards.length}</small></h5>
            {cards.map((t, i) => <div key={t.task} className="sp-card"><span>{t.task}</span><div className="sp-card-foot"><span className="sp-owner"><Avatar name={t.owner} i={i + c.length} />{t.owner}</span>{pill(t.priority)}</div></div>)}
          </div>
        ))}
      </div>
    </>
  );
}

function Documents({ d }: { d: ShellData }) {
  return (
    <>
      <Head title="Documents" sub={'Files and folders across ' + d.org + ', searchable by David.'} action="David summarises any file" />
      <div className="sp-list">
        {d.docs.map((f, i) => <div key={f.name} className="sp-row sp-doc"><span className="sp-doc-ico" style={{ color: TONES[i % TONES.length] }}><I d={docIcon(f.name)} size={18} /></span><span className="sp-grow sp-strong">{f.name}</span><small>{f.owner}</small><small>{f.when}</small></div>)}
        <div className="sp-row sp-doc"><span className="sp-doc-ico" style={{ color: TONES[5] }}><I d={P.folder} size={18} /></span><span className="sp-grow sp-strong">{d.folder[0]}</span><small>{d.folder[1]} files</small><small>Shared</small></div>
      </div>
    </>
  );
}

function People({ d }: { d: ShellData }) {
  const status = ['In office', 'In a meeting', 'In office', 'On site', 'Remote'];
  return (
    <>
      <Head title="People" sub={'Your team at ' + d.org + ', human and OI.'} />
      <div className="sp-people">{d.team.map((p, i) => <div key={p.name + i} className={'sp-person' + (p.you ? ' sp-you' : '')}><Avatar name={p.name} i={i} /><strong>{p.name}{p.you && <em className="sp-you-tag">You</em>}</strong><span>{p.role}</span><small><em className={p.oi ? 'sp-on' : ''}>{p.oi ? 'Always on' : p.you ? 'Online now' : status[i % status.length]}</em></small></div>)}</div>
    </>
  );
}

function Meetings({ d }: { d: ShellData }) {
  const ready = d.meetings.filter(m => !m.past && m.brief).length;
  return (
    <>
      <Head title="Meetings" sub={d.meetingsDay + '. David prepares a brief before each meeting and writes up the actions after.'} action={ready + ' briefs ready'} />
      <div className="sp-list">{d.meetings.map(m => <div key={m.time} className={'sp-row sp-meet' + (m.past ? ' sp-past' : '')}><span className="sp-time">{m.time}</span><span className="sp-grow"><b>{m.title}</b><small>{m.detail} · {m.who}</small></span>{m.past ? <span className="sp-pill sp-done"><I d={P.check} size={11} />Actions sent</span> : m.brief ? <span className="sp-pill sp-on-track"><I d={P.check} size={11} />Brief ready</span> : <span className="sp-pill sp-medium">Preparing</span>}</div>)}</div>
    </>
  );
}

function KnowledgeBank({ d }: { d: ShellData }) {
  const p = d.profile;
  const [open, setOpen] = useState(0);
  if (!p) {
    return (
      <>
        <Head title="Knowledge Bank" sub={'What ' + d.org + ' knows, organised so David and your people can find it.'} action="David learns from every update" />
        <div className="sp-cats">{d.kb.map(([c, ic, n], i) => <div key={c} className="sp-cat"><span style={{ color: TONES[i] }}><I d={P[ic as keyof typeof P] || P.book} size={18} /></span><strong>{c}</strong><small>{n} articles</small></div>)}</div>
        <section className="sp-box"><h5>Recently updated</h5>{d.articles.map(r => <div key={r} className="sp-row"><I d={P.book} size={14} /><span className="sp-grow">{r}</span></div>)}</section>
      </>
    );
  }
  const dept = p.departments[open] || p.departments[0];
  return (
    <>
      <Head title="Knowledge Bank" sub={'What ' + d.org + ' knows, organised so David and your people can find it.'} action="David learns from every update" />
      <section className="sp-box sp-about">
        <h5>Company overview</h5>
        <p>{p.summary}</p>
        <p className="sp-objective"><b>Long-term objective:</b> {p.objective}</p>
        <div className="sp-chips sp-values">{p.values.map(v => <span key={v}>{v}</span>)}</div>
      </section>
      <div className="sp-kb">
        <section className="sp-box">
          <h5>Departments <small>{p.departments.length}</small></h5>
          {p.departments.map((dp, i) => <button type="button" key={dp.name} className={'sp-dept' + (i === open ? ' active' : '')} onClick={() => setOpen(i)}><span className="sp-dot" style={{ background: TONES[i % TONES.length] }}></span>{dp.name}</button>)}
        </section>
        <section className="sp-box sp-dept-detail" key={dept.name}>
          <h5>{dept.name}</h5>
          <p>{dept.does}</p>
          <small>Head of department: {d.team.find(t => t.role === 'Head of ' + dept.name)?.name || 'Not assigned yet'}</small>
          <h5 className="sp-sub">How {d.org} works</h5>
          {p.processes.map(r => <div key={r} className="sp-row"><I d={P.book} size={14} /><span className="sp-grow">{r}</span></div>)}
        </section>
      </div>
    </>
  );
}

function More() {
  const apps: [string, string, string][] = [['Emails', P.mail, 'Inbox triage and drafted replies'], ['Reports', P.chart, 'Ready-made and custom reports'], ['Integrations', P.plug, 'Connect your tools and systems'], ['OI Workforce', P.people, 'Your OI Consultants and their roles'], ['Goals', P.target, 'Objectives and how you are tracking'], ['Settings', P.gear, 'Preferences, access and security']];
  return (
    <>
      <Head title="More" sub="Everything else in My OI." />
      <div className="sp-cats sp-apps">{apps.map(([n, ic, s], i) => <div key={n} className="sp-cat"><span style={{ color: TONES[i] }}><I d={ic} size={18} /></span><strong>{n}</strong><small>{s}</small></div>)}</div>
    </>
  );
}

const PAGES: Record<string, (p: { d: ShellData }) => ReactNode> = {
  'Command Centre': CommandCentre, Projects, Work, Documents, People, Meetings, 'Knowledge Bank': KnowledgeBank, More,
};

export function ShellPage({ tab, data }: { tab: string; data: ShellData }) {
  const Page = PAGES[tab];
  return Page ? <div className="sp-page" key={tab}><Page d={data} /><p className="sp-note">Your demo of {data.org}. Click <b>My OI</b> to talk to David about any of this.</p></div> : null;
}
