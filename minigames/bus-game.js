'use strict';
class BulkBusGame {
  constructor(host,{storage}) {
    this.storage=storage;
    this.key='bulk-import-bus-v1';
    let save={};
    try {save=JSON.parse(storage.getItem(this.key))||{};} catch {}
    this.unlocked=Number.isInteger(save.unlocked)?Math.max(1,Math.min(BulkBus.levels,save.unlocked)):1;
    host.innerHTML='<div class="bf">'+
      '<div class="bf-row"><label>Poziom <select aria-label="Poziom"></select> / 12</label><b class="bf-count"></b></div>'+
      '<div class="bf-label">KOLEJKA · PIERWSZA OSOBA PO LEWEJ</div><div class="bf-queue"></div>'+
      '<div class="bf-bays"></div><div class="bf-lot"></div><div class="bf-status" role="status"></div>'+
      '<div class="bf-row bf-actions"><button data-act="vip">VIP</button><button data-act="priority">Priorytet</button>'+
      '<button data-act="undo">Cofnij</button><button data-act="reset">Od nowa</button>'+
      '<button class="bf-next" data-act="next">Dalej →</button></div></div>';
    this.q=sel=>host.querySelector(sel);
    this.btn=a=>this.q('[data-act="'+a+'"]');
    this.lot=new BusLot(this.q('.bf-lot'),id=>this.play({id,vip:this.vip}));
    this.q('select').onchange=e=>this.load(Number(e.target.value));
    this.btn('vip').onclick=()=>{this.vip=!this.vip;this.refresh();};
    this.btn('priority').onclick=()=>this.play('priority');
    this.btn('undo').onclick=()=>this.load(this.state.level,this.history.slice(0,-1));
    this.btn('reset').onclick=()=>this.load(this.state.level);
    this.btn('next').onclick=()=>this.load(this.state.level+1);
    this.load(Number.isInteger(save.level)&&save.level>=1&&save.level<=this.unlocked?save.level:this.unlocked,save.moves);
  }
  load(level,moves=[]) {
    this.state=BulkBus.create(level);
    this.history=[];
    if (Array.isArray(moves)) for (const a of moves.slice(0,30)) {
      if (!a||!BulkBus.move(this.state,a)) break;
      this.history.push(a);
    }
    this.vip=false;
    this.busy=false;
    this.lot.set(this.state);
    this.save();
    this.refresh();
  }
  save() {
    const s=this.state;
    if (!s.queue.length) this.unlocked=Math.max(this.unlocked,Math.min(BulkBus.levels,s.level+1));
    try {this.storage.setItem(this.key,JSON.stringify({unlocked:this.unlocked,level:s.level,moves:this.history}));} catch {}
  }
  display(s) {
    const {colors,marks}=BulkBus;
    this.q('.bf-count').textContent='Czeka '+s.queue.length+' osób';
    this.q('.bf-queue').innerHTML=s.queue.slice(0,12).map(c=>
      '<div class="bf-person" style="--line:'+colors[c]+'"><span>'+marks[c]+'</span></div>'
    ).join('')+(s.queue.length>12?' +'+(s.queue.length-12):'');
    this.q('.bf-bays').innerHTML=s.bays.map((v,i)=>v?
      '<div class="full-bay" style="--line:'+colors[v.color]+'">'+(i===3?'★ ':'')+marks[v.color]+' '+v.loaded+'/'+v.cap+'</div>':
      '<div>'+(i<3?'Zatoka '+(i+1):s.level<4?'VIP od 4':s.vip?'★ VIP':'VIP użyty')+'</div>'
    ).join('');
  }
  refresh(message) {
    const s=this.state,won=!s.queue.length,full=s.bays.slice(0,3).every(Boolean);
    this.display(s);
    const select=this.q('select');
    select.innerHTML=Array.from({length:this.unlocked},(_,i)=>'<option>'+(i+1)+'</option>').join('');
    select.value=s.level;
    select.disabled=this.busy;
    this.btn('next').hidden=this.busy||!won||s.level===BulkBus.levels;
    this.btn('vip').disabled=this.busy||!s.vip||!s.lot.length;
    this.btn('vip').setAttribute('aria-pressed',String(this.vip));
    this.btn('vip').textContent=this.vip?'Anuluj VIP':'VIP ×'+Number(s.vip);
    this.btn('priority').disabled=this.busy||!s.priority||!s.bays.some(Boolean);
    this.btn('priority').textContent='Zapełnij pierwszy ×'+Number(s.priority);
    this.btn('undo').disabled=this.busy||!this.history.length;
    this.btn('reset').disabled=this.busy;
    let hint='Wybierz pojazd z wolną drogą w kierunku strzałki. Litera oznacza linię, liczba obok oznacza miejsca. Pełny pojazd odjeżdża.';
    if (full) hint='Wszystkie zwykłe zatoki są zajęte. Użyj dostępnej pomocy lub cofnij ruch.';
    if (this.vip) hint='Wybierz dowolny pojazd. Trafi prosto do zatoki VIP, nawet jeśli jest zablokowany.';
    if (won) hint=s.level===BulkBus.levels?'Brawo! Wszystkie 12 poziomów ukończone.':'Wszyscy odjechali! Odblokowano kolejny poziom.';
    this.q('.bf-status').textContent=message||hint;
  }
  play(action) {
    if (this.busy) return;
    const s=this.state,view=structuredClone(s);
    const events=BulkBus.move(s,action);
    if (!events) {
      const v=s.lot.find(v=>v.id===action.id),hit=v&&BulkBus.blocker(s,v);
      if (hit) {
        const msg='Drogę blokuje linia '+BulkBus.marks[hit.color]+'. Najpierw zwolnij przejazd.';
        this.busy=true;
        this.refresh(msg);
        this.lot.animate(v.id,false,true,()=>{this.busy=false;this.refresh(msg);});
      } else this.refresh('Brak wolnej zatoki. Użyj dostępnej pomocy lub cofnij ruch.');
      return;
    }
    this.history.push(action);
    this.vip=false;
    this.busy=true;
    // Save before animation so leaving during boarding never loses the move.
    this.save();
    const arrival=events[0].arrival;
    const step=()=>{
      const e=events.shift();
      if (!e) {this.busy=false;this.refresh();return;}
      if (e.arrival!==undefined) {
        this.lot.set(s);
        view.bays[e.arrival]=e.vehicle;
      } else {
        view.queue.shift();
        view.bays[e.bay]=e.vehicle.loaded===e.vehicle.cap?null:e.vehicle;
      }
      this.display(view);
      this.timer=setTimeout(step,105);
    };
    this.refresh(arrival===undefined?'Priorytet dla pierwszego pojazdu w zatokach.':'Pojazd jedzie do zatoki.');
    if (arrival===undefined) {
      view.queue=events.map(e=>e.vehicle.color).concat(s.queue);
      step();
    } else {
      this.display(view);
      this.lot.animate(action.id,action.vip,false,step);
    }
  }
  destroy() {clearTimeout(this.timer);this.lot.destroy();}
}
