/* ========================================
   MENTORIA PRISMA 2027 - Landing Page
   ======================================== */

/* ---- CONFIGURAÇÃO: troque aqui os links ----
   COLETIVA_CHECKOUT_URL: link de pagamento do Asaas da Mentoria Coletiva.
     Enquanto estiver vazio, o botão da coletiva abre o WhatsApp com a mensagem da coletiva.
   CRONOGRAMA_CHECKOUT_URL, BANCO_CHECKOUT_URL, MAT2X_CHECKOUT_URL: links de pagamento (Asaas ou Kiwify)
     de cada produto da vitrine. Vazio = o botão abre o WhatsApp com o nome do produto.
   WHATSAPP_NUMERO: número que recebe os interessados nos planos individuais (só dígitos, com 55 e DDD).
   GRUPO_GRATUITO_URL: convite do grupo gratuito no WhatsApp. Vazio = a seção do grupo fica escondida.
   META_PIXEL_ID: ID do Pixel da Meta. Vazio = nenhum pixel é carregado.
*/
const CONFIG = {
  COLETIVA_CHECKOUT_URL: '',
  CRONOGRAMA_CHECKOUT_URL: '',
  BANCO_CHECKOUT_URL: 'https://pay.kiwify.com.br/UQK5up1',
  MAT2X_CHECKOUT_URL: '',
  WHATSAPP_NUMERO: '5562999250014',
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
  initReveal();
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
function whatsappUrl(text) {
  return 'https://wa.me/' + CONFIG.WHATSAPP_NUMERO + '?text=' + encodeURIComponent(text);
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
      url = checkout || whatsappUrl('Olá! Quero comprar o ' + plan + ' da Prisma.');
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
  const items = document.querySelectorAll('.section h2, .section .grid-2, .section .grid-3, .section .grid-4, .section .split, .plan-coletiva, .risk, .faq, .ladder, .product-wide, .table-wrap');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.08 });
  items.forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
