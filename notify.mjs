// Paper alerts for HemOnc Pocket. Runs in GitHub Actions: asks PubMed for new papers in the leading journals and pushes them to your devices.
import fs from 'node:fs';
import webpush from 'web-push';

const JOURNALS = { 'N Engl J Med': 'NEJM', 'Lancet': 'Lancet', 'Nature': 'Nature', 'Nat Med': 'Nature Medicine', 'JAMA': 'JAMA', 'Science': 'Science', 'Cell': 'Cell', 'Lancet Oncol': 'Lancet Oncology', 'Lancet Haematol': 'Lancet Haematology' };
const TOPICS = ['leukemia', 'leukaemia', 'lymphoma', 'myeloma', 'myelodysplastic', 'myeloproliferative', 'myelofibrosis', 'polycythemia vera', 'amyloidosis', 'aplastic anemia', 'hemolytic', 'thrombocytopenia', 'thrombotic thrombocytopenic purpura', 'hemophilia', 'haemophilia', 'sickle cell', 'thalassemia', 'cell transplantation', 'graft-versus-host', 'cancer', 'carcinoma', 'sarcoma', 'melanoma', 'glioma', 'glioblastoma', 'mesothelioma', 'neuroendocrine', 'solid tumors', 'solid tumours', 'chimeric antigen receptor', 'chimeric antigen receptors', 'CAR T', 'CAR-T', 'CAR NK', 'CAR cell', 'bispecific', 'bispecifics', 'trispecific', 'T-cell engager', 'T-cell engagers', 'T cell engager', 'T cell engagers'];
const STATE = 'papers-seen.json';
const any = (tag, words) => '(' + words.map(w => `"${w}"[${tag}]`).join(' OR ') + ')';
const term = `${any('tiab', TOPICS)} AND ${any('ta', Object.keys(JOURNALS))} AND hasabstract NOT (Letter[pt] OR Comment[pt] OR Editorial[pt] OR News[pt] OR "Published Erratum"[pt] OR "Case Reports"[pt])`;
const wait = ms => new Promise(r => setTimeout(r, ms));

async function pubmed(path, params) {
  for (let i = 0; ; i++) {
    let why;
    try {
      const r = await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/' + path, { method: 'POST', body: new URLSearchParams({ db: 'pubmed', tool: 'hemonc-pocket', retmode: 'json', ...params }), signal: AbortSignal.timeout(30000) });
      if (r.ok) return await r.json();
      why = 'PubMed answered ' + r.status;
    } catch (e) { why = e.message; }
    if (i >= 4) throw new Error(why);
    await wait(3000 * (i + 1));
  }
}

const devices = Object.entries(process.env).filter(([k, v]) => k.startsWith('PUSH_') && v && v.trim()).map(([name, v]) => {
  try { const d = JSON.parse(v); if (!d.sub?.endpoint || !d.pub || !d.priv) throw 0; return { name, ...d }; } catch { console.error(`${name} is not a complete code. Copy it again in the app.`); process.exitCode = 1; return null; }
}).filter(Boolean);
if (!devices.length) { console.error('No device code found. Add the secret PUSH_IPHONE, PUSH_IPAD or PUSH_MAC first.'); process.exit(1); }

const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : null;
const found = (await pubmed('esearch.fcgi', { term, reldate: 7, datetype: 'edat', retmax: 100 })).esearchresult;
if (!Array.isArray(found?.idlist)) throw new Error('PubMed search failed');
const seen = new Set(state?.ids || []);
const known = new Set(state?.devices || []);
const fresh = found.idlist.filter(id => !seen.has(id));
await wait(500);
const sum = fresh.length ? (await pubmed('esummary.fcgi', { id: fresh.join(',') })).result : {};
const order = Object.keys(JOURNALS);
const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\.$/, '');
const papers = fresh.map(id => sum[id]).filter(p => p && !p.error).map(p => { const j = p.source.replace(/\s*\(.*\)$/, ''); return { j: JOURNALS[j] || p.source, r: order.indexOf(j), t: plain(p.title) }; }).sort((a, b) => a.r - b.r);

const message = first => {
  if (first) return { title: 'Paper alerts are on', body: `${found.idlist.length} papers from the leading journals in the last 7 days. Tap to read.`, n: found.idlist.length };
  if (papers.length === 1) return { title: `New in ${papers[0].j}`, body: papers[0].t, n: 1 };
  return { title: `${papers.length} new papers: ${[...new Set(papers.map(p => p.j))].slice(0, 3).join(', ')}`, body: papers.slice(0, 4).map(p => `${p.j}: ${p.t}`).join('\n').slice(0, 900), n: papers.length };
};
let sent = 0; const ok = new Set();
for (const d of devices) {
  const first = !known.has(d.name);
  if (!first && !papers.length) { ok.add(d.name); continue; }
  try {
    await webpush.sendNotification(d.sub, JSON.stringify({ ...message(first), tag: 'papers-' + Date.now() }), { vapidDetails: { subject: 'https://github.com/' + (process.env.GITHUB_REPOSITORY || 'hemonc-pocket'), publicKey: d.pub, privateKey: d.priv }, TTL: 86400, urgency: 'normal' });
    ok.add(d.name); sent++;
  } catch (e) { process.exitCode = 1; console.error(`${d.name}: push failed (${e.statusCode || e.message}).${[404, 410].includes(e.statusCode) ? ' The code is out of date: switch alerts off and on in the app and replace the secret.' : ''}`); }
}
// If nobody could be reached, keep the papers as new for the next run.
if (ok.size) fs.writeFileSync(STATE, JSON.stringify({ ids: [...new Set([...found.idlist, ...seen])].slice(0, 500), devices: [...ok] }, null, 1) + '\n');
console.log(`${found.idlist.length} papers in 7 days, ${papers.length} new, ${sent} notification(s) sent.`);
