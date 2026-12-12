// Step 5 demo: a static replica of the Hyphen OI web app's sidebar (sidebar-nav.ts), top bar and hero/table building blocks.
// Everything is dummy data and static; nothing here talks to a server.
import { useState, type ReactNode } from 'react';

const ICO: Record<string, string> = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  checksq: '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  video: '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  msgs: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  msgc: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  usersr: '<path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="8" r="5"/><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  flow: '<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  brief: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  bldg: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  grad: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  hand: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  kanban: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><path d="M8 10v4M12 10v2M16 10v6"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  panel: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3L5.8 21 7 14.2 2 9.3l6.9-1z"/>',
  clip: '<path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4a6 6 0 1 1-7.7 7.7"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.7 8.9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9L9.6 3.9A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  video2: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4M12 17h.01"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
};
export function Ic({ n, s = 15 }: { n: string; s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICO[n] || '' }} />;
}

// ---- the sidebar: same sections, order and icons as the web app's sidebar-nav.ts ----
type Item = { t: string; i: string; badge?: number; kids?: Item[] };
type Section = { label?: string; items: Item[] };
export const SECTIONS: Section[] = [
  { label: 'Work', items: [{ t: 'My OI', i: 'home' }, { t: 'Projects', i: 'layers' }, { t: 'My Work', i: 'checksq' }] },
  { label: 'Connect', items: [
    { t: 'Calendar', i: 'calendar' }, { t: 'Meetings', i: 'video' },
    { t: 'Communications', i: 'msgs', kids: [{ t: 'Chat', i: 'msg' }, { t: 'Calls', i: 'phone' }, { t: 'WhatsApp', i: 'msgc' }, { t: 'Email', i: 'mail' }, { t: 'Teams', i: 'usersr' }] },
    { t: 'Information Hub', i: 'book' },
  ] },
  { label: 'Organisation', items: [{ t: 'People', i: 'users' }, { t: 'Marketplace', i: 'store' }, { t: 'OI Consultants', i: 'bot' }, { t: 'Workflows', i: 'flow' }, { t: 'Reports', i: 'file' }] },
  { label: 'Hyphen CRM', items: [
    { t: 'Hyphen Workspace', i: 'brief' }, { t: 'Hyphen People', i: 'bldg' }, { t: 'Time & Attendance', i: 'clock' }, { t: 'Payroll', i: 'cash' }, { t: 'Talent', i: 'grad' },
    { t: 'CRM', i: 'hand' }, { t: 'Sales', i: 'cart' }, { t: 'Hyphen Projects', i: 'kanban' }, { t: 'Hyphen Reports', i: 'chart' },
  ] },
  { label: 'hyphenOne', items: [{ t: 'Conversations', i: 'msgs' }] },
  { label: 'System', items: [{ t: 'Integrations', i: 'plug' }, { t: 'Wallet', i: 'wallet' }, { t: 'Settings', i: 'gear' }] },
];
// What each sidebar entry opens: 'My Work' is the Work page already built in step 5; the rest are the static pages.
export const tabKey = (t: string) => (t === 'My Work' ? 'Work' : t);

