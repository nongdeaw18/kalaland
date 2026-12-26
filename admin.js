const STORAGE_KEY = 'dmCfg';
const MEDIA_KEY = 'kalaland_admin_media_v8';
let state = {
  events: {},
  eventCategory: {},
  eventMedia: {},
  trackCounters: {},
  loginTheme: { title2: 'กะลาแลนด์', bg: 'assets/kalaland-cover.png', logoImg: '' },
  uiCustom: { sceneBg: '', statIcons: ['❤️','🧠','🎲','✨'], dockIcons: ['💼','🤝','👗','🌙','✦'], dockImgs: ['','','','',''] },
  places: ['ชายหาด','ร้านคาราโอเกะ','ร้านเหล้าต่างจังหวัด','ร้านกินดื่มในเมือง','สปา','เลานจ์ไฮโซ','โรงแรม VVIP'],
  venueMedia: {}
};
let currentTab = 'events';
let evFilter = 'all';

async function loadInitial(){
  try {
    const res = await fetch('data/seed-data.json?v=' + Date.now());
    if (res.ok) {
      const seed = await res.json();
      state.events = seed.events || {};
    }
  } catch {}
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.events) state = Object.assign(state, saved);
  } catch {}
  try {
    const media = JSON.parse(localStorage.getItem(MEDIA_KEY) || 'null');
    if (media) state.eventMedia = Object.assign(state.eventMedia || {}, media);
  } catch {}
  if (location.hash === '#demo') currentTab = 'demo';
  renderView();
}

function tab(name, btn){
  currentTab = name;
  document.querySelectorAll('aside button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('filterRow').style.display = name === 'events' ? 'flex' : 'none';
  renderView();
}

function setFilter(f, btn){
  evFilter = f;
  document.querySelectorAll('#filterRow button').forEach(b => b.classList.remove('gold'));
  if (btn) btn.classList.add('gold');
  renderView();
}

function attachFile(input, cb){
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 350 * 1024) alert('แนะนำรูปไม่เกิน 350 KB เพื่อไม่ให้ localStorage เต็ม');
  const reader = new FileReader();
  reader.onload = () => cb(reader.result);
  reader.readAsDataURL(file);
}

function addEvent(){
  const key = 'kalaland_ev_' + Date.now();
  state.events = Object.assign({ [key]: [true, 'เหตุการณ์ใหม่', 'ข้อความบับเบิ้ล', 'เนื้อเรื่อง', false, 0, [['🤝','รับข้อเสนอ',1500,-5,5,2,0,3],['💬','ปฏิเสธ',0,0,0,0,0,0],['⚡','ลุยต่อ',4000,12,-8,0,3,5]]] }, state.events);
  state.eventCategory[key] = evFilter === 'bubble' ? 'bubble' : 'special';
  renderView();
}

function randomizeChoice(c){
  const r = (a,b)=>Math.floor(Math.random()*(b-a+1))+a;
  const cashPool = [-5000,-2500,-1000,0,1500,3500,6500,10000];
  c[2] = cashPool[r(0,cashPool.length-1)];
  c[3] = r(-15,18);
  c[4] = r(-10,15);
  c[5] = r(-6,12);
  c[6] = r(-5,10);
  c[7] = r(-6,12);
  return c;
}

function randomizeEvent(k){
  const ev = state.events[k];
  if (!ev || !Array.isArray(ev[6])) return;
  ev[6] = ev[6].map(c => randomizeChoice([...c]));
  renderView();
}

function randomizeAll(){
  Object.keys(state.events || {}).forEach(randomizeEvent);
  document.getElementById('statusMsg').textContent = 'สุ่มค่าสถานะทุกอีเวนต์แล้ว (อย่าลืมกดบันทึก)';
}

function saveCfg(){
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(MEDIA_KEY, JSON.stringify(state.eventMedia || {}));
    document.getElementById('statusMsg').textContent = 'บันทึกเรียบร้อย ' + new Date().toLocaleTimeString('th-TH');
  } catch {
    alert('บันทึกไม่สำเร็จ: รูปที่แนบอาจใหญ่เกินโควตา localStorage');
  }
}

function exportJson(){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  a.download = 'kalaland-config.json';
  a.click();
}

function clearCacheAndReset(){
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(MEDIA_KEY);
  document.getElementById('statusMsg').textContent = 'ล้างแคช config ในเครื่องแล้ว';
  loadInitial();
}

function toggleCounter(a, b, on){
  state.trackCounters[a] = (state.trackCounters[a] || []).filter(x => x !== b);
  if (on) state.trackCounters[a].push(b);
}

