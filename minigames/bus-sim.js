'use strict';
const BulkBus = (() => {
  const levels = 12;
  const colors = ['#ff6964','#49c7ff','#ffce46','#62e096','#c099ff'];
  const marks = ['A','B','C','D','E'];
  function cells(v) {
    return Array.from({length:v.len}, (_,i) => [v.x+i*Math.abs(v.dx),v.y+i*Math.abs(v.dy)]);
  }
  function blocker(s,v) {
    const occupied = new Map();
    for (const other of s.lot) if (other !== v)
      for (const p of cells(other)) occupied.set(String(p),other);
    let [x,y] = cells(v)[v.dx+v.dy>0 ? v.len-1 : 0];
    for (;;) {
      x+=v.dx; y+=v.dy;
      if (x<0 || y<0 || x>=s.size || y>=s.size) return null;
      const hit = occupied.get(x+','+y);
      if (hit) return hit;
    }
  }
  // Insert in reverse departure order. Each new vehicle can exit past the
  // existing ones, so reversing the insertions gives a legal solution.
  function create(level) {
    if (!Number.isInteger(level) || level<1 || level>levels) throw Error('Invalid level');
    let seed=level*919;
    const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
    const size=5+Math.floor((level-1)/4);
    const s={level,size,lot:[],queue:[],bays:[null,null,null,null],vip:level>=4,priority:true};
    const taken=new Set();
    for (let id=0;id<5+level;id++) {
      const choices=[];
      for (const len of [2,3]) for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])
        for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
          const v={id,x,y,dx,dy,len,cap:len===2?3:5,color:0,loaded:0};
          if (cells(v).some(([a,b])=>a>=size||b>=size||taken.has(a+','+b)) || blocker(s,v)) continue;
          choices.push(v);
        }
      if (!choices.length) break;
      const v=choices[pick(choices.length)];
      v.color=pick(Math.min(5,3+Math.floor(level/4)));
      s.lot.push(v);
      for (const p of cells(v)) taken.add(String(p));
    }
    // Interleaving at most three lines keeps each group within the regular bays.
    const order=s.lot.slice().reverse();
    while (order.length) {
      const group=order.splice(0,level===1?1:level<6?2:3).map(v=>Array(v.cap).fill(v.color));
      while (group.length) {
        const i=level<3?0:pick(group.length);
        s.queue.push(group[i].pop());
        if (!group[i].length) group.splice(i,1);
      }
    }
    return s;
  }
  function move(s,action) {
    const events=[];
    if (action==='priority') {
      const first=s.bays.find(Boolean);
      if (!s.priority || !first) return null;
      s.priority=false;
      let seats=first.cap-first.loaded;
      const front=[],rest=[];
      for (const c of s.queue) {
        if (c===first.color && seats>0) {front.push(c); seats--;}
        else rest.push(c);
      }
      s.queue=front.concat(rest);
    } else {
      const v=s.lot.find(v=>v.id===action.id);
      const i=action.vip?3:s.bays.slice(0,3).indexOf(null);
      if (!v || i<0 || s.bays[i] || (action.vip?!s.vip:blocker(s,v))) return null;
      if (action.vip) s.vip=false;
      s.lot.splice(s.lot.indexOf(v),1);
      s.bays[i]=v;
      events.push({arrival:i,vehicle:{...v}});
    }
    while (s.queue.length) {
      const i=s.bays.findIndex(v=>v?.color===s.queue[0]);
      if (i<0) break;
      const v=s.bays[i];
      s.queue.shift();
      if (++v.loaded===v.cap) s.bays[i]=null;
      events.push({bay:i,vehicle:{...v}});
    }
    return events;
  }
  return {levels,colors,marks,create,cells,blocker,move};
})();
if (typeof module!=='undefined' && module.exports) module.exports=BulkBus;
