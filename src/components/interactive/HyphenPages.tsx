// Step 5 demo: the rest of the Hyphen OI pages as single static pages with dummy data (no login, nothing dynamic).
import { useState, type ReactNode } from 'react';
import { Hero, Tabs, Pill, Ic, Av, Avs, Avatar, DTable, ini } from './HyphenShell';
import { TABLE_PAGES, HyphenReports } from './HyphenTables';

const PEOPLE = ['Sarah Mensah', 'James Carter', 'Rachel Adams', 'Michael Carter', 'Priya Shah', 'Tom Fraser'];
const Btn = ({ children, pri, out, sm }: { children: ReactNode; pri?: boolean; out?: boolean; sm?: boolean }) => <span className={'hx-btn' + (pri ? ' pri' : '') + (out ? ' out' : '') + (sm ? ' sm' : '')}>{children}</span>;
const Search = ({ ph }: { ph: string }) => <label className="hx-in"><Ic n="search" s={13} /><input type="search" placeholder={ph} aria-label={ph} /></label>;
const Box = ({ title, link, children }: { title: string; link?: string; children: ReactNode }) => <section className="hx-box"><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><h4 className="hx-h">{title}</h4>{link && <span className="hx-mu" style={{ color: '#0A56F7' }}>{link}</span>}</div>{children}</section>;
const Kpi = ({ ic, tone, v, l, s }: { ic: string; tone: string; v: string; l: string; s: string }) => <div className="hx-kpi"><span className="ic" style={{ background: tone + '1A', color: tone }}><Ic n={ic} s={16} /></span><div><b>{v}</b><span>{l}</span><small>{s}</small></div></div>;
const Badge = ({ t, c }: { t: string; c: string }) => { const m: Record<string, [string, string]> = { blue: ['#EFF6FF', '#1D4ED8'], green: ['#ECFDF5', '#047857'], amber: ['#FFFBEB', '#B45309'], red: ['#FEF2F2', '#B91C1C'], violet: ['#F5F3FF', '#6D28D9'], gray: ['#F3F4F6', '#6B7280'] }; return <span className="hx-pill" style={{ background: m[c][0], color: m[c][1], borderRadius: 6 }}>{t}</span>; };

