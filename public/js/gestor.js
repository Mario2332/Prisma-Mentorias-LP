/* Página /gestor: lista as aplicações do formulário da /mentoria.
   Só contas Google listadas em firestore.rules conseguem ler os dados. */
import { app } from './firebase.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, collection, query, orderBy, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const $ = id => document.getElementById(id);
let rows = [];
let filtro = 'todas';
let busca = '';
let stop = null;

const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const quando = r => (r.criadoEm && r.criadoEm.toDate) ? fmt.format(r.criadoEm.toDate()).replace(',', '') : '';
const status = r => r.completa ? 'Completa' : 'Etapa ' + (r.etapa || 1) + ' de 3';
const origem = r => [r.utm_source, r.utm_medium, r.utm_campaign, r.utm_content].filter(Boolean).join(' / ');
const mentorFmt = n => { const d = String(n || '').replace(/\D/g, '').replace(/^55/, ''); return d.length >= 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, -4) + '-' + d.slice(-4) : ''; };
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function visiveis() {
  const q = busca.trim().toLowerCase();
  return rows.filter(r => {
    if (filtro === 'completas' && !r.completa) return false;
    if (filtro === 'incompletas' && r.completa) return false;
    if (!q) return true;
    return [r.nome, r.email, r.whatsapp, r.curso, r.universidades, r.plano].join(' ').toLowerCase().includes(q);
  });
}

function render() {
  $('sTotal').textContent = rows.length;
  $('sDone').textContent = rows.filter(r => r.completa).length;
  $('sPart').textContent = rows.filter(r => !r.completa).length;
  const list = visiveis();
  $('gEmpty').hidden = list.length > 0;
  $('gRows').innerHTML = list.map(r => {
    const digits = String(r.whatsapp || '').replace(/\D/g, '');
    const wa = digits ? '<a href="https://wa.me/55' + digits + '" target="_blank" rel="noopener">' + esc(r.whatsapp) + '</a>' : '';
    return '<tr>' +
      '<td>' + esc(quando(r)) + '</td>' +
      '<td><span class="g-badge ' + (r.completa ? 'ok' : 'part') + '">' + esc(status(r)) + '</span></td>' +
      '<td>' + esc(r.nome) + '</td><td>' + wa + '</td>' +
      '<td>' + (r.email ? '<a href="mailto:' + esc(r.email) + '">' + esc(r.email) + '</a>' : '') + '</td>' +
      '<td>' + esc(r.quem) + '</td><td>' + esc(r.curso) + '</td><td class="wrap">' + esc(r.universidades) + '</td>' +
      '<td>' + esc(r.momento) + '</td><td>' + esc(r.fez_enem) + '</td><td>' + esc(r.media) + '</td>' +
      '<td>' + esc(r.horas) + '</td><td class="wrap">' + esc(r.dificuldades) + '</td><td>' + esc(r.plano) + '</td>' +
      '<td>' + esc(r.horario) + '</td><td>' + esc(mentorFmt(r.mentor)) + '</td><td>' + esc(origem(r)) + '</td></tr>';
  }).join('');
}

function carregarXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'js/vendor/xlsx-0.18.5.min.js';
    s.onload = () => ok(window.XLSX);
    s.onerror = fail;
    document.head.appendChild(s);
  });
}

async function exportar() {
  const XLSX = await carregarXlsx();
  const dados = visiveis().map(r => ({
    'Data e hora': quando(r), 'Status': status(r), 'Nome': r.nome || '', 'WhatsApp': r.whatsapp || '', 'E-mail': r.email || '',
    'Quem preencheu': r.quem || '', 'Curso': r.curso || '', 'Universidades': r.universidades || '', 'Momento': r.momento || '',
    'Já fez o ENEM': r.fez_enem || '', 'Última média': r.media || '', 'Horas por dia': r.horas || '', 'Dificuldades': r.dificuldades || '',
    'Plano': r.plano || '', 'Melhor horário': r.horario || '', 'Encaminhado para': mentorFmt(r.mentor), 'Origem (UTM)': origem(r)
  }));
  const ws = XLSX.utils.json_to_sheet(dados);
  ws['!cols'] = [16, 14, 26, 18, 30, 16, 18, 28, 26, 18, 12, 16, 40, 26, 14, 18, 30].map(w => ({ wch: w }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Aplicações');
  const hoje = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, 'aplicacoes-prisma-' + (filtro === 'todas' ? '' : filtro + '-') + hoje + '.xlsx');
}

document.querySelectorAll('.g-seg button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.g-seg button').forEach(x => x.classList.toggle('on', x === b));
  filtro = b.dataset.f;
  render();
}));
$('gSearch').addEventListener('input', e => { busca = e.target.value; render(); });
$('gExport').addEventListener('click', () => exportar().catch(() => alert('Não foi possível gerar a planilha.')));

app().then(a => {
  const auth = getAuth(a);
  const db = getFirestore(a);
  $('gSignin').addEventListener('click', () => signInWithPopup(auth, new GoogleAuthProvider()).catch(err => {
    $('gConfig').hidden = false;
    $('gConfig').textContent = 'Não foi possível entrar (' + (err.code || 'erro') + '). Confira se o login Google está ativado no Firebase e se este domínio está autorizado.';
  }));
  $('gLogout').addEventListener('click', () => signOut(auth));

  onAuthStateChanged(auth, user => {
    if (stop) { stop(); stop = null; }
    $('gLogin').hidden = !!user;
    $('gApp').hidden = !user;
    $('gUser').hidden = !user;
    rows = []; render();
    if (!user) return;
    $('gEmail').textContent = user.email || '';
    $('gDenied').hidden = true;
    stop = onSnapshot(query(collection(db, 'aplicacoes'), orderBy('criadoEm', 'desc')), snap => {
      rows = snap.docs.map(d => d.data());
      render();
    }, err => {
      $('gDenied').hidden = false;
      $('gDenied').textContent = err.code === 'permission-denied'
        ? 'A conta ' + (user.email || '') + ' não tem acesso às aplicações. Só as contas autorizadas conseguem ver os dados.'
        : 'Não foi possível carregar as aplicações (' + (err.code || 'erro') + ').';
    });
  });
}).catch(() => {
  $('gConfig').hidden = false;
  $('gConfig').textContent = 'O Firebase desta página ainda não está configurado. Falta registrar o app Web no projeto.';
});