function renderView(){
  const view = document.getElementById('view');
  if (currentTab === 'events') {
    const entries = Object.entries(state.events || {}).filter(([k]) => {
      const cat = state.eventCategory?.[k] || (k === 'dm' ? 'bubble' : 'special');
      return evFilter === 'all' || cat === evFilter;
    });
    view.innerHTML = entries.map(([k, v]) => {
      const cat = state.eventCategory?.[k] || (k === 'dm' ? 'bubble' : 'special');
      const m = state.eventMedia?.[k] || {};
      return `<div class="card">
        <h3>${k} · ${v[1] || ''}</h3>
        <label>ประเภท<select onchange="state.eventCategory['${k}']=this.value">
          <option value="bubble" ${cat==='bubble'?'selected':''}>💬 Bubble ลอย</option>
          <option value="special" ${cat==='special'?'selected':''}>⚡ อีเวนต์พิเศษ</option>
        </select></label>
        <label>ชื่ออีเวนต์<input type="text" value="${(v[1]||'').replace(/"/g,'&quot;')}" onchange="state.events['${k}'][1]=this.value"></label>
        <label>ข้อความ Bubble<input type="text" value="${(v[2]||'').replace(/"/g,'&quot;')}" onchange="state.events['${k}'][2]=this.value"></label>
        <label>รูปคนแนะนำ / ใน Bubble (URL)<input type="text" value="${(m.img||'').replace(/"/g,'&quot;')}" onchange="(state.eventMedia['${k}']??={}).img=this.value"></label>
        <input type="file" accept="image/*" onchange="attachFile(this, src => { state.eventMedia['${k}']={...(state.eventMedia['${k}']||{}), img:src}; renderView(); })">
        ${m.img ? `<img class="preview-img" src="${m.img}">` : ''}
        <label>รูปพื้นหลังอีเวนต์ (URL)<input type="text" value="${(m.bg||'').replace(/"/g,'&quot;')}" onchange="(state.eventMedia['${k}']??={}).bg=this.value"></label>
        <input type="file" accept="image/*" onchange="attachFile(this, src => { state.eventMedia['${k}']={...(state.eventMedia['${k}']||{}), bg:src}; renderView(); })">
        ${m.bg ? `<img class="preview-img" src="${m.bg}">` : ''}
        <button onclick="randomizeEvent('${k}')">🎲 สุ่มค่าสถานะอีเวนต์นี้</button>
      </div>`;
    }).join('');
  } else if (currentTab === 'counters') {
    const tracks = ['สายธุรกิจ', 'สายคอนเนคชั่น', 'สายสตรีท', 'สายภาพลักษณ์', 'สายเสี่ยงโชค'];
    state.trackCounters ??= {};
    view.innerHTML = tracks.map(t => {
      const list = state.trackCounters[t] || [];
      return `<div class="card">
        <h3>${t}</h3>
        <div class="note">แพ้ทาง / เกื้อหนุน (ติ๊กเพื่อตั้งคู่)</div>
        ${tracks.filter(o => o !== t).map(o => {
          const checked = list.includes(o) ? 'checked' : '';
          return `<label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" ${checked} onchange="toggleCounter('${t}','${o}',this.checked)"> ${o}</label>`;
        }).join('')}
      </div>`;
    }).join('');
  } else if (currentTab === 'theme') {
    const lt = state.loginTheme || {};
    const ui = state.uiCustom || {};
    view.innerHTML = `
      <div class="card">
        <h3>โลโก้ & พื้นหลังหน้าแรก</h3>
        <label>ชื่อเกม<input type="text" value="${(lt.title2||'กะลาแลนด์').replace(/"/g,'&quot;')}" onchange="state.loginTheme.title2=this.value"></label>
        <label>รูปโลโก้ (อัปโหลด)<input type="file" accept="image/*" onchange="attachFile(this, src => { state.loginTheme.logoImg=src; renderView(); })"></label>
        ${lt.logoImg ? `<img class="preview-img" src="${lt.logoImg}">` : ''}
        <label>พื้นหลังหน้าแรก (อัปโหลด)<input type="file" accept="image/*" onchange="attachFile(this, src => { state.loginTheme.bg=src; renderView(); })"></label>
        <img class="preview-img" src="${lt.bg || 'assets/kalaland-cover.png'}">
      </div>
      <div class="card">
        <h3>อีโมจิ 4 สเตตัส & รูปปุ่มเมนูล่าง</h3>
        ${['ความอดทน','ความฉลาด','ดวง','เสน่ห์'].map((lbl,i)=>`<label>อีโมจิ ${lbl}<input type="text" value="${(ui.statIcons?.[i]||'')}" onchange="state.uiCustom.statIcons[${i}]=this.value"></label>`).join('')}
        ${['รับงาน','Connection','ร้านค้า','พักผ่อน','เลือกธุรกิจ'].map((lbl,i)=>`<label>รูปปุ่ม ${lbl} (อัปโหลด)<input type="file" accept="image/*" onchange="attachFile(this, src => { state.uiCustom.dockImgs[${i}]=src; renderView(); })"></label>`).join('')}
      </div>`;
  } else if (currentTab === 'venues') {
    view.innerHTML = (state.places || []).map((name, i) => {
      const m = state.venueMedia?.[i] || {};
      return `<div class="card">
        <h3>${i+1}. ${name}</h3>
        <label>รูปพื้นหลังสถานที่ (อัปโหลด)<input type="file" accept="image/*" onchange="attachFile(this, src => { state.venueMedia[${i}]=Object.assign({},state.venueMedia[${i}],{bg:src}); renderView(); })"></label>
        ${m.bg ? `<img class="preview-img" src="${m.bg}">` : ''}
      </div>`;
    }).join('');
  } else {
    view.innerHTML = `
      <div class="card">
        <h3>โหมดทดลอง & ล้างแคช</h3>
        <div class="row">
          <a class="btn gold" href="index.html?preview=1&v=${Date.now()}" target="_blank">เปิดเกมโหมดทดลอง</a>
          <button onclick="clearCacheAndReset()">🧹 ล้างแคช config ในเครื่อง</button>
        </div>
        <div class="note">กด <code>start-local.cmd</code> จะเปิดพอร์ต <code>127.0.0.1:5555</code> พร้อมพารามิเตอร์กันแคชให้อัตโนมัติ</div>
      </div>`;
  }
}

loadInitial();