/* ---------------- Work ---------------- */
function Projects() {
  const [tab, setTab] = useState(0);
  const rows: [string, string, string, number, string, string, string, number][] = [
    ['GCB Implementation', 'Michael Carter', '12 of 18 tasks', 67, '20 Dec 2026', 'Active', 'At Risk', 3],
    ['OI Workforce Launch', 'Sarah Mensah', '21 of 24 tasks', 88, '15 Dec 2026', 'Active', 'On Track', 1],
    ['Hyphen Ghana Expansion', 'James Carter', '6 of 20 tasks', 30, '28 Feb 2027', 'Active', 'On Track', 2],
    ['Finance Transformation', 'Rachel Adams', '9 of 22 tasks', 41, '31 Mar 2027', 'On Hold', 'On Hold', 0],
    ['Brand Refresh', 'Priya Shah', '14 of 14 tasks', 100, '30 Nov 2026', 'Completed', 'Completed', 0],
  ];
  const st: Record<string, string> = { Active: 'blue', 'On Hold': 'violet', Completed: 'green' };
  const hl: Record<string, string> = { 'At Risk': 'amber', 'On Track': 'green', 'On Hold': 'violet', Completed: 'gray' };
  return (
    <div className="hx-pad">
      <Hero eyebrow="Projects" title="Projects" desc="Delivering what matters, together." slogan="Clarity turns ambition into achievement." actions={<Btn pri><Ic n="plus" s={13} />Create Project<Ic n="down" s={12} /></Btn>} />
      <div className="hx-kpis" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
        <Kpi ic="layers" tone="#0A56F7" v="18" l="Total Projects" s="Across organisation" /><Kpi ic="check" tone="#10B981" v="6" l="Completed" s="Delivered" /><Kpi ic="trend" tone="#3B82F6" v="9" l="Active" s="In progress" /><Kpi ic="clock" tone="#F59E0B" v="2" l="On Hold" s="Paused for now" /><Kpi ic="folder" tone="#6B7280" v="1" l="Archived" s="No longer active" />
      </div>
      <Tabs items={[{ label: 'All Projects', count: 18 }, { label: 'My Projects', count: 5 }, { label: 'Team Projects', count: 9 }, { label: 'Completed', count: 6 }]} on={tab} set={setTab} />
      <div className="hx-tool"><Search ph="Search projects..." /><Btn>Filters</Btn><span className="hx-btn"><Ic n="list" s={13} />List</span></div>
      <div className="hx-split" style={{ marginTop: 0 }}>
        <div className="hx-card hx-tbl"><table><thead><tr><th>Project</th><th>Owner</th><th>Progress</th><th>Due Date</th><th>Attention</th></tr></thead><tbody>
          {rows.map((r, i) => <tr key={r[0]}><td><span className="m">{r[0]}</span><span className="sub"><Badge t={r[5]} c={st[r[5]]} /> <Badge t={r[6]} c={hl[r[6]]} /></span></td><td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Av n={r[1]} i={i} />{r[1].split(' ')[0]}</span></td><td><span className="hx-bar"><i style={{ width: r[3] + '%' }} /></span><span className="sub" style={{ display: 'inline' }}>{r[2]}</span></td><td className="mu">{r[4]}</td><td><span className="hx-pill">{r[7]}</span></td></tr>)}
        </tbody></table></div>
        <div>
          <Box title="Project Details"><div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><svg width="74" height="74" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#E5E7EB" strokeWidth="6" /><circle cx="21" cy="21" r="15.9" fill="none" stroke="#10B981" strokeWidth="6" strokeDasharray="33 67" transform="rotate(-90 21 21)" /><circle cx="21" cy="21" r="15.9" fill="none" stroke="#3B82F6" strokeWidth="6" strokeDasharray="50 50" strokeDashoffset="-33" transform="rotate(-90 21 21)" /><circle cx="21" cy="21" r="15.9" fill="none" stroke="#F59E0B" strokeWidth="6" strokeDasharray="11 89" strokeDashoffset="-83" transform="rotate(-90 21 21)" /><text x="21" y="23" textAnchor="middle" fontSize="8" fontWeight="700" fill="#191D7B">33%</text></svg><div style={{ fontSize: 11, lineHeight: 1.8 }}>{[['Completed', '#10B981', 6], ['Active', '#3B82F6', 9], ['On Hold', '#F59E0B', 2], ['Archived', '#D1D5DB', 1]].map(([l, c, n]) => <div key={l as string}><i className="hx-dot" style={{ background: c as string, display: 'inline-block', marginRight: 6 }} />{l} <b>{n}</b></div>)}</div></div></Box>
          <Box title="Recent Activity" link="View all">{[['GCB Implementation – API dependency blocking UAT', '2 hours ago', '#EF4444'], ['OI Workforce Launch – Approval required for final budget', '4 hours ago', '#F59E0B'], ['Hyphen Ghana Expansion – Commercial terms need review', '6 hours ago', '#F59E0B']].map(([t, w, c]) => <div className="hx-row" key={t}><i className="hx-dot" style={{ background: c }} /><span className="g">{t}<small>{w}</small></span></div>)}</Box>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Connect ---------------- */
function Calendar() {
  const days = [['Mon', 7], ['Tue', 8], ['Wed', 9], ['Thu', 10], ['Fri', 11], ['Sat', 12], ['Sun', 13]] as const;
  const ev: [number, number, number, string, string, string][] = [ // day, start hour, hours, title, colour, bg
    [0, 9, 1, 'Weekly stand-up', '#3B82F6', '#EFF6FF'], [1, 11, 1.5, 'GCB workshop', '#3B82F6', '#EFF6FF'], [2, 14, 1, 'Board pack deadline', '#EF4444', '#FEF2F2'], [3, 10, 1, '1:1 with Michael', '#3B82F6', '#EFF6FF'],
    [4, 9.5, 1, 'Treasury review', '#3B82F6', '#EFF6FF'], [4, 13, 1.5, 'Client lunch', '#F59E0B', '#FFFBEB'], [4, 15.5, 1, 'Launch milestone', '#8B5CF6', '#F5F3FF'], [2, 8.5, 1, 'Gym', '#EC4899', '#FDF2F8'],
  ];
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16];
  return (
    <div className="hx-pad">
      <Hero eyebrow="Calendar" title="Your day, your commitments, your life." desc="Meetings, tasks and personal time — all in one place." actions={<Btn pri><Ic n="plus" s={13} />New Event</Btn>} />
      <div className="hx-split">
        <div className="hx-card" style={{ padding: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', gap: 2 }}>{['Day', 'Work week', 'Week', 'Month', 'Agenda'].map(v => <span key={v} className="hx-btn sm" style={v === 'Week' ? { background: 'linear-gradient(90deg,#0A56F7,#4DDDF6)', color: '#fff', border: 'none' } : { border: 'none' }}>{v}</span>)}</span>
            <Ic n="left" s={14} /><Ic n="right" s={14} /><b style={{ color: '#191D7B', fontSize: 14 }}>Dec 7 – 13, 2026</b>
          </div>
          <div style={{ display: 'flex', gap: 5, marginBottom: 8, flexWrap: 'wrap' }}>{['All calendars', 'Hyphen Calendar', 'Teams meetings', 'Microsoft Calendar', 'Google Calendar'].map((c, i) => <span key={c} className={'hx-fp' + (i < 2 ? ' on' : '')}>{c}</span>)}</div>
          <div className="hx-cal">
            <div />{days.map(([d, n]) => <div key={d} className={'hd' + (n === 11 ? ' today' : '')}>{d}<b>{n}</b></div>)}
            <div>{hours.map(h => <div key={h} className="tm">{h > 12 ? h - 12 : h} {h >= 12 ? 'PM' : 'AM'}</div>)}</div>
            {days.map((_, di) => <div key={di} className="col">{ev.filter(e => e[0] === di).map(e => <div key={e[3]} className="hx-ev" style={{ top: (e[1] - 8) * 38 + 2, height: e[2] * 38 - 3, borderColor: e[4], background: e[5], color: '#1F3440' }}><b>{e[3]}</b></div>)}</div>)}
          </div>
        </div>
        <div>
          <Box title="Next up" link="View all"><div style={{ background: '#F3F7FF', borderRadius: 10, padding: 10 }}><small style={{ color: '#1D5BF5', fontSize: 11 }}>Starts in 25 min</small><div style={{ fontWeight: 600, color: '#191D7B', fontSize: 13 }}>Treasury review</div><small className="hx-mu">9:30 – 10:30 AM · Hyphen Meet</small></div></Box>
          <Box title="Today’s focus" link="View all">{['Approve the lending policy', 'Send the weekly report', 'Review the board pack draft'].map(t => <div className="hx-row" key={t}><span style={{ width: 13, height: 13, border: '1.5px solid #B9C4CC', borderRadius: 3 }} /><span className="g">{t}</span></div>)}</Box>
          <Box title="Ask OI"><p className="hx-mu" style={{ margin: 0 }}>“What does my afternoon look like?”</p></Box>
        </div>
      </div>
    </div>
  );
}

function Meetings() {
  const [tab, setTab] = useState(0);
  const rows: [string, string, string, string, string, string][] = [
    ['Today · 10:00 – 11:00', 'Treasury review', 'Hyphen Meet', 'Starting soon', 'amber', 'Join'], ['Today · 14:00 – 14:30', 'GCB sync', 'Teams', 'Upcoming', 'blue', 'Open'],
    ['Tomorrow · 09:00 – 09:45', 'Weekly stand-up', 'Google Meet', 'Upcoming', 'blue', 'Open'], ['Mon · 11:00 – 12:00', 'Board finance committee', 'Hyphen Meet', 'Upcoming', 'blue', 'Open'],
  ];
  return (
    <div className="hx-pad">
      <Hero eyebrow="Meetings" title="Turn conversations into progress." desc="Prepare. Meet. Decide. Do." actions={<Btn pri><Ic n="plus" s={13} />Create meeting</Btn>} />
      <Tabs items={[{ label: 'Overview' }, { label: 'Upcoming' }, { label: 'Past Meetings' }]} on={tab} set={setTab} />
      <div className="hx-split" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="hx-card" style={{ padding: 14 }}><small className="hx-mu">Next meeting</small><h3 style={{ margin: '3px 0', fontSize: 15, color: '#191D7B' }}>Treasury review</h3><div className="hx-mu">Hyphen Meet · Host: Michael Carter · 10:00 – 11:00</div><div style={{ margin: '10px 0', background: '#FFFBEB', color: '#B45309', borderRadius: 8, padding: '8px 12px' }}>Starts in 25 minutes</div><Btn pri>Join</Btn></div>
        <div className="hx-kpis" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 0 }}>
          <Kpi ic="video" tone="#0A56F7" v="12" l="Meetings held" s="+20%" /><Kpi ic="checksq" tone="#10B981" v="28" l="Action items created" s="-10%" /><Kpi ic="shield" tone="#7F00FF" v="16" l="Decisions made" s="+45%" /><Kpi ic="clock" tone="#F59E0B" v="8" l="Commitments tracked" s="+33%" />
        </div>
      </div>
      <div className="hx-card" style={{ marginTop: 12 }}>
        <div style={{ padding: '12px 14px 4px' }}><h3 style={{ margin: 0, fontSize: 15, color: '#0B1F4D' }}>Your meetings</h3><span className="hx-mu">A list of your upcoming meetings, in chronological order.</span></div>
        <div className="hx-tool" style={{ margin: '8px 14px' }}><Search ph="Search meetings..." /><Btn>All dates<Ic n="down" s={12} /></Btn><Btn>All hosts<Ic n="down" s={12} /></Btn></div>
        <div className="hx-tbl"><table><thead><tr><th>Date & time</th><th>Meeting</th><th>Attendees</th><th>Type</th><th>Status</th><th /></tr></thead><tbody>{rows.map(r => <tr key={r[1]}><td className="mu">{r[0]}</td><td><span className="m">{r[1]}</span></td><td><Avs names={PEOPLE.slice(0, 3)} /></td><td><Badge t={r[2]} c="gray" /></td><td><Badge t={r[3]} c={r[4]} /></td><td><Btn sm pri={r[5] === 'Join'} out={r[5] !== 'Join'}>{r[5]}</Btn></td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
}

const Pane = ({ children, cls = '' }: { children: ReactNode; cls?: string }) => <div className={'hx-pane ' + cls} style={{ flex: cls.includes('hx-list') ? undefined : 1, overflow: 'hidden' }}>{children}</div>;
const Head = ({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) => <div style={{ padding: '12px 12px 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}><div><h3 style={{ margin: 0, fontSize: 15, color: '#191D7B' }}>{title}</h3>{sub && <div className="hx-mu" style={{ marginTop: 2 }}>{sub}</div>}</div>{right}</div>;

function Chat() {
  const list: [string, string, string, number][] = [['My OI (David)', 'Here is the summary you asked for', '10:24', 2], ['Michael Carter', 'Can you approve the pack?', '09:48', 0], ['Rachel Adams', 'Thanks!', 'Yesterday', 0], ['GCB Implementation', 'UAT starts Monday', 'Yesterday', 1], ['Finance Reporting OI', 'Variance report is ready', 'Mon', 0]];
  return (
    <div className="hx-body flush" style={{ width: '100%' }}>
      <Pane cls="hx-list"><Head title="Conversations" right={<span className="hx-btn pri sm">+ New</span>} /><div style={{ padding: '0 12px 6px' }}><Search ph="Search conversations..." /></div>
        <div className="hx-pills">{['All', 'People', 'Projects', 'Groups', 'My OI'].map((f, i) => <span key={f} className={'hx-fp' + (i === 0 ? ' on' : '')}>{f}</span>)}</div>
        <div style={{ overflow: 'auto', marginTop: 6 }}>{list.map((c, i) => <div key={c[0]} className={'hx-li' + (i === 0 ? ' on' : '')}><Avatar n={c[0]} i={i} /><div className="g"><b>{c[0]}<em>{c[2]}</em></b><p>{c[1]}</p></div>{c[3] > 0 && <i className="un">{c[3]}</i>}</div>)}</div></Pane>
      <Pane>
        <div style={{ padding: '10px 16px', borderBottom: '1px solid #EDF0F3', display: 'flex', alignItems: 'center', gap: 9 }}><Avatar n="My OI" i={6} size={32} /><b style={{ fontSize: 14 }}>My OI</b><Badge t="My OI" c="blue" /></div>
        <div className="hx-tabs" style={{ margin: '0 16px' }}><span className="hx-tab on">Chat</span><span className="hx-tab">Files <em>3</em></span></div>
        <div style={{ flex: 1, overflow: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="hx-bub them"><b style={{ fontSize: 11 }}>David · OI</b><br />Good morning. You have 3 meetings today and the board pack is due on Friday.<small>09:02</small></div>
          <div className="hx-bub me">Can you summarise where the Treasury review has got to?<small>09:03</small></div>
          <div className="hx-bub them">Two risks are open and one approval is waiting for you. I’ve attached the latest summary.<div style={{ marginTop: 6, border: '1px solid #E3E8EC', background: '#fff', borderRadius: 8, padding: '6px 9px', display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ color: '#DC2626' }}><Ic n="file" s={16} /></span>Treasury Review Summary.pdf</div><small>09:03</small></div>
        </div>
        <div className="hx-compose"><Ic n="clip" s={14} /><span>Message My OI...</span><Ic n="mic" s={14} /><span className="hx-btn pri sm" style={{ flex: 'none' }}><Ic n="send" s={12} /></span></div>
      </Pane>
    </div>
  );
}

function Calls() {
  const list: [string, string, string, string, string][] = [['Wellways Health', '+44 113 496 0404', 'Incoming', '4:12', 'Today'], ['Ravi Menon', '+44 161 496 0202', 'Outgoing', '2:40', 'Today'], ['Hannah Wright', '+44 20 7946 0101', 'Missed', '—', 'Yesterday'], ['GCB Bank', '+44 20 7946 0909', 'Incoming', '11:05', 'Mon']];
  const col: Record<string, string> = { Incoming: '#059669', Outgoing: '#0A56F7', Missed: '#EF4444' };
  return (
    <div className="hx-body flush" style={{ width: '100%' }}>
      <Pane cls="hx-list w2"><Head title="Calls" sub="Every call on your OI Call Centre numbers." right={<Ic n="refresh" s={14} />} />
        <div className="hx-pills">{['All', 'Incoming', 'Outgoing', 'Missed'].map((f, i) => <span key={f} className={'hx-fp' + (i === 0 ? ' on' : '')}>{f}</span>)}</div>
        <div style={{ padding: '8px 12px' }}><Search ph="Search by name or phone number…" /></div>
        <div style={{ overflow: 'auto' }}>{list.map((c, i) => <div key={c[0]} className={'hx-li' + (i === 0 ? ' on' : '')}><Avatar n={c[0]} i={i + 1} /><div className="g"><b>{c[0]}<em>{c[4]}</em></b><p>{c[1]}</p><p style={{ color: col[c[2]] }}>{c[2]} · {c[3]}</p></div></div>)}</div></Pane>
      <Pane>
        <div style={{ padding: 14, overflow: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Avatar n="Wellways Health" i={1} size={40} /><div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>Wellways Health</b><div className="hx-mu">+44 113 496 0404 · Incoming · 4:12</div></div><Btn sm><Ic n="mail" s={12} /></Btn><Btn sm><Ic n="phone" s={12} /></Btn></div>
          <div style={{ margin: '12px 0', background: '#EEF3FF', borderRadius: 10, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ color: '#0A56F7' }}>▶</span><span style={{ flex: 1, height: 6, borderRadius: 4, background: '#DCE6FB' }}><i style={{ display: 'block', width: '35%', height: '100%', background: '#0A56F7', borderRadius: 4 }} /></span><small>1:26 / 4:12</small></div>
          <Box title="AI summary"><p style={{ margin: 0, color: '#6D28D9', fontWeight: 600, fontSize: 11.5 }}>Assessment: positive</p><p style={{ margin: '4px 0 0', color: '#5B6B76', lineHeight: 1.5 }}>The customer asked for an updated statement and the next payment date. David agreed to send both by 2pm and logged a follow-up task.</p></Box>
          <Box title="Conversation"><div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><div className="hx-bub them" style={{ background: '#EFF6FF' }}>Hi, I wanted to check on the updated statement.<small>0:04</small></div><div className="hx-bub me" style={{ background: '#F5F6F8' }}>Of course. I’ll send it over by 2pm today.<small>0:11</small></div></div></Box>
        </div>
      </Pane>
    </div>
  );
}

function WhatsApp() {
  const list: [string, string, string, number][] = [['Wellways Health', 'Thanks for sending the document...', '10:24', 2], ['James Carter', 'Can we schedule a call this week?', '09:48', 0], ['Sarah Mensah', 'Perfect, thank you!', 'Yesterday', 0], ['GCB Bank', 'Here is the updated proposal.', 'Yesterday', 0], ['Operations Team', 'You: Great progress this week!', 'Mon', 0]];
  return (
    <div className="hx-body flush" style={{ width: '100%' }}>
      <Pane cls="hx-list w2"><Head title="WhatsApp" right={<span style={{ display: 'inline-flex' }}><span className="hx-btn sm pri" style={{ borderRadius: '7px 0 0 7px' }}>Work</span><span className="hx-btn sm" style={{ borderRadius: '0 7px 7px 0' }}>Private</span></span>} />
        <div className="hx-pills">{['All', 'Unread (3)', 'Favourites', 'Groups'].map((f, i) => <span key={f} className={'hx-fp' + (i === 0 ? ' on' : '')}>{f}</span>)}</div>
        <div style={{ padding: '8px 12px' }}><Search ph="Search conversations..." /></div>
        <div style={{ overflow: 'auto' }}>{list.map((c, i) => <div key={c[0]} className={'hx-li' + (i === 0 ? ' on' : '')}><Avatar n={c[0]} i={i} size={38} /><div className="g"><b>{c[0]}<em>{c[2]}</em></b><p>{c[1]}</p></div>{c[3] > 0 && <i className="un">{c[3]}</i>}</div>)}</div></Pane>
      <Pane>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #EDF0F3', display: 'flex', alignItems: 'center', gap: 9 }}><Avatar n="Wellways Health" i={0} /><div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>Wellways Health</b><div className="hx-mu">Healthcare Provider</div></div><Ic n="phone" s={15} /><Ic n="video2" s={15} /><Ic n="search" s={15} /></div>
        <div style={{ flex: 1, overflow: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 8, background: '#F6F8F7' }}>
          <div style={{ background: '#FFFBEB', color: '#78350F', borderRadius: 8, padding: '6px 10px', fontSize: 11 }}>This is a Work conversation.</div>
          <span className="hx-pill" style={{ alignSelf: 'center' }}>Today</span>
          <div className="hx-bub them" style={{ background: '#fff' }}>Hi Cliff, I wanted to follow up on the updated statement we requested last week. Is there an update?<small>09:12</small></div>
          <div className="hx-bub me" style={{ background: '#D1FAE5' }}>Hi, thanks for getting in touch. I’m checking with the team and will come back to you shortly.<small>09:15 ✓✓</small></div>
          <div className="hx-bub them" style={{ background: '#fff' }}>That’s great, thank you. Also, could you confirm the next payment date?<small>09:17</small></div>
          <div className="hx-bub me" style={{ background: '#D1FAE5' }}>I’ll confirm the next payment date and include it in the updated statement. I’ll be back to you by 2pm today.<small>09:20 ✓✓</small></div>
        </div>
        <div className="hx-compose" style={{ borderRadius: 99 }}><span>Type a message...</span><Ic n="send" s={14} /></div>
      </Pane>
    </div>
  );
}

function Email() {
  const list: [string, string, string, string][] = [['Michael Carter', 'Board pack – final review', 'Can you check the revised numbers on page 4 before…', '10:12'], ['Wellways Health', 'Re: Service agreement', 'Thanks for the quick turnaround. We have a couple of…', '09:31'], ['Rachel Adams', 'Starter checklist for Emma', 'All set for Monday — laptop and accounts are ready.', 'Yesterday'], ['GCB Bank', 'UAT schedule', 'Attached is the proposed UAT schedule for next week.', 'Yesterday'], ['Hyphen Billing', 'Invoice INV-1094', 'Your December invoice is now available.', 'Mon']];
  return (
    <div className="hx-body flush" style={{ width: '100%' }}>
      <Pane cls="hx-list w2"><Head title="Email" sub="All your connected inboxes in one place." right={<span className="hx-btn pri sm"><Ic n="plus" s={12} />Compose</span>} />
        <div className="hx-pills">{['All Mail', 'Inbox', 'Unread', 'Sent', 'Drafts'].map((f, i) => <span key={f} className={'hx-fp' + (i === 1 ? ' on' : '')}>{f}</span>)}</div>
        <div style={{ padding: '8px 12px' }}><Search ph="Search Emails…" /></div>
        <div style={{ overflow: 'auto' }}>{list.map((c, i) => <div key={c[1]} className={'hx-li' + (i === 0 ? ' on' : '')}><Avatar n={c[0]} i={i} /><div className="g"><b>{c[0]}<em>{c[3]}</em></b><p style={{ color: '#1F3440', fontWeight: 500 }}>{c[1]}</p><p>{c[2]}</p></div></div>)}</div></Pane>
      <Pane>
        <div style={{ padding: 16, overflow: 'auto' }}>
          <h3 style={{ margin: 0, fontSize: 16, color: '#191D7B' }}>Board pack – final review</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, margin: '10px 0' }}><Avatar n="Michael Carter" i={0} /><div style={{ flex: 1 }}><b>Michael Carter</b><div className="hx-mu">to me · 10:12</div></div><Btn sm>Reply</Btn><Btn sm>Forward</Btn></div>
          <p style={{ lineHeight: 1.6, color: '#364652', fontSize: 12.5 }}>Hi,<br /><br />Can you check the revised numbers on page 4 before we send the pack to the board? The treasury section changed after Tuesday’s review, and I’d like a second pair of eyes on the cashflow forecast.<br /><br />Thanks,<br />Michael</p>
          <Box title="OI insight"><span className="hx-mu"><Ic n="spark" s={12} /> Expected by Friday 12:00. David has already drafted a reply.</span></Box>
        </div>
      </Pane>
    </div>
  );
}

function Teams() {
  const teams: [string, string, number, string[]][] = [['Finance', 'Budgets, treasury and reporting', 9, ['General', 'Month-end', 'Board pack']], ['Operations', 'Delivery and customer service', 18, ['General', 'Incidents', 'Rota']], ['Sales', 'Pipeline, deals and accounts', 12, ['General', 'Pipeline', 'Wins']], ['People & Culture', 'Hiring, onboarding and wellbeing', 4, ['General', 'Hiring']], ['Technology', 'Product, platform and security', 6, ['General', 'Releases', 'On-call']], ['Leadership', 'Executive decisions and strategy', 5, ['General', 'Decisions']]];
  return (
    <div className="hx-pad">
      <Head title="Teams" sub="Your organisation’s teams, their members and channels." right={<Btn pri><Ic n="plus" s={13} />New team</Btn>} />
      <div className="hx-tool" style={{ margin: '4px 0 12px' }}><Search ph="Search teams..." /></div>
      <div className="hx-grid">{teams.map((t, i) => <div key={t[0]} className="hx-gcard"><div style={{ display: 'flex', gap: 9, alignItems: 'center' }}><span className="hx-logo" style={{ background: ['#0A56F7', '#7C4DDB', '#1E9E7A', '#D9468F', '#E08A1E', '#2E8FD6'][i] }}>{ini(t[0])}</span><div><h4>{t[0]}</h4><small className="hx-mu">{t[2]} members</small></div></div><p>{t[1]}</p><div>{t[3].map(c => <span key={c} className="hx-chip b"># {c}</span>)}</div><Avs names={PEOPLE.slice(0, 4)} /></div>)}</div>
    </div>
  );
}

function InfoHub() {
  const docs: [string, string, string, string, string[]][] = [['Treasury Policy.docx', 'Document', '4 Dec 2026', '182 KB', ['Finance', 'Policy']], ['Board Pack – December.pptx', 'Presentation', '8 Dec 2026', '4.2 MB', ['Board', 'Finance']], ['Liquidity Report.xlsx', 'Spreadsheet', '9 Dec 2026', '640 KB', ['Treasury']], ['Weekly stand-up recording.mp4', 'Video', '7 Dec 2026', '88 MB', ['Operations']], ['Supplier Contract – Vegetables.pdf', 'Document', '1 Dec 2026', '1.1 MB', ['Procurement', 'Legal']]];
  const ty: [string, string, number][] = [['All types', '#0A56F7', 124], ['Documents', '#3B82F6', 58], ['Spreadsheets', '#10B981', 21], ['Presentations', '#F97316', 17], ['Videos', '#F43F5E', 9], ['Meetings', '#6366F1', 12]];
  return (
    <div className="hx-pad">
      <Hero eyebrow="Information Hub" title="Information Hub" desc="Find. Understand. Learn. Put knowledge to work." slogan="If people leave, their knowledge shouldn’t." actions={<><span className="hx-btn out"><Ic n="folder" s={13} />New Folder</span><Btn pri><Ic n="upload" s={13} />Upload / Add</Btn></>} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '12px 0' }}><span className="hx-btn pri">All Information</span><span className="hx-btn out"><Ic n="book" s={13} />Knowledge Bank</span><span style={{ flex: 1 }} /><Search ph="Search documents by title or file name..." /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', gap: 14 }}>
        <div><div className="hx-lbl" style={{ paddingLeft: 0 }}>Folders</div>{['My Files', 'Shared with Me', 'Finance', 'Operations'].map(f => <div key={f} className="hx-row" style={{ border: 'none', padding: '4px 0' }}><Ic n="folder" s={14} />{f}</div>)}
          <div className="hx-lbl" style={{ paddingLeft: 0, marginTop: 8 }}>Filter by type</div>{ty.map(t => <div key={t[0]} className="hx-row" style={{ border: 'none', padding: '4px 0' }}><span style={{ width: 20, height: 20, borderRadius: 6, background: t[1] + '22', color: t[1], display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic n="file" s={11} /></span><span className="g">{t[0]}</span><small>{t[2]}</small></div>)}</div>
        <div><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><div><b style={{ fontSize: 14, color: '#191D7B' }}>All Documents</b><div className="hx-mu">124 results</div></div><Btn sm>Most relevant<Ic n="down" s={12} /></Btn></div>
          <div className="hx-card">{docs.map((d, i) => <div key={d[0]} className="hx-row" style={{ padding: '9px 12px' }}><span style={{ width: 30, height: 30, borderRadius: 8, background: ['#EFF6FF', '#FFF7ED', '#ECFDF5', '#FFF1F2', '#EFF6FF'][i], color: ['#3B82F6', '#F97316', '#10B981', '#F43F5E', '#3B82F6'][i], display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic n="file" s={15} /></span><span className="g"><b>{d[0]}</b><small>{d[1]} · {d[2]} · {d[3]}</small></span><span>{d[4].map(c => <span key={c} className="hx-chip b" style={{ borderRadius: 99 }}>{c}</span>)}</span></div>)}</div></div>
      </div>
    </div>
  );
}

/* ---------------- Organisation ---------------- */
function PeoplePage() {
  const tone: Record<string, string> = { red: '#FEF2F2|#B91C1C', green: '#ECFDF5|#047857', blue: '#EFF6FF|#1D4ED8', amber: '#FFFBEB|#B45309' };
  const T = ({ c, t }: { c: string; t: string }) => { const [b, f] = tone[c].split('|'); return <span className="hx-pill" style={{ background: b, color: f, borderRadius: 6 }}>{t}</span>; };
  return (
    <div className="hx-pad"><div className="hx-split" style={{ gridTemplateColumns: '1fr 210px', marginTop: 0 }}>
      <div>
        <div className="hx-card" style={{ padding: 14, display: 'flex', gap: 14 }}>
          <Avatar n="Sarah Mensah" i={7} size={84} />
          <div style={{ flex: 1 }}><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><b style={{ fontSize: 17, color: '#191D7B' }}>Sarah Mensah</b><span style={{ color: '#F59E0B' }}><Ic n="star" s={14} /></span><span className="hx-pill g">Active</span></div><div style={{ color: '#5E00BF', fontWeight: 600, margin: '2px 0' }}>Finance Director</div><div className="hx-mu"><Ic n="bldg" s={12} /> Finance · 10:42 AM GMT</div><p className="hx-mu" style={{ margin: '6px 0 0', lineHeight: 1.5 }}>Leads treasury, reporting and the finance transformation programme.</p></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className="hx-btn sm" style={{ background: '#5E00BF', color: '#fff', border: 'none' }}>Chat</span><Btn sm>Meet</Btn><Btn sm>Share</Btn></div>
        </div>
        <Box title="Executive summary"><p style={{ margin: 0, color: '#5B6B76', lineHeight: 1.5 }}>Sarah is leading four finance initiatives. <b>Treasury Risk Review</b> requires attention; Month-end Close is in progress and the Board Pack is on schedule.</p></Box>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Box title="Current Work" link="View all">{[['Treasury Risk Review', 'Due tomorrow', 'red', 'High'], ['Board Pack Preparation', 'Due in 5 days', 'green', 'On Track'], ['Finance Transformation', 'Ongoing', 'amber', 'Medium']].map(r => <div className="hx-row" key={r[0]}><span className="g">{r[0]}<small>{r[1]}</small></span><T c={r[2]} t={r[3]} /></div>)}</Box>
          <Box title="Team & Network" link="View all">{[['Michael Carter', 'Finance Director', 'blue', 'Reports to'], ['James Smith', 'Senior Accountant', 'green', 'Direct Report'], ['Rachel Adams', 'Head of Reporting', 'amber', 'Peer']].map((r, i) => <div className="hx-row" key={r[0]}><Av n={r[0]} i={i} /><span className="g">{r[0]}<small>{r[1]}</small></span><T c={r[2]} t={r[3]} /></div>)}</Box>
        </div>
        <Box title="Employee Information"><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 18px' }}>{[['Job Title', 'Finance Director'], ['Department', 'Finance'], ['Location', 'London'], ['Work Email', 'sarah.mensah@example.com'], ['Start Date', '3 Mar 2021'], ['Employment Status', 'Active']].map(([l, v]) => <div key={l}><small className="hx-mu">{l}</small><div style={{ fontWeight: 500 }}>{v}</div></div>)}</div></Box>
      </div>
      <div>
        <Box title="Workload"><b style={{ fontSize: 18, color: '#191D7B' }}>Medium</b><div className="hx-mu">Estimated from 9 open tasks</div></Box>
        <Box title="Risk"><b style={{ color: '#B91C1C' }}>Treasury Risk Review</b><div className="hx-mu">High impact</div></Box>
        <Box title="Impact"><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{[['People', '18'], ['Projects', '4'], ['Revenue', '£32M'], ['Processes', '6']].map(([l, v]) => <div key={l}><small className="hx-mu">{l}</small><div style={{ fontWeight: 700, color: '#191D7B' }}>{v}</div></div>)}</div></Box>
        <Box title="Upcoming">{[['Treasury Review Meeting', 'Tomorrow 10:00 AM'], ['Board Finance Committee', 'Friday 9:30 AM']].map(r => <div className="hx-row" key={r[0]}><span className="g">{r[0]}<small>{r[1]}</small></span></div>)}</Box>
      </div>
    </div></div>
  );
}

function Marketplace() {
  const cards: [string, string, string[], number][] = [['Operations Lead', 'Coordinates daily operations, tracks KPIs and keeps teams aligned on priorities.', ['Operations', 'Planning', 'KPIs'], 128], ['Financial Analyst', 'Prepares forecasts, variance reports and month-end packs from your finance data.', ['Finance', 'Forecasting'], 96], ['Compliance Officer', 'Monitors policies and regulations and flags gaps before they become findings.', ['Compliance', 'Audit'], 74], ['Project Coordinator', 'Tracks milestones, chases updates and keeps every project plan current.', ['Projects', 'Reporting'], 111], ['Risk Analyst', 'Scores and monitors risks, and prepares committee-ready risk summaries.', ['Risk', 'Analysis'], 58], ['HR Partner', 'Handles onboarding, leave questions and people policy queries.', ['HR', 'Onboarding'], 83]];
  return (
    <div className="hx-pad">
      <Hero eyebrow="Marketplace" title="Consultant Library" desc="Browse and deploy AI consultant role templates for your organisation." slogan="The right expertise, ready when you are." />
      <div style={{ display: 'flex', gap: 14, margin: '12px 0', fontSize: 11 }}>{[['1', 'Describe your need'], ['2', 'View matched OI Consultants'], ['3', 'Personalise & acquire'], ['4', 'Appoint to your workforce']].map(([n, t], i) => <span key={n} style={{ display: 'flex', alignItems: 'center', gap: 6, color: i === 1 ? '#0A56F7' : '#7A8A94', fontWeight: i === 1 ? 600 : 400 }}><b style={{ width: 20, height: 20, borderRadius: '50%', background: i === 1 ? '#0A56F7' : i === 0 ? '#7C93C9' : '#E4E9F2', color: i === 2 || i === 3 ? '#7A8A94' : '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>{n}</b>{t}</span>)}</div>
      <div className="hx-tool" style={{ margin: '0 0 10px', flexWrap: 'wrap' }}>{['Industry', 'Skills / Specialism', 'Type', 'Experience Level', 'Availability'].map(f => <Btn key={f}>{f}<Ic n="down" s={12} /></Btn>)}<span style={{ flex: 1 }} /><span className="hx-mu">Sort by: Best match</span></div>
      <div className="hx-mu" style={{ marginBottom: 8 }}><b style={{ color: '#191D7B' }}>6 OI Consultants</b> match your requirements</div>
      <div className="hx-grid">{cards.map((c, i) => <div key={c[0]} className="hx-gcard"><div style={{ display: 'flex', gap: 9 }}><span style={{ position: 'relative' }}><Avatar n={c[0]} i={i} size={38} /><b style={{ position: 'absolute', left: -3, bottom: -3, background: '#0A56F7', color: '#fff', fontSize: 8, borderRadius: '50%', width: 15, height: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>OI</b></span><h4 style={{ flex: 1 }}>{c[0]}</h4><Ic n="bookmark" s={14} /></div><p>{c[1]}</p><div>{c[2].map(s => <span key={s} className="hx-chip b">{s}</span>)}</div><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span><b>{c[3]}</b> <small className="hx-mu">Deployments</small></span><Btn sm out>View details →</Btn></div></div>)}</div>
    </div>
  );
}

function Consultants() {
  const rows: [string, string, string, number, string][] = [['David', 'Executive OI', 'Works with you across the whole workspace', 98, 'Online'], ['Finance Reporting OI', 'Finance', 'Prepares reports and variance analysis', 91, 'Online'], ['Treasury OI', 'Finance', 'Liquidity forecasting and risk monitoring', 88, 'Online'], ['Compliance OI', 'Governance', 'Policy monitoring and evidence collection', 84, 'Busy'], ['Customer Support OI', 'Operations', 'First-line answers and ticket triage', 79, 'Online']];
  return (
    <div className="hx-pad"><Head title="OI Consultants" sub="The OI team working alongside your people." right={<Btn pri><Ic n="plus" s={13} />Appoint consultant</Btn>} />
      <div className="hx-grid" style={{ marginTop: 8 }}>{rows.map((r, i) => <div key={r[0]} className="hx-gcard"><div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><Avatar n={r[0]} i={i} size={38} /><div style={{ flex: 1 }}><h4>{r[0]}</h4><small className="hx-mu">{r[1]}</small></div><Pill v={r[4] === 'Online' ? 'active' : 'pending'} /></div><p>{r[2]}</p><div><span className="hx-bar" style={{ width: 90 }}><i style={{ width: r[3] + '%' }} /></span><small className="hx-mu">{r[3]}% trust score</small></div></div>)}</div>
    </div>
  );
}

function Workflows() {
  const wf: [string, string, string, string][] = [['New starter onboarding', '6 steps · HR → IT → Manager', 'active', 'Ran 12 times this month'], ['Invoice approval', '4 steps · Finance → Director', 'active', 'Ran 48 times this month'], ['Customer complaint handling', '5 steps · Support → Operations', 'active', 'Ran 9 times this month'], ['Quarterly risk review', '7 steps · Risk → Committee', 'draft', 'Not run yet']];
  return (
    <div className="hx-pad"><Head title="Workflows" sub="Repeatable processes your OI consultants and people follow." right={<Btn pri><Ic n="plus" s={13} />New workflow</Btn>} />
      <div className="hx-card" style={{ marginTop: 8 }}>{wf.map(w => <div key={w[0]} className="hx-row" style={{ padding: '12px 14px' }}><span style={{ width: 32, height: 32, borderRadius: 9, background: '#EEF3FF', color: '#0A56F7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic n="flow" s={16} /></span><span className="g"><b>{w[0]}</b><small>{w[1]}</small></span><small>{w[3]}</small><Pill v={w[2]} /></div>)}</div>
    </div>
  );
}

function Reports() {
  const reps: [string, string, string, string, boolean, string][] = [['Workforce Performance', 'Workforce', 'Aggregated performance metrics across all OI roles including task completion, accuracy and stakeholder satisfaction.', 'Today at 09:15', true, '#0A56F7'], ['Project Completion', 'Projects', 'Status and progress overview of all active, paused and completed workstreams with milestone tracking.', 'Yesterday at 17:30', false, '#10B981'], ['Approval Turnaround', 'Governance', 'Average time from approval request to decision, broken down by category, priority and approver.', '2 days ago', true, '#F59E0B'], ['Compliance Score', 'Compliance', 'Organisation-wide compliance score with drill-down by department, role and framework.', 'Today at 06:00', false, '#8B5CF6']];
  return (
    <div className="hx-pad"><h2 style={{ margin: 0, fontSize: 19 }}>Reports</h2><p className="hx-mu" style={{ margin: '3px 0 12px' }}>Generate, schedule and download workforce intelligence reports — outputs, analyses and governed decisions in one source-transparent view.</p>
      <div className="hx-kpis" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginTop: 0 }}>{[['Reports available', '6', 'Across all categories'], ['Scheduled', '2', 'Auto-generated on schedule'], ['On demand', '4', 'Generate when needed'], ['Avg compliance', '94%', 'Organisation-wide score']].map(([l, v, s]) => <div key={l} className="hx-kpi plain"><span style={{ textTransform: 'uppercase', fontSize: 10 }}>{l}</span><b style={{ fontSize: 22 }}>{v}</b><small>{s}</small></div>)}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '14px 0 8px' }}><b style={{ fontSize: 11, letterSpacing: '.08em', color: '#7A8A94' }}>AVAILABLE REPORTS</b><span style={{ display: 'inline-flex' }}>{['All', 'Scheduled', 'On demand'].map((f, i) => <span key={f} className="hx-btn sm" style={i === 0 ? { background: '#1F3440', color: '#fff', borderColor: '#1F3440' } : {}}>{f}</span>)}</span></div>
      {reps.map(r => <div key={r[0]} className="hx-card" style={{ padding: 12, marginBottom: 8, display: 'flex', gap: 11 }}><span style={{ width: 34, height: 34, borderRadius: 9, background: r[5] + '1A', color: r[5], display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Ic n="file" s={16} /></span><div style={{ flex: 1 }}><div style={{ display: 'flex', gap: 5 }}><span className="hx-pill">Report</span><span className="hx-pill">{r[1]}</span>{r[4] && <span className="hx-pill b">Scheduled</span>}</div><b style={{ fontSize: 13.5 }}>{r[0]}</b><p className="hx-mu" style={{ margin: '2px 0 0' }}>{r[2]}</p></div><small className="hx-mu">{r[3]}</small></div>)}
    </div>
  );
}

/* ---------------- hyphenOne ---------------- */
function Conversations() {
  const list: [string, string, string, number, string][] = [['Hannah Wright', 'Thanks, that works for us.', '2h', 0, 'SMS'], ['Ravi Menon', 'You: Sending the quote now', '3h', 2, 'Email'], ['Olivia Bennett', 'Can we move the call to Friday?', '5h', 1, 'WhatsApp'], ['Marcus Hill', 'Perfect, see you then', '1d', 0, 'SMS']];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div style={{ padding: '10px 16px', borderBottom: '1px solid #EDF0F3', display: 'flex', alignItems: 'center', gap: 9 }}><span style={{ color: '#0A56F7' }}><Ic n="msgs" s={18} /></span><div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>Conversations</b><div className="hx-mu">Organisation’s hyphenOne account · Acme Corp · read-only</div></div><i className="hx-dot" style={{ background: '#10B981' }} /><span className="hx-mu">Live</span><Btn sm><Ic n="refresh" s={12} />Refresh</Btn></div>
      <div className="hx-body flush" style={{ flex: 1, minHeight: 0 }}>
        <Pane cls="hx-list w2"><div className="hx-tabs" style={{ margin: '4px 12px 0' }}>{['All', 'Unread', 'Recent', 'Starred'].map((t, i) => <span key={t} className={'hx-tab' + (i === 0 ? ' on' : '')}>{t}</span>)}</div>
          <div className="hx-pills">{['All channels', 'Email', 'SMS', 'WhatsApp', 'Calls'].map((f, i) => <span key={f} className={'hx-fp' + (i === 0 ? ' on' : '')}>{f}</span>)}</div>
          <div style={{ padding: '8px 12px 2px' }}><Search ph="Search name, email, phone…" /></div><div className="hx-mu" style={{ padding: '2px 12px 6px' }}>1,248 conversations</div>
          <div style={{ overflow: 'auto' }}>{list.map((c, i) => <div key={c[0]} className={'hx-li' + (i === 0 ? ' on' : '')}><Avatar n={c[0]} i={i} /><div className="g"><b>{c[0]}<em>{c[2]}</em></b><p>{c[1]}</p></div>{c[3] > 0 && <i className="un">{c[3]}</i>}</div>)}</div></Pane>
        <Pane>
          <div style={{ padding: '9px 16px', borderBottom: '1px solid #EDF0F3' }}><b>Hannah Wright</b><div className="hx-mu">hannah@northwind.example · +44 20 7946 0101</div></div>
          <div style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 8, background: '#F8FAFB', overflow: 'auto' }}>
            <span className="hx-pill" style={{ alignSelf: 'center', background: '#fff', border: '1px solid #E3E8EC' }}>Today</span>
            <div className="hx-bub them">Hi, could you resend the proposal? I can’t find it.<small>09:02</small></div>
            <div className="hx-bub me" style={{ background: '#0A56F7', color: '#fff' }}>Of course — sending it over now.<small style={{ color: 'rgba(255,255,255,.7)' }}>09:05</small></div>
            <div className="hx-bub them">Thanks, that works for us.<small>09:40</small></div>
          </div>
          <div className="hx-note" style={{ margin: 0, padding: 8 }}>Read-only — reply from hyphenOne.</div>
        </Pane>
        <div style={{ width: 210, flex: 'none', borderLeft: '1px solid #EDF0F3', padding: 12 }}><b style={{ fontSize: 13 }}>Contact details</b><div style={{ textAlign: 'center', margin: '12px 0' }}><Avatar n="Hannah Wright" i={0} size={46} /><div style={{ fontWeight: 600, marginTop: 4 }}>Hannah Wright</div><small className="hx-mu">Northwind Traders</small></div>{[['Email', 'hannah@northwind.example'], ['Phone', '+44 20 7946 0101'], ['Source', 'Website'], ['Time zone', 'Europe/London']].map(([l, v]) => <div key={l} style={{ marginBottom: 7 }}><small className="hx-mu">{l}</small><div>{v}</div></div>)}<div><span className="hx-chip">Customer</span><span className="hx-chip">Priority</span><span className="hx-chip">2026</span></div></div>
      </div>
    </div>
  );
}

/* ---------------- System ---------------- */
function Integrations() {
  const items: [string, string, string, string, string][] = [['Microsoft Teams', 'Communication', 'Connected', 'Last synced 5 min ago', '#5059C9'], ['Slack', 'Communication', 'Available', 'Connect channels, conversations and files.', '#4A154B'], ['Google Workspace', 'Calendar', 'Connected', 'Last synced 12 min ago', '#1A73E8'], ['HubSpot', 'CRM', 'Need attention', 'Reconnect to resume syncing.', '#FF7A59'], ['Jira', 'Project Management', 'Available', 'Connect Jira projects and issues.', '#0052CC'], ['Hyphen CRM', 'CRM', 'Connected', 'Last synced 2 min ago', '#0A56F7'], ['Outlook', 'Email', 'Connected', 'Last synced 8 min ago', '#0078D4'], ['Workday', 'HR', 'Available', 'Connect people and workforce data.', '#F5A100'], ['Zoom', 'Meetings', 'Available', 'Coming soon', '#2D8CFF']];
  const sc: Record<string, string> = { Connected: '#16A34A', 'Need attention': '#DC2626', Available: '#475569' };
  const dc: Record<string, string> = { Connected: '#22C55E', 'Need attention': '#EF4444', Available: '#94A3B8' };
  return (
    <div className="hx-pad">
      <Hero eyebrow="Integrations" title="Integrations" desc="Connect your existing tools to the Hyphen OI Workforce platform." slogan="Every tool connected, every insight shared." actions={<><span className="hx-btn out">Request Integration</span><Btn pri><Ic n="plus" s={13} />Add Integration</Btn></>} />
      <div className="hx-kpis" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}><Kpi ic="check" tone="#1FA75B" v="4" l="Connected" s="Actively syncing" /><Kpi ic="alert" tone="#F5A100" v="1" l="Need attention" s="Action required" /><Kpi ic="plug" tone="#2F8BE6" v="4" l="Available" s="Ready to connect" /></div>
      <div style={{ display: 'flex', gap: 6, margin: '12px 0', flexWrap: 'wrap' }}>{['All (9)', 'Connected (4)', 'Need attention (1)', 'Available (4)'].map((f, i) => <span key={f} className="hx-btn sm" style={i === 0 ? { background: 'linear-gradient(90deg,#0A56F7,#4DDDF6)', color: '#fff', border: 'none', borderRadius: 99 } : { borderRadius: 99 }}>{f}</span>)}</div>
      <div className="hx-grid">{items.map(it => <div key={it[0]} className="hx-gcard"><div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><span className="hx-logo" style={{ background: it[4] }}>{it[0][0]}</span><div style={{ flex: 1, minWidth: 0 }}><h4>{it[0]}</h4><span className="hx-chip">{it[1]}</span></div><span className={'hx-sw' + (it[2] === 'Connected' ? ' on' : '')} /></div><div style={{ color: sc[it[2]], fontSize: 11.5 }}><i className="hx-dot" style={{ background: dc[it[2]], display: 'inline-block', marginRight: 6 }} />{it[2]}</div><p>{it[3]}</p><Btn sm out={it[2] === 'Connected'} pri={it[2] !== 'Connected'}>{it[2] === 'Connected' ? 'Configure' : it[2] === 'Need attention' ? 'Fix issue' : 'Connect'}</Btn></div>)}</div>
    </div>
  );
}

function Wallet() {
  return (
    <div className="hx-pad">
      <Hero eyebrow="System" title="Wallet" desc="Your organisation’s wallet — money and points shared by everyone." />
      <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        <Box title="Organisation wallet"><p className="hx-mu" style={{ margin: '0 0 8px' }}>One balance shared by the whole organisation, not one per person.</p><div className="hx-2"><div className="hx-kpi plain"><span><Ic n="wallet" s={12} /> Amount</span><b style={{ fontSize: 26 }}>£2,450.00</b></div><div className="hx-kpi plain"><span><Ic n="coins" s={12} /> Points</span><b style={{ fontSize: 26 }}>2,450</b><small>£1 = 1 point</small></div></div><p className="hx-mu" style={{ margin: '8px 0 0' }}>Last updated 9 Dec 2026 · <span style={{ color: '#B45309' }}>2 requests waiting for approval</span></p></Box>
        <Box title="Request money"><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><div><small className="hx-mu">Amount</small><div className="hx-compose" style={{ margin: '3px 0' }}><span>0.00</span></div></div><div><small className="hx-mu">Note</small><div className="hx-compose" style={{ margin: '3px 0' }}><span>e.g. Bank transfer ref. 12345</span></div></div></div><Btn pri>Request money</Btn></Box>
        <Box title="Requests"><DTable cols={['Amount', 'Requested by', 'Date', 'Status']} rows={[['£500.00', 'James Carter', '9 Dec 2026', { p: 'pending' }], ['£1,000.00', 'Sarah Mensah', '2 Dec 2026', { p: 'approved' }], ['£250.00', 'Priya Shah', '28 Nov 2026', { p: 'rejected' }]]} /></Box>
      </div>
    </div>
  );
}

function SettingsPage() {
  const groups: [string, string[]][] = [['Workspace', ['Organisation', 'My OI', 'Voice & Speech', 'Project & Works', 'Calendar & Meetings', 'People', 'Communication', 'Knowledge & Memory']], ['Access & security', ['User Management', 'Security & Privacy', 'Roles & Permissions']], ['Experience', ['Enrollment', 'Banners', 'Appearance']]];
  const [sec, setSec] = useState('Organisation');
  return (
    <div className="hx-set">
      <div className="hx-setnav">{groups.map(([g, its]) => <div key={g}><div className="hx-lbl">{g}</div>{its.map(i => <button type="button" key={i} className={'hx-item' + (sec === i ? ' active' : '')} onClick={() => setSec(i)}><span>{i}</span></button>)}</div>)}</div>
      <div style={{ flex: 1, padding: '18px 22px', minWidth: 0 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>{sec}</h2><p className="hx-mu" style={{ margin: '3px 0 14px', paddingBottom: 12, borderBottom: '1px solid #EDF0F3' }}>{sec === 'User Management' ? 'Everyone in your organisation: change roles, suspend or remove people.' : sec === 'Organisation' ? 'Your company’s profile, members and departments.' : 'Manage how ' + sec + ' works for your organisation.'}</p>
        {sec === 'User Management' ? <div className="hx-card"><DTable cols={['Person', 'Role', 'Status', 'Joined']} rows={[['Sarah Mensah', 'Admin', { p: 'active' }, '3 Mar 2021'], ['James Carter', 'Manager', { p: 'active' }, '12 Jun 2022'], ['Tom Fraser', 'Member', { p: 'pending' }, '1 Nov 2026']]} /></div> : (
          <div style={{ display: 'grid', gap: 10 }}>
            <div className="hx-3"><div className="hx-kpi plain"><span>Mode</span><b>Supervised</b></div><div className="hx-kpi plain"><span>Ruleset version</span><b>v1.0</b></div><div className="hx-kpi plain"><span>Audit entries</span><b>5</b></div></div>
            {['Autonomous|OI roles can act independently on all task types.', 'Supervised|OI roles require human sign-off for medium and high-risk actions.', 'Restricted|OI roles operate in read-only mode; all actions require approval.'].map((r, i) => { const [t, d] = r.split('|'); return <div key={t} className="hx-box" style={{ margin: 0, display: 'flex', gap: 10, borderColor: i === 1 ? '#0A56F7' : undefined, background: i === 1 ? '#F5F9FF' : undefined }}><span style={{ width: 14, height: 14, borderRadius: '50%', border: '4px solid ' + (i === 1 ? '#0A56F7' : '#CBD5DD'), flex: 'none', marginTop: 2 }} /><div><b>{t}</b><div className="hx-mu">{d}</div></div></div>; })}
          </div>
        )}
      </div>
    </div>
  );
}

const PAGES: Record<string, () => ReactNode> = {
  Projects, Calendar, Meetings, Chat, Calls, WhatsApp, Email, Teams, 'Information Hub': InfoHub, People: PeoplePage, Marketplace, 'OI Consultants': Consultants, Workflows, Reports,
  'Hyphen Reports': HyphenReports, Conversations, Integrations, Wallet, Settings: SettingsPage, ...TABLE_PAGES,
};
const FLUSH = ['Chat', 'Calls', 'WhatsApp', 'Email', 'Conversations', 'Settings'];
export const isFlush = (tab: string) => FLUSH.includes(tab);
export function HyphenPage({ tab }: { tab: string }) {
  const Page = PAGES[tab];
  return Page ? <Page key={tab} /> : null;
}
