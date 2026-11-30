/* Karaman Enerji – ana sayfa etkileşimleri + Volti asistanı (bağımlılık yok) */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ke_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ke_' + k, JSON.stringify(v)); } catch (e) { /* yok say */ } }
  };
  const WA = ($('.vt') && $('.vt').dataset.wa) || '903382122222';
  const MAPS = 'https://www.google.com/maps/search/?api=1&query=Karaman+Enerji+Hamidiye+Mah.+1036.+Sk.+No%3A8%2FA+Merkez+Karaman';
  const waLink = (text) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);

  /* ---------- Açık / kapalı (Türkiye saati) ---------- */
  function openState() {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' }));
    const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    const open = d >= 1 && d <= 6 && m >= 480 && m < 1080;
    let next = '';
    if (!open) next = (d === 6 && m >= 1080) || d === 0 ? 'Pazartesi 08:00’de açıyoruz' : (m < 480 ? 'Bugün 08:00’de açıyoruz' : 'Yarın 08:00’de açıyoruz');
    return { open, label: open ? 'Şu an açığız' : 'Şu an kapalıyız', next };
  }
  const st = openState();
  $$('.js-open-status').forEach((el) => { el.textContent = st.label; el.classList.toggle('closed', !st.open); });

  /* ---------- Hero slider ---------- */
  const slides = $$('.js-slide'), bgs = $$('.js-bg'), dots = $$('.js-dot');
  const heroSay = $('.js-hero-say');
  const says = ['Merhaba, ben Volti! Bana tıkla, aradığın malzemeyi birlikte bulalım.',
    'Bu markaların hepsi rafımızda, söz! ⚡', 'Listeni bana at, teklifini hazırlayayım!'];
  let cur = 0, timer = null;
  function show(i) {
    if (!slides.length) return;
    cur = (i + slides.length) % slides.length;
    slides.forEach((el, k) => { el.classList.toggle('on', k === cur); el.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
    bgs.forEach((el, k) => el.classList.toggle('on', k === cur));
    dots.forEach((el, k) => { el.classList.toggle('on', k === cur); el.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
    if (heroSay) { heroSay.classList.add('out'); setTimeout(() => { heroSay.textContent = says[cur] || says[0]; heroSay.classList.remove('out'); }, 280); }
  }
  const restart = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 6000); };
  dots.forEach((d) => d.addEventListener('click', () => { show(+d.dataset.i); restart(); }));
  $('.js-prev') && $('.js-prev').addEventListener('click', () => { show(cur - 1); restart(); });
  $('.js-next') && $('.js-next').addEventListener('click', () => { show(cur + 1); restart(); });
  restart();

  /* ---------- Volti'nin gözleri imleci takip eder ---------- */
  const voltis = $$('.volti');
  let raf = 0;
  window.addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      voltis.forEach((v) => {
        if (v.classList.contains('think')) return;
        const eyes = v.querySelector('.v-eyes'); if (!eyes) return;
        const r = v.getBoundingClientRect(); if (!r.width) return;
        const cx = r.left + r.width / 2, cy = r.top + r.height * 0.36;
        const dx = e.clientX - cx, dy = e.clientY - cy, dist = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, dist / 300);
        eyes.style.transform = `translate(${(dx / dist) * 9 * k}px, ${(dy / dist) * 6 * k}px)`;
      });
    });
  }, { passive: true });
  const heroV = $('.js-volti');
  if (heroV) setInterval(() => { heroV.classList.add('wave'); setTimeout(() => heroV.classList.remove('wave'), 1900); }, 9000);

  /* ---------- Sayaçlar ---------- */
  const runCount = (el) => {
    const target = +el.dataset.n, t0 = performance.now();
    const tick = (now) => { const t = Math.min(1, (now - t0) / 1800); el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const ioCount = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { runCount(x.target); ioCount.unobserve(x.target); } }), { threshold: 0.4 });
    $$('.cnt').forEach((c) => ioCount.observe(c));
  } else $$('.cnt').forEach(runCount);

  /* ---------- Kaydırınca belirme (animation-timeline desteklemeyen tarayıcılar) ---------- */
  if (!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) && 'IntersectionObserver' in window) {
    const rv = $$('.rv');
    rv.forEach((el) => { el.style.opacity = '0'; el.style.transform = 'translateY(40px)'; el.style.transition = 'opacity .8s ease, transform .8s ease'; });
    const ioRv = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.style.opacity = '1'; x.target.style.transform = 'none'; ioRv.unobserve(x.target); } }), { threshold: 0.12 });
    rv.forEach((el) => ioRv.observe(el));
  }

  /* ---------- Lojistik kaydırıcı ---------- */
  const lg = $('.js-lg');
  const lgMove = (dir) => { if (!lg) return; const card = lg.querySelector('.lg'); lg.scrollBy({ left: dir * ((card ? card.offsetWidth : 400) + 22), behavior: 'smooth' }); };
  $('.js-lg-prev') && $('.js-lg-prev').addEventListener('click', () => lgMove(-1));
  $('.js-lg-next') && $('.js-lg-next').addEventListener('click', () => lgMove(1));
  lg && lg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') lgMove(1); if (e.key === 'ArrowLeft') lgMove(-1); });

  /* ---------- Dil seçici (şimdilik arayüz) ---------- */
  $$('.js-lang').forEach((b) => b.addEventListener('click', () => {
    $$('.js-lang').forEach((o) => o.classList.toggle('on', o === b));
    document.documentElement.lang = b.dataset.lang.toLowerCase();
    document.documentElement.dir = b.dataset.lang === 'AR' ? 'rtl' : 'ltr';
    if (b.dataset.lang !== 'TR') Volti.say('Bu dilde içerikler çok yakında! Şimdilik Türkçe yardımcı olabilirim. 🙂', { open: true });
  }));

  /* ---------- Teklif formu -> WhatsApp ---------- */
  const qf = $('.js-quote');
  qf && qf.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(qf), msg = $('.js-quote-msg');
    const ad = (f.get('ad') || '').trim(), tel = (f.get('tel') || '').trim(), liste = (f.get('liste') || '').trim();
    if (!ad || !tel || !liste) { msg.textContent = 'Lütfen ad, telefon ve malzeme listesini doldur.'; return; }
    const text = `Merhaba Karaman Enerji, teklif almak istiyorum.\n\nAd/Firma: ${ad}\nTelefon: ${tel}\n\nMalzeme listesi:\n${liste}${f.get('kesif') ? '\n\nÜcretsiz keşif de talep ediyorum.' : ''}`;
    msg.innerHTML = 'Hazır! WhatsApp açılmazsa <a href="' + esc(waLink(text)) + '" target="_blank" rel="noopener">buraya tıkla</a>.';
    window.open(waLink(text), '_blank', 'noopener');
  });
  const nl = $('.js-nl');
  nl && nl.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = nl.checkValidity(); const m = $('.js-nl-msg');
    m.textContent = ok ? 'Teşekkürler! Abonelik altyapısı yeni sitede açılacak; adresin şimdilik kaydedilmedi.' : 'Geçerli bir e-posta yaz ve KVKK onayını işaretle.';
  });

  /* =====================================================================
     VOLTI – kural tabanlı asistan
     ===================================================================== */
  const P = {
    kablo: { ad: 'Kablo & İletken', ornek: 'NYM, NYY, H05VV-F (TTR), NYA, data ve kontrol kabloları', marka: 'Cable Ako, Mekas, Raychem', soru: 'Kesit ve uzunluk (örn. 3x2,5 – 100 m) yazarsan hızlı fiyatlarız.' },
    salt: { ad: 'Şalt & Koruma', ornek: 'otomatik sigorta, kaçak akım rölesi, kontaktör, kompakt şalter, parafudr', marka: 'LS Electric, Himel, Schneider, Tense, Entes', soru: 'Akım değeri ve kutup sayısı (örn. 16A 3 kutup) yeterli.' },
    endustriyel: { ad: 'Endüstriyel Aydınlatma', ornek: 'high bay, projektör, lineer LED, etanj armatür', marka: 'GOYA, Inoled, Pelsan', soru: 'Alan ölçüsü ve tavan yüksekliğini yazarsan doğru armatürü öneririz.' },
    dekoratif: { ad: 'Dekoratif Aydınlatma', ornek: 'ray spot, sarkıt, sıva altı/üstü spot, LED panel', marka: 'GOYA, Pelsan, Inoled', soru: 'Mekân türü ve renk sıcaklığı tercihin var mı?' },
    pano: { ad: 'Pano & Kutu', ornek: 'dağıtım panosu, sıva altı/üstü otomat kutusu, buat, ABS pano', marka: 'Çetinkaya Pano, CET-SAN, EAE', soru: 'Kaç modül / sigorta yeri lazım?' },
    priz: { ad: 'Priz & Anahtar', ornek: 'anahtar-priz serileri, CEE endüstriyel fiş-priz, döşeme altı ve masa üstü priz kutuları', marka: 'EAE, Mutlusan, TP Electric, Bemis', soru: 'Renk/seri ve adet yazman yeterli.' },
    olcu: { ad: 'Ölçü & Enerji Analizi', ornek: 'enerji analizörü, reaktif güç rölesi, multimetre, pens ampermetre', marka: 'Entes, Tense, LS Electric', soru: 'Hangi ölçümü yapacaksın?' },
    busbar: { ad: 'Kablo Kanalı & Busbar', ornek: 'kablo tavası, kablo kanalı, E-Line busbar sistemleri', marka: 'EAE, Reçber', soru: 'Metraj ve akım değerini yazarsan teklif hazırlarız.' }
  };
  const KEYS = [
    ['kablo', /kablo|nym|nyy|nya|ttr|h05|iletken|kesit|\d\s*x\s*\d|cat ?6|data kablo/],
    ['salt', /sigorta|otomat|kaçak|kacak|şalter|salter|kontakt|röle|role|parafudr|koruma|w otomat|mcb|mccb/],
    ['endustriyel', /high ?bay|projekt|etanj|endüstriyel aydın|endustriyel aydin|fabrika aydın|lineer|armatür|armatur/],
    ['dekoratif', /spot|ray |sarkıt|sarkit|avize|led panel|panel led|dekoratif|aplik/],
    ['pano', /pano|buat|kutu|dağıtım|dagitim|modül|modul/],
    ['priz', /priz|anahtar|fiş|fis|cee|döşeme|doseme/],
    ['olcu', /analiz|multimetre|pens|ampermetre|ölç|olc|sayaç|sayac|reaktif/],
    ['busbar', /busbar|bara|tava|kanal/]
  ];
  const BRANDS = ['EAE', 'LS Electric', 'Pelsan', 'GOYA', 'Inoled', 'EMAS', 'Entes', 'Tense', 'Mutlusan', 'Himel', 'Reçber', 'TBLOC', 'TIBCON', 'Uzmanlar Elektrik', 'Cable Ako', 'Mekas', 'Raychem', 'ONKA', 'ZMR', 'CET-SAN', 'Pofaco', 'Tamer', 'AGRA', 'Çetinkaya Pano', 'TP Electric', 'VİZ', 'Schneider'];
  const DEALER = ['LS Electric', 'Pelsan', 'GOYA', 'EMAS', 'Inoled', 'TBLOC', 'TIBCON', 'Mutlusan', 'Uzmanlar Elektrik'];
  const norm = (s) => s.toLocaleLowerCase('tr').replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');

  const ui = {
    root: $('.vt'), panel: $('#vt-panel'), msgs: $('.js-vt-msgs'), chips: $('.js-vt-chips'), form: $('.js-vt-form'), text: $('.js-vt-text'),
    tip: $('.js-vt-tip'), badge: $('.js-vt-badge'), count: $('.js-vt-count'), status: $('.js-vt-status'), launch: $('.vt-launch')
  };
  let list = store.get('list', []);
  let flow = null;      // { name, step, data }
  let started = false;

  const Volti = {
    open(withFlow) {
      if (!ui.panel) return;
      ui.panel.hidden = false; ui.tip.hidden = true;
      $$('.js-vt-toggle').forEach((b) => b.setAttribute('aria-expanded', 'true'));
      ui.badge.hidden = true;
      if (!started) { started = true; greet(); }
      if (withFlow === 'urun') startProduct();
      setTimeout(() => ui.text && ui.text.focus({ preventScroll: true }), 50);
    },
    close() { ui.panel.hidden = true; $$('.js-vt-toggle').forEach((b) => b.setAttribute('aria-expanded', 'false')); },
    toggle() { ui.panel.hidden ? Volti.open() : Volti.close(); },
    say(text, opt = {}) { if (opt.open) Volti.open(); bot(text, opt.actions); },
    ask(topic) { Volti.open(); me(topic); handle(topic); }
  };
  window.Volti = Volti;

  function mood(cls, ms = 900) { voltis.forEach((v) => { v.classList.add(cls); setTimeout(() => v.classList.remove(cls), ms); }); }
  function scrollDown() { ui.msgs.scrollTop = ui.msgs.scrollHeight; }
  function me(text) { const d = document.createElement('div'); d.className = 'm me'; d.textContent = text; ui.msgs.appendChild(d); scrollDown(); }
  function bot(text, actions, chips) {
    const typing = document.createElement('div'); typing.className = 'm bot'; typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    ui.msgs.appendChild(typing); scrollDown(); mood('think', 600);
    const delay = Math.min(1100, 350 + String(text).length * 6);
    setTimeout(() => {
      typing.remove();
      const d = document.createElement('div'); d.className = 'm bot';
      d.innerHTML = esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      if (actions && actions.length) {
        const a = document.createElement('div'); a.className = 'act';
        actions.forEach((x) => {
          let el;
          if (x.href) { el = document.createElement('a'); el.href = x.href; if (/^https?:/.test(x.href)) { el.target = '_blank'; el.rel = 'noopener'; } }
          else { el = document.createElement('button'); el.type = 'button'; el.addEventListener('click', x.do); }
          if (x.wa) el.className = 'wa-b';
          el.textContent = x.label; a.appendChild(el);
        });
        d.appendChild(a);
      }
      ui.msgs.appendChild(d); scrollDown(); mood('happy', 1200);
      if (chips) setChips(chips);
    }, delay);
  }
  function setChips(items) {
    ui.chips.innerHTML = '';
    items.forEach((c) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = c.label;
      b.addEventListener('click', () => { me(c.label); c.do ? c.do() : handle(c.label); });
      ui.chips.appendChild(b);
    });
  }
  const MAIN = () => [
    { label: '🔎 Ürün bul', do: startProduct }, { label: '📝 Teklif iste', do: startQuote },
    { label: '🕗 Açık mısınız?', do: () => handle('saat') }, { label: '📍 Adres / yol tarifi', do: () => handle('adres') },
    { label: '🤝 Bayilikler', do: () => handle('bayilik') }, { label: '📄 Fiyat listesi', do: () => handle('fiyat listesi') },
    { label: '💬 Bir uzmana bağlan', do: () => handle('uzman') }
  ];
  function greet() {
    const h = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' })).getHours();
    const g = h < 11 ? 'Günaydın' : h < 18 ? 'Merhaba' : 'İyi akşamlar';
    bot(`${g}! Ben **Volti**, Karaman Enerji’nin asistanıyım. ⚡\nÜrün bulabilir, teklif listeni hazırlayıp WhatsApp’tan ekibimize iletebilirim.\n\n${st.open ? 'Mağazamız şu an açık.' : 'Mağazamız şu an kapalı (' + st.next + '), ama listeni şimdiden hazırlayabiliriz.'}`, null, MAIN());
    updateCount();
  }
  function updateCount() {
    ui.count.textContent = list.length; store.set('list', list);
    if (ui.panel.hidden && list.length) { ui.badge.hidden = false; ui.badge.textContent = list.length; }
  }

  /* ---- Ürün bulucu akışı ---- */
  function startProduct() {
    flow = { name: 'urun', step: 1, data: {} };
    bot('Hangi ürün grubuna bakıyoruz?', null, Object.keys(P).map((k) => ({ label: P[k].ad, do: () => productCat(k) })));
  }
  function productCat(k) {
    flow = { name: 'urun', step: 2, data: { k } };
    bot(`**${P[k].ad}** güzel seçim! Nerede kullanacaksın?`, null, ['Ev / Daire', 'İşyeri / Ofis', 'Sanayi / Fabrika', 'Dış mekân'].map((y) => ({ label: y, do: () => productPlace(k, y) })));
  }
  function productPlace(k, yer) {
    const p = P[k]; flow = { name: 'urun-detay', step: 3, data: { k, yer } };
    const ipucu = yer === 'Dış mekân' ? '\nDış mekân için IP65 ve üzeri koruma sınıfına dikkat edelim.' : yer === 'Sanayi / Fabrika' ? '\nSanayi için endüstriyel seri ve yüksek dayanımlı ürünleri öneririz.' : '';
    bot(`${yer} için **${p.ad}** tarafında en çok istenenler: ${p.ornek}.\nRafımızdaki markalar: ${p.marka}.${ipucu}\n\n${p.soru}\nİstersen ihtiyacını yaz, teklif listene ekleyeyim.`,
      [{ label: '+ Listeme ekle', do: () => addItem(`${p.ad} (${yer})`) }],
      [{ label: 'Başka ürün', do: startProduct }, { label: 'Teklif listemi gönder', do: sendList }, { label: 'Ana menü', do: () => bot('Başka nasıl yardımcı olayım?', null, MAIN()) }]);
  }
  function addItem(item) {
    list.push(item); updateCount();
    bot(`✅ "${item}" listene eklendi. Listende ${list.length} kalem var.`, null,
      [{ label: 'Başka ürün ekle', do: startProduct }, { label: 'Listeyi gör', do: showList }, { label: 'WhatsApp’tan gönder', do: sendList }]);
  }
  function showList() {
    if (!list.length) { bot('Listen şu an boş. Ürün yazarak ya da "Ürün bul" ile ekleyebilirsin.', null, MAIN()); return; }
    bot('📝 Teklif listen:\n' + list.map((x, i) => `${i + 1}. ${x}`).join('\n'),
      [{ label: 'WhatsApp’tan gönder', wa: true, do: sendList }, { label: 'Listeyi temizle', do: () => { list = []; updateCount(); bot('Listeni temizledim.', null, MAIN()); } }]);
  }
  function sendList() {
    if (!list.length) { startQuote(); return; }
    const text = 'Merhaba Karaman Enerji, Volti ile hazırladığım teklif listesi:\n\n' + list.map((x, i) => `${i + 1}. ${x}`).join('\n') + '\n\nFiyat ve stok bilgisi rica ederim.';
    bot('Harika! Listen hazır, WhatsApp’ta açılınca "gönder"e basman yeterli. 🚀', [{ label: 'WhatsApp’ı aç', wa: true, href: waLink(text) }, { label: 'Telefonla ara', href: 'tel:+903382122222' }]);
  }

  /* ---- Teklif akışı ---- */
  function startQuote() {
    flow = { name: 'teklif', step: 1, data: {} };
    bot('Teklif hazırlayalım! Malzemelerini tek mesajda yazabilirsin.\nÖrn: "100 m NYM 3x2,5, 10 adet 16A W otomat, 4 adet LED panel"', null,
      [{ label: 'Ürün bul ile seç', do: startProduct }, { label: 'Vazgeç', do: () => { flow = null; bot('Tamam, başka nasıl yardımcı olayım?', null, MAIN()); } }]);
  }
  function quoteStep(text) {
    if (flow.step === 1) {
      flow.data.liste = text; flow.step = 2;
      bot('Süper. Sana nasıl hitap edelim? (Ad soyad / firma)'); return true;
    }
    if (flow.step === 2) {
      flow.data.ad = text; flow.step = 3;
      bot(`Teşekkürler ${text.split(' ')[0]}! Ücretsiz keşif de ister misin?`, null,
        [{ label: 'Evet, keşif istiyorum', do: () => finishQuote(true) }, { label: 'Hayır, sadece teklif', do: () => finishQuote(false) }]);
      return true;
    }
    return false;
  }
  function finishQuote(kesif) {
    const d = flow.data; flow = null;
    const all = [d.liste].concat(list).filter(Boolean);
    const text = `Merhaba Karaman Enerji, teklif almak istiyorum.\n\nAd/Firma: ${d.ad}\n\nMalzeme listesi:\n${all.join('\n')}${kesif ? '\n\nÜcretsiz keşif de talep ediyorum.' : ''}`;
    bot('Teklif talebin hazır! WhatsApp’ta açılacak, "gönder"e basman yeterli. Ekibimiz mesai saatinde hızla dönüş yapar. 💪',
      [{ label: 'WhatsApp’ı aç', wa: true, href: waLink(text) }, { label: 'Telefonla ara', href: 'tel:+903382122222' }], MAIN());
  }

  /* ---- Serbest metin ---- */
  function handle(raw) {
    const text = String(raw).trim(); if (!text) return;
    if (flow && flow.name === 'teklif' && quoteStep(text)) return;
    const t = norm(text);
    if (flow && flow.name === 'urun-detay' && !/^(merhaba|selam|saat|adres|telefon|bayi|marka)/.test(t)) {
      const k = flow.data.k; flow = null; addItem(`${P[k].ad}: ${text}`); return;
    }
    if (/^(merhaba|selam|slm|hey|iyi gunler|gunaydin)/.test(t)) { bot('Merhaba! ⚡ Nasıl yardımcı olayım?', null, MAIN()); return; }
    if (/tesekkur|sagol|eyvallah|sağ ol/.test(t)) { bot('Rica ederim! Işığın hiç sönmesin. 💡', null, MAIN()); return; }
    if (/saat|acik|kapali|mesai|kacta|cumartesi|pazar/.test(t)) {
      bot(`Pazartesi – Cumartesi 08:00 – 18:00 arası açığız, pazar kapalıyız.\n${st.open ? '✅ Şu an açığız, gelebilirsin!' : '🌙 Şu an kapalıyız. ' + st.next + '.'}`, [{ label: 'Yol tarifi', href: MAPS }]); return;
    }
    if (/adres|nerede|konum|yol tarif|harita|lokasyon/.test(t)) {
      bot('📍 Hamidiye Mah. 1036. Sk. No:8/A, Merkez / Karaman.\nTabelamız uzaktan görünüyor: kırmızı "Karaman Enerji A.Ş." direği. 😉', [{ label: 'Yol tarifi al', href: MAPS }, { label: 'Telefonla ara', href: 'tel:+903382122222' }]); return;
    }
    if (/telefon|numara|ara(ya|yin|maniz)|iletisim|mail|e-?posta/.test(t)) {
      bot('📞 0338 212 22 22 · 0338 217 77 77\n✉️ info@karamanenerji.com.tr', [{ label: 'Hemen ara', href: 'tel:+903382122222' }, { label: 'WhatsApp', wa: true, href: waLink('Merhaba Karaman Enerji, bilgi almak istiyorum.') }]); return;
    }
    if (/bayi|yetkili|distrib/.test(t)) {
      bot(`2025’te ${DEALER.length} markayla bayiliklerimizi yeniledik: ${DEALER.join(', ')}. 🤝`, [{ label: 'Bayilikleri gör', href: '#bayilik', do: null }]); return;
    }
    const brand = BRANDS.find((b) => t.includes(norm(b).split(' ')[0]));
    if (brand) {
      const isD = DEALER.some((d) => norm(d).startsWith(norm(brand).split(' ')[0]));
      bot(`Evet, **${brand}** ${isD ? 'yetkili bayisiyiz' : 'çalıştığımız markalar arasında'}. ✅ Hangi ürünü arıyorsun? Yazarsan listene ekleyeyim.`, null,
        [{ label: `${brand} fiyat listesi`, do: () => handle('fiyat listesi ' + brand) }, { label: 'Ürün bul', do: startProduct }]);
      return;
    }
    if (/marka/.test(t)) { bot('Çalıştığımız markalardan bazıları: ' + BRANDS.slice(0, 18).join(', ') + ' ve daha fazlası.', [{ label: 'Markalar bölümü', href: '#markalar' }]); return; }
    if (/fiyat|liste|katalog|pdf|indir/.test(t)) {
      bot('Güncel fiyat listelerini ekibimiz WhatsApp’tan PDF olarak gönderiyor. Hangi markanın listesi lazım?', [{ label: 'Fiyat listesi iste', wa: true, href: waLink('Merhaba, ' + (text.length < 60 ? text : 'güncel fiyat listesi') + ' rica ediyorum.') }]); return;
    }
    if (/kesif|montaj|tesisat|kurulum|hizmet|kablolama|aydinlatma projesi/.test(t)) {
      bot('Ücretsiz keşif için uzman ekibimiz yerinde inceleme yapar. Bir teklif talebi oluşturalım mı?', null,
        [{ label: 'Evet, başlayalım', do: startQuote }, { label: 'Önce arayayım', do: () => handle('telefon') }]); return;
    }
    if (/teklif|siparis|almak istiyorum|lazim|gerek|istiyorum/.test(t) && !KEYS.some(([, r]) => r.test(t))) { startQuote(); return; }
    if (/liste/.test(t)) { showList(); return; }
    if (/uzman|insan|temsilci|yetkili ile|canli/.test(t)) {
      bot('Seni hemen ekibimize bağlıyorum. 👷', [{ label: 'WhatsApp’tan yaz', wa: true, href: waLink('Merhaba Karaman Enerji, bir konuda destek almak istiyorum.') }, { label: 'Telefonla ara', href: 'tel:+903382122222' }]); return;
    }
    const hit = KEYS.find(([, r]) => r.test(t));
    if (hit) {
      const p = P[hit[0]];
      bot(`Bu **${p.ad}** grubuna giriyor. Rafımızda ${p.marka} gibi markalar var.\n${p.soru}`,
        [{ label: `+ "${text.length > 34 ? text.slice(0, 34) + '…' : text}" listeme ekle`, do: () => addItem(text) }],
        [{ label: 'Listeyi gönder', do: sendList }, { label: 'Ana menü', do: () => bot('Başka?', null, MAIN()) }]);
      return;
    }
    bot('Bunu tam anlayamadım, ama öğreniyorum! 🤖 Aşağıdan seçebilir ya da ekibimize doğrudan sorabilirsin.',
      [{ label: 'Ekibe sor', wa: true, href: waLink('Merhaba Karaman Enerji, şunu soracaktım: ' + text) }], MAIN());
  }

  if (ui.root) {
    $$('.js-vt-toggle').forEach((b) => b.addEventListener('click', () => Volti.toggle()));
    $$('.js-open-volti').forEach((b) => b.addEventListener('click', () => { Volti.open(b.dataset.flow); mood('wave', 1800); }));
    $$('.js-ask').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); Volti.ask(b.dataset.ask); }));
    $$('.cat[data-cat]').forEach((c) => c.addEventListener('click', (e) => { e.preventDefault(); Volti.open(); me(P[c.dataset.cat].ad); productCat(c.dataset.cat); }));
    $('.js-vt-list').addEventListener('click', () => { me('Listem'); showList(); });
    ui.form.addEventListener('submit', (e) => { e.preventDefault(); const v = ui.text.value; if (!v.trim()) return; ui.text.value = ''; me(v); handle(v); });
    ui.tip.addEventListener('click', () => Volti.open());
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ui.panel.hidden) Volti.close(); });
    updateCount();

    // Bölüme göre ipucu balonları (her biri bir kez)
    const tips = { urunler: 'Aradığını bulamazsan bana yaz, birlikte bulalım! 🔎', bayilik: '9 markanın yetkili bayisiyiz, soracağın var mı? 🤝', katalog: 'Fiyat listesini WhatsApp’tan isteyebilirim! 📄', ziyaret: st.open ? 'Şu an açığız, yol tarifi ister misin? 📍' : 'Şu an kapalıyız ama listeni şimdiden hazırlayabiliriz! 🌙' };
    const seen = new Set();
    let tipTimer = 0;
    const showTip = (txt) => {
      if (!ui.panel.hidden) return;
      ui.tip.textContent = txt; ui.tip.hidden = false; mood('wave', 1800);
      clearTimeout(tipTimer); tipTimer = setTimeout(() => { ui.tip.hidden = true; }, 6500);
    };
    if ('IntersectionObserver' in window) {
      const ioTip = new IntersectionObserver((en) => en.forEach((x) => {
        const id = x.target.id;
        if (x.isIntersecting && tips[id] && !seen.has(id)) { seen.add(id); showTip(tips[id]); }
      }), { threshold: 0.35 });
      Object.keys(tips).forEach((id) => { const el = document.getElementById(id); el && ioTip.observe(el); });
    }
    setTimeout(() => { if (ui.panel.hidden && !seen.size) showTip('Merhaba! Ben Volti. Yardım edeyim mi? ⚡'); }, 4000);
  }
}

