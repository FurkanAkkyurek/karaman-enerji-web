/* Karaman Enerji – canlı site katmanı
   Tasarım bileşenleri (assets/rt.js) kurulduktan sonra çalışır:
   Volti asistanı, buton/form bağlantıları, tema, açık-kapalı, mobil menü, imleç izi. */
{
  const WA = '903382122222';            // TODO: firmanın WhatsApp hattı teyit edilecek
  const TEL = 'tel:+903382122222';
  const MAPS = 'https://www.google.com/maps/search/?api=1&query=Karaman+Enerji+Hamidiye+Mah.+1036.+Sk.+No%3A8%2FA+Merkez+Karaman';
  const IG = 'https://www.instagram.com/karamanenerji/';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waLink = (t) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/̇/g, '').replace(/\s+/g, ' ').trim();
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ke_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ke_' + k, JSON.stringify(v)); } catch (e) { /* yok */ } }
  };
  const isMobile = document.documentElement.classList.contains('ke-m');
  const openUrl = (u) => { const w = window.open(u, '_blank', 'noopener'); if (!w) location.href = u; };
  const goTo = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  /* ---------- Açık / kapalı ---------- */
  function openState() {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' }));
    const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    const open = d >= 1 && d <= 6 && m >= 480 && m < 1080;
    const next = open ? '' : ((d === 6 && m >= 1080) || d === 0 ? 'Pazartesi 08:00’de açıyoruz' : (m < 480 ? 'Bugün 08:00’de açıyoruz' : 'Yarın 08:00’de açıyoruz'));
    return { open, label: open ? 'Şu an açığız' : 'Şu an kapalıyız', next };
  }
  const st = openState();
  document.documentElement.style.setProperty('--ke-open', JSON.stringify(st.label));
  document.documentElement.classList.toggle('ke-closed', !st.open);

  /* ---------- Tema (şalter) ---------- */
  function toggleTheme(e) {
    const light = !document.documentElement.classList.contains('ke-light');
    document.documentElement.classList.toggle('ke-light', light);
    try { localStorage.setItem('ke_theme', light ? 'light' : 'dark'); } catch (er) { /* yok */ }
    const meta = $('meta[name=theme-color]'); if (meta) meta.content = light ? '#F2F0ED' : '#0D0F12';
    const f = document.createElement('div'); f.className = 'ke-flash';
    if (e) { f.style.setProperty('--x', e.clientX + 'px'); f.style.setProperty('--y', e.clientY + 'px'); }
    document.body.appendChild(f); setTimeout(() => f.remove(), 600);
    sparkBurst(e ? e.clientX : innerWidth / 2, e ? e.clientY : 40, 26);
  }

  /* =====================================================================
     VOLTI
     ===================================================================== */
  const P = {
    kablo: { ad: 'Kablo & İletken', img: 'kat-kablo.svg', ornek: 'NYM, NYY, H07RN-F, NYA, data ve kontrol kabloları', marka: 'Cable Ako, Mekas, Raychem', soru: 'Kesit ve uzunluk (örn. 3x2,5 – 100 m) yazarsan hızlıca fiyatlarız.',
      oneri: [['NYM 3×2,5 · iç tesisat', 'Sıva altı/üstü, kuru mekân'], ['H07RN-F 3G2,5 · dış mekân', 'Esnek, kauçuk, dayanıklı'], ['NYY 4×16 · yer altı', 'Enerji dağıtımı, toprak altı']] },
    salt: { ad: 'Şalt & Koruma', img: 'kat-salt.svg', ornek: 'otomatik sigorta, kaçak akım rölesi, kontaktör, kompakt şalter, parafudr', marka: 'LS Electric, Himel, Schneider Electric, Tense, Entes', soru: 'Akım değeri ve kutup sayısı (örn. 16A 3 kutup) yeterli.',
      oneri: [['Otomatik sigorta (W otomat)', 'Hat ve cihaz koruması'], ['Kaçak akım rölesi 30 mA', 'Can güvenliği'], ['Kontaktör', 'Motor ve yük kontrolü']] },
    endustriyel: { ad: 'Endüstriyel Aydınlatma', img: 'kat-endustriyel.svg', ornek: 'high bay, projektör, lineer LED, etanj armatür', marka: 'GOYA, Inoled, Pelsan', soru: 'Alan ölçüsü ve tavan yüksekliğini yazarsan doğru armatürü öneririz.',
      oneri: [['LED high bay 150W', 'Depo ve fabrika tavanı'], ['LED projektör', 'Dış cephe ve saha'], ['Etanj armatür IP65', 'Nemli ve tozlu alanlar']] },
    dekoratif: { ad: 'Dekoratif Aydınlatma', img: 'kat-dekoratif.svg', ornek: 'ray spot, sarkıt, sıva altı/üstü spot, LED panel', marka: 'GOYA, Pelsan, Inoled', soru: 'Mekân türü ve renk sıcaklığı tercihin var mı?',
      oneri: [['Ray spot', 'Mağaza ve vitrin'], ['LED panel 60×60', 'Ofis tavanı'], ['Sarkıt armatür', 'Restoran ve kafe']] },
    pano: { ad: 'Pano & Kutu', img: 'foto-sigorta.svg', ornek: 'dağıtım panosu, sıva altı/üstü otomat kutusu, buat, ABS pano', marka: 'Çetinkaya Pano, CET-SAN, EAE', soru: 'Kaç modül / sigorta yeri lazım?',
      oneri: [['Sıva altı otomat kutusu', 'Daire ve ofis'], ['Dağıtım panosu', 'İşyeri ve sanayi'], ['Buat / bağlantı kutusu', 'Tesisat ekleri']] },
    priz: { ad: 'Priz & Anahtar', img: 'kat-priz.svg', ornek: 'anahtar-priz serileri, CEE endüstriyel fiş-priz, döşeme altı ve masa üstü priz kutuları', marka: 'EAE, Mutlusan, Bemis', soru: 'Renk/seri ve adet yazman yeterli.',
      oneri: [['Anahtar-priz serisi', 'Ev ve ofis'], ['CEE endüstriyel priz', 'Atölye ve şantiye'], ['Döşeme altı priz kutusu', 'Modern ofisler']] },
    olcu: { ad: 'Ölçü & Enerji Analizi', img: 'kat-olcu.svg', ornek: 'enerji analizörü, reaktif güç rölesi, multimetre, pens ampermetre', marka: 'Entes, Tense, LS Electric', soru: 'Hangi ölçümü yapacaksın?',
      oneri: [['Enerji analizörü', 'Pano tipi ölçüm'], ['Reaktif güç rölesi', 'Kompanzasyon'], ['Pens ampermetre', 'Saha ölçümü']] },
    busbar: { ad: 'Kablo Kanalı & Busbar', img: 'kat-tava.svg', ornek: 'kablo tavası, kablo kanalı, E-Line busbar sistemleri', marka: 'EAE, Reçber', soru: 'Metraj ve akım değerini yazarsan teklif hazırlarız.',
      oneri: [['Kablo tavası', 'Fabrika ve tesis'], ['Kablo kanalı', 'Duvar üstü tesisat'], ['E-Line busbar', 'Yüksek akım dağıtımı']] }
  };
  const CAT_NAMES = Object.keys(P).map((k) => [k, norm(P[k].ad)]);
  const KEYS = [
    ['kablo', /kablo|nym|nyy|nya|ttr|h05|h07|iletken|kesit|\d\s*[x×]\s*\d|cat ?6|data kablo/],
    ['salt', /sigorta|otomat|kacak|salter|kontakt|role|parafudr|koruma|mcb|mccb/],
    ['endustriyel', /high ?bay|projekt|etanj|endustriyel aydin|fabrika aydin|lineer|armatur/],
    ['dekoratif', /spot|ray |sarkit|avize|led panel|panel led|dekoratif|aplik/],
    ['pano', /pano|buat|kutu|dagitim|modul/],
    ['priz', /priz|anahtar|fis|cee|doseme/],
    ['olcu', /analiz|multimetre|pens|ampermetre|olc|sayac|reaktif/],
    ['busbar', /busbar|bara|tava|kanal/]
  ];
  const BRANDS = ['EAE', 'LS Electric', 'Pelsan', 'GOYA', 'Inoled', 'EMAS', 'Entes', 'Tense', 'Mutlusan', 'Himel', 'Reçber', 'TBLOC', 'TIBCON', 'Uzmanlar Elektrik', 'Cable Ako', 'Mekas', 'Raychem', 'ONKA', 'ZMR', 'CET-SAN', 'Pofaco', 'Tamer', 'AGRA', 'Çetinkaya Pano', 'Schneider Electric', 'Telemecanique'];
  const DEALER = ['LS Electric', 'Pelsan', 'GOYA', 'EMAS', 'Inoled', 'TBLOC', 'TIBCON', 'Mutlusan', 'Uzmanlar Elektrik'];

  const voltiSvg = (size, label) => `<svg class="volti-svg" width="${size}" height="${Math.round(size * 1.18)}" viewBox="0 0 340 400" role="img" aria-label="${label || 'Volti'}">
<line x1="170" y1="40" x2="170" y2="78" stroke="#D9DADF" stroke-width="10"/><path d="M164 14 L182 14 L172 30 L184 30 L160 54 L168 36 L156 36 Z" fill="#FFC93D"/>
<rect x="80" y="78" width="180" height="140" rx="56" fill="#F4F4F6"/><rect x="100" y="104" width="140" height="84" rx="38" fill="#141518"/>
<g class="v-eyes"><rect x="134" y="128" width="22" height="34" rx="11" fill="#7CF0FF"/><rect x="184" y="128" width="22" height="34" rx="11" fill="#7CF0FF"/></g>
<path class="v-smile" d="M152 172 Q170 184 188 172" stroke="#7CF0FF" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/>
<rect x="66" y="128" width="18" height="44" rx="9" fill="#E5484D"/><rect x="256" y="128" width="18" height="44" rx="9" fill="#E5484D"/>
<rect x="104" y="228" width="132" height="120" rx="40" fill="#E5484D"/><circle cx="170" cy="282" r="26" fill="#fff"/><path d="M174 264 L160 286 L170 286 L166 300 L182 278 L172 278 Z" fill="#E5484D"/>
<rect x="124" y="340" width="34" height="40" rx="12" fill="#2A2C32"/><rect x="182" y="340" width="34" height="40" rx="12" fill="#2A2C32"/></svg>`;

  // Panel ve düğmeyi kur
  const root = document.createElement('div');
  root.innerHTML = `<button class="kv-fab" type="button" aria-label="Volti asistanını aç" aria-controls="kv-panel" aria-expanded="false">${voltiSvg(38, 'Volti')}<span class="kv-badge" hidden>0</span></button>
<div class="kv-tip" role="status" hidden></div>
<section id="kv-panel" class="kv-panel" aria-label="Volti asistan" hidden>
<header class="kv-h"><span class="kv-ava">${voltiSvg(30, 'Volti')}</span><div><b>Volti</b><small>Karaman Enerji asistanı</small></div>
<button class="kv-list" type="button">Listem <span class="kv-count">0</span></button><button class="kv-x" type="button" aria-label="Asistanı kapat">×</button></header>
<div class="kv-msgs" aria-live="polite"></div>
<div class="kv-chips"></div>
<div class="kv-foot"><button class="kv-wa" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 20l1.3-5.3A8.5 8.5 0 1 1 21 11.5z"/></svg>Teklifi WhatsApp’tan iste</button>
<form class="kv-in"><label for="kv-text" style="position:absolute;left:-9999px">Volti’ye yaz</label><input id="kv-text" autocomplete="off" placeholder="Örn: 3×2,5 kablo lazım"><button type="submit" aria-label="Gönder"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form></div>
</section>`;
  document.body.appendChild(root);
  const ui = { fab: $('.kv-fab'), tip: $('.kv-tip'), panel: $('#kv-panel'), msgs: $('.kv-msgs'), chips: $('.kv-chips'), form: $('.kv-in'), text: $('#kv-text'), badge: $('.kv-badge'), count: $('.kv-count') };
  let list = store.get('list', []), flow = null, started = false;

  const Volti = {
    open(start) {
      ui.panel.hidden = false; ui.tip.hidden = true; ui.badge.hidden = true; ui.fab.style.visibility = 'hidden';
      ui.fab.setAttribute('aria-expanded', 'true');
      if (!started) { started = true; greet(); }
      if (start === 'urun') startProduct();
      if (start === 'teklif') startQuote();
      if (!isMobile) setTimeout(() => ui.text.focus({ preventScroll: true }), 60);
    },
    close() { ui.panel.hidden = true; ui.fab.style.visibility = ''; ui.fab.setAttribute('aria-expanded', 'false'); },
    ask(t) { Volti.open(); me(t); handle(t); },
    cat(k) { Volti.open(); me(P[k].ad); productCat(k); },
    say(t, a) { Volti.open(); bot(t, a); }
  };
  window.Volti = Volti;

  function mood(cls, ms) { $$('.volti-svg').forEach((v) => { v.classList.add(cls); setTimeout(() => v.classList.remove(cls), ms || 900); }); }
  const down = () => { ui.msgs.scrollTop = ui.msgs.scrollHeight; };
  function me(t) { const d = document.createElement('div'); d.className = 'kv-m me'; d.textContent = t; ui.msgs.appendChild(d); down(); }
  let queue = Promise.resolve();
  function bot(text, actions, chips, cards) {
    queue = queue.then(() => new Promise((done) => botNow(text, actions, chips, cards, done)));
  }
  function botNow(text, actions, chips, cards, done) {
    const ty = document.createElement('div'); ty.className = 'kv-m bot'; ty.innerHTML = '<span class="kv-typing"><i></i><i></i><i></i></span>';
    ui.msgs.appendChild(ty); down(); mood('think', 700);
    setTimeout(() => {
      ty.remove();
      const d = document.createElement('div'); d.className = 'kv-m bot';
      d.innerHTML = esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      if (actions && actions.length) {
        const a = document.createElement('div'); a.className = 'kv-act';
        actions.forEach((x) => {
          let el;
          if (x.href) { el = document.createElement('a'); el.href = x.href; if (/^https?:/.test(x.href)) { el.target = '_blank'; el.rel = 'noopener'; } }
          else { el = document.createElement('button'); el.type = 'button'; el.addEventListener('click', x.do); }
          if (x.cls) el.className = x.cls; el.textContent = x.label; a.appendChild(el);
        });
        d.appendChild(a);
      }
      ui.msgs.appendChild(d);
      if (cards && cards.length) {
        const c = document.createElement('div'); c.className = 'kv-cards';
        cards.forEach((x) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'kv-card';
          b.innerHTML = `<img src="assets/${esc(x.img)}" alt=""><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><i aria-hidden="true">+</i>`;
          b.addEventListener('click', x.do); c.appendChild(b);
        });
        ui.msgs.appendChild(c);
      }
      down(); mood('happy', 1300);
      if (chips) setChips(chips);
      done();
    }, Math.min(1000, 320 + String(text).length * 5));
  }
  function setChips(items) {
    ui.chips.innerHTML = '';
    items.forEach((c) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.label; b.addEventListener('click', () => { me(c.label); c.do(); }); ui.chips.appendChild(b); });
  }
  const MAIN = () => [
    { label: 'Ürün bul', do: startProduct }, { label: 'Teklif iste', do: startQuote },
    { label: 'Açık mısınız?', do: () => handle('saat') }, { label: 'Yol tarifi', do: () => handle('adres') },
    { label: 'Bayilikler', do: () => handle('bayilik') }, { label: 'Fiyat listesi', do: () => handle('fiyat listesi') },
    { label: 'Uzmana bağlan', do: () => handle('uzman') }
  ];
  function greet() {
    const h = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' })).getHours();
    bot(`${h < 11 ? 'Günaydın' : h < 18 ? 'Merhaba' : 'İyi akşamlar'}! Ben **Volti**, Karaman Enerji’nin asistanıyım. Aradığın malzemeyi birlikte bulalım.\n${st.open ? 'Mağazamız şu an açık.' : 'Mağazamız şu an kapalı (' + st.next + '), ama listeni şimdiden hazırlayabiliriz.'}`, null, MAIN());
    count();
  }
  function count() {
    ui.count.textContent = list.length; store.set('list', list);
    if (ui.panel.hidden && list.length) { ui.badge.hidden = false; ui.badge.textContent = list.length; }
  }
  function startProduct() {
    flow = null;
    bot('Hangi ürün grubuna bakıyoruz?', null, Object.keys(P).map((k) => ({ label: P[k].ad, do: () => productCat(k) })));
  }
  function productCat(k) {
    flow = { name: 'yer', k };
    bot(`**${P[k].ad}** güzel seçim! Nerede kullanacaksın? Ona göre doğru ürünü önereyim.`, null,
      ['Ev / Daire', 'İşyeri / Ofis', 'Sanayi / Fabrika', 'Dış mekân'].map((y) => ({ label: y, do: () => productPlace(k, y) })));
  }
  function productPlace(k, yer) {
    const p = P[k]; flow = { name: 'detay', k };
    const ip = yer === 'Dış mekân' ? '\nDış mekânda IP65 ve üzeri koruma sınıfına dikkat edelim.' : yer === 'Sanayi / Fabrika' ? '\nSanayi için endüstriyel seri ve yüksek dayanımlı ürünleri öneririz.' : '';
    bot(`${yer} için en çok istenenler aşağıda. Rafımızda: ${p.marka}.${ip}\n${p.soru}`, null,
      [{ label: 'Başka ürün', do: startProduct }, { label: 'Listemi gönder', do: sendList }, { label: 'Ana menü', do: () => bot('Başka nasıl yardımcı olayım?', null, MAIN()) }],
      p.oneri.map(([t, s]) => ({ img: p.img, t, s, do: () => addItem(`${t} (${yer})`) })));
  }
  function addItem(item) {
    list.push(item); count();
    bot(`"${item}" listene eklendi. Listende ${list.length} kalem var. Adet/metraj yazarsan onu da eklerim.`, null,
      [{ label: 'Başka ürün', do: startProduct }, { label: 'Listeyi gör', do: showList }, { label: 'WhatsApp’tan gönder', do: sendList }]);
  }
  function showList() {
    if (!list.length) { bot('Listen şu an boş. Ürün yazarak ya da "Ürün bul" ile ekleyebilirsin.', null, MAIN()); return; }
    bot('Teklif listen:\n' + list.map((x, i) => `${i + 1}. ${x}`).join('\n'),
      [{ label: 'WhatsApp’tan gönder', cls: 'wa', do: sendList }, { label: 'Temizle', cls: 'ghost', do: () => { list = []; count(); bot('Listeni temizledim.', null, MAIN()); } }]);
  }
  function sendList() {
    if (!list.length) { startQuote(); return; }
    const t = 'Merhaba Karaman Enerji, Volti ile hazırladığım teklif listesi:\n\n' + list.map((x, i) => `${i + 1}. ${x}`).join('\n') + '\n\nFiyat ve stok bilgisi rica ederim.';
    bot('Listen hazır! WhatsApp’ta açılınca "gönder"e basman yeterli.', [{ label: 'WhatsApp’ı aç', cls: 'wa', href: waLink(t) }, { label: 'Telefonla ara', cls: 'ghost', href: TEL }]);
  }
  function startQuote() {
    flow = { name: 'teklif', step: 1, data: {} };
    bot('Teklif hazırlayalım! Malzemelerini tek mesajda yazabilirsin.\nÖrn: "100 m NYM 3x2,5, 10 adet 16A W otomat, 4 adet LED panel"\nKâğıda yazdığın listenin fotoğrafını WhatsApp’tan da atabilirsin.', null,
      [{ label: 'Ürün bul ile seç', do: startProduct }, { label: 'Fotoğrafla göndereceğim', do: () => { flow = null; bot('Süper, WhatsApp’ı açıyorum; fotoğrafı ekleyip gönder.', [{ label: 'WhatsApp’ı aç', cls: 'wa', href: waLink('Merhaba Karaman Enerji, malzeme listemin fotoğrafını gönderiyorum, teklif rica ederim.') }]); } }]);
  }
  function quoteStep(t) {
    if (flow.step === 1) { flow.data.liste = t; flow.step = 2; bot('Süper. Sana nasıl hitap edelim? (Ad soyad / firma)'); return true; }
    if (flow.step === 2) {
      flow.data.ad = t; flow.step = 3;
      bot(`Teşekkürler ${t.split(' ')[0]}! Ücretsiz keşif de ister misin?`, null, [{ label: 'Evet, keşif istiyorum', do: () => finishQuote(true) }, { label: 'Hayır, sadece teklif', do: () => finishQuote(false) }]);
      return true;
    }
    return false;
  }
  function finishQuote(k) {
    const d = flow.data; flow = null;
    const t = `Merhaba Karaman Enerji, teklif almak istiyorum.\n\nAd/Firma: ${d.ad}\n\nMalzeme listesi:\n${[d.liste].concat(list).filter(Boolean).join('\n')}${k ? '\n\nÜcretsiz keşif de talep ediyorum.' : ''}`;
    bot('Teklif talebin hazır! WhatsApp’ta "gönder"e basman yeterli. Ekibimiz mesai saatinde hızla dönüş yapar.', [{ label: 'WhatsApp’ı aç', cls: 'wa', href: waLink(t) }, { label: 'Telefonla ara', cls: 'ghost', href: TEL }], MAIN());
  }
  function handle(raw) {
    const text = String(raw).trim(); if (!text) return;
    if (flow && flow.name === 'teklif' && quoteStep(text)) return;
    const t = norm(text);
    if (flow && flow.name === 'detay' && !/^(merhaba|selam|saat|adres|telefon|bayi|marka|liste)/.test(t)) { const h = KEYS.find(([, r]) => r.test(t)); const k = h ? h[0] : flow.k; flow = null; addItem(`${P[k].ad}: ${text}`); return; }
    const cat = CAT_NAMES.find(([, n]) => t === n);
    if (cat) { productCat(cat[0]); return; }
    if (/^(merhaba|selam|slm|hey|iyi gunler|gunaydin)/.test(t)) { bot('Merhaba! Nasıl yardımcı olayım?', null, MAIN()); return; }
    if (/tesekkur|sagol|eyvallah/.test(t)) { bot('Rica ederim! Işığın hiç sönmesin.', null, MAIN()); return; }
    if (/saat|acik mi|aciksiniz|kapali|mesai|kacta|pazar/.test(t)) { bot(`Pazartesi – Cumartesi 08:00 – 18:00 arası açığız, pazar kapalıyız.\n${st.open ? 'Şu an açığız, gelebilirsin!' : 'Şu an kapalıyız. ' + st.next + '.'}`, [{ label: 'Yol tarifi', href: MAPS }]); return; }
    if (/adres|nerede|konum|yol tarif|harita|magaza/.test(t)) { bot('Hamidiye Mah. 1036. Sk. No:8/A, Merkez / Karaman.\nKırmızı "Karaman Enerji A.Ş." direğimiz uzaktan görünüyor.', [{ label: 'Yol tarifi al', href: MAPS }, { label: 'Telefonla ara', cls: 'ghost', href: TEL }]); return; }
    if (/telefon|numara|iletisim|e-?posta|mail/.test(t)) { bot('0338 212 22 22 · 0338 217 77 77\ninfo@karamanenerji.com.tr', [{ label: 'Hemen ara', href: TEL }, { label: 'WhatsApp', cls: 'wa', href: waLink('Merhaba Karaman Enerji, bilgi almak istiyorum.') }]); return; }
    if (/bayi|yetkili|distrib/.test(t)) { bot(`2025’te ${DEALER.length} markayla bayiliklerimizi yeniledik: ${DEALER.join(', ')}.`, [{ label: 'Bayilikleri gör', do: () => { Volti.close(); goTo('bayilikler'); } }]); return; }
    if (/b2b|bayi girisi|banka|iban|online odeme|odeme/.test(t)) { bot('Bu bölüm yeni sitede açılıyor. Şimdilik hesap ve ödeme bilgileri için ekibimize yazabilirsin.', [{ label: 'WhatsApp', cls: 'wa', href: waLink('Merhaba Karaman Enerji, ' + text + ' hakkında bilgi almak istiyorum.') }]); return; }
    const brand = BRANDS.find((b) => t.includes(norm(b).split(' ')[0]));
    if (brand && !/fiyat|liste|katalog/.test(t)) {
      const isD = DEALER.some((d) => norm(d).split(' ')[0] === norm(brand).split(' ')[0]);
      bot(`Evet, **${brand}** ${isD ? 'yetkili bayisiyiz' : 'çalıştığımız markalar arasında'}. Hangi ürünü arıyorsun? Yazarsan listene ekleyeyim.`, null,
        [{ label: `${brand} fiyat listesi`, do: () => handle(brand + ' fiyat listesi') }, { label: 'Ürün bul', do: startProduct }]);
      return;
    }
    if (/fiyat|liste|katalog|pdf|indir|goruntule/.test(t)) {
      bot('Güncel fiyat listelerini ve katalogları ekibimiz WhatsApp’tan PDF olarak gönderiyor.', [{ label: 'PDF iste', cls: 'wa', href: waLink('Merhaba, ' + (text.length < 80 ? text : 'güncel fiyat listesi') + ' rica ediyorum.') }]); return;
    }
    if (/kesif|montaj|tesisat|kurulum|hizmet|kablolama|talep/.test(t)) { bot('Ücretsiz keşif için uzman ekibimiz yerinde inceleme yapar. Talep oluşturalım mı?', null, [{ label: 'Evet, başlayalım', do: startQuote }, { label: 'Önce arayayım', do: () => handle('telefon') }]); return; }
    if (/^liste(m)?$/.test(t)) { showList(); return; }
    if (/uzman|insan|temsilci|canli/.test(t)) { bot('Seni hemen ekibimize bağlıyorum.', [{ label: 'WhatsApp’tan yaz', cls: 'wa', href: waLink('Merhaba Karaman Enerji, destek almak istiyorum.') }, { label: 'Telefonla ara', cls: 'ghost', href: TEL }]); return; }
    const hit = KEYS.find(([, r]) => r.test(t));
    if (hit) {
      const p = P[hit[0]];
      bot(`Bu **${p.ad}** grubuna giriyor. Rafımızda ${p.marka} gibi markalar var.\n${p.soru}`,
        [{ label: `+ Listeme ekle`, do: () => addItem(text) }], [{ label: 'Listeyi gönder', do: sendList }, { label: 'Ana menü', do: () => bot('Başka?', null, MAIN()) }]);
      return;
    }
    if (/teklif|siparis|almak|lazim|gerek|istiyorum/.test(t)) { startQuote(); return; }
    bot('Bunu tam anlayamadım, ama öğreniyorum! Aşağıdan seçebilir ya da ekibimize sorabilirsin.', [{ label: 'Ekibe sor', cls: 'wa', href: waLink('Merhaba Karaman Enerji, şunu soracaktım: ' + text) }], MAIN());
  }
  ui.fab.addEventListener('click', () => Volti.open());
  $('.kv-x').addEventListener('click', () => Volti.close());
  $('.kv-list').addEventListener('click', () => { me('Listem'); showList(); });
  $('.kv-wa').addEventListener('click', () => { me('Teklifi WhatsApp’tan iste'); list.length ? sendList() : startQuote(); });
  ui.form.addEventListener('submit', (e) => { e.preventDefault(); const v = ui.text.value; if (!v.trim()) return; ui.text.value = ''; me(v); handle(v); });
  ui.tip.addEventListener('click', () => Volti.open());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ui.panel.hidden) Volti.close(); });
  count();

  // Düğme hero geçilince görünür; ipucu balonları
  const showFab = () => ui.fab.classList.toggle('on', scrollY > (isMobile ? 500 : 650));
  addEventListener('scroll', showFab, { passive: true }); showFab();
  let tipT = 0;
  function tip(t) {
    if (!ui.panel.hidden) return;
    ui.fab.classList.add('on'); ui.tip.textContent = t; ui.tip.hidden = false; mood('happy', 1500);
    clearTimeout(tipT); tipT = setTimeout(() => { ui.tip.hidden = true; }, 6500);
  }
  const tips = { urunler: 'Aradığını bulamazsan bana yaz, birlikte bulalım!', bayilikler: '9 markanın yetkili bayisiyiz. Soracağın var mı?', kataloglar: 'Fiyat listesini WhatsApp’tan PDF olarak isteyebilirim!', iletisim: st.open ? 'Şu an açığız! Yol tarifi ister misin?' : 'Şu an kapalıyız ama listeni şimdiden hazırlayabiliriz.' };
  const seen = new Set();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((en) => en.forEach((x) => { const id = x.target.id; if (x.isIntersecting && tips[id] && !seen.has(id)) { seen.add(id); tip(tips[id]); } }), { threshold: 0.3 });
    setTimeout(() => Object.keys(tips).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); }), 800);
  }

  /* =====================================================================
     Tasarımdaki butonları bağla (olay devri; bileşen yeniden çizse de çalışır)
     ===================================================================== */
  const NAV = { 'kurumsal': 'hakkimizda', 'hakkimizda': 'hakkimizda', 'urun gruplari': 'urunler', 'urunleri kesfet': 'urunler', 'urunleri gor': 'urunler', 'markalar': 'markalar', 'markalarimiz': 'markalar',
    'tum markalari incele': 'marka-harita', 'bayilikler': 'bayilikler', 'fiyat listeleri': 'kataloglar', 'tum listeler': 'kataloglar', 'kataloglar': 'kataloglar', 'haberler': 'haberler', 'haberler & etkinlikler': 'haberler',
    'iletisim': 'iletisim', 'magazamiza gelin': 'iletisim', 'stoklari gor': 'urunler', 'hizmetler': 'hizmetler' };
  const LANGS = ['tr', 'en', 'ar', 'de', 'ru'];
  function catalogName(el) {
    let n = el;
    for (let i = 0; i < 7 && n; i++) { n = n.parentElement; if (n && (n.textContent.match(/sayfa/g) || []).length === 1) break; }
    if (!n) return '';
    const tx = n.textContent;
    let best = '', at = 1e9;
    BRANDS.forEach((x) => { const i = tx.indexOf(x); if (i >= 0 && i < at) { at = i; best = x; } });
    return best;
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('a,button'); if (!el) return;
    if (el.closest('.kv-panel,.kv-fab,.km-drawer')) return;
    if (el.classList.contains('ke-theme')) { e.preventDefault(); toggleTheme(e); return; }
    const label = norm(el.getAttribute('aria-label') || '');
    const txt = norm(el.textContent);
    const href = el.getAttribute('href') || '';
    if (/volti/.test(label) || el.classList.contains('vt-fab')) { e.preventDefault(); Volti.open(); return; }
    if (label === 'menuyu ac') { e.preventDefault(); openDrawer(); return; }
    if (el.onclick && !/whatsapp|volti/.test(txt)) return;          // bileşenin kendi davranışı (slider, filtre, sekme)
    if (href && href !== '#' && !href.startsWith('#') && !/index\.html/.test(href)) return; // gerçek bağlantılar (tel, mail, harita)
    const go = (fn) => { e.preventDefault(); fn(); };
    if (LANGS.includes(txt)) return go(() => { if (txt !== 'tr') Volti.say(txt === 'ar' ? 'النسخة العربية قريبًا! Arapça sürüm çok yakında.' : 'Bu dilde içerikler çok yakında! Şimdilik Türkçe yardımcı olabilirim.'); });
    if (/whatsapp/.test(txt)) return go(() => openUrl(waLink('Merhaba Karaman Enerji, teklif almak istiyorum.')));
    if (/yol tarifi/.test(txt)) return go(() => openUrl(MAPS));
    if (/hemen ara|^ara$|0338 212/.test(txt)) return go(() => { location.href = TEL; });
    if (/instagram|takip et|tum haberler/.test(txt)) return go(() => openUrl(IG));
    if (/goruntule/.test(txt) || label === 'indir' || /indir/.test(label)) return go(() => { const b = catalogName(el); Volti.ask((b ? b + ' ' : '') + 'fiyat listesi'); });
    if (/listeni gonder|teklif formu|talep olustur|teklif iste|teklif al|kesif talep|listeyi iste/.test(txt)) return go(() => {
      const m = txt.match(/^(.*) icin teklif al/); if (m) Volti.ask(el.textContent.replace(/için teklif al.*/i, 'için teklif').trim()); else Volti.open('teklif');
    });
    if (/b2b|banka hesap|online odeme/.test(txt)) return go(() => Volti.ask(el.textContent.trim()));
    const nav = NAV[txt]; if (nav) return go(() => goTo(nav));
    const ctxt = txt.replace(/^\d+\s*/, '');
    const cat = CAT_NAMES.find(([, n]) => ctxt.startsWith(n));
    if (cat) return go(() => Volti.cat(cat[0]));
    if (/^(kacak akim|dis mekan|3[x×]2|pano olcusu)/.test(txt)) return go(() => Volti.ask(el.textContent.trim()));
    if (href === '#top') return go(() => scrollTo({ top: 0, behavior: 'smooth' }));
    if (href === '#' || href === 'index.html') e.preventDefault();
  }, true);

  document.addEventListener('submit', (e) => {
    const f = e.target; if (f.closest('.kv-panel')) return;
    e.preventDefault();
    const inputs = $$('input,textarea,select', f).filter((i) => i.type !== 'hidden');
    const vals = inputs.map((i) => (i.value || '').trim()).filter(Boolean);
    const txt = norm(f.textContent);
    if (/beni arayin/.test(txt)) {
      const tel = vals[0] || '';
      if (tel.replace(/\D/g, '').length < 10) { Volti.say('Seni arayabilmemiz için numaranı 05xx xxx xx xx şeklinde yaz lütfen.'); return; }
      openUrl(waLink(`Merhaba Karaman Enerji, beni arayabilir misiniz? Numaram: ${tel}`)); return;
    }
    if (/teklif talebini gonder|teklif/.test(txt) && inputs.length > 1) {
      const lines = inputs.map((i) => { const l = (i.labels && i.labels[0] ? i.labels[0].textContent : i.placeholder || i.name || '').trim(); return i.value.trim() ? `${l}: ${i.value.trim()}` : ''; }).filter(Boolean);
      openUrl(waLink('Merhaba Karaman Enerji, teklif almak istiyorum.\n\n' + lines.join('\n'))); return;
    }
    Volti.ask(vals[0] || 'Ürün bul');                                  // arama kutuları ve "Volti'ye sor"
  }, true);

  /* ---------- Mobil menü ---------- */
  const drawer = document.createElement('div');
  drawer.className = 'km-drawer'; drawer.hidden = true;
  drawer.innerHTML = `<nav class="km-in" aria-label="Mobil menü"><button class="km-x" type="button" aria-label="Menüyü kapat">×</button>
${[['Kurumsal', 'hakkimizda'], ['Ürün Grupları', 'urunler'], ['Markalar', 'markalar'], ['Bayilikler', 'bayilikler'], ['Hizmetler', 'hizmetler'], ['Haberler', 'haberler'], ['Fiyat Listeleri', 'kataloglar'], ['İletişim', 'iletisim']].map(([t, id]) => `<a href="#${id}" data-id="${id}">${t}<span aria-hidden="true">→</span></a>`).join('')}
<a href="#" class="km-cta" data-volti>Volti ile teklif iste</a><a href="${waLink('Merhaba Karaman Enerji, teklif almak istiyorum.')}" class="km-wa" target="_blank" rel="noopener">WhatsApp’tan yaz</a></nav>`;
  document.body.appendChild(drawer);
  function openDrawer() { drawer.hidden = false; }
  drawer.addEventListener('click', (e) => {
    const a = e.target.closest('a,button');
    if (e.target === drawer || (a && a.classList.contains('km-x'))) { drawer.hidden = true; return; }
    if (a && a.dataset.id) { e.preventDefault(); drawer.hidden = true; goTo(a.dataset.id); }
    if (a && a.hasAttribute('data-volti')) { e.preventDefault(); drawer.hidden = true; Volti.open('teklif'); }
  });

  /* ---------- Volti'nin gözleri imleci izler ---------- */
  let raf = 0;
  addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      $$('.volti-svg, .vt-fab svg').forEach((v) => {
        const eyes = v.querySelector('.v-eyes'); if (!eyes) return;
        const r = v.getBoundingClientRect(); if (!r.width) return;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.36), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300);
        eyes.style.transform = `translate(${(dx / d) * 9 * k}px, ${(dy / d) * 6 * k}px)`;
      });
    });
  }, { passive: true });

  /* ---------- İmleç enerji izi ---------- */
  const fine = matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.className = 'ke-spark'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0; const dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const trail = [], sparks = []; let last = null, running = false;
  const COLORS = ['#FFC93D', '#FF5A5F', '#E5484D'];
  function kick() { if (!running) { running = true; requestAnimationFrame(draw); } }
  function sparkBurst(x, y, n) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4; sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, r: 1.5 + Math.random() * 2, c: COLORS[i % 3] }); }
    kick();
  }
  if (fine) {
    addEventListener('pointermove', (e) => {
      const p = { x: e.clientX, y: e.clientY, t: performance.now() };
      trail.push(p); if (trail.length > 14) trail.shift();
      if (last) { const n = Math.min(4, Math.floor(Math.hypot(p.x - last.x, p.y - last.y) / 9)); for (let i = 0; i < n; i++) sparks.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 3.2, vy: (Math.random() - .5) * 3.2 - .6, life: 1, r: 1 + Math.random() * 2, c: COLORS[Math.floor(Math.random() * 3)] }); }
      last = p; kick();
    }, { passive: true });
    addEventListener('pointerdown', (e) => sparkBurst(e.clientX, e.clientY, 18));
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    while (trail.length && now - trail[0].t > 260) trail.shift();
    if (trail.length > 1) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        trail.forEach((p, i) => { const j = pass ? 0 : (Math.random() - .5) * 6 * (i / trail.length); if (i) ctx.lineTo(p.x + j, p.y + j); else ctx.moveTo(p.x, p.y); });
        ctx.strokeStyle = pass ? 'rgba(255,201,61,.9)' : 'rgba(229,72,77,.55)'; ctx.lineWidth = pass ? 1.4 : 5; ctx.shadowColor = '#E5484D'; ctx.shadowBlur = pass ? 8 : 16; ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += .08; s.vx *= .96; s.life -= .035;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.life; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life + .3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (trail.length > 1 || sparks.length) requestAnimationFrame(draw); else { running = false; ctx.clearRect(0, 0, W, H); }
  }
}

