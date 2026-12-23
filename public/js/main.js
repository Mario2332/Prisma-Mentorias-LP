/* ========================================
   MENTORIA PRISMA 2027 - Landing Page
   ======================================== */

/* ---- CONFIGURAÇÃO: troque aqui os links ----
   COLETIVA_CHECKOUT_URL: link de pagamento do Asaas da Mentoria Coletiva.
     Enquanto estiver vazio, o botão da coletiva abre o WhatsApp com a mensagem da coletiva.
   CRONOGRAMA_CHECKOUT_URL, BANCO_CHECKOUT_URL, MAT2X_CHECKOUT_URL: links de pagamento (Asaas ou Kiwify)
     de cada produto da vitrine. Vazio = o botão abre o WhatsApp com o nome do produto,
     menos os produtos de SEM_WHATSAPP, que mostram "Compra disponível em breve" sem link.
   WHATSAPP_NUMERO: número dos botões de WhatsApp dos produtos (só dígitos, com 55 e DDD).
   WHATSAPP_MENTORES: números do botão "Falar agora no WhatsApp" do fim do formulário de aplicação.
     Cada aplicação completa vai para o próximo número da lista, em rodízio (contador no Firestore).
     Número vazio é ignorado; com um número só, todas vão para ele.
   GRUPO_GRATUITO_URL: convite do grupo gratuito no WhatsApp. Vazio = a seção do grupo fica escondida.
   META_PIXEL_ID: ID do Pixel da Meta. Vazio = nenhum pixel é carregado.
   As aplicações do formulário da /mentoria são gravadas no Firestore (js/leads.js) e aparecem em /gestor.
*/
const CONFIG = {
  COLETIVA_CHECKOUT_URL: '',
  CRONOGRAMA_CHECKOUT_URL: '',
  BANCO_CHECKOUT_URL: 'https://pay.kiwify.com.br/UQK5up1',
  MAT2X_CHECKOUT_URL: '',
  SEM_WHATSAPP: ['mat2x'],
  WHATSAPP_NUMERO: '5562999250014',
  WHATSAPP_MENTORES: ['5562991418984', ''],  // segundo número: falta o Mário mandar
  GRUPO_GRATUITO_URL: '',
  META_PIXEL_ID: ''
};

document.addEventListener('DOMContentLoaded', () => {
  initPixel();
  initNav();
  initCtas();
  initFreeGroup();
  initStickyCta();
  initParentsMessage();
  initApplyForm();
  initReveal();
  initProgress();
  initCounters();
  initTilt();
});

/* ---- Meta Pixel (opcional) ---- */
function initPixel() {
  if (!CONFIG.META_PIXEL_ID) return;
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', CONFIG.META_PIXEL_ID);
  window.fbq('track', 'PageView');
}

function track(event, params) {
  if (typeof window.fbq === 'function') window.fbq('track', event, params || {});
}

/* ---- Navbar ---- */
function initNav() {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.querySelectorAll('#navLinks a');

  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}

/* ---- CTAs ---- */
function whatsappUrl(text, numero) {
  return 'https://wa.me/' + (numero || CONFIG.WHATSAPP_NUMERO) + '?text=' + encodeURIComponent(text);
}

