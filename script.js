/* ====== AYARLAR: kendi bilgilerinizi yazın ====== */
const CONFIG = {
  email: 'info@pravento.com',
  whatsapp: '900000000000',      // ülke kodu ile, başında + olmadan (örn. 905xxxxxxxxx)
  phone: '+900000000000'         // tel: bağlantısı için
};

/* ====== Ürün türleri (kategoriye göre) ====== */
const TYPES = {
  'Kartvizit ve kırtasiye': ['Standart kartvizit','Kabartma lak kartvizit','Antetli kâğıt','Zarf','Cepli dosya','Bloknot'],
  'Broşür ve katalog': ['El ilanı','Katlamalı broşür','Dergi / katalog','Spiralli kitapçık'],
  'Etiket ve sticker': ['Rulo etiket','Tabaka etiket','Şeffaf sticker','Şişe / kavanoz etiketi','Özel kesim sticker'],
  'Ambalaj ve kutu': ['Hazır kutu','Özel kalıp kutu','Ambalaj etiketi','Karton çanta'],
  'Büyük format ve reklam': ['Branda / pankart','Vitrin folyosu','Roll-up banner','X banner','Araç giydirme'],
  'Afiş ve poster': ['Afiş','Poster','Kanvas tablo','Fotoğraf baskı'],
  'Kıyafet baskısı': ['Tişört','Sweatshirt','Polo yaka','Şapka','İş kıyafeti / forma','Önlük'],
  'Hediye ve promosyon': ['Kupa','Bez çanta','Defter','Anahtarlık','Kalem']
};

const $ = id => document.getElementById(id);
const root = document.documentElement;

/* ====== Menü (mobil) ====== */
const burger = $('burger'), menu = $('menu');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => { if (e.target.closest('a')) menu.classList.remove('open'); });

/* ====== Hero slider ====== */
const slides = [...document.querySelectorAll('.slide')], nav = $('dotsnav');
let cur = 0, timer;
slides.forEach((_, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', (i + 1) + '. slayta git');
  b.addEventListener('click', () => { go(i); restart(); });
  nav.appendChild(b);
});
function go(i) {
  cur = (i + slides.length) % slides.length;
  slides.forEach((s, k) => s.classList.toggle('on', k === cur));
  [...nav.children].forEach((b, k) => b.classList.toggle('on', k === cur));
}
function restart() { clearInterval(timer); timer = setInterval(() => go(cur + 1), 6500); }
go(0); restart();

/* Hero: fare hareketiyle mürekkep katmanları hafifçe kayar */
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  addEventListener('mousemove', e => {
    root.style.setProperty('--dx', ((e.clientX / innerWidth - .5) * 8) + 'px');
    root.style.setProperty('--dy', ((e.clientY / innerHeight - .5) * 6) + 'px');
  });
}

/* ====== Süreç çizgisi ====== */
const bar = $('steps'), stepEls = [...document.querySelectorAll('.step')];
new IntersectionObserver((es, io) => es.forEach(e => {
  if (!e.isIntersecting) return;
  bar.style.setProperty('--prog', '100%');
  stepEls.forEach((s, i) => setTimeout(() => s.classList.add('on'), i * 450));
  io.disconnect();
}), { threshold: .4 }).observe(bar);

/* ====== Sipariş formu ====== */
const f = $('of'), urun = $('urun'), detay = $('detay');
const F = ['urun','detay','adet','olcu','beden','not','tasarim','teslim','ad','tel','mail','tercih'];

function fillTypes() {
  detay.innerHTML = TYPES[urun.value].map(t => `<option>${t}</option>`).join('');
  const kiyafet = urun.value === 'Kıyafet baskısı';
  $('bedenwrap').hidden = !kiyafet;
  $('olcu').placeholder = kiyafet ? 'Baskı alanı, örn. göğüs 10x10 cm' : 'Örn. 85x55 mm';
  renderSummary();
}
function val(id) { return ($(id).value || '').trim(); }

function renderSummary() {
  const rows = [
    ['Ürün', val('urun') + (val('detay') ? ' / ' + val('detay') : '')],
    ['Adet', val('adet')],
    ['Ölçü / baskı alanı', val('olcu')],
    ['Beden dağılımı', urun.value === 'Kıyafet baskısı' ? val('beden') : ''],
    ['Notlar', val('not')],
    ['Tasarım', val('tasarim')],
    ['Teslimat', val('teslim')],
    ['Ad soyad', val('ad')],
    ['Telefon', val('tel')],
    ['E-posta', val('mail')],
    ['Dönüş tercihi', val('tercih')]
  ];
  $('sum').innerHTML = rows.map(([k, v]) =>
    `<div><dt>${k}</dt><dd class="${v ? '' : 'empty'}">${v ? esc(v) : 'Henüz girilmedi'}</dd></div>`).join('');
}
function esc(s) { return s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

urun.addEventListener('change', fillTypes);
f.addEventListener('input', () => { renderSummary(); $('done').hidden = true; });

/* Kategori kartları ve menü bağlantıları siparişi önceden seçer */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-cat]');
  if (!a) return;
  urun.value = a.dataset.cat;
  fillTypes();
});

f.addEventListener('submit', e => {
  e.preventDefault();
  const err = $('err'); err.textContent = '';
  if (!val('adet') || +val('adet') < 1) return fail('Lütfen adet girin.', 'adet');
  if (!val('ad')) return fail('Lütfen adınızı ve soyadınızı yazın.', 'ad');
  if (val('tel').replace(/\D/g, '').length < 10) return fail('Lütfen geçerli bir telefon numarası yazın.', 'tel');
  if (val('mail') && !$('mail').checkValidity()) return fail('E-posta adresi geçersiz görünüyor.', 'mail');
  if (val('tercih') === 'E-posta ile yazın' && !val('mail')) return fail('E-posta ile dönüş istediniz, lütfen e-posta adresinizi yazın.', 'mail');

  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const ref = 'PRV-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + Math.floor(1000 + Math.random() * 9000);

  const lines = [
    'Sipariş no: ' + ref,
    '',
    'Ürün: ' + val('urun') + ' / ' + val('detay'),
    'Adet: ' + val('adet'),
    val('olcu') ? 'Ölçü / baskı alanı: ' + val('olcu') : '',
    urun.value === 'Kıyafet baskısı' && val('beden') ? 'Beden dağılımı: ' + val('beden') : '',
    val('not') ? 'Notlar: ' + val('not') : '',
    'Tasarım: ' + val('tasarim'),
    'Teslimat: ' + val('teslim'),
    '',
    'Ad soyad: ' + val('ad'),
    'Telefon: ' + val('tel'),
    val('mail') ? 'E-posta: ' + val('mail') : '',
    'Dönüş tercihi: ' + val('tercih')
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');

  $('ref').textContent = ref;
  $('mailbtn').href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Sipariş talebi ' + ref) + '&body=' + encodeURIComponent(lines);
  $('wabtn').href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(lines);
  $('telbtn').href = 'tel:' + CONFIG.phone;
  $('done').hidden = false;
  $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
function fail(msg, id) { $('err').textContent = msg; $(id).focus(); }

fillTypes();
$('yr').textContent = new Date().getFullYear();
