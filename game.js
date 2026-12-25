const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const mini=document.getElementById('mini'),mctx=mini.getContext('2d');
let W,H,DPR=1,keys={},started=false,paused=false,cash=2450;
const world=1800,roadW=110,block=300,marker={x:520,y:-480};
const car={x:0,y:350,a:Math.PI/2,vx:0,vy:0,angle:Math.PI/2,speed:0,health:100};
const cars=[];for(let i=0;i<18;i++)cars.push({x:(Math.floor(Math.random()*10)-5)*300+(i%2?55:-55),y:(Math.floor(Math.random()*12)-6)*300+(i%2?55:-55),a:i%2?0:Math.PI,v:i%2?1.7:-1.7,color:['#d83b32','#347dc1','#f2b63d','#e8e8e8','#2b2b2b'][i%5],cop:i===0});
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);mini.width=210*DPR;mini.height=210*DPR;mctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
function roadAt(x,y){let gx=Math.abs(((x%block)+block)%block),gy=Math.abs(((y%block)+block)%block);return gx<roadW/2||gy<roadW/2}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function project(x,y,cam){let dx=x-cam.x,dy=y-cam.y,s=Math.cos(-cam.a),q=Math.sin(-cam.a);return{x:W/2+(dx*s-dy*q)*1.08,y:H*.58+(dx*q+dy*s)*1.08}}
function draw(){ctx.clearRect(0,0,W,H);let horizon=H*.58;let sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#49a5d8');sky.addColorStop(.7,'#9dd8ed');sky.addColorStop(1,'#e8c29a');ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon);ctx.fillStyle='#f8c66d';ctx.beginPath();ctx.arc(W*.78,105,38,0,7);ctx.fill();
ctx.fillStyle='#8fc34a';ctx.fillRect(0,horizon,W,H-horizon);
let cam={x:car.x,y:car.y,a:car.angle};
// grid city ground
ctx.save();ctx.translate(W/2,H*.58);ctx.rotate(-car.angle);ctx.scale(1.08,1.08);ctx.translate(-car.x,-car.y);
ctx.fillStyle='#84aa54';ctx.fillRect(-world,-world,world*2,world*2);
for(let i=-world;i<=world;i+=block){ctx.fillStyle='#3a3a3a';ctx.fillRect(i-roadW/2,-world,roadW,world*2);ctx.fillRect(-world,i-roadW/2,world*2,roadW)}
ctx.strokeStyle='#f4cf66';ctx.lineWidth=3;ctx.setLineDash([20,18]);for(let i=-world;i<=world;i+=block){ctx.beginPath();ctx.moveTo(i,-world);ctx.lineTo(i,world);ctx.stroke();ctx.beginPath();ctx.moveTo(-world,i);ctx.lineTo(world,i);ctx.stroke()}ctx.setLineDash([]);
// buildings
for(let bx=-1500;bx<1500;bx+=300)for(let by=-1500;by<1500;by+=300){if(Math.abs(bx%600)<1&&Math.abs(by%600)<1)continue;let h=55+((bx*7+by*11)%130+130)%130,cx=bx+95,cy=by+95,w=130,d=130;ctx.fillStyle='#2f3032';ctx.fillRect(cx,cy,w,d);ctx.fillStyle='#6f7776';ctx.fillRect(cx+5,cy+5,w-10,d-10);ctx.fillStyle='#b9c6c2';for(let wx=cx+18;wx<cx+w-12;wx+=25)for(let wy=cy+18;wy<cy+d-12;wy+=30)ctx.fillRect(wx,wy,10,13)}
// palm trees
for(let i=-1500;i<1500;i+=300){for(let j=0;j<2;j++){let tx=i+j*70-30,ty=120+j*180%300-450;ctx.fillStyle='#6e4b31';ctx.fillRect(tx-4,ty-30,8,30);ctx.fillStyle='#3d963f';ctx.beginPath();ctx.arc(tx,ty-32,18,0,7);ctx.fill()}}
// marker
let pulse=8+Math.sin(performance.now()/180)*5;ctx.fillStyle='#f5d21d';ctx.beginPath();ctx.arc(marker.x,marker.y,18+pulse,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(marker.x,marker.y,34+pulse,0,7);ctx.stroke();
// traffic
for(const c of cars)drawCar(c.x,c.y,c.a,c.color,c.cop);
// player
ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(car.x+8,car.y+10,32,18,car.angle,0,7);ctx.fill();drawCar(car.x,car.y,car.angle,'#e7a51a',false);ctx.restore();drawMinimap(cam)}
function drawCar(x,y,a,color,cop){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-26,-16,52,34);ctx.fillStyle=color;ctx.fillRect(-28,-17,56,34);ctx.fillStyle='#20292d';ctx.fillRect(-8,-15,27,30);ctx.fillStyle='#86aabd';ctx.fillRect(-4,-12,14,24);ctx.fillStyle='#111';ctx.fillRect(-20,-22,12,5);ctx.fillRect(10,-22,12,5);ctx.fillRect(-20,17,12,5);ctx.fillRect(10,17,12,5);ctx.fillStyle='#fff06b';ctx.fillRect(25,-12,4,7);ctx.fillRect(25,5,4,7);if(cop){ctx.fillStyle='#2265cc';ctx.fillRect(-4,-20,7,40);ctx.fillStyle='#e33';ctx.fillRect(-4,-20,7,20)}ctx.restore()}
function drawMinimap(cam){mctx.clearRect(0,0,210,210);mctx.fillStyle='#1d3b43';mctx.fillRect(0,0,210,210);mctx.save();mctx.translate(105,105);mctx.rotate(-cam.a);mctx.scale(.11,.11);mctx.translate(-cam.x,-cam.y);for(let i=-world;i<=world;i+=block){mctx.fillStyle='#4a5556';mctx.fillRect(i-roadW/2,-world,roadW,world*2);mctx.fillRect(-world,i-roadW/2,world*2,roadW)}mctx.fillStyle='#ffd800';mctx.beginPath();mctx.arc(marker.x,marker.y,55,0,7);mctx.fill();mctx.restore();mctx.fillStyle='#fff';mctx.beginPath();mctx.moveTo(105,92);mctx.lineTo(96,112);mctx.lineTo(114,112);mctx.closePath();mctx.fill();mctx.fillStyle='#77cfff';mctx.beginPath();mctx.arc(105,105,3,0,7);mctx.fill();mctx.restore?.()}
function update(){if(!started||paused)return;let throttle=(keys.ArrowUp||keys.w||keys.gas)?1:0,brake=(keys.ArrowDown||keys.s||keys.brake)?1:0,left=(keys.ArrowLeft||keys.a||keys.left)?1:0,right=(keys.ArrowRight||keys.d||keys.right)?1:0;
throttle?car.vx+=Math.cos(car.angle)*.16:car.vx*=.985;brake?car.vx-=Math.cos(car.angle)*.12:0;if(brake&&Math.abs(car.speed)<.4)car.vx*=.94;let hand=(keys.Shift||keys.shift)?1:0;let speed=Math.hypot(car.vx,car.vy);if(speed>.05&&speed<12){let steer=(left?-1:0)+(right?1:0);car.angle+=steer*.025*(hand?1.8:1)*Math.sign(speed)}
car.x+=car.vx;car.y+=car.vy;car.vx*=roadAt(car.x,car.y)?0.992:0.965;car.vy*=roadAt(car.x,car.y)?0.992:0.965;let localx=Math.cos(car.angle)*0.99,localy=Math.sin(car.angle)*0.99; // damp lateral approximate
let sp=Math.hypot(car.vx,car.vy);if(sp>9)sp=9;if(keys.ArrowUp||keys.w||keys.gas){} car.x=clamp(car.x,-1650,1650);car.y=clamp(car.y,-1650,1650);
for(const c of cars){c.x+=Math.cos(c.a)*c.v;c.y+=Math.sin(c.a)*c.v;if(c.x<-1700||c.x>1700)c.x=-c.x;if(c.y<-1700||c.y>1700)c.y=-c.y;if(Math.hypot(car.x-c.x,car.y-c.y)<38){car.vx*=-.45;car.vy*=-.45;car.health=clamp(car.health-.15,0,100)}}
let dist=Math.hypot(car.x-marker.x,car.y-marker.y);if(dist<55){marker.x=(Math.floor(Math.random()*10)-5)*300+55;marker.y=(Math.floor(Math.random()*10)-5)*300-55;cash+=500;document.getElementById('cash').textContent=cash.toLocaleString();document.getElementById('missionText').textContent='Checkpoint reached! Find the next marker'}
let kmh=Math.round(sp*28);document.getElementById('speed').textContent=String(kmh).padStart(3,'0');document.getElementById('gear').textContent=kmh?'D'+clamp(Math.ceil(kmh/35),1,5):'N';document.getElementById('healthValue').textContent=Math.round(car.health);document.querySelector('.health i').style.width=car.health+'%';let wanted=Math.min(5,Math.floor(dist<120?1:0));document.querySelectorAll('.wanted span').forEach((e,i)=>e.classList.toggle('active',i<wanted));}
function loop(){update();draw();requestAnimationFrame(loop)}loop();
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key==='Escape'){paused=!paused;document.getElementById('pause').style.display=paused?'flex':'none'}if(e.key.toLower==='m')document.getElementById('map').classList.toggle('hidden')});addEventListener('keyup',e=>keys[e.key]=false);
document.getElementById('play').onclick=()=>{started=true;document.getElementById('start').style.display='none'};document.getElementById('resume').onclick=()=>{paused=false;document.getElementById('pause').style.display='none'};
function bind(id,key){let el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true});for(let ev of ['pointerup','pointercancel','pointerleave'])el.addEventListener(ev,e=>{keys[key]=false})}bind('left','left');bind('right','right');bind('gas','gas');bind('brake','brake');