/* ---------- İmleç enerji izi: kıvılcım + elektrik arkı ---------- */
{
  const fine = window.matchMedia && matchMedia('(pointer:fine)').matches;
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !calm) {
    const cv = document.createElement('canvas');
    cv.className = 'spark-cv'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const trail = [], sparks = [];
    let last = null, running = false;
    addEventListener('pointermove', (e) => {
      const p = { x: e.clientX, y: e.clientY, t: performance.now() };
      trail.push(p); if (trail.length > 14) trail.shift();
      if (last) {
        const sp = Math.hypot(p.x - last.x, p.y - last.y);
        const n = Math.min(4, Math.floor(sp / 9));
        for (let i = 0; i < n; i++) sparks.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 3.2, vy: (Math.random() - .5) * 3.2 - .6, life: 1, r: 1 + Math.random() * 2, c: Math.random() < .3 ? '#FFC93D' : (Math.random() < .5 ? '#FF5A5F' : '#E3262F') });
      }
      last = p;
      if (!running) { running = true; requestAnimationFrame(draw); }
    }, { passive: true });
    addEventListener('pointerdown', (e) => {
      for (let i = 0; i < 18; i++) { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4; sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, r: 1.5 + Math.random() * 2, c: i % 3 ? '#FFC93D' : '#E3262F' }); }
      if (!running) { running = true; requestAnimationFrame(draw); }
    });
    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      while (trail.length && now - trail[0].t > 260) trail.shift();
      if (trail.length > 1) {
        // titreşen elektrik arkı
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let pass = 0; pass < 2; pass++) {
          ctx.beginPath();
          trail.forEach((p, i) => {
            const j = pass ? 0 : (Math.random() - .5) * 6 * (i / trail.length);
            i ? ctx.lineTo(p.x + j, p.y + j) : ctx.moveTo(p.x, p.y);
          });
          ctx.strokeStyle = pass ? 'rgba(255,201,61,.9)' : 'rgba(227,38,47,.55)';
          ctx.lineWidth = pass ? 1.4 : 5; ctx.shadowColor = '#E3262F'; ctx.shadowBlur = pass ? 8 : 16;
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += .08; s.vx *= .96; s.life -= .035;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = s.life; ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life + .3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (trail.length > 1 || sparks.length) requestAnimationFrame(draw); else { running = false; ctx.clearRect(0, 0, W, H); }
    }
  }
}