export function HxSidebar({ tab, onTab, collapsed, onCollapse, logo, name, org }: { tab: string; onTab: (k: string) => void; collapsed: boolean; onCollapse: () => void; logo: string; name: string; org: string }) {
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const [comm, setComm] = useState(false);
  const btn = (it: Item, sub = false) => {
    const k = tabKey(it.t);
    return <button type="button" key={it.t} title={it.t} className={'hx-item' + (tab === k ? ' active' : '')} aria-current={tab === k ? 'page' : undefined} onClick={() => onTab(k)}><Ic n={it.i} s={sub ? 14 : 15} /><span>{it.t}</span></button>;
  };
  return (
    <nav className={'hx hx-side' + (collapsed ? ' collapsed' : '')} aria-label="My OI sections">
      <button type="button" className="hx-collapse" onClick={onCollapse} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><Ic n={collapsed ? 'right' : 'left'} s={13} /></button>
      <div className="hx-side-head"><img src={logo} alt="Hyphen" /></div>
      <div className="hx-nav">
        {SECTIONS.map(sec => (
          <div key={sec.label}>
            <button type="button" className={'hx-sec-label' + (shut[sec.label!] ? ' shut' : '')} onClick={() => setShut(s => ({ ...s, [sec.label!]: !s[sec.label!] }))}>{sec.label}<Ic n="down" s={11} /></button>
            {!shut[sec.label!] && sec.items.map(it => it.kids ? (
              <div key={it.t}>
                <button type="button" title={it.t} className={'hx-item' + (it.kids.some(k => k.t === tab) ? ' active' : '')} onClick={() => setComm(o => !o)} aria-expanded={comm || it.kids.some(k => k.t === tab)}><Ic n={it.i} /><span>{it.t}</span><span className={'hx-chev' + ((comm || it.kids.some(k => k.t === tab)) ? ' open' : '')} style={{ flex: 'none' }}><Ic n="down" s={13} /></span></button>
                {(comm || it.kids.some(k => k.t === tab)) && <div className="hx-sub">{it.kids.map(k => btn(k, true))}</div>}
              </div>
            ) : btn(it))}
          </div>
        ))}
      </div>
      <div className="hx-user"><span className="av">{name}</span><div><b>{org}</b><small>Demo workspace</small></div></div>
    </nav>
  );
}

export function HxTopBar({ org, initials, userName, onToggle, onSearch, bleed }: { org: string; initials: string; userName: string; onToggle: () => void; onSearch: (q: string) => void; bleed?: boolean }) {
  return (
    <div className={'hx hx-top' + (bleed ? ' bleed' : '')}>
      <div className="hx-topr"><button type="button" className="hx-ib" onClick={onToggle} aria-label="Toggle sidebar"><Ic n="panel" s={16} /></button><span className="hx-ws">{org}<Ic n="down" s={13} /></span></div>
      <label className="hx-srch"><Ic n="search" s={14} /><input type="search" placeholder="Search across conversations, projects, tasks, people…" aria-label="Search or ask David" onKeyDown={e => { const el = e.target as HTMLInputElement; const v = el.value.trim(); if (e.key === 'Enter' && v) { el.value = ''; onSearch(v); } }} /><kbd>⌘K</kbd></label>
      <div className="hx-topr"><span className="hx-ib"><Ic n="bell" s={16} /></span><span className="hx-ib"><Ic n="help" s={16} /></span><span className="hx-me"><i>{initials}</i><b>{userName}</b></span></div>
    </div>
  );
}