function initCtas() {
  document.querySelectorAll('[data-cta]').forEach(btn => {
    const type = btn.getAttribute('data-cta');
    const plan = btn.getAttribute('data-plan') || '';
    let url = '#';

    if (type === 'coletiva') {
      url = CONFIG.COLETIVA_CHECKOUT_URL ||
        whatsappUrl('Olá! Quero garantir minha vaga na Mentoria Coletiva PRISMA 2027 (lote de R$ 297).');
    } else if (type === 'individual') {
      url = plan === 'Conversa inicial'
        ? whatsappUrl('Olá! Vim pela página da Mentoria PRISMA 2027 e quero conversar com um mentor.')
        : whatsappUrl('Olá! Tenho interesse na Mentoria PRISMA 2027, plano ' + plan + '. Podemos conversar?');
    } else if (type === 'produto') {
      const product = btn.getAttribute('data-product');
      const checkout = {
        cronograma: CONFIG.CRONOGRAMA_CHECKOUT_URL,
        banco: CONFIG.BANCO_CHECKOUT_URL,
        mat2x: CONFIG.MAT2X_CHECKOUT_URL
      }[product];
      if (checkout) {
        url = checkout;
      } else if (CONFIG.SEM_WHATSAPP.includes(product)) {
        btn.textContent = 'Compra disponível em breve';
        btn.classList.add('btn-soon');
        btn.setAttribute('aria-disabled', 'true');
        btn.removeAttribute('href');
        btn.addEventListener('click', e => e.preventDefault());
        return;
      } else {
        url = whatsappUrl('Olá! Quero comprar o ' + plan + ' da Prisma.');
      }
    } else if (type === 'grupo') {
      url = CONFIG.GRUPO_GRATUITO_URL || '#';
    }

    btn.setAttribute('href', url);
    if (url !== '#') {
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener');
    }

    btn.addEventListener('click', () => {
      if (type === 'coletiva') track('InitiateCheckout', { content_name: plan, value: 297, currency: 'BRL' });
      else if (type === 'produto') track('InitiateCheckout', { content_name: plan, value: Number(btn.getAttribute('data-value')) || 0, currency: 'BRL' });
      else if (type === 'individual') track('Contact', { content_name: plan });
      else if (type === 'grupo') track('Lead', { content_name: 'Grupo gratuito ENEM 2027' });
    });
  });
}

/* ---- Grupo gratuito: só aparece com link configurado ---- */
function initFreeGroup() {
  const section = document.getElementById('grupo');
  if (section && CONFIG.GRUPO_GRATUITO_URL) section.hidden = false;
}

/* ---- Botão flutuante no celular ---- */
function initStickyCta() {
  const sticky = document.getElementById('stickyCta');
  const hero = document.querySelector('.hero');
  const plans = sticky ? document.getElementById(sticky.getAttribute('data-watch') || 'planos') : null;
  if (!sticky || !hero || !plans || !('IntersectionObserver' in window)) return;

  let heroVisible = true;
  let plansVisible = false;
  const update = () => sticky.classList.toggle('show', !heroVisible && !plansVisible);

  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
  new IntersectionObserver(([e]) => { plansVisible = e.isIntersecting; update(); }, { threshold: 0.05 }).observe(plans);
}

/* ---- Mensagem pronta para os pais ---- */
function initParentsMessage() {
  const msg = document.getElementById('parentsMsg');
  const share = document.getElementById('shareParents');
  const copy = document.getElementById('copyParents');
  const status = document.getElementById('copyStatus');
  if (!msg) return;
  const text = msg.textContent.trim();

  if (share) {
    share.setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent(text));
    share.setAttribute('target', '_blank');
    share.setAttribute('rel', 'noopener');
    share.addEventListener('click', () => track('Lead', { content_name: 'Mensagem para os pais' }));
  }

  if (copy) {
    copy.addEventListener('click', () => {
      const done = () => { if (status) status.textContent = 'Mensagem copiada.'; };
      const fallback = () => {
        const range = document.createRange();
        range.selectNodeContents(msg);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        if (status) status.textContent = 'Mensagem selecionada. Copie e envie para os seus pais.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  }
}

/* ---- Animação de entrada ---- */
function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  // Blocos que entram um por um (cartões de grades e listas)
  const groups = '.grid-2, .grid-3, .grid-4, .obj-grid, .plans, .pains, .ladder, .testimonials, .approved, .stack, .apply-points';
  const singles = '.section h2, .section .lead-sm, .section .split > *, .plan-coletiva, .risk, .faq, .product-wide, .table-wrap, .timeline, .timeline li, .apply-card, .analysis-shot, .punch, .center-cta, .upsell, .final-grid > *';
  const items = new Set();
  document.querySelectorAll(groups).forEach(g => {
    Array.from(g.children).forEach((c, i) => { c.style.setProperty('--d', Math.min(i, 6) * 0.08 + 's'); items.add(c); });
  });
  document.querySelectorAll(singles).forEach(el => { if (!el.closest('.hero')) items.add(el); });
  document.querySelectorAll('.timeline li').forEach((li, i) => li.style.setProperty('--d', (0.15 + i * 0.12) + 's'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('visible');
      io.unobserve(el);
      // Depois de entrar, o bloco volta ao normal (para o efeito de passar o mouse funcionar)
      const delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
      setTimeout(() => {
        if (el.classList.contains('timeline')) return;
        el.classList.remove('reveal', 'visible');
        el.style.removeProperty('--d');
      }, (delay + 0.8) * 1000);
    });
  }, { rootMargin: '0px 0px -50px 0px', threshold: 0.08 });
  items.forEach(el => { if (el.closest('.hero')) return; el.classList.add('reveal'); io.observe(el); });
}

