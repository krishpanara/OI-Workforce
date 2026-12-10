// Step 5 demo: David answers typed, spoken or searched questions from the chosen organisation's data
// (shellData.ts + the PDF profiles in src/data/demoOrganisations.ts). Replies stay short: they are also spoken aloud.
import type { ShellData } from './shellData';

const has = (q: string, ...words: string[]) => words.some(w => q.includes(w));
const list = (items: string[]) => items.length <= 1 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
const first = (n: string) => n.replace(/\s*\(.*?\)/, '').split(' ')[0];
const whom = (n: string) => n.endsWith('(you)') ? 'you' : first(n);
const lowerStart = (s: string) => /^[A-Z][a-z]/.test(s) && !/^(Indian|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;

export function answerFromData(question: string, d: ShellData): string | null {
  const q = ' ' + question.toLowerCase().replace(/[^a-z0-9&' ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  const p = d.profile;
  const open = d.board.filter(([c]) => c !== 'Done').flatMap(([, cards]) => cards);
  const done = d.board.find(([c]) => c === 'Done')?.[1] || [];
  const atRisk = d.projects.filter(x => x.status === 'At risk' || x.status === 'Behind');
  const upcoming = d.meetings.filter(m => !m.past);
  const when = d.meetingsTomorrow ? 'tomorrow' : 'today';

  // Greetings and small talk ("Hey David", "how are you", "thanks"). Voice often hears David as "devid" etc.
  // A greeting with a real question after it ("hey David, what meetings do I have") falls through to the data answers.
  const chat = smallTalk(q, d, open.length, atRisk.length, d.meetings.length, when);
  if (chat) return chat;

  // A department by name: "what does kitchen operations do", "who runs compliance".
  const asksDept = has(q, ' do ', ' does ', 'department', ' team', 'head', 'who runs', 'who leads', 'tell me about', 'what is');
  const dept = p?.departments.find(x => q.includes(x.name.toLowerCase()) || (asksDept && q.includes(' ' + x.name.toLowerCase().split(' ')[0] + ' ') && x.name.split(' ')[0].length > 3));
  if (dept && !has(q, ' project', ' meeting', ' document', ' file')) {
    const head = d.team.find(t => t.role === 'Head of ' + dept.name);
    return dept.name + ' at ' + d.org + ': ' + dept.does + (head ? ' It’s headed by ' + head.name + '.' : '');
  }

  if (has(q, 'customer', 'client', 'guest', 'patient', 'feedback', 'complain')) {
    const t = [...open, ...done].find(x => /feedback|complain|customer|guest|patient|client|broker|distributor|parent/i.test(x.task));
    const cdept = p?.departments.find(x => /customer|guest|client|patient|sales/i.test(x.name));
    const chead = cdept && d.team.find(m => m.role === 'Head of ' + cdept.name);
    if (!t && !cdept) return null;
    return (cdept ? cdept.name + (chead ? ' (' + chead.name + ')' : '') + ' looks after this: ' + cdept.does.replace(/\.$/, '').toLowerCase() + '. ' : '') + (t ? 'Right now: ' + t.task.toLowerCase() + ' — ' + (done.includes(t) ? 'done by ' + first(t.owner) + '.' : 'with ' + whom(t.owner) + '.') : '');
  }
  if (has(q, ' risk', 'worr', 'problem', 'issue', ' behind', 'delay')) {
    if (!atRisk.length) return 'Good news — all ' + d.projects.length + ' projects at ' + d.org + ' are on track right now.';
    return 'The biggest risks at ' + d.org + ': ' + atRisk.map(x => x.name + ' is ' + x.status.toLowerCase() + ' at ' + x.progress + '% (owner ' + whom(x.owner) + ', due ' + x.due + ')').join('; ') + '. Want me to draft next steps' + (atRisk[0].owner.endsWith('(you)') ? '' : ' for ' + first(atRisk[0].owner)) + '?';
  }
  if (has(q, 'outstanding', 'action', ' task', 'to do', 'todo', 'pending', 'overdue', 'priorit')) {
    const mine = open.filter(t => t.owner.endsWith('(you)'));
    return open.length + ' open actions. ' + (mine.length ? 'Yours: ' + list(mine.map(t => t.task.toLowerCase())) + '. ' : '') + 'Also open: ' + list(open.filter(t => !t.owner.endsWith('(you)')).slice(0, 3).map(t => t.task.toLowerCase() + ' (' + first(t.owner) + ')')) + '.';
  }
  if (has(q, 'approv', 'who own', 'owner', 'responsible for')) {
    const pr = d.projects.find(x => q.includes(x.name.toLowerCase().split(' ')[0])) || d.projects[0];
    return pr.name + ' was approved by the leadership team and is owned by ' + pr.owner.replace(' (you)', ' — that’s you') + '. It’s ' + pr.status.toLowerCase() + ' at ' + pr.progress + '%, due ' + pr.due + '.';
  }
  if (has(q, 'board pack', 'board meeting', 'report', 'pack', 'brief')) {
    const deck = d.docs.find(x => /\.pptx$/.test(x.name)) || d.docs[0];
    return 'On it. I’ll build it from ' + deck.name.replace(/\.\w+$/, '') + ', the status of all ' + d.projects.length + ' projects' + (atRisk.length ? ' (' + atRisk.length + ' need attention)' : '') + ' and ' + d.kpi[0] + ' ' + d.kpi[1].toLowerCase() + '. Word document, slide deck, or both?';
  }
  if (has(q, 'project')) {
    return d.org + ' has ' + d.projects.length + ' projects: ' + list(d.projects.map(x => x.name + ' (' + x.status.toLowerCase() + ', ' + x.progress + '%)')) + '.';
  }
  if (has(q, 'meeting', 'schedule', 'calendar', 'agenda', ' today', 'tomorrow', 'diary')) {
    if (has(q, 'summar', 'last', 'minutes', 'happened')) {
      const past = d.meetings.filter(m => m.past);
      const m = has(q, 'leadership', 'board', 'management') ? d.meetings.find(x => /leadership/i.test(x.who)) || d.meetings[2] : past[past.length - 1] || d.meetings[0];
      return 'The ' + m.title.toLowerCase() + ' with ' + m.who.replace(/^Leadership/, 'the leadership') + ': we reviewed ' + d.projects[0].name + ' and ' + (atRisk[0]?.name || d.projects[1].name) + '. Two actions came out of it — ' + list(open.slice(0, 2).map(t => t.task.toLowerCase() + ' (' + whom(t.owner) + ')')) + '.';
    }
    return 'You have ' + d.meetings.length + ' meetings ' + when + ': ' + list(d.meetings.map(m => m.time + ' ' + m.title.toLowerCase())) + '. ' + (upcoming.length ? 'Briefs are ready for ' + upcoming.filter(m => m.brief).length + ' of them.' : '');
  }
  if (has(q, 'document', ' file', ' doc', 'spreadsheet', 'policy', 'contract')) {
    return 'Latest files at ' + d.org + ': ' + list(d.docs.slice(0, 4).map(f => f.name + ' (' + f.when.replace(/^(Today|Yesterday)/, w => w.toLowerCase()) + ')')) + '. Want me to summarise one?';
  }
  if (has(q, 'people', ' team', 'staff', 'employee', 'who is', 'who s', 'head of', 'manager')) {
    const t = d.team.filter(x => !x.you && !x.oi);
    return 'Your team at ' + d.org + ': ' + list(t.map(x => x.name + ' (' + x.role + ')')) + '. And me, David — your Executive OI.';
  }
  if (p && has(q, 'department', 'division', 'structure', 'organis', 'organiz')) {
    return d.org + ' runs through ' + p.departments.length + ' departments: ' + list(p.departments.map(x => x.name)) + '. Ask me about any of them.';
  }
  if (p && has(q, 'value', 'culture', 'believe')) return d.org + '’s values are ' + list(p.values.map(v => v.toLowerCase())) + '.';
  if (p && has(q, 'objective', 'goal', 'vision', 'mission', 'strategy', 'long term', 'future')) return 'The long-term objective: ' + p.objective;
  if (p && has(q, 'process', 'procedure', 'how do we', 'how we', 'sop', 'policies')) return 'How ' + d.org + ' works: ' + list(p.processes.map(x => x.toLowerCase())) + '.';
  if (p && has(q, 'menu', 'service', 'product', 'offer', 'sell', 'provide', 'food', 'dish')) return d.org + ' offers ' + list(p.offerings.map(lowerStart)) + '.';
  if (has(q, 'cash', 'finance', 'budget', 'cost', 'revenue', 'sales', 'money', 'profit')) {
    const fin = d.docs.find(f => /\.xlsx$/.test(f.name));
    const owner = d.team.find(t => /financ/i.test(t.role));
    return 'Finance looks steady. The latest numbers are in ' + (fin ? fin.name.replace(/\.\w+$/, '') : 'this month’s report') + (owner ? ', kept by ' + owner.name : '') + '. ' + (atRisk[0] ? 'Keep an eye on ' + atRisk[0].name + ' — it’s ' + atRisk[0].status.toLowerCase() + '.' : '');
  }
  if (has(q, d.kpi[1].toLowerCase().split(' ')[0], 'kpi', 'metric', 'number', 'performance', 'how are we doing', 'how is business')) {
    return d.kpi[1] + ': ' + d.kpi[0] + '. ' + d.projects.filter(x => x.status === 'On track' || x.status === 'Done').length + ' of ' + d.projects.length + ' projects are on track, with ' + open.length + ' open actions.';
  }
  if (p && has(q, 'about', 'who are we', 'what do we do', 'company', 'business', d.org.toLowerCase().split(' ')[0])) {
    return p.summary.replace(/^A /, d.org + ' is a ').replace(/^An /, d.org + ' is an ') + ' We have ' + p.departments.length + ' departments, from ' + p.departments[0].name + ' to ' + p.departments[p.departments.length - 1].name + '.';
  }
  return null;
}

const NAME = '(?:david|devid|davide|davit|dave|daveed|oi|personal oi)';
const GREET = new RegExp('^ (?:(?:hey|hi|hello|hiya|yo|ok|okay|good (?:morning|afternoon|evening)|morning|evening|there|so) )*(?:' + NAME + ' )?', 'g');
function smallTalk(q: string, d: ShellData, openCount: number, riskCount: number, meetCount: number, when: string): string | null {
  const greeted = /^ (?:hey|hi|hello|hiya|yo|good (?:morning|afternoon|evening)|morning|evening) /.test(q);
  const rest = (' ' + q.replace(GREET, '').replace(new RegExp(' ' + NAME + ' $'), ' ').trim() + ' ').replace(/^ +$/, ' ');
  const nm = d.you.name && d.you.name !== 'You' ? d.you.name.split(' ')[0] : '';
  const hello = (nm ? 'Hi ' + nm : 'Hi') + '! ';
  const nudge = 'You’ve ' + meetCount + ' meeting' + (meetCount === 1 ? '' : 's') + ' ' + when + ', ' + openCount + ' open actions' + (riskCount ? ' and ' + riskCount + ' project' + (riskCount === 1 ? '' : 's') + ' needing attention' : '') + ' at ' + d.org + '. Where would you like to start?';
  const only = (...ps: string[]) => ps.some(x => rest === ' ' + x + ' ');
  if (rest === ' ' && (greeted || /^ (?:ok|okay|so) /.test(q) || new RegExp('^ ' + NAME + ' $').test(q)))
    return (greeted || !/^ (?:ok|okay|so) /.test(q) ? hello + 'I’m here and ready to help. ' : 'Great. ') + nudge;
  if (has(rest, 'how are you', 'how r you', 'how are things', 'how is it going', 'how’s it going', 'hows it going', 'how you doing'))
    return 'I’m doing well, thanks for asking' + (nm ? ', ' + nm : '') + '! ' + nudge;
  if (has(rest, 'who are you', 'what are you', 'your name', 'introduce yourself', 'who is this', 'who am i talking'))
    return 'I’m David, your Personal OI at ' + d.org + '. I know how the organisation works — its projects, meetings, documents, people and departments — and I help you get things done. Ask me anything about ' + d.org + '.';
  if (has(rest, 'what can you do', 'what do you do', 'what should i ask', 'what can i ask') || only('help', 'help me', 'can you help', 'can you help me', 'how can you help', 'how can you help me', 'i need help'))
    return 'I can brief you on ' + d.org + '’s risks, open actions and projects, summarise ' + when + '’s meetings, find documents, tell you who does what in each department, and draft reports or next steps. Try “What are our biggest risks?” or “Who is in my team?”';
  if (has(rest, 'thank', 'thanks', 'cheers', 'great job', 'well done', 'nice one', 'awesome', 'perfect'))
    return 'You’re welcome' + (nm ? ', ' + nm : '') + '! Anything else you’d like to know about ' + d.org + '?';
  if (only('bye', 'goodbye', 'see you', 'see you later', 'good night', 'that s all', 'that’s all', 'thats all'))
    return 'Anytime' + (nm ? ', ' + nm : '') + '. I’ll keep an eye on ' + d.org + ' and flag anything that needs you.';
  if (only('ok', 'okay', 'cool', 'got it', 'nice', 'great', 'alright', 'all right', 'fine', 'good'))
    return 'Great. ' + nudge;
  if (only('are you there', 'can you hear me', 'you there', 'testing', 'test'))
    return 'Yes, I can hear you' + (nm ? ', ' + nm : '') + '. ' + nudge;
  return null;
}

// When nothing matches: point them at what David can answer for this organisation.
export function suggestFromData(d: ShellData): string {
  return 'I don’t have that in this demo yet. Try asking me about ' + d.org + '’s risks, open actions, projects, ' + (d.meetingsTomorrow ? 'tomorrow’s' : 'today’s') + ' meetings, documents' + (d.profile ? ', departments or values' : '') + '.';
}