/* Sekme uyarısı: başka sekmeye geçince "elektrik gitti" gibi yanıp sönen başlık + favicon */
(function () {
  const baseTitle = document.title;
  const iconEl = document.querySelector('link[rel="icon"]') || Object.assign(document.createElement('link'), { rel: 'icon' });
  if (!iconEl.parentNode) document.head.appendChild(iconEl);
  const baseIcon = iconEl.href;
  const svgIcon = (on) => 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<rect width="64" height="64" rx="14" fill="' + (on ? '#E5484D' : '#0D0F12') + '"/>' +
    '<path d="M36 6 14 36h14l-4 22 24-32H34z" fill="' + (on ? '#FFE27A' : '#3A3F47') + '"/></svg>');
  const ICON_ON = svgIcon(true), ICON_OFF = svgIcon(false);
  const frames = [
    ['⚡ Elektrik gitti!', ICON_ON],
    ['…', ICON_OFF],
    ['🔌 Karaman Enerji’ye dön', ICON_ON],
    ['…', ICON_OFF]
  ];
  let timer = null, back = null, i = 0;
  function blink() {
    const f = frames[i++ % frames.length];
    document.title = f[0]; iconEl.href = f[1];
    timer = setTimeout(blink, f[0] === '…' ? 350 : 900);
  }
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer); clearTimeout(back);
    if (document.hidden) { i = 0; timer = setTimeout(blink, 400); }
    else {
      document.title = '💡 Elektrik geldi!'; iconEl.href = ICON_ON;
      back = setTimeout(() => { document.title = baseTitle; iconEl.href = baseIcon; }, 1600);
    }
  });
})();
