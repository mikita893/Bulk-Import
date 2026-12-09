'use strict';
class BusLot {
  constructor(host,choose) {
    this.host=host;
    this.choose=choose;
    this.gl=new THREE.WebGLRenderer({alpha:true,antialias:true});
    this.gl.setPixelRatio(Math.min(2,devicePixelRatio));
    this.scene=new THREE.Scene();
    this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,80);
    this.camera.position.set(0,22,10);
    this.camera.lookAt(0,0,0);
    const sun=new THREE.DirectionalLight(0xfff4df,2.1);
    sun.position.set(-5,12,4);
    this.scene.add(sun,new THREE.HemisphereLight(0xffffff,0xacc7ff,1.8));
    this.world=new THREE.Group();
    this.scene.add(this.world);
    this.materials=new Map();
    this.shapes=new Map();
    host.append(this.gl.domElement);
    this.observer=new ResizeObserver(()=>this.draw());
    this.observer.observe(host);
  }
  part(parent,color,x,y,z,w,h,d,r=0) {
    const key=[w,h,d,r].join('/');
    if (!this.shapes.has(key)) {
      let geo;
      if (!r) geo=new THREE.BoxGeometry(w,h,d);
      else {
        const a=w/2,b=d/2,p=new THREE.Shape();
        p.moveTo(-a+r,-b);
        p.lineTo(a-r,-b); p.quadraticCurveTo(a,-b,a,-b+r);
        p.lineTo(a,b-r); p.quadraticCurveTo(a,b,a-r,b);
        p.lineTo(-a+r,b); p.quadraticCurveTo(-a,b,-a,b-r);
        p.lineTo(-a,-b+r); p.quadraticCurveTo(-a,-b,-a+r,-b);
        geo=new THREE.ExtrudeGeometry(p,{depth:h,bevelEnabled:false,curveSegments:4});
        geo.rotateX(-Math.PI/2);
        geo.translate(0,-h/2,0);
      }
      this.shapes.set(key,geo);
    }
    if (!this.materials.has(color)) this.materials.set(color,new THREE.MeshStandardMaterial({color}));
    const m=new THREE.Mesh(this.shapes.get(key),this.materials.get(color));
    m.position.set(x,y,z);
    parent.add(m);
  }
  vehicle(v) {
    const g=new THREE.Group(),c=BulkBus.colors[v.color],l=v.len-.12;
    const box=(...args)=>this.part(g,...args);
    box('#152334',.04,.014,.08,.91,.018,l,.14);
    for (const x of [-.4,.4]) for (const z of [-1,1]) box('#101827',x,.15,z*(l/2-.34),.13,.25,.32,.05);
    box(c,0,.26,0,.83,.3,l,.14);
    box('#163149',0,.47,.02,.8,.21,l-.17,.13);
    box(c,0,.59,.08,.78,.08,l-.54,.12);
    for (const x of [-.27,.27]) {
      box('#fff6b0',x,.39,-l/2+.033,.18,.05,.07);
      box('#ff3649',x,.38,l/2-.02,.17,.06,.05);
    }
    for (let z=-l/2+.54;z<l/2-.25;z+=.53) box(c,0,.48,z,.81,.21,.045);
    g.rotation.y=Math.atan2(-v.dx,-v.dy);
    return g;
  }
  set(s) {
    this.world.clear();
    this.host.querySelectorAll('button').forEach(b=>b.remove());
    this.items=[];
    this.size=s.size;
    const n=s.size;
    this.part(this.world,'#34475c',0,-.12,0,n+.18,.22,n+.18,.16);
    for (let i=0;i<n;i++) for (let j=0;j<n;j++)
      this.part(this.world,'#465b70',i-(n-1)/2,-.01,j-(n-1)/2,.976,.022,.976,.05);
    for (const v of s.lot) {
      const g=this.vehicle(v);
      g.position.set(v.x+Math.abs(v.dx)*(v.len-1)/2-(n-1)/2,0,v.y+Math.abs(v.dy)*(v.len-1)/2-(n-1)/2);
      this.world.add(g);
      const b=document.createElement('button');
      b.type='button';
      b.dataset.bus=v.id;
      const arrow=v.dx===1?'→':v.dx===-1?'←':v.dy===1?'↓':'↑';
      b.innerHTML='<strong>'+arrow+'</strong><span>'+BulkBus.marks[v.color]+' · '+v.cap+'</span>';
      b.setAttribute('aria-label','Linia '+BulkBus.marks[v.color]+', miejsc '+v.cap+', '+arrow);
      b.onclick=()=>this.choose(v.id);
      this.host.append(b);
      this.items.push({v,g,b});
    }
    this.draw();
  }
  draw() {
    const w=this.host.clientWidth,h=this.host.clientHeight;
    if (!w||!h||!this.size) return;
    if (this.w!==w||this.h!==h) {this.gl.setSize(w,h,false);this.w=w;this.h=h;}
    const width=Math.max(this.size+.78,(this.size+.72)*w/h),height=width*h/w;
    Object.assign(this.camera,{left:-width/2,right:width/2,top:height/2+.12,bottom:-height/2+.12});
    this.camera.updateProjectionMatrix();
    this.gl.render(this.scene,this.camera);
    // Project real buttons onto the roofs for touch and keyboard input.
    for (const {v,g,b} of this.items) {
      const p=g.position.clone();
      p.y+=.59;
      p.project(this.camera);
      Object.assign(b.style,{
        left:(p.x+1)*50+'%',top:(1-p.y)*50+'%',
        width:(v.dx?v.len-.1:.93)*w/width+'px',height:(v.dy?v.len-.1:.93)*.91*w/width+'px',
        fontSize:Math.min(23,w/width*.38)+'px',flexDirection:v.dx?'row':'column'
      });
      b.firstChild.style.order=v.dx+v.dy>0?1:0;
    }
  }
  animate(id,vip,blocked,done) {
    const item=this.items.find(t=>t.v.id===id),start=performance.now(),origin=item.g.position.clone();
    const tick=now=>{
      const t=Math.min(1,Math.max(0,(now-start)/(blocked?210:360)));
      const distance=blocked ? .1*Math.sin(t*Math.PI*2) : vip ? 0 : t*t*(this.size+2);
      item.g.position.copy(origin);
      item.g.position.x+=distance*item.v.dx;
      item.g.position.z+=distance*item.v.dy;
      if (vip) {item.g.position.y=t*3;item.g.scale.setScalar(1-t);item.b.style.opacity=1-t;}
      this.draw();
      if (t<1) this.frame=requestAnimationFrame(tick);
      else done();
    };
    this.frame=requestAnimationFrame(tick);
  }
  destroy() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    for (const m of [...this.materials.values(),...this.shapes.values()]) m.dispose();
    this.gl.dispose();
    this.gl.forceContextLoss();
  }
}