// ---- shared building blocks for the static pages ----
export function Hero({ eyebrow, title, desc, slogan, actions, picker }: { eyebrow: string; title: string; desc: string; slogan?: string; actions?: ReactNode; picker?: boolean }) {
  return (
    <div className="hx-hero">
      <div><div className="hx-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>
      {slogan && <div className="hx-slogan">“{slogan}”<small>— Hyphen</small></div>}
      {picker && <span className="hx-picker"><Ic n="bldg" s={13} />Acme Corp<Ic n="down" s={12} /></span>}
      {actions && <div className="hx-hero-act">{actions}</div>}
    </div>
  );
}
export function Tabs({ items, on, set }: { items: { label: string; count?: number }[]; on: number; set: (i: number) => void }) {
  return <div className="hx-tabs" role="tablist">{items.map((t, i) => <button type="button" role="tab" aria-selected={i === on} key={t.label} className={'hx-tab' + (i === on ? ' on' : '')} onClick={() => set(i)}>{t.label}{t.count !== undefined && <em>({t.count})</em>}</button>)}</div>;
}
const GREEN = 'paid accepted approved completed complete succeeded success active won settled resolved closed published signed live present on_time done achieved on_track open-green'.split(' ');
const RED = 'overdue rejected declined failed cancelled canceled void refunded expired lost inactive terminated urgent critical high breached escalated absent missed off_track behind'.split(' ');
const AMBER = 'sent pending partial partially_paid unpaid open due processing viewed in_progress on_hold waiting awaiting_customer medium under_review renewal_due submitted late half_day at_risk awaiting_approval in_review todo to_do'.split(' ');
export function Pill({ v }: { v: string }) {
  const k = v.toLowerCase().replace(/[\s-]+/g, '_');
  const c = GREEN.includes(k) ? 'g' : RED.includes(k) ? 'r' : AMBER.includes(k) ? 'a' : '';
  return <span className={'hx-pill ' + c}>{v.replace(/_/g, ' ')}</span>;
}
const TONES = ['#1D5FD4', '#7C4DDB', '#D9468F', '#1E9E7A', '#E08A1E', '#2E8FD6', '#0A56F7', '#5E00BF'];
export const ini = (n: string) => n.replace(/\(.*?\)/g, '').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
export const Av = ({ n, i = 0 }: { n: string; i?: number }) => <span className="hx-av" style={{ background: TONES[i % TONES.length] }} title={n}>{ini(n)}</span>;
export const Avs = ({ names }: { names: string[] }) => <span className="hx-avs">{names.map((n, i) => <Av key={n} n={n} i={i + 2} />)}</span>;
export const Avatar = ({ n, i = 0, size = 34 }: { n: string; i?: number; size?: number }) => <span className="hx-ava" style={{ width: size, height: size, background: TONES[i % TONES.length] + '22', color: TONES[i % TONES.length] }}>{ini(n)}</span>;

// Table cells: text | [main, sub, tag?] | {p: pill} | {chips: [label, tone][]} | {bar: %} | {b: bold text}
export type Cell = string | [string, string?, string?] | { p: string } | { chips: [string, string?][] } | { bar: number } | { b: string };
function renderCell(c: Cell): ReactNode {
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return <><span className="m">{c[0]}</span>{c[2] && <span className="hx-tag">{c[2]}</span>}{c[1] && <span className="sub">{c[1]}</span>}</>;
  if ('p' in c) return <Pill v={c.p} />;
  if ('chips' in c) return <>{c.chips.map(([l, t]) => <span key={l} className={'hx-chip ' + (t || '')}>{l}</span>)}</>;
  if ('bar' in c) return <><span className="hx-bar"><i style={{ width: c.bar + '%' }} /></span>{c.bar}%</>;
  return <b>{c.b}</b>;
}
export function DTable({ cols, rows }: { cols: string[]; rows: Cell[][] }) {
  return (
    <div className="hx-tbl"><table>
      <thead><tr>{cols.map(c => <th key={c} className={c[0] === '>' ? 'r' : ''}>{c.replace(/^>/, '')}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={cols[j][0] === '>' ? 'r' : ''}>{renderCell(c)}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
export type TabCfg = { label: string; count: number; search: string; cols: string[]; rows: Cell[][] };
export function TablePage({ eyebrow, title, desc, tabs, slogan, picker = true }: { eyebrow: string; title: string; desc: string; tabs: TabCfg[]; slogan?: string; picker?: boolean }) {
  const [on, setOn] = useState(0);
  const t = tabs[on];
  return (
    <div className="hx-pad">
      <Hero eyebrow={eyebrow} title={title} desc={desc} slogan={slogan} picker={picker} />
      <Tabs items={tabs.map(x => ({ label: x.label, count: x.count }))} on={on} set={setOn} />
      <div className="hx-tool"><label className="hx-in"><Ic n="search" s={13} /><input type="search" placeholder={t.search} aria-label={t.search} /></label><span className="hx-btn"><Ic n="refresh" s={13} />Refresh</span></div>
      <div className="hx-card" key={t.label}><DTable cols={t.cols} rows={t.rows} /><div className="hx-pg"><span>Showing 1–{t.rows.length} of {t.count}</span><span>Page 1 of {Math.max(1, Math.ceil(t.count / 25))}</span></div></div>
    </div>
  );
}
