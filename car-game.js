(function(){
  const canvas=document.getElementById('apxCanvas');
  const ctx=canvas.getContext('2d');
  const menu=document.getElementById('apxMenu');
  const startButton=document.getElementById('apxStart');
  const restartButton=document.getElementById('apxRestart');
  const result=document.getElementById('apxResult');
  const countdown=document.getElementById('apxCountdown');
  const pausePanel=document.getElementById('apxPause');
  const speedEl=document.getElementById('apxSpeed');
  const lapEl=document.getElementById('apxLap');
  const positionEl=document.getElementById('apxPosition');
  const progressFill=document.getElementById('apxProgressFill');
  const nitroFill=document.getElementById('apxNitroFill');
  const keys={};
  let w=0,h=0,dpr=1,last=0,mode='menu',countdownTime=0,raceTime=0;
  let speed=0,nitro=100,x=0,distance=0,lap=1,finishDistance=21000;
  let shake=0,flash=0;
  let traffic=[];

  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth;h=window.innerHeight;
    canvas.width=w*dpr;canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize',resize);resize();

  function reset(){
    speed=0;nitro=100;x=0;distance=0;lap=1;raceTime=0;shake=0;flash=0;
    traffic=[];
    for(let i=0;i<18;i++){
      traffic.push({z:(i+1)*1300+Math.random()*800,lane:(Math.random()*2-.99)*.62,color:['#ff3858','#29b7ff','#ffc928','#a978ff','#f7f7f7'][i%5],speed:125+Math.random()*95});
    }
  }

  function start(){
    reset();mode='countdown';countdownTime=3.7;
    menu.classList.add('hidden');result.hidden=true;pausePanel.hidden=true;
  }
  startButton.addEventListener('click',start);restartButton.addEventListener('click',start);

  window.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key))e.preventDefault();
    keys[e.key.toLowerCase()]=true;
    if(e.key==='Enter'&&mode==='menu')start();
    if(e.key==='Escape'&&mode==='race'){mode='paused';pausePanel.hidden=false;}
    else if(e.key==='Escape'&&mode==='paused'){mode='race';pausePanel.hidden=true;last=performance.now();}
  });
  window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});

  function held(name){
    if(name==='left')return keys.arrowleft||keys.a||touch.left;
    if(name==='right')return keys.arrowright||keys.d||touch.right;
    if(name==='nitro')return keys.arrowup||keys.w||keys.shift||touch.nitro;
  }
  const touch={left:false,right:false,nitro:false};
  document.querySelectorAll('[data-control]').forEach(b=>{
    const n=b.dataset.control;
    const on=e=>{e.preventDefault();touch[n]=true;b.setPointerCapture?.(e.pointerId);};
    const off=e=>{e.preventDefault();touch[n]=false;};
    b.addPointerCapture?.(0);
    b.addEventListener('pointerdown',on);
    b.addEventListener('pointerup',off);
    b.addEventListener('pointercancel',off);
  });

  function curveAt(z){
    return Math.sin((z+distance)*0.00024)*.62+Math.sin((z+distance)*0.00007)*.35;
  }

  function roadAt(y){
    const t=(y-h*.38)/(h*.62);
    if(t<0)return {center:w*.5,half:1};
    t=Math.max(0,Math.min(1,t));
    const half=w*(.035+.42*Math.pow(t,1.12));
    return {center:w*.5+curveAt(distance+t*1400)*(w*.055*(1-t*.35)),half};
  }

  function drawSky(){
    const sky=ctx.createLinearGradient(0,0,0,h*.58);
    sky.addColorStop(0,'#080d20');sky.addColorStop(.55,'#18285a');sky.addColorStop(1,'#b74270');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='rgba(255,226,190,.12)';
    ctx.beginPath();ctx.arc(w*.68,h*.22,70,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.8)';
    for(let i=0;i<28;i++){
      const sx=(i*197+distance*.015)%(w+40)-20;
      const sy=(i*67)%Math.max(120,h*.32);
      ctx.fillRect(sx,sy,(i%4===0)?2:1,(i%4===0)?2:1);
    }
    const horizon=h*.38;
    ctx.fillStyle='#080c14';
    for(let i=0;i<18;i++){
      const bw=45+(i%4)*18,bh=35+(i*31)%100;
      const bx=i*w/17;
      ctx.fillRect(bx,horizon-bh,bw,bh);
      ctx.fillStyle='rgba(255,217,91,.55)';
      for(let r=0;r<3;r++)ctx.fillRect(bx+8+r*12,horizon-bh+12,4,4);
      ctx.fillStyle='#080c14';
    }
  }

  function drawRoad(){
    const horizon=h*.38;
    ctx.fillStyle='#111827';ctx.fillRect(0,horizon,w,h-horizon);
    ctx.beginPath();
    ctx.moveTo(w*.5-w*.02,horizon);ctx.lineTo(w*.5+w*.02,horizon);
    ctx.lineTo(w*.5+w*.48,h);ctx.lineTo(w*.5-w*.48,h);ctx.closePath();
    ctx.fillStyle='#252c38';ctx.fill();
    for(let i=0;i<26;i++){
      const p=(i/26+((distance*.0015)%(.038)))%1;
      const y=horizon+(h-horizon)*Math.pow(p,1.7);
      const ra=roadAt(y),lane=roadAt(y+h*.025);
      ctx.fillStyle=(i%2)?'rgba(255,255,255,.035)':'rgba(0,0,0,.025)';
      ctx.fillRect(ra.center-ra.half,y,ra.half*2,Math.max(2,(lane.half-ra.half)*.12+4));
      ctx.fillStyle='#ff315a';
      ctx.fillRect(ra.center-ra.half,y,Math.max(2,ra.half*.025),Math.max(2,h*.012*(p+.1)));
      ctx.fillStyle='#55dcff';
      ctx.fillRect(ra.center+ra.half-ra.half*.025,y,Math.max(2,ra.half*.025),Math.max(2,h*.012*(p+.1)));
    }
    ctx.lineWidth=1;
    ctx.setLineDash([18,20]);
    for(let lane=-1;lane<=1;lane+=2){
      ctx.beginPath();
      for(let i=0;i<=30;i++){
        const p=i/30,y=horizon+(h-horizon)*Math.pow(p,1.7),r=roadAt(y);
        const xx=r.center+r.half*lane*.5;
        if(i===0)ctx.moveTo(xx,y);else ctx.lineTo(xx,y);
      }
      ctx.strokeStyle='rgba(220,230,242,.48)';ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function project(z,lane){
    const rel=z-distance;
    if(rel<70||rel>15000)return null;
    const p=1-rel/15000;
    const y=h*.38+(h*.62)*Math.pow(p,1.8);
    const r=roadAt(y);
    return {x:r.center+r.half*lane*.78,y,size:.08+Math.pow(p,1.55)*1.1,rel};
  }

  function drawTraffic(){
    const items=traffic.map(t=>({t,p:project(t.z,t.lane)})).filter(o=>o.p).sort((a,b)=>b.p.rel-a.p.rel);
    for(const o of items){
      const p=o.p,t=o.t,carW=50*p.size,carH=24*p.size;
      ctx.save();ctx.translate(p.x,p.y);
      ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(0,carH*.42,carW*.58,carH*.18,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=t.color;ctx.beginPath();ctx.roundRect(-carW*.5,-carH*.55,carW,carH*.9,carW*.14);ctx.fill();
      ctx.fillStyle='#101525';ctx.fillRect(-carW*.28,-carH*.48,carW*.56,carH*.32);
      ctx.fillStyle='#ffefaa';ctx.fillRect(-carW*.42,-carH*.05,carW*.18,carH*.1);ctx.fillRect(carW*.24,-carH*.05,carW*.18,carH*.1);
      ctx.restore();
    }
  }

  function drawPlayer(){
    const px=w*.5+x*w*.28,py=h*.82;
    ctx.save();ctx.translate(px+(Math.random()-.5)*shake,py);
    const bank=(held('left')?-1:0)+(held('right')?1:0);
    ctx.rotate(bank*.035);
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.beginPath();ctx.ellipse(0,55,92,18,0,0,Math.PI*2);ctx.fill();
    if(held('nitro')&&nitro>0){
      ctx.fillStyle='#63e6ff';ctx.beginPath();ctx.moveTo(-30,46);ctx.lineTo(-16,78+Math.random()*25);ctx.lineTo(-6,46);ctx.fill();
      ctx.beginPath();ctx.moveTo(30,46);ctx.lineTo(16,78+Math.random()*25);ctx.lineTo(6,46);ctx.fill();
    }
    ctx.fillStyle='#151a25';ctx.fillRect(-58,22,116,26);
    ctx.fillStyle='#ff334d';ctx.beginPath();ctx.moveTo(-66,28);ctx.lineTo(-48,-22);ctx.lineTo(-28,-49);ctx.lineTo(28,-49);ctx.lineTo(48,-22);ctx.lineTo(66,28);ctx.closePath();ctx.fill();
    ctx.fillStyle='#151e31';ctx.beginPath();ctx.moveTo(-30,-42);ctx.lineTo(-20,-74);ctx.lineTo(20,-74);ctx.lineTo(30,-42);ctx.closePath();ctx.fill();
    ctx.fillStyle='#8de6ff';ctx.beginPath();ctx.moveTo(-23,-68);ctx.lineTo(23,-68);ctx.lineTo(17,-49);ctx.lineTo(-17,-49);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff3a8';ctx.fillRect(-52,-4,22,9);ctx.fillRect(30,-4,22,9);
    ctx.fillStyle='#ff9ab1';ctx.fillRect(-58,34,116,8);
    ctx.restore();
  }

  function update(dt){
    if(mode==='countdown'){
      countdownTime-=dt;
      const n=Math.ceil(countdownTime);
      countdown.textContent=n>0?n:(countdownTime>-0.8?'GO!':'');
      if(countdownTime<=-.8){countdown.textContent='';mode='race';}
      return;
    }
    if(mode!=='race')return;
    raceTime+=dt;
    const throttle=keys.arrowup||keys.w||true;
    const boost=held('nitro')&&nitro>2&&speed>70;
    const target=boost?320:240;
    speed+=(target-speed)*(throttle?0.65:1.8)*dt;
    if(boost){nitro-=30*dt;flash=Math.min(1,flash+.12)}else{nitro=Math.min(100,nitro+7*dt);flash*=.9}
    const steer=(held('left')?-1:0)+(held('right')?1:0);
    x+=steer*(.75+speed/280)*dt*(1-Math.abs(curveAt(distance))*.12);
    x-=curveAt(distance)*dt*.12;
    x=Math.max(-1.05,Math.min(1.05,x));
    distance+=speed*dt*.68;
    lap=Math.min(3,Math.floor(distance/7000)+1);
    if(distance>=finishDistance){
      mode='finished';result.hidden=false;document.getElementById('apxResultTitle').textContent='VICTORY';
      document.getElementById('apxResultText').textContent=Math.floor(raceTime/60)+':'+String(Math.floor(raceTime%60)).padStart(2,'0')+' · 3 LAPS · 8TH PLACE START';
      return;
    }
    for(const t of traffic){
      t.z-=t.speed*dt*.55;
      if(t.z<distance-800){t.z=distance+8000+Math.random()*7000;t.lane=(Math.random()*2-.98)*.62;}
      if(project(t.z,t.lane)){
        const p=project(t.z,t.lane);
        if(p.rel<700&&p.rel>80&&Math.abs(t.lane-x*.85)<.14){
          speed=Math.max(55,speed*.62);nitro=Math.max(0,nitro-18);shake=12;flash=.8;
          t.z=distance+1800+Math.random()*3000;
        }
      }
    }
    shake*=.85;
  }

  function render(){
    ctx.save();
    if(shake>.5)ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);
    drawSky();drawRoad();drawTraffic();drawPlayer();
    ctx.restore();
    if(flash>.04){
      ctx.fillStyle=`rgba(99,230,255,${flash*.09})`;ctx.fillRect(0,0,w,h);
    }
  }

  function updateHud(){
    speedEl.textContent=Math.round(speed);
    lapEl.innerHTML=lap+'<small>/3</small>';
    let pos=1;
    if(distance<finishDistance*.35)pos=3;
    if(distance<finishDistance*.15)pos=5;
    positionEl.innerHTML=pos+'<small>/8</small>';
    progressFill.style.width=Math.min(100,distance/finishDistance*100)+'%';
    nitroFill.style.width=Math.max(0,nitro)+'%';
  }

  function loop(now){
    const dt=Math.min(.033,(now-last)/1000||.016);last=now;
    update(dt);render();updateHud();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
