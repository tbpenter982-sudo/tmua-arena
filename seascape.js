// Original low-resolution scenery. All dimensions below are in world pixels.
(() => {
const canvas=document.querySelector('#sea'), c=canvas.getContext('2d',{alpha:false});
let w,h,scale,water,depth=0,goal=0,under=0,active=false,t=0,last=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const rect=(x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))};
const rand=i=>{const r=Math.sin(i*37.125+42)*43512;return r-Math.floor(r)};
function disk(x,y,r,f,s=1){
 for(let j=-r;j<=r;j++){const k=Math.round(Math.sqrt(r*r-j*j)*s);rect(x-k,y+j,2*k+1,1,f)}
}
function grad(y,a,stops){
 const g=c.createLinearGradient(0,y,0,y+a);
 stops.forEach(([p,f])=>g.addColorStop(p,f));rect(0,y,w,a,g)
}
function sprite(rows,x,y,pal,z=1){
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(pal[v])rect(x+i*z,y+j*z,z,z,pal[v])}))
}
function cloud(x,y,s){
 const clusters=[[0,0,3],[6,-2,5],[13,-4,7],[20,-3,6],[27,0,4],[32,0,2]];
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
 for(const [a,b,r] of clusters)disk(a,b,r,'#fff6de',1.45);
 rect(-6,1,44,3,'#ffd9b1');rect(-3,4,36,1,'#ffb294');
 for(let i=0;i<7;i++)rect(rand(x+i)*43-7,1+rand(i+9)*3,1+rand(i)*9,1,'#ffe9c2');
 rect(40,2,6,1,'#fff1c4');rect(-11,1,3,1,'#ffeacc');c.restore()
}
function rocks(x,sign,len,high,seed){
 for(let i=0;i<len;i++){
 const a=i/len,v=(1-a)*high*(.82+.13*Math.cos(i/6)+.06*Math.sin(i/2))+rand(i+seed)*2;
 const y=water-Math.round(v);
 const f=rand(Math.floor(i/4)+seed);
 rect(x+i*sign,y,1,water-y+1,f<.4?'#244365':'#21365a');
 rect(x+i*sign,y,1,v*(.14+.48*rand(Math.floor(i/3)+seed)),f<.5?'#3d5473':'#32486a');
 if(v>4)rect(x+i*sign,y,1,1+rand(i)*2,'#49647b')
 }
}
function lighthouse(x,y){
 rect(x-5,y-21,11,22,'#1c3552');
 for(let i=0;i<23;i++){
 const m=Math.floor(i/8),yy=y-22+i;
 rect(x-3-m,yy,7+m*2,1,i%12<6?'#fff5ce':'#f55a50');rect(x-3-m,yy,2+m,1,i%12<6?'#b8b0ad':'#aa4054')
 }
 rect(x-6,y-23,13,2,'#1c3552');rect(x-4,y-30,9,7,'#1c3552');rect(x-3,y-29,7,5,'#ffac49');
 rect(x-1,y-29,4,4,'#ffffb9');rect(x-5,y-31,11,1,'#1c3552');rect(x-3,y-33,7,2,'#e24844');rect(x-1,y-34,3,1,'#a03449');rect(x,y-38,1,4,'#182c50');
 rect(x,y-17,2,3,'#1c3552');rect(x,y-6,3,6,'#1c3552');
 rect(x-17,y-5,12,6,'#e8c99e');rect(x-18,y-7,13,2,'#992947');rect(x-16,y-9,9,2,'#d94c43');rect(x-15,y-4,2,2,'#fff898');
 c.save();c.globalAlpha=.25+.1*Math.cos(t*2);disk(x,y-27,7,'#ffff95');c.restore()
}
function sky(){
 grad(0,water+2,[[0,'#3986c9'],[.36,'#76c9ee'],[.65,'#ffe6b9'],[.85,'#ffac82'],[1,'#ff797b']]);
 const sun=Math.floor(w*.765),radius=Math.round(Math.min(w*.081,water*.196));
 disk(sun,water-radius-4,radius+4,'#ffdc9580');disk(sun,water-radius-4,radius,'#fff6b8');
 for(let i=0;i<7;i++)rect(sun-radius-5+rand(i)*radius,water-5-i*3,radius*(.5+rand(i+10)),1,'#ffb481');
 for(const [x,y,z] of [[.035,.34,1.35],[.13,.53,.75],[.69,.2,.77],[.86,.34,1.5],[.57,.84,.64],[-.04,.74,1],[.85,.68,.62]]){
 cloud(((x*w+Math.floor(t*1.2)+80)%(w+160))-80,water*y,z*Math.min(1.4,w/355))}
 for(let i=0;i<w;i++){
 const v=Math.floor(3+2*Math.cos(i/11)+2*Math.sin(i/6)+Math.abs(i-w*.5)/w*19*(.6+.5*Math.cos(i/20))+rand(i)*2);
 rect(i,water-v,1,v,'#9b7890');rect(i,water-v*.55,1,v*.55+1,'#64688b')
 }
 for(let i=0;i<8;i++){
 const x=(w*(.19+rand(i+3)*.65)+t*3) % w,y=water*(.86+.075*rand(i+20))+Math.sin(t*1.5+i)*2;
 rect(x,y,1,1,'#35375b');for(const s of [-1,1]){rect(x+s,y-1,1,1,'#35375b');rect(x+s*2,y-1-(Math.sin(t*4+i)>0?1:0),1,1,'#35375b')}
 }
 const left=Math.round(w*.126);
 rocks(0,1,w*.26,water*.14,11);rocks(w-1,-1,w*.16,water*.19,2);
 lighthouse(left,water-10); rocks(left-19,1,48,13,51);rocks(left-20,-1,22,12,7);
 for(let i=0;i<18;i++){
 const x=w-1-rand(i)*w*.12,y=water-6,sz=7+rand(77+i)*15;
 rect(x,y-sz,1,sz,'#1d3255');for(let j=0;j<sz*.8;j++){const k=Math.floor(j*.26);rect(x-k,y-sz+j,2*k+1,1,'#233753')}
 }
 for(let x=0;x<w;x++){
 const y=water+Math.round(.8*Math.sin(x*.075+t*1.5)+.6*Math.cos(x*.17-t));
 rect(x,y,1,4,'#177ea5');rect(x,y,1,1,x>sun-radius&&x<sun+radius?'#fffab7':'#9af0ee')
 }
 for(let i=0;i<w*.53;i++){
 const y=rand(i)*17,x=(w*rand(i+952)+Math.sin(i+t)*3);
 rect(x,water+2+y,rand(i+4)*8+1,1,Math.abs(sun-x)<radius*(.75+rand(i)*.45)?'#ffcd8b':'#7fe4f271')
 }
}
function sub(x,y){
 const rows=[
 '...........nnnnn.............',
 '...........nwwnn.............',
 '...........nnn...............',
 '............nn...............',
 '.........nnnnnnnnn...........',
 '........nyyyyyyyyyn..........',
 '......nnnnnnnnnnnnnnnn.......',
 '.....nywwwwwwwwyyynnnnn......',
 'nn..nyyyyyyyyyyynnccccc nn....'.replace(' ',''),
 'nsnnyyyyyyyyyyynccwwcccbn....',
 'nsnnyyynnnnyyyncwcccccccbn...',
 'nnnnoyncwcnoyyncwcccccbbbnny.',
 'nrnnooncb bnooonccccbbbbbdnny.'.replace(' ',''),
 'nrnnooonnnoooonbbbbbbbbddn...',
 'nn..noooooooooonbdddddddn....',
 '.....nrrrrrrrrrrnnndddnn.....',
 '......nnnnnnnnnnnnnnnn.......',
 '........nn.......nn..........',
 '.......nnnnnnnnnnnnnn........'];
 const z=w>420&&innerHeight>650&&innerWidth>960?2:1;
 sprite(rows,x-14*z,y-9*z,{n:'#081b39',w:'#fffee5',y:'#ffdb44',o:'#ff9d1c',r:'#bd4636',c:'#6af2fc',b:'#1793ba',d:'#15517b',s:'#a0c9d7'},z);
 for(let i=0;i<7;i++){
 const k=(i*.27+t*.4)%1;
 disk(x-15*z-k*22,y-k*k*16+3*Math.sin(i),i%3===0?1:0,'#c7ffffaf')
 }
}
function ocean(){
 const bottom=depth/7000;
 grad(Math.max(0,water-2),h,[[0,active?('#0a4b70'):'#1688b7'],[.14,'#07507c'],[.37,'#082b53'],[.62,'#061a37'],[1,'#02091b']]);
 if(bottom>0)rect(0,0,w,h,'rgba(11,1,45,'+bottom*.65+')');
 for(let i=0;i<9;i++){
 const x=w*rand(i),len=h*.44;
 for(let j=0;j<len;j++){
 rect(x-j*.34,water+j,4+(len-j)*rand(i+14)*.23,1,'rgba(133,247,255,'+.063*(1-j/len)+')')
 }}
 for(let i=0;i<w*.26;i++){
 const y=water+((rand(i+27)*h-t*(1+i%3)-depth*.04)%h+h)%h;
 rect(rand(i)*w,y,1,1,i%3?'#8ce9ff65':'#91ecffab')
 }
 for(let i=0;i<24;i++){
 const x=((rand(i+87)*w+t*(1+i%4))%(w+18))-9, y=water+(h-water)*(.22+.68*rand(i+67))+Math.sin(t+i)*2;
 const f=i%5===0?'#64ddd89e':'#041e40a3';disk(x,y,1,f,2.4);rect(x-4,y-1,1,3,f);rect(x-3,y,1,1,f)
 }
 for(let j=0;j<2;j++)for(let i=0;i<w;i++){
 const edge=Math.pow(Math.abs(i/w-.5)*2,4);
 const size=(j?2:4)+edge*(j?.20:.32)*h*(.8+.15*Math.sin(i/8)+.06*Math.cos(i/2))+rand(i)*2;
 const f=j?'#020e23':'#082444';
 rect(i,h-size,1,size,f);
 if(rand(i+38*j)<.08&&edge>.13)for(let k=0;k<edge*rand(i+8)*h*.19;k++){
 const x=i+2*Math.sin(k*.23+t*.7);rect(x,h-size-k,2,2,f);if(k%5===0)rect(x+(k%2?2:-2),h-size-k-1,2,2,f)
 }
 }
}
function creatures(){
 const deep=depth/7000;
 for(let a=0;a<5;a++){
 const x=(a%2 ? .065 : .945)*w+Math.cos(a+t*.38)*7;
 const y=h*(.34+a*.16)-depth*.009+Math.sin(a+t)*3;
 const f=a%2?'#82fff1':'#ffb3ea';
 c.save();c.globalAlpha=.4+deep*.4;
 const z=4+Math.round(1.3*Math.sin(t*2+a));
 disk(x,y,5,f,z/5);rect(x-z-1,y,2*z+3,2,f);rect(x-z-1,y+2,2*z+3,4,'#082140');
 rect(x-2,y-3,2,1,'#ffffff');
 for(let i=0;i<4;i++)for(let j=0;j<7+i%2*4;j++)rect(x-3+i*2+Math.sin(t*2+j*.6+i),y+2+j,1,1,f);
 c.restore()
 }
 if(innerWidth>960){
 const x=w*.87,y=h*.23,span=h*.54;
 rect(x,y,1,span,'#add9f169');
 for(let i=0;i<=28;i++)rect(x-(i%4?1:3),y+i*span/28,i%4?3:7,1,'#b4eaf3b0');
 const mark=y+span*deep;rect(x-4,mark-1,9,3,'#ffda50');
 }
}
function frame(now){
 requestAnimationFrame(frame);
 if(now-last<50||document.hidden)return;
 if(reduce.matches&&last&&depth===goal&&under===+active)return;
 last=now;t=reduce.matches?0:now/1000;
 depth+= (goal-depth)*(reduce.matches?1:.17);if(Math.abs(depth-goal)<1)depth=goal;
 under+=(+active-under)*(reduce.matches?1:.21);if(Math.abs(under-active)<.005)under=+active;
 water=Math.round(h*.46*(1-under)-h*.025*under);
 ocean();if(water>0)sky();else creatures();
 sub(active&&innerWidth>960?w*.14:w/2,active?(innerWidth>960?h*(.23+.54*depth/7000):Math.floor(85/scale)):water+Math.round(h*.069)+Math.sin(t*2)*2)
}
function resize(){scale=Math.max(2,Math.round(Math.min(innerWidth/340,innerHeight/204)));w=canvas.width=Math.ceil(innerWidth/scale);h=canvas.height=Math.ceil(innerHeight/scale);last=0}
addEventListener('resize',resize);resize();requestAnimationFrame(frame);
window.setDive=(d,on)=>{goal=d;active=on;last=0};
})();