/* ---- Barra de progresso da leitura ---- */
function initProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  let ticking = false;
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ')';
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* ---- Números que contam ao aparecer (829,5 · 24 mil+ · 568 · +900) ---- */
function initCounters() {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = Array.from(document.querySelectorAll('.hero-proof strong, .numbers strong, .worth-count'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target;
      const m = el.textContent.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
      if (!m) return;
      const [, pre, num, post] = m;
      const decimals = (num.split(/[.,]/)[1] || '').length;
      const target = parseFloat(num.replace(',', '.'));
      const sep = num.includes(',') ? ',' : '.';
      const original = el.textContent;
      const t0 = performance.now(), dur = 1400;
      const step = now => {
        const k = Math.min((now - t0) / dur, 1);
        const v = target * (1 - Math.pow(1 - k, 3));
        el.textContent = pre + v.toFixed(decimals).replace('.', sep) + post;
        if (k < 1) requestAnimationFrame(step); else el.textContent = original;
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  els.forEach(el => io.observe(el));
}

/* ---- Leve inclinação das imagens do topo, só no computador ---- */
function initTilt() {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.hero-visual').forEach(box => {
    const target = box.querySelector('.hero-photo, .hero-shot');
    if (!target) return;
    target.classList.add('tilt');
    box.addEventListener('mousemove', e => {
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      target.style.transform = 'perspective(900px) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)';
    });
    box.addEventListener('mouseleave', () => { target.style.transform = ''; });
  });
}

/* ---- Formulário de aplicação (mentoria individual) ----
   Grava a etapa 1 assim que a pessoa clica em Continuar, para não perder o contato de quem desiste no meio.
   As etapas seguintes completam o mesmo registro, pelo id da aplicação. As respostas aparecem em /gestor. */
function initApplyForm() {
  const form = document.getElementById('applyForm');
  if (!form) return;
  const steps = Array.from(form.querySelectorAll('.apply-step'));
  const dots = Array.from(form.querySelectorAll('.apply-progress span'));
  const errorBox = document.getElementById('applyError');
  const done = document.getElementById('applyDone');
  let current = 0;
  let id = '';
  try { id = sessionStorage.getItem('prismaApplyId') || ''; } catch (e) {}
  if (!id) {
    id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { sessionStorage.setItem('prismaApplyId', id); } catch (e) {}
  }
  const params = new URLSearchParams(location.search);

  const whats = form.querySelector('[name="whatsapp"]');
  whats.addEventListener('input', () => {
    let d = whats.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) whats.value = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    else if (d.length > 2) whats.value = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    else whats.value = d;
  });

  document.querySelectorAll('[data-apply-plan]').forEach(a => a.addEventListener('click', () => {
    form.querySelector('[name="plano"]').value = a.getAttribute('data-apply-plan');
  }));

  function showError(msg) {
    errorBox.textContent = msg || '';
    errorBox.hidden = !msg;
  }

  function validStep(i) {
    const fields = Array.from(steps[i].querySelectorAll('input[required], select[required]'));
    for (const f of fields) {
      f.classList.remove('invalid');
      let ok = f.value.trim() !== '';
      if (ok && f.name === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim());
      if (ok && f.name === 'whatsapp') ok = f.value.replace(/\D/g, '').length >= 10;
      if (!ok) {
        f.classList.add('invalid');
        f.focus();
        showError(f.name === 'email' ? 'Confira o e-mail.' : f.name === 'whatsapp' ? 'Confira o WhatsApp com DDD.' : 'Preencha os campos para continuar.');
        return false;
      }
    }
    showError('');
    return true;
  }

  function data(stepNumber) {
    const fd = new FormData(form);
    const out = { id: id, etapa: String(stepNumber), pagina: location.pathname };
    ['nome', 'whatsapp', 'email', 'quem', 'curso', 'universidades', 'momento', 'fez_enem', 'media', 'horas', 'plano', 'horario']
      .forEach(k => { out[k] = (fd.get(k) || '').toString().trim(); });
    out.dificuldades = fd.getAll('dificuldades').join(', ');
    out.mentor = mentor;
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(k => { out[k] = params.get(k) || ''; });
    return out;
  }

  let queue = Promise.resolve();
  let maxSent = 0;
  function send(stepNumber) {
    maxSent = Math.max(maxSent, stepNumber);
    const payload = data(maxSent);
    queue = queue
      .then(() => import('/js/leads.js'))
      .then(m => m.saveLead(payload))
      .catch(err => { if (window.console) console.warn('Aplicação não gravada', err); });
  }

  function go(i) {
    steps.forEach((s, n) => { s.hidden = n !== i; });
    dots.forEach((d, n) => d.classList.toggle('on', n <= i));
    current = i;
    const first = steps[i].querySelector('input:not([type=radio]):not([type=checkbox]), select');
    if (first && i > 0) first.focus({ preventScroll: true });
    const card = document.getElementById('applyCard');
    if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => {
    if (!validStep(current)) return;
    send(current + 1);
    if (current === 0) track('Lead', { content_name: 'Aplicação Mentoria Individual' });
    go(current + 1);
  }));
  form.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { showError(''); go(current - 1); }));

  // Rodízio entre mentores: cada aplicação completa vai para o próximo número
  let mentor = '';
  function escolherMentor() {
    const numeros = (CONFIG.WHATSAPP_MENTORES || []).filter(Boolean);
    if (numeros.length <= 1) return Promise.resolve(numeros[0] || CONFIG.WHATSAPP_NUMERO);
    const espera = new Promise(ok => setTimeout(() => ok(null), 4000));
    const conta = import('/js/leads.js').then(m => m.proximoRodizio()).catch(() => null);
    return Promise.race([conta, espera]).then(n =>
      numeros[(n == null ? Math.floor(Math.random() * numeros.length) : n) % numeros.length]);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validStep(current)) return;
    track('CompleteRegistration', { content_name: 'Aplicação Mentoria Individual' });
    const d = data(steps.length);
    const msg = 'Olá! Acabei de fazer a aplicação para a Mentoria PRISMA 2027.\n' +
      'Nome: ' + d.nome + '\nCurso: ' + d.curso + (d.universidades ? ' (' + d.universidades + ')' : '') +
      '\nMomento: ' + d.momento + '\nPlano de interesse: ' + d.plano + '\nMelhor horário: ' + d.horario;
    const botao = document.getElementById('applyWhats');
    botao.setAttribute('href', whatsappUrl(msg, (CONFIG.WHATSAPP_MENTORES || []).filter(Boolean)[0] || CONFIG.WHATSAPP_NUMERO));
    escolherMentor().then(numero => {
      mentor = numero;
      botao.setAttribute('href', whatsappUrl(msg, numero));
      send(steps.length);
    });
    document.getElementById('applyName').textContent = d.nome ? ', ' + d.nome.split(' ')[0] : '';
    form.hidden = true;
    done.hidden = false;
    try { sessionStorage.removeItem('prismaApplyId'); } catch (e) {}
  });
}
