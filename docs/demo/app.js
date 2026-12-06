var Wl=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],ou=i=>({enabled:!0,timeZone:i,items:[]}),au=i=>{let t=/^(\d{1,2}):(\d{2})$/.exec(i??"");return t?Number(t[1])%24*60+Math.min(Number(t[2]),59):0};function im(i,t){let e;try{e=new Intl.DateTimeFormat("en-US",{timeZone:t,weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}catch{e=new Intl.DateTimeFormat("en-US",{weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}let n=s=>e.find(r=>r.type===s)?.value??"";return{day:Math.max(0,Wl.indexOf(n("weekday"))),minutes:Number(n("hour"))%24*60+Number(n("minute"))}}function sm(i,t,e){if(!i.days.length)return!1;let n=au(i.start),s=au(i.end);return n<s?i.days.includes(t)&&e>=n&&e<s:i.days.includes(t)&&e>=n||i.days.includes((t+6)%7)&&e<s}function Qs(i,t){if(!i?.enabled)return null;let{day:e,minutes:n}=im(t,i.timeZone);return i.items.find(s=>s.enabled&&s.shows.length>0&&sm(s,e,n))??null}function lu(i,t){if(!i?.enabled)return null;let e=Math.ceil(t.getTime()/6e4)*6e4,n=Qs(i,new Date(e-6e4));for(let s=0;s<7*24*60;s++){let r=new Date(e+s*6e4),a=Qs(i,r);if(a&&a!==n)return{schedule:a,at:r};n=a}return null}var et=Math.fround,cu=32,Yl=31,Zl=[0,0,0,2048,-2048,4096,2048],jl=i=>i<0?-Math.round(-i):Math.round(i),ci=(i,t,e)=>Math.min(Math.max(i,t),e),sa=i=>Math.min(i,Yl-1);function Ni(i){let t=(i.off??[]).map(([n,s])=>{let r=Math.trunc(n)||0,a=ci(r+(Math.trunc(s)||0),0,i.count),o=ci(r,0,i.count);return[o,a-o]}).filter(([,n])=>n>0).sort((n,s)=>n[0]-s[0]),e=[];for(let[n,s]of t){let r=e[e.length-1];r&&n<=r[0]+r[1]?r[1]=Math.max(r[1],n+s-r[0]):e.push([n,s])}return e}var du=i=>Ni(i).reduce((t,e)=>t+e[1],0);function fu(i,t){let e=[];for(let n of i.split(/[,;\s]+/).filter(Boolean)){let s=/^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(n);if(!s)return null;let r=Number(s[1]),a=s[2]?Number(s[2]):r;if(r<1||a<r||r>t)return null;e.push([r-1,Math.min(a,t)-r+1])}return Ni({count:t,off:e})}var pu=i=>(i??[]).map(([t,e])=>e===1?`${t+1}`:`${t+1}-${t+e}`).join(", ");function hu(i,t,e,n){let s=i.strings[t],r=[],a=e,o=e+n;for(let[l,c]of Ni(s))if(!(l+c<=a)){if(l>=o)break;l>a&&r.push({controller:i,stringIndex:t,start:a,count:l-a}),a=Math.max(a,l+c)}return a<o&&r.push({controller:i,stringIndex:t,start:a,count:o-a}),r}function Vn(i,t){let e=[];if(t.parts?.length){for(let n of t.parts){let s=i.controllers.find(l=>l.id===n.controller),r=s?.strings[n.string];if(!s||!r)continue;let a=ci(Math.trunc(n.start)||0,0,r.count),o=ci(Math.trunc(n.count)||0,0,r.count-a);o>0&&e.push(...hu(s,n.string,a,o))}return e}for(let n of i.controllers)n.strings.forEach((s,r)=>{s.plantID===t.id&&e.push(...hu(n,r,0,s.count))});return e}var tr=(i,t)=>Vn(i,t).reduce((e,n)=>e+n.count,0);function Gn(i,t){if(!t.map)return!1;let e=tr(i,t);return e>0&&e===t.map.leds.length}function er(i,t,e){let n=i.leds.slice();if(t<=0)return i;if(n.length>t)n=e?n.slice(0,t):n.slice(n.length-t);else if(n.length<t){let s=e?n[n.length-1]:n[0],r=Array.from({length:t-n.length},()=>({x:s?.x??0,y:s?.y??0,z:s?.z??0,quality:0}));n=e?n.concat(r):r.concat(n)}return{...i,leds:n}}function mu(i){return{...i,leds:i.leds.slice().reverse()}}function Jl(i){let t=new Map,e=new Map;for(let n of i.controllers){let s=0;e.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a})),t.set(n.id,new Array(s).fill(null))}for(let n of i.plants)for(let s of Vn(i,n)){let r=t.get(s.controller.id),a=e.get(s.controller.id)[s.stringIndex];for(let o=0;o<s.count;o++)r[a+s.start+o]=n.id}return t}function rm(i){let t=new Map;for(let n of i.controllers){let s=0;t.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a}))}let e=[];for(let n of i.plants){if(!Gn(i,n))continue;let s=n.map,r=et(et(et(n.rotation)*et(Math.PI))/180),a=et(Math.cos(r)),o=et(Math.sin(r)),l=0;for(let c of Vn(i,n)){let h=t.get(c.controller.id)?.[c.stringIndex]??0;for(let d=0;d<c.count&&!(l>=s.leds.length);d++){let f=s.leds[l++],u=et(f.x),p=et(f.y),y=et(f.z),g=[et(et(u*a)+et(y*o)),p,et(et(-u*o)+et(y*a))];e.push({controllerID:c.controller.id,index:h+c.start+d,yard:[et(g[0]+et(n.x)),et(g[1]+et(n.y)),et(g[2]+et(n.z))],local:g,plantHeight:Math.max(et(s.height),et(.01)),plantRadius:Math.max(et(s.radius),et(.01)),quality:f.quality,plantID:n.id,ledIndex:l-1})}}}return e}var ra=i=>{let t=Number(i.yard?.front??0);return Number.isFinite(t)?t:0};function am(i,t){if(!t)return i;let e=et(et(et(t)*et(Math.PI))/180),n=et(Math.cos(e)),s=et(Math.sin(e));return i.map(r=>{let[a,o,l]=r.yard;return{...r,yard:[et(et(a*n)-et(l*s)),o,et(et(a*s)+et(l*n))]}})}function om(i){if(!i.length)return null;let t=[...i[0].yard],e=[...i[0].yard];for(let r of i)for(let a=0;a<3;a++)t[a]=Math.min(t[a],r.yard[a]),e[a]=Math.max(e[a],r.yard[a]);let n=t.map((r,a)=>et(et(r+e[a])/2)),s=Math.max(...e.map((r,a)=>et(r-t[a])));return{centre:n,half:Math.max(et(s/2),et(.05))}}var $l=(i,t)=>ci(jl(et(et(t/i.half)*2048)),-32767,32767),ql=(i,t)=>t.map((e,n)=>ci(et(et(et(e-i.centre[n])/i.half)*2048),-32767,32767)),Xl=i=>ci(jl(et(i*65535)),0,65535);function uu(i,t){if(!i.length)return Zl.slice();let e=ql(t,i[0].yard),n=[...e],s=[...e];for(let c of i){let h=ql(t,c.yard);for(let d=0;d<3;d++)n[d]=Math.min(n[d],h[d]),s[d]=Math.max(s[d],h[d])}let r=n.map((c,h)=>et(et(c+s[h])/2)),a=et(16);for(let c of i){let h=ql(t,c.yard),d=et(h[0]-r[0]),f=et(h[2]-r[2]);a=Math.max(a,et(Math.sqrt(et(et(d*d)+et(f*f)))))}let o=c=>ci(jl(c),-32767,32767),l=Math.max(...s.map((c,h)=>et(c-n[h])));return[o(r[0]),o(r[1]),o(r[2]),o(Math.max(et(l/2),64)),o(n[1]),o(Math.max(et(s[1]-n[1]),16)),o(a)]}function gu(i){let t=rm(i),e=am(t,ra(i)),n=new Map(i.plants.map((h,d)=>[h.id,d])),s=om(e),r=new Map,a=Jl(i);for(let h of i.controllers){let d=[],f=a.get(h.id);h.strings.forEach(u=>{for(let p=0;p<u.count;p++){let y=f[d.length],g=y?n.get(y):void 0,m=g!==void 0?sa(g):Yl;d.push([0,0,0,u.count>1?Math.trunc(p*65535/(u.count-1)):0,p*2185&65535,32768,0,m])}}),r.set(h.id,d)}let o=[];if(s){let h=s.centre,d=u=>{let p=u.map((y,g)=>et(y-h[g]));return et(Math.sqrt(et(et(et(p[0]*p[0])+et(p[1]*p[1]))+et(p[2]*p[2]))))},f=Math.max(e.reduce((u,p)=>Math.max(u,d(p.yard)),0),et(.05));for(let u of e){let p=r.get(u.controllerID);if(!p||u.index>=p.length)continue;let y=u.yard.map((v,x)=>et(v-h[x])),g=et(et(Math.atan2(u.local[2],u.local[0]))/et(2*Math.PI));g<0&&(g=et(g+1));let m=p[u.index][7];p[u.index]=[$l(s,y[0]),$l(s,y[1]),$l(s,y[2]),Xl(et(u.local[1]/u.plantHeight)),Math.trunc(et(g*65536))&65535,Xl(et(et(Math.sqrt(et(et(u.local[0]*u.local[0])+et(u.local[2]*u.local[2]))))/u.plantRadius)),Xl(et(d(u.yard)/f)),m]}for(let u=0;u<cu;u++){let p=new Set(i.plants.filter((y,g)=>sa(g)===u&&u!==Yl).map(y=>y.id));o=o.concat(uu(e.filter(y=>p.has(y.plantID)),s))}}else for(let h=0;h<cu;h++)o=o.concat(Zl);let l=0,c=i.controllers.map(h=>{let d={id:h.id,base:l,geo:r.get(h.id)};return l+=h.strings.reduce((f,u)=>f+u.count,0),d});return{placed:t,controllers:c,zoneFrames:o,groupFrame:h=>{if(!s)return Zl.slice();let d=new Set(h);return uu(h.length?e.filter(f=>d.has(f.plantID)):e,s)}}}var nr={grid:"Grid",cone:"Cone (mega tree)",polyline:"Polyline",circle:"Circle",arch:"Arch",panel:"Panel (matrix)",rings:"Rings (concentric)"};function An(i){let t={kind:i,count:50,perMetre:null,width:1,height:1,topWidth:0,rows:10,columns:10,start:"left",vertical:!1,zigzag:!0,spiral:!1,turns:6,flat:!1,startAngle:270,clockwise:!1,reverse:!1,points:[]};switch(i){case"grid":return{...t,width:1,height:.6,rows:12,columns:20,count:240,start:"bottomLeft"};case"cone":return{...t,width:1.2,height:2,columns:16,count:800,start:"bottom"};case"polyline":return{...t,count:60,perMetre:30,points:[{x:-1,y:0,z:0},{x:1,y:0,z:0}]};case"circle":return{...t,width:.6,count:60};case"arch":return{...t,width:1.5,height:.8,count:50,start:"left"};case"panel":return{...t,rows:8,columns:32,count:256,pitch:.01,tilesX:1,tilesY:1,start:"topLeft",vertical:!0,zigzag:!0};case"rings":return{...t,...Fi[0].shape,ringCounts:[...Fi[0].shape.ringCounts],count:241,pitch:.0125,start:"outer",startAngle:90,clockwise:!0,zigzag:!1}}}var Fi=[{name:"241-LED disc (9 rings)",shape:{ringCounts:[1,8,12,16,24,32,40,48,60],rows:9,width:0,ringGap:.01}},{name:"93-LED disc (6 rings)",shape:{ringCounts:[1,8,12,16,24,32],rows:6,width:0,ringGap:.01}}];function hs(i){if(i.ringCounts?.length)return i.ringCounts.map(n=>Math.max(1,Math.round(n)));let t=Math.max(.001,i.pitch??.0333),e=Math.max(0,i.ringGap??.05);return Array.from({length:Math.max(1,Math.round(i.rows))},(n,s)=>{let r=Math.max(0,i.width)/2+s*e;return Math.max(1,Math.round(2*Math.PI*r/t))})}function lm(i){let t=hs(i),e=Math.max(0,i.ringGap??.05),n=t.map((l,c)=>Math.max(0,i.width)/2+c*e),s=n[n.length-1],r=t.map((l,c)=>c);i.start!=="inner"&&r.reverse();let a=i.startAngle*Math.PI/180,o=[];return r.forEach((l,c)=>{let h=t[l],d=n[l],f=(i.clockwise?-1:1)*(i.zigzag&&c%2===1?-1:1);for(let u=0;u<h;u++){let p=a+f*2*Math.PI*u/h,y=d*Math.cos(p),g=d*Math.sin(p);o.push(i.flat?[y,0,-g]:[y,s+g,0])}}),o}var aa=(i,t)=>Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]),xu=i=>i.reduce((t,e,n)=>n?t+aa(i[n-1],e):0,0);function cm(i,t,e=!1){if(!i.length||t<=0)return[];let n=e?[...i,i[0]]:i,s=xu(n);if(t===1||s<=0)return Array.from({length:t},()=>[...n[0]]);let r=s/(e?t:t-1),a=[],o=0,l=0;for(let c=0;c<t;c++){let h=Math.min(c*r,s);for(;o<n.length-2&&l+aa(n[o],n[o+1])<h;)l+=aa(n[o],n[o+1]),o++;let d=n[o],f=n[o+1]??d,u=aa(d,f),p=u>0?Math.min(Math.max((h-l)/u,0),1):0;a.push([d[0]+(f[0]-d[0])*p,d[1]+(f[1]-d[1])*p,d[2]+(f[2]-d[2])*p])}return a}var hm=(i,t)=>i.perMetre&&i.perMetre>0?Math.max(1,Math.round(t*i.perMetre)):Math.max(1,Math.round(i.count));function um(i){switch(i.kind){case"circle":{let e=i.width/2,n=i.startAngle*Math.PI/180,s=i.clockwise?-1:1,r=[];for(let a=0;a<256;a++){let o=n+s*(2*Math.PI*a)/256;r.push(i.flat?[e*Math.cos(o),0,-e*Math.sin(o)]:[e*Math.cos(o),e+e*Math.sin(o),0])}return{pts:r,closed:!0}}case"arch":{let e=[];for(let n=0;n<=256;n++){let s=Math.PI-Math.PI*n/256;e.push([i.width/2*Math.cos(s),i.height*Math.sin(s),0])}return i.start==="right"&&e.reverse(),{pts:e,closed:!1}}case"cone":{let e=[],n=Math.max(16,Math.ceil(Math.abs(i.turns)*64));for(let s=0;s<=n;s++){let r=s/n,a=i.width/2*(1-r)+i.topWidth/2*r,o=2*Math.PI*i.turns*r;e.push([a*Math.sin(o),i.height*r,a*Math.cos(o)])}return i.start==="top"&&e.reverse(),{pts:e,closed:!1}}default:{let e=i.points.map(n=>[n.x,n.y,n.z]);return i.reverse&&e.reverse(),{pts:e.length?e:[[0,0,0]],closed:!1}}}}function dm(i){if(i.kind==="panel")return fm(i);if(i.kind==="rings")return lm(i);if(i.kind==="grid"){let n=Math.max(1,Math.round(i.rows)),s=Math.max(1,Math.round(i.columns)),r=f=>s>1?i.width*(f/(s-1)-.5):0,a=f=>n>1?i.height*f/(n-1):0,o=i.start.startsWith("top"),l=i.start.endsWith("Right"),c=[],h=i.vertical?s:n,d=i.vertical?n:s;for(let f=0;f<h;f++){let u=i.zigzag&&f%2===1;for(let p=0;p<d;p++){let y=u?d-1-p:p,g,m;i.vertical?(g=l?s-1-f:f,m=o?n-1-y:y):(m=o?n-1-f:f,g=l?s-1-y:y),c.push([r(g),a(m),0])}}return c}if(i.kind==="cone"&&!i.spiral){let n=Math.max(1,Math.round(i.columns)),s=i.width/2,r=i.topWidth/2,a=Math.hypot(i.height,s-r),o=i.perMetre&&i.perMetre>0?Math.max(1,Math.round(a*i.perMetre)):Math.max(1,Math.floor(i.count/n)),l=[];for(let c=0;c<n;c++){let h=2*Math.PI*c/n,d=i.start!=="top"!==(i.zigzag&&c%2===1);for(let f=0;f<o;f++){let u=o>1?f/(o-1):0,p=d?u:1-u,y=s*(1-p)+r*p;l.push([y*Math.sin(h),i.height*p,y*Math.cos(h)])}}return l}let{pts:t,closed:e}=um(i);return cm(t,hm(i,xu(e?[...t,t[0]]:t)),e)}function yu(i,t,e,n,s){let r=e.startsWith("top"),a=e.endsWith("Right"),o=[],l=n?t:i,c=n?i:t;for(let h=0;h<l;h++){let d=s&&h%2===1;for(let f=0;f<c;f++){let u=d?c-1-f:f;n?o.push([a?t-1-h:h,r?i-1-u:u]):o.push([a?t-1-u:u,r?i-1-h:h])}}return o}function fm(i){let t=Math.max(1,Math.round(i.rows)),e=Math.max(1,Math.round(i.columns)),n=Math.max(1,Math.round(i.tilesX??1)),s=Math.max(1,Math.round(i.tilesY??1)),r=Math.max(.001,i.pitch??.01),a=Math.max(.001,i.rowPitch??r),o=n*e*r,l=yu(t,e,i.start,i.vertical,i.zigzag),c=yu(s,n,i.start,!1,!1),h=[];for(let[d,f]of c)for(let[u,p]of l)h.push([(d*e+u+.5)*r-o/2,(f*t+p)*a,0]);return h}var pm=()=>Date.now()/1e3-978307200;function Oi(i){let t=dm(i),e=t.map(([r,a,o])=>({x:r,y:a,z:o,quality:3})),n=Math.max(.01,...t.map(r=>r[1])),s=Math.max(.01,...t.map(r=>Math.hypot(r[0],r[2])));return{date:pm(),height:n,radius:s,layout:[],leds:e,portable:!0}}var _u=(i,t)=>Vn(i,t).flatMap(e=>Array.from({length:e.count},(n,s)=>`${e.controller.id}/${e.stringIndex}/${e.start+s}`));function vu(i,t){let e=[],n=[];for(let s of t.plants){let r=i.plants.find(d=>d.id===s.id);if(!r?.map||!Gn(i,r))continue;let a=_u(i,r),o=_u(t,s);if(a.length===o.length&&a.every((d,f)=>d===o[f])||!o.length)continue;if(s.shape&&!s.shape.perMetre){let d={...s.shape,count:o.length},f=Oi(d);if(f.leds.length===o.length){s.shape=d,s.map={...f,portable:s.map?.portable??!0},e.push(s.name);continue}}let l=new Map(a.map((d,f)=>[d,f])),c=r.map.leds,h=mm(o.map(d=>{let f=l.get(d);return f===void 0?null:{...c[f]}}),c[0]);s.map={...s.map,leds:h},n.push(s.name)}return{redrawn:e,trimmed:n}}function mm(i,t){let e=i.map((n,s)=>n?s:-1).filter(n=>n>=0);return i.map((n,s)=>{if(n)return n;let r=e.filter(h=>h<s).pop(),a=e.find(h=>h>s),o=r!==void 0?i[r]:null,l=a!==void 0?i[a]:null;if(o&&l){let h=(s-r)/(a-r);return{x:o.x+(l.x-o.x)*h,y:o.y+(l.y-o.y)*h,z:o.z+(l.z-o.z)*h,quality:1}}let c=o??l??t;return{x:c.x,y:c.y,z:c.z,quality:1}})}var gm=()=>Date.now()/1e3-978307200,bu=0,ym=()=>`00000000-0000-4000-8000-${(++bu).toString(16).padStart(12,"0")}`,Mu=[{id:"3c61059a1f20",name:"Front yard",host:"192.168.1.41"},{id:"3c61059a2b84",name:"House",host:"192.168.1.42"}],hi={id:"3c61059a7d21",name:"ESPectacle-7d21",ip:"192.168.1.57",fw:"1.14.0",board:"lolin_s2_mini"};function Su(){bu=0;let[i,t]=Mu,e=[],n=(r,a,o,l,c,h,d=0)=>{e.push({id:ym(),name:r,x:a,y:o,z:l,rotation:d,shape:c,map:Oi(c),parts:h.map(([f,u,p,y])=>({controller:f,string:u,start:p,count:y}))})};return n("Mega tree",-3.8,0,-.6,{...An("cone"),height:2.5,width:1.4,topWidth:.08,columns:12,count:360},[[i.id,0,0,360]]),n("Arch 1",2.2,0,.6,{...An("arch"),width:1.6,height:1,count:50},[[i.id,1,0,50]]),n("Arch 2",2.2,0,2.2,{...An("arch"),width:1.6,height:1,count:50},[[i.id,1,50,50]]),n("Eaves",0,3.02,-3.9,{...An("polyline"),perMetre:null,count:150,points:[{x:-6,y:0,z:0},{x:0,y:2,z:0},{x:6,y:0,z:0}]},[[t.id,0,0,150]]),n("Ring disc",0,3.25,-3.9,{...An("rings"),ringGap:.06},[[t.id,1,0,241]]),n("Sign",3.6,1.1,-3.9,{...An("panel"),pitch:.04},[[t.id,2,0,256]]),n("Wreath",-1.4,1.2,-3.88,{...An("circle"),width:.6,count:60},[[t.id,3,0,60]]),{controllers:[{...i,maxMilliamps:8e3,strings:[{pin:16,count:360,order:"GRB",plantID:null},{pin:17,count:100,order:"GRB",plantID:null}]},{...t,maxMilliamps:1e4,strings:[{pin:16,count:150,order:"GRB",plantID:null},{pin:17,count:241,order:"GRB",plantID:null},{pin:18,count:256,order:"GRB",plantID:null},{pin:21,count:60,order:"GRB",plantID:null}]}],plants:e,shows:[],state:{on:!0,fx:10,pal:1,bri:160,spd:96,scl:128,c1:16711680,c2:40960},yard:{front:0},area:{date:gm(),pointCount:0},schedule:null}}function wu(){let i=7,t=()=>(i=i*16807%2147483647)/2147483647,e=[],n=(o,l,c,h,d,f,u=18)=>{let p=(t()-.5)*u;e.push([o,l,c,h+p,d+p,f+p])};for(let o=0;o<42e3;o++){let l=-8+t()*16,c=-3.9+t()*11;l>1.5&&l<2.9?n(l,0,c,120,118,112,14):n(l,t()*.03,c,46,92+t()*30,40,22)}let s=(o,l)=>{let c=o>-5&&o<-3&&l>1&&l<2.2||o>2.6&&o<4.6&&l>1.7&&l<2.6;return o>-1.85&&o<-.95&&l<2.1?[92,52,32]:c?[40,52,70]:[196,184,160]};for(let o=0;o<26e3;o++){let l=-6+t()*12,c=t()*5;if(c>3&&c-3>2*(1-Math.abs(l)/6))continue;let h=c>3?[150,140,122]:s(l,c);n(l,c,-4+t()*.02,h[0],h[1],h[2])}for(let o=0;o<3e3;o++){let l=-6.3+t()*12.6;n(l,3+2*(1-Math.abs(l)/6)+.05,-4.05,70,66,64)}for(let o=0;o<4e3;o++){let l=t()<.5?-8:8;n(l,t()*.9,-3.9+t()*11,140,110,80)}let r=new ArrayBuffer(8+e.length*16),a=new DataView(r);return a.setUint32(0,826362964,!0),a.setUint32(4,e.length,!0),e.forEach(([o,l,c,h,d,f],u)=>{let p=8+u*16;a.setFloat32(p,o,!0),a.setFloat32(p+4,l,!0),a.setFloat32(p+8,c,!0);let y=g=>Math.max(0,Math.min(255,Math.round(g)));a.setUint8(p+12,y(h)),a.setUint8(p+13,y(d)),a.setUint8(p+14,y(f))}),r}var Eu=new TextEncoder,Kl=new TextDecoder;function xm(i,t,e){let n=new Uint8Array(512),s=(l,c,h)=>n.set(Eu.encode(l).slice(0,h),c),r=(l,c)=>l.toString(8).padStart(c-1,"0")+"\0",a="";if(Eu.encode(i).length>100){let l=i.lastIndexOf("/",154);a=i.slice(0,l),i=i.slice(l+1)}s(i,0,100),s(r(420,8),100,8),s(r(0,8),108,8),s(r(0,8),116,8),s(r(t,12),124,12),s(r(Math.floor(e/1e3),12),136,12),s("        ",148,8),n[156]=48,s("ustar\0",257,6),s("00",263,2),s(a,345,155);let o=0;for(let l of n)o+=l;return s(o.toString(8).padStart(6,"0")+"\0 ",148,8),n}function Tu(i){let t=[],e=Date.now();for(let r of i){t.push(xm(r.name,r.data.length,e),r.data);let a=(512-r.data.length%512)%512;a&&t.push(new Uint8Array(a))}t.push(new Uint8Array(1024));let n=new Uint8Array(t.reduce((r,a)=>r+a.length,0)),s=0;for(let r of t)n.set(r,s),s+=r.length;return n}function Au(i){let t=[],e=(r,a)=>{let o=i.subarray(r,r+a),l=o.indexOf(0);return Kl.decode(l<0?o:o.subarray(0,l))},n=0,s=null;for(;n+512<=i.length&&!i.subarray(n,n+512).every(h=>h===0);){let r=parseInt(e(n+124,12).trim()||"0",8),a=String.fromCharCode(i[n+156]||48),o=e(n+0,100),l=e(n+345,155);l&&(o=l+"/"+o);let c=i.subarray(n+512,n+512+r);if(a==="x"){let h=/\d+ path=([^\n]*)\n/.exec(Kl.decode(c));s=h?h[1]:null}else a==="L"?s=Kl.decode(c).replace(/\0.*$/s,""):((a==="0"||a==="\0")&&t.push({name:(s??o).replace(/^\.\//,""),data:c.slice()}),s=null);n+=512+Math.ceil(r/512)*512}return t}async function Ru(i,t){return new Uint8Array(await new Response(new Blob([i]).stream().pipeThrough(t)).arrayBuffer())}var Cu=i=>Ru(i,new CompressionStream("gzip")),Pu=i=>Ru(i,new DecompressionStream("gzip"));var ha="espectacle-demo:",ac=new Map,sr=i=>{try{return localStorage.getItem(ha+i)}catch{return ac.get(i)??null}},ki=(i,t)=>{try{localStorage.setItem(ha+i,t)}catch{ac.set(i,t)}};try{localStorage.getItem("tl-view")||localStorage.setItem("tl-view",JSON.stringify({scan:.45}))}catch{}var ua=new Promise(i=>{try{let t=indexedDB.open("espectacle-demo",1);t.onupgradeneeded=()=>t.result.createObjectStore("files"),t.onsuccess=()=>i(t.result),t.onerror=()=>i(null)}catch{i(null)}}),da=new Map;async function ec(i){let t=await ua;return t?new Promise(e=>{let n=t.transaction("files").objectStore("files").get(i);n.onsuccess=()=>e(n.result??null),n.onerror=()=>e(null)}):da.get(i)??null}async function la(i,t){let e=await ua;if(!e){da.set(i,t);return}await new Promise(n=>{let s=e.transaction("files","readwrite");s.objectStore("files").put(t,i),s.oncomplete=s.onerror=()=>n(null)})}async function _m(){let i=await ua;return i?new Promise(t=>{let e=i.transaction("files").objectStore("files").getAllKeys();e.onsuccess=()=>t(e.result),e.onerror=()=>t([])}):[...da.keys()]}async function Du(){da.clear();let i=await ua;i&&await new Promise(t=>{let e=i.transaction("files","readwrite");e.objectStore("files").clear(),e.oncomplete=e.onerror=()=>t(null)})}function je(){let i=sr("project");if(i)try{return JSON.parse(i)}catch{}let t={revision:1,updated:new Date().toISOString(),data:Su()};return ki("project",JSON.stringify(t)),t}function ir(i,t=0){let e={revision:Math.max(je().revision,t)+1,updated:new Date().toISOString(),data:i};return ki("project",JSON.stringify(e)),e}var nc=()=>({timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",mqtt:{enabled:!1,host:"",port:1883,username:"",password:"",prefix:"homeassistant"},messages:{plants:[],seconds:30,color:16777215,scale:128},build:{wifiSsid:"",wifiPassword:"",serverUrl:""},music:{enabled:!1,haUrl:"",token:"",entity:"",volume:-1,delayMs:0}});function fa(i,t){if(!t||typeof t!="object")return i;for(let[e,n]of Object.entries(t)){let s=i[e];i[e]=s&&typeof s=="object"&&!Array.isArray(s)&&n&&typeof n=="object"&&!Array.isArray(n)?fa(s,n):n}return i}var ca=()=>{try{return fa(nc(),JSON.parse(sr("settings")??"{}"))}catch{return nc()}},Iu=()=>{let i=ca();return{...i,mqtt:{...i.mqtt,password:"",passwordSet:!!i.mqtt.password},build:{...i.build,wifiPassword:"",wifiPasswordSet:!!i.build.wifiPassword},music:{...i.music,token:"",tokenSet:!!i.music.token},mqttStatus:i.mqtt.enabled?"Not connected: the demo has no server to connect from.":""}},vm=Date.now(),bm=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)];function Ql(i){return{id:i.id,name:i.name,ip:i.host,fw:"1.14.0",board:"lolin_s2_mini",chip:"ESP32-S2",offLeds:!0,khz:!0,strings:i.strings.map(t=>({pin:t.pin,count:t.count,order:t.order,off:Ni(t),khz:t.khz??800})),pins:bm,maxLeds:1500,maxStrings:4,maxMilliamps:i.maxMilliamps,ota:!0,ddp:!0,up:Date.now()-vm+3*36e5,ssid:"Demo WiFi",rssi:-52-i.id.charCodeAt(i.id.length-1)%9}}var xe=(i={ok:!0})=>({json:i}),qe=(i,t)=>({status:i,json:{error:t}}),tc=i=>qe(501,`${i} needs a real ESPectacle server \u2013 this is the demo, running only in your browser.`);async function oa(i){try{return typeof i?.body=="string"?JSON.parse(i.body):{}}catch{return{}}}async function Lu(i){let t=i?.body;return t instanceof Blob?t:t instanceof ArrayBuffer||ArrayBuffer.isView(t)?new Blob([t]):new Blob([typeof t=="string"?t:""])}async function Uu(i,t,e){let s=new URL(t,"http://demo").pathname,r;if(s==="/api/login")return xe();if(s==="/api/project"&&i==="GET")return xe(je());if(s==="/api/project"&&i==="PUT"){let{baseRevision:a,data:o,force:l}=await oa(e),c=je();if(!l&&Number(a)!==c.revision)return{status:409,json:{error:"conflict",...c}};let h=ir(o);return xe({revision:h.revision,updated:h.updated})}if(s==="/api/area"){let a=await ec("area");return!a&&!sr("noarea")&&(a=new Blob([wu()]),await la("area",a)),a?{body:a,type:"application/octet-stream"}:qe(404,"no yard scan")}if(s==="/api/status")return xe(Object.fromEntries(je().data.controllers.map(a=>[a.id,Ql(a)])));if(s==="/api/geometry/status")return xe({sending:!1,controllers:Object.fromEntries(je().data.controllers.map(a=>[a.id,"current"]))});if(s.startsWith("/api/schedule/")){s.endsWith("/pause")&&ki("paused","1"),s.endsWith("/resume")&&ki("paused","");let a=je().data.schedule,o=new Date,l=sr("paused")?null:Qs(a,o),c=lu(a,o);return xe({enabled:!!a?.enabled,active:l?{id:l.id,name:l.name}:null,show:null,manual:!1,next:c?{id:c.schedule.id,name:c.schedule.name,at:c.at.getTime()}:null,pausedUntilEnd:!!sr("paused")&&!!Qs(a,o),message:null})}if(s==="/api/lights/state")return xe(je().data.controllers.map(a=>({id:a.id,ok:!0})));if(s==="/api/lights/frame"||s==="/api/lights/live"||s.startsWith("/api/online/"))return xe();if(s==="/api/devices"){let a=je().data;return xe({firmware:[],devices:a.controllers.map(o=>({id:o.id,name:o.name,host:o.host,maxMilliamps:o.maxMilliamps,strings:o.strings.map(l=>({pin:l.pin,count:l.count,order:l.order,off:Ni(l),khz:l.khz??800})),leds:o.strings.reduce((l,c)=>l+c.count,0),online:!0,info:Ql(o),update:null,best:null,updateAvailable:!1,compatible:[]})),found:a.controllers.some(o=>o.id===hi.id)?[]:[{...hi}]})}if(s==="/api/devices/add"){let a=await oa(e),o=structuredClone(je().data);if(a.id===hi.id||!a.id&&!a.host)o.controllers.some(l=>l.id===hi.id)||o.controllers.push({id:hi.id,name:hi.name,host:hi.ip,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]});else{let l=String(a.host??"").trim();if(!/^[\w.-]+(:\d+)?$/.test(l))return qe(400,"give the controller's address, e.g. 192.168.1.50");let c="demo"+Array.from(l).reduce((h,d)=>h*31+d.charCodeAt(0)>>>0,7).toString(16).padStart(8,"0");o.controllers.some(h=>h.id===c)||o.controllers.push({id:c,name:`Controller at ${l}`,host:l,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]})}return ir(o),xe({ok:!0,updated:!1})}if(r=/^\/api\/devices\/([^/]+)\/config$/.exec(s)){let{name:a,maxMilliamps:o,strings:l}=await oa(e),c=structuredClone(je().data),h=c.controllers.find(d=>d.id===decodeURIComponent(r[1]));return h?String(a??"").trim()?!Array.isArray(l)||!l.length||l.length>4?qe(400,"between 1 and 4 strings"):new Set(l.map(d=>d.pin)).size!==l.length?qe(400,"GPIO pin used twice"):l.reduce((d,f)=>d+f.count,0)>1500?qe(400,"too many LEDs (1500 at most)"):(h.name=String(a).trim(),h.maxMilliamps=Number(o)||h.maxMilliamps,h.strings=l.map((d,f)=>{let u=Ni({count:d.count,off:d.off??[]}),p=Math.max(400,Math.min(800,Math.round(Number(d.khz)||800)));return{pin:d.pin,count:d.count,order:d.order,plantID:h.strings[f]?.plantID??null,...u.length?{off:u}:{},...p!==800?{khz:p}:{}}}),vu(je().data,c),ir(c),xe({ok:!0,info:Ql(h)})):qe(400,"give it a name"):qe(404,"no such controller")}if((r=/^\/api\/devices\/([^/]+)$/.exec(s))&&i==="DELETE"){let a=structuredClone(je().data);return a.controllers=a.controllers.filter(o=>o.id!==decodeURIComponent(r[1])),ir(a),xe()}if(/^\/api\/devices\/[^/]+\/(identify|reboot)$/.test(s))return xe();if(/^\/api\/devices\/[^/]+\/update$/.test(s)||s.startsWith("/api/firmware/"))return tc("Updating firmware");if(s==="/api/builds/boards"){let a=ca();return xe({ok:!1,reason:"Building firmware needs a real ESPectacle server (it runs PlatformIO) \u2013 this is the demo.",boards:[{id:"lolin_s2_mini",label:"Wemos/Lolin S2 Mini"},{id:"esp32-s3-n16r8",label:"ESP32-S3 N16R8"},{id:"esp32dev",label:"ESP32 (WROOM)"}],settings:{wifiSsid:a.build.wifiSsid,serverUrl:a.build.serverUrl}})}if(s.startsWith("/api/builds"))return tc("Building firmware");if(s==="/api/settings"&&i==="GET")return xe(Iu());if(s==="/api/settings"&&i==="PUT"){let a=await oa(e),o=ca(),l=fa(structuredClone(o),a);return a.mqtt&&!a.mqtt.password&&(l.mqtt.password=o.mqtt.password),a.music&&!a.music.token&&(l.music.token=o.music.token),a.build&&!a.build.wifiPassword&&a.build.wifiSsid===o.build.wifiSsid&&(l.build.wifiPassword=o.build.wifiPassword),ki("settings",JSON.stringify(l)),xe(Iu())}if(s.startsWith("/api/ha/"))return xe();if(s==="/api/speakers")return xe({addon:!1,players:[],error:"Speakers need a real ESPectacle server \u2013 this is the demo."});if(r=/^\/api\/audio\/(.+)$/.exec(s)){let a=decodeURIComponent(r[1]);if(i==="PUT")return await la("audio/"+a,await Lu(e)),xe();let o=await ec("audio/"+a);return o?{body:o,type:o.type||"audio/mpeg"}:qe(404,"no such music file")}return s==="/api/media"?xe([]):s.startsWith("/api/media/")?i==="PUT"?tc("Converting videos"):qe(404,"no such video"):s==="/api/restore"?Sm(await Lu(e)):qe(404,`the demo doesn't do ${i} ${s}`)}async function Mm(){let i=new TextEncoder,t=[{name:"project.json",data:i.encode(JSON.stringify(je()))},{name:"settings.json",data:i.encode(JSON.stringify(ca(),null,2))}];for(let e of await _m()){let n=await ec(e);n&&t.push({name:e==="area"?"area.bin":e,data:new Uint8Array(await n.arrayBuffer())})}return new Blob([await Cu(Tu(t))],{type:"application/gzip"})}async function Sm(i){let t;try{t=Au(await Pu(new Uint8Array(await i.arrayBuffer())))}catch{return qe(400,"that file isn't an ESPectacle backup (.tar.gz), or it is damaged")}let e=h=>t.find(d=>d.name===h),n=e("project.json");if(!n)return qe(400,"that isn't an ESPectacle backup (there is no project in it)");let s=JSON.parse(new TextDecoder().decode(n.data)),r=s?.data??s;if(!Array.isArray(r?.plants)||!Array.isArray(r?.controllers))return qe(400,"the project in that backup is damaged");ir(r,Number(s?.revision)||0);let a=[`the project (${r.plants.length} props, ${r.controllers.length} controllers)`],o=e("settings.json");o&&(ki("settings",JSON.stringify(fa(nc(),JSON.parse(new TextDecoder().decode(o.data))))),a.push("settings"));let l=e("area.bin");await Du(),l?(await la("area",new Blob([l.data])),a.push("the yard scan")):ki("noarea","1");let c=t.filter(h=>h.name.startsWith("audio/")&&h.name.length>6);for(let h of c)await la(h.name,new Blob([h.data]));return c.length&&a.push(`${c.length} music file${c.length===1?"":"s"}`),xe({ok:!0,restored:a})}async function Nu(){try{for(let i of Object.keys(localStorage))i.startsWith(ha)&&localStorage.removeItem(i)}catch{ac.clear()}await Du(),location.reload()}var oc=i=>i.startsWith("/api/")||i.startsWith("/api?"),wm=window.fetch.bind(window);window.fetch=async(i,t)=>{let e=typeof i=="string"?i:i instanceof URL?i.pathname+i.search:i.url;if(!oc(e))return wm(i,t);let n=(t?.method??(i instanceof Request?i.method:"GET")).toUpperCase();try{let s=await Uu(n,e,t);return s.json!==void 0?new Response(JSON.stringify(s.json),{status:s.status??200,headers:{"Content-Type":"application/json"}}):new Response(s.body??null,{status:s.status??200,headers:s.type?{"Content-Type":s.type}:{}})}catch(s){return new Response(JSON.stringify({error:s.message}),{status:500,headers:{"Content-Type":"application/json"}})}};var ic=new Set,sc=class extends EventTarget{onmessage=null;onerror=null;readyState=1;constructor(){super(),ic.add(this)}close(){ic.delete(this),this.readyState=2}};window.addEventListener("storage",i=>{if(!(i.key!==ha+"project"||!i.newValue))try{let t=new MessageEvent("message",{data:JSON.stringify({revision:JSON.parse(i.newValue).revision})});for(let e of ic)e.onmessage?.(t),e.dispatchEvent(t)}catch{}});var Em=window.EventSource;window.EventSource=function(i,t){return oc(String(i))?new sc:new Em(i,t)};var Tm=window.XMLHttpRequest,rc=class extends Tm{demoPath=null;demoStatus=0;demoText="";open(t,e,...n){let s=String(e);if(oc(s)){this.demoPath=s;return}super.open(t,e,...n)}setRequestHeader(t,e){this.demoPath||super.setRequestHeader(t,e)}send(t){if(!this.demoPath){super.send(t);return}Uu("POST",this.demoPath,{method:"POST",body:t}).then(e=>{this.demoStatus=e.status??200,this.demoText=JSON.stringify(e.json??{}),this.upload.onload?.(new ProgressEvent("load")),this.onload?.(new ProgressEvent("load"))})}get status(){return this.demoPath?this.demoStatus:super.status}get responseText(){return this.demoPath?this.demoText:super.responseText}};window.XMLHttpRequest=rc;document.addEventListener("click",i=>{i.target?.closest?.('a[href="/api/backup"]')&&(i.preventDefault(),Mm().then(e=>{let n=a=>String(a).padStart(2,"0"),s=new Date,r=document.createElement("a");r.href=URL.createObjectURL(e),r.download=`espectacle-demo-backup-${s.getFullYear()}-${n(s.getMonth()+1)}-${n(s.getDate())}.tar.gz`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e4)}))},!0);var rr=i=>!!(Pe(i)?.usesDirection||Pe(i)?.usesView),se=(i,t,e={})=>({id:i,name:t,usesPalette:!0,usesColor1:!1,usesColor2:!1,...e}),us=[se(0,"Solid",{usesPalette:!1,usesColor1:!0}),se(1,"Gradient",{scaleLabel:"Repeats",usesDirection:!0,dirDefault:"Up each prop"}),se(2,"Spiral",{scaleLabel:"Twists"}),se(3,"Stripes",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Twists"}),se(4,"Sweep",{scaleLabel:"Thickness",usesDirection:!0,dirDefault:"Random each pass"}),se(5,"Rings",{scaleLabel:"Rings",usesDirection:!0,dirDefault:"Up each prop"}),se(6,"Beam",{scaleLabel:"Beam width"}),se(7,"Pulse",{scaleLabel:"Rings"}),se(8,"Twinkle",{scaleLabel:"Density"}),se(9,"Glitter",{scaleLabel:"Sparkle"}),se(10,"Plasma",{scaleLabel:"Detail",usesDirection:!0,dirDefault:"Swirl in place"}),se(11,"Fire",{usesPalette:!1,scaleLabel:"Height"}),se(12,"Snow",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Flake size"}),se(13,"Chase",{scaleLabel:"Spacing"}),se(14,"Flash",{scaleLabel:"Decay"}),se(15,"Meteor",{scaleLabel:"Lane width",usesDirection:!0,dirDefault:"Falling"}),se(16,"Ripple",{scaleLabel:"Thickness"}),se(17,"Spin",{scaleLabel:"Twists",usesDirection:!0,dirDefault:"Around the vertical"}),se(18,"Clouds",{scaleLabel:"Cloud size",usesDirection:!0,dirDefault:"Drift right"}),se(19,"Bars",{scaleLabel:"Bars",usesView:!0}),se(20,"Wave",{scaleLabel:"Thickness",usesView:!0}),se(21,"Radar",{scaleLabel:"Trail",usesView:!0}),se(22,"Tunnel",{scaleLabel:"Rings",usesView:!0}),se(23,"Checker",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Square size",usesView:!0})],Fu=[se(200,"Marquee",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0}),se(201,"Video",{usesPalette:!1,scaleLabel:"Zoom",usesView:!0,online:!0,usesMedia:!0}),se(202,"Countdown",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0,usesTarget:!0})],pa=[...us,...Fu],Pe=i=>i>=200?Fu.find(t=>t.id===i):us[i];function yn(i,t){let e=i*Math.PI/180,n=t*Math.PI/180,s=r=>r<0?-Math.round(-r):Math.round(r);return[Math.cos(n)*Math.cos(e),Math.sin(n),-Math.cos(n)*Math.sin(e)].map(r=>s(r*4096))}var Ou=[{name:"Street",yaw:90,pitch:0},{name:"Behind",yaw:270,pitch:0},{name:"Left side",yaw:0,pitch:0},{name:"Right side",yaw:180,pitch:0},{name:"Above",yaw:90,pitch:-90},{name:"Below",yaw:90,pitch:90}],ku=[{name:"Up",yaw:0,pitch:90},{name:"Down",yaw:0,pitch:-90},{name:"Right",yaw:0,pitch:0},{name:"Left",yaw:180,pitch:0},{name:"Away",yaw:90,pitch:0},{name:"Towards",yaw:270,pitch:0}],Rn=[{id:0,name:"Custom",colors:[]},{id:1,name:"Rainbow",colors:[16711680,16764928,65280,57599,255,16711872]},{id:2,name:"Christmas",colors:[14680064,35328,16777215,35328]},{id:3,name:"Ice",colors:[6224,24831,8446207,16777215]},{id:4,name:"Fire",colors:[4194304,16719872,16752640,16773248]},{id:5,name:"Candy cane",colors:[16711680,16711680,16777215,16777215]},{id:6,name:"Warm gold",colors:[16747032,16762960,16734720]},{id:7,name:"Aurora",colors:[65376,41215,7340287,65472,16544]}],ma=i=>(i+1)*32;var ar=class extends Error{},or=class extends Error{constructor(e){super("The project was changed somewhere else.");this.current=e}};async function Bu(i,t={}){let e=await fetch(i,{credentials:"same-origin",...t});if(e.status===401)throw new ar("login required");return e}async function Wn(i,t){let e=await Bu(i,t),n=await e.json().catch(()=>({}));if(e.status===409)throw new or(n);if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n}var Je={login:i=>Wn("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:i})}),project:()=>Wn("/api/project"),saveProject:(i,t)=>Wn("/api/project",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({baseRevision:t,data:i})}),area:async()=>{let i=await Bu("/api/area");return i.ok?i.arrayBuffer():null},status:()=>Wn("/api/status"),scheduleStatus:()=>Wn("/api/schedule/status"),geometryStatus:()=>Wn("/api/geometry/status"),schedulePause:()=>Wn("/api/schedule/pause",{method:"POST"}),scheduleResume:()=>Wn("/api/schedule/resume",{method:"POST"}),setLights:i=>Wn("/api/lights/state",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)})};function zu(i){let t=new DataView(i);if(i.byteLength<8||t.getUint32(0,!0)!==826362964)return null;let e=t.getUint32(4,!0);if(i.byteLength<8+e*16)return null;let n=new Float32Array(e*3),s=new Uint8Array(e*3);for(let r=0;r<e;r++){let a=8+r*16;n[r*3]=t.getFloat32(a,!0),n[r*3+1]=t.getFloat32(a+4,!0),n[r*3+2]=t.getFloat32(a+8,!0),s[r*3]=t.getUint8(a+12),s[r*3+1]=t.getUint8(a+13),s[r*3+2]=t.getUint8(a+14)}return{positions:n,colors:s}}var Hu=[1,0,1,0],Am=new TextEncoder,Rm=()=>({env:{sinf:t=>Math.fround(Math.sin(t)),atanf:t=>Math.fround(Math.atan(t)),lroundf:t=>t<0?-Math.round(-t):Math.round(t)}}),lr=class i{constructor(t){this.e=t}static async load(t="fx.wasm"){let{instance:e}=await WebAssembly.instantiateStreaming(fetch(t),Rm());return i.fromInstance(e)}static fromInstance(t){let e=t.exports;return e.fx_init(),new i(e)}get maxLEDs(){return this.e.max_leds()}setWall(t){this.e.set_wall(t)}writeTexts(t){let e=this.e.text_bytes(),n=this.e.texts_ptr(),s=new Uint8Array(this.e.memory.buffer);return t.slice(0,64).map((r,a)=>{let o=Am.encode(r).subarray(0,e-1);return s.set(o,n+a*e),s[n+a*e+o.length]=0,a+1})}setZoneFrames(t){new Int16Array(this.e.memory.buffer,this.e.zone_frames_ptr(),t.length).set(t)}setGroupFrame(t){new Int16Array(this.e.memory.buffer,this.e.group_frame_ptr(),7).set(t)}static packGeo(t){let e=new ArrayBuffer(t.length*16),n=new DataView(e);return t.forEach((s,r)=>{let a=r*16;n.setInt16(a,s[0],!0),n.setInt16(a+2,s[1],!0),n.setInt16(a+4,s[2],!0),n.setUint16(a+6,s[3],!0),n.setUint16(a+8,s[4],!0),n.setUint16(a+10,s[5],!0),n.setUint16(a+12,s[6],!0),n.setUint8(a+14,s[7]),n.setUint8(a+15,0)}),new Uint8Array(e)}setZones(t){let e=[...new Set(t.filter(o=>o.text).map(o=>o.text.text))],n=this.writeTexts(e),s=new Map(e.map((o,l)=>[o,n[l]])),r=new Int32Array(this.e.memory.buffer,this.e.zone_in_ptr(),32*26),a=new Float64Array(this.e.memory.buffer,this.e.zone_ms_ptr(),32);r.fill(0);for(let o of t){if(o.zone<0||o.zone>=32)continue;let l=o.dir,c=o.text;r.set([1,o.fx,o.pal,o.bri,o.scl,o.rate,o.c1|0,o.c2|0,o.mode,...o.group.slice(0,7),l?1:0,l?l[0]:0,l?l[1]:0,l?l[2]:0,c?s.get(c.text)??0:0,...c?.box??Hu,c?.target??0],o.zone*26),a[o.zone]=o.ms}}renderZones(t,e){let n=Math.min(t.length/16,this.maxLEDs);return new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),n*16).set(t.subarray(0,n*16)),this.e.render_zones(n,e),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),n*3)}render(t,e,n,s,r=0){let a=Math.min(t.length/16,this.maxLEDs);new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),a*16).set(t.subarray(0,a*16));let o=e.text,l=o?.box??Hu,c=o?this.writeTexts([o.text])[0]:0;return this.e.render(a,e.fx,e.pal,e.bri,e.scl,e.rate,e.c1>>>0,e.c2>>>0,n,s,r,e.dir?1:0,e.dir?e.dir[0]:0,e.dir?e.dir[1]:0,e.dir?e.dir[2]:0,c,o?.target??0,l[0],l[1],l[2],l[3]),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),a*3)}};var xo="177",Ei={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Ti={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},yd=0,Bc=1,xd=2;var zc=1,_d=2,Nn=3,Qn=0,Ge=1,hn=2,ni=0,Wi=1,ks=2,Hc=3,Vc=4,vd=5,xi=100,bd=101,Md=102,Sd=103,wd=104,Ed=200,Td=201,Ad=202,Rd=203,Ga=204,Wa=205,Cd=206,Pd=207,Id=208,Ld=209,Dd=210,Ud=211,Nd=212,Fd=213,Od=214,_o=0,vo=1,bo=2,$i=3,Mo=4,So=5,wo=6,Eo=7,Gc=0,kd=1,Bd=2,ii=0,zd=1,Hd=2,Vd=3,Gd=4,Wd=5,$d=6,qd=7;var Wc=300,Ji=301,Ki=302,To=303,Ao=304,zr=306,$a=1e3,yi=1001,qa=1002,ln=1003,Xd=1004;var Hr=1005;var Mn=1006,Ro=1007;var Ai=1008;var Fn=1009,$c=1010,qc=1011,Bs=1012,Co=1013,Ri=1014,On=1015,zs=1016,Po=1017,Io=1018,Hs=1020,Xc=35902,Yc=1021,Zc=1022,un=1023,Cs=1026,Vs=1027,jc=1028,Lo=1029,Jc=1030,Do=1031;var Uo=1033,Vr=33776,Gr=33777,Wr=33778,$r=33779,No=35840,Fo=35841,Oo=35842,ko=35843,Bo=36196,zo=37492,Ho=37496,Vo=37808,Go=37809,Wo=37810,$o=37811,qo=37812,Xo=37813,Yo=37814,Zo=37815,jo=37816,Jo=37817,Ko=37818,Qo=37819,tl=37820,el=37821,qr=36492,nl=36494,il=36495,Kc=36283,sl=36284,rl=36285,al=36286;var _r=2300,Xa=2301,Va=2302,Lc=2400,Dc=2401,Uc=2402;var Yd=3200,Zd=3201;var jd=0,Jd=1,si="",Ve="srgb",qi="srgb-linear",vr="linear",ee="srgb";var Gi=7680;var Nc=519,Kd=512,Qd=513,tf=514,Qc=515,ef=516,nf=517,sf=518,rf=519,Ya=35044,th=35048;var eh="300 es",Cn=2e3,br=2001;var Pn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Le=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Vu=1234567,yr=Math.PI/180,Ps=180/Math.PI;function Jn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Le[i&255]+Le[i>>8&255]+Le[i>>16&255]+Le[i>>24&255]+"-"+Le[t&255]+Le[t>>8&255]+"-"+Le[t>>16&15|64]+Le[t>>24&255]+"-"+Le[e&63|128]+Le[e>>8&255]+"-"+Le[e>>16&255]+Le[e>>24&255]+Le[n&255]+Le[n>>8&255]+Le[n>>16&255]+Le[n>>24&255]).toLowerCase()}function zt(i,t,e){return Math.max(t,Math.min(e,i))}function nh(i,t){return(i%t+t)%t}function Cm(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Pm(i,t,e){return i!==t?(e-i)/(t-i):0}function xr(i,t,e){return(1-e)*i+e*t}function Im(i,t,e,n){return xr(i,t,1-Math.exp(-e*n))}function Lm(i,t=1){return t-Math.abs(nh(i,t*2)-t)}function Dm(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Um(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Nm(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Fm(i,t){return i+Math.random()*(t-i)}function Om(i){return i*(.5-Math.random())}function km(i){i!==void 0&&(Vu=i);let t=Vu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Bm(i){return i*yr}function zm(i){return i*Ps}function Hm(i){return(i&i-1)===0&&i!==0}function Vm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Gm(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Wm(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),d=r((t-n)/2),f=a((t-n)/2),u=r((n-t)/2),p=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*d,l*f,o*c);break;case"YZY":i.set(l*f,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*f,o*h,o*c);break;case"XZX":i.set(o*h,l*p,l*u,o*c);break;case"YXY":i.set(l*u,o*h,l*p,o*c);break;case"ZYZ":i.set(l*p,l*u,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function bn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function te(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ih={DEG2RAD:yr,RAD2DEG:Ps,generateUUID:Jn,clamp:zt,euclideanModulo:nh,mapLinear:Cm,inverseLerp:Pm,lerp:xr,damp:Im,pingpong:Lm,smoothstep:Dm,smootherstep:Um,randInt:Nm,randFloat:Fm,randFloatSpread:Om,seededRandom:km,degToRad:Bm,radToDeg:zm,isPowerOfTwo:Hm,ceilPowerOfTwo:Vm,floorPowerOfTwo:Gm,setQuaternionFromProperEuler:Wm,normalize:te,denormalize:bn},Tt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},cn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],f=r[a+0],u=r[a+1],p=r[a+2],y=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(o===1){t[e+0]=f,t[e+1]=u,t[e+2]=p,t[e+3]=y;return}if(d!==y||l!==f||c!==u||h!==p){let g=1-o,m=l*f+c*u+h*p+d*y,v=m>=0?1:-1,x=1-m*m;if(x>Number.EPSILON){let A=Math.sqrt(x),b=Math.atan2(A,m*v);g=Math.sin(g*b)/A,o=Math.sin(o*b)/A}let _=o*v;if(l=l*g+f*_,c=c*g+u*_,h=h*g+p*_,d=d*g+y*_,g===1-o){let A=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=A,c*=A,h*=A,d*=A}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],f=r[a+1],u=r[a+2],p=r[a+3];return t[e]=o*p+h*d+l*u-c*f,t[e+1]=l*p+h*f+c*d-o*u,t[e+2]=c*p+h*u+o*f-l*d,t[e+3]=h*p-o*d-l*f-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),f=l(n/2),u=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=f*h*d+c*u*p,this._y=c*u*d-f*h*p,this._z=c*h*p+f*u*d,this._w=c*h*d-f*u*p;break;case"YXZ":this._x=f*h*d+c*u*p,this._y=c*u*d-f*h*p,this._z=c*h*p-f*u*d,this._w=c*h*d+f*u*p;break;case"ZXY":this._x=f*h*d-c*u*p,this._y=c*u*d+f*h*p,this._z=c*h*p+f*u*d,this._w=c*h*d-f*u*p;break;case"ZYX":this._x=f*h*d-c*u*p,this._y=c*u*d+f*h*p,this._z=c*h*p-f*u*d,this._w=c*h*d+f*u*p;break;case"YZX":this._x=f*h*d+c*u*p,this._y=c*u*d+f*h*p,this._z=c*h*p-f*u*d,this._w=c*h*d-f*u*p;break;case"XZY":this._x=f*h*d-c*u*p,this._y=c*u*d-f*h*p,this._z=c*h*p+f*u*d,this._w=c*h*d+f*u*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],f=n+o+d;if(f>0){let u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(a-s)*u}else if(n>o&&n>d){let u=2*Math.sqrt(1+n-o-d);this._w=(h-l)/u,this._x=.25*u,this._y=(s+a)/u,this._z=(r+c)/u}else if(o>d){let u=2*Math.sqrt(1+o-n-d);this._w=(r-c)/u,this._x=(s+a)/u,this._y=.25*u,this._z=(l+h)/u}else{let u=2*Math.sqrt(1+d-n-o);this._w=(a-s)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(zt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let u=1-e;return this._w=u*a+e*this._w,this._x=u*n+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Gu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Gu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return lc.copy(this).projectOnVector(t),this.sub(lc)}reflect(t){return this.sub(lc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},lc=new L,Gu=new cn,Ft=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],f=n[2],u=n[5],p=n[8],y=s[0],g=s[3],m=s[6],v=s[1],x=s[4],_=s[7],A=s[2],b=s[5],T=s[8];return r[0]=a*y+o*v+l*A,r[3]=a*g+o*x+l*b,r[6]=a*m+o*_+l*T,r[1]=c*y+h*v+d*A,r[4]=c*g+h*x+d*b,r[7]=c*m+h*_+d*T,r[2]=f*y+u*v+p*A,r[5]=f*g+u*x+p*b,r[8]=f*m+u*_+p*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,f=o*l-h*r,u=c*r-a*l,p=e*d+n*f+s*u;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return t[0]=d*y,t[1]=(s*c-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=f*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=u*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(cc.makeScale(t,e)),this}rotate(t){return this.premultiply(cc.makeRotation(-t)),this}translate(t,e){return this.premultiply(cc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},cc=new Ft;function sh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Mr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function af(){let i=Mr("canvas");return i.style.display="block",i}var Wu={};function Xi(i){i in Wu||(Wu[i]=!0,console.warn(i))}function of(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function lf(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function cf(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var $u=new Ft().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qu=new Ft().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function $m(){let i={enabled:!0,workingColorSpace:qi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ee&&(s.r=Kn(s.r),s.g=Kn(s.g),s.b=Kn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ee&&(s.r=Rs(s.r),s.g=Rs(s.g),s.b=Rs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===si?vr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Xi("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Xi("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[qi]:{primaries:t,whitePoint:n,transfer:vr,toXYZ:$u,fromXYZ:qu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ve},outputColorSpaceConfig:{drawingBufferColorSpace:Ve}},[Ve]:{primaries:t,whitePoint:n,transfer:ee,toXYZ:$u,fromXYZ:qu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ve}}}),i}var $t=$m();function Kn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Rs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ds,Za=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ds===void 0&&(ds=Mr("canvas")),ds.width=t.width,ds.height=t.height;let s=ds.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=ds}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Mr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Kn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Kn(e[n]/255)*255):e[n]=Kn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},qm=0,Is=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:qm++}),this.uuid=Jn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(hc(s[a].image)):r.push(hc(s[a]))}else r=hc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function hc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Za.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Xm=0,uc=new L,Xe=class i extends Pn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=yi,s=yi,r=Mn,a=Ai,o=un,l=Fn,c=i.DEFAULT_ANISOTROPY,h=si){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Xm++}),this.uuid=Jn(),this.name="",this.source=new Is(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Tt(0,0),this.repeat=new Tt(1,1),this.center=new Tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(uc).x}get height(){return this.source.getSize(uc).y}get depth(){return this.source.getSize(uc).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Wc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $a:t.x=t.x-Math.floor(t.x);break;case yi:t.x=t.x<0?0:1;break;case qa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $a:t.y=t.y-Math.floor(t.y);break;case yi:t.y=t.y<0?0:1;break;case qa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Xe.DEFAULT_IMAGE=null;Xe.DEFAULT_MAPPING=Wc;Xe.DEFAULT_ANISOTROPY=1;var ge=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],f=l[1],u=l[5],p=l[9],y=l[2],g=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-y)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+y)<.1&&Math.abs(p+g)<.1&&Math.abs(c+u+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,_=(u+1)/2,A=(m+1)/2,b=(h+f)/4,T=(d+y)/4,C=(p+g)/4;return x>_&&x>A?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=b/n,r=T/n):_>A?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=b/s,r=C/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=T/r,s=C/r),this.set(n,s,r,e),this}let v=Math.sqrt((g-p)*(g-p)+(d-y)*(d-y)+(f-h)*(f-h));return Math.abs(v)<.001&&(v=1),this.x=(g-p)/v,this.y=(d-y)/v,this.z=(f-h)/v,this.w=Math.acos((c+u+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this.w=zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this.w=zt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ja=class extends Pn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ge(0,0,t,e),this.scissorTest=!1,this.viewport=new ge(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new Xe(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:Mn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Is(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},In=class extends ja{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Sr=class extends Xe{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ja=class extends Xe{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Sn=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(xn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(xn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=xn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,xn):xn.fromBufferAttribute(r,a),xn.applyMatrix4(t.matrixWorld),this.expandByPoint(xn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ga.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ga.copy(n.boundingBox)),ga.applyMatrix4(t.matrixWorld),this.union(ga)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,xn),xn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(cr),ya.subVectors(this.max,cr),fs.subVectors(t.a,cr),ps.subVectors(t.b,cr),ms.subVectors(t.c,cr),ui.subVectors(ps,fs),di.subVectors(ms,ps),Bi.subVectors(fs,ms);let e=[0,-ui.z,ui.y,0,-di.z,di.y,0,-Bi.z,Bi.y,ui.z,0,-ui.x,di.z,0,-di.x,Bi.z,0,-Bi.x,-ui.y,ui.x,0,-di.y,di.x,0,-Bi.y,Bi.x,0];return!dc(e,fs,ps,ms,ya)||(e=[1,0,0,0,1,0,0,0,1],!dc(e,fs,ps,ms,ya))?!1:(xa.crossVectors(ui,di),e=[xa.x,xa.y,xa.z],dc(e,fs,ps,ms,ya))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,xn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(xn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:($n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),$n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),$n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),$n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),$n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),$n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),$n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),$n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints($n),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},$n=[new L,new L,new L,new L,new L,new L,new L,new L],xn=new L,ga=new Sn,fs=new L,ps=new L,ms=new L,ui=new L,di=new L,Bi=new L,cr=new L,ya=new L,xa=new L,zi=new L;function dc(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){zi.fromArray(i,r);let o=s.x*Math.abs(zi.x)+s.y*Math.abs(zi.y)+s.z*Math.abs(zi.z),l=t.dot(zi),c=e.dot(zi),h=n.dot(zi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ym=new Sn,hr=new L,fc=new L,_i=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Ym.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;hr.subVectors(t,this.center);let e=hr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(hr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(fc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(hr.copy(t.center).add(fc)),this.expandByPoint(hr.copy(t.center).sub(fc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},qn=new L,pc=new L,_a=new L,fi=new L,mc=new L,va=new L,gc=new L,ti=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,qn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=qn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(qn.copy(this.origin).addScaledVector(this.direction,e),qn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){pc.copy(t).add(e).multiplyScalar(.5),_a.copy(e).sub(t).normalize(),fi.copy(this.origin).sub(pc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(_a),o=fi.dot(this.direction),l=-fi.dot(_a),c=fi.lengthSq(),h=Math.abs(1-a*a),d,f,u,p;if(h>0)if(d=a*l-o,f=a*o-l,p=r*h,d>=0)if(f>=-p)if(f<=p){let y=1/h;d*=y,f*=y,u=d*(d+a*f+2*o)+f*(a*d+f+2*l)+c}else f=r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;else f<=-p?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c):f<=p?(d=0,f=Math.min(Math.max(-r,-l),r),u=f*(f+2*l)+c):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(pc).addScaledVector(_a,f),u}intersectSphere(t,e){qn.subVectors(t.center,this.origin);let n=qn.dot(this.direction),s=qn.dot(qn)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-f.z)*d,l=(t.max.z-f.z)*d):(o=(t.max.z-f.z)*d,l=(t.min.z-f.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,qn)!==null}intersectTriangle(t,e,n,s,r){mc.subVectors(e,t),va.subVectors(n,t),gc.crossVectors(mc,va);let a=this.direction.dot(gc),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;fi.subVectors(this.origin,t);let l=o*this.direction.dot(va.crossVectors(fi,va));if(l<0)return null;let c=o*this.direction.dot(mc.cross(fi));if(c<0||l+c>a)return null;let h=-o*fi.dot(gc);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},he=class i{constructor(t,e,n,s,r,a,o,l,c,h,d,f,u,p,y,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,d,f,u,p,y,g)}set(t,e,n,s,r,a,o,l,c,h,d,f,u,p,y,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=f,m[3]=u,m[7]=p,m[11]=y,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/gs.setFromMatrixColumn(t,0).length(),r=1/gs.setFromMatrixColumn(t,1).length(),a=1/gs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let f=a*h,u=a*d,p=o*h,y=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=u+p*c,e[5]=f-y*c,e[9]=-o*l,e[2]=y-f*c,e[6]=p+u*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,u=l*d,p=c*h,y=c*d;e[0]=f+y*o,e[4]=p*o-u,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=u*o-p,e[6]=y+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,u=l*d,p=c*h,y=c*d;e[0]=f-y*o,e[4]=-a*d,e[8]=p+u*o,e[1]=u+p*o,e[5]=a*h,e[9]=y-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,u=a*d,p=o*h,y=o*d;e[0]=l*h,e[4]=p*c-u,e[8]=f*c+y,e[1]=l*d,e[5]=y*c+f,e[9]=u*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,u=a*c,p=o*l,y=o*c;e[0]=l*h,e[4]=y-f*d,e[8]=p*d+u,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=u*d+p,e[10]=f-y*d}else if(t.order==="XZY"){let f=a*l,u=a*c,p=o*l,y=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=f*d+y,e[5]=a*h,e[9]=u*d-p,e[2]=p*d-u,e[6]=o*h,e[10]=y*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Zm,t,jm)}lookAt(t,e,n){let s=this.elements;return Ke.subVectors(t,e),Ke.lengthSq()===0&&(Ke.z=1),Ke.normalize(),pi.crossVectors(n,Ke),pi.lengthSq()===0&&(Math.abs(n.z)===1?Ke.x+=1e-4:Ke.z+=1e-4,Ke.normalize(),pi.crossVectors(n,Ke)),pi.normalize(),ba.crossVectors(Ke,pi),s[0]=pi.x,s[4]=ba.x,s[8]=Ke.x,s[1]=pi.y,s[5]=ba.y,s[9]=Ke.y,s[2]=pi.z,s[6]=ba.z,s[10]=Ke.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],f=n[9],u=n[13],p=n[2],y=n[6],g=n[10],m=n[14],v=n[3],x=n[7],_=n[11],A=n[15],b=s[0],T=s[4],C=s[8],E=s[12],S=s[1],P=s[5],z=s[9],F=s[13],V=s[2],Z=s[6],W=s[10],tt=s[14],H=s[3],ct=s[7],ft=s[11],Et=s[15];return r[0]=a*b+o*S+l*V+c*H,r[4]=a*T+o*P+l*Z+c*ct,r[8]=a*C+o*z+l*W+c*ft,r[12]=a*E+o*F+l*tt+c*Et,r[1]=h*b+d*S+f*V+u*H,r[5]=h*T+d*P+f*Z+u*ct,r[9]=h*C+d*z+f*W+u*ft,r[13]=h*E+d*F+f*tt+u*Et,r[2]=p*b+y*S+g*V+m*H,r[6]=p*T+y*P+g*Z+m*ct,r[10]=p*C+y*z+g*W+m*ft,r[14]=p*E+y*F+g*tt+m*Et,r[3]=v*b+x*S+_*V+A*H,r[7]=v*T+x*P+_*Z+A*ct,r[11]=v*C+x*z+_*W+A*ft,r[15]=v*E+x*F+_*tt+A*Et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],f=t[10],u=t[14],p=t[3],y=t[7],g=t[11],m=t[15];return p*(+r*l*d-s*c*d-r*o*f+n*c*f+s*o*u-n*l*u)+y*(+e*l*u-e*c*f+r*a*f-s*a*u+s*c*h-r*l*h)+g*(+e*c*d-e*o*u-r*a*d+n*a*u+r*o*h-n*c*h)+m*(-s*o*h-e*l*d+e*o*f+s*a*d-n*a*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],f=t[10],u=t[11],p=t[12],y=t[13],g=t[14],m=t[15],v=d*g*c-y*f*c+y*l*u-o*g*u-d*l*m+o*f*m,x=p*f*c-h*g*c-p*l*u+a*g*u+h*l*m-a*f*m,_=h*y*c-p*d*c+p*o*u-a*y*u-h*o*m+a*d*m,A=p*d*l-h*y*l-p*o*f+a*y*f+h*o*g-a*d*g,b=e*v+n*x+s*_+r*A;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/b;return t[0]=v*T,t[1]=(y*f*r-d*g*r-y*s*u+n*g*u+d*s*m-n*f*m)*T,t[2]=(o*g*r-y*l*r+y*s*c-n*g*c-o*s*m+n*l*m)*T,t[3]=(d*l*r-o*f*r-d*s*c+n*f*c+o*s*u-n*l*u)*T,t[4]=x*T,t[5]=(h*g*r-p*f*r+p*s*u-e*g*u-h*s*m+e*f*m)*T,t[6]=(p*l*r-a*g*r-p*s*c+e*g*c+a*s*m-e*l*m)*T,t[7]=(a*f*r-h*l*r+h*s*c-e*f*c-a*s*u+e*l*u)*T,t[8]=_*T,t[9]=(p*d*r-h*y*r-p*n*u+e*y*u+h*n*m-e*d*m)*T,t[10]=(a*y*r-p*o*r+p*n*c-e*y*c-a*n*m+e*o*m)*T,t[11]=(h*o*r-a*d*r-h*n*c+e*d*c+a*n*u-e*o*u)*T,t[12]=A*T,t[13]=(h*y*s-p*d*s+p*n*f-e*y*f-h*n*g+e*d*g)*T,t[14]=(p*o*s-a*y*s-p*n*l+e*y*l+a*n*g-e*o*g)*T,t[15]=(a*d*s-h*o*s+h*n*l-e*d*l-a*n*f+e*o*f)*T,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,f=r*c,u=r*h,p=r*d,y=a*h,g=a*d,m=o*d,v=l*c,x=l*h,_=l*d,A=n.x,b=n.y,T=n.z;return s[0]=(1-(y+m))*A,s[1]=(u+_)*A,s[2]=(p-x)*A,s[3]=0,s[4]=(u-_)*b,s[5]=(1-(f+m))*b,s[6]=(g+v)*b,s[7]=0,s[8]=(p+x)*T,s[9]=(g-v)*T,s[10]=(1-(f+y))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=gs.set(s[0],s[1],s[2]).length(),a=gs.set(s[4],s[5],s[6]).length(),o=gs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],_n.copy(this);let c=1/r,h=1/a,d=1/o;return _n.elements[0]*=c,_n.elements[1]*=c,_n.elements[2]*=c,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=d,_n.elements[9]*=d,_n.elements[10]*=d,e.setFromRotationMatrix(_n),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Cn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s),u,p;if(o===Cn)u=-(a+r)/(a-r),p=-2*a*r/(a-r);else if(o===br)u=-a/(a-r),p=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=u,l[14]=p,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Cn){let l=this.elements,c=1/(e-t),h=1/(n-s),d=1/(a-r),f=(e+t)*c,u=(n+s)*h,p,y;if(o===Cn)p=(a+r)*d,y=-2*d;else if(o===br)p=r*d,y=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-u,l[2]=0,l[6]=0,l[10]=y,l[14]=-p,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},gs=new L,_n=new he,Zm=new L(0,0,0),jm=new L(1,1,1),pi=new L,ba=new L,Ke=new L,Xu=new he,Yu=new cn,Ln=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-zt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(zt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-zt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(zt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Xu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Xu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Yu.setFromEuler(this),this.setFromQuaternion(Yu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ln.DEFAULT_ORDER="XYZ";var Ls=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Jm=0,Zu=new L,ys=new cn,Xn=new he,Ma=new L,ur=new L,Km=new L,Qm=new cn,ju=new L(1,0,0),Ju=new L(0,1,0),Ku=new L(0,0,1),Qu={type:"added"},tg={type:"removed"},xs={type:"childadded",child:null},yc={type:"childremoved",child:null},Fe=class i extends Pn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jm++}),this.uuid=Jn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new L,e=new Ln,n=new cn,s=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new he},normalMatrix:{value:new Ft}}),this.matrix=new he,this.matrixWorld=new he,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ls,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ys.setFromAxisAngle(t,e),this.quaternion.multiply(ys),this}rotateOnWorldAxis(t,e){return ys.setFromAxisAngle(t,e),this.quaternion.premultiply(ys),this}rotateX(t){return this.rotateOnAxis(ju,t)}rotateY(t){return this.rotateOnAxis(Ju,t)}rotateZ(t){return this.rotateOnAxis(Ku,t)}translateOnAxis(t,e){return Zu.copy(t).applyQuaternion(this.quaternion),this.position.add(Zu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ju,t)}translateY(t){return this.translateOnAxis(Ju,t)}translateZ(t){return this.translateOnAxis(Ku,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ma.copy(t):Ma.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xn.lookAt(ur,Ma,this.up):Xn.lookAt(Ma,ur,this.up),this.quaternion.setFromRotationMatrix(Xn),s&&(Xn.extractRotation(s.matrixWorld),ys.setFromRotationMatrix(Xn),this.quaternion.premultiply(ys.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Qu),xs.child=t,this.dispatchEvent(xs),xs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(tg),yc.child=t,this.dispatchEvent(yc),yc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Qu),xs.child=t,this.dispatchEvent(xs),xs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ur,t,Km),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ur,Qm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),f=a(t.skeletons),u=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),u.length>0&&(n.animations=u),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Fe.DEFAULT_UP=new L(0,1,0);Fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var vn=new L,Yn=new L,xc=new L,Zn=new L,_s=new L,vs=new L,td=new L,_c=new L,vc=new L,bc=new L,Mc=new ge,Sc=new ge,wc=new ge,jn=class i{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),vn.subVectors(t,e),s.cross(vn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){vn.subVectors(s,e),Yn.subVectors(n,e),xc.subVectors(t,e);let a=vn.dot(vn),o=vn.dot(Yn),l=vn.dot(xc),c=Yn.dot(Yn),h=Yn.dot(xc),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let f=1/d,u=(c*l-o*h)*f,p=(a*h-o*l)*f;return r.set(1-u-p,p,u)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Zn)===null?!1:Zn.x>=0&&Zn.y>=0&&Zn.x+Zn.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Zn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Zn.x),l.addScaledVector(a,Zn.y),l.addScaledVector(o,Zn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return Mc.setScalar(0),Sc.setScalar(0),wc.setScalar(0),Mc.fromBufferAttribute(t,e),Sc.fromBufferAttribute(t,n),wc.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Mc,r.x),a.addScaledVector(Sc,r.y),a.addScaledVector(wc,r.z),a}static isFrontFacing(t,e,n,s){return vn.subVectors(n,e),Yn.subVectors(t,e),vn.cross(Yn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return vn.subVectors(this.c,this.b),Yn.subVectors(this.a,this.b),vn.cross(Yn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;_s.subVectors(s,n),vs.subVectors(r,n),_c.subVectors(t,n);let l=_s.dot(_c),c=vs.dot(_c);if(l<=0&&c<=0)return e.copy(n);vc.subVectors(t,s);let h=_s.dot(vc),d=vs.dot(vc);if(h>=0&&d<=h)return e.copy(s);let f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(_s,a);bc.subVectors(t,r);let u=_s.dot(bc),p=vs.dot(bc);if(p>=0&&u<=p)return e.copy(r);let y=u*c-l*p;if(y<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(vs,o);let g=h*p-u*d;if(g<=0&&d-h>=0&&u-p>=0)return td.subVectors(r,s),o=(d-h)/(d-h+(u-p)),e.copy(s).addScaledVector(td,o);let m=1/(g+y+f);return a=y*m,o=f*m,e.copy(n).addScaledVector(_s,a).addScaledVector(vs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},hf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mi={h:0,s:0,l:0},Sa={h:0,s:0,l:0};function Ec(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ht=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ve){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,$t.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=$t.workingColorSpace){return this.r=t,this.g=e,this.b=n,$t.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=$t.workingColorSpace){if(t=nh(t,1),e=zt(e,0,1),n=zt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Ec(a,r,t+1/3),this.g=Ec(a,r,t),this.b=Ec(a,r,t-1/3)}return $t.colorSpaceToWorking(this,s),this}setStyle(t,e=Ve){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ve){let n=hf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Kn(t.r),this.g=Kn(t.g),this.b=Kn(t.b),this}copyLinearToSRGB(t){return this.r=Rs(t.r),this.g=Rs(t.g),this.b=Rs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ve){return $t.workingToColorSpace(De.copy(this),t),Math.round(zt(De.r*255,0,255))*65536+Math.round(zt(De.g*255,0,255))*256+Math.round(zt(De.b*255,0,255))}getHexString(t=Ve){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=$t.workingColorSpace){$t.workingToColorSpace(De.copy(this),e);let n=De.r,s=De.g,r=De.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=$t.workingColorSpace){return $t.workingToColorSpace(De.copy(this),e),t.r=De.r,t.g=De.g,t.b=De.b,t}getStyle(t=Ve){$t.workingToColorSpace(De.copy(this),t);let e=De.r,n=De.g,s=De.b;return t!==Ve?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(mi),this.setHSL(mi.h+t,mi.s+e,mi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(mi),t.getHSL(Sa);let n=xr(mi.h,Sa.h,e),s=xr(mi.s,Sa.s,e),r=xr(mi.l,Sa.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},De=new Ht;Ht.NAMES=hf;var eg=0,Dn=class extends Pn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=Jn(),this.name="",this.type="Material",this.blending=Wi,this.side=Qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ga,this.blendDst=Wa,this.blendEquation=xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ht(0,0,0),this.blendAlpha=0,this.depthFunc=$i,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Nc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Gi,this.stencilZFail=Gi,this.stencilZPass=Gi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Wi&&(n.blending=this.blending),this.side!==Qn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ga&&(n.blendSrc=this.blendSrc),this.blendDst!==Wa&&(n.blendDst=this.blendDst),this.blendEquation!==xi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==$i&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Nc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Gi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Gi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Gi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},wn=class extends Dn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ht(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ln,this.combine=Gc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var be=new L,wa=new Tt,ng=0,Me=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ng++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ya,this.updateRanges=[],this.gpuType=On,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)wa.fromBufferAttribute(this,e),wa.applyMatrix3(t),this.setXY(e,wa.x,wa.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyMatrix3(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyMatrix4(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyNormalMatrix(t),this.setXYZ(e,be.x,be.y,be.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.transformDirection(t),this.setXYZ(e,be.x,be.y,be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=bn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=te(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=bn(e,this.array)),e}setX(t,e){return this.normalized&&(e=te(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=bn(e,this.array)),e}setY(t,e){return this.normalized&&(e=te(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=bn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=te(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=bn(e,this.array)),e}setW(t,e){return this.normalized&&(e=te(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=te(e,this.array),n=te(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=te(e,this.array),n=te(n,this.array),s=te(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=te(e,this.array),n=te(n,this.array),s=te(s,this.array),r=te(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ya&&(t.usage=this.usage),t}};var wr=class extends Me{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Er=class extends Me{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var _e=class extends Me{constructor(t,e,n){super(new Float32Array(t),e,n)}},ig=0,an=new he,Tc=new Fe,bs=new L,Qe=new Sn,dr=new Sn,Ae=new L,pe=class i extends Pn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ig++}),this.uuid=Jn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(sh(t)?Er:wr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ft().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return an.makeRotationFromQuaternion(t),this.applyMatrix4(an),this}rotateX(t){return an.makeRotationX(t),this.applyMatrix4(an),this}rotateY(t){return an.makeRotationY(t),this.applyMatrix4(an),this}rotateZ(t){return an.makeRotationZ(t),this.applyMatrix4(an),this}translate(t,e,n){return an.makeTranslation(t,e,n),this.applyMatrix4(an),this}scale(t,e,n){return an.makeScale(t,e,n),this.applyMatrix4(an),this}lookAt(t){return Tc.lookAt(t),Tc.updateMatrix(),this.applyMatrix4(Tc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(bs).negate(),this.translate(bs.x,bs.y,bs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new _e(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Sn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Qe.setFromBufferAttribute(r),this.morphTargetsRelative?(Ae.addVectors(this.boundingBox.min,Qe.min),this.boundingBox.expandByPoint(Ae),Ae.addVectors(this.boundingBox.max,Qe.max),this.boundingBox.expandByPoint(Ae)):(this.boundingBox.expandByPoint(Qe.min),this.boundingBox.expandByPoint(Qe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _i);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(Qe.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];dr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ae.addVectors(Qe.min,dr.min),Qe.expandByPoint(Ae),Ae.addVectors(Qe.max,dr.max),Qe.expandByPoint(Ae)):(Qe.expandByPoint(dr.min),Qe.expandByPoint(dr.max))}Qe.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ae.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ae));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ae.fromBufferAttribute(o,c),l&&(bs.fromBufferAttribute(t,c),Ae.add(bs)),s=Math.max(s,n.distanceToSquared(Ae))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Me(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<n.count;C++)o[C]=new L,l[C]=new L;let c=new L,h=new L,d=new L,f=new Tt,u=new Tt,p=new Tt,y=new L,g=new L;function m(C,E,S){c.fromBufferAttribute(n,C),h.fromBufferAttribute(n,E),d.fromBufferAttribute(n,S),f.fromBufferAttribute(r,C),u.fromBufferAttribute(r,E),p.fromBufferAttribute(r,S),h.sub(c),d.sub(c),u.sub(f),p.sub(f);let P=1/(u.x*p.y-p.x*u.y);isFinite(P)&&(y.copy(h).multiplyScalar(p.y).addScaledVector(d,-u.y).multiplyScalar(P),g.copy(d).multiplyScalar(u.x).addScaledVector(h,-p.x).multiplyScalar(P),o[C].add(y),o[E].add(y),o[S].add(y),l[C].add(g),l[E].add(g),l[S].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let C=0,E=v.length;C<E;++C){let S=v[C],P=S.start,z=S.count;for(let F=P,V=P+z;F<V;F+=3)m(t.getX(F+0),t.getX(F+1),t.getX(F+2))}let x=new L,_=new L,A=new L,b=new L;function T(C){A.fromBufferAttribute(s,C),b.copy(A);let E=o[C];x.copy(E),x.sub(A.multiplyScalar(A.dot(E))).normalize(),_.crossVectors(b,E);let P=_.dot(l[C])<0?-1:1;a.setXYZW(C,x.x,x.y,x.z,P)}for(let C=0,E=v.length;C<E;++C){let S=v[C],P=S.start,z=S.count;for(let F=P,V=P+z;F<V;F+=3)T(t.getX(F+0)),T(t.getX(F+1)),T(t.getX(F+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Me(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,u=n.count;f<u;f++)n.setXYZ(f,0,0,0);let s=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,d=new L;if(t)for(let f=0,u=t.count;f<u;f+=3){let p=t.getX(f+0),y=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,g),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,u=e.count;f<u;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ae.fromBufferAttribute(t,e),Ae.normalize(),t.setXYZ(e,Ae.x,Ae.y,Ae.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,d=o.normalized,f=new c.constructor(l.length*h),u=0,p=0;for(let y=0,g=l.length;y<g;y++){o.isInterleavedBufferAttribute?u=l[y]*o.data.stride+o.offset:u=l[y]*h;for(let m=0;m<h;m++)f[p++]=c[u++]}return new Me(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let f=c[h],u=t(f,n);l.push(u)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){let u=c[d];h.push(u.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let f=0,u=d.length;f<u;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},ed=new he,Hi=new ti,Ea=new _i,nd=new L,Ta=new L,Aa=new L,Ra=new L,Ac=new L,Ca=new L,id=new L,Pa=new L,Re=class extends Fe{constructor(t=new pe,e=new wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Ca.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],d=r[l];h!==0&&(Ac.fromBufferAttribute(d,t),a?Ca.addScaledVector(Ac,h):Ca.addScaledVector(Ac.sub(e),h))}e.add(Ca)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ea.copy(n.boundingSphere),Ea.applyMatrix4(r),Hi.copy(t.ray).recast(t.near),!(Ea.containsPoint(Hi.origin)===!1&&(Hi.intersectSphere(Ea,nd)===null||Hi.origin.distanceToSquared(nd)>(t.far-t.near)**2))&&(ed.copy(r).invert(),Hi.copy(t.ray).applyMatrix4(ed),!(n.boundingBox!==null&&Hi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Hi)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,y=f.length;p<y;p++){let g=f[p],m=a[g.materialIndex],v=Math.max(g.start,u.start),x=Math.min(o.count,Math.min(g.start+g.count,u.start+u.count));for(let _=v,A=x;_<A;_+=3){let b=o.getX(_),T=o.getX(_+1),C=o.getX(_+2);s=Ia(this,m,t,n,c,h,d,b,T,C),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,u.start),y=Math.min(o.count,u.start+u.count);for(let g=p,m=y;g<m;g+=3){let v=o.getX(g),x=o.getX(g+1),_=o.getX(g+2);s=Ia(this,a,t,n,c,h,d,v,x,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,y=f.length;p<y;p++){let g=f[p],m=a[g.materialIndex],v=Math.max(g.start,u.start),x=Math.min(l.count,Math.min(g.start+g.count,u.start+u.count));for(let _=v,A=x;_<A;_+=3){let b=_,T=_+1,C=_+2;s=Ia(this,m,t,n,c,h,d,b,T,C),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,u.start),y=Math.min(l.count,u.start+u.count);for(let g=p,m=y;g<m;g+=3){let v=g,x=g+1,_=g+2;s=Ia(this,a,t,n,c,h,d,v,x,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function sg(i,t,e,n,s,r,a,o){let l;if(t.side===Ge?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Qn,o),l===null)return null;Pa.copy(o),Pa.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Pa);return c<e.near||c>e.far?null:{distance:c,point:Pa.clone(),object:i}}function Ia(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Ta),i.getVertexPosition(l,Aa),i.getVertexPosition(c,Ra);let h=sg(i,t,e,n,Ta,Aa,Ra,id);if(h){let d=new L;jn.getBarycoord(id,Ta,Aa,Ra,d),s&&(h.uv=jn.getInterpolatedAttribute(s,o,l,c,d,new Tt)),r&&(h.uv1=jn.getInterpolatedAttribute(r,o,l,c,d,new Tt)),a&&(h.normal=jn.getInterpolatedAttribute(a,o,l,c,d,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new L,materialIndex:0};jn.getNormal(Ta,Aa,Ra,f.normal),h.face=f,h.barycoord=d}return h}var vi=class i extends pe{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],f=0,u=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,s,a,2),p("x","z","y",1,-1,t,n,-e,s,a,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new _e(c,3)),this.setAttribute("normal",new _e(h,3)),this.setAttribute("uv",new _e(d,2));function p(y,g,m,v,x,_,A,b,T,C,E){let S=_/T,P=A/C,z=_/2,F=A/2,V=b/2,Z=T+1,W=C+1,tt=0,H=0,ct=new L;for(let ft=0;ft<W;ft++){let Et=ft*P-F;for(let Vt=0;Vt<Z;Vt++){let ie=Vt*S-z;ct[y]=ie*v,ct[g]=Et*x,ct[m]=V,c.push(ct.x,ct.y,ct.z),ct[y]=0,ct[g]=0,ct[m]=b>0?1:-1,h.push(ct.x,ct.y,ct.z),d.push(Vt/T),d.push(1-ft/C),tt+=1}}for(let ft=0;ft<C;ft++)for(let Et=0;Et<T;Et++){let Vt=f+Et+Z*ft,ie=f+Et+Z*(ft+1),q=f+(Et+1)+Z*(ft+1),nt=f+(Et+1)+Z*ft;l.push(Vt,ie,nt),l.push(ie,q,nt),H+=6}o.addGroup(u,H,E),u+=H,f+=tt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Qi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Oe(i){let t={};for(let e=0;e<i.length;e++){let n=Qi(i[e]);for(let s in n)t[s]=n[s]}return t}function rg(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function rh(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:$t.workingColorSpace}var uf={clone:Qi,merge:Oe},ag=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,og=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,En=class extends Dn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ag,this.fragmentShader=og,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Qi(t.uniforms),this.uniformsGroups=rg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Tr=class extends Fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new he,this.projectionMatrix=new he,this.projectionMatrixInverse=new he,this.coordinateSystem=Cn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},gi=new L,sd=new Tt,rd=new Tt,Ue=class extends Tr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ps*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(yr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ps*2*Math.atan(Math.tan(yr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gi.x,gi.y).multiplyScalar(-t/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gi.x,gi.y).multiplyScalar(-t/gi.z)}getViewSize(t,e){return this.getViewBounds(t,sd,rd),e.subVectors(rd,sd)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(yr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ms=-90,Ss=1,Ka=class extends Fe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ue(Ms,Ss,t,e);s.layers=this.layers,this.add(s);let r=new Ue(Ms,Ss,t,e);r.layers=this.layers,this.add(r);let a=new Ue(Ms,Ss,t,e);a.layers=this.layers,this.add(a);let o=new Ue(Ms,Ss,t,e);o.layers=this.layers,this.add(o);let l=new Ue(Ms,Ss,t,e);l.layers=this.layers,this.add(l);let c=new Ue(Ms,Ss,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===br)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=y,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(d,f,u),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ar=class extends Xe{constructor(t=[],e=Ji,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Qa=class extends In{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Ar(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new vi(5,5,5),r=new En({name:"CubemapFromEquirect",uniforms:Qi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ge,blending:ni});r.uniforms.tEquirect.value=e;let a=new Re(s,r),o=e.minFilter;return e.minFilter===Ai&&(e.minFilter=Mn),new Ka(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},on=class extends Fe{constructor(){super(),this.isGroup=!0,this.type="Group"}},lg={type:"move"},Ds=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new on,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new on,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new on,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let g=e.getJointPose(y,n),m=this._getHandJoint(c,y);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),u=.02,p=.005;c.inputState.pinching&&f>u+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=u-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lg)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new on;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}};var Rr=class extends Fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ln,this.environmentIntensity=1,this.environmentRotation=new Ln,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},to=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ya,this.updateRanges=[],this.version=0,this.uuid=Jn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Jn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Jn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},He=new L,Cr=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyMatrix4(t),this.setXYZ(e,He.x,He.y,He.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyNormalMatrix(t),this.setXYZ(e,He.x,He.y,He.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.transformDirection(t),this.setXYZ(e,He.x,He.y,He.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=bn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=te(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=te(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=te(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=te(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=te(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=bn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=bn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=bn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=bn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=te(e,this.array),n=te(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=te(e,this.array),n=te(n,this.array),s=te(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=te(e,this.array),n=te(n,this.array),s=te(s,this.array),r=te(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Me(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Us=class extends Dn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ht(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ws,fr=new L,Es=new L,Ts=new L,As=new Tt,pr=new Tt,df=new he,La=new L,mr=new L,Da=new L,ad=new Tt,Rc=new Tt,od=new Tt,Pr=class extends Fe{constructor(t=new Us){if(super(),this.isSprite=!0,this.type="Sprite",ws===void 0){ws=new pe;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new to(e,5);ws.setIndex([0,1,2,0,2,3]),ws.setAttribute("position",new Cr(n,3,0,!1)),ws.setAttribute("uv",new Cr(n,2,3,!1))}this.geometry=ws,this.material=t,this.center=new Tt(.5,.5),this.count=1}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Es.setFromMatrixScale(this.matrixWorld),df.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ts.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Es.multiplyScalar(-Ts.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Ua(La.set(-.5,-.5,0),Ts,a,Es,s,r),Ua(mr.set(.5,-.5,0),Ts,a,Es,s,r),Ua(Da.set(.5,.5,0),Ts,a,Es,s,r),ad.set(0,0),Rc.set(1,0),od.set(1,1);let o=t.ray.intersectTriangle(La,mr,Da,!1,fr);if(o===null&&(Ua(mr.set(-.5,.5,0),Ts,a,Es,s,r),Rc.set(0,1),o=t.ray.intersectTriangle(La,Da,mr,!1,fr),o===null))return;let l=t.ray.origin.distanceTo(fr);l<t.near||l>t.far||e.push({distance:l,point:fr.clone(),uv:jn.getInterpolation(fr,La,mr,Da,ad,Rc,od,new Tt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function Ua(i,t,e,n,s,r){As.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(pr.x=r*As.x-s*As.y,pr.y=s*As.x+r*As.y):pr.copy(As),i.copy(t),i.x+=pr.x,i.y+=pr.y,i.applyMatrix4(df)}var Cc=new L,cg=new L,hg=new Ft,Ne=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Cc.subVectors(n,e).cross(cg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Cc),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||hg.getNormalMatrix(t),s=this.coplanarPoint(Cc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Vi=new _i,Na=new L,Ir=class{constructor(t=new Ne,e=new Ne,n=new Ne,s=new Ne,r=new Ne,a=new Ne){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Cn){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],d=s[6],f=s[7],u=s[8],p=s[9],y=s[10],g=s[11],m=s[12],v=s[13],x=s[14],_=s[15];if(n[0].setComponents(l-r,f-c,g-u,_-m).normalize(),n[1].setComponents(l+r,f+c,g+u,_+m).normalize(),n[2].setComponents(l+a,f+h,g+p,_+v).normalize(),n[3].setComponents(l-a,f-h,g-p,_-v).normalize(),n[4].setComponents(l-o,f-d,g-y,_-x).normalize(),e===Cn)n[5].setComponents(l+o,f+d,g+y,_+x).normalize();else if(e===br)n[5].setComponents(o,d,y,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Vi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Vi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Vi)}intersectsSprite(t){return Vi.center.set(0,0,0),Vi.radius=.7071067811865476,Vi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Vi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Na.x=s.normal.x>0?t.max.x:t.min.x,Na.y=s.normal.y>0?t.max.y:t.min.y,Na.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Na)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Un=class extends Dn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ht(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},eo=new L,no=new L,ld=new he,gr=new ti,Fa=new _i,Pc=new L,cd=new L,Yi=class extends Fe{constructor(t=new pe,e=new Un){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)eo.fromBufferAttribute(e,s-1),no.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=eo.distanceTo(no);t.setAttribute("lineDistance",new _e(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Fa.copy(n.boundingSphere),Fa.applyMatrix4(s),Fa.radius+=r,t.ray.intersectsSphere(Fa)===!1)return;ld.copy(s).invert(),gr.copy(t.ray).applyMatrix4(ld);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let y=u,g=p-1;y<g;y+=c){let m=h.getX(y),v=h.getX(y+1),x=Oa(this,t,gr,l,m,v,y);x&&e.push(x)}if(this.isLineLoop){let y=h.getX(p-1),g=h.getX(u),m=Oa(this,t,gr,l,y,g,p-1);m&&e.push(m)}}else{let u=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let y=u,g=p-1;y<g;y+=c){let m=Oa(this,t,gr,l,y,y+1,y);m&&e.push(m)}if(this.isLineLoop){let y=Oa(this,t,gr,l,p-1,u,p-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Oa(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(eo.fromBufferAttribute(o,s),no.fromBufferAttribute(o,r),e.distanceSqToSegment(eo,no,Pc,cd)>n)return;Pc.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Pc);if(!(c<t.near||c>t.far))return{distance:c,point:cd.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var hd=new L,ud=new L,bi=class extends Yi{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)hd.fromBufferAttribute(e,s),ud.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+hd.distanceTo(ud);t.setAttribute("lineDistance",new _e(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ei=class extends Dn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ht(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},dd=new he,Fc=new ti,ka=new _i,Ba=new L,Mi=class extends Fe{constructor(t=new pe,e=new ei){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ka.copy(n.boundingSphere),ka.applyMatrix4(s),ka.radius+=r,t.ray.intersectsSphere(ka)===!1)return;dd.copy(s).invert(),Fc.copy(t.ray).applyMatrix4(dd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),u=Math.min(c.count,a.start+a.count);for(let p=f,y=u;p<y;p++){let g=c.getX(p);Ba.fromBufferAttribute(d,g),fd(Ba,g,l,s,t,e,this)}}else{let f=Math.max(0,a.start),u=Math.min(d.count,a.start+a.count);for(let p=f,y=u;p<y;p++)Ba.fromBufferAttribute(d,p),fd(Ba,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function fd(i,t,e,n,s,r,a){let o=Fc.distanceSqToPoint(i);if(o<e){let l=new L;Fc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Ns=class extends Xe{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Lr=class extends Xe{constructor(t,e,n=Ri,s,r,a,o=ln,l=ln,c,h=Cs,d=1){if(h!==Cs&&h!==Vs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:d};super(f,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Is(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}};var io=class i extends pe{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],f=[],u=[],p=0,y=[],g=n/2,m=0;v(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new _e(d,3)),this.setAttribute("normal",new _e(f,3)),this.setAttribute("uv",new _e(u,2));function v(){let _=new L,A=new L,b=0,T=(e-t)/n;for(let C=0;C<=r;C++){let E=[],S=C/r,P=S*(e-t)+t;for(let z=0;z<=s;z++){let F=z/s,V=F*l+o,Z=Math.sin(V),W=Math.cos(V);A.x=P*Z,A.y=-S*n+g,A.z=P*W,d.push(A.x,A.y,A.z),_.set(Z,T,W).normalize(),f.push(_.x,_.y,_.z),u.push(F,1-S),E.push(p++)}y.push(E)}for(let C=0;C<s;C++)for(let E=0;E<r;E++){let S=y[E][C],P=y[E+1][C],z=y[E+1][C+1],F=y[E][C+1];(t>0||E!==0)&&(h.push(S,P,F),b+=3),(e>0||E!==r-1)&&(h.push(P,z,F),b+=3)}c.addGroup(m,b,0),m+=b}function x(_){let A=p,b=new Tt,T=new L,C=0,E=_===!0?t:e,S=_===!0?1:-1;for(let z=1;z<=s;z++)d.push(0,g*S,0),f.push(0,S,0),u.push(.5,.5),p++;let P=p;for(let z=0;z<=s;z++){let V=z/s*l+o,Z=Math.cos(V),W=Math.sin(V);T.x=E*W,T.y=g*S,T.z=E*Z,d.push(T.x,T.y,T.z),f.push(0,S,0),b.x=Z*.5+.5,b.y=W*.5*S+.5,u.push(b.x,b.y),p++}for(let z=0;z<s;z++){let F=A+z,V=P+z;_===!0?h.push(V,V+1,F):h.push(V+1,V,F),C+=3}c.addGroup(m,C,_===!0?1:2),m+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Zi=class i extends io{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Dr=class i extends pe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=t/o,f=e/l,u=[],p=[],y=[],g=[];for(let m=0;m<h;m++){let v=m*f-a;for(let x=0;x<c;x++){let _=x*d-r;p.push(_,-v,0),y.push(0,0,1),g.push(x/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<o;v++){let x=v+c*m,_=v+c*(m+1),A=v+1+c*(m+1),b=v+1+c*m;u.push(x,_,b),u.push(_,A,b)}this.setIndex(u),this.setAttribute("position",new _e(p,3)),this.setAttribute("normal",new _e(y,3)),this.setAttribute("uv",new _e(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Ur=class i extends pe{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],d=t,f=(e-t)/s,u=new L,p=new Tt;for(let y=0;y<=s;y++){for(let g=0;g<=n;g++){let m=r+g/n*a;u.x=d*Math.cos(m),u.y=d*Math.sin(m),l.push(u.x,u.y,u.z),c.push(0,0,1),p.x=(u.x/e+1)/2,p.y=(u.y/e+1)/2,h.push(p.x,p.y)}d+=f}for(let y=0;y<s;y++){let g=y*(n+1);for(let m=0;m<n;m++){let v=m+g,x=v,_=v+n+1,A=v+n+2,b=v+1;o.push(x,_,b),o.push(_,A,b)}}this.setIndex(o),this.setAttribute("position",new _e(l,3)),this.setAttribute("normal",new _e(c,3)),this.setAttribute("uv",new _e(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var so=class extends Dn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Yd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ro=class extends Dn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};var Nr=class extends Un{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function za(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ug(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var ji=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ao=class extends ji{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Lc,endingEnd:Lc}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Dc:r=t,o=2*e-n;break;case Uc:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Dc:a=t,l=2*n-e;break;case Uc:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,u=this._weightNext,p=(n-e)/(s-e),y=p*p,g=y*p,m=-f*g+2*f*y-f*p,v=(1+f)*g+(-1.5-2*f)*y+(-.5+f)*p+1,x=(-1-u)*g+(1.5+u)*y+.5*p,_=u*g-u*y;for(let A=0;A!==o;++A)r[A]=m*a[h+A]+v*a[c+A]+x*a[l+A]+_*a[d+A];return r}},oo=class extends ji{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),d=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*d+a[l+f]*h;return r}},lo=class extends ji{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},tn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=za(e,this.TimeBufferType),this.values=za(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:za(t.times,Array),values:za(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new lo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new oo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ao(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case _r:e=this.InterpolantFactoryMethodDiscrete;break;case Xa:e=this.InterpolantFactoryMethodLinear;break;case Va:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return _r;case this.InterpolantFactoryMethodLinear:return Xa;case this.InterpolantFactoryMethodSmooth:return Va}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&ug(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Va,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let d=o*n,f=d-n,u=d+n;for(let p=0;p!==n;++p){let y=e[d+p];if(y!==e[f+p]||y!==e[u+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let d=o*n,f=a*n;for(let u=0;u!==n;++u)e[f+u]=e[d+u]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};tn.prototype.ValueTypeName="";tn.prototype.TimeBufferType=Float32Array;tn.prototype.ValueBufferType=Float32Array;tn.prototype.DefaultInterpolation=Xa;var Si=class extends tn{constructor(t,e,n){super(t,e,n)}};Si.prototype.ValueTypeName="bool";Si.prototype.ValueBufferType=Array;Si.prototype.DefaultInterpolation=_r;Si.prototype.InterpolantFactoryMethodLinear=void 0;Si.prototype.InterpolantFactoryMethodSmooth=void 0;var co=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}};co.prototype.ValueTypeName="color";var ho=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}};ho.prototype.ValueTypeName="number";var uo=class extends ji{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)cn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Fr=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new uo(this.times,this.values,this.getValueSize(),t)}};Fr.prototype.ValueTypeName="quaternion";Fr.prototype.InterpolantFactoryMethodSmooth=void 0;var wi=class extends tn{constructor(t,e,n){super(t,e,n)}};wi.prototype.ValueTypeName="string";wi.prototype.ValueBufferType=Array;wi.prototype.DefaultInterpolation=_r;wi.prototype.InterpolantFactoryMethodLinear=void 0;wi.prototype.InterpolantFactoryMethodSmooth=void 0;var fo=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}};fo.prototype.ValueTypeName="vector";var po=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=c.length;d<f;d+=2){let u=c[d],p=c[d+1];if(u.global&&(u.lastIndex=0),u.test(h))return p}return null}}},ff=new po,mo=class{constructor(t){this.manager=t!==void 0?t:ff,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};mo.DEFAULT_MATERIAL_NAME="__DEFAULT";var go=class extends Tr{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var yo=class extends Ue{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var ah="\\[\\]\\.:\\/",dg=new RegExp("["+ah+"]","g"),oh="[^"+ah+"]",fg="[^"+ah.replace("\\.","")+"]",pg=/((?:WC+[\/:])*)/.source.replace("WC",oh),mg=/(WCOD+)?/.source.replace("WCOD",fg),gg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",oh),yg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",oh),xg=new RegExp("^"+pg+mg+gg+yg+"$"),_g=["material","materials","bones","map"],Oc=class{constructor(t,e,n){let s=n||le.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},le=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(dg,"")}static parseTrackName(t){let e=xg.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);_g.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};le.Composite=Oc;le.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};le.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};le.prototype.GetterByBindingType=[le.prototype._getValue_direct,le.prototype._getValue_array,le.prototype._getValue_arrayElement,le.prototype._getValue_toArray];le.prototype.SetterByBindingTypeAndVersioning=[[le.prototype._setValue_direct,le.prototype._setValue_direct_setNeedsUpdate,le.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[le.prototype._setValue_array,le.prototype._setValue_array_setNeedsUpdate,le.prototype._setValue_array_setMatrixWorldNeedsUpdate],[le.prototype._setValue_arrayElement,le.prototype._setValue_arrayElement_setNeedsUpdate,le.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[le.prototype._setValue_fromArray,le.prototype._setValue_fromArray_setNeedsUpdate,le.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Tb=new Float32Array(1);var pd=new he,Fs=class{constructor(t,e,n=0,s=1/0){this.ray=new ti(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Ls,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return pd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(pd),this}intersectObject(t,e=!0,n=[]){return kc(t,this,n,e),n.sort(md),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)kc(t[s],this,n,e);return n.sort(md),n}};function md(i,t){return i.distance-t.distance}function kc(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)kc(r[a],t,e,!0)}}var Os=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=zt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(zt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Or=class extends bi{constructor(t=10,e=10,n=4473924,s=8947848){n=new Ht(n),s=new Ht(s);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let f=0,u=0,p=-o;f<=e;f++,p+=a){l.push(-o,0,p,o,0,p),l.push(p,0,-o,p,0,o);let y=f===r?n:s;y.toArray(c,u),u+=3,y.toArray(c,u),u+=3,y.toArray(c,u),u+=3,y.toArray(c,u),u+=3}let h=new pe;h.setAttribute("position",new _e(l,3)),h.setAttribute("color",new _e(c,3));let d=new Un({vertexColors:!0,toneMapped:!1});super(h,d),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}};var gd=new L,Ha,Ic,kr=class extends Fe{constructor(t=new L(0,0,1),e=new L(0,0,0),n=1,s=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",Ha===void 0&&(Ha=new pe,Ha.setAttribute("position",new _e([0,0,0,0,1,0],3)),Ic=new Zi(.5,1,5,1),Ic.translate(0,-.5,0)),this.position.copy(e),this.line=new Yi(Ha,new Un({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new Re(Ic,new wn({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{gd.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(gd,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};var Br=class extends Pn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function lh(i,t,e,n){let s=vg(n);switch(e){case Yc:return i*t;case jc:return i*t/s.components*s.byteLength;case Lo:return i*t/s.components*s.byteLength;case Jc:return i*t*2/s.components*s.byteLength;case Do:return i*t*2/s.components*s.byteLength;case Zc:return i*t*3/s.components*s.byteLength;case un:return i*t*4/s.components*s.byteLength;case Uo:return i*t*4/s.components*s.byteLength;case Vr:case Gr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Wr:case $r:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Fo:case ko:return Math.max(i,16)*Math.max(t,8)/4;case No:case Oo:return Math.max(i,8)*Math.max(t,8)/2;case Bo:case zo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ho:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Vo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Go:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Wo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case $o:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case qo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Xo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Zo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case jo:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Jo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ko:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Qo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case tl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case el:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case qr:case nl:case il:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Kc:case sl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case rl:case al:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function vg(i){switch(i){case Fn:case $c:return{byteLength:1,components:1};case Bs:case qc:case zs:return{byteLength:2,components:1};case Po:case Io:return{byteLength:2,components:4};case Ri:case Co:case On:return{byteLength:4,components:1};case Xc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:xo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=xo);function Of(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function bg(i){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,d=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),o.onUploadCallback();let u;if(c instanceof Float32Array)u=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)u=i.SHORT;else if(c instanceof Uint32Array)u=i.UNSIGNED_INT;else if(c instanceof Int32Array)u=i.INT;else if(c instanceof Int8Array)u=i.BYTE;else if(c instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:u,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,o),d.length===0)i.bufferSubData(c,0,h);else{d.sort((u,p)=>u.start-p.start);let f=0;for(let u=1;u<d.length;u++){let p=d[f],y=d[u];y.start<=p.start+p.count+1?p.count=Math.max(p.count,y.start+y.count-p.start):(++f,d[f]=y)}d.length=f+1;for(let u=0,p=d.length;u<p;u++){let y=d[u];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Mg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,wg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Eg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ag=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Rg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Cg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Pg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ig=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Lg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Dg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ug=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ng=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Fg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Og=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Bg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Vg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Gg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Wg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,$g=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,qg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Xg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Yg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Zg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,jg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Kg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,t0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,n0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,i0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,s0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,r0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,a0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,o0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,l0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,c0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,h0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,u0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,d0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,f0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,p0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,m0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,g0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,y0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,x0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,v0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,b0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,M0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,S0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,w0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,E0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,A0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,R0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,C0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,P0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,I0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,L0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,D0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,U0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,N0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,F0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,k0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,B0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,z0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,H0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,V0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,W0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,q0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,X0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Y0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Z0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,j0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,J0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,K0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Q0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ty=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ey=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ny=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,iy=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,sy=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ry=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ay=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,oy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ly=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,cy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hy=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,uy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,dy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,fy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,py=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,my=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,gy=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,yy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,xy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_y=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,vy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,by=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,My=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wy=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ey=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ty=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ay=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ry=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cy=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Py=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Iy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ly=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dy=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Uy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ny=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Fy=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Oy=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ky=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,By=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,zy=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hy=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Vy=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gy=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wy=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$y=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,qy=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xy=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,jy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ky=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qy=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,tx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Bt={alphahash_fragment:Mg,alphahash_pars_fragment:Sg,alphamap_fragment:wg,alphamap_pars_fragment:Eg,alphatest_fragment:Tg,alphatest_pars_fragment:Ag,aomap_fragment:Rg,aomap_pars_fragment:Cg,batching_pars_vertex:Pg,batching_vertex:Ig,begin_vertex:Lg,beginnormal_vertex:Dg,bsdfs:Ug,iridescence_fragment:Ng,bumpmap_pars_fragment:Fg,clipping_planes_fragment:Og,clipping_planes_pars_fragment:kg,clipping_planes_pars_vertex:Bg,clipping_planes_vertex:zg,color_fragment:Hg,color_pars_fragment:Vg,color_pars_vertex:Gg,color_vertex:Wg,common:$g,cube_uv_reflection_fragment:qg,defaultnormal_vertex:Xg,displacementmap_pars_vertex:Yg,displacementmap_vertex:Zg,emissivemap_fragment:jg,emissivemap_pars_fragment:Jg,colorspace_fragment:Kg,colorspace_pars_fragment:Qg,envmap_fragment:t0,envmap_common_pars_fragment:e0,envmap_pars_fragment:n0,envmap_pars_vertex:i0,envmap_physical_pars_fragment:p0,envmap_vertex:s0,fog_vertex:r0,fog_pars_vertex:a0,fog_fragment:o0,fog_pars_fragment:l0,gradientmap_pars_fragment:c0,lightmap_pars_fragment:h0,lights_lambert_fragment:u0,lights_lambert_pars_fragment:d0,lights_pars_begin:f0,lights_toon_fragment:m0,lights_toon_pars_fragment:g0,lights_phong_fragment:y0,lights_phong_pars_fragment:x0,lights_physical_fragment:_0,lights_physical_pars_fragment:v0,lights_fragment_begin:b0,lights_fragment_maps:M0,lights_fragment_end:S0,logdepthbuf_fragment:w0,logdepthbuf_pars_fragment:E0,logdepthbuf_pars_vertex:T0,logdepthbuf_vertex:A0,map_fragment:R0,map_pars_fragment:C0,map_particle_fragment:P0,map_particle_pars_fragment:I0,metalnessmap_fragment:L0,metalnessmap_pars_fragment:D0,morphinstance_vertex:U0,morphcolor_vertex:N0,morphnormal_vertex:F0,morphtarget_pars_vertex:O0,morphtarget_vertex:k0,normal_fragment_begin:B0,normal_fragment_maps:z0,normal_pars_fragment:H0,normal_pars_vertex:V0,normal_vertex:G0,normalmap_pars_fragment:W0,clearcoat_normal_fragment_begin:$0,clearcoat_normal_fragment_maps:q0,clearcoat_pars_fragment:X0,iridescence_pars_fragment:Y0,opaque_fragment:Z0,packing:j0,premultiplied_alpha_fragment:J0,project_vertex:K0,dithering_fragment:Q0,dithering_pars_fragment:ty,roughnessmap_fragment:ey,roughnessmap_pars_fragment:ny,shadowmap_pars_fragment:iy,shadowmap_pars_vertex:sy,shadowmap_vertex:ry,shadowmask_pars_fragment:ay,skinbase_vertex:oy,skinning_pars_vertex:ly,skinning_vertex:cy,skinnormal_vertex:hy,specularmap_fragment:uy,specularmap_pars_fragment:dy,tonemapping_fragment:fy,tonemapping_pars_fragment:py,transmission_fragment:my,transmission_pars_fragment:gy,uv_pars_fragment:yy,uv_pars_vertex:xy,uv_vertex:_y,worldpos_vertex:vy,background_vert:by,background_frag:My,backgroundCube_vert:Sy,backgroundCube_frag:wy,cube_vert:Ey,cube_frag:Ty,depth_vert:Ay,depth_frag:Ry,distanceRGBA_vert:Cy,distanceRGBA_frag:Py,equirect_vert:Iy,equirect_frag:Ly,linedashed_vert:Dy,linedashed_frag:Uy,meshbasic_vert:Ny,meshbasic_frag:Fy,meshlambert_vert:Oy,meshlambert_frag:ky,meshmatcap_vert:By,meshmatcap_frag:zy,meshnormal_vert:Hy,meshnormal_frag:Vy,meshphong_vert:Gy,meshphong_frag:Wy,meshphysical_vert:$y,meshphysical_frag:qy,meshtoon_vert:Xy,meshtoon_frag:Yy,points_vert:Zy,points_frag:jy,shadow_vert:Jy,shadow_frag:Ky,sprite_vert:Qy,sprite_frag:tx},st={common:{diffuse:{value:new Ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ft}},envmap:{envMap:{value:null},envMapRotation:{value:new Ft},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ft}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ft}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ft},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ft},normalScale:{value:new Tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ft},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ft}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ft}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ft}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ht(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0},uvTransform:{value:new Ft}},sprite:{diffuse:{value:new Ht(16777215)},opacity:{value:1},center:{value:new Tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}}},kn={basic:{uniforms:Oe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:Bt.meshbasic_vert,fragmentShader:Bt.meshbasic_frag},lambert:{uniforms:Oe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Ht(0)}}]),vertexShader:Bt.meshlambert_vert,fragmentShader:Bt.meshlambert_frag},phong:{uniforms:Oe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Ht(0)},specular:{value:new Ht(1118481)},shininess:{value:30}}]),vertexShader:Bt.meshphong_vert,fragmentShader:Bt.meshphong_frag},standard:{uniforms:Oe([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new Ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag},toon:{uniforms:Oe([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new Ht(0)}}]),vertexShader:Bt.meshtoon_vert,fragmentShader:Bt.meshtoon_frag},matcap:{uniforms:Oe([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:Bt.meshmatcap_vert,fragmentShader:Bt.meshmatcap_frag},points:{uniforms:Oe([st.points,st.fog]),vertexShader:Bt.points_vert,fragmentShader:Bt.points_frag},dashed:{uniforms:Oe([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Bt.linedashed_vert,fragmentShader:Bt.linedashed_frag},depth:{uniforms:Oe([st.common,st.displacementmap]),vertexShader:Bt.depth_vert,fragmentShader:Bt.depth_frag},normal:{uniforms:Oe([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:Bt.meshnormal_vert,fragmentShader:Bt.meshnormal_frag},sprite:{uniforms:Oe([st.sprite,st.fog]),vertexShader:Bt.sprite_vert,fragmentShader:Bt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ft},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Bt.background_vert,fragmentShader:Bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ft}},vertexShader:Bt.backgroundCube_vert,fragmentShader:Bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Bt.cube_vert,fragmentShader:Bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Bt.equirect_vert,fragmentShader:Bt.equirect_frag},distanceRGBA:{uniforms:Oe([st.common,st.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Bt.distanceRGBA_vert,fragmentShader:Bt.distanceRGBA_frag},shadow:{uniforms:Oe([st.lights,st.fog,{color:{value:new Ht(0)},opacity:{value:1}}]),vertexShader:Bt.shadow_vert,fragmentShader:Bt.shadow_frag}};kn.physical={uniforms:Oe([kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ft},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ft},clearcoatNormalScale:{value:new Tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ft},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ft},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ft},sheen:{value:0},sheenColor:{value:new Ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ft},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ft},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ft},transmissionSamplerSize:{value:new Tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ft},attenuationDistance:{value:0},attenuationColor:{value:new Ht(0)},specularColor:{value:new Ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ft},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ft},anisotropyVector:{value:new Tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ft}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag};var ol={r:0,b:0,g:0},ts=new Ln,ex=new he;function nx(i,t,e,n,s,r,a){let o=new Ht(0),l=r===!0?0:1,c,h,d=null,f=0,u=null;function p(x){let _=x.isScene===!0?x.background:null;return _&&_.isTexture&&(_=(x.backgroundBlurriness>0?e:t).get(_)),_}function y(x){let _=!1,A=p(x);A===null?m(o,l):A&&A.isColor&&(m(A,1),_=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(x,_){let A=p(_);A&&(A.isCubeTexture||A.mapping===zr)?(h===void 0&&(h=new Re(new vi(1,1,1),new En({name:"BackgroundCubeMaterial",uniforms:Qi(kn.backgroundCube.uniforms),vertexShader:kn.backgroundCube.vertexShader,fragmentShader:kn.backgroundCube.fragmentShader,side:Ge,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(b,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ts.copy(_.backgroundRotation),ts.x*=-1,ts.y*=-1,ts.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),h.material.uniforms.envMap.value=A,h.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(ex.makeRotationFromEuler(ts)),h.material.toneMapped=$t.getTransfer(A.colorSpace)!==ee,(d!==A||f!==A.version||u!==i.toneMapping)&&(h.material.needsUpdate=!0,d=A,f=A.version,u=i.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new Re(new Dr(2,2),new En({name:"BackgroundMaterial",uniforms:Qi(kn.background.uniforms),vertexShader:kn.background.vertexShader,fragmentShader:kn.background.fragmentShader,side:Qn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=$t.getTransfer(A.colorSpace)!==ee,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(d!==A||f!==A.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=A,f=A.version,u=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function m(x,_){x.getRGB(ol,rh(i)),n.buffers.color.setClear(ol.r,ol.g,ol.b,_,a)}function v(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,_=1){o.set(x),l=_,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,m(o,l)},render:y,addToRenderList:g,dispose:v}}function ix(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(S,P,z,F,V){let Z=!1,W=d(F,z,P);r!==W&&(r=W,c(r.object)),Z=u(S,F,z,V),Z&&p(S,F,z,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),(Z||a)&&(a=!1,_(S,P,z,F),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function d(S,P,z){let F=z.wireframe===!0,V=n[S.id];V===void 0&&(V={},n[S.id]=V);let Z=V[P.id];Z===void 0&&(Z={},V[P.id]=Z);let W=Z[F];return W===void 0&&(W=f(l()),Z[F]=W),W}function f(S){let P=[],z=[],F=[];for(let V=0;V<e;V++)P[V]=0,z[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:z,attributeDivisors:F,object:S,attributes:{},index:null}}function u(S,P,z,F){let V=r.attributes,Z=P.attributes,W=0,tt=z.getAttributes();for(let H in tt)if(tt[H].location>=0){let ft=V[H],Et=Z[H];if(Et===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(Et=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(Et=S.instanceColor)),ft===void 0||ft.attribute!==Et||Et&&ft.data!==Et.data)return!0;W++}return r.attributesNum!==W||r.index!==F}function p(S,P,z,F){let V={},Z=P.attributes,W=0,tt=z.getAttributes();for(let H in tt)if(tt[H].location>=0){let ft=Z[H];ft===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(ft=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(ft=S.instanceColor));let Et={};Et.attribute=ft,ft&&ft.data&&(Et.data=ft.data),V[H]=Et,W++}r.attributes=V,r.attributesNum=W,r.index=F}function y(){let S=r.newAttributes;for(let P=0,z=S.length;P<z;P++)S[P]=0}function g(S){m(S,0)}function m(S,P){let z=r.newAttributes,F=r.enabledAttributes,V=r.attributeDivisors;z[S]=1,F[S]===0&&(i.enableVertexAttribArray(S),F[S]=1),V[S]!==P&&(i.vertexAttribDivisor(S,P),V[S]=P)}function v(){let S=r.newAttributes,P=r.enabledAttributes;for(let z=0,F=P.length;z<F;z++)P[z]!==S[z]&&(i.disableVertexAttribArray(z),P[z]=0)}function x(S,P,z,F,V,Z,W){W===!0?i.vertexAttribIPointer(S,P,z,V,Z):i.vertexAttribPointer(S,P,z,F,V,Z)}function _(S,P,z,F){y();let V=F.attributes,Z=z.getAttributes(),W=P.defaultAttributeValues;for(let tt in Z){let H=Z[tt];if(H.location>=0){let ct=V[tt];if(ct===void 0&&(tt==="instanceMatrix"&&S.instanceMatrix&&(ct=S.instanceMatrix),tt==="instanceColor"&&S.instanceColor&&(ct=S.instanceColor)),ct!==void 0){let ft=ct.normalized,Et=ct.itemSize,Vt=t.get(ct);if(Vt===void 0)continue;let ie=Vt.buffer,q=Vt.type,nt=Vt.bytesPerElement,Mt=q===i.INT||q===i.UNSIGNED_INT||ct.gpuType===Co;if(ct.isInterleavedBufferAttribute){let ht=ct.data,St=ht.stride,Yt=ct.offset;if(ht.isInstancedInterleavedBuffer){for(let It=0;It<H.locationSize;It++)m(H.location+It,ht.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let It=0;It<H.locationSize;It++)g(H.location+It);i.bindBuffer(i.ARRAY_BUFFER,ie);for(let It=0;It<H.locationSize;It++)x(H.location+It,Et/H.locationSize,q,ft,St*nt,(Yt+Et/H.locationSize*It)*nt,Mt)}else{if(ct.isInstancedBufferAttribute){for(let ht=0;ht<H.locationSize;ht++)m(H.location+ht,ct.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let ht=0;ht<H.locationSize;ht++)g(H.location+ht);i.bindBuffer(i.ARRAY_BUFFER,ie);for(let ht=0;ht<H.locationSize;ht++)x(H.location+ht,Et/H.locationSize,q,ft,Et*nt,Et/H.locationSize*ht*nt,Mt)}}else if(W!==void 0){let ft=W[tt];if(ft!==void 0)switch(ft.length){case 2:i.vertexAttrib2fv(H.location,ft);break;case 3:i.vertexAttrib3fv(H.location,ft);break;case 4:i.vertexAttrib4fv(H.location,ft);break;default:i.vertexAttrib1fv(H.location,ft)}}}}v()}function A(){C();for(let S in n){let P=n[S];for(let z in P){let F=P[z];for(let V in F)h(F[V].object),delete F[V];delete P[z]}delete n[S]}}function b(S){if(n[S.id]===void 0)return;let P=n[S.id];for(let z in P){let F=P[z];for(let V in F)h(F[V].object),delete F[V];delete P[z]}delete n[S.id]}function T(S){for(let P in n){let z=n[P];if(z[S.id]===void 0)continue;let F=z[S.id];for(let V in F)h(F[V].object),delete F[V];delete z[S.id]}}function C(){E(),a=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:E,dispose:A,releaseStatesOfGeometry:b,releaseStatesOfProgram:T,initAttributes:y,enableAttribute:g,disableUnusedAttributes:v}}function sx(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),e.update(h,n,d))}function o(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let u=0;for(let p=0;p<d;p++)u+=h[p];e.update(u,n,1)}function l(c,h,d,f){if(d===0)return;let u=t.get("WEBGL_multi_draw");if(u===null)for(let p=0;p<c.length;p++)a(c[p],h[p],f[p]);else{u.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,d);let p=0;for(let y=0;y<d;y++)p+=h[y]*f[y];e.update(p,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function rx(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(T){return!(T!==un&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){let C=T===zs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Fn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==On&&!C)}function l(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=p>0,b=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:f,maxTextures:u,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:v,maxVaryings:x,maxFragmentUniforms:_,vertexTextures:A,maxSamples:b}}function ax(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Ne,o=new Ft,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let u=d.length!==0||f||n!==0||s;return s=f,n=d.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,u){let p=d.clippingPlanes,y=d.clipIntersection,g=d.clipShadows,m=i.get(d);if(!s||p===null||p.length===0||r&&!g)r?h(null):c();else{let v=r?0:n,x=v*4,_=m.clippingState||null;l.value=_,_=h(p,f,x,u);for(let A=0;A!==x;++A)_[A]=e[A];m.clippingState=_,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,f,u,p){let y=d!==null?d.length:0,g=null;if(y!==0){if(g=l.value,p!==!0||g===null){let m=u+y*4,v=f.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<m)&&(g=new Float32Array(m));for(let x=0,_=u;x!==y;++x,_+=4)a.copy(d[x]).applyMatrix4(v,o),a.normal.toArray(g,_),g[_+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,g}}function ox(i){let t=new WeakMap;function e(a,o){return o===To?a.mapping=Ji:o===Ao&&(a.mapping=Ki),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===To||o===Ao)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Qa(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Ws=4,pf=[.125,.215,.35,.446,.526,.582],is=20,ch=new go,mf=new Ht,hh=null,uh=0,dh=0,fh=!1,ns=(1+Math.sqrt(5))/2,Gs=1/ns,gf=[new L(-ns,Gs,0),new L(ns,Gs,0),new L(-Gs,0,ns),new L(Gs,0,ns),new L(0,ns,-Gs),new L(0,ns,Gs),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],lx=new L,hl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=lx}=r;hh=this._renderer.getRenderTarget(),uh=this._renderer.getActiveCubeFace(),dh=this._renderer.getActiveMipmapLevel(),fh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_f(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(hh,uh,dh),this._renderer.xr.enabled=fh,t.scissorTest=!1,ll(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ji||t.mapping===Ki?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),hh=this._renderer.getRenderTarget(),uh=this._renderer.getActiveCubeFace(),dh=this._renderer.getActiveMipmapLevel(),fh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Mn,minFilter:Mn,generateMipmaps:!1,type:zs,format:un,colorSpace:qi,depthBuffer:!1},s=yf(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=yf(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=cx(r)),this._blurMaterial=hx(r,t,e)}return s}_compileMaterial(t){let e=new Re(this._lodPlanes[0],t);this._renderer.compile(e,ch)}_sceneToCubeUV(t,e,n,s,r){let l=new Ue(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],d=this._renderer,f=d.autoClear,u=d.toneMapping;d.getClearColor(mf),d.toneMapping=ii,d.autoClear=!1;let p=new wn({name:"PMREM.Background",side:Ge,depthWrite:!1,depthTest:!1}),y=new Re(new vi,p),g=!1,m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,g=!0):(p.color.copy(mf),g=!0);for(let v=0;v<6;v++){let x=v%3;x===0?(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[v],r.y,r.z)):x===1?(l.up.set(0,0,c[v]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[v],r.z)):(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[v]));let _=this._cubeSize;ll(s,x*_,v>2?_:0,_,_),d.setRenderTarget(s),g&&d.render(y,l),d.render(t,l)}y.geometry.dispose(),y.material.dispose(),d.toneMapping=u,d.autoClear=f,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Ji||t.mapping===Ki;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=_f()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=xf());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Re(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;ll(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,ch)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=gf[(s-r-1)%gf.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new Re(this._lodPlanes[s],c),f=c.uniforms,u=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*is-1),y=r/p,g=isFinite(r)?1+Math.floor(h*y):is;g>is&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${is}`);let m=[],v=0;for(let T=0;T<is;++T){let C=T/y,E=Math.exp(-C*C/2);m.push(E),T===0?v+=E:T<g&&(v+=2*E)}for(let T=0;T<m.length;T++)m[T]=m[T]/v;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=m,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:x}=this;f.dTheta.value=p,f.mipInt.value=x-n;let _=this._sizeLods[s],A=3*_*(s>x-Ws?s-x+Ws:0),b=4*(this._cubeSize-_);ll(e,A,b,3*_,2*_),l.setRenderTarget(e),l.render(d,ch)}};function cx(i){let t=[],e=[],n=[],s=i,r=i-Ws+1+pf.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-Ws?l=pf[a-i+Ws-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],u=6,p=6,y=3,g=2,m=1,v=new Float32Array(y*p*u),x=new Float32Array(g*p*u),_=new Float32Array(m*p*u);for(let b=0;b<u;b++){let T=b%3*2/3-1,C=b>2?0:-1,E=[T,C,0,T+2/3,C,0,T+2/3,C+1,0,T,C,0,T+2/3,C+1,0,T,C+1,0];v.set(E,y*p*b),x.set(f,g*p*b);let S=[b,b,b,b,b,b];_.set(S,m*p*b)}let A=new pe;A.setAttribute("position",new Me(v,y)),A.setAttribute("uv",new Me(x,g)),A.setAttribute("faceIndex",new Me(_,m)),t.push(A),s>Ws&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function yf(i,t,e){let n=new In(i,t,e);return n.texture.mapping=zr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ll(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function hx(i,t,e){let n=new Float32Array(is),s=new L(0,1,0);return new En({name:"SphericalGaussianBlur",defines:{n:is,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Sh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ni,depthTest:!1,depthWrite:!1})}function xf(){return new En({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Sh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ni,depthTest:!1,depthWrite:!1})}function _f(){return new En({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Sh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ni,depthTest:!1,depthWrite:!1})}function Sh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ux(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===To||l===Ao,h=l===Ji||l===Ki;if(c||h){let d=t.get(o),f=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new hl(i)),d=c?e.fromEquirectangular(o,d):e.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),d.texture;if(d!==void 0)return d.texture;{let u=o.image;return c&&u&&u.height>0||h&&u&&s(u)?(e===null&&(e=new hl(i)),d=c?e.fromEquirectangular(o):e.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function dx(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Xi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function fx(i,t,e,n){let s={},r=new WeakMap;function a(d){let f=d.target;f.index!==null&&t.remove(f.index);for(let p in f.attributes)t.remove(f.attributes[p]);f.removeEventListener("dispose",a),delete s[f.id];let u=r.get(f);u&&(t.remove(u),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(d,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function l(d){let f=d.attributes;for(let u in f)t.update(f[u],i.ARRAY_BUFFER)}function c(d){let f=[],u=d.index,p=d.attributes.position,y=0;if(u!==null){let v=u.array;y=u.version;for(let x=0,_=v.length;x<_;x+=3){let A=v[x+0],b=v[x+1],T=v[x+2];f.push(A,b,b,T,T,A)}}else if(p!==void 0){let v=p.array;y=p.version;for(let x=0,_=v.length/3-1;x<_;x+=3){let A=x+0,b=x+1,T=x+2;f.push(A,b,b,T,T,A)}}else return;let g=new(sh(f)?Er:wr)(f,1);g.version=y;let m=r.get(d);m&&t.remove(m),r.set(d,g)}function h(d){let f=r.get(d);if(f){let u=d.index;u!==null&&f.version<u.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function px(i,t,e){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*a),e.update(u,n,1)}function c(f,u,p){p!==0&&(i.drawElementsInstanced(n,u,r,f*a,p),e.update(u,n,p))}function h(f,u,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,p);let g=0;for(let m=0;m<p;m++)g+=u[m];e.update(g,n,1)}function d(f,u,p,y){if(p===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<f.length;m++)c(f[m]/a,u[m],y[m]);else{g.multiDrawElementsInstancedWEBGL(n,u,0,r,f,0,y,0,p);let m=0;for(let v=0;v<p;v++)m+=u[v]*y[v];e.update(m,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function mx(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function gx(i,t,e){let n=new WeakMap,s=new ge;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==d){let E=function(){T.dispose(),n.delete(o),o.removeEventListener("dispose",E)};f!==void 0&&f.texture.dispose();let u=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],x=0;u===!0&&(x=1),p===!0&&(x=2),y===!0&&(x=3);let _=o.attributes.position.count*x,A=1;_>t.maxTextureSize&&(A=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let b=new Float32Array(_*A*4*d),T=new Sr(b,_,A,d);T.type=On,T.needsUpdate=!0;let C=x*4;for(let S=0;S<d;S++){let P=g[S],z=m[S],F=v[S],V=_*A*4*S;for(let Z=0;Z<P.count;Z++){let W=Z*C;u===!0&&(s.fromBufferAttribute(P,Z),b[V+W+0]=s.x,b[V+W+1]=s.y,b[V+W+2]=s.z,b[V+W+3]=0),p===!0&&(s.fromBufferAttribute(z,Z),b[V+W+4]=s.x,b[V+W+5]=s.y,b[V+W+6]=s.z,b[V+W+7]=0),y===!0&&(s.fromBufferAttribute(F,Z),b[V+W+8]=s.x,b[V+W+9]=s.y,b[V+W+10]=s.z,b[V+W+11]=F.itemSize===4?s.w:1)}}f={count:d,texture:T,size:new Tt(_,A)},n.set(o,f),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let u=0;for(let y=0;y<c.length;y++)u+=c[y];let p=o.morphTargetsRelative?1:1-u;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function yx(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,d=t.get(l,h);if(s.get(d)!==c&&(t.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return d}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var kf=new Xe,vf=new Lr(1,1),Bf=new Sr,zf=new Ja,Hf=new Ar,bf=[],Mf=[],Sf=new Float32Array(16),wf=new Float32Array(9),Ef=new Float32Array(4);function qs(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=bf[s];if(r===void 0&&(r=new Float32Array(s),bf[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function we(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ee(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function dl(i,t){let e=Mf[t];e===void 0&&(e=new Int32Array(t),Mf[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function xx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function _x(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;i.uniform2fv(this.addr,t),Ee(e,t)}}function vx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(we(e,t))return;i.uniform3fv(this.addr,t),Ee(e,t)}}function bx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;i.uniform4fv(this.addr,t),Ee(e,t)}}function Mx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(we(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,n))return;Ef.set(n),i.uniformMatrix2fv(this.addr,!1,Ef),Ee(e,n)}}function Sx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(we(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,n))return;wf.set(n),i.uniformMatrix3fv(this.addr,!1,wf),Ee(e,n)}}function wx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(we(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,n))return;Sf.set(n),i.uniformMatrix4fv(this.addr,!1,Sf),Ee(e,n)}}function Ex(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;i.uniform2iv(this.addr,t),Ee(e,t)}}function Ax(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(we(e,t))return;i.uniform3iv(this.addr,t),Ee(e,t)}}function Rx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;i.uniform4iv(this.addr,t),Ee(e,t)}}function Cx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Px(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;i.uniform2uiv(this.addr,t),Ee(e,t)}}function Ix(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(we(e,t))return;i.uniform3uiv(this.addr,t),Ee(e,t)}}function Lx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;i.uniform4uiv(this.addr,t),Ee(e,t)}}function Dx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(vf.compareFunction=Qc,r=vf):r=kf,e.setTexture2D(t||r,s)}function Ux(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||zf,s)}function Nx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Hf,s)}function Fx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Bf,s)}function Ox(i){switch(i){case 5126:return xx;case 35664:return _x;case 35665:return vx;case 35666:return bx;case 35674:return Mx;case 35675:return Sx;case 35676:return wx;case 5124:case 35670:return Ex;case 35667:case 35671:return Tx;case 35668:case 35672:return Ax;case 35669:case 35673:return Rx;case 5125:return Cx;case 36294:return Px;case 36295:return Ix;case 36296:return Lx;case 35678:case 36198:case 36298:case 36306:case 35682:return Dx;case 35679:case 36299:case 36307:return Ux;case 35680:case 36300:case 36308:case 36293:return Nx;case 36289:case 36303:case 36311:case 36292:return Fx}}function kx(i,t){i.uniform1fv(this.addr,t)}function Bx(i,t){let e=qs(t,this.size,2);i.uniform2fv(this.addr,e)}function zx(i,t){let e=qs(t,this.size,3);i.uniform3fv(this.addr,e)}function Hx(i,t){let e=qs(t,this.size,4);i.uniform4fv(this.addr,e)}function Vx(i,t){let e=qs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Gx(i,t){let e=qs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Wx(i,t){let e=qs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function $x(i,t){i.uniform1iv(this.addr,t)}function qx(i,t){i.uniform2iv(this.addr,t)}function Xx(i,t){i.uniform3iv(this.addr,t)}function Yx(i,t){i.uniform4iv(this.addr,t)}function Zx(i,t){i.uniform1uiv(this.addr,t)}function jx(i,t){i.uniform2uiv(this.addr,t)}function Jx(i,t){i.uniform3uiv(this.addr,t)}function Kx(i,t){i.uniform4uiv(this.addr,t)}function Qx(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);we(n,r)||(i.uniform1iv(this.addr,r),Ee(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||kf,r[a])}function t_(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);we(n,r)||(i.uniform1iv(this.addr,r),Ee(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||zf,r[a])}function e_(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);we(n,r)||(i.uniform1iv(this.addr,r),Ee(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Hf,r[a])}function n_(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);we(n,r)||(i.uniform1iv(this.addr,r),Ee(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Bf,r[a])}function i_(i){switch(i){case 5126:return kx;case 35664:return Bx;case 35665:return zx;case 35666:return Hx;case 35674:return Vx;case 35675:return Gx;case 35676:return Wx;case 5124:case 35670:return $x;case 35667:case 35671:return qx;case 35668:case 35672:return Xx;case 35669:case 35673:return Yx;case 5125:return Zx;case 36294:return jx;case 36295:return Jx;case 36296:return Kx;case 35678:case 36198:case 36298:case 36306:case 35682:return Qx;case 35679:case 36299:case 36307:return t_;case 35680:case 36300:case 36308:case 36293:return e_;case 36289:case 36303:case 36311:case 36292:return n_}}var mh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Ox(e.type)}},gh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=i_(e.type)}},yh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},ph=/(\w+)(\])?(\[|\.)?/g;function Tf(i,t){i.seq.push(t),i.map[t.id]=t}function s_(i,t,e){let n=i.name,s=n.length;for(ph.lastIndex=0;;){let r=ph.exec(n),a=ph.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Tf(e,c===void 0?new mh(o,i,t):new gh(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new yh(o),Tf(e,d)),e=d}}}var $s=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);s_(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Af(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var r_=37297,a_=0;function o_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Rf=new Ft;function l_(i){$t._getMatrix(Rf,$t.workingColorSpace,i);let t=`mat3( ${Rf.elements.map(e=>e.toFixed(4))} )`;switch($t.getTransfer(i)){case vr:return[t,"LinearTransferOETF"];case ee:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Cf(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+o_(i.getShaderSource(t),a)}else return s}function c_(i,t){let e=l_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function h_(i,t){let e;switch(t){case zd:e="Linear";break;case Hd:e="Reinhard";break;case Vd:e="Cineon";break;case Gd:e="ACESFilmic";break;case $d:e="AgX";break;case qd:e="Neutral";break;case Wd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var cl=new L;function u_(){$t.getLuminanceCoefficients(cl);let i=cl.x.toFixed(4),t=cl.y.toFixed(4),e=cl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function d_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Xr).join(`
`)}function f_(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function p_(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Xr(i){return i!==""}function Pf(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function If(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var m_=/^[ \t]*#include +<([\w\d./]+)>/gm;function xh(i){return i.replace(m_,y_)}var g_=new Map;function y_(i,t){let e=Bt[t];if(e===void 0){let n=g_.get(t);if(n!==void 0)e=Bt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return xh(e)}var x_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Lf(i){return i.replace(x_,__)}function __(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Df(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function v_(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===zc?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===_d?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Nn&&(t="SHADOWMAP_TYPE_VSM"),t}function b_(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ji:case Ki:t="ENVMAP_TYPE_CUBE";break;case zr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function M_(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ki:t="ENVMAP_MODE_REFRACTION";break}return t}function S_(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Gc:t="ENVMAP_BLENDING_MULTIPLY";break;case kd:t="ENVMAP_BLENDING_MIX";break;case Bd:t="ENVMAP_BLENDING_ADD";break}return t}function w_(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function E_(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=v_(e),c=b_(e),h=M_(e),d=S_(e),f=w_(e),u=d_(e),p=f_(r),y=s.createProgram(),g,m,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Xr).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Xr).join(`
`),m.length>0&&(m+=`
`)):(g=[Df(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Xr).join(`
`),m=[Df(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ii?"#define TONE_MAPPING":"",e.toneMapping!==ii?Bt.tonemapping_pars_fragment:"",e.toneMapping!==ii?h_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Bt.colorspace_pars_fragment,c_("linearToOutputTexel",e.outputColorSpace),u_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Xr).join(`
`)),a=xh(a),a=Pf(a,e),a=If(a,e),o=xh(o),o=Pf(o,e),o=If(o,e),a=Lf(a),o=Lf(o),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===eh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===eh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let x=v+g+a,_=v+m+o,A=Af(s,s.VERTEX_SHADER,x),b=Af(s,s.FRAGMENT_SHADER,_);s.attachShader(y,A),s.attachShader(y,b),e.index0AttributeName!==void 0?s.bindAttribLocation(y,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function T(P){if(i.debug.checkShaderErrors){let z=s.getProgramInfoLog(y).trim(),F=s.getShaderInfoLog(A).trim(),V=s.getShaderInfoLog(b).trim(),Z=!0,W=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(Z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,A,b);else{let tt=Cf(s,A,"vertex"),H=Cf(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+z+`
`+tt+`
`+H)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(F===""||V==="")&&(W=!1);W&&(P.diagnostics={runnable:Z,programLog:z,vertexShader:{log:F,prefix:g},fragmentShader:{log:V,prefix:m}})}s.deleteShader(A),s.deleteShader(b),C=new $s(s,y),E=p_(s,y)}let C;this.getUniforms=function(){return C===void 0&&T(this),C};let E;this.getAttributes=function(){return E===void 0&&T(this),E};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(y,r_)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=a_++,this.cacheKey=t,this.usedTimes=1,this.program=y,this.vertexShader=A,this.fragmentShader=b,this}var T_=0,_h=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new vh(t),e.set(t,n)),n}},vh=class{constructor(t){this.id=T_++,this.code=t,this.usedTimes=0}};function A_(i,t,e,n,s,r,a){let o=new Ls,l=new _h,c=new Set,h=[],d=s.logarithmicDepthBuffer,f=s.vertexTextures,u=s.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(E){return c.add(E),E===0?"uv":`uv${E}`}function g(E,S,P,z,F){let V=z.fog,Z=F.geometry,W=E.isMeshStandardMaterial?z.environment:null,tt=(E.isMeshStandardMaterial?e:t).get(E.envMap||W),H=tt&&tt.mapping===zr?tt.image.height:null,ct=p[E.type];E.precision!==null&&(u=s.getMaxPrecision(E.precision),u!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",u,"instead."));let ft=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Et=ft!==void 0?ft.length:0,Vt=0;Z.morphAttributes.position!==void 0&&(Vt=1),Z.morphAttributes.normal!==void 0&&(Vt=2),Z.morphAttributes.color!==void 0&&(Vt=3);let ie,q,nt,Mt;if(ct){let Kt=kn[ct];ie=Kt.vertexShader,q=Kt.fragmentShader}else ie=E.vertexShader,q=E.fragmentShader,l.update(E),nt=l.getVertexShaderID(E),Mt=l.getFragmentShaderID(E);let ht=i.getRenderTarget(),St=i.state.buffers.depth.getReversed(),Yt=F.isInstancedMesh===!0,It=F.isBatchedMesh===!0,ue=!!E.map,de=!!E.matcap,Zt=!!tt,I=!!E.aoMap,Be=!!E.lightMap,jt=!!E.bumpMap,re=!!E.normalMap,xt=!!E.displacementMap,qt=!!E.emissiveMap,At=!!E.metalnessMap,kt=!!E.roughnessMap,Se=E.anisotropy>0,R=E.clearcoat>0,M=E.dispersion>0,O=E.iridescence>0,$=E.sheen>0,Y=E.transmission>0,G=Se&&!!E.anisotropyMap,vt=R&&!!E.clearcoatMap,rt=R&&!!E.clearcoatNormalMap,yt=R&&!!E.clearcoatRoughnessMap,bt=O&&!!E.iridescenceMap,j=O&&!!E.iridescenceThicknessMap,ut=$&&!!E.sheenColorMap,Pt=$&&!!E.sheenRoughnessMap,Ct=!!E.specularMap,it=!!E.specularColorMap,Ut=!!E.specularIntensityMap,D=Y&&!!E.transmissionMap,at=Y&&!!E.thicknessMap,J=!!E.gradientMap,pt=!!E.alphaMap,K=E.alphaTest>0,X=!!E.alphaHash,mt=!!E.extensions,Nt=ii;E.toneMapped&&(ht===null||ht.isXRRenderTarget===!0)&&(Nt=i.toneMapping);let oe={shaderID:ct,shaderType:E.type,shaderName:E.name,vertexShader:ie,fragmentShader:q,defines:E.defines,customVertexShaderID:nt,customFragmentShaderID:Mt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:u,batching:It,batchingColor:It&&F._colorsTexture!==null,instancing:Yt,instancingColor:Yt&&F.instanceColor!==null,instancingMorph:Yt&&F.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ht===null?i.outputColorSpace:ht.isXRRenderTarget===!0?ht.texture.colorSpace:qi,alphaToCoverage:!!E.alphaToCoverage,map:ue,matcap:de,envMap:Zt,envMapMode:Zt&&tt.mapping,envMapCubeUVHeight:H,aoMap:I,lightMap:Be,bumpMap:jt,normalMap:re,displacementMap:f&&xt,emissiveMap:qt,normalMapObjectSpace:re&&E.normalMapType===Jd,normalMapTangentSpace:re&&E.normalMapType===jd,metalnessMap:At,roughnessMap:kt,anisotropy:Se,anisotropyMap:G,clearcoat:R,clearcoatMap:vt,clearcoatNormalMap:rt,clearcoatRoughnessMap:yt,dispersion:M,iridescence:O,iridescenceMap:bt,iridescenceThicknessMap:j,sheen:$,sheenColorMap:ut,sheenRoughnessMap:Pt,specularMap:Ct,specularColorMap:it,specularIntensityMap:Ut,transmission:Y,transmissionMap:D,thicknessMap:at,gradientMap:J,opaque:E.transparent===!1&&E.blending===Wi&&E.alphaToCoverage===!1,alphaMap:pt,alphaTest:K,alphaHash:X,combine:E.combine,mapUv:ue&&y(E.map.channel),aoMapUv:I&&y(E.aoMap.channel),lightMapUv:Be&&y(E.lightMap.channel),bumpMapUv:jt&&y(E.bumpMap.channel),normalMapUv:re&&y(E.normalMap.channel),displacementMapUv:xt&&y(E.displacementMap.channel),emissiveMapUv:qt&&y(E.emissiveMap.channel),metalnessMapUv:At&&y(E.metalnessMap.channel),roughnessMapUv:kt&&y(E.roughnessMap.channel),anisotropyMapUv:G&&y(E.anisotropyMap.channel),clearcoatMapUv:vt&&y(E.clearcoatMap.channel),clearcoatNormalMapUv:rt&&y(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:yt&&y(E.clearcoatRoughnessMap.channel),iridescenceMapUv:bt&&y(E.iridescenceMap.channel),iridescenceThicknessMapUv:j&&y(E.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&y(E.sheenColorMap.channel),sheenRoughnessMapUv:Pt&&y(E.sheenRoughnessMap.channel),specularMapUv:Ct&&y(E.specularMap.channel),specularColorMapUv:it&&y(E.specularColorMap.channel),specularIntensityMapUv:Ut&&y(E.specularIntensityMap.channel),transmissionMapUv:D&&y(E.transmissionMap.channel),thicknessMapUv:at&&y(E.thicknessMap.channel),alphaMapUv:pt&&y(E.alphaMap.channel),vertexTangents:!!Z.attributes.tangent&&(re||Se),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!Z.attributes.uv&&(ue||pt),fog:!!V,useFog:E.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:St,skinning:F.isSkinnedMesh===!0,morphTargets:Z.morphAttributes.position!==void 0,morphNormals:Z.morphAttributes.normal!==void 0,morphColors:Z.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:Vt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Nt,decodeVideoTexture:ue&&E.map.isVideoTexture===!0&&$t.getTransfer(E.map.colorSpace)===ee,decodeVideoTextureEmissive:qt&&E.emissiveMap.isVideoTexture===!0&&$t.getTransfer(E.emissiveMap.colorSpace)===ee,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===hn,flipSided:E.side===Ge,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:mt&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(mt&&E.extensions.multiDraw===!0||It)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return oe.vertexUv1s=c.has(1),oe.vertexUv2s=c.has(2),oe.vertexUv3s=c.has(3),c.clear(),oe}function m(E){let S=[];if(E.shaderID?S.push(E.shaderID):(S.push(E.customVertexShaderID),S.push(E.customFragmentShaderID)),E.defines!==void 0)for(let P in E.defines)S.push(P),S.push(E.defines[P]);return E.isRawShaderMaterial===!1&&(v(S,E),x(S,E),S.push(i.outputColorSpace)),S.push(E.customProgramCacheKey),S.join()}function v(E,S){E.push(S.precision),E.push(S.outputColorSpace),E.push(S.envMapMode),E.push(S.envMapCubeUVHeight),E.push(S.mapUv),E.push(S.alphaMapUv),E.push(S.lightMapUv),E.push(S.aoMapUv),E.push(S.bumpMapUv),E.push(S.normalMapUv),E.push(S.displacementMapUv),E.push(S.emissiveMapUv),E.push(S.metalnessMapUv),E.push(S.roughnessMapUv),E.push(S.anisotropyMapUv),E.push(S.clearcoatMapUv),E.push(S.clearcoatNormalMapUv),E.push(S.clearcoatRoughnessMapUv),E.push(S.iridescenceMapUv),E.push(S.iridescenceThicknessMapUv),E.push(S.sheenColorMapUv),E.push(S.sheenRoughnessMapUv),E.push(S.specularMapUv),E.push(S.specularColorMapUv),E.push(S.specularIntensityMapUv),E.push(S.transmissionMapUv),E.push(S.thicknessMapUv),E.push(S.combine),E.push(S.fogExp2),E.push(S.sizeAttenuation),E.push(S.morphTargetsCount),E.push(S.morphAttributeCount),E.push(S.numDirLights),E.push(S.numPointLights),E.push(S.numSpotLights),E.push(S.numSpotLightMaps),E.push(S.numHemiLights),E.push(S.numRectAreaLights),E.push(S.numDirLightShadows),E.push(S.numPointLightShadows),E.push(S.numSpotLightShadows),E.push(S.numSpotLightShadowsWithMaps),E.push(S.numLightProbes),E.push(S.shadowMapType),E.push(S.toneMapping),E.push(S.numClippingPlanes),E.push(S.numClipIntersection),E.push(S.depthPacking)}function x(E,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),E.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reverseDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),E.push(o.mask)}function _(E){let S=p[E.type],P;if(S){let z=kn[S];P=uf.clone(z.uniforms)}else P=E.uniforms;return P}function A(E,S){let P;for(let z=0,F=h.length;z<F;z++){let V=h[z];if(V.cacheKey===S){P=V,++P.usedTimes;break}}return P===void 0&&(P=new E_(i,S,E,r),h.push(P)),P}function b(E){if(--E.usedTimes===0){let S=h.indexOf(E);h[S]=h[h.length-1],h.pop(),E.destroy()}}function T(E){l.remove(E)}function C(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:_,acquireProgram:A,releaseProgram:b,releaseShaderCache:T,programs:h,dispose:C}}function R_(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function C_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Uf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Nf(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d,f,u,p,y,g){let m=i[t];return m===void 0?(m={id:d.id,object:d,geometry:f,material:u,groupOrder:p,renderOrder:d.renderOrder,z:y,group:g},i[t]=m):(m.id=d.id,m.object=d,m.geometry=f,m.material=u,m.groupOrder=p,m.renderOrder=d.renderOrder,m.z=y,m.group=g),t++,m}function o(d,f,u,p,y,g){let m=a(d,f,u,p,y,g);u.transmission>0?n.push(m):u.transparent===!0?s.push(m):e.push(m)}function l(d,f,u,p,y,g){let m=a(d,f,u,p,y,g);u.transmission>0?n.unshift(m):u.transparent===!0?s.unshift(m):e.unshift(m)}function c(d,f){e.length>1&&e.sort(d||C_),n.length>1&&n.sort(f||Uf),s.length>1&&s.sort(f||Uf)}function h(){for(let d=t,f=i.length;d<f;d++){let u=i[d];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function P_(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Nf,i.set(n,[a])):s>=r.length?(a=new Nf,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function I_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new Ht};break;case"SpotLight":e={position:new L,direction:new L,color:new Ht,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Ht,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Ht,groundColor:new Ht};break;case"RectAreaLight":e={color:new Ht,position:new L,halfWidth:new L,halfHeight:new L};break}return i[t.id]=e,e}}}function L_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var D_=0;function U_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function N_(i){let t=new I_,e=L_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);let s=new L,r=new he,a=new he;function o(c){let h=0,d=0,f=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let u=0,p=0,y=0,g=0,m=0,v=0,x=0,_=0,A=0,b=0,T=0;c.sort(U_);for(let E=0,S=c.length;E<S;E++){let P=c[E],z=P.color,F=P.intensity,V=P.distance,Z=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=z.r*F,d+=z.g*F,f+=z.b*F;else if(P.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(P.sh.coefficients[W],F);T++}else if(P.isDirectionalLight){let W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let tt=P.shadow,H=e.get(P);H.shadowIntensity=tt.intensity,H.shadowBias=tt.bias,H.shadowNormalBias=tt.normalBias,H.shadowRadius=tt.radius,H.shadowMapSize=tt.mapSize,n.directionalShadow[u]=H,n.directionalShadowMap[u]=Z,n.directionalShadowMatrix[u]=P.shadow.matrix,v++}n.directional[u]=W,u++}else if(P.isSpotLight){let W=t.get(P);W.position.setFromMatrixPosition(P.matrixWorld),W.color.copy(z).multiplyScalar(F),W.distance=V,W.coneCos=Math.cos(P.angle),W.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),W.decay=P.decay,n.spot[y]=W;let tt=P.shadow;if(P.map&&(n.spotLightMap[A]=P.map,A++,tt.updateMatrices(P),P.castShadow&&b++),n.spotLightMatrix[y]=tt.matrix,P.castShadow){let H=e.get(P);H.shadowIntensity=tt.intensity,H.shadowBias=tt.bias,H.shadowNormalBias=tt.normalBias,H.shadowRadius=tt.radius,H.shadowMapSize=tt.mapSize,n.spotShadow[y]=H,n.spotShadowMap[y]=Z,_++}y++}else if(P.isRectAreaLight){let W=t.get(P);W.color.copy(z).multiplyScalar(F),W.halfWidth.set(P.width*.5,0,0),W.halfHeight.set(0,P.height*.5,0),n.rectArea[g]=W,g++}else if(P.isPointLight){let W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),W.distance=P.distance,W.decay=P.decay,P.castShadow){let tt=P.shadow,H=e.get(P);H.shadowIntensity=tt.intensity,H.shadowBias=tt.bias,H.shadowNormalBias=tt.normalBias,H.shadowRadius=tt.radius,H.shadowMapSize=tt.mapSize,H.shadowCameraNear=tt.camera.near,H.shadowCameraFar=tt.camera.far,n.pointShadow[p]=H,n.pointShadowMap[p]=Z,n.pointShadowMatrix[p]=P.shadow.matrix,x++}n.point[p]=W,p++}else if(P.isHemisphereLight){let W=t.get(P);W.skyColor.copy(P.color).multiplyScalar(F),W.groundColor.copy(P.groundColor).multiplyScalar(F),n.hemi[m]=W,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=st.LTC_FLOAT_1,n.rectAreaLTC2=st.LTC_FLOAT_2):(n.rectAreaLTC1=st.LTC_HALF_1,n.rectAreaLTC2=st.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;let C=n.hash;(C.directionalLength!==u||C.pointLength!==p||C.spotLength!==y||C.rectAreaLength!==g||C.hemiLength!==m||C.numDirectionalShadows!==v||C.numPointShadows!==x||C.numSpotShadows!==_||C.numSpotMaps!==A||C.numLightProbes!==T)&&(n.directional.length=u,n.spot.length=y,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=_+A-b,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=T,C.directionalLength=u,C.pointLength=p,C.spotLength=y,C.rectAreaLength=g,C.hemiLength=m,C.numDirectionalShadows=v,C.numPointShadows=x,C.numSpotShadows=_,C.numSpotMaps=A,C.numLightProbes=T,n.version=D_++)}function l(c,h){let d=0,f=0,u=0,p=0,y=0,g=h.matrixWorldInverse;for(let m=0,v=c.length;m<v;m++){let x=c[m];if(x.isDirectionalLight){let _=n.directional[d];_.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),d++}else if(x.isSpotLight){let _=n.spot[u];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),u++}else if(x.isRectAreaLight){let _=n.rectArea[p];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(g),a.identity(),r.copy(x.matrixWorld),r.premultiply(g),a.extractRotation(r),_.halfWidth.set(x.width*.5,0,0),_.halfHeight.set(0,x.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),p++}else if(x.isPointLight){let _=n.point[f];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(g),f++}else if(x.isHemisphereLight){let _=n.hemi[y];_.direction.setFromMatrixPosition(x.matrixWorld),_.direction.transformDirection(g),y++}}}return{setup:o,setupView:l,state:n}}function Ff(i){let t=new N_(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function F_(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Ff(i),t.set(s,[o])):r>=a.length?(o=new Ff(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var O_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,k_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function B_(i,t,e){let n=new Ir,s=new Tt,r=new Tt,a=new ge,o=new so({depthPacking:Zd}),l=new ro,c={},h=e.maxTextureSize,d={[Qn]:Ge,[Ge]:Qn,[hn]:hn},f=new En({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Tt},radius:{value:4}},vertexShader:O_,fragmentShader:k_}),u=f.clone();u.defines.HORIZONTAL_PASS=1;let p=new pe;p.setAttribute("position",new Me(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Re(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zc;let m=this.type;this.render=function(b,T,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;let E=i.getRenderTarget(),S=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),z=i.state;z.setBlending(ni),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let F=m!==Nn&&this.type===Nn,V=m===Nn&&this.type!==Nn;for(let Z=0,W=b.length;Z<W;Z++){let tt=b[Z],H=tt.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",tt,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let ct=H.getFrameExtents();if(s.multiply(ct),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ct.x),s.x=r.x*ct.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ct.y),s.y=r.y*ct.y,H.mapSize.y=r.y)),H.map===null||F===!0||V===!0){let Et=this.type!==Nn?{minFilter:ln,magFilter:ln}:{};H.map!==null&&H.map.dispose(),H.map=new In(s.x,s.y,Et),H.map.texture.name=tt.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let ft=H.getViewportCount();for(let Et=0;Et<ft;Et++){let Vt=H.getViewport(Et);a.set(r.x*Vt.x,r.y*Vt.y,r.x*Vt.z,r.y*Vt.w),z.viewport(a),H.updateMatrices(tt,Et),n=H.getFrustum(),_(T,C,H.camera,tt,this.type)}H.isPointLightShadow!==!0&&this.type===Nn&&v(H,C),H.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(E,S,P)};function v(b,T){let C=t.update(y);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,u.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new In(s.x,s.y)),f.uniforms.shadow_pass.value=b.map.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(T,null,C,f,y,null),u.uniforms.shadow_pass.value=b.mapPass.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(T,null,C,u,y,null)}function x(b,T,C,E){let S=null,P=C.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(P!==void 0)S=P;else if(S=C.isPointLight===!0?l:o,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let z=S.uuid,F=T.uuid,V=c[z];V===void 0&&(V={},c[z]=V);let Z=V[F];Z===void 0&&(Z=S.clone(),V[F]=Z,T.addEventListener("dispose",A)),S=Z}if(S.visible=T.visible,S.wireframe=T.wireframe,E===Nn?S.side=T.shadowSide!==null?T.shadowSide:T.side:S.side=T.shadowSide!==null?T.shadowSide:d[T.side],S.alphaMap=T.alphaMap,S.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,S.map=T.map,S.clipShadows=T.clipShadows,S.clippingPlanes=T.clippingPlanes,S.clipIntersection=T.clipIntersection,S.displacementMap=T.displacementMap,S.displacementScale=T.displacementScale,S.displacementBias=T.displacementBias,S.wireframeLinewidth=T.wireframeLinewidth,S.linewidth=T.linewidth,C.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let z=i.properties.get(S);z.light=C}return S}function _(b,T,C,E,S){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&S===Nn)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,b.matrixWorld);let F=t.update(b),V=b.material;if(Array.isArray(V)){let Z=F.groups;for(let W=0,tt=Z.length;W<tt;W++){let H=Z[W],ct=V[H.materialIndex];if(ct&&ct.visible){let ft=x(b,ct,E,S);b.onBeforeShadow(i,b,T,C,F,ft,H),i.renderBufferDirect(C,null,F,ft,b,H),b.onAfterShadow(i,b,T,C,F,ft,H)}}}else if(V.visible){let Z=x(b,V,E,S);b.onBeforeShadow(i,b,T,C,F,Z,null),i.renderBufferDirect(C,null,F,Z,b,null),b.onAfterShadow(i,b,T,C,F,Z,null)}}let z=b.children;for(let F=0,V=z.length;F<V;F++)_(z[F],T,C,E,S)}function A(b){b.target.removeEventListener("dispose",A);for(let C in c){let E=c[C],S=b.target.uuid;S in E&&(E[S].dispose(),delete E[S])}}}var z_={[_o]:vo,[bo]:wo,[Mo]:Eo,[$i]:So,[vo]:_o,[wo]:bo,[Eo]:Mo,[So]:$i};function H_(i,t){function e(){let D=!1,at=new ge,J=null,pt=new ge(0,0,0,0);return{setMask:function(K){J!==K&&!D&&(i.colorMask(K,K,K,K),J=K)},setLocked:function(K){D=K},setClear:function(K,X,mt,Nt,oe){oe===!0&&(K*=Nt,X*=Nt,mt*=Nt),at.set(K,X,mt,Nt),pt.equals(at)===!1&&(i.clearColor(K,X,mt,Nt),pt.copy(at))},reset:function(){D=!1,J=null,pt.set(-1,0,0,0)}}}function n(){let D=!1,at=!1,J=null,pt=null,K=null;return{setReversed:function(X){if(at!==X){let mt=t.get("EXT_clip_control");X?mt.clipControlEXT(mt.LOWER_LEFT_EXT,mt.ZERO_TO_ONE_EXT):mt.clipControlEXT(mt.LOWER_LEFT_EXT,mt.NEGATIVE_ONE_TO_ONE_EXT),at=X;let Nt=K;K=null,this.setClear(Nt)}},getReversed:function(){return at},setTest:function(X){X?ht(i.DEPTH_TEST):St(i.DEPTH_TEST)},setMask:function(X){J!==X&&!D&&(i.depthMask(X),J=X)},setFunc:function(X){if(at&&(X=z_[X]),pt!==X){switch(X){case _o:i.depthFunc(i.NEVER);break;case vo:i.depthFunc(i.ALWAYS);break;case bo:i.depthFunc(i.LESS);break;case $i:i.depthFunc(i.LEQUAL);break;case Mo:i.depthFunc(i.EQUAL);break;case So:i.depthFunc(i.GEQUAL);break;case wo:i.depthFunc(i.GREATER);break;case Eo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pt=X}},setLocked:function(X){D=X},setClear:function(X){K!==X&&(at&&(X=1-X),i.clearDepth(X),K=X)},reset:function(){D=!1,J=null,pt=null,K=null,at=!1}}}function s(){let D=!1,at=null,J=null,pt=null,K=null,X=null,mt=null,Nt=null,oe=null;return{setTest:function(Kt){D||(Kt?ht(i.STENCIL_TEST):St(i.STENCIL_TEST))},setMask:function(Kt){at!==Kt&&!D&&(i.stencilMask(Kt),at=Kt)},setFunc:function(Kt,mn,Hn){(J!==Kt||pt!==mn||K!==Hn)&&(i.stencilFunc(Kt,mn,Hn),J=Kt,pt=mn,K=Hn)},setOp:function(Kt,mn,Hn){(X!==Kt||mt!==mn||Nt!==Hn)&&(i.stencilOp(Kt,mn,Hn),X=Kt,mt=mn,Nt=Hn)},setLocked:function(Kt){D=Kt},setClear:function(Kt){oe!==Kt&&(i.clearStencil(Kt),oe=Kt)},reset:function(){D=!1,at=null,J=null,pt=null,K=null,X=null,mt=null,Nt=null,oe=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},d={},f=new WeakMap,u=[],p=null,y=!1,g=null,m=null,v=null,x=null,_=null,A=null,b=null,T=new Ht(0,0,0),C=0,E=!1,S=null,P=null,z=null,F=null,V=null,Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,tt=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec(H)[1]),W=tt>=1):H.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),W=tt>=2);let ct=null,ft={},Et=i.getParameter(i.SCISSOR_BOX),Vt=i.getParameter(i.VIEWPORT),ie=new ge().fromArray(Et),q=new ge().fromArray(Vt);function nt(D,at,J,pt){let K=new Uint8Array(4),X=i.createTexture();i.bindTexture(D,X),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let mt=0;mt<J;mt++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(at,0,i.RGBA,1,1,pt,0,i.RGBA,i.UNSIGNED_BYTE,K):i.texImage2D(at+mt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,K);return X}let Mt={};Mt[i.TEXTURE_2D]=nt(i.TEXTURE_2D,i.TEXTURE_2D,1),Mt[i.TEXTURE_CUBE_MAP]=nt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Mt[i.TEXTURE_2D_ARRAY]=nt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Mt[i.TEXTURE_3D]=nt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ht(i.DEPTH_TEST),a.setFunc($i),jt(!1),re(Bc),ht(i.CULL_FACE),I(ni);function ht(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function St(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function Yt(D,at){return d[D]!==at?(i.bindFramebuffer(D,at),d[D]=at,D===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=at),D===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=at),!0):!1}function It(D,at){let J=u,pt=!1;if(D){J=f.get(at),J===void 0&&(J=[],f.set(at,J));let K=D.textures;if(J.length!==K.length||J[0]!==i.COLOR_ATTACHMENT0){for(let X=0,mt=K.length;X<mt;X++)J[X]=i.COLOR_ATTACHMENT0+X;J.length=K.length,pt=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,pt=!0);pt&&i.drawBuffers(J)}function ue(D){return p!==D?(i.useProgram(D),p=D,!0):!1}let de={[xi]:i.FUNC_ADD,[bd]:i.FUNC_SUBTRACT,[Md]:i.FUNC_REVERSE_SUBTRACT};de[Sd]=i.MIN,de[wd]=i.MAX;let Zt={[Ed]:i.ZERO,[Td]:i.ONE,[Ad]:i.SRC_COLOR,[Ga]:i.SRC_ALPHA,[Dd]:i.SRC_ALPHA_SATURATE,[Id]:i.DST_COLOR,[Cd]:i.DST_ALPHA,[Rd]:i.ONE_MINUS_SRC_COLOR,[Wa]:i.ONE_MINUS_SRC_ALPHA,[Ld]:i.ONE_MINUS_DST_COLOR,[Pd]:i.ONE_MINUS_DST_ALPHA,[Ud]:i.CONSTANT_COLOR,[Nd]:i.ONE_MINUS_CONSTANT_COLOR,[Fd]:i.CONSTANT_ALPHA,[Od]:i.ONE_MINUS_CONSTANT_ALPHA};function I(D,at,J,pt,K,X,mt,Nt,oe,Kt){if(D===ni){y===!0&&(St(i.BLEND),y=!1);return}if(y===!1&&(ht(i.BLEND),y=!0),D!==vd){if(D!==g||Kt!==E){if((m!==xi||_!==xi)&&(i.blendEquation(i.FUNC_ADD),m=xi,_=xi),Kt)switch(D){case Wi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ks:i.blendFunc(i.ONE,i.ONE);break;case Hc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case Wi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ks:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Hc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}v=null,x=null,A=null,b=null,T.set(0,0,0),C=0,g=D,E=Kt}return}K=K||at,X=X||J,mt=mt||pt,(at!==m||K!==_)&&(i.blendEquationSeparate(de[at],de[K]),m=at,_=K),(J!==v||pt!==x||X!==A||mt!==b)&&(i.blendFuncSeparate(Zt[J],Zt[pt],Zt[X],Zt[mt]),v=J,x=pt,A=X,b=mt),(Nt.equals(T)===!1||oe!==C)&&(i.blendColor(Nt.r,Nt.g,Nt.b,oe),T.copy(Nt),C=oe),g=D,E=!1}function Be(D,at){D.side===hn?St(i.CULL_FACE):ht(i.CULL_FACE);let J=D.side===Ge;at&&(J=!J),jt(J),D.blending===Wi&&D.transparent===!1?I(ni):I(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let pt=D.stencilWrite;o.setTest(pt),pt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),qt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ht(i.SAMPLE_ALPHA_TO_COVERAGE):St(i.SAMPLE_ALPHA_TO_COVERAGE)}function jt(D){S!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),S=D)}function re(D){D!==yd?(ht(i.CULL_FACE),D!==P&&(D===Bc?i.cullFace(i.BACK):D===xd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):St(i.CULL_FACE),P=D}function xt(D){D!==z&&(W&&i.lineWidth(D),z=D)}function qt(D,at,J){D?(ht(i.POLYGON_OFFSET_FILL),(F!==at||V!==J)&&(i.polygonOffset(at,J),F=at,V=J)):St(i.POLYGON_OFFSET_FILL)}function At(D){D?ht(i.SCISSOR_TEST):St(i.SCISSOR_TEST)}function kt(D){D===void 0&&(D=i.TEXTURE0+Z-1),ct!==D&&(i.activeTexture(D),ct=D)}function Se(D,at,J){J===void 0&&(ct===null?J=i.TEXTURE0+Z-1:J=ct);let pt=ft[J];pt===void 0&&(pt={type:void 0,texture:void 0},ft[J]=pt),(pt.type!==D||pt.texture!==at)&&(ct!==J&&(i.activeTexture(J),ct=J),i.bindTexture(D,at||Mt[D]),pt.type=D,pt.texture=at)}function R(){let D=ft[ct];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function M(){try{i.compressedTexImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function O(){try{i.compressedTexImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function $(){try{i.texSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Y(){try{i.texSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function G(){try{i.compressedTexSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function vt(){try{i.compressedTexSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function rt(){try{i.texStorage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function yt(){try{i.texStorage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function bt(){try{i.texImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function j(){try{i.texImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ut(D){ie.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),ie.copy(D))}function Pt(D){q.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),q.copy(D))}function Ct(D,at){let J=c.get(at);J===void 0&&(J=new WeakMap,c.set(at,J));let pt=J.get(D);pt===void 0&&(pt=i.getUniformBlockIndex(at,D.name),J.set(D,pt))}function it(D,at){let pt=c.get(at).get(D);l.get(at)!==pt&&(i.uniformBlockBinding(at,pt,D.__bindingPointIndex),l.set(at,pt))}function Ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ct=null,ft={},d={},f=new WeakMap,u=[],p=null,y=!1,g=null,m=null,v=null,x=null,_=null,A=null,b=null,T=new Ht(0,0,0),C=0,E=!1,S=null,P=null,z=null,F=null,V=null,ie.set(0,0,i.canvas.width,i.canvas.height),q.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ht,disable:St,bindFramebuffer:Yt,drawBuffers:It,useProgram:ue,setBlending:I,setMaterial:Be,setFlipSided:jt,setCullFace:re,setLineWidth:xt,setPolygonOffset:qt,setScissorTest:At,activeTexture:kt,bindTexture:Se,unbindTexture:R,compressedTexImage2D:M,compressedTexImage3D:O,texImage2D:bt,texImage3D:j,updateUBOMapping:Ct,uniformBlockBinding:it,texStorage2D:rt,texStorage3D:yt,texSubImage2D:$,texSubImage3D:Y,compressedTexSubImage2D:G,compressedTexSubImage3D:vt,scissor:ut,viewport:Pt,reset:Ut}}function V_(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Tt,h=new WeakMap,d,f=new WeakMap,u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,M){return u?new OffscreenCanvas(R,M):Mr("canvas")}function y(R,M,O){let $=1,Y=Se(R);if((Y.width>O||Y.height>O)&&($=O/Math.max(Y.width,Y.height)),$<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let G=Math.floor($*Y.width),vt=Math.floor($*Y.height);d===void 0&&(d=p(G,vt));let rt=M?p(G,vt):d;return rt.width=G,rt.height=vt,rt.getContext("2d").drawImage(R,0,0,G,vt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Y.width+"x"+Y.height+") to ("+G+"x"+vt+")."),rt}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Y.width+"x"+Y.height+")."),R;return R}function g(R){return R.generateMipmaps}function m(R){i.generateMipmap(R)}function v(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(R,M,O,$,Y=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let G=M;if(M===i.RED&&(O===i.FLOAT&&(G=i.R32F),O===i.HALF_FLOAT&&(G=i.R16F),O===i.UNSIGNED_BYTE&&(G=i.R8)),M===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.R8UI),O===i.UNSIGNED_SHORT&&(G=i.R16UI),O===i.UNSIGNED_INT&&(G=i.R32UI),O===i.BYTE&&(G=i.R8I),O===i.SHORT&&(G=i.R16I),O===i.INT&&(G=i.R32I)),M===i.RG&&(O===i.FLOAT&&(G=i.RG32F),O===i.HALF_FLOAT&&(G=i.RG16F),O===i.UNSIGNED_BYTE&&(G=i.RG8)),M===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.RG8UI),O===i.UNSIGNED_SHORT&&(G=i.RG16UI),O===i.UNSIGNED_INT&&(G=i.RG32UI),O===i.BYTE&&(G=i.RG8I),O===i.SHORT&&(G=i.RG16I),O===i.INT&&(G=i.RG32I)),M===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.RGB8UI),O===i.UNSIGNED_SHORT&&(G=i.RGB16UI),O===i.UNSIGNED_INT&&(G=i.RGB32UI),O===i.BYTE&&(G=i.RGB8I),O===i.SHORT&&(G=i.RGB16I),O===i.INT&&(G=i.RGB32I)),M===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&(G=i.RGBA8UI),O===i.UNSIGNED_SHORT&&(G=i.RGBA16UI),O===i.UNSIGNED_INT&&(G=i.RGBA32UI),O===i.BYTE&&(G=i.RGBA8I),O===i.SHORT&&(G=i.RGBA16I),O===i.INT&&(G=i.RGBA32I)),M===i.RGB&&O===i.UNSIGNED_INT_5_9_9_9_REV&&(G=i.RGB9_E5),M===i.RGBA){let vt=Y?vr:$t.getTransfer($);O===i.FLOAT&&(G=i.RGBA32F),O===i.HALF_FLOAT&&(G=i.RGBA16F),O===i.UNSIGNED_BYTE&&(G=vt===ee?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&(G=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(G=i.RGB5_A1)}return(G===i.R16F||G===i.R32F||G===i.RG16F||G===i.RG32F||G===i.RGBA16F||G===i.RGBA32F)&&t.get("EXT_color_buffer_float"),G}function _(R,M){let O;return R?M===null||M===Ri||M===Hs?O=i.DEPTH24_STENCIL8:M===On?O=i.DEPTH32F_STENCIL8:M===Bs&&(O=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Ri||M===Hs?O=i.DEPTH_COMPONENT24:M===On?O=i.DEPTH_COMPONENT32F:M===Bs&&(O=i.DEPTH_COMPONENT16),O}function A(R,M){return g(R)===!0||R.isFramebufferTexture&&R.minFilter!==ln&&R.minFilter!==Mn?Math.log2(Math.max(M.width,M.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?M.mipmaps.length:1}function b(R){let M=R.target;M.removeEventListener("dispose",b),C(M),M.isVideoTexture&&h.delete(M)}function T(R){let M=R.target;M.removeEventListener("dispose",T),S(M)}function C(R){let M=n.get(R);if(M.__webglInit===void 0)return;let O=R.source,$=f.get(O);if($){let Y=$[M.__cacheKey];Y.usedTimes--,Y.usedTimes===0&&E(R),Object.keys($).length===0&&f.delete(O)}n.remove(R)}function E(R){let M=n.get(R);i.deleteTexture(M.__webglTexture);let O=R.source,$=f.get(O);delete $[M.__cacheKey],a.memory.textures--}function S(R){let M=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(M.__webglFramebuffer[$]))for(let Y=0;Y<M.__webglFramebuffer[$].length;Y++)i.deleteFramebuffer(M.__webglFramebuffer[$][Y]);else i.deleteFramebuffer(M.__webglFramebuffer[$]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[$])}else{if(Array.isArray(M.__webglFramebuffer))for(let $=0;$<M.__webglFramebuffer.length;$++)i.deleteFramebuffer(M.__webglFramebuffer[$]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let $=0;$<M.__webglColorRenderbuffer.length;$++)M.__webglColorRenderbuffer[$]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[$]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let O=R.textures;for(let $=0,Y=O.length;$<Y;$++){let G=n.get(O[$]);G.__webglTexture&&(i.deleteTexture(G.__webglTexture),a.memory.textures--),n.remove(O[$])}n.remove(R)}let P=0;function z(){P=0}function F(){let R=P;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),P+=1,R}function V(R){let M=[];return M.push(R.wrapS),M.push(R.wrapT),M.push(R.wrapR||0),M.push(R.magFilter),M.push(R.minFilter),M.push(R.anisotropy),M.push(R.internalFormat),M.push(R.format),M.push(R.type),M.push(R.generateMipmaps),M.push(R.premultiplyAlpha),M.push(R.flipY),M.push(R.unpackAlignment),M.push(R.colorSpace),M.join()}function Z(R,M){let O=n.get(R);if(R.isVideoTexture&&At(R),R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){let $=R.image;if($===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Mt(O,R,M);return}}e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+M)}function W(R,M){let O=n.get(R);if(R.version>0&&O.__version!==R.version){Mt(O,R,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+M)}function tt(R,M){let O=n.get(R);if(R.version>0&&O.__version!==R.version){Mt(O,R,M);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+M)}function H(R,M){let O=n.get(R);if(R.version>0&&O.__version!==R.version){ht(O,R,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+M)}let ct={[$a]:i.REPEAT,[yi]:i.CLAMP_TO_EDGE,[qa]:i.MIRRORED_REPEAT},ft={[ln]:i.NEAREST,[Xd]:i.NEAREST_MIPMAP_NEAREST,[Hr]:i.NEAREST_MIPMAP_LINEAR,[Mn]:i.LINEAR,[Ro]:i.LINEAR_MIPMAP_NEAREST,[Ai]:i.LINEAR_MIPMAP_LINEAR},Et={[Kd]:i.NEVER,[rf]:i.ALWAYS,[Qd]:i.LESS,[Qc]:i.LEQUAL,[tf]:i.EQUAL,[sf]:i.GEQUAL,[ef]:i.GREATER,[nf]:i.NOTEQUAL};function Vt(R,M){if(M.type===On&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===Mn||M.magFilter===Ro||M.magFilter===Hr||M.magFilter===Ai||M.minFilter===Mn||M.minFilter===Ro||M.minFilter===Hr||M.minFilter===Ai)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,ct[M.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ct[M.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ct[M.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ft[M.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ft[M.minFilter]),M.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Et[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===ln||M.minFilter!==Hr&&M.minFilter!==Ai||M.type===On&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let O=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function ie(R,M){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,M.addEventListener("dispose",b));let $=M.source,Y=f.get($);Y===void 0&&(Y={},f.set($,Y));let G=V(M);if(G!==R.__cacheKey){Y[G]===void 0&&(Y[G]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Y[G].usedTimes++;let vt=Y[R.__cacheKey];vt!==void 0&&(Y[R.__cacheKey].usedTimes--,vt.usedTimes===0&&E(M)),R.__cacheKey=G,R.__webglTexture=Y[G].texture}return O}function q(R,M,O){return Math.floor(Math.floor(R/O)/M)}function nt(R,M,O,$){let G=R.updateRanges;if(G.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,O,$,M.data);else{G.sort((j,ut)=>j.start-ut.start);let vt=0;for(let j=1;j<G.length;j++){let ut=G[vt],Pt=G[j],Ct=ut.start+ut.count,it=q(Pt.start,M.width,4),Ut=q(ut.start,M.width,4);Pt.start<=Ct+1&&it===Ut&&q(Pt.start+Pt.count-1,M.width,4)===it?ut.count=Math.max(ut.count,Pt.start+Pt.count-ut.start):(++vt,G[vt]=Pt)}G.length=vt+1;let rt=i.getParameter(i.UNPACK_ROW_LENGTH),yt=i.getParameter(i.UNPACK_SKIP_PIXELS),bt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let j=0,ut=G.length;j<ut;j++){let Pt=G[j],Ct=Math.floor(Pt.start/4),it=Math.ceil(Pt.count/4),Ut=Ct%M.width,D=Math.floor(Ct/M.width),at=it,J=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ut),i.pixelStorei(i.UNPACK_SKIP_ROWS,D),e.texSubImage2D(i.TEXTURE_2D,0,Ut,D,at,J,O,$,M.data)}R.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,rt),i.pixelStorei(i.UNPACK_SKIP_PIXELS,yt),i.pixelStorei(i.UNPACK_SKIP_ROWS,bt)}}function Mt(R,M,O){let $=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&($=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&($=i.TEXTURE_3D);let Y=ie(R,M),G=M.source;e.bindTexture($,R.__webglTexture,i.TEXTURE0+O);let vt=n.get(G);if(G.version!==vt.__version||Y===!0){e.activeTexture(i.TEXTURE0+O);let rt=$t.getPrimaries($t.workingColorSpace),yt=M.colorSpace===si?null:$t.getPrimaries(M.colorSpace),bt=M.colorSpace===si||rt===yt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);let j=y(M.image,!1,s.maxTextureSize);j=kt(M,j);let ut=r.convert(M.format,M.colorSpace),Pt=r.convert(M.type),Ct=x(M.internalFormat,ut,Pt,M.colorSpace,M.isVideoTexture);Vt($,M);let it,Ut=M.mipmaps,D=M.isVideoTexture!==!0,at=vt.__version===void 0||Y===!0,J=G.dataReady,pt=A(M,j);if(M.isDepthTexture)Ct=_(M.format===Vs,M.type),at&&(D?e.texStorage2D(i.TEXTURE_2D,1,Ct,j.width,j.height):e.texImage2D(i.TEXTURE_2D,0,Ct,j.width,j.height,0,ut,Pt,null));else if(M.isDataTexture)if(Ut.length>0){D&&at&&e.texStorage2D(i.TEXTURE_2D,pt,Ct,Ut[0].width,Ut[0].height);for(let K=0,X=Ut.length;K<X;K++)it=Ut[K],D?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,it.width,it.height,ut,Pt,it.data):e.texImage2D(i.TEXTURE_2D,K,Ct,it.width,it.height,0,ut,Pt,it.data);M.generateMipmaps=!1}else D?(at&&e.texStorage2D(i.TEXTURE_2D,pt,Ct,j.width,j.height),J&&nt(M,j,ut,Pt)):e.texImage2D(i.TEXTURE_2D,0,Ct,j.width,j.height,0,ut,Pt,j.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){D&&at&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,Ct,Ut[0].width,Ut[0].height,j.depth);for(let K=0,X=Ut.length;K<X;K++)if(it=Ut[K],M.format!==un)if(ut!==null)if(D){if(J)if(M.layerUpdates.size>0){let mt=lh(it.width,it.height,M.format,M.type);for(let Nt of M.layerUpdates){let oe=it.data.subarray(Nt*mt/it.data.BYTES_PER_ELEMENT,(Nt+1)*mt/it.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,Nt,it.width,it.height,1,ut,oe)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,it.width,it.height,j.depth,ut,it.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,K,Ct,it.width,it.height,j.depth,0,it.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else D?J&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,it.width,it.height,j.depth,ut,Pt,it.data):e.texImage3D(i.TEXTURE_2D_ARRAY,K,Ct,it.width,it.height,j.depth,0,ut,Pt,it.data)}else{D&&at&&e.texStorage2D(i.TEXTURE_2D,pt,Ct,Ut[0].width,Ut[0].height);for(let K=0,X=Ut.length;K<X;K++)it=Ut[K],M.format!==un?ut!==null?D?J&&e.compressedTexSubImage2D(i.TEXTURE_2D,K,0,0,it.width,it.height,ut,it.data):e.compressedTexImage2D(i.TEXTURE_2D,K,Ct,it.width,it.height,0,it.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):D?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,it.width,it.height,ut,Pt,it.data):e.texImage2D(i.TEXTURE_2D,K,Ct,it.width,it.height,0,ut,Pt,it.data)}else if(M.isDataArrayTexture)if(D){if(at&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,Ct,j.width,j.height,j.depth),J)if(M.layerUpdates.size>0){let K=lh(j.width,j.height,M.format,M.type);for(let X of M.layerUpdates){let mt=j.data.subarray(X*K/j.data.BYTES_PER_ELEMENT,(X+1)*K/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,X,j.width,j.height,1,ut,Pt,mt)}M.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,ut,Pt,j.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ct,j.width,j.height,j.depth,0,ut,Pt,j.data);else if(M.isData3DTexture)D?(at&&e.texStorage3D(i.TEXTURE_3D,pt,Ct,j.width,j.height,j.depth),J&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,ut,Pt,j.data)):e.texImage3D(i.TEXTURE_3D,0,Ct,j.width,j.height,j.depth,0,ut,Pt,j.data);else if(M.isFramebufferTexture){if(at)if(D)e.texStorage2D(i.TEXTURE_2D,pt,Ct,j.width,j.height);else{let K=j.width,X=j.height;for(let mt=0;mt<pt;mt++)e.texImage2D(i.TEXTURE_2D,mt,Ct,K,X,0,ut,Pt,null),K>>=1,X>>=1}}else if(Ut.length>0){if(D&&at){let K=Se(Ut[0]);e.texStorage2D(i.TEXTURE_2D,pt,Ct,K.width,K.height)}for(let K=0,X=Ut.length;K<X;K++)it=Ut[K],D?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,ut,Pt,it):e.texImage2D(i.TEXTURE_2D,K,Ct,ut,Pt,it);M.generateMipmaps=!1}else if(D){if(at){let K=Se(j);e.texStorage2D(i.TEXTURE_2D,pt,Ct,K.width,K.height)}J&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ut,Pt,j)}else e.texImage2D(i.TEXTURE_2D,0,Ct,ut,Pt,j);g(M)&&m($),vt.__version=G.version,M.onUpdate&&M.onUpdate(M)}R.__version=M.version}function ht(R,M,O){if(M.image.length!==6)return;let $=ie(R,M),Y=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+O);let G=n.get(Y);if(Y.version!==G.__version||$===!0){e.activeTexture(i.TEXTURE0+O);let vt=$t.getPrimaries($t.workingColorSpace),rt=M.colorSpace===si?null:$t.getPrimaries(M.colorSpace),yt=M.colorSpace===si||vt===rt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,yt);let bt=M.isCompressedTexture||M.image[0].isCompressedTexture,j=M.image[0]&&M.image[0].isDataTexture,ut=[];for(let X=0;X<6;X++)!bt&&!j?ut[X]=y(M.image[X],!0,s.maxCubemapSize):ut[X]=j?M.image[X].image:M.image[X],ut[X]=kt(M,ut[X]);let Pt=ut[0],Ct=r.convert(M.format,M.colorSpace),it=r.convert(M.type),Ut=x(M.internalFormat,Ct,it,M.colorSpace),D=M.isVideoTexture!==!0,at=G.__version===void 0||$===!0,J=Y.dataReady,pt=A(M,Pt);Vt(i.TEXTURE_CUBE_MAP,M);let K;if(bt){D&&at&&e.texStorage2D(i.TEXTURE_CUBE_MAP,pt,Ut,Pt.width,Pt.height);for(let X=0;X<6;X++){K=ut[X].mipmaps;for(let mt=0;mt<K.length;mt++){let Nt=K[mt];M.format!==un?Ct!==null?D?J&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt,0,0,Nt.width,Nt.height,Ct,Nt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt,Ut,Nt.width,Nt.height,0,Nt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):D?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt,0,0,Nt.width,Nt.height,Ct,it,Nt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt,Ut,Nt.width,Nt.height,0,Ct,it,Nt.data)}}}else{if(K=M.mipmaps,D&&at){K.length>0&&pt++;let X=Se(ut[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,pt,Ut,X.width,X.height)}for(let X=0;X<6;X++)if(j){D?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,ut[X].width,ut[X].height,Ct,it,ut[X].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,Ut,ut[X].width,ut[X].height,0,Ct,it,ut[X].data);for(let mt=0;mt<K.length;mt++){let oe=K[mt].image[X].image;D?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt+1,0,0,oe.width,oe.height,Ct,it,oe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt+1,Ut,oe.width,oe.height,0,Ct,it,oe.data)}}else{D?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,Ct,it,ut[X]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,Ut,Ct,it,ut[X]);for(let mt=0;mt<K.length;mt++){let Nt=K[mt];D?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt+1,0,0,Ct,it,Nt.image[X]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,mt+1,Ut,Ct,it,Nt.image[X])}}}g(M)&&m(i.TEXTURE_CUBE_MAP),G.__version=Y.version,M.onUpdate&&M.onUpdate(M)}R.__version=M.version}function St(R,M,O,$,Y,G){let vt=r.convert(O.format,O.colorSpace),rt=r.convert(O.type),yt=x(O.internalFormat,vt,rt,O.colorSpace),bt=n.get(M),j=n.get(O);if(j.__renderTarget=M,!bt.__hasExternalTextures){let ut=Math.max(1,M.width>>G),Pt=Math.max(1,M.height>>G);Y===i.TEXTURE_3D||Y===i.TEXTURE_2D_ARRAY?e.texImage3D(Y,G,yt,ut,Pt,M.depth,0,vt,rt,null):e.texImage2D(Y,G,yt,ut,Pt,0,vt,rt,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),qt(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,$,Y,j.__webglTexture,0,xt(M)):(Y===i.TEXTURE_2D||Y>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Y<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,$,Y,j.__webglTexture,G),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Yt(R,M,O){if(i.bindRenderbuffer(i.RENDERBUFFER,R),M.depthBuffer){let $=M.depthTexture,Y=$&&$.isDepthTexture?$.type:null,G=_(M.stencilBuffer,Y),vt=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,rt=xt(M);qt(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt,G,M.width,M.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt,G,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,G,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,vt,i.RENDERBUFFER,R)}else{let $=M.textures;for(let Y=0;Y<$.length;Y++){let G=$[Y],vt=r.convert(G.format,G.colorSpace),rt=r.convert(G.type),yt=x(G.internalFormat,vt,rt,G.colorSpace),bt=xt(M);O&&qt(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,bt,yt,M.width,M.height):qt(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,bt,yt,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,yt,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function It(R,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let $=n.get(M.depthTexture);$.__renderTarget=M,(!$.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),Z(M.depthTexture,0);let Y=$.__webglTexture,G=xt(M);if(M.depthTexture.format===Cs)qt(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Y,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Y,0);else if(M.depthTexture.format===Vs)qt(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Y,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Y,0);else throw new Error("Unknown depthTexture format")}function ue(R){let M=n.get(R),O=R.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==R.depthTexture){let $=R.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),$){let Y=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,$.removeEventListener("dispose",Y)};$.addEventListener("dispose",Y),M.__depthDisposeCallback=Y}M.__boundDepthTexture=$}if(R.depthTexture&&!M.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");let $=R.texture.mipmaps;$&&$.length>0?It(M.__webglFramebuffer[0],R):It(M.__webglFramebuffer,R)}else if(O){M.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[$]),M.__webglDepthbuffer[$]===void 0)M.__webglDepthbuffer[$]=i.createRenderbuffer(),Yt(M.__webglDepthbuffer[$],R,!1);else{let Y=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=M.__webglDepthbuffer[$];i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,Y,i.RENDERBUFFER,G)}}else{let $=R.texture.mipmaps;if($&&$.length>0?e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),Yt(M.__webglDepthbuffer,R,!1);else{let Y=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,Y,i.RENDERBUFFER,G)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function de(R,M,O){let $=n.get(R);M!==void 0&&St($.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&ue(R)}function Zt(R){let M=R.texture,O=n.get(R),$=n.get(M);R.addEventListener("dispose",T);let Y=R.textures,G=R.isWebGLCubeRenderTarget===!0,vt=Y.length>1;if(vt||($.__webglTexture===void 0&&($.__webglTexture=i.createTexture()),$.__version=M.version,a.memory.textures++),G){O.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer[rt]=[];for(let yt=0;yt<M.mipmaps.length;yt++)O.__webglFramebuffer[rt][yt]=i.createFramebuffer()}else O.__webglFramebuffer[rt]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer=[];for(let rt=0;rt<M.mipmaps.length;rt++)O.__webglFramebuffer[rt]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(vt)for(let rt=0,yt=Y.length;rt<yt;rt++){let bt=n.get(Y[rt]);bt.__webglTexture===void 0&&(bt.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&qt(R)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let rt=0;rt<Y.length;rt++){let yt=Y[rt];O.__webglColorRenderbuffer[rt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[rt]);let bt=r.convert(yt.format,yt.colorSpace),j=r.convert(yt.type),ut=x(yt.internalFormat,bt,j,yt.colorSpace,R.isXRRenderTarget===!0),Pt=xt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pt,ut,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+rt,i.RENDERBUFFER,O.__webglColorRenderbuffer[rt])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),Yt(O.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(G){e.bindTexture(i.TEXTURE_CUBE_MAP,$.__webglTexture),Vt(i.TEXTURE_CUBE_MAP,M);for(let rt=0;rt<6;rt++)if(M.mipmaps&&M.mipmaps.length>0)for(let yt=0;yt<M.mipmaps.length;yt++)St(O.__webglFramebuffer[rt][yt],R,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,yt);else St(O.__webglFramebuffer[rt],R,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);g(M)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(vt){for(let rt=0,yt=Y.length;rt<yt;rt++){let bt=Y[rt],j=n.get(bt);e.bindTexture(i.TEXTURE_2D,j.__webglTexture),Vt(i.TEXTURE_2D,bt),St(O.__webglFramebuffer,R,bt,i.COLOR_ATTACHMENT0+rt,i.TEXTURE_2D,0),g(bt)&&m(i.TEXTURE_2D)}e.unbindTexture()}else{let rt=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(rt=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(rt,$.__webglTexture),Vt(rt,M),M.mipmaps&&M.mipmaps.length>0)for(let yt=0;yt<M.mipmaps.length;yt++)St(O.__webglFramebuffer[yt],R,M,i.COLOR_ATTACHMENT0,rt,yt);else St(O.__webglFramebuffer,R,M,i.COLOR_ATTACHMENT0,rt,0);g(M)&&m(rt),e.unbindTexture()}R.depthBuffer&&ue(R)}function I(R){let M=R.textures;for(let O=0,$=M.length;O<$;O++){let Y=M[O];if(g(Y)){let G=v(R),vt=n.get(Y).__webglTexture;e.bindTexture(G,vt),m(G),e.unbindTexture()}}}let Be=[],jt=[];function re(R){if(R.samples>0){if(qt(R)===!1){let M=R.textures,O=R.width,$=R.height,Y=i.COLOR_BUFFER_BIT,G=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,vt=n.get(R),rt=M.length>1;if(rt)for(let bt=0;bt<M.length;bt++)e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,vt.__webglMultisampledFramebuffer);let yt=R.texture.mipmaps;yt&&yt.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,vt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,vt.__webglFramebuffer);for(let bt=0;bt<M.length;bt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Y|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Y|=i.STENCIL_BUFFER_BIT)),rt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,vt.__webglColorRenderbuffer[bt]);let j=n.get(M[bt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,j,0)}i.blitFramebuffer(0,0,O,$,0,0,O,$,Y,i.NEAREST),l===!0&&(Be.length=0,jt.length=0,Be.push(i.COLOR_ATTACHMENT0+bt),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Be.push(G),jt.push(G),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,jt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Be))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),rt)for(let bt=0;bt<M.length;bt++){e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,vt.__webglColorRenderbuffer[bt]);let j=n.get(M[bt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,j,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,vt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let M=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function xt(R){return Math.min(s.maxSamples,R.samples)}function qt(R){let M=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function At(R){let M=a.render.frame;h.get(R)!==M&&(h.set(R,M),R.update())}function kt(R,M){let O=R.colorSpace,$=R.format,Y=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||O!==qi&&O!==si&&($t.getTransfer(O)===ee?($!==un||Y!==Fn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),M}function Se(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=z,this.setTexture2D=Z,this.setTexture2DArray=W,this.setTexture3D=tt,this.setTextureCube=H,this.rebindTextures=de,this.setupRenderTarget=Zt,this.updateRenderTargetMipmap=I,this.updateMultisampleRenderTarget=re,this.setupDepthRenderbuffer=ue,this.setupFrameBufferTexture=St,this.useMultisampledRTT=qt}function G_(i,t){function e(n,s=si){let r,a=$t.getTransfer(s);if(n===Fn)return i.UNSIGNED_BYTE;if(n===Po)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Io)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Xc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===$c)return i.BYTE;if(n===qc)return i.SHORT;if(n===Bs)return i.UNSIGNED_SHORT;if(n===Co)return i.INT;if(n===Ri)return i.UNSIGNED_INT;if(n===On)return i.FLOAT;if(n===zs)return i.HALF_FLOAT;if(n===Yc)return i.ALPHA;if(n===Zc)return i.RGB;if(n===un)return i.RGBA;if(n===Cs)return i.DEPTH_COMPONENT;if(n===Vs)return i.DEPTH_STENCIL;if(n===jc)return i.RED;if(n===Lo)return i.RED_INTEGER;if(n===Jc)return i.RG;if(n===Do)return i.RG_INTEGER;if(n===Uo)return i.RGBA_INTEGER;if(n===Vr||n===Gr||n===Wr||n===$r)if(a===ee)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Vr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===$r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Vr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Gr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Wr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===$r)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===No||n===Fo||n===Oo||n===ko)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===No)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Fo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ko)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Bo||n===zo||n===Ho)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Bo||n===zo)return a===ee?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ho)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Vo||n===Go||n===Wo||n===$o||n===qo||n===Xo||n===Yo||n===Zo||n===jo||n===Jo||n===Ko||n===Qo||n===tl||n===el)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Vo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Go)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Wo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===$o)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===qo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Xo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Yo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Zo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===jo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Jo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ko)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Qo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===tl)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===el)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===qr||n===nl||n===il)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===qr)return a===ee?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===nl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===il)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Kc||n===sl||n===rl||n===al)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===qr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===sl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===rl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===al)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Hs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var W_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,$_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,bh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Xe,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new En({vertexShader:W_,fragmentShader:$_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Re(new Dr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Mh=class extends Pn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,f=null,u=null,p=null,y=new bh,g=e.getContextAttributes(),m=null,v=null,x=[],_=[],A=new Tt,b=null,T=new Ue;T.viewport=new ge;let C=new Ue;C.viewport=new ge;let E=[T,C],S=new yo,P=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let nt=x[q];return nt===void 0&&(nt=new Ds,x[q]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(q){let nt=x[q];return nt===void 0&&(nt=new Ds,x[q]=nt),nt.getGripSpace()},this.getHand=function(q){let nt=x[q];return nt===void 0&&(nt=new Ds,x[q]=nt),nt.getHandSpace()};function F(q){let nt=_.indexOf(q.inputSource);if(nt===-1)return;let Mt=x[nt];Mt!==void 0&&(Mt.update(q.inputSource,q.frame,c||a),Mt.dispatchEvent({type:q.type,data:q.inputSource}))}function V(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",Z);for(let q=0;q<x.length;q++){let nt=_[q];nt!==null&&(_[q]=null,x[q].disconnect(nt))}P=null,z=null,y.reset(),t.setRenderTarget(m),u=null,f=null,d=null,s=null,v=null,ie.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return d},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",V),s.addEventListener("inputsourceschange",Z),g.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(A),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,ht=null,St=null;g.depth&&(St=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=g.stencil?Vs:Cs,ht=g.stencil?Hs:Ri);let Yt={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(Yt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new In(f.textureWidth,f.textureHeight,{format:un,type:Fn,depthTexture:new Lr(f.textureWidth,f.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let Mt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,Mt),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),v=new In(u.framebufferWidth,u.framebufferHeight,{format:un,type:Fn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ie.setContext(s),ie.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function Z(q){for(let nt=0;nt<q.removed.length;nt++){let Mt=q.removed[nt],ht=_.indexOf(Mt);ht>=0&&(_[ht]=null,x[ht].disconnect(Mt))}for(let nt=0;nt<q.added.length;nt++){let Mt=q.added[nt],ht=_.indexOf(Mt);if(ht===-1){for(let Yt=0;Yt<x.length;Yt++)if(Yt>=_.length){_.push(Mt),ht=Yt;break}else if(_[Yt]===null){_[Yt]=Mt,ht=Yt;break}if(ht===-1)break}let St=x[ht];St&&St.connect(Mt)}}let W=new L,tt=new L;function H(q,nt,Mt){W.setFromMatrixPosition(nt.matrixWorld),tt.setFromMatrixPosition(Mt.matrixWorld);let ht=W.distanceTo(tt),St=nt.projectionMatrix.elements,Yt=Mt.projectionMatrix.elements,It=St[14]/(St[10]-1),ue=St[14]/(St[10]+1),de=(St[9]+1)/St[5],Zt=(St[9]-1)/St[5],I=(St[8]-1)/St[0],Be=(Yt[8]+1)/Yt[0],jt=It*I,re=It*Be,xt=ht/(-I+Be),qt=xt*-I;if(nt.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(qt),q.translateZ(xt),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),St[10]===-1)q.projectionMatrix.copy(nt.projectionMatrix),q.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{let At=It+xt,kt=ue+xt,Se=jt-qt,R=re+(ht-qt),M=de*ue/kt*At,O=Zt*ue/kt*At;q.projectionMatrix.makePerspective(Se,R,M,O,At,kt),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function ct(q,nt){nt===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(nt.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let nt=q.near,Mt=q.far;y.texture!==null&&(y.depthNear>0&&(nt=y.depthNear),y.depthFar>0&&(Mt=y.depthFar)),S.near=C.near=T.near=nt,S.far=C.far=T.far=Mt,(P!==S.near||z!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),P=S.near,z=S.far),T.layers.mask=q.layers.mask|2,C.layers.mask=q.layers.mask|4,S.layers.mask=T.layers.mask|C.layers.mask;let ht=q.parent,St=S.cameras;ct(S,ht);for(let Yt=0;Yt<St.length;Yt++)ct(St[Yt],ht);St.length===2?H(S,T,C):S.projectionMatrix.copy(T.projectionMatrix),ft(q,S,ht)};function ft(q,nt,Mt){Mt===null?q.matrix.copy(nt.matrixWorld):(q.matrix.copy(Mt.matrixWorld),q.matrix.invert(),q.matrix.multiply(nt.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(nt.projectionMatrix),q.projectionMatrixInverse.copy(nt.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Ps*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&u===null))return l},this.setFoveation=function(q){l=q,f!==null&&(f.fixedFoveation=q),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=q)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(S)};let Et=null;function Vt(q,nt){if(h=nt.getViewerPose(c||a),p=nt,h!==null){let Mt=h.views;u!==null&&(t.setRenderTargetFramebuffer(v,u.framebuffer),t.setRenderTarget(v));let ht=!1;Mt.length!==S.cameras.length&&(S.cameras.length=0,ht=!0);for(let It=0;It<Mt.length;It++){let ue=Mt[It],de=null;if(u!==null)de=u.getViewport(ue);else{let I=d.getViewSubImage(f,ue);de=I.viewport,It===0&&(t.setRenderTargetTextures(v,I.colorTexture,I.depthStencilTexture),t.setRenderTarget(v))}let Zt=E[It];Zt===void 0&&(Zt=new Ue,Zt.layers.enable(It),Zt.viewport=new ge,E[It]=Zt),Zt.matrix.fromArray(ue.transform.matrix),Zt.matrix.decompose(Zt.position,Zt.quaternion,Zt.scale),Zt.projectionMatrix.fromArray(ue.projectionMatrix),Zt.projectionMatrixInverse.copy(Zt.projectionMatrix).invert(),Zt.viewport.set(de.x,de.y,de.width,de.height),It===0&&(S.matrix.copy(Zt.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),ht===!0&&S.cameras.push(Zt)}let St=s.enabledFeatures;if(St&&St.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&d){let It=d.getDepthInformation(Mt[0]);It&&It.isValid&&It.texture&&y.init(t,It,s.renderState)}}for(let Mt=0;Mt<x.length;Mt++){let ht=_[Mt],St=x[Mt];ht!==null&&St!==void 0&&St.update(ht,nt,c||a)}Et&&Et(q,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),p=null}let ie=new Of;ie.setAnimationLoop(Vt),this.setAnimationLoop=function(q){Et=q},this.dispose=function(){}}},es=new Ln,q_=new he;function X_(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,rh(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,v,x,_){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),d(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&u(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),y(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,v,x):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Ge&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Ge&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let v=t.get(m),x=v.envMap,_=v.envMapRotation;x&&(g.envMap.value=x,es.copy(_),es.x*=-1,es.y*=-1,es.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(es.y*=-1,es.z*=-1),g.envMapRotation.value.setFromMatrix4(q_.makeRotationFromEuler(es)),g.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,v,x){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*v,g.scale.value=x*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function d(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function u(g,m,v){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ge&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function y(g,m){let v=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Y_(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,x){let _=x.program;n.uniformBlockBinding(v,_)}function c(v,x){let _=s[v.id];_===void 0&&(p(v),_=h(v),s[v.id]=_,v.addEventListener("dispose",g));let A=x.program;n.updateUBOMapping(v,A);let b=t.render.frame;r[v.id]!==b&&(f(v),r[v.id]=b)}function h(v){let x=d();v.__bindingPointIndex=x;let _=i.createBuffer(),A=v.__size,b=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,A,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,_),_}function d(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let x=s[v.id],_=v.uniforms,A=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let b=0,T=_.length;b<T;b++){let C=Array.isArray(_[b])?_[b]:[_[b]];for(let E=0,S=C.length;E<S;E++){let P=C[E];if(u(P,b,E,A)===!0){let z=P.__offset,F=Array.isArray(P.value)?P.value:[P.value],V=0;for(let Z=0;Z<F.length;Z++){let W=F[Z],tt=y(W);typeof W=="number"||typeof W=="boolean"?(P.__data[0]=W,i.bufferSubData(i.UNIFORM_BUFFER,z+V,P.__data)):W.isMatrix3?(P.__data[0]=W.elements[0],P.__data[1]=W.elements[1],P.__data[2]=W.elements[2],P.__data[3]=0,P.__data[4]=W.elements[3],P.__data[5]=W.elements[4],P.__data[6]=W.elements[5],P.__data[7]=0,P.__data[8]=W.elements[6],P.__data[9]=W.elements[7],P.__data[10]=W.elements[8],P.__data[11]=0):(W.toArray(P.__data,V),V+=tt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,z,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(v,x,_,A){let b=v.value,T=x+"_"+_;if(A[T]===void 0)return typeof b=="number"||typeof b=="boolean"?A[T]=b:A[T]=b.clone(),!0;{let C=A[T];if(typeof b=="number"||typeof b=="boolean"){if(C!==b)return A[T]=b,!0}else if(C.equals(b)===!1)return C.copy(b),!0}return!1}function p(v){let x=v.uniforms,_=0,A=16;for(let T=0,C=x.length;T<C;T++){let E=Array.isArray(x[T])?x[T]:[x[T]];for(let S=0,P=E.length;S<P;S++){let z=E[S],F=Array.isArray(z.value)?z.value:[z.value];for(let V=0,Z=F.length;V<Z;V++){let W=F[V],tt=y(W),H=_%A,ct=H%tt.boundary,ft=H+ct;_+=ct,ft!==0&&A-ft<tt.storage&&(_+=A-ft),z.__data=new Float32Array(tt.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=_,_+=tt.storage}}}let b=_%A;return b>0&&(_+=A-b),v.__size=_,v.__cache={},this}function y(v){let x={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(x.boundary=4,x.storage=4):v.isVector2?(x.boundary=8,x.storage=8):v.isVector3||v.isColor?(x.boundary=16,x.storage=12):v.isVector4?(x.boundary=16,x.storage=16):v.isMatrix3?(x.boundary=48,x.storage=48):v.isMatrix4?(x.boundary=64,x.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),x}function g(v){let x=v.target;x.removeEventListener("dispose",g);let _=a.indexOf(x.__bindingPointIndex);a.splice(_,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function m(){for(let v in s)i.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var ul=class{constructor(t={}){let{canvas:e=af(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let u;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=n.getContextAttributes().alpha}else u=a;let p=new Uint32Array(4),y=new Int32Array(4),g=null,m=null,v=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ii,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,A=!1;this._outputColorSpace=Ve;let b=0,T=0,C=null,E=-1,S=null,P=new ge,z=new ge,F=null,V=new Ht(0),Z=0,W=e.width,tt=e.height,H=1,ct=null,ft=null,Et=new ge(0,0,W,tt),Vt=new ge(0,0,W,tt),ie=!1,q=new Ir,nt=!1,Mt=!1,ht=new he,St=new he,Yt=new L,It=new ge,ue={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},de=!1;function Zt(){return C===null?H:1}let I=n;function Be(w,U){return e.getContext(w,U)}try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${xo}`),e.addEventListener("webglcontextlost",pt,!1),e.addEventListener("webglcontextrestored",K,!1),e.addEventListener("webglcontextcreationerror",X,!1),I===null){let U="webgl2";if(I=Be(U,w),I===null)throw Be(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let jt,re,xt,qt,At,kt,Se,R,M,O,$,Y,G,vt,rt,yt,bt,j,ut,Pt,Ct,it,Ut,D;function at(){jt=new dx(I),jt.init(),it=new G_(I,jt),re=new rx(I,jt,t,it),xt=new H_(I,jt),re.reverseDepthBuffer&&f&&xt.buffers.depth.setReversed(!0),qt=new mx(I),At=new R_,kt=new V_(I,jt,xt,At,re,it,qt),Se=new ox(_),R=new ux(_),M=new bg(I),Ut=new ix(I,M),O=new fx(I,M,qt,Ut),$=new yx(I,O,M,qt),ut=new gx(I,re,kt),yt=new ax(At),Y=new A_(_,Se,R,jt,re,Ut,yt),G=new X_(_,At),vt=new P_,rt=new F_(jt),j=new nx(_,Se,R,xt,$,u,l),bt=new B_(_,$,re),D=new Y_(I,qt,re,xt),Pt=new sx(I,jt,qt),Ct=new px(I,jt,qt),qt.programs=Y.programs,_.capabilities=re,_.extensions=jt,_.properties=At,_.renderLists=vt,_.shadowMap=bt,_.state=xt,_.info=qt}at();let J=new Mh(_,I);this.xr=J,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let w=jt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=jt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(w){w!==void 0&&(H=w,this.setSize(W,tt,!1))},this.getSize=function(w){return w.set(W,tt)},this.setSize=function(w,U,k=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=w,tt=U,e.width=Math.floor(w*H),e.height=Math.floor(U*H),k===!0&&(e.style.width=w+"px",e.style.height=U+"px"),this.setViewport(0,0,w,U)},this.getDrawingBufferSize=function(w){return w.set(W*H,tt*H).floor()},this.setDrawingBufferSize=function(w,U,k){W=w,tt=U,H=k,e.width=Math.floor(w*k),e.height=Math.floor(U*k),this.setViewport(0,0,w,U)},this.getCurrentViewport=function(w){return w.copy(P)},this.getViewport=function(w){return w.copy(Et)},this.setViewport=function(w,U,k,B){w.isVector4?Et.set(w.x,w.y,w.z,w.w):Et.set(w,U,k,B),xt.viewport(P.copy(Et).multiplyScalar(H).round())},this.getScissor=function(w){return w.copy(Vt)},this.setScissor=function(w,U,k,B){w.isVector4?Vt.set(w.x,w.y,w.z,w.w):Vt.set(w,U,k,B),xt.scissor(z.copy(Vt).multiplyScalar(H).round())},this.getScissorTest=function(){return ie},this.setScissorTest=function(w){xt.setScissorTest(ie=w)},this.setOpaqueSort=function(w){ct=w},this.setTransparentSort=function(w){ft=w},this.getClearColor=function(w){return w.copy(j.getClearColor())},this.setClearColor=function(){j.setClearColor(...arguments)},this.getClearAlpha=function(){return j.getClearAlpha()},this.setClearAlpha=function(){j.setClearAlpha(...arguments)},this.clear=function(w=!0,U=!0,k=!0){let B=0;if(w){let N=!1;if(C!==null){let Q=C.texture.format;N=Q===Uo||Q===Do||Q===Lo}if(N){let Q=C.texture.type,ot=Q===Fn||Q===Ri||Q===Bs||Q===Hs||Q===Po||Q===Io,gt=j.getClearColor(),dt=j.getClearAlpha(),Lt=gt.r,Dt=gt.g,wt=gt.b;ot?(p[0]=Lt,p[1]=Dt,p[2]=wt,p[3]=dt,I.clearBufferuiv(I.COLOR,0,p)):(y[0]=Lt,y[1]=Dt,y[2]=wt,y[3]=dt,I.clearBufferiv(I.COLOR,0,y))}else B|=I.COLOR_BUFFER_BIT}U&&(B|=I.DEPTH_BUFFER_BIT),k&&(B|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",pt,!1),e.removeEventListener("webglcontextrestored",K,!1),e.removeEventListener("webglcontextcreationerror",X,!1),j.dispose(),vt.dispose(),rt.dispose(),At.dispose(),Se.dispose(),R.dispose(),$.dispose(),Ut.dispose(),D.dispose(),Y.dispose(),J.dispose(),J.removeEventListener("sessionstart",Qh),J.removeEventListener("sessionend",tu),Di.stop()};function pt(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function K(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let w=qt.autoReset,U=bt.enabled,k=bt.autoUpdate,B=bt.needsUpdate,N=bt.type;at(),qt.autoReset=w,bt.enabled=U,bt.autoUpdate=k,bt.needsUpdate=B,bt.type=N}function X(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function mt(w){let U=w.target;U.removeEventListener("dispose",mt),Nt(U)}function Nt(w){oe(w),At.remove(w)}function oe(w){let U=At.get(w).programs;U!==void 0&&(U.forEach(function(k){Y.releaseProgram(k)}),w.isShaderMaterial&&Y.releaseShaderCache(w))}this.renderBufferDirect=function(w,U,k,B,N,Q){U===null&&(U=ue);let ot=N.isMesh&&N.matrixWorld.determinant()<0,gt=Jp(w,U,k,B,N);xt.setMaterial(B,ot);let dt=k.index,Lt=1;if(B.wireframe===!0){if(dt=O.getWireframeAttribute(k),dt===void 0)return;Lt=2}let Dt=k.drawRange,wt=k.attributes.position,Gt=Dt.start*Lt,Qt=(Dt.start+Dt.count)*Lt;Q!==null&&(Gt=Math.max(Gt,Q.start*Lt),Qt=Math.min(Qt,(Q.start+Q.count)*Lt)),dt!==null?(Gt=Math.max(Gt,0),Qt=Math.min(Qt,dt.count)):wt!=null&&(Gt=Math.max(Gt,0),Qt=Math.min(Qt,wt.count));let fe=Qt-Gt;if(fe<0||fe===1/0)return;Ut.setup(N,B,gt,k,dt);let me,Xt=Pt;if(dt!==null&&(me=M.get(dt),Xt=Ct,Xt.setIndex(me)),N.isMesh)B.wireframe===!0?(xt.setLineWidth(B.wireframeLinewidth*Zt()),Xt.setMode(I.LINES)):Xt.setMode(I.TRIANGLES);else if(N.isLine){let Rt=B.linewidth;Rt===void 0&&(Rt=1),xt.setLineWidth(Rt*Zt()),N.isLineSegments?Xt.setMode(I.LINES):N.isLineLoop?Xt.setMode(I.LINE_LOOP):Xt.setMode(I.LINE_STRIP)}else N.isPoints?Xt.setMode(I.POINTS):N.isSprite&&Xt.setMode(I.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Xi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Xt.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(jt.get("WEBGL_multi_draw"))Xt.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let Rt=N._multiDrawStarts,Ce=N._multiDrawCounts,Jt=N._multiDrawCount,gn=dt?M.get(dt).bytesPerElement:1,cs=At.get(B).currentProgram.getUniforms();for(let Ze=0;Ze<Jt;Ze++)cs.setValue(I,"_gl_DrawID",Ze),Xt.render(Rt[Ze]/gn,Ce[Ze])}else if(N.isInstancedMesh)Xt.renderInstances(Gt,fe,N.count);else if(k.isInstancedBufferGeometry){let Rt=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,Ce=Math.min(k.instanceCount,Rt);Xt.renderInstances(Gt,fe,Ce)}else Xt.render(Gt,fe)};function Kt(w,U,k){w.transparent===!0&&w.side===hn&&w.forceSinglePass===!1?(w.side=Ge,w.needsUpdate=!0,ia(w,U,k),w.side=Qn,w.needsUpdate=!0,ia(w,U,k),w.side=hn):ia(w,U,k)}this.compile=function(w,U,k=null){k===null&&(k=w),m=rt.get(k),m.init(U),x.push(m),k.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(m.pushLight(N),N.castShadow&&m.pushShadow(N))}),w!==k&&w.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(m.pushLight(N),N.castShadow&&m.pushShadow(N))}),m.setupLights();let B=new Set;return w.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let Q=N.material;if(Q)if(Array.isArray(Q))for(let ot=0;ot<Q.length;ot++){let gt=Q[ot];Kt(gt,k,N),B.add(gt)}else Kt(Q,k,N),B.add(Q)}),m=x.pop(),B},this.compileAsync=function(w,U,k=null){let B=this.compile(w,U,k);return new Promise(N=>{function Q(){if(B.forEach(function(ot){At.get(ot).currentProgram.isReady()&&B.delete(ot)}),B.size===0){N(w);return}setTimeout(Q,10)}jt.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let mn=null;function Hn(w){mn&&mn(w)}function Qh(){Di.stop()}function tu(){Di.start()}let Di=new Of;Di.setAnimationLoop(Hn),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(w){mn=w,J.setAnimationLoop(w),w===null?Di.stop():Di.start()},J.addEventListener("sessionstart",Qh),J.addEventListener("sessionend",tu),this.render=function(w,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(U),U=J.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,U,C),m=rt.get(w,x.length),m.init(U),x.push(m),St.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),q.setFromProjectionMatrix(St),Mt=this.localClippingEnabled,nt=yt.init(this.clippingPlanes,Mt),g=vt.get(w,v.length),g.init(),v.push(g),J.enabled===!0&&J.isPresenting===!0){let Q=_.xr.getDepthSensingMesh();Q!==null&&Vl(Q,U,-1/0,_.sortObjects)}Vl(w,U,0,_.sortObjects),g.finish(),_.sortObjects===!0&&g.sort(ct,ft),de=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,de&&j.addToRenderList(g,w),this.info.render.frame++,nt===!0&&yt.beginShadows();let k=m.state.shadowsArray;bt.render(k,w,U),nt===!0&&yt.endShadows(),this.info.autoReset===!0&&this.info.reset();let B=g.opaque,N=g.transmissive;if(m.setupLights(),U.isArrayCamera){let Q=U.cameras;if(N.length>0)for(let ot=0,gt=Q.length;ot<gt;ot++){let dt=Q[ot];nu(B,N,w,dt)}de&&j.render(w);for(let ot=0,gt=Q.length;ot<gt;ot++){let dt=Q[ot];eu(g,w,dt,dt.viewport)}}else N.length>0&&nu(B,N,w,U),de&&j.render(w),eu(g,w,U);C!==null&&T===0&&(kt.updateMultisampleRenderTarget(C),kt.updateRenderTargetMipmap(C)),w.isScene===!0&&w.onAfterRender(_,w,U),Ut.resetDefaultState(),E=-1,S=null,x.pop(),x.length>0?(m=x[x.length-1],nt===!0&&yt.setGlobalState(_.clippingPlanes,m.state.camera)):m=null,v.pop(),v.length>0?g=v[v.length-1]:g=null};function Vl(w,U,k,B){if(w.visible===!1)return;if(w.layers.test(U.layers)){if(w.isGroup)k=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(U);else if(w.isLight)m.pushLight(w),w.castShadow&&m.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||q.intersectsSprite(w)){B&&It.setFromMatrixPosition(w.matrixWorld).applyMatrix4(St);let ot=$.update(w),gt=w.material;gt.visible&&g.push(w,ot,gt,k,It.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||q.intersectsObject(w))){let ot=$.update(w),gt=w.material;if(B&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),It.copy(w.boundingSphere.center)):(ot.boundingSphere===null&&ot.computeBoundingSphere(),It.copy(ot.boundingSphere.center)),It.applyMatrix4(w.matrixWorld).applyMatrix4(St)),Array.isArray(gt)){let dt=ot.groups;for(let Lt=0,Dt=dt.length;Lt<Dt;Lt++){let wt=dt[Lt],Gt=gt[wt.materialIndex];Gt&&Gt.visible&&g.push(w,ot,Gt,k,It.z,wt)}}else gt.visible&&g.push(w,ot,gt,k,It.z,null)}}let Q=w.children;for(let ot=0,gt=Q.length;ot<gt;ot++)Vl(Q[ot],U,k,B)}function eu(w,U,k,B){let N=w.opaque,Q=w.transmissive,ot=w.transparent;m.setupLightsView(k),nt===!0&&yt.setGlobalState(_.clippingPlanes,k),B&&xt.viewport(P.copy(B)),N.length>0&&na(N,U,k),Q.length>0&&na(Q,U,k),ot.length>0&&na(ot,U,k),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function nu(w,U,k,B){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[B.id]===void 0&&(m.state.transmissionRenderTarget[B.id]=new In(1,1,{generateMipmaps:!0,type:jt.has("EXT_color_buffer_half_float")||jt.has("EXT_color_buffer_float")?zs:Fn,minFilter:Ai,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:$t.workingColorSpace}));let Q=m.state.transmissionRenderTarget[B.id],ot=B.viewport||P;Q.setSize(ot.z*_.transmissionResolutionScale,ot.w*_.transmissionResolutionScale);let gt=_.getRenderTarget();_.setRenderTarget(Q),_.getClearColor(V),Z=_.getClearAlpha(),Z<1&&_.setClearColor(16777215,.5),_.clear(),de&&j.render(k);let dt=_.toneMapping;_.toneMapping=ii;let Lt=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),m.setupLightsView(B),nt===!0&&yt.setGlobalState(_.clippingPlanes,B),na(w,k,B),kt.updateMultisampleRenderTarget(Q),kt.updateRenderTargetMipmap(Q),jt.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let wt=0,Gt=U.length;wt<Gt;wt++){let Qt=U[wt],fe=Qt.object,me=Qt.geometry,Xt=Qt.material,Rt=Qt.group;if(Xt.side===hn&&fe.layers.test(B.layers)){let Ce=Xt.side;Xt.side=Ge,Xt.needsUpdate=!0,iu(fe,k,B,me,Xt,Rt),Xt.side=Ce,Xt.needsUpdate=!0,Dt=!0}}Dt===!0&&(kt.updateMultisampleRenderTarget(Q),kt.updateRenderTargetMipmap(Q))}_.setRenderTarget(gt),_.setClearColor(V,Z),Lt!==void 0&&(B.viewport=Lt),_.toneMapping=dt}function na(w,U,k){let B=U.isScene===!0?U.overrideMaterial:null;for(let N=0,Q=w.length;N<Q;N++){let ot=w[N],gt=ot.object,dt=ot.geometry,Lt=ot.group,Dt=ot.material;Dt.allowOverride===!0&&B!==null&&(Dt=B),gt.layers.test(k.layers)&&iu(gt,U,k,dt,Dt,Lt)}}function iu(w,U,k,B,N,Q){w.onBeforeRender(_,U,k,B,N,Q),w.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),N.onBeforeRender(_,U,k,B,w,Q),N.transparent===!0&&N.side===hn&&N.forceSinglePass===!1?(N.side=Ge,N.needsUpdate=!0,_.renderBufferDirect(k,U,B,N,w,Q),N.side=Qn,N.needsUpdate=!0,_.renderBufferDirect(k,U,B,N,w,Q),N.side=hn):_.renderBufferDirect(k,U,B,N,w,Q),w.onAfterRender(_,U,k,B,N,Q)}function ia(w,U,k){U.isScene!==!0&&(U=ue);let B=At.get(w),N=m.state.lights,Q=m.state.shadowsArray,ot=N.state.version,gt=Y.getParameters(w,N.state,Q,U,k),dt=Y.getProgramCacheKey(gt),Lt=B.programs;B.environment=w.isMeshStandardMaterial?U.environment:null,B.fog=U.fog,B.envMap=(w.isMeshStandardMaterial?R:Se).get(w.envMap||B.environment),B.envMapRotation=B.environment!==null&&w.envMap===null?U.environmentRotation:w.envMapRotation,Lt===void 0&&(w.addEventListener("dispose",mt),Lt=new Map,B.programs=Lt);let Dt=Lt.get(dt);if(Dt!==void 0){if(B.currentProgram===Dt&&B.lightsStateVersion===ot)return ru(w,gt),Dt}else gt.uniforms=Y.getUniforms(w),w.onBeforeCompile(gt,_),Dt=Y.acquireProgram(gt,dt),Lt.set(dt,Dt),B.uniforms=gt.uniforms;let wt=B.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(wt.clippingPlanes=yt.uniform),ru(w,gt),B.needsLights=Qp(w),B.lightsStateVersion=ot,B.needsLights&&(wt.ambientLightColor.value=N.state.ambient,wt.lightProbe.value=N.state.probe,wt.directionalLights.value=N.state.directional,wt.directionalLightShadows.value=N.state.directionalShadow,wt.spotLights.value=N.state.spot,wt.spotLightShadows.value=N.state.spotShadow,wt.rectAreaLights.value=N.state.rectArea,wt.ltc_1.value=N.state.rectAreaLTC1,wt.ltc_2.value=N.state.rectAreaLTC2,wt.pointLights.value=N.state.point,wt.pointLightShadows.value=N.state.pointShadow,wt.hemisphereLights.value=N.state.hemi,wt.directionalShadowMap.value=N.state.directionalShadowMap,wt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,wt.spotShadowMap.value=N.state.spotShadowMap,wt.spotLightMatrix.value=N.state.spotLightMatrix,wt.spotLightMap.value=N.state.spotLightMap,wt.pointShadowMap.value=N.state.pointShadowMap,wt.pointShadowMatrix.value=N.state.pointShadowMatrix),B.currentProgram=Dt,B.uniformsList=null,Dt}function su(w){if(w.uniformsList===null){let U=w.currentProgram.getUniforms();w.uniformsList=$s.seqWithValue(U.seq,w.uniforms)}return w.uniformsList}function ru(w,U){let k=At.get(w);k.outputColorSpace=U.outputColorSpace,k.batching=U.batching,k.batchingColor=U.batchingColor,k.instancing=U.instancing,k.instancingColor=U.instancingColor,k.instancingMorph=U.instancingMorph,k.skinning=U.skinning,k.morphTargets=U.morphTargets,k.morphNormals=U.morphNormals,k.morphColors=U.morphColors,k.morphTargetsCount=U.morphTargetsCount,k.numClippingPlanes=U.numClippingPlanes,k.numIntersection=U.numClipIntersection,k.vertexAlphas=U.vertexAlphas,k.vertexTangents=U.vertexTangents,k.toneMapping=U.toneMapping}function Jp(w,U,k,B,N){U.isScene!==!0&&(U=ue),kt.resetTextureUnits();let Q=U.fog,ot=B.isMeshStandardMaterial?U.environment:null,gt=C===null?_.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:qi,dt=(B.isMeshStandardMaterial?R:Se).get(B.envMap||ot),Lt=B.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,Dt=!!k.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),wt=!!k.morphAttributes.position,Gt=!!k.morphAttributes.normal,Qt=!!k.morphAttributes.color,fe=ii;B.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(fe=_.toneMapping);let me=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,Xt=me!==void 0?me.length:0,Rt=At.get(B),Ce=m.state.lights;if(nt===!0&&(Mt===!0||w!==S)){let ze=w===S&&B.id===E;yt.setState(B,w,ze)}let Jt=!1;B.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==Ce.state.version||Rt.outputColorSpace!==gt||N.isBatchedMesh&&Rt.batching===!1||!N.isBatchedMesh&&Rt.batching===!0||N.isBatchedMesh&&Rt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Rt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Rt.instancing===!1||!N.isInstancedMesh&&Rt.instancing===!0||N.isSkinnedMesh&&Rt.skinning===!1||!N.isSkinnedMesh&&Rt.skinning===!0||N.isInstancedMesh&&Rt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Rt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Rt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Rt.instancingMorph===!1&&N.morphTexture!==null||Rt.envMap!==dt||B.fog===!0&&Rt.fog!==Q||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==yt.numPlanes||Rt.numIntersection!==yt.numIntersection)||Rt.vertexAlphas!==Lt||Rt.vertexTangents!==Dt||Rt.morphTargets!==wt||Rt.morphNormals!==Gt||Rt.morphColors!==Qt||Rt.toneMapping!==fe||Rt.morphTargetsCount!==Xt)&&(Jt=!0):(Jt=!0,Rt.__version=B.version);let gn=Rt.currentProgram;Jt===!0&&(gn=ia(B,U,N));let cs=!1,Ze=!1,Ks=!1,ce=gn.getUniforms(),sn=Rt.uniforms;if(xt.useProgram(gn.program)&&(cs=!0,Ze=!0,Ks=!0),B.id!==E&&(E=B.id,Ze=!0),cs||S!==w){xt.buffers.depth.getReversed()?(ht.copy(w.projectionMatrix),lf(ht),cf(ht),ce.setValue(I,"projectionMatrix",ht)):ce.setValue(I,"projectionMatrix",w.projectionMatrix),ce.setValue(I,"viewMatrix",w.matrixWorldInverse);let $e=ce.map.cameraPosition;$e!==void 0&&$e.setValue(I,Yt.setFromMatrixPosition(w.matrixWorld)),re.logarithmicDepthBuffer&&ce.setValue(I,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&ce.setValue(I,"isOrthographic",w.isOrthographicCamera===!0),S!==w&&(S=w,Ze=!0,Ks=!0)}if(N.isSkinnedMesh){ce.setOptional(I,N,"bindMatrix"),ce.setOptional(I,N,"bindMatrixInverse");let ze=N.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),ce.setValue(I,"boneTexture",ze.boneTexture,kt))}N.isBatchedMesh&&(ce.setOptional(I,N,"batchingTexture"),ce.setValue(I,"batchingTexture",N._matricesTexture,kt),ce.setOptional(I,N,"batchingIdTexture"),ce.setValue(I,"batchingIdTexture",N._indirectTexture,kt),ce.setOptional(I,N,"batchingColorTexture"),N._colorsTexture!==null&&ce.setValue(I,"batchingColorTexture",N._colorsTexture,kt));let rn=k.morphAttributes;if((rn.position!==void 0||rn.normal!==void 0||rn.color!==void 0)&&ut.update(N,k,gn),(Ze||Rt.receiveShadow!==N.receiveShadow)&&(Rt.receiveShadow=N.receiveShadow,ce.setValue(I,"receiveShadow",N.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(sn.envMap.value=dt,sn.flipEnvMap.value=dt.isCubeTexture&&dt.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&U.environment!==null&&(sn.envMapIntensity.value=U.environmentIntensity),Ze&&(ce.setValue(I,"toneMappingExposure",_.toneMappingExposure),Rt.needsLights&&Kp(sn,Ks),Q&&B.fog===!0&&G.refreshFogUniforms(sn,Q),G.refreshMaterialUniforms(sn,B,H,tt,m.state.transmissionRenderTarget[w.id]),$s.upload(I,su(Rt),sn,kt)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&($s.upload(I,su(Rt),sn,kt),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&ce.setValue(I,"center",N.center),ce.setValue(I,"modelViewMatrix",N.modelViewMatrix),ce.setValue(I,"normalMatrix",N.normalMatrix),ce.setValue(I,"modelMatrix",N.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){let ze=B.uniformsGroups;for(let $e=0,Gl=ze.length;$e<Gl;$e++){let Ui=ze[$e];D.update(Ui,gn),D.bind(Ui,gn)}}return gn}function Kp(w,U){w.ambientLightColor.needsUpdate=U,w.lightProbe.needsUpdate=U,w.directionalLights.needsUpdate=U,w.directionalLightShadows.needsUpdate=U,w.pointLights.needsUpdate=U,w.pointLightShadows.needsUpdate=U,w.spotLights.needsUpdate=U,w.spotLightShadows.needsUpdate=U,w.rectAreaLights.needsUpdate=U,w.hemisphereLights.needsUpdate=U}function Qp(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(w,U,k){let B=At.get(w);B.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),At.get(w.texture).__webglTexture=U,At.get(w.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:k,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,U){let k=At.get(w);k.__webglFramebuffer=U,k.__useDefaultFramebuffer=U===void 0};let tm=I.createFramebuffer();this.setRenderTarget=function(w,U=0,k=0){C=w,b=U,T=k;let B=!0,N=null,Q=!1,ot=!1;if(w){let dt=At.get(w);if(dt.__useDefaultFramebuffer!==void 0)xt.bindFramebuffer(I.FRAMEBUFFER,null),B=!1;else if(dt.__webglFramebuffer===void 0)kt.setupRenderTarget(w);else if(dt.__hasExternalTextures)kt.rebindTextures(w,At.get(w.texture).__webglTexture,At.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let wt=w.depthTexture;if(dt.__boundDepthTexture!==wt){if(wt!==null&&At.has(wt)&&(w.width!==wt.image.width||w.height!==wt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");kt.setupDepthRenderbuffer(w)}}let Lt=w.texture;(Lt.isData3DTexture||Lt.isDataArrayTexture||Lt.isCompressedArrayTexture)&&(ot=!0);let Dt=At.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Dt[U])?N=Dt[U][k]:N=Dt[U],Q=!0):w.samples>0&&kt.useMultisampledRTT(w)===!1?N=At.get(w).__webglMultisampledFramebuffer:Array.isArray(Dt)?N=Dt[k]:N=Dt,P.copy(w.viewport),z.copy(w.scissor),F=w.scissorTest}else P.copy(Et).multiplyScalar(H).floor(),z.copy(Vt).multiplyScalar(H).floor(),F=ie;if(k!==0&&(N=tm),xt.bindFramebuffer(I.FRAMEBUFFER,N)&&B&&xt.drawBuffers(w,N),xt.viewport(P),xt.scissor(z),xt.setScissorTest(F),Q){let dt=At.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+U,dt.__webglTexture,k)}else if(ot){let dt=At.get(w.texture),Lt=U;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,dt.__webglTexture,k,Lt)}else if(w!==null&&k!==0){let dt=At.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,dt.__webglTexture,k)}E=-1},this.readRenderTargetPixels=function(w,U,k,B,N,Q,ot,gt=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let dt=At.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ot!==void 0&&(dt=dt[ot]),dt){xt.bindFramebuffer(I.FRAMEBUFFER,dt);try{let Lt=w.textures[gt],Dt=Lt.format,wt=Lt.type;if(!re.textureFormatReadable(Dt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!re.textureTypeReadable(wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=w.width-B&&k>=0&&k<=w.height-N&&(w.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+gt),I.readPixels(U,k,B,N,it.convert(Dt),it.convert(wt),Q))}finally{let Lt=C!==null?At.get(C).__webglFramebuffer:null;xt.bindFramebuffer(I.FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(w,U,k,B,N,Q,ot,gt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let dt=At.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ot!==void 0&&(dt=dt[ot]),dt)if(U>=0&&U<=w.width-B&&k>=0&&k<=w.height-N){xt.bindFramebuffer(I.FRAMEBUFFER,dt);let Lt=w.textures[gt],Dt=Lt.format,wt=Lt.type;if(!re.textureFormatReadable(Dt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!re.textureTypeReadable(wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Gt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Gt),I.bufferData(I.PIXEL_PACK_BUFFER,Q.byteLength,I.STREAM_READ),w.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+gt),I.readPixels(U,k,B,N,it.convert(Dt),it.convert(wt),0);let Qt=C!==null?At.get(C).__webglFramebuffer:null;xt.bindFramebuffer(I.FRAMEBUFFER,Qt);let fe=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await of(I,fe,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Gt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Q),I.deleteBuffer(Gt),I.deleteSync(fe),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,U=null,k=0){let B=Math.pow(2,-k),N=Math.floor(w.image.width*B),Q=Math.floor(w.image.height*B),ot=U!==null?U.x:0,gt=U!==null?U.y:0;kt.setTexture2D(w,0),I.copyTexSubImage2D(I.TEXTURE_2D,k,0,0,ot,gt,N,Q),xt.unbindTexture()};let em=I.createFramebuffer(),nm=I.createFramebuffer();this.copyTextureToTexture=function(w,U,k=null,B=null,N=0,Q=null){Q===null&&(N!==0?(Xi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=N,N=0):Q=0);let ot,gt,dt,Lt,Dt,wt,Gt,Qt,fe,me=w.isCompressedTexture?w.mipmaps[Q]:w.image;if(k!==null)ot=k.max.x-k.min.x,gt=k.max.y-k.min.y,dt=k.isBox3?k.max.z-k.min.z:1,Lt=k.min.x,Dt=k.min.y,wt=k.isBox3?k.min.z:0;else{let rn=Math.pow(2,-N);ot=Math.floor(me.width*rn),gt=Math.floor(me.height*rn),w.isDataArrayTexture?dt=me.depth:w.isData3DTexture?dt=Math.floor(me.depth*rn):dt=1,Lt=0,Dt=0,wt=0}B!==null?(Gt=B.x,Qt=B.y,fe=B.z):(Gt=0,Qt=0,fe=0);let Xt=it.convert(U.format),Rt=it.convert(U.type),Ce;U.isData3DTexture?(kt.setTexture3D(U,0),Ce=I.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(kt.setTexture2DArray(U,0),Ce=I.TEXTURE_2D_ARRAY):(kt.setTexture2D(U,0),Ce=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,U.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,U.unpackAlignment);let Jt=I.getParameter(I.UNPACK_ROW_LENGTH),gn=I.getParameter(I.UNPACK_IMAGE_HEIGHT),cs=I.getParameter(I.UNPACK_SKIP_PIXELS),Ze=I.getParameter(I.UNPACK_SKIP_ROWS),Ks=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,me.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,me.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Lt),I.pixelStorei(I.UNPACK_SKIP_ROWS,Dt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,wt);let ce=w.isDataArrayTexture||w.isData3DTexture,sn=U.isDataArrayTexture||U.isData3DTexture;if(w.isDepthTexture){let rn=At.get(w),ze=At.get(U),$e=At.get(rn.__renderTarget),Gl=At.get(ze.__renderTarget);xt.bindFramebuffer(I.READ_FRAMEBUFFER,$e.__webglFramebuffer),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,Gl.__webglFramebuffer);for(let Ui=0;Ui<dt;Ui++)ce&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,At.get(w).__webglTexture,N,wt+Ui),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,At.get(U).__webglTexture,Q,fe+Ui)),I.blitFramebuffer(Lt,Dt,ot,gt,Gt,Qt,ot,gt,I.DEPTH_BUFFER_BIT,I.NEAREST);xt.bindFramebuffer(I.READ_FRAMEBUFFER,null),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(N!==0||w.isRenderTargetTexture||At.has(w)){let rn=At.get(w),ze=At.get(U);xt.bindFramebuffer(I.READ_FRAMEBUFFER,em),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,nm);for(let $e=0;$e<dt;$e++)ce?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,rn.__webglTexture,N,wt+$e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,rn.__webglTexture,N),sn?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,ze.__webglTexture,Q,fe+$e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ze.__webglTexture,Q),N!==0?I.blitFramebuffer(Lt,Dt,ot,gt,Gt,Qt,ot,gt,I.COLOR_BUFFER_BIT,I.NEAREST):sn?I.copyTexSubImage3D(Ce,Q,Gt,Qt,fe+$e,Lt,Dt,ot,gt):I.copyTexSubImage2D(Ce,Q,Gt,Qt,Lt,Dt,ot,gt);xt.bindFramebuffer(I.READ_FRAMEBUFFER,null),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else sn?w.isDataTexture||w.isData3DTexture?I.texSubImage3D(Ce,Q,Gt,Qt,fe,ot,gt,dt,Xt,Rt,me.data):U.isCompressedArrayTexture?I.compressedTexSubImage3D(Ce,Q,Gt,Qt,fe,ot,gt,dt,Xt,me.data):I.texSubImage3D(Ce,Q,Gt,Qt,fe,ot,gt,dt,Xt,Rt,me):w.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,Q,Gt,Qt,ot,gt,Xt,Rt,me.data):w.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,Q,Gt,Qt,me.width,me.height,Xt,me.data):I.texSubImage2D(I.TEXTURE_2D,Q,Gt,Qt,ot,gt,Xt,Rt,me);I.pixelStorei(I.UNPACK_ROW_LENGTH,Jt),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,gn),I.pixelStorei(I.UNPACK_SKIP_PIXELS,cs),I.pixelStorei(I.UNPACK_SKIP_ROWS,Ze),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ks),Q===0&&U.generateMipmaps&&I.generateMipmap(Ce),xt.unbindTexture()},this.copyTextureToTexture3D=function(w,U,k=null,B=null,N=0){return Xi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,U,k,B,N)},this.initRenderTarget=function(w){At.get(w).__webglFramebuffer===void 0&&kt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?kt.setTextureCube(w,0):w.isData3DTexture?kt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?kt.setTexture2DArray(w,0):kt.setTexture2D(w,0),xt.unbindTexture()},this.resetState=function(){b=0,T=0,C=null,xt.reset(),Ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=$t._getDrawingBufferColorSpace(t),e.unpackColorSpace=$t._getUnpackColorSpace()}};var Gf={type:"change"},Eh={type:"start"},$f={type:"end"},fl=new ti,Wf=new Ne,Z_=Math.cos(70*ih.DEG2RAD),Te=new L,Ye=2*Math.PI,ne={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},wh=1e-6,pl=class extends Br{constructor(t,e=null){super(t,e),this.state=ne.NONE,this.target=new L,this.cursor=new L,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ei.ROTATE,MIDDLE:Ei.DOLLY,RIGHT:Ei.PAN},this.touches={ONE:Ti.ROTATE,TWO:Ti.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new L,this._lastQuaternion=new cn,this._lastTargetPosition=new L,this._quat=new cn().setFromUnitVectors(t.up,new L(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Os,this._sphericalDelta=new Os,this._scale=1,this._panOffset=new L,this._rotateStart=new Tt,this._rotateEnd=new Tt,this._rotateDelta=new Tt,this._panStart=new Tt,this._panEnd=new Tt,this._panDelta=new Tt,this._dollyStart=new Tt,this._dollyEnd=new Tt,this._dollyDelta=new Tt,this._dollyDirection=new L,this._mouse=new Tt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=J_.bind(this),this._onPointerDown=j_.bind(this),this._onPointerUp=K_.bind(this),this._onContextMenu=rv.bind(this),this._onMouseWheel=ev.bind(this),this._onKeyDown=nv.bind(this),this._onTouchStart=iv.bind(this),this._onTouchMove=sv.bind(this),this._onMouseDown=Q_.bind(this),this._onMouseMove=tv.bind(this),this._interceptControlDown=av.bind(this),this._interceptControlUp=ov.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Gf),this.update(),this.state=ne.NONE}update(t=null){let e=this.object.position;Te.copy(e).sub(this.target),Te.applyQuaternion(this._quat),this._spherical.setFromVector3(Te),this.autoRotate&&this.state===ne.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Ye:n>Math.PI&&(n-=Ye),s<-Math.PI?s+=Ye:s>Math.PI&&(s-=Ye),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Te.setFromSpherical(this._spherical),Te.applyQuaternion(this._quatInverse),e.copy(this.target).add(Te),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Te.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new L(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new L(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Te.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(fl.origin.copy(this.object.position),fl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(fl.direction))<Z_?this.object.lookAt(this.target):(Wf.setFromNormalAndCoplanarPoint(this.object.up,this.target),fl.intersectPlane(Wf,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>wh||8*(1-this._lastQuaternion.dot(this.object.quaternion))>wh||this._lastTargetPosition.distanceToSquared(this.target)>wh?(this.dispatchEvent(Gf),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Ye/60*this.autoRotateSpeed*t:Ye/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Te.setFromMatrixColumn(e,0),Te.multiplyScalar(-t),this._panOffset.add(Te)}_panUp(t,e){this.screenSpacePanning===!0?Te.setFromMatrixColumn(e,1):(Te.setFromMatrixColumn(e,0),Te.crossVectors(this.object.up,Te)),Te.multiplyScalar(t),this._panOffset.add(Te)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Te.copy(s).sub(this.target);let r=Te.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Ye*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ye*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Ye*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ye*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Tt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function j_(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function J_(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function K_(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent($f),this.state=ne.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Q_(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Ei.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ne.DOLLY;break;case Ei.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ne.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ne.ROTATE}break;case Ei.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ne.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ne.PAN}break;default:this.state=ne.NONE}this.state!==ne.NONE&&this.dispatchEvent(Eh)}function tv(i){switch(this.state){case ne.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ne.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ne.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function ev(i){this.enabled===!1||this.enableZoom===!1||this.state!==ne.NONE||(i.preventDefault(),this.dispatchEvent(Eh),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent($f))}function nv(i){this.enabled!==!1&&this._handleKeyDown(i)}function iv(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ti.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=ne.TOUCH_ROTATE;break;case Ti.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=ne.TOUCH_PAN;break;default:this.state=ne.NONE}break;case 2:switch(this.touches.TWO){case Ti.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ne.TOUCH_DOLLY_PAN;break;case Ti.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ne.TOUCH_DOLLY_ROTATE;break;default:this.state=ne.NONE}break;default:this.state=ne.NONE}this.state!==ne.NONE&&this.dispatchEvent(Eh)}function sv(i){switch(this._trackPointer(i),this.state){case ne.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ne.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ne.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ne.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ne.NONE}}function rv(i){this.enabled!==!1&&i.preventDefault()}function av(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function ov(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var qf=[[.95,.3,.3],[1,.55,.15],[1,.85,.1],[.25,.9,.45]],ml=class i{constructor(t){this.host=t;this.renderer=new ul({antialias:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),t.appendChild(this.renderer.domElement),this.scene.background=new Ht(329485),this.camera.position.set(0,3,8),this.controls=new pl(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.target.set(0,1,0),this.controls.zoomToCursor=!0,this.controls.screenSpacePanning=!0,this.controls.keyPanSpeed=20;let e=this.renderer.domElement;e.tabIndex=0,e.style.outline="none",e.addEventListener("pointerdown",()=>e.focus({preventScroll:!0})),e.addEventListener("contextmenu",h=>h.preventDefault()),e.addEventListener("dblclick",h=>this.focusAt(h));let n=null;e.addEventListener("pointerdown",h=>{n=h.button===0?{x:h.clientX,y:h.clientY}:null}),e.addEventListener("pointerup",h=>{n&&Math.hypot(h.clientX-n.x,h.clientY-n.y)<5&&this.onClick?.(h.clientX,h.clientY),n=null}),this.controls.listenToKeyEvents(e);let s=new Map,r=!1;t.addEventListener("pointerdown",h=>{if(h.target===e){if(r)s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s);else{if(!this.onDragStart?.(h))return;r=!0,s.clear(),s.set(h.pointerId,{x:h.clientX,y:h.clientY})}try{e.setPointerCapture(h.pointerId)}catch{}e.focus({preventScroll:!0}),h.stopPropagation(),h.preventDefault()}},!0),e.addEventListener("pointermove",h=>{!r||!s.has(h.pointerId)||(s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s))});let a=h=>{!r||!s.has(h.pointerId)||(s.delete(h.pointerId),s.size||(r=!1,this.onDragEnd?.()))};e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a);let o=new Or(40,40,1844536,1120295);this.scene.add(o,this.rings);let l=new Re(new Zi(.08,.25,12),new wn({color:3900150}));l.rotation.x=Math.PI/2,l.position.set(0,.02,2);let c=new Yi(new pe().setFromPoints([new L(0,.02,.3),new L(0,.02,1.9)]),new Nr({color:3900150,dashSize:.1,gapSize:.08}));c.computeLineDistances(),this.frontMarker.add(l,c),this.scene.add(this.frontMarker),new ResizeObserver(()=>this.resize()).observe(t),this.resize()}renderer;scene=new Rr;camera=new Ue(45,1,.05,500);controls;area;leds;halo;ledColors;scanLevel=.15;glow=1.6;unlitLevel=.012;maxPx={value:16};detailLevel=3;rings=new on;framed=!1;front=0;frontMarker=new on;ledPos;arrow;camMesh;ghosts;markers=[];points=[];focus=null;onClick;onDragStart;onDragMove;onDragEnd;resize(){let t=this.host.clientWidth,e=this.host.clientHeight;!t||!e||(this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}setArea(t,e){this.area&&(this.scene.remove(this.area),this.area.geometry.dispose());let n=new pe;n.setAttribute("position",new Me(t,3)),n.setAttribute("color",new Me(e,3,!0));let s=new ei({size:.02,vertexColors:!0,color:9081504,transparent:!0,opacity:this.scanLevel,depthWrite:!1});this.area=new Mi(n,s),this.area.visible=this.scanLevel>.001&&!this.focus,this.scene.add(this.area),!this.framed&&t.length&&this.frame(t)}setLEDs(t){this.leds&&(this.scene.remove(this.leds),this.leds.geometry.dispose()),this.halo&&this.scene.remove(this.halo);let e=new Float32Array(t.length*3);t.forEach((r,a)=>{e[a*3]=r.x,e[a*3+1]=r.y,e[a*3+2]=r.z});let n=new pe;n.setAttribute("position",new Me(e,3)),this.ledColors=new Me(new Float32Array(t.length*3),3),this.ledColors.setUsage(th),n.setAttribute("color",this.ledColors);let s=this.capped(new ei({size:.1,map:Xf(),vertexColors:!0,transparent:!0,blending:ks,depthWrite:!1}),1);this.leds=new Mi(n,s),this.halo=new Mi(n,this.capped(new ei({size:.45,map:Xf(),vertexColors:!0,transparent:!0,opacity:.3,blending:ks,depthWrite:!1}),1.5)),this.scene.add(this.halo,this.leds),this.ledPos=e,this.points=t,this.focus&&this.applyFocus(this.focus.plant),!this.framed&&t.length&&this.frame(e)}setFocus(t){t?this.applyFocus(t):this.focus&&(this.focus=null,this.leds&&(this.leds.material.size=.1),this.halo&&(this.halo.visible=!0),this.rings.visible=this.frontMarker.visible=!0,this.ghosts&&(this.ghosts.visible=!0),this.setScanLevel(this.scanLevel),this.camera.near=.05,this.camera.updateProjectionMatrix())}get focusedPlant(){return this.focus?.plant??null}applyFocus(t){let e=new Set;this.points.forEach((l,c)=>{l.plant===t&&e.add(c)});let n=[...e].map(l=>this.points[l]),s=Math.max(1,Math.floor(n.length/400)),r=[];for(let l=0;l<n.length;l+=s){let c=1/0;for(let h=0;h<n.length;h++){if(l===h)continue;let d=Math.hypot(n[l].x-n[h].x,n[l].y-n[h].y,n[l].z-n[h].z);d>1e-4&&d<c&&(c=d)}c<1/0&&r.push(c)}r.sort((l,c)=>l-c);let a=r.length?r[r.length>>1]:.05,o=Math.min(Math.max(a*.6,.003),.1);this.focus={plant:t,slots:e,size:o},this.leds&&(this.leds.material.size=o),this.halo&&(this.halo.visible=!1),this.rings.visible=this.frontMarker.visible=!1,this.ghosts&&(this.ghosts.visible=!1),this.area&&(this.area.visible=!1),this.camera.near=.005,this.camera.updateProjectionMatrix()}get detail(){return this.detailLevel}set detail(t){this.detailLevel=Math.min(10,Math.max(1,t)),this.maxPx.value=48/this.detailLevel*this.renderer.getPixelRatio()}capped(t,e){return t.onBeforeCompile=n=>{n.uniforms.maxPx=this.maxPx,n.uniforms.capK={value:e},n.vertexShader=`uniform float maxPx;
uniform float capK;
`+n.vertexShader.replace("#include <worldpos_vertex>",`gl_PointSize = min(gl_PointSize, maxPx * capK);
#include <worldpos_vertex>`)},t.customProgramCacheKey=()=>"capped"+e,t}setColors(t){if(!this.ledColors)return;let e=this.ledColors.array;if(this.focus){e.fill(0);for(let n of this.focus.slots)e.set(qf[this.points[n].q??3]??qf[3],n*3);this.ledColors.needsUpdate=!0;return}for(let n=0;n<e.length;n+=3){let s=t[n]/255,r=t[n+1]/255,a=t[n+2]/255,o=Math.max(s,r,a),l=o>0?Math.min(1,Math.pow(o,.6)*this.glow)/o:0;e[n]=this.unlitLevel+s*l,e[n+1]=this.unlitLevel+r*l,e[n+2]=this.unlitLevel+a*l}this.ledColors.needsUpdate=!0}setScanLevel(t){this.scanLevel=t,this.area&&(this.area.material.opacity=t,this.area.visible=t>.001&&!this.focus)}setPlantRings(t){this.rings.clear();for(let e of t){let n=new Ur(Math.max(e.r,.05),Math.max(e.r,.05)+.02,48),s=new Re(n,new wn({color:e.color,side:hn,transparent:!0,opacity:.6}));s.rotation.x=-Math.PI/2,s.position.set(e.x,e.y+.005,e.z),this.rings.add(s)}}frame(t){let e=Yf(t),n=e.getCenter(new L),s=e.getSize(new L),r=Math.max(s.x,s.y,s.z,2);this.controls.target.copy(n);let a=this.toYard([0,0,1]);this.camera.position.set(n.x+a.x*r*1.4,n.y+r*.45,n.z+a.z*r*1.4),this.frontMarker.position.set(n.x,0,n.z),this.framed=!0}setGhosts(t){if(this.ghosts&&(this.scene.remove(this.ghosts),this.ghosts.geometry.dispose(),this.ghosts=void 0),!t.length)return;let e=new pe;e.setAttribute("position",new Me(t,3)),this.ghosts=new Mi(e,new ei({size:.05,color:6583435,transparent:!0,opacity:.7,depthWrite:!1})),this.ghosts.visible=!this.focus,this.scene.add(this.ghosts)}setFront(t){this.front=t,this.frontMarker.rotation.y=t*Math.PI/180}toYard(t){let e=this.front*Math.PI/180,n=Math.cos(e),s=Math.sin(e);return new L(t[0]*n+t[2]*s,t[1],-t[0]*s+t[2]*n)}resetView(){this.ledPos?.length?this.frame(this.ledPos):(this.controls.target.set(0,1,0),this.camera.position.set(0,3,8))}rayAt(t,e){let n=this.renderer.domElement.getBoundingClientRect(),s=new Tt((t-n.left)/n.width*2-1,-((e-n.top)/n.height)*2+1),r=new Fs;return r.setFromCamera(s,this.camera),r.ray}groundAt(t,e,n){let s=this.rayAt(t,e),r=new L;return s.intersectPlane(new Ne(new L(0,1,0),-n),r)?r.distanceTo(this.camera.position)>300?null:r:null}uprightAt(t,e,n){let s=n.clone().sub(this.camera.position),r=new L(s.x,0,s.z);r.lengthSq()<1e-8&&r.copy(s),r.normalize();let a=new L;return this.rayAt(t,e).intersectPlane(new Ne().setFromNormalAndCoplanarPoint(r,n),a)?a:null}focusAt(t){let e=this.renderer.domElement.getBoundingClientRect(),n=new Tt((t.clientX-e.left)/e.width*2-1,-((t.clientY-e.top)/e.height)*2+1),s=new Fs;s.setFromCamera(n,this.camera),s.params.Points={threshold:this.focus?this.focus.size:.06};let r=[this.leds,this.area].filter(l=>!!l&&l.visible),a=s.intersectObjects(r,!1)[0]?.point;if(!a){let l=new L;s.ray.intersectPlane(new Ne(new L(0,1,0),0),l)&&(a=l)}if(!a)return;let o=a.clone().sub(this.controls.target);this.controls.target.add(o),this.camera.position.add(o)}ledBounds(){let t=Yf(this.ledPos),e=t.getCenter(new L),n=t.getSize(new L);return{c:e,half:Math.max(n.x,n.y,n.z,1)/2}}static cameraAxes(t){let e=Math.abs(t.y)>.9521484375?new L(0,0,-1):new L(0,1,0),n=t.clone().cross(e).normalize(),s=n.clone().cross(t).normalize();return{right:n,up:s}}setDirArrow(t,e=!1){if(this.arrow&&(this.scene.remove(this.arrow),this.arrow.traverse(c=>{let h=c;h.geometry?.dispose(),h.material?.dispose()}),this.arrow=void 0),!t||!this.ledPos?.length)return;let n=new L(t[0],t[1],t[2]);if(n.lengthSq()<1e-6)return;n.normalize();let s=this.toYard([n.x,n.y,n.z]),{c:r,half:a}=this.ledBounds(),o=new on,l=c=>(c.depthTest=!1,c.transparent=!0,c);if(e){let c=i.cameraAxes(n),h=this.toYard([c.right.x,c.right.y,c.right.z]),d=this.toYard([c.up.x,c.up.y,c.up.z]),f=r.clone().addScaledVector(s,-this.viewDistance(a)),u=(T,C)=>r.clone().addScaledVector(h,T*a).addScaledVector(d,C*a),p=[u(-1,-1),u(1,-1),u(1,1),u(-1,1)],y=[p[0],p[1],p[1],p[2],p[2],p[3],p[3],p[0]],g=l(new Un({color:3718648,opacity:.9}));o.add(new bi(new pe().setFromPoints(y),g));let m=p.flatMap(T=>[f,T]);o.add(new bi(new pe().setFromPoints(m),l(new Un({color:3718648,opacity:.35}))));let v=r.clone().addScaledVector(d,a);o.add(new bi(new pe().setFromPoints([v,v.clone().addScaledVector(d,a*.15)]),g));let x=a*.07,_=new Re(new vi(x*1.6,x,x),l(new wn({color:3718648}))),A=new Re(new Zi(x*.45,x*.8,16),l(new wn({color:8246268})));A.position.set(0,0,-x*.8),A.rotation.x=-Math.PI/2;let b=new on;b.add(_,A),b.position.copy(f),b.matrixAutoUpdate=!0,b.lookAt(r),b.rotateY(Math.PI),o.add(b),b.userData.size=x,this.camMesh=b}else{let c=a*1.2,h=new kr(s,r.clone().addScaledVector(s,-c/2),c,16436245,c*.2,c*.09);l(h.line.material),l(h.cone.material),o.add(h)}o.renderOrder=10,o.traverse(c=>{c.renderOrder=10}),this.arrow=o,this.scene.add(o)}lookAlong(t){if(!this.ledPos?.length)return;let e=this.toYard(t).normalize(),{c:n,half:s}=this.ledBounds();Math.abs(e.y)>.999&&e.add(this.toYard([0,0,e.y>0?.002:-.002])).normalize();let r=this.viewDistance(s);this.controls.target.copy(n),this.camera.position.copy(n).addScaledVector(e,-r),this.controls.update()}flight;frameOn(t,e){if(!t.length)return;t=Zf(t.flat());let n=new Sn;for(let u of t)n.expandByPoint(new L(u[0],u[1],u[2]));let s=n.getCenter(new L),r=new L(e[0],Math.tan(15*Math.PI/180),e[1]).normalize(),a=r.clone().negate(),o=new L().crossVectors(a,new L(0,1,0)).normalize(),l=new L().crossVectors(o,a),c=Math.tan(this.camera.fov*Math.PI/360),h=c*this.camera.aspect,d=.3,f=new L;for(let u of t){f.set(u[0],u[1],u[2]).sub(s);let p=f.dot(a);d=Math.max(d,Math.abs(f.dot(o))/h-p,Math.abs(f.dot(l))/c-p)}d*=1.12,this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:s.clone().addScaledVector(r,d),toTarget:s}}saveView(){return{pos:this.camera.position.clone(),target:this.controls.target.clone()}}flyTo(t){this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:t.pos.clone(),toTarget:t.target.clone()}}nearest(t,e,n,s=16){let r=this.renderer.domElement.getBoundingClientRect(),a=new L,o=-1,l=1/0;return t.forEach((c,h)=>{if(a.set(c[0],c[1],c[2]).project(this.camera),a.z>1)return;let d=r.left+(a.x+1)/2*r.width,f=r.top+(1-a.y)/2*r.height,u=Math.hypot(d-e,f-n);if(u>s)return;let p=u+a.z*4;p<l&&(l=p,o=h)}),o}setMarker(t,e=0){let n=this.markers[e];if(!n){let s=document.createElement("canvas");s.width=s.height=64;let r=s.getContext("2d");r.strokeStyle=e===0?"#ffd60a":"#22d3ee",r.lineWidth=6,r.beginPath(),r.arc(32,32,26,0,Math.PI*2),r.stroke();let a=new Us({map:new Ns(s),depthTest:!1,sizeAttenuation:!1,transparent:!0});n=this.markers[e]=new Pr(a),n.scale.set(.045,.045,1),n.renderOrder=10}t?(n.position.set(t[0],t[1],t[2]),n.parent||this.scene.add(n)):this.scene.remove(n)}viewAxes(){let t=this.controls.target.clone().sub(this.camera.position),e=t.x,n=t.z;if(Math.hypot(e,n)<1e-6){let a=new L(0,1,0).applyQuaternion(this.camera.quaternion);e=a.x,n=a.z}let r=Math.hypot(e,n)||1;return e/=r,n/=r,{right:[-n,e],toward:[-e,-n]}}viewDistance(t){return t/Math.tan(this.camera.fov*Math.PI/360)*1.25}render(){if(this.flight){let t=this.flight,e=Math.min(1,(performance.now()-t.t0)/600),n=e*e*(3-2*e);this.camera.position.lerpVectors(t.fromPos,t.toPos,n),this.controls.target.lerpVectors(t.fromTarget,t.toTarget,n),e>=1&&(this.flight=void 0)}this.controls.update(),this.camMesh?.parent&&(this.camMesh.visible=this.camera.position.distanceTo(this.camMesh.position)>this.camMesh.userData.size*6),this.renderer.render(this.scene,this.camera)}};function Xf(){let i=document.createElement("canvas");i.width=i.height=64;let t=i.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.25,"rgba(255,255,255,0.8)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64);let n=new Ns(i);return n.colorSpace=Ve,n}function Zf(i){let t=Math.floor(i.length/3),e=Math.max(1,Math.floor(t/2e4)),n=[];for(let c=0;c<t;c+=e)n.push([i[c*3],i[c*3+1],i[c*3+2]]);if(n.length<8)return n;let s=c=>{let h=c.slice().sort((d,f)=>d-f);return h[h.length>>1]},r=[0,1,2].map(c=>s(n.map(h=>h[c]))),a=n.map(c=>Math.hypot(c[0]-r[0],c[1]-r[1],c[2]-r[2])),o=Math.max(s(a)*4,1),l=n.filter((c,h)=>a[h]<=o);return l.length>=n.length*.8?l:n}function Yf(i){let t=new Sn;for(let e of Zf(i))t.expandByPoint(new L(e[0],e[1],e[2]));return t}var lv=200,Th=200,cv=201,Xs=202,Yr=i=>i>=lv&&i<=209;function jf(i,t,e,n,s,r){let a=Date.UTC(i,t-1,e,n,s),o=a;for(let l=0;l<2;l++){let c;try{c=new Intl.DateTimeFormat("en-US",{timeZone:r,year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(o)}catch{return a}let h=f=>Number(c.find(u=>u.type===f)?.value??0),d=Date.UTC(h("year"),h("month")-1,h("day"),h("hour")%24,h("minute"));o+=a-d}return o}function Ah(i,t){let e=Number(new Intl.DateTimeFormat("en-US",{timeZone:t,year:"numeric"}).format(i)),n=jf(e,12,25,0,0,t);return i>=n+864e5?jf(e+1,12,25,0,0,t):n}function hv(i,t,e){let{during:n,after:s}=Jf(e),r=i-t;if(r<=0)return s||"MERRY CHRISTMAS";let a=Math.floor(r/1e3),o=Math.floor(a/86400),l=h=>String(h).padStart(2,"0"),c=`${l(Math.floor(a/3600)%24)}:${l(Math.floor(a/60)%60)}:${l(a%60)}`;return n?n.replace(/%(.)/g,(h,d)=>d==="d"?String(o):d==="D"?o?`${o} day${o===1?"":"s"}`:c:d==="h"?String(Math.floor(a/3600)%24):d==="m"?l(Math.floor(a/60)%60):d==="s"?l(a%60):d==="t"?c:d==="%"?"%":h):o?`${o} DAY${o===1?"":"S"}`:c}function Jf(i){let t=i??"",e=t.indexOf(`
`);return e>=0?{during:t.slice(0,e),after:t.slice(e+1)}:t.includes("%")?{during:t,after:""}:{during:"",after:t}}var Kf="";function Qf(i){let t=i??"";return t.startsWith(Kf)?{font:1,body:t.slice(1)}:{font:0,body:t}}var uv=(i,t)=>i===1?Kf+t:t;function yl(i,t){let{font:e,body:n}=Qf(i);return{font:e,...t?Jf(n):{during:"",after:n}}}var xl=(i,t,e,n)=>uv(i,n?dv(t,e):e),dv=(i,t)=>i?`${i}
${t}`:t,tp={w:[4,3,4,6,6,6,6,4,4,4,5,6,4,6,3,5,6,7,6,6,7,6,6,6,6,6,3,4,5,5,5,6,7,7,6,6,6,6,6,6,7,5,6,7,6,6,7,6,6,6,7,6,6,7,7,7,7,7,6,4,5,4,6,7,4,7,6,6,7,6,6,7,6,7,5,7,7,6,6,6,6,7,7,7,7,7,6,7,7,7,6,5,2,5,6],c:[0,0,0,0,188,188,0,28,0,28,0,72,510,72,510,72,0,204,222,411,250,118,0,78,42,254,168,228,0,232,188,244,228,160,0,8,6,2,0,120,252,258,0,258,252,120,0,20,12,14,20,0,16,16,124,16,16,0,512,384,128,0,16,16,16,16,16,0,128,128,0,384,96,24,6,0,124,254,130,254,124,0,132,132,254,254,128,128,0,196,230,178,222,204,0,68,214,146,254,108,0,48,56,36,254,254,32,0,222,158,138,250,114,0,124,254,146,246,100,0,6,198,242,62,14,0,108,254,146,254,108,0,76,222,146,254,124,0,144,144,0,512,400,144,0,16,56,108,68,0,40,40,40,40,0,68,108,56,16,0,8,164,180,28,8,0,252,390,306,330,124,64,0,228,252,44,252,224,128,0,252,252,148,252,104,0,120,252,132,204,76,0,252,252,132,252,120,0,252,252,148,212,196,0,252,252,148,20,4,0,120,252,164,236,232,0,252,252,16,252,252,132,0,132,252,252,132,0,224,132,252,124,4,0,252,252,176,108,196,128,0,252,252,132,192,192,0,252,56,224,56,252,0,252,252,24,100,252,4,0,120,252,132,252,120,0,252,252,164,60,24,0,120,252,132,508,376,0,252,252,164,124,216,128,0,216,156,180,244,108,0,132,252,252,132,12,0,124,252,128,252,124,4,0,12,124,224,124,12,4,0,60,224,124,224,60,4,0,132,204,120,120,204,132,0,12,156,240,240,156,12,0,204,236,180,220,204,0,510,510,258,0,6,24,96,384,0,258,510,510,0,8,12,6,12,8,0,512,512,512,512,512,512,0,2,6,8,0,208,248,168,248,240,128,0,254,254,136,248,112,0,112,248,136,216,80,0,112,248,138,254,254,128,0,112,248,168,184,176,0,136,252,254,138,138,0,624,760,648,1008,504,8,0,254,254,8,248,240,0,136,136,250,250,128,128,0,520,520,1018,506,0,254,254,112,216,136,128,0,130,130,254,254,128,128,0,248,24,248,24,240,0,248,240,8,248,240,0,112,248,136,248,112,0,1016,1016,648,248,112,0,112,248,648,1008,1016,520,0,136,248,240,152,8,24,0,144,184,184,232,232,64,0,8,126,254,136,200,64,0,120,248,128,248,248,128,0,24,120,224,120,24,0,56,224,120,224,120,8,0,136,216,120,240,216,136,0,568,1016,384,248,56,8,0,216,232,184,216,200,0,16,252,494,258,0,508,0,258,494,252,16,0,16,8,24,16,8,0]},ep=[];{let i=0;for(let t of tp.w)ep.push(i),i+=t}var np={w:[3,2,4,6,6,6,6,3,4,4,6,6,3,6,3,6,6,4,6,6,6,6,6,6,6,6,3,3,5,6,5,6,6,6,6,6,6,6,6,6,6,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,6,4,6,6,4,6,6,6,6,6,6,6,6,4,5,5,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,2,4,6],c:[0,0,0,0,190,0,6,0,6,0,40,254,40,254,40,0,72,84,254,84,36,0,70,38,16,200,196,0,108,146,170,68,160,0,10,6,0,56,68,130,0,130,68,56,0,40,16,124,16,40,0,16,16,124,16,16,0,160,96,0,16,16,16,16,16,0,192,192,0,64,32,16,8,4,0,124,162,146,138,124,0,132,254,128,0,132,194,162,146,140,0,66,130,138,150,98,0,48,40,36,254,32,0,78,138,138,138,114,0,120,148,146,146,96,0,2,226,18,10,6,0,108,146,146,146,108,0,12,146,146,82,60,0,108,108,0,172,108,0,16,40,68,130,0,40,40,40,40,40,0,130,68,40,16,0,4,2,162,18,12,0,100,146,242,130,124,0,252,34,34,34,252,0,254,146,146,146,108,0,124,130,130,130,68,0,254,130,130,68,56,0,254,146,146,146,130,0,254,18,18,18,2,0,124,130,146,146,244,0,254,16,16,16,254,0,130,254,130,0,64,128,130,126,2,0,254,16,40,68,130,0,254,128,128,128,128,0,254,4,24,4,254,0,254,8,16,32,254,0,124,130,130,130,124,0,254,18,18,18,12,0,124,130,162,66,188,0,254,18,50,82,140,0,140,146,146,146,98,0,2,2,254,2,2,0,126,128,128,128,126,0,62,64,128,64,62,0,126,128,112,128,126,0,198,40,16,40,198,0,14,16,224,16,14,0,194,162,146,138,134,0,254,130,130,0,4,8,16,32,64,0,130,130,254,0,8,4,2,4,8,0,128,128,128,128,128,0,2,4,8,0,64,168,168,168,240,0,254,144,136,136,112,0,112,136,136,136,64,0,112,136,136,144,254,0,112,168,168,168,48,0,16,252,18,2,4,0,24,164,164,164,124,0,254,16,8,8,240,0,136,250,128,0,64,128,136,122,0,254,32,80,136,0,130,254,128,0,248,8,48,8,240,0,248,16,8,8,240,0,112,136,136,136,112,0,248,40,40,40,16,0,16,40,40,48,248,0,248,16,8,8,16,0,144,168,168,168,64,0,8,126,136,128,64,0,120,128,128,64,248,0,56,64,128,64,56,0,120,128,96,128,120,0,136,80,32,80,136,0,24,160,160,160,120,0,136,200,168,152,136,0,16,108,130,0,254,0,130,108,16,0,32,16,16,32,16]},ip=[];{let i=0;for(let t of np.w)ip.push(i),i+=t}var fv=8,gl=new Map;function pv(i,t=0){let e=t+i,n=gl.get(e);if(n)return n;let s=t?np:tp,r=t?ip:ep,a=[];for(let o of i){let l=o.charCodeAt(0),c=l>=32&&l<=126?l-32:31;for(let h=0;h<s.w[c];h++)a.push(s.c[r[c]+h])}for(let o=0;o<8;o++)a.push(0);return n=Uint16Array.from(a),gl.size>50&&gl.clear(),gl.set(e,n),n}function mv(i,t,e,n){let s=i===0?[t,e]:Rn[i]?.colors??[16777215],r=(n&255)*s.length/256,a=Math.floor(r),o=r-a,l=s[a%s.length],c=s[(a+1)%s.length],h=d=>Math.round((l>>d&255)*(1-o)+(c>>d&255)*o);return h(16)<<16|h(8)<<8|h(0)}function sp(i,t,e,n,s,r){if(s.fill(0,0,n*3),!n)return;let a=1/0,o=-1/0,l=1/0,c=-1/0;for(let u=0;u<n;u++){let p=e[u*2],y=e[u*2+1];p<a&&(a=p),p>o&&(o=p),y<l&&(l=y),y>c&&(c=y)}let h=.25+i.scl/255*1.5,d=i.rate*1e3/16777216,f=(u,p)=>{s[u*3]=p>>16&255,s[u*3+1]=p>>8&255,s[u*3+2]=p&255};if(i.fx===Th||i.fx===Xs){let{font:u,body:p}=Qf(i.text),y=p.length?p:"Merry Christmas";if(i.fx===Xs){let P=i.now??Date.now();y=hv(i.target??Ah(P,i.timeZone??"UTC"),P,p)}let g=pv(y,u),m=0;for(let P of g)m|=P;let v=2;if(m&255)for(v=0;!(m>>v&1);)v++;let x=(v+7)/2,_=c-l;_<(o-a)/50&&(_=Math.max(o-a,.001)/6);let A=_/(fv-1)*h,b=(l+c)/2,T=t/1e3*d*24,C=g.length-8-1,E=i.fx===Xs&&C*A<=o-a+A,S=(a+o)/2;for(let P=0;P<n;P++){let z=Math.round(x-(e[P*2+1]-b)/A);if(z<0||z>9)continue;let F;if(E){if(F=Math.floor((e[P*2]-S)/A+C/2+.5),F<0||F>=C)continue}else F=Math.floor((e[P*2]-a)/A+.5+T)%g.length,F<0&&(F+=g.length);g[F]>>z&1&&f(P,i.pal===0?i.c1:mv(i.pal,i.c1,i.c2,F*5+t/40))}return}if(i.fx===cv){if(!r||!r.count)return;let p=Math.floor(t/1e3*r.fps)%r.count*r.w*r.h*3,y=Math.max(o-a,.001),g=Math.max(c-l,.001),m=Math.min(r.w/y,r.h/g)/h,v=(a+o)/2,x=(l+c)/2;for(let _=0;_<n;_++){let A=Math.floor(r.w/2+(e[_*2]-v)*m),b=Math.floor(r.h/2-(e[_*2+1]-x)*m);if(A<0||b<0||A>=r.w||b>=r.h)continue;let T=p+(b*r.w+A)*3;s[_*3]=r.data[T],s[_*3+1]=r.data[T+1],s[_*3+2]=r.data[T+2]}}}function rp(i){let t=new DataView(i);if(i.byteLength<20||t.getUint32(0,!0)!==827739220)return null;let e=t.getUint32(4,!0),n=t.getUint32(8,!0),s=t.getUint32(12,!0)/100,r=t.getUint32(16,!0);return i.byteLength<20+e*n*3*r?null:{w:e,h:n,fps:s,count:r,data:new Uint8Array(i,20,e*n*3*r)}}var dn=()=>{let i=crypto.getRandomValues(new Uint8Array(16));i[6]=i[6]&15|64,i[8]=i[8]&63|128;let t=[...i].map(e=>e.toString(16).padStart(2,"0")).join("").toUpperCase();return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`},Rh=()=>({id:dn(),targets:[],together:!1,muted:!1,clips:[]});var Ch=(i,t,e)=>({fx:1,pal:2,bri:255,scl:128,c1:16711680,c2:40960,beats:4,seconds:2,dirYaw:null,dirPitch:null,text:null,media:null,target:null,...e,id:dn(),start:i,duration:t});function op(i){return{id:i.id,name:i.name??"Show",audioFile:i.audioFile??null,audioName:i.audioName??null,duration:i.duration??60,bpm:i.bpm??null,beatOffset:i.beatOffset??0,latencyMs:i.latencyMs??0,tracks:(i.tracks??[]).map(t=>({id:t.id??dn(),targets:t.targets??[],together:t.together??!1,muted:t.muted??!1,clips:(t.clips??[]).map(e=>({...Ch(e.start??0,e.duration??1),...e}))}))}}var gv=(i,t)=>i.beats!=null&&t!=null&&t>0?i.beats*60/t:i.seconds,yv=i=>Math.min(Math.max(Math.round(16777216/(Math.max(i,.001)*1e3)),1),65535),ap=[0,0,0,2048,-2048,4096,2048],xv=i=>i<0?-Math.round(-i):Math.round(i),Zr=i=>Math.max(0,xv(i*1e3)),_v=i=>rr(i.fx)&&i.dirYaw!=null&&i.dirPitch!=null?yn(i.dirYaw,i.dirPitch):null;function lp(i,t,e,n,s){let r=new Map;for(let c of i.tracks)c.together&&r.set(c.id,s(c.targets));let a=new Set,o=[...t.map((c,h)=>({zone:e(h),plant:c.id})),{zone:n,plant:null}].filter(c=>!a.has(c.zone)&&!!a.add(c.zone)).sort((c,h)=>c.zone-h.zone),l=[];for(let{zone:c,plant:h}of o){let d=[];if(i.tracks.forEach((u,p)=>{if(!(u.muted||!(u.targets.length===0||h!==null&&u.targets.includes(h))||h===null&&u.targets.length>0))for(let g of u.clips)g.duration>.001&&d.push({prio:p,clip:g,track:u})}),!d.length)continue;let f=[...new Set(d.flatMap(u=>[Zr(u.clip.start),Zr(u.clip.start+u.clip.duration)]))].sort((u,p)=>u-p);for(let u=0;u+1<f.length;u++){let p=f[u],y=f[u+1];if(y<=p)continue;let g;for(let _ of d)Zr(_.clip.start)<=p&&Zr(_.clip.start+_.clip.duration)>=y&&(!g||_.prio>g.prio||_.prio===g.prio&&_.clip.start>g.clip.start)&&(g=_);if(!g)continue;let m=g.clip,v={zone:c,t0:p,t1:y,p0:Zr(m.start),fx:m.fx,pal:m.pal,bri:m.bri,scl:m.scl,rate:yv(gv(m,i.bpm)),c1:m.c1,c2:m.c2,mode:g.track.together?2:1,group:g.track.together?r.get(g.track.id)??ap:ap,dir:_v(m),...Yr(m.fx)?{text:m.text??null,media:m.media??null,target:m.target??null}:{}},x=l[l.length-1];x&&x.zone===c&&x.t1===p&&x.p0===v.p0&&x.fx===v.fx&&x.pal===v.pal&&x.bri===v.bri&&x.scl===v.scl&&x.rate===v.rate&&x.c1===v.c1&&x.c2===v.c2&&x.mode===v.mode&&x.group.join()===v.group.join()&&String(x.dir)===String(v.dir)&&x.text===v.text&&x.media===v.media&&x.target===v.target?x.t1=y:l.push(v)}}return l}function _l(i,t){let e=new Map;if(t<0)return e;for(let n of i)n.t0<=t&&t<n.t1&&e.set(n.zone,n);return e}var vl=i=>i.shows??[];function cp(i){let t=Math.max(1,Math.floor(i.sampleRate/100)),e=Math.floor(i.length/t),n=new Float32Array(e),s=Array.from({length:i.numberOfChannels},(o,l)=>i.getChannelData(l));for(let o=0;o<e;o++){let l=0;for(let c=o*t;c<(o+1)*t;c++){let h=0;for(let d of s)h+=d[c]*d[c];l+=h/s.length}n[o]=Math.sqrt(l/t)}let r=1e-6;for(let o of n)r=Math.max(r,o);for(let o=0;o<e;o++)n[o]=Math.min(1,n[o]/r);let a=vv(n);return{duration:i.duration,envelope:n,bpm:a?.bpm??null,beatOffset:a?.offset??0}}function vv(i){if(i.length<=100*8)return null;let e=new Float32Array(i.length);for(let v=1;v<i.length;v++)e[v]=Math.max(0,Math.log(1+100*i[v])-Math.log(1+100*i[v-1]));let n=100/2,s=new Float32Array(i.length),r=0;for(let v=0;v<e.length;v++)r+=e[v],v>=n&&(r-=e[v-n]),s[v]=Math.max(0,e[v]-r/Math.min(v+1,n));let a=Math.floor(100*60/180),o=Math.floor(100*60/70),l=new Float64Array(o+2);for(let v=a;v<=o+1;v++){let x=0;for(let A=v;A<s.length;A++)x+=s[A]*s[A-v];let _=100*60/v;l[v]=x*Math.exp(-.5*Math.pow(Math.log2(_/120)/.9,2))}let c=a;for(let v=a;v<=o;v++)l[v]>l[c]&&(c=v);if(l[c]<=0)return null;let h=c,d=l[c-1>=a?c-1:c],f=l[c],u=l[c+1],p=d-2*f+u;p<0&&(h+=.5*(d-u)/p);let y=h,g=0,m=-1;for(let v=-50;v<=50;v++){let x=h+v*.02;for(let _=0;_<Math.ceil(x);_++){let A=0,b=0;for(let T=_;Math.floor(T)<s.length;T+=x)A+=s[Math.floor(T)],b++;A/=Math.max(b,1),A>m&&(m=A,g=_,y=x)}}return{bpm:Math.round(100*60/y*10)/10,offset:g/100}}var bl=class{ctx=new AudioContext;source;startedAt=0;buffer;playing=!1;async load(t){return this.buffer=await this.ctx.decodeAudioData(t),this.buffer}play(t){this.stop(),this.ctx.state==="suspended"&&this.ctx.resume();let e=this.ctx.currentTime+.05;if(this.startedAt=e-t,this.buffer&&t<this.buffer.duration){let n=this.ctx.createBufferSource();n.buffer=this.buffer,n.connect(this.ctx.destination),n.start(e,t),this.source=n}this.playing=!0}stop(){try{this.source?.stop()}catch{}this.source?.disconnect(),this.source=void 0,this.playing=!1}get position(){let t=this.ctx.outputLatency??0;return this.ctx.currentTime-this.startedAt-t-this.ctx.baseLatency}};var ke=26,en=56,Bn=54,bv=8,Ml=class{constructor(t,e){this.host=t;this.holder=e;e.appendChild(this.canvas),new ResizeObserver(()=>this.draw()).observe(e),this.canvas.addEventListener("pointerdown",n=>this.down(n)),this.canvas.addEventListener("pointermove",n=>this.move(n)),this.canvas.addEventListener("pointerup",n=>this.up(n)),this.canvas.addEventListener("wheel",n=>this.wheel(n),{passive:!1})}canvas=document.createElement("canvas");ctx=this.canvas.getContext("2d");pps=60;scrollX=0;position=0;snap=!0;follow=!0;envelope;selection=null;template={};drag;get width(){return this.holder.clientWidth}get height(){return ke+en+this.host.show().tracks.length*Bn}x(t){return(t-this.scrollX)*this.pps}t(t){return this.scrollX+t/this.pps}beat(){let t=this.host.show().bpm;return t&&t>0?60/t:null}snapTime(t){let e=this.host.show(),n=this.beat();return this.snap?n?e.beatOffset+Math.round((t-e.beatOffset)/n)*n:Math.round(t*4)/4:Math.round(t*20)/20}setPosition(t){if(this.position=t,this.follow&&this.host.playing()){let e=this.width/this.pps;(t>this.scrollX+e*.9||t<this.scrollX)&&(this.scrollX=Math.max(0,t-e*.1))}this.draw()}zoom(t,e=this.width/2){let n=this.t(e);this.pps=Math.min(400,Math.max(8,this.pps*t)),this.scrollX=Math.max(0,n-e/this.pps),this.draw()}draw(){let t=this.host.show(),e=window.devicePixelRatio||1,n=this.width,s=this.height;(this.canvas.width!==Math.round(n*e)||this.canvas.height!==Math.round(s*e))&&(this.canvas.width=Math.round(n*e),this.canvas.height=Math.round(s*e),this.canvas.style.width=n+"px",this.canvas.style.height=s+"px");let r=this.ctx;r.setTransform(e,0,0,e,0,0),r.fillStyle="#0d1320",r.fillRect(0,0,n,s);let a=this.scrollX,o=this.t(n),l=this.beat();if(l&&l*this.pps>=4){let f=Math.floor((a-t.beatOffset)/l);for(let u=t.beatOffset+f*l;u<=o;u+=l,f++){let p=(f%4+4)%4===0;r.fillStyle=p?"rgba(148,163,184,0.35)":"rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(u)),ke,p?1:.5,s-ke)}}else for(let f=Math.floor(a);f<=o;f++)r.fillStyle="rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(f)),ke,.5,s-ke);r.fillStyle="#111827",r.fillRect(0,0,n,ke);let c=[.5,1,2,5,10,15,30,60,120].find(f=>f*this.pps>=64)??300;r.font="11px -apple-system, sans-serif",r.textBaseline="top";for(let f=Math.floor(a/c)*c;f<=o;f+=c){let u=Math.round(this.x(f));r.fillStyle="#64748b",r.fillRect(u,ke-8,1,8),r.fillText(Sl(f,!0),u+3,4)}t.duration&&(r.fillStyle="rgba(248,113,113,0.5)",r.fillRect(Math.round(this.x(t.duration)),0,1,s));let h=ke,d=h+en/2;if(r.fillStyle="rgba(30,41,59,0.6)",r.fillRect(0,h,n,en),this.envelope){r.fillStyle="rgba(34,197,94,0.75)";let f=this.envelope;for(let u=0;u<n;u+=2){let p=Math.floor(this.t(u)*100),y=Math.max(p+1,Math.floor(this.t(u+2)*100));if(p<0||p>=f.length)continue;let g=0;for(let v=p;v<Math.min(y,f.length);v++)g=Math.max(g,f[v]);let m=Math.max(1,g*(en-8)/2);r.fillRect(u,d-m,1.5,m*2)}}else r.fillStyle="#64748b",r.fillText(t.audioFile?"Loading music\u2026":"No music \u2013 choose some in the show settings",10,h+en/2-6);t.tracks.forEach((f,u)=>{let p=ke+en+u*Bn;r.fillStyle=u%2?"rgba(255,255,255,0.025)":"rgba(255,255,255,0.045)",r.fillRect(0,p,n,Bn),r.fillStyle="#1f2937",r.fillRect(0,p+Bn-1,n,1);for(let y of f.clips){let g=this.x(y.start),m=this.x(y.start+y.duration);m<0||g>n||this.drawClip(y,g,Math.max(m,g+6),p+5,Bn-10,f.muted,this.selection?.clip===y.id)}this.selection&&!this.selection.clip&&this.selection.track===f.id&&(r.strokeStyle="rgba(34,197,94,0.6)",r.strokeRect(.5,p+.5,n-1,Bn-2))}),r.fillStyle="#ef4444",r.fillRect(Math.round(this.x(this.position))-1,0,2,s)}drawClip(t,e,n,s,r,a,o){let l=this.ctx,c=Mv(t),h=l.createLinearGradient(e,0,n,0);c.forEach((d,f)=>h.addColorStop(c.length>1?f/(c.length-1):0,d)),l.globalAlpha=a?.35:Math.max(.35,t.bri/255),l.fillStyle=h,up(l,e,s,n-e,r,6),l.fill(),l.globalAlpha=1,l.lineWidth=o?2.5:1,l.strokeStyle=o?"#ffffff":"rgba(0,0,0,0.5)",up(l,e,s,n-e,r,6),l.stroke(),n-e>30&&(l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.fillStyle="#fff",l.shadowColor="#000",l.shadowBlur=3,l.font="600 11px -apple-system, sans-serif",l.fillText(Pe(t.fx)?.name??"?",Math.max(e,0)+5,s+5),l.restore()),l.fillStyle="rgba(255,255,255,0.8)",l.fillRect(n-5,s+r/2-8,2,16)}hit(t){let e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top,r=this.host.show(),a=Math.floor((s-ke-en)/Bn),o=s>=ke+en?r.tracks[a]:void 0,l,c=!1;if(o)for(let h of o.clips){let d=this.x(h.start),f=Math.max(this.x(h.start+h.duration),d+6);n>=d&&n<=f&&(l=h,c=f-n<=bv)}return{x:n,y:s,track:o,clip:l,edge:c}}down(t){let e=this.hit(t);if(this.canvas.setPointerCapture(t.pointerId),e.y<ke+en){this.drag={mode:"seek",track:void 0,x0:e.x,y0:e.y,start:0,duration:0,moved:!1},this.host.seek(Math.max(0,this.t(e.x)));return}e.track&&(e.clip?(this.select({track:e.track.id,clip:e.clip.id}),this.drag={mode:e.edge?"resize":"move",track:e.track,clip:e.clip,x0:e.x,y0:e.y,start:e.clip.start,duration:e.clip.duration,moved:!1}):this.drag={mode:"add",track:e.track,x0:e.x,y0:e.y,start:this.t(e.x),duration:0,moved:!1})}move(t){let e=this.hit(t);if(!this.drag){this.canvas.style.cursor=e.clip?e.edge?"ew-resize":"grab":e.y<ke+en?"pointer":"copy";return}let n=this.drag;(Math.abs(e.x-n.x0)>3||Math.abs(e.y-n.y0)>3)&&(n.moved=!0);let s=(e.x-n.x0)/this.pps,r=this.beat();if(n.mode==="seek")this.host.seek(Math.max(0,this.t(e.x)));else if(n.mode==="move"&&n.clip&&n.moved){n.clip.start=Math.max(0,this.snapTime(n.start+s));let a=this.host.show(),o=Math.floor((e.y-ke-en)/Bn),l=a.tracks[o];l&&l!==n.track&&(n.track.clips=n.track.clips.filter(c=>c!==n.clip),l.clips.push(n.clip),n.track=l,this.selection={track:l.id,clip:n.clip.id}),this.host.changed(),this.draw()}else if(n.mode==="resize"&&n.clip){let a=this.snapTime(n.start+n.duration+s);n.clip.duration=Math.max((r??.4)/2,a-n.clip.start),this.host.changed(),this.draw()}}up(t){let e=this.drag;if(this.drag=void 0,this.canvas.releasePointerCapture(t.pointerId),!!e){if(e.mode==="add"&&!e.moved){let n=this.beat()??.5,s=Math.max(0,this.snap?this.snapTime(e.start-n/2):e.start),r=Ch(s,n*4,this.template);e.track.clips.push(r),e.track.clips.sort((a,o)=>a.start-o.start),this.select({track:e.track.id,clip:r.id}),this.host.changed()}else e.mode==="add"?this.select({track:e.track.id}):e.clip&&e.track.clips.sort((n,s)=>n.start-s.start);this.draw()}}wheel(t){if(t.ctrlKey||t.metaKey){t.preventDefault();let n=this.canvas.getBoundingClientRect();this.zoom(Math.exp(-t.deltaY*.01),t.clientX-n.left);return}let e=t.shiftKey?t.deltaY:t.deltaX;Math.abs(e)>0&&(t.preventDefault(),this.scrollX=Math.max(0,this.scrollX+e/this.pps),this.draw())}select(t){this.selection=t,this.host.selected(t),this.draw()}};function Mv(i){let t=Pe(i.fx),e;return i.fx===11?e=Rn[4].colors:t?.usesPalette&&i.pal!==0?e=Rn[i.pal]?.colors??[i.c1]:t?.usesColor2||t?.usesPalette&&i.pal===0?e=[i.c1,i.c2]:e=[i.c1],e.map(n=>"#"+(n&16777215).toString(16).padStart(6,"0"))}function Sl(i,t=!1){i=Math.max(0,i);let e=Math.floor(i/60),n=i-e*60;return t?`${e}:${String(Math.floor(n)).padStart(2,"0")}`:`${e}:${n.toFixed(1).padStart(4,"0")}`}function up(i,t,e,n,s,r){i.beginPath(),i.roundRect(t,e,n,s,Math.min(r,n/2,s/2))}var dp=()=>{},fp=()=>{};function pp(i){dp=i}function ss(i,t=!1){dp(i,t)}function mp(i){fp=i}function jr(i,t,e,n){let s=!!e.camera,r=e.defaultLabel??(s?"From the street":"default"),a=t.yaw==null||t.pitch==null,o=t.yaw??(s?90:0),l=t.pitch??0,c=s?Ou:ku,h=()=>yn(t.yaw??o,t.pitch??l);i.innerHTML=`
    <h2>${s?"Camera":"Direction"}</h2>
    <div class="dir-presets">
      <button data-def class="${a?"active":""}" title="${s?"Looking from the street":"The effect's own movement"}">Default \xB7 ${r}</button>
      ${c.map(u=>`<button data-yaw="${u.yaw}" data-pitch="${u.pitch}" class="${!a&&u.yaw===o&&u.pitch===l?"active":""}">${u.name}</button>`).join("")}
    </div>
    <div class="dir-sliders" ${a?"hidden":""}>
      <label class="slider">Turn <span class="val">${Math.round(o)}\xB0</span><input data-k="yaw" type="range" min="0" max="359" value="${o}"></label>
      <label class="slider">Tilt <span class="val">${Math.round(l)}\xB0</span><input data-k="pitch" type="range" min="-90" max="90" value="${l}"></label>
    </div>
    ${s?`<button data-look class="secondary">Look through the camera</button>
    <p class="hint">The picture is drawn as seen from the camera (shown in the 3D view). Turn moves it round the yard; tilt looks down from above or up from below.</p>`:'<p class="hint">As seen from the street. The arrow in the 3D view shows the way it moves.</p>'}`;let d=u=>{n(u),jr(i,u,e,n)},f=i.querySelector("[data-look]");f&&(f.onclick=()=>fp(h())),i.querySelector("[data-def]").onclick=()=>d({yaw:null,pitch:null}),i.querySelectorAll("[data-yaw]").forEach(u=>u.onclick=()=>d({yaw:Number(u.dataset.yaw),pitch:Number(u.dataset.pitch)})),i.querySelectorAll("input[data-k]").forEach(u=>{u.oninput=()=>{u.dataset.k==="yaw"?t.yaw=Number(u.value):t.pitch=Number(u.value);let p={yaw:t.yaw??0,pitch:t.pitch??0};u.previousElementSibling.textContent=`${u.value}\xB0`,n(p),ss(yn(p.yaw,p.pitch),s),i.querySelectorAll("[data-yaw]").forEach(y=>y.classList.remove("active"))}}),ss(a&&!s?null:yn(o,l),s)}var Sv=[0,0,0,2048,-2048,4096,2048];function gp(i,t,e="UTC"){if(!i||i.on===!1||!Yr(i.fx))return null;let n=Pe(i.fx)?.usesView&&i.dirYaw!=null&&i.dirPitch!=null?yn(i.dirYaw,i.dirPitch):null;return{params:{fx:i.fx,pal:i.pal,c1:i.c1,c2:i.c2,scl:i.scl,rate:ma(i.spd),text:i.text,media:i.media,target:i.target,now:t,timeZone:e},mode:0,group:Sv,dir:n,ms:t,zones:null}}function yp(i,t,e=Date.now(),n="UTC"){let s=new Map;for(let[r,a]of _l(i,t)){if(!Yr(a.fx))continue;let o=[a.p0,a.fx,a.pal,a.c1,a.c2,a.scl,a.rate,a.mode,a.mode===2?a.group.join():r,String(a.dir),a.text,a.media,a.target].join("|"),l=s.get(o);l||(l={params:{fx:a.fx,pal:a.pal,c1:a.c1,c2:a.c2,scl:a.scl,rate:a.rate,text:a.text,media:a.media,target:a.target,now:e,timeZone:n},mode:a.mode,group:a.group,dir:a.dir,ms:t-a.p0,zones:new Set},s.set(o,l)),l.zones.add(r)}return[...s.values()]}function wv(i){let[t,e,n]=i??[0,0,-4096],s=Math.hypot(t,e,n)||1;t/=s,e/=s,n/=s;let[r,a,o]=Math.abs(e)>3900/4096?[0,0,-1]:[0,1,0],l=e*o-n*a,c=n*r-t*o,h=t*a-e*r,d=Math.hypot(l,c,h)||1;return l/=d,c/=d,h/=d,{right:[l,c,h],up:[c*n-h*e,h*t-l*n,l*e-c*t]}}var wl=class{coords=new Map;layout;pos=[];setLayout(t,e=0){this.layout=t,this.coords.clear();let n=e*Math.PI/180,s=Math.cos(n),r=Math.sin(n),a=new Map(t.controllers.map((o,l)=>[o.id,l]));this.pos=t.controllers.map(o=>new Float32Array(o.geo.length*3).fill(NaN));for(let o of t.placed){let l=a.get(o.controllerID);if(l===void 0||o.index>=t.controllers[l].geo.length)continue;let[c,h,d]=o.yard;this.pos[l].set([c*s-d*r,h,c*r+d*s],o.index*3)}}view(t,e){let n=`${t}|${e??""}`,s=this.coords.get(n);if(!s){let{right:r,up:a}=wv(e),o=this.pos[t];s=new Float32Array(o.length/3*2);for(let l=0;l<o.length/3;l++){let c=o[l*3],h=o[l*3+1],d=o[l*3+2];s[l*2]=c*r[0]+h*r[1]+d*r[2],s[l*2+1]=c*a[0]+h*a[1]+d*a[2]}this.coords.size>200&&this.coords.clear(),this.coords.set(n,s)}return s}render(t,e){let n=this.layout,s=n?.controllers.length??0,r=new Array(s).fill(null),a=new Array(s).fill(null);if(!n)return{rgb:r,mask:a};for(let o of t){let l=[],c=[];n.controllers.forEach((f,u)=>{if(!f.geo.length||!this.pos[u])return;let p=null;for(let y=0;y<f.geo.length;y++)o.zones&&!o.zones.has(f.geo[y][7])||(p??=this.view(u,o.dir),!Number.isNaN(p[y*2])&&(l.push(u,y),c.push(p[y*2],p[y*2+1])))});let h=l.length/2;if(!h)continue;let d=new Uint8Array(h*3);sp(o.params,o.ms,c,h,d,o.params.media?e(o.params.media):null);for(let f=0;f<h;f++){let u=l[f*2],p=l[f*2+1],y=n.controllers[u].geo.length,g=r[u]??=new Uint8Array(y*3),m=a[u]??=new Uint8Array(y);g[p*3]=d[f*3],g[p*3+1]=d[f*3+1],g[p*3+2]=d[f*3+2],m[p]=1}}return{rgb:r,mask:a}}};var xp=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Jr=new Map;function _p(i){let t=Jr.get(i);return t===void 0?(Jr.set(i,"loading"),fetch(`/api/media/${encodeURIComponent(i)}/frames`,{credentials:"same-origin"}).then(e=>e.ok?e.arrayBuffer():null).then(e=>{Jr.set(i,e?rp(e):null)}).catch(()=>Jr.set(i,null)),null):t==="loading"?null:t}function El(i,t,e){i.innerHTML=`<h2>Video</h2><div class="row media-row"><select data-media><option value="">Loading\u2026</option></select>
    <label class="button-like">Upload\u2026<input type="file" accept="video/*,image/gif" hidden></label></div>
    <p class="hint" data-mstatus>Videos are stored on the server and shrunk to LED size. Up to 2 minutes is used; it loops.</p>`;let n=i.querySelector("[data-media]"),s=i.querySelector("[data-mstatus]"),r=async a=>{try{let l=await(await fetch("/api/media",{credentials:"same-origin"})).json(),c=a??t??"";n.innerHTML=`<option value="">${l.length?"Choose a video\u2026":"No videos yet \u2013 upload one"}</option>`+l.map(h=>`<option value="${xp(h.name)}" ${h.name===c?"selected":""}>${xp(h.name)}${h.seconds?` (${Math.round(h.seconds)} s)`:h.error?" (can\u2019t read)":""}</option>`).join("")}catch{n.innerHTML='<option value="">Can\u2019t reach the server</option>'}};n.onchange=()=>e(n.value||null),i.querySelector("input[type=file]").onchange=async a=>{let o=a.target.files?.[0];if(!o)return;let l=o.name.replace(/[^\w .()-]/g,"_").slice(0,100);s.textContent=`Uploading ${l}\u2026`;try{let c=await fetch(`/api/media/${encodeURIComponent(l)}`,{method:"PUT",body:o,credentials:"same-origin"});if(!c.ok)throw new Error((await c.json().catch(()=>({}))).error??`HTTP ${c.status}`);s.textContent=`Uploaded ${l}. Preparing it for the LEDs\u2026`,Jr.delete(l);let h=await fetch(`/api/media/${encodeURIComponent(l)}/frames`,{credentials:"same-origin"});s.textContent=h.ok?`${l} is ready.`:`The server couldn\u2019t read ${l}: ${(await h.json().catch(()=>({}))).error??""}`,await r(l),e(l)}catch(c){s.textContent=`Upload failed: ${c.message}`}},r()}var Tl=i=>String(i).padStart(2,"0");function Al(i){let t=new Date(i);return`${t.getFullYear()}-${Tl(t.getMonth()+1)}-${Tl(t.getDate())}T${Tl(t.getHours())}:${Tl(t.getMinutes())}`}function Rl(i){if(!i)return null;let t=new Date(i).getTime();return Number.isFinite(t)?t:null}var Ev=31,Tv=64,rs=i=>i===Th||i===Xs;function Av(i){i>>>=0;let t=0,e=1<<30;for(;e>i;)e=Math.floor(e/4);for(;e;)i>=t+e?(i-=t+e,t=(t>>>1)+e):t>>>=1,e=Math.floor(e/4);return t>>>0}var Ph=(i,t)=>Math.trunc(i/t),vp=i=>i>32767?32767:i<-32767?-32767:i;function Rv(i){let t=0,e=0,n=-4096;if(i&&(i[0]||i[1]||i[2])){let p=y=>Math.max(-4096,Math.min(4096,Math.trunc(y)));t=p(i[0]),e=p(i[1]),n=p(i[2])}let s=4096,r=0,a=0;(e>3900||e<-3900)&&(s=0,r=-4096);let o=e*r-n*s>>12,l=n*a-t*r>>12,c=t*s-e*a>>12,h=Av(o*o+l*l+c*c);h<1&&(h=1),o=Ph(o*4096,h),l=Ph(l*4096,h),c=Ph(c*4096,h);let d=l*n-c*e>>12,f=c*t-o*n>>12,u=o*e-l*t>>12;return{r:[o,l,c],q:[d,f,u]}}function Cv(i,t){let e=vp(i[0]*t.r[0]+i[1]*t.r[1]+i[2]*t.r[2]>>12),n=vp(i[0]*t.q[0]+i[1]*t.q[1]+i[2]*t.q[2]>>12);return[e,n]}function Ih(i,t,e){let n=Rv(e),s=t?new Set(t):null,r=1/0,a=-1/0,o=1/0,l=-1/0;for(let c of i.controllers)for(let h of c.geo){if(h[7]===Ev||s&&!s.has(h[7]))continue;let[d,f]=Cv(h,n);d<r&&(r=d),d>a&&(a=d),f<o&&(o=f),f>l&&(l=f)}return r<=a?[r,a,o,l]:null}function Lh(i){let t="",e=0,n=!1;for(let s of i??""){let r=s.codePointAt(0);if(r===1&&!t){t="";continue}if(r===10&&!n){t+=`
`,e=0,n=!0;continue}e>=Tv||(t+=r>=32&&r<=126?s:"?",e++)}return t}function Dh(i,t,e){return Math.floor((i??Ah(t,e))/1e3)}function bp(i,t,e,n){let s=[],r=new Map,a=new Map,o=h=>[h.p0,h.fx,h.pal,h.c1,h.c2,h.scl,h.rate,h.mode,h.mode===2?h.group.join():h.zone,String(h.dir),h.text,h.target].join("|");for(let h of i){if(!rs(h.fx))continue;let d=o(h),f=a.get(d);f||a.set(d,f=new Set),f.add(h.zone)}let l=new Map,c=i.map(h=>{if(!rs(h.fx))return null;let d=Lh(h.text),f=r.get(d);f===void 0&&(f=s.length,s.push(d),r.set(d,f));let u=o(h);return l.has(u)||l.set(u,Ih(t,a.get(u),h.dir)),{text:f+1,box:l.get(u),target:h.fx===Xs?Dh(h.target,e,n):0}});return{texts:s,seg:c}}var Pv=31,Wt=(i,t=document)=>t.querySelector(i),Uh=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),ri=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Cl=class{constructor(t,e,n,s){this.host=t;this.showId=e;this.pane=n;this.side=s;n.hidden=!1,n.innerHTML=`
      <div class="transport">
        <button id="t-play" title="Play / pause (space)">\u25B6</button>
        <button id="t-stop" title="Back to the start">\u23EE</button>
        <span id="t-time" class="time"></span>
        <button id="t-lights" class="lights" title="Show this on the real lights: this computer draws every frame and the server sends it to the controllers. They go back to normal a few seconds after you turn it off.">\u{1F4A1} On the lights</button>
        <span class="spacer"></span>
        <label class="toggle"><input id="t-snap" type="checkbox" checked> Snap to beats</label>
        <label class="toggle"><input id="t-follow" type="checkbox" checked> Follow</label>
        <button id="t-zoomout" title="Zoom out">\u2212</button>
        <button id="t-zoomin" title="Zoom in">+</button>
      </div>
      <div class="tl-body">
        <div class="tl-labels"></div>
        <div class="tl-canvas"></div>
      </div>`,this.timeline=new Ml({show:()=>this.show,changed:()=>this.changed(),selected:r=>this.renderInspector(r),seek:r=>this.seek(r),playing:()=>this.playing},Wt(".tl-canvas",n)),Wt("#t-play",n).onclick=()=>this.toggle(),Wt("#t-stop",n).onclick=()=>{this.stop(),this.seek(0)},Wt("#t-lights",n).onclick=()=>this.setProjecting(!this.projecting),Wt("#t-snap",n).onchange=r=>{this.timeline.snap=r.target.checked},Wt("#t-follow",n).onchange=r=>{this.timeline.follow=r.target.checked},Wt("#t-zoomin",n).onclick=()=>this.timeline.zoom(1.5),Wt("#t-zoomout",n).onclick=()=>this.timeline.zoom(1/1.5),document.addEventListener("keydown",this.keys),this.recompile(),this.renderLabels(),this.renderInspector(null),this.loadMusic(),this.timeline.draw()}timeline;music=new bl;segments=[];loadedAudio=null;playing=!1;projecting=!1;analysedBpm=null;get show(){return this.host.data().shows.find(e=>e.id===this.showId)??{id:this.showId,name:"",duration:60,beatOffset:0,latencyMs:0,tracks:[]}}get exists(){return this.host.data().shows.some(t=>t.id===this.showId)}setProjecting(t,e){this.projecting=t;let n=this.pane.querySelector("#t-lights");n&&(n.classList.toggle("on",t),n.textContent=t?"\u{1F4A1} On the lights \u25CF":"\u{1F4A1} On the lights",e&&(n.title=`Couldn't reach the server: ${e}`))}close(){this.projecting=!1,this.stop(),document.removeEventListener("keydown",this.keys),this.pane.hidden=!0,this.pane.innerHTML="",this.music.ctx.close()}refresh(){if(!this.exists){this.host.closed();return}this.recompile(),this.renderLabels(),this.renderInspector(this.timeline.selection),this.loadMusic(),this.timeline.draw()}keys=t=>{let e=t.target.tagName;e==="INPUT"||e==="SELECT"||e==="TEXTAREA"||(t.code==="Space"&&(t.preventDefault(),this.toggle()),(t.key==="Delete"||t.key==="Backspace")&&this.timeline.selection?.clip&&(t.preventDefault(),this.deleteClip(this.timeline.selection.track,this.timeline.selection.clip)))};recompile(){let t=this.host.data(),e=this.host.layout();this.segments=lp(this.show,t.plants,sa,Pv,e.groupFrame);let n=bp(this.segments,e,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone);this.texts=new Map,this.segments.forEach((s,r)=>{let a=n.seg[r];a&&this.texts.set(s,{...a,str:n.texts[a.text-1]})})}texts=new Map;changed(){this.recompile(),this.host.save()}zonesNow(){let t=Math.round(this.timeline.position*1e3);return[..._l(this.segments,t).values()].map(e=>{let n=this.texts.get(e);return{zone:e.zone,fx:e.fx,pal:e.pal,bri:e.bri,scl:e.scl,rate:e.rate,c1:e.c1,c2:e.c2,mode:e.mode,group:e.group,ms:t-e.p0,dir:e.dir,text:n?{text:n.str,box:n.box,target:n.target}:null}})}onlineNow(){return yp(this.segments,Math.round(this.timeline.position*1e3),Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone).filter(t=>!rs(t.params.fx))}tick(){if(this.playing){let t=this.music.position;t>=this.show.duration?(this.stop(),this.timeline.setPosition(this.show.duration)):this.timeline.setPosition(Math.max(0,t))}Wt("#t-time",this.pane).textContent=`${Sl(this.timeline.position)} / ${Sl(this.show.duration)}`}toggle(){this.playing?this.stop():this.play()}play(){this.music.play(this.timeline.position),this.playing=!0,Wt("#t-play",this.pane).textContent="\u275A\u275A"}stop(){this.playing&&(this.timeline.position=Math.max(0,this.music.position)),this.music.stop(),this.playing=!1;let t=this.pane.querySelector("#t-play");t&&(t.textContent="\u25B6")}seek(t){t=Math.min(Math.max(0,t),this.show.duration),this.playing&&this.music.play(t),this.timeline.setPosition(t)}async loadMusic(){let t=this.show.audioFile??null;if(t!==this.loadedAudio&&(this.loadedAudio=t,this.timeline.envelope=void 0,this.music.buffer=void 0,this.timeline.draw(),!!t)){try{let e=await fetch(`/api/audio/${encodeURIComponent(t)}`);if(!e.ok)throw new Error(`HTTP ${e.status}`);let n=await this.music.load(await e.arrayBuffer()),s=cp(n);this.timeline.envelope=s.envelope,this.analysedBpm={bpm:s.bpm,offset:s.beatOffset};let r=this.show,a=!1;Math.abs(r.duration-s.duration)>.01&&(r.duration=s.duration,a=!0),r.bpm==null&&s.bpm&&(r.bpm=s.bpm,r.beatOffset=s.beatOffset,a=!0),a&&this.changed(),this.renderInspector(this.timeline.selection)}catch(e){this.loadedAudio=null,alert(`Couldn't load the music: ${e.message}`)}this.timeline.draw()}}async uploadMusic(t){let e=(t.name.split(".").pop()??"mp3").replace(/[^A-Za-z0-9]/g,"")||"mp3",n=`${dn()}.${e}`,s=await fetch(`/api/audio/${n}`,{method:"PUT",body:t});if(!s.ok){alert(`Upload failed (HTTP ${s.status})`);return}let r=this.show;r.audioFile=n,r.audioName=t.name.replace(/\.[^.]+$/,""),r.bpm=null,r.beatOffset=0,this.changed(),await this.loadMusic()}renderLabels(){let t=Wt(".tl-labels",this.pane),e=this.host.data();t.innerHTML=`<div class="tl-label head" style="height:${ke}px">Time</div>
      <div class="tl-label head" style="height:${en}px">${ri(this.show.audioName??"No music")}</div>`,this.show.tracks.forEach(s=>{let r=document.createElement("div");r.className="tl-label track"+(this.timeline.selection?.track===s.id&&!this.timeline.selection.clip?" sel":""),r.style.height=Bn+"px";let a=s.targets.map(h=>e.plants.findIndex(d=>d.id===h)).filter(h=>h>=0),o=s.targets.length===0?"All props":a.length===1?e.plants[a[0]].name:`${a.length} props`,l=a.length===1?this.host.plantColor(a[0]):"#e5e7eb",c=s.targets.length===0||a.length>1;r.innerHTML=`<span class="chip" style="background:${l}"></span>
        <span><b>${ri(o)}</b>${c?`<br><small>${s.together?"as one":"each own"}</small>`:""}</span>
        ${s.muted?'<span title="Muted">\u{1F507}</span>':""}`,r.onclick=()=>this.timeline.select({track:s.id}),t.appendChild(r)});let n=document.createElement("button");n.textContent="+ Track",n.className="add-track",n.onclick=()=>{this.show.tracks.push(Rh()),this.changed(),this.renderLabels(),this.timeline.draw()},t.appendChild(n)}renderInspector(t){this.renderLabels(),ss(null);let e=this.show,n=t?e.tracks.find(a=>a.id===t.track):void 0,s=t?.clip?n?.clips.find(a=>a.id===t.clip):void 0;this.side.innerHTML=`
      <div class="show-head"><button id="i-back" class="secondary">\u2190 All shows</button></div>
      <div id="i-body"></div>
      <details id="i-show" ${s||n?"":"open"}><summary>Show settings</summary><div id="i-settings"></div></details>`,Wt("#i-back",this.side).onclick=()=>this.host.closed();let r=Wt("#i-body",this.side);s&&n?this.clipInspector(r,n,s):n?this.trackInspector(r,n):r.innerHTML=`<p class="hint">Click an empty spot on a track to add a clip. Drag a clip to move it (up or down to another track), drag its right edge to change its length, Delete removes it. Click the ruler to move the playhead; space plays. Scroll sideways with the trackpad (or shift + wheel) and pinch or ctrl + wheel to zoom.</p>
      <p class="hint">Tracks lower in the list win where they overlap.</p>`,this.settingsInspector(Wt("#i-settings",this.side))}clipInspector(t,e,n){let s=Pe(n.fx)??us[0],r=this.show.bpm,a=s.usesPalette&&n.pal===0,o=yl(n.text,!!s.usesTarget);t.innerHTML=`
      <h2>Effect</h2><div class="effect-grid">${pa.map(x=>`<button data-fx="${x.id}" class="${x.id===n.fx?"active":""}${x.online?" online":""}" title="${x.online?"Online: drawn by the server":""}">${x.name}</button>`).join("")}</div>
      ${s.usesPalette?`<h2>Palette</h2><div class="palettes">${Rn.map(x=>{let _=x.id===0?[n.c1,n.c2]:x.colors;return`<button data-pal="${x.id}" class="${x.id===n.pal?"active":""}"><div class="swatch" style="background:linear-gradient(90deg,${_.map(Uh).join(",")})"></div><span class="name">${x.name}</span></button>`}).join("")}</div>`:""}
      <div class="row colors">
        ${s.usesColor1||a?`<label>Colour 1 <input id="c-c1" type="color" value="${Uh(n.c1)}"></label>`:""}
        ${s.usesColor2||a?`<label>Colour 2 <input id="c-c2" type="color" value="${Uh(n.c2)}"></label>`:""}
      </div>
      <label class="slider">Brightness <input id="c-bri" type="range" min="0" max="255" value="${n.bri}"></label>
      ${s.scaleLabel?`<label class="slider">${s.scaleLabel} <input id="c-scl" type="range" min="0" max="255" value="${n.scl}"></label>`:""}
      ${s.usesTarget?`<label class="field">While counting <input id="c-during" maxlength="64" value="${ri(o.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
        <p class="hint">%d days \xB7 %D \u201C24 days\u201D (the clock on the last day) \xB7 %h, %m, %s hours, minutes, seconds \xB7 %t 05:12:09</p>`:""}
      ${s.usesText?`<label class="field">${s.usesTarget?"When it gets there, show":"Text"} <input id="c-text" maxlength="64" value="${ri(o.after)}" placeholder="${s.usesTarget?"MERRY CHRISTMAS":"Merry Christmas"}"></label>
        <label class="field">Font <select id="c-font"><option value="0"${o.font?"":" selected"}>Bold</option><option value="1"${o.font?" selected":""}>Thin</option></select></label>`:""}
      ${s.usesTarget?`<label class="field">Count down to <input id="c-target" type="datetime-local" value="${n.target?Al(n.target):""}"></label><p class="hint">Empty: Christmas Day.</p>`:""}
      ${s.usesMedia?'<div id="c-media"></div>':""}
      ${s.online?'<p class="hint">Online effect: drawn by the server and streamed to the lights, so the server must be running.</p>':""}
      ${s.textFx?'<p class="hint">The controllers draw the text themselves (firmware 1.15 or later). Older firmware gets it streamed by the server while it is running.</p>':""}
      ${s.usesDirection||s.usesView?'<div id="c-dir"></div>':""}
      ${n.fx!==0?`<h2>Speed</h2>${r?`<label class="field">Cycle <select id="c-beats">
          ${[.5,1,2,4,8,16,32].filter(x=>x*60/r>=.26).map(x=>`<option value="${x}" ${n.beats===x?"selected":""}>${x===.5?"\xBD beat":x===1?"1 beat":`${x} beats`}</option>`).join("")}
          <option value="free" ${n.beats==null?"selected":""}>Free (seconds)</option></select></label>`:""}
        ${n.beats==null||!r?`<label class="field">Seconds per cycle <input id="c-secs" type="number" min="0.3" max="60" step="0.1" value="${n.seconds}"></label>`:""}`:""}
      <h2>Timing</h2>
      <div class="row"><label class="field">Start (s) <input id="c-start" type="number" step="0.05" min="0" value="${n.start.toFixed(2)}"></label>
      <label class="field">Length (s) <input id="c-dur" type="number" step="0.05" min="0.1" value="${n.duration.toFixed(2)}"></label></div>
      <div class="row"><button id="c-dup">Duplicate</button><button id="c-play">Play from here</button><button id="c-del" class="danger">Delete</button></div>`;let l=(x,_=!1)=>{x(),this.timeline.template={fx:n.fx,pal:n.pal,bri:n.bri,scl:n.scl,c1:n.c1,c2:n.c2,beats:n.beats,seconds:n.seconds,dirYaw:n.dirYaw??null,dirPitch:n.dirPitch??null,text:n.text??null,media:n.media??null,target:n.target??null},this.changed(),this.timeline.draw(),_&&this.renderInspector(this.timeline.selection)};t.querySelectorAll("[data-fx]").forEach(x=>x.onclick=()=>l(()=>{let _=Number(x.dataset.fx);!!Pe(n.fx)?.usesView!=!!Pe(_)?.usesView&&(n.dirYaw=null,n.dirPitch=null),n.fx=_},!0)),t.querySelectorAll("[data-pal]").forEach(x=>x.onclick=()=>l(()=>{n.pal=Number(x.dataset.pal)},!0));let c=(x,_,A=!1)=>{let b=t.querySelector(x);b&&(b.oninput=()=>l(()=>_(Number(b.value)),A))},h=(x,_)=>{let A=t.querySelector(x);A&&(A.oninput=()=>l(()=>_(parseInt(A.value.slice(1),16))))};h("#c-c1",x=>{n.c1=x}),h("#c-c2",x=>{n.c2=x}),c("#c-bri",x=>{n.bri=x}),c("#c-scl",x=>{n.scl=x}),c("#c-secs",x=>{x>0&&(n.seconds=x)}),c("#c-start",x=>{x>=0&&(n.start=x)}),c("#c-dur",x=>{x>0&&(n.duration=x)});let d=t.querySelector("#c-beats");d&&(d.onchange=()=>l(()=>{n.beats=d.value==="free"?null:Number(d.value)},!0));let f=t.querySelector("#c-text"),u=t.querySelector("#c-during"),p=t.querySelector("#c-font"),y=()=>l(()=>{n.text=xl(Number(p?.value??0),u?.value??"",f?.value??"",!!u)});f&&(f.oninput=y),u&&(u.oninput=y),p&&(p.onchange=y);let g=t.querySelector("#c-target");g&&(g.onchange=()=>l(()=>{n.target=Rl(g.value)}));let m=t.querySelector("#c-media");m&&El(m,n.media,x=>l(()=>{n.media=x}));let v=t.querySelector("#c-dir");v&&jr(v,{yaw:n.dirYaw??null,pitch:n.dirPitch??null},{camera:s.usesView,defaultLabel:s.dirDefault},x=>l(()=>{n.dirYaw=x.yaw,n.dirPitch=x.pitch})),Wt("#c-dup",t).onclick=()=>{let x={...n,id:dn(),start:n.start+n.duration};e.clips.push(x),e.clips.sort((_,A)=>_.start-A.start),this.changed(),this.timeline.select({track:e.id,clip:x.id})},Wt("#c-play",t).onclick=()=>{this.seek(n.start),this.playing||this.play()},Wt("#c-del",t).onclick=()=>this.deleteClip(e.id,n.id)}deleteClip(t,e){let n=this.show.tracks.find(s=>s.id===t);n&&(n.clips=n.clips.filter(s=>s.id!==e),this.changed(),this.timeline.select({track:t}))}trackInspector(t,e){let n=this.host.data(),s=this.show.tracks.indexOf(e);t.innerHTML=`
      <h2>Plays on</h2>
      <label class="check"><input type="checkbox" data-all ${e.targets.length===0?"checked":""}> All props</label>
      ${n.plants.map((o,l)=>`<label class="check"><input type="checkbox" data-plant="${o.id}" ${e.targets.includes(o.id)?"checked":""}>
        <span class="chip" style="background:${this.host.plantColor(l)}"></span>${ri(o.name)}</label>`).join("")}
      <h2>Animate</h2>
      <label class="check"><input type="radio" name="tog" value="0" ${e.together?"":"checked"}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog" value="1" ${e.together?"checked":""}> All as one prop</label>
      <p class="hint">${e.together?"The props are treated as one big prop: spirals wind round the whole group, sweeps cross it.":"Every prop runs the effect by itself, fitted to its own size."}</p>
      <label class="check"><input type="checkbox" id="t-mute" ${e.muted?"checked":""}> Mute</label>
      <div class="row">
        <button id="t-up" ${s===0?"disabled":""}>Move up</button>
        <button id="t-down" ${s===this.show.tracks.length-1?"disabled":""}>Move down</button>
        <button id="t-del" class="danger">Delete track</button>
      </div>`;let r=o=>{o(),this.changed(),this.renderInspector(this.timeline.selection),this.timeline.draw()};Wt("[data-all]",t).onchange=()=>r(()=>{e.targets=[]}),t.querySelectorAll("[data-plant]").forEach(o=>o.onchange=()=>r(()=>{let l=o.dataset.plant;e.targets=o.checked?[...e.targets,l]:e.targets.filter(c=>c!==l)})),t.querySelectorAll("[name=tog]").forEach(o=>o.onchange=()=>r(()=>{e.together=o.value==="1"})),Wt("#t-mute",t).onchange=o=>r(()=>{e.muted=o.target.checked});let a=o=>r(()=>{let l=this.show.tracks;[l[s],l[s+o]]=[l[s+o],l[s]]});Wt("#t-up",t).onclick=()=>a(-1),Wt("#t-down",t).onclick=()=>a(1),Wt("#t-del",t).onclick=()=>{e.clips.length&&!confirm(`Delete this track and its ${e.clips.length} clips?`)||(this.show.tracks.splice(s,1),this.changed(),this.timeline.select(null))}}settingsInspector(t){let e=this.show;t.innerHTML=`
      <label class="field">Name <input id="s-name" type="text" value="${ri(e.name)}"></label>
      <label class="field">Music <span class="hint">${ri(e.audioName??"None")}</span></label>
      <input id="s-file" type="file" accept="audio/*,.mp3,.m4a,.wav,.aiff" hidden>
      <div class="row"><button id="s-choose">${e.audioFile?"Replace music\u2026":"Choose music\u2026"}</button></div>
      ${e.audioFile?"":`<label class="field">Length (s) <input id="s-len" type="number" min="5" step="5" value="${Math.round(e.duration)}"></label>`}
      <h2>Beat grid</h2>
      <div class="row"><label class="field">Tempo (BPM) <input id="s-bpm" type="number" min="0" step="0.1" value="${e.bpm??""}"></label>
      <label class="field">First beat (s) <input id="s-off" type="number" step="0.01" value="${e.beatOffset.toFixed(2)}"></label></div>
      <div class="row"><button id="s-half">Half</button><button id="s-double">Double</button><button id="s-detect" ${this.analysedBpm?.bpm?"":"disabled"}>Detect</button><button id="s-here">Beat at playhead</button></div>
      <label class="slider">Lights delay: <span id="s-latv">${Math.round(e.latencyMs)}</span> ms <input id="s-lat" type="range" min="-500" max="500" step="10" value="${e.latencyMs}"></label>
      <p class="hint">Lights delay is used when the show plays on the real lights from the app.</p>`;let n=(o,l=!1)=>{o(),this.changed(),this.timeline.draw(),l&&this.renderInspector(this.timeline.selection)};Wt("#s-name",t).onchange=o=>n(()=>{e.name=o.target.value||"Show"});let s=Wt("#s-file",t);Wt("#s-choose",t).onclick=()=>s.click(),s.onchange=()=>{s.files?.[0]&&this.uploadMusic(s.files[0])};let r=t.querySelector("#s-len");r&&(r.onchange=()=>n(()=>{e.duration=Math.max(5,Number(r.value))})),Wt("#s-bpm",t).onchange=o=>n(()=>{let l=Number(o.target.value);e.bpm=l>0?l:null}),Wt("#s-off",t).onchange=o=>n(()=>{e.beatOffset=Number(o.target.value)||0}),Wt("#s-half",t).onclick=()=>n(()=>{e.bpm&&(e.bpm/=2)},!0),Wt("#s-double",t).onclick=()=>n(()=>{e.bpm&&(e.bpm*=2)},!0),Wt("#s-detect",t).onclick=()=>n(()=>{this.analysedBpm?.bpm&&(e.bpm=this.analysedBpm.bpm,e.beatOffset=this.analysedBpm.offset)},!0),Wt("#s-here",t).onclick=()=>n(()=>{let o=this.timeline.position;e.beatOffset=e.bpm?o%(60/e.bpm):o},!0);let a=Wt("#s-lat",t);a.oninput=()=>{Wt("#s-latv",t).textContent=a.value},a.onchange=()=>n(()=>{e.latencyMs=Number(a.value)})}};function Nh(i,t,e,n){let s=t.shows;i.innerHTML=`<div class="show-list">${s.map(r=>{let a=r.tracks.reduce((o,l)=>o+l.clips.length,0);return`<div class="show-item" data-id="${r.id}"><div><b>${ri(r.name)}</b><br><small>${ri(r.audioName??"No music")} \xB7 ${a} clip${a===1?"":"s"}${r.bpm?` \xB7 ${Math.round(r.bpm)} BPM`:""}</small></div>
      <button data-del="${r.id}" class="secondary" title="Delete show">\u2715</button></div>`}).join("")}</div><button id="new-show">+ New show</button>
  <p class="hint">Shows made here appear in the app (and the other way round). Play them on the real lights from the app.</p>`,i.querySelectorAll(".show-item").forEach(r=>r.onclick=a=>{a.target.dataset.del||e(r.dataset.id)}),i.querySelectorAll("[data-del]").forEach(r=>r.onclick=()=>{let a=s.find(o=>o.id===r.dataset.del);!a||!confirm(`Delete the show "${a.name}"?`)||(t.shows=s.filter(o=>o!==a),n(),Nh(i,t,e,n))}),Wt("#new-show",i).onclick=()=>{let r=op({id:dn(),name:`Show ${s.length+1}`,tracks:[Rh()]});t.shows=[...s,r],n(),e(r.id)}}var Mp=i=>i===0?"straight ahead":`${Math.abs(i)}\xB0 ${i>0?"right":"left"}`,ai=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Ci=new Set;function Fh(i,t){let e=t.data(),n=()=>Fh(i,t);i.innerHTML=`
    <details class="plant yard" ${Ci.has("yard")?"open":""}>
      <summary class="title"><span class="name">Yard</span><span class="sub" data-front-sum>street ${Mp(e.yard?.front??0)}</span></summary>
      <label class="field">Street direction
        <div class="front-row">
          <button data-nudge="-5">\u22125\xB0</button><button data-nudge="-1">\u22121\xB0</button>
          <input data-front type="range" min="-180" max="180" step="1" value="${e.yard?.front??0}">
          <button data-nudge="1">+1\xB0</button><button data-nudge="5">+5\xB0</button>
          <input data-front-num type="number" step="1" min="-180" max="180" value="${e.yard?.front??0}">
        </div>
      </label>
      <p class="hint">Turn the blue arrow in the 3D view until it points straight at the street. Effect directions and
        camera views (Street, Left side, Right\u2026) are measured from it, so \u201CStreet\u201D looks straight on. No LED moves and
        nothing needs scanning again.</p>
      <div class="row"><button data-look-street>Look from the street</button></div>
    </details>
    <div class="add-plant">
      <span class="sub">Add:</span>
      ${["panel","grid","cone","polyline","circle","arch","rings"].map(c=>`<button data-add="${c}">${nr[c]}</button>`).join("")}
      <button data-add="scan" title="A prop you'll scan with the iPhone or Android app">Prop to scan</button>
    </div>
    <p class="hint">Scan props with the iPhone app, or on Android with the
      <a href="https://github.com/spinbot/espectacle/blob/main/android/README.md" target="_blank" rel="noopener">ESPectacle scanner</a>
      (connect it to <code>${ai(location.host)}</code>). Add the prop and wire it here first.</p>
    <div id="plant-list"></div>`;let s=i.querySelector("details.yard");s.ontoggle=()=>{s.open?Ci.add("yard"):Ci.delete("yard")};let r=i.querySelector("[data-front]"),a=i.querySelector("[data-front-num]"),o=c=>{c=Math.round((c+540)%360-180),e.yard={...e.yard??{},front:c},r.value=a.value=String(c),i.querySelector("[data-front-sum]").textContent=`street ${Mp(c)}`,t.changed()};r.oninput=()=>o(Number(r.value)),a.onchange=()=>{Number.isFinite(Number(a.value))&&o(Number(a.value))},i.querySelectorAll("[data-nudge]").forEach(c=>c.onclick=()=>o((e.yard?.front??0)+Number(c.dataset.nudge))),i.querySelector("[data-look-street]").onclick=()=>t.lookFromStreet(),i.querySelectorAll("[data-add]").forEach(c=>c.onclick=()=>{let h=c.dataset.add,d={id:dn(),name:h==="scan"?`Prop ${e.plants.length+1}`:`${nr[h].split(" ")[0]} ${e.plants.length+1}`,x:0,y:0,z:0,rotation:0,map:null};h!=="scan"&&(d.shape=An(h),d.map=Oi(d.shape),d.parts=[]),e.plants.push(d),Ci.add(d.id),t.changed(),n()});let l=i.querySelector("#plant-list");e.plants.forEach((c,h)=>l.appendChild(Iv(c,h,t,n))),e.plants.length||(l.innerHTML='<p class="hint">No props yet. Add a prop to scan (then scan it with the iPhone or Android app), or a drawn shape above.</p>')}function Iv(i,t,e,n){let s=e.data(),r=document.createElement("details");r.className="plant",r.open=Ci.has(i.id),r.ontoggle=()=>{r.open?Ci.add(i.id):Ci.delete(i.id)};let a=()=>{let y=tr(s,i),g=i.map?.leds.length??0;return Gn(s,i)?`${g} LEDs`:i.shape?y?`<span class="warn">wired ${y}, shape ${g}</span>`:'<span class="warn">not wired</span>':i.map?`<span class="warn">wired ${y}, scan ${g}</span>`:y?"not scanned":"no LEDs"};r.innerHTML=`<summary class="title"><span class="chip" style="background:${e.plantColor(t)}"></span>
      <span class="name">${ai(i.name)}</span><span class="sub" data-summary>${i.shape?nr[i.shape.kind]+" \xB7 ":""}${a()}</span></summary>
    <label class="field">Name <input data-name value="${ai(i.name)}"></label>
    <div class="grid" data-pos></div>
    <div data-shape></div>
    <div data-wiring></div>
    <div data-ledit-wrap></div>
    <div class="row actions"><button data-clone>Clone</button><button data-delete class="danger">Delete</button></div>`;let o=()=>{},l=()=>{e.changed();let y=r.querySelector("[data-summary]");y.innerHTML=`${i.shape?nr[i.shape.kind]+" \xB7 ":""}${a()}`,o()},c=r.querySelector("[data-name]");c.oninput=()=>{i.name=c.value,r.querySelector(".name").textContent=i.name,e.changed()};let h=r.querySelector("[data-pos]");for(let[y,g,m]of[["x","X (m)",.05],["y","Y (m)",.05],["z","Z (m)",.05],["rotation","Turn (\xB0)",5]]){let v=document.createElement("label");v.textContent=g;let x=document.createElement("input");x.type="number",x.step=String(m),x.value=String(Math.round(i[y]*100)/100),x.oninput=()=>{let _=Number(x.value);Number.isFinite(_)&&(i[y]=_,e.changed())},v.appendChild(x),h.appendChild(v)}i.shape&&Ep(r.querySelector("[data-shape]"),i,()=>{i.map=Oi(i.shape),l()});let d=r.querySelector("[data-wiring]"),f=()=>{let y=Vn(s,i),g=!!i.parts?.length||i.parts!=null&&!y.length||!!i.shape;if(d.innerHTML="<h3>Wiring</h3>",g){let m=i.parts??(i.parts=[]),v=m.map((x,_)=>{let A=s.controllers.find(b=>b.id===x.controller);return`<div class="part" data-k="${_}">
          <select data-f="controller">${s.controllers.map(b=>`<option value="${ai(b.id)}" ${b.id===x.controller?"selected":""}>${ai(b.name)}</option>`).join("")}</select>
          <select data-f="string">${(A?.strings??[]).map((b,T)=>`<option value="${T}" ${T===x.string?"selected":""}>String ${T+1} (${b.count})</option>`).join("")}</select>
          <label>From LED <input data-f="start" type="number" min="1" value="${x.start+1}"></label>
          <label>Count <input data-f="count" type="number" min="1" value="${x.count}"></label>
          <button data-remove title="Remove this range">\u2715</button></div>`}).join("");d.innerHTML+=`<div class="parts">${v}</div>
        <div class="row"><button data-add-part>+ LED range</button></div>
        <p class="hint" data-wstatus></p>
        <p class="hint">LEDs are numbered from 1 along each string. Ranges run one after another, in this order.${i.shape?"":" A scan follows its LEDs: rewire freely (other controllers, strings or ranges) as long as the same LEDs stay in the same order."}</p>`,d.querySelectorAll(".part").forEach(x=>{let _=m[Number(x.dataset.k)];x.querySelectorAll("[data-f]").forEach(A=>{A.onchange=A.oninput=()=>{let b=A.dataset.f;if(b==="controller"){_.controller=A.value,_.string=0,l(),f();return}let T=Math.max(0,Math.round(Number(A.value)));Number.isFinite(T)&&(b==="start"?_.start=Math.max(0,T-1):b==="string"?_.string=T:_.count=Math.max(1,T),l())}}),x.querySelector("[data-remove]").onclick=()=>{m.splice(m.indexOf(_),1),l(),f()}}),d.querySelector("[data-add-part]").onclick=()=>{m.push(Sp(s,i)),l(),f()}}else{let m=new Map(s.plants.map(x=>[x.id,x.name])),v=s.controllers.flatMap(x=>x.strings.map((_,A)=>({c:x,s:_,si:A})));d.innerHTML+=`<p class="hint">Tick the strings on this prop. A string belongs to one prop; to share one between props, use LED ranges.</p>
        <div class="string-pick">${v.map(({c:x,s:_,si:A})=>{let b=_.plantID&&_.plantID!==i.id?m.get(_.plantID):null;return`<label class="check"><input type="checkbox" data-str="${ai(x.id)}#${A}" ${_.plantID===i.id?"checked":""}>
            <span>${ai(x.name)} \xB7 string ${A+1} \xB7 ${_.count} LEDs <span class="sub">GPIO ${_.pin}${b?` \xB7 on ${ai(b)}`:""}</span></span></label>`}).join("")||'<p class="hint">No controllers yet: add them on the Devices tab.</p>'}</div>
        <button data-to-parts>Use LED ranges</button>
        <p class="hint" data-wstatus></p>`,d.querySelectorAll("[data-str]").forEach(x=>x.onchange=()=>{let[_,A]=x.dataset.str.split("#"),b=s.controllers.find(T=>T.id===_)?.strings[Number(A)];if(b){if(x.checked&&b.plantID&&b.plantID!==i.id&&!confirm(`That string is on ${m.get(b.plantID)??"another prop"}. Move it to ${i.name}?`)){x.checked=!1;return}b.plantID=x.checked?i.id:null,e.changed(),n()}}),d.querySelector("[data-to-parts]").onclick=()=>{i.parts=y.map(x=>({controller:x.controller.id,string:x.stringIndex,start:0,count:x.count})),i.parts.length||i.parts.push(Sp(s,i)),l(),f()}}o=()=>{let m=d.querySelector("[data-wstatus]");if(!m)return;let v=tr(s,i),x=i.map?.leds.length??0,_=Lv(s,i),A=[];i.map&&v!==x?A.push(`<span class="warn">It's wired to ${v} LEDs but the ${i.shape?"shape":i.map.portable?"copied shape":"scan"} has ${x}.</span>`):v&&A.push(`${v} LEDs.`),_.length&&A.push(`<span class="warn">Shares LEDs with ${_.map(ai).join(", ")}.</span>`),m.innerHTML=A.join(" ");let b=(C,E,S)=>{let P=document.createElement("button");P.textContent=C,P.title=E,P.onclick=()=>{S(),l(),f()},m.append(" ",P)};if(i.map&&!i.shape&&v>0&&v!==x){let C=Math.abs(v-x);v<x?(b(`Use the first ${v}`,`Keep the positions of scanned LEDs 1\u2013${v} (the strip was shortened at its far end)`,()=>{i.map=er(i.map,v,!0)}),b(`Use the last ${v}`,`Keep the positions of scanned LEDs ${x-v+1}\u2013${x} (the strip was shortened where the data comes in)`,()=>{i.map=er(i.map,v,!1)})):(b(`Add ${C} at the end`,`LEDs were added at the far end; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=er(i.map,v,!0)}),b(`Add ${C} at the start`,`LEDs were added where the data comes in; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=er(i.map,v,!1)}))}if(i.map&&!i.shape&&!i.map.portable&&v===x&&v>1&&b("Reverse LED order","The data now goes in at the other end of the same LEDs",()=>{i.map=mu(i.map)}),i.map&&v!==x&&(i.parts?.length??0)>0){let C=document.createElement("button");C.textContent=`Make the last range fit (${x} LEDs)`,C.onclick=()=>{let E=i.parts[i.parts.length-1];E.count=Math.max(1,E.count+x-v),l(),f()},m.append(" ",C)}},o()};f();let u=r.querySelector("[data-ledit-wrap]");return(()=>{if(i.shape||!Gn(s,i)){u.innerHTML="";return}u.innerHTML=`<h3>LED positions</h3><div data-ledit></div>
      <button data-ledit-start>Fine-tune LED positions\u2026</button>`;let y=u.querySelector("[data-ledit-start]");y.onclick=()=>{y.hidden=!0,e.editLEDs(i,u.querySelector("[data-ledit]"),()=>{y.hidden=!1})}})(),r.querySelector("[data-clone]").onclick=()=>{let y=JSON.parse(JSON.stringify(i));y.id=dn(),y.name=`${i.name} copy`,y.x=i.x+.5,y.parts=[],y.map&&(y.map.portable=!0),s.plants.splice(t+1,0,y),Ci.add(y.id),e.changed(),n()},r.querySelector("[data-delete]").onclick=()=>{if(confirm(`Delete ${i.name}?`)){s.plants.splice(s.plants.indexOf(i),1);for(let y of s.controllers)for(let g of y.strings)g.plantID===i.id&&(g.plantID=null);e.changed(),n()}},r}function Sp(i,t){let e=Jl(i),n=Math.max(1,(t.map?.leds.length??0)-tr(i,t))||50;for(let r of i.controllers){let a=e.get(r.id),o=0;for(let l=0;l<r.strings.length;l++){let c=r.strings[l],h=-1;for(let d=0;d<c.count;d++)a[o+d]&&a[o+d]!==t.id&&(h=d);if(h<c.count-1)return{controller:r.id,string:l,start:h+1,count:Math.min(n,c.count-h-1)};o+=c.count}}return{controller:i.controllers[0]?.id??"",string:0,start:0,count:n}}function Lv(i,t){let e=new Set;for(let s of Vn(i,t))for(let r=0;r<s.count;r++)e.add(`${s.controller.id}/${s.stringIndex}/${s.start+r}`);let n=[];for(let s of i.plants)s!==t&&Vn(i,s).some(r=>{for(let a=0;a<r.count;a++)if(e.has(`${r.controller.id}/${r.stringIndex}/${r.start+a}`))return!0;return!1})&&n.push(s.name);return n}function Ep(i,t,e){let n=t.shape,s=(x,_,A=.05,b=0)=>`<label>${_} <input data-n="${x}" type="number" step="${A}" min="${b}" value="${n[x]}"></label>`,r=(x,_)=>`<label class="check"><input data-c="${x}" type="checkbox" ${n[x]?"checked":""}> ${_}</label>`,a=(x,_,A)=>`<label>${_} <select data-s="${x}">${A.map(([b,T])=>`<option value="${b}" ${String(n[x])===b?"selected":""}>${T}</option>`).join("")}</select></label>`,o=()=>`<label>LEDs by <select data-countmode><option value="n" ${n.perMetre?"":"selected"}>Number</option>
      <option value="m" ${n.perMetre?"selected":""}>Per metre</option></select></label>
    ${n.perMetre?s("perMetre","LEDs per metre",1,1):s("count",n.kind==="cone"&&!n.spiral?"LEDs (all strands)":"LEDs",1,1)}`,l="";switch(n.kind){case"grid":l=s("width","Width (m)")+s("height","Height (m)")+s("columns","Columns",1,1)+s("rows","Rows",1,1)+a("start","First LED",[["bottomLeft","Bottom left"],["bottomRight","Bottom right"],["topLeft","Top left"],["topRight","Top right"]])+a("vertical","Wired along",[["false","Rows"],["true","Columns"]])+r("zigzag","Zigzag (every other row runs back)");break;case"cone":l=s("height","Height (m)")+s("width","Bottom diameter (m)")+s("topWidth","Top diameter (m)")+a("spiral","Wired as",[["false","Strands, bottom to top"],["true","One spiral"]])+(n.spiral?s("turns","Turns",.5,.5):s("columns","Strands",1,1)+r("zigzag","Zigzag (every other strand runs back)"))+a("start","First LED",[["bottom","Bottom"],["top","Top"]])+o();break;case"circle":l=s("width","Diameter (m)")+s("startAngle","First LED at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("flat","Lying flat (else standing, facing the street)")+o();break;case"arch":l=s("width","Span (m)")+s("height","Height (m)")+a("start","First LED",[["left","Left foot"],["right","Right foot"]])+o();break;case"polyline":l=r("reverse","First LED at the last point")+o();break;case"panel":{let x=`${n.columns}x${n.rows}`,_=["8x8","16x16","32x8","8x32"];l=`<label>Panel <select data-preset>${_.map(A=>`<option value="${A}" ${A===x?"selected":""}>${A.replace("x"," \xD7 ")}</option>`).join("")}
          <option value="" ${_.includes(x)?"":"selected"}>Custom</option></select></label><label>Column spacing (mm, across) <input data-pitch type="number" step="0.5" min="1" value="${Math.round((n.pitch??.01)*1e4)/10}"></label><label>Row spacing (mm, down) <input data-rowpitch type="number" step="0.5" min="1" value="${Math.round((n.rowPitch??n.pitch??.01)*1e4)/10}"></label>`+s("columns","Columns (per panel)",1,1)+s("rows","Rows (per panel)",1,1)+s("tilesX","Panels across",1,1)+s("tilesY","Panels down",1,1)+a("start","First LED",[["topLeft","Top left"],["topRight","Top right"],["bottomLeft","Bottom left"],["bottomRight","Bottom right"]])+a("vertical","Wired along",[["true","Columns"],["false","Rows"]])+r("zigzag","Zigzag (serpentine)");break}case"rings":{let x=n.ringCounts?.length?n.ringCounts.join(", "):"",_=Fi.findIndex(b=>b.shape.ringCounts.join(", ")===x),A=(b,T,C,E=0)=>`<label>${T} <input ${b} type="number" step="0.5" min="${E}" value="${Math.round(C*1e4)/10}"></label>`;l=`<label>Rings <select data-ringpreset>${Fi.map((b,T)=>`<option value="${T}" ${T===_?"selected":""}>${b.name}</option>`).join("")}
          <option value="list" ${_<0&&x?"selected":""}>My own LEDs per ring</option>
          <option value="even" ${x?"":"selected"}>Even LED spacing</option></select></label>`+(x?`<label>LEDs per ring, innermost first <input data-ringlist value="${x}" placeholder="1, 8, 12, 16"></label>`:s("rows","Number of rings",1,1)+A("data-pitch","LED spacing (mm; 30/m = 33.3)",n.pitch??.0333,1))+A("data-gap","Ring spacing (mm)",n.ringGap??.05)+A("data-inner","Innermost ring diameter (mm; 0 = one LED in the middle)",n.width)+a("start","Data comes in on",[["outer","The outer ring"],["inner","The inner ring"]])+s("startAngle","Each ring starts at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("zigzag","Every other ring runs back")+r("flat","Lying flat (else standing, facing the street)");break}}let c=t.map?.leds.length??0;i.innerHTML=`<h3>Shape</h3><div class="grid shape">${l}</div>
    ${n.kind==="polyline"?`<div class="points">${n.points.map((x,_)=>`<div class="pt" data-k="${_}">
        <span class="sub">${_+1}</span>${["x","y","z"].map(A=>`<label>${A.toUpperCase()} <input data-a="${A}" type="number" step="0.05" value="${x[A]}"></label>`).join("")}
        <button data-del title="Remove point">\u2715</button></div>`).join("")}
      <button data-addpt>+ Point</button></div>`:""}
    <p class="hint" data-count>${c} LEDs. ${wp(n)}</p>`;let h=(x=!1)=>{e();let _=i.querySelector("[data-count]");_&&(_.textContent=`${t.map?.leds.length??0} LEDs. ${wp(n)}`),x&&Ep(i,t,e)};i.querySelectorAll("[data-n]").forEach(x=>x.oninput=()=>{let _=Number(x.value);if(!Number.isFinite(_)||x.value==="")return;let A=x.dataset.n,b=["count","rows","columns","tilesX","tilesY"];n[A]=b.includes(A)?Math.max(1,Math.round(_)):_,h()}),i.querySelectorAll("[data-c]").forEach(x=>x.onchange=()=>{n[x.dataset.c]=x.checked,h()}),i.querySelectorAll("[data-s]").forEach(x=>x.onchange=()=>{let _=x.dataset.s,A=x.value==="true"?!0:x.value==="false"?!1:x.value;n[_]=A,h(!0)});let d=i.querySelector("[data-preset]");d&&(d.onchange=()=>{if(!d.value)return;let[x,_]=d.value.split("x").map(Number);n.columns=x,n.rows=_,h(!0)});let f=i.querySelector("[data-ringpreset]");f&&(f.onchange=()=>{if(f.value==="even"){let x=hs(n),_=n.width/2+(x.length-1)*(n.ringGap??.05);n.pitch=_>0?Math.round(2*Math.PI*_/x[x.length-1]*1e4)/1e4:n.pitch,n.ringCounts=[]}else f.value==="list"?n.ringCounts=hs(n):Object.assign(n,Fi[Number(f.value)].shape,{ringCounts:[...Fi[Number(f.value)].shape.ringCounts]});n.rows=hs(n).length,h(!0)});let u=i.querySelector("[data-ringlist]");u&&(u.onchange=()=>{let x=u.value.split(/[^0-9]+/).map(Number).filter(_=>_>0);x.length&&(n.ringCounts=x,n.rows=x.length,h(!0))});let p=(x,_)=>{let A=i.querySelector(x);A&&(A.oninput=()=>{let b=Number(A.value);A.value!==""&&b>=0&&(_(b/1e3),h())})};p("[data-gap]",x=>{n.ringGap=x}),p("[data-inner]",x=>{n.width=x});let y=i.querySelector("[data-pitch]");y&&(y.oninput=()=>{let x=Number(y.value);x>0&&(n.pitch=x/1e3,h())});let g=i.querySelector("[data-rowpitch]");g&&(g.oninput=()=>{let x=Number(g.value);x>0&&(n.rowPitch=x/1e3,h())});let m=i.querySelector("[data-countmode]");m&&(m.onchange=()=>{n.perMetre=m.value==="m"?30:null,h(!0)}),i.querySelectorAll(".pt").forEach(x=>{let _=n.points[Number(x.dataset.k)];x.querySelectorAll("[data-a]").forEach(A=>A.oninput=()=>{let b=Number(A.value);!Number.isFinite(b)||A.value===""||(_[A.dataset.a]=b,h())}),x.querySelector("[data-del]").onclick=()=>{n.points.splice(n.points.indexOf(_),1),h(!0)}});let v=i.querySelector("[data-addpt]");v&&(v.onclick=()=>{let x=n.points[n.points.length-1]??{x:0,y:0,z:0};n.points.push({x:x.x+.5,y:x.y,z:x.z}),h(!0)})}function wp(i){switch(i.kind){case"grid":return"Standing up, facing the street, bottom edge at the prop's height (Y).";case"cone":return"Strands start at the front and go round to the right (seen from above).";case"circle":return"0\xB0 is the right-hand side, 90\xB0 the top (away from the street when flat).";case"arch":return"Standing up, facing the street; turn the prop to angle it.";case"polyline":return"Points are in metres from the prop's position: X right, Y up, Z towards the street.";case"panel":return"Facing the street, bottom edge at the prop's height. Panels chain from the first-LED corner along each row of panels. Great for Marquee and Video.";case"rings":return`${hs(i).join(" + ")}. Facing the street, bottom edge at the prop's height. 0\xB0 is the right-hand side, 90\xB0 the top; rings are wired one after another.`}}var Dv=["not found (guessed)","between neighbours","one view + LiDAR","scanned or set by hand"],Uv=[.005,.01,.02,.05,.1],Pl=class{constructor(t,e,n,s){this.host=t;this.plant=e;this.box=n;this.ended=s;t.view.onClick=(a,o)=>this.pick(a,o),document.addEventListener("keydown",this.keys,!0),this.timer=window.setInterval(()=>this.light(),800),this.before=t.view.saveView(),t.view.setFocus(e.id),this.render();let r=e.rotation*Math.PI/180;t.view.frameOn(this.placed().map(a=>a.yard),[Math.sin(r),Math.cos(r)])}sel=-1;step=.02;undo=[];anchor=-1;timer=0;stopped=!1;alone=!0;before;stop(){this.stopped||(this.stopped=!0,this.host.view.onClick&&(this.host.view.onClick=void 0),this.host.view.setMarker(null),this.host.view.setMarker(null,1),this.host.view.setFocus(null),this.host.view.flyTo(this.before),document.removeEventListener("keydown",this.keys,!0),clearInterval(this.timer),this.box.innerHTML="",this.ended())}alive(){let t=this.box.isConnected&&this.box.offsetParent!==null&&this.host.data().plants.includes(this.plant)&&!!this.plant.map;return t||this.stop(),t}placed(){return this.host.layout().placed.filter(t=>t.plantID===this.plant.id)}pick(t,e){if(!this.alive())return;let n=this.placed(),s=this.host.view.nearest(n.map(r=>r.yard),t,e);s>=0&&this.select(n[s].ledIndex)}select(t){let e=this.plant.map.leds.length;this.sel=(t%e+e)%e,this.render(),this.mark(),this.light()}mark(){let t=this.placed(),e=t.find(s=>s.ledIndex===this.sel),n=t.find(s=>s.ledIndex===this.anchor);this.host.view.setMarker(e?e.yard:null),this.host.view.setMarker(n&&this.anchor!==this.sel?n.yard:null,1)}run(){return this.anchor<0||this.sel<0||Math.abs(this.sel-this.anchor)<2?null:{lo:Math.min(this.sel,this.anchor),hi:Math.max(this.sel,this.anchor)}}straighten(){let t=this.run(),e=this.plant.map?.leds;if(!t||!e)return;let n=e[t.lo],s=e[t.hi],r=[],a=o=>Math.round(o*1e4)/1e4;for(let o=t.lo+1;o<t.hi;o++){let l=(o-t.lo)/(t.hi-t.lo);r.push({i:o,led:{...e[o]}}),e[o]={...e[o],x:a(n.x+(s.x-n.x)*l),y:a(n.y+(s.y-n.y)*l),z:a(n.z+(s.z-n.z)*l),quality:3,rescan:null}}this.undo.push(r),this.host.changed(),this.render(),this.mark()}light(){if(!this.alive()||this.sel<0)return;let t=this.placed().find(r=>r.ledIndex===this.sel),e=t&&this.host.layout().controllers.find(r=>r.id===t.controllerID);if(!t||!e)return;let n=new Uint8Array(e.geo.length*3),s=this.run();if(s)for(let r of this.placed())r.controllerID!==e.id||r.ledIndex<s.lo||r.ledIndex>s.hi||(r.ledIndex===s.lo||r.ledIndex===s.hi?n.fill(255,r.index*3,r.index*3+3):n[r.index*3+2]=60);n.fill(255,t.index*3,t.index*3+3),fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:n,headers:{"Content-Type":"application/octet-stream","X-Controllers":`${e.id}:${e.geo.length}`}}).catch(()=>{})}move(t,e,n){let s=this.plant.map?.leds[this.sel];if(!s)return;let r=this.plant.rotation*Math.PI/180,a=Math.cos(r),o=Math.sin(r);this.set({x:s.x+t*a-n*o,y:s.y+e,z:s.z+t*o+n*a})}set(t){let e=this.plant.map?.leds,n=e?.[this.sel];if(!e||!n)return;this.undo.push([{i:this.sel,led:{...n}}]);let s=r=>Math.round(r*1e4)/1e4;e[this.sel]={...n,x:s(t.x??n.x),y:s(t.y??n.y),z:s(t.z??n.z),quality:3,rescan:null},this.host.changed(),this.mark(),this.refreshValues()}nudge(t){let{right:e,toward:n}=this.host.view.viewAxes(),s=this.step;if(t==="up")this.move(0,s,0);else if(t==="down")this.move(0,-s,0);else{let[r,a]=t==="left"||t==="right"?e:n,o=t==="right"||t==="closer"?s:-s;this.move(r*o,0,a*o)}}keys=t=>{if(this.stopped||!this.alive())return;let e=t.target.tagName;if(e==="INPUT"||e==="SELECT"||e==="TEXTAREA")return;let n=this.plant.map.leds.length,s=!0;t.key==="["?this.select(this.sel<0?n-1:this.sel-1):t.key==="]"?this.select(this.sel+1):t.altKey&&this.sel>=0&&t.key==="ArrowLeft"?this.nudge("left"):t.altKey&&this.sel>=0&&t.key==="ArrowRight"?this.nudge("right"):t.altKey&&this.sel>=0&&t.key==="ArrowUp"?this.nudge(t.shiftKey?"further":"up"):t.altKey&&this.sel>=0&&t.key==="ArrowDown"?this.nudge(t.shiftKey?"closer":"down"):(t.metaKey||t.ctrlKey)&&t.key==="z"?this.undoLast():s=!1,s&&(t.preventDefault(),t.stopPropagation())};undoLast(){let t=this.undo.pop(),e=this.plant.map?.leds;if(!t||!e)return;for(let s of t)s.i<e.length&&(e[s.i]=s.led);this.host.changed();let n=t[0]?.i??this.sel;t.length===1&&n!==this.sel?this.select(n):(this.render(),this.mark())}refreshValues(){let t=this.plant.map?.leds[this.sel];if(!t)return;for(let s of["x","y","z"]){let r=this.box.querySelector(`[data-v="${s}"]`);r&&document.activeElement!==r&&(r.value=t[s].toFixed(3))}let e=this.box.querySelector("[data-q]");e&&(e.textContent=Dv[t.quality]??"");let n=this.box.querySelector("[data-undo]");n&&(n.disabled=!this.undo.length)}render(){let t=this.plant.map,e=t.leds[this.sel],n=(r,a,o)=>`<button data-n="${r}" title="${o}">${a}</button>`;this.box.innerHTML=`<div class="ledit">
      <p class="hint">Click an LED of this prop in the 3D view. It lights up white on the real prop (the rest of its
        controller goes dark while you edit) and gets a yellow ring here. Move it with the arrows: they follow the view,
        so \u2190 moves it left as you see it.</p>
      <label class="toggle"><input type="checkbox" data-alone ${this.alone?"checked":""}> Show only this prop</label>
      ${this.alone?`<p class="hint legend"><span style="color:#40e673">\u25CF</span> scanned or set by hand
        <span style="color:#ffd91a">\u25CF</span> one view + LiDAR <span style="color:#ff8c26">\u25CF</span> between neighbours
        <span style="color:#f24d4d">\u25CF</span> guessed</p>`:""}
      ${e?`
      <div class="row"><button data-prev title="Previous LED ([)">\u2039</button><b>LED <input data-goto type="number" min="1" max="${t.leds.length}" value="${this.sel+1}" title="Go to LED number"> of ${t.leds.length}</b>
        <button data-next title="Next LED (])">\u203A</button> <span class="sub" data-q></span></div>
      <div class="nudge">
        <span></span>${n("up","\u2191","Up (Alt+\u2191)")}<span></span>${n("further","Further","Away from you (Alt+Shift+\u2191)")}
        ${n("left","\u2190","Left (Alt+\u2190)")}${n("down","\u2193","Down (Alt+\u2193)")}${n("right","\u2192","Right (Alt+\u2192)")}${n("closer","Closer","Towards you (Alt+Shift+\u2193)")}
      </div>
      <label class="field">Step <select data-step>${Uv.map(r=>`<option value="${r}" ${r===this.step?"selected":""}>${r*100} cm</option>`).join("")}</select></label>
      <div class="grid">${["x","y","z"].map(r=>`<label>${r.toUpperCase()} (m, prop) <input data-v="${r}" type="number" step="0.005"></label>`).join("")}</div>
      <h4>Straight run</h4>
      ${this.anchor<0?`<p class="hint">For a straight section: put each end in the right place, mark one end, select the other, then straighten.</p>
        <div class="row"><button data-anchor>Mark LED ${this.sel+1} as one end</button></div>`:`
        <p class="hint">One end: LED ${this.anchor+1} (cyan ring). ${this.run()?`Other end: LED ${this.sel+1}.`:"Now select the other end (click it, or use \u2039 \u203A)."}</p>
        <div class="row">${this.run()?`<button data-straighten>Straighten the ${this.run().hi-this.run().lo-1} LEDs between</button>`:""}
          <button data-anchor-clear>Clear the end</button></div>`}`:""}
      <div class="row"><button data-undo title="Undo (Ctrl/\u2318+Z)">Undo</button><button data-done>Done</button></div>
      <p class="hint">Keys: [ and ] previous / next LED; Alt+arrows move it; Alt+Shift+\u2191/\u2193 further / closer.
        Moved LEDs count as good (green), so a partial scan in the app leaves them alone.</p></div>`;let s=r=>this.box.querySelector(r);if(s("[data-done]").onclick=()=>this.stop(),s("[data-alone]").onchange=r=>{this.alone=r.target.checked,this.host.view.setFocus(this.alone?this.plant.id:null),this.render()},s("[data-undo]").onclick=()=>this.undoLast(),e){s("[data-prev]").onclick=()=>this.select(this.sel-1),s("[data-next]").onclick=()=>this.select(this.sel+1);let r=s("[data-goto]");r.onchange=()=>{let a=Math.round(Number(r.value));a>=1&&a<=t.leds.length&&this.select(a-1)},this.box.querySelectorAll("[data-n]").forEach(a=>a.onclick=()=>this.nudge(a.dataset.n)),s("[data-anchor]")?.addEventListener("click",()=>{this.anchor=this.sel,this.render(),this.mark()}),s("[data-anchor-clear]")?.addEventListener("click",()=>{this.anchor=-1,this.render(),this.mark(),this.light()}),s("[data-straighten]")?.addEventListener("click",()=>this.straighten()),s("[data-step]").onchange=a=>{this.step=Number(a.target.value)},this.box.querySelectorAll("[data-v]").forEach(a=>{a.addEventListener("wheel",o=>{document.activeElement===a&&o.preventDefault()},{passive:!1}),a.onchange=()=>{let o=Number(a.value),l=a.dataset.v,c=this.plant.map?.leds[this.sel];if(!(!Number.isFinite(o)||!c)){if(Math.abs(o-c[l])>.5&&!confirm(`Move LED ${this.sel+1} by ${(o-c[l]).toFixed(2)} m along ${l.toUpperCase()}?`)){a.value=c[l].toFixed(3);return}this.set({[l]:o})}}})}this.refreshValues()}};var Kr=(i,t)=>Number((Math.round(i/t)*t).toFixed(t<1?2:0)),Tp=i=>{let t=((i+180)%360+360)%360-180;return t===-180&&(t=180),t},Nv=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Fv=()=>matchMedia("(pointer: coarse)").matches,Il=class{constructor(t,e,n){this.host=t;this.button=e;this.hint=n;e.onclick=()=>this.set(!this.active);let s=t.view;s.onDragStart=a=>this.start(a),s.onDragMove=(a,o)=>this.move(a,o),s.onDragEnd=()=>this.end();let r=s.renderer.domElement;r.addEventListener("pointermove",a=>{!this.active||this.drag||a.buttons||(r.style.cursor=this.pick(a.clientX,a.clientY)?"grab":"")}),window.addEventListener("keydown",a=>{!this.active||!(a.metaKey||a.ctrlKey)||a.key.toLowerCase()!=="z"||a.shiftKey||a.target?.closest?.("input, textarea, select")||(a.preventDefault(),this.undoLast())})}active=!1;undo=[];drag=null;last=null;frame=0;reset(){this.drag=null,this.last=null,this.mark(),this.showHint()}set(t){t!==this.active&&(this.active=t,this.button.classList.toggle("active",t),this.button.setAttribute("aria-pressed",String(t)),t?this.host.started():(this.host.view.setMarker(null,1),this.host.view.renderer.domElement.style.cursor="",this.last=null),this.showHint())}pick(t,e){let n=this.host.data(),s=this.host.layout(),r=this.host.view,a=r.nearest(s.placed.map(c=>c.yard),t,e,18);if(a>=0)return n.plants.find(c=>c.id===s.placed[a].plantID)??null;let o=null,l=1/0;for(let c of n.plants){if(!c.map)continue;let h=r.groundAt(t,e,c.y);if(!h)continue;let d=Math.hypot(h.x-c.x,h.z-c.z);d<=Math.max(c.map.radius,.25)+.1&&d<l&&(o=c,l=d)}return o}start(t){if(!this.active||t.pointerType==="mouse"&&t.button!==0)return!1;let e=this.pick(t.clientX,t.clientY);return e?(this.drag={p:e,start:{id:e.id,x:e.x,y:e.y,z:e.z,rotation:e.rotation},mode:"ground",grab:new L,off:new L,x0:0,rot0:0,twist0:0},this.regrab(this.modeOf(t),t.clientX,t.clientY),this.host.view.renderer.domElement.style.cursor="grabbing",this.last=e,this.mark(),this.showHint(),!0):!1}modeOf(t){return t.altKey?"turn":t.shiftKey?"height":"ground"}regrab(t,e,n,s=0){let r=this.drag,a=r.p,o=this.host.view;r.mode=t,r.x0=e,r.rot0=a.rotation,r.twist0=s;let l=new L(a.x,a.y,a.z),c=t==="height"?o.uprightAt(e,n,l):o.groundAt(e,n,a.y);r.grab.copy(c??l),r.off.copy(l).sub(r.grab)}move(t,e){let n=this.drag;if(!n)return;let s=n.p,r=this.host.view,a=[...e.values()];if(a.length>=2){let o=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)*180/Math.PI;n.mode!=="twist"&&this.regrab("twist",t.clientX,t.clientY,o),s.rotation=Tp(Kr(n.rot0-(o-n.twist0),1))}else{let o=this.modeOf(t);if(o!==n.mode&&this.regrab(o,t.clientX,t.clientY),o==="turn")s.rotation=Tp(Kr(n.rot0-(t.clientX-n.x0)*.5,1));else if(o==="height"){let l=r.uprightAt(t.clientX,t.clientY,new L(s.x,s.y,s.z));l&&(s.y=Kr(Math.max(-2,l.y+n.off.y),.01))}else{let l=r.groundAt(t.clientX,t.clientY,s.y);l&&(s.x=Kr(l.x+n.off.x,.01),s.z=Kr(l.z+n.off.z,.01))}}this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.host.moved(),this.mark(),this.showHint()}))}end(){let t=this.drag;if(!t)return;this.drag=null,this.host.view.renderer.domElement.style.cursor="grab";let e=t.p,n=t.start;(e.x!==n.x||e.y!==n.y||e.z!==n.z||e.rotation!==n.rotation)&&(this.undo.push(n),this.undo.length>50&&this.undo.shift(),this.host.done()),this.mark(),this.showHint()}undoLast(){let t=this.undo.pop();if(!t)return;let e=this.host.data().plants.find(n=>n.id===t.id);e&&(e.x=t.x,e.y=t.y,e.z=t.z,e.rotation=t.rotation,this.last=e),this.host.moved(),this.host.done(),this.mark(),this.showHint()}mark(){let t=this.last;this.host.view.setMarker(t&&this.active?[t.x,t.y,t.z]:null,1)}showHint(){let t=this.hint;if(t.hidden=!this.active,!this.active)return;let e=this.drag?.p??this.last,n=e?`<b>${Nv(e.name)}</b>: X ${e.x.toFixed(2)}, Y ${e.y.toFixed(2)}, Z ${e.z.toFixed(2)} m, turned ${e.rotation.toFixed(0)}\xB0`:"",s=Fv()?"Drag a prop by its lights or its ring; put a second finger down to turn it.":"Drag a prop by its lights or its ring. <b>Shift</b>-drag: up and down \xB7 <b>Alt</b>-drag: turn \xB7 <b>\u2318/Ctrl+Z</b>: undo. Drag empty space to look around.";t.innerHTML=`<div>${n||s}</div>${n?`<div class="sub">${s}</div>`:""}
      <div class="row"><button data-undo class="secondary" ${this.undo.length?"":"disabled"}>Undo</button><button data-done>Done</button></div>`,t.querySelector("[data-undo]").onclick=()=>this.undoLast(),t.querySelector("[data-done]").onclick=()=>this.set(!1)}};var Pi=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Oh=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",Ov=[1,2,3,4,5,6,0],kv=i=>new Date(i).toLocaleString(void 0,{weekday:"short",hour:"numeric",minute:"2-digit"}),kh=i=>{let t=Math.max(0,Math.round(i/1e3));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},Dl=null;function Ll(i){return i.schedule||(i.schedule=ou(Oh())),i.schedule}function Bh(i,t){let e=t.data(),n=e.schedule,s=vl(e),r=()=>Bh(i,t),a=()=>{let c=Ll(e);c.timeZone=Oh(),t.changed()};i.innerHTML=`
    <div class="sched-status" data-status></div>
    <label class="toggle"><input type="checkbox" data-master ${n?.enabled!==!1?"checked":""}> Run schedules</label>
    <p class="hint">During a schedule's times the server plays its shows on the real lights, one after another,
      looping until the end time. The music plays on a Home Assistant speaker if one is set up (Settings \u2192 Music on
      speakers); otherwise lights only. Times are in ${Pi(n?.timeZone??Oh())}.
      If schedules overlap, the first one in the list wins.</p>
    <div data-list></div>
    <button data-add>+ Add schedule</button>`,i.querySelector("[data-master]").onchange=c=>{Ll(e).enabled=c.target.checked,a()},i.querySelector("[data-add]").onclick=()=>{let c=Ll(e);c.items.push({id:dn(),name:`Schedule ${c.items.length+1}`,enabled:!0,days:[0,1,2,3,4,5,6],start:"18:30",end:"22:00",shows:s.slice(0,1).map(h=>h.id),after:"off"}),a(),r()};let o=i.querySelector("[data-list]");for(let c of n?.items??[])o.appendChild(l(c));n?.items.length||(o.innerHTML='<p class="hint">No schedules yet.</p>'),Ul(i);function l(c){let h=document.createElement("div");h.className="sched",h.innerHTML=`
      <div class="row head"><input data-name value="${Pi(c.name)}">
        <label class="check"><input type="checkbox" data-on ${c.enabled?"checked":""}> On</label></div>
      <div class="days">${Ov.map(u=>`<button data-day="${u}" class="${c.days.includes(u)?"active":""}">${Wl[u]}</button>`).join("")}</div>
      <div class="row times"><label>From <input data-start type="time" value="${c.start}"></label>
        <label>To <input data-end type="time" value="${c.end}"></label>
        <span class="sub" data-overnight>${c.end<=c.start?"ends the next morning":""}</span></div>
      <h3>Shows, in order</h3>
      <div class="sched-shows">${c.shows.map((u,p)=>{let y=s.find(g=>g.id===u);return`<div class="sched-show" data-k="${p}"><span>${p+1}. ${y?Pi(y.name):"<i>deleted show</i>"}</span>
          <span class="sub">${y?kh(y.duration*1e3):""}</span>
          <button data-up title="Earlier" ${p===0?"disabled":""}>\u2191</button><button data-down title="Later" ${p===c.shows.length-1?"disabled":""}>\u2193</button>
          <button data-remove title="Remove">\u2715</button></div>`}).join("")||'<p class="hint">No shows yet.</p>'}</div>
      <div class="row"><select data-addshow><option value="">+ Add a show\u2026</option>${s.map(u=>`<option value="${u.id}">${Pi(u.name)}</option>`).join("")}</select></div>
      <label class="field">When it ends <select data-after>
        <option value="off" ${c.after==="off"?"selected":""}>All lights off</option>
        <option value="look" ${c.after==="look"?"selected":""}>Back to the normal look</option></select></label>
      <div class="row"><button data-delete class="danger">Delete schedule</button></div>`;let d=u=>h.querySelector(u);d("[data-name]").oninput=u=>{c.name=u.target.value,a()},d("[data-on]").onchange=u=>{c.enabled=u.target.checked,a()},h.querySelectorAll("[data-day]").forEach(u=>u.onclick=()=>{let p=Number(u.dataset.day);c.days=c.days.includes(p)?c.days.filter(y=>y!==p):[...c.days,p].sort(),u.classList.toggle("active",c.days.includes(p)),a()});let f=()=>{d("[data-overnight]").textContent=c.end<=c.start?"ends the next morning":"",a()};return d("[data-start]").onchange=u=>{c.start=u.target.value||c.start,f()},d("[data-end]").onchange=u=>{c.end=u.target.value||c.end,f()},h.querySelectorAll(".sched-show").forEach(u=>{let p=Number(u.dataset.k),y=g=>{[c.shows[p],c.shows[g]]=[c.shows[g],c.shows[p]],a(),r()};u.querySelector("[data-up]").onclick=()=>y(p-1),u.querySelector("[data-down]").onclick=()=>y(p+1),u.querySelector("[data-remove]").onclick=()=>{c.shows.splice(p,1),a(),r()}}),d("[data-addshow]").onchange=u=>{let p=u.target.value;p&&(c.shows.push(p),a(),r())},d("[data-after]").onchange=u=>{c.after=u.target.value,a()},d("[data-delete]").onclick=()=>{if(!confirm(`Delete ${c.name}?`))return;let u=Ll(e);u.items=u.items.filter(p=>p!==c),a(),r()},h}}function Ul(i){let t=i.querySelector("[data-status]");if(!t)return;let e=Dl;if(!e){t.innerHTML="";return}let n;e.enabled?e.active&&e.show?n=`<b>Now: ${Pi(e.active.name)}</b> \u2013 playing \u201C${Pi(e.show.name)}\u201D (${kh(Date.now()-e.show.startedAt)} of ${kh(e.show.endsAt-e.show.startedAt)})
      <button data-pause class="secondary">Stop until this one ends</button>`:e.pausedUntilEnd?n='<b>Stopped</b> until the current schedule\u2019s end time. <button data-resume class="secondary">Start again</button>':n=e.next?`Nothing scheduled right now. Next: <b>${Pi(e.next.name)}</b>, ${kv(e.next.at)}.`:"Nothing scheduled in the next week.":n="<b>Schedules are off.</b>",e.message&&(n+=`<div class="warn">${Pi(e.message)}</div>`),t.innerHTML=n,t.querySelector("[data-pause]")?.addEventListener("click",async()=>{Dl=await Je.schedulePause(),Ul(i)}),t.querySelector("[data-resume]")?.addEventListener("click",async()=>{Dl=await Je.scheduleResume(),Ul(i)})}function Ap(i){let t=async()=>{try{Dl=await Je.scheduleStatus(),Ul(i)}catch{}setTimeout(t,3e3)};t()}var ve=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Bv=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),fn=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",headers:{"Content-Type":"application/json"},...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},Rp=0;async function Cp(i,t){i.innerHTML='<p class="hint">Loading\u2026</p>';let e;try{e=await fn("/api/settings")}catch(p){i.innerHTML=`<p class="hint">${ve(String(p))}</p>`;return}let n=t(),s=n.plants.filter(p=>p.shape?.kind==="panel").map(p=>p.id),r=e.messages.plants.length?e.messages.plants:[];i.innerHTML=`
    <h2>Backup &amp; restore</h2>
    <p class="hint">One file with everything the server keeps: the project (props, scans, shows, schedules), these
      settings, the yard scan, music, videos and firmware files. It includes the WiFi and MQTT passwords, so keep it
      somewhere safe. Restoring replaces the project and settings on this server and adds the files; every app and
      browser picks it up straight away.</p>
    <div class="row"><a class="button-like" href="/api/backup" data-backup download>Download backup</a>
      <label class="button-like">Restore from a backup\u2026<input type="file" accept=".gz,.tgz,application/gzip" data-restore hidden></label></div>
    <p class="hint" data-restore-status></p>

    <h2>Firmware builds</h2>
    <p class="hint">Baked into firmware built here (Devices \u2192 Build firmware), so new controllers join your WiFi on
      their own and say hello to this server. Kept on the server only (and inside the firmware files it builds).</p>
    <div class="grid2">
      <label class="field">WiFi name <input data-b="wifiSsid" autocomplete="off" value="${ve(e.build.wifiSsid)}"></label>
      <label class="field">WiFi password <input data-b="wifiPassword" type="password" autocomplete="new-password" placeholder="${e.build.wifiPasswordSet?"(unchanged)":""}"></label>
    </div>
    <label class="field">This server's address, as the controllers reach it
      <input data-b="serverUrl" placeholder="http://192.168.1.20:8080" value="${ve(e.build.serverUrl||(/^(localhost|127\.)/.test(location.hostname)?"":location.origin))}"></label>
    <p class="hint">Your Mac's network address, not localhost (System Settings \u2192 Wi-Fi \u2192 Details). Leave empty to skip the hello.</p>
    <div class="row"><button data-save-build>Save</button> <span class="sub" data-build-status></span></div>

    <h2>Music on speakers</h2>
    <p class="hint">Shows the server plays \u2013 schedules, and shows started from Home Assistant \u2013 play their music on a
      Home Assistant speaker (Sonos, Google/Nest, AirPlay\u2026). The speaker fetches the song from this server's address
      (Firmware builds, above), and the lights follow where the speaker says the song is. Not for shows played from
      the app, which plays the music itself.</p>
    <label class="toggle"><input type="checkbox" data-u="enabled" ${e.music.enabled?"checked":""}> Play the music on a speaker</label>
    <div class="grid2" data-ha-login>
      <label class="field">Home Assistant address <input data-u="haUrl" placeholder="http://homeassistant.local:8123" value="${ve(e.music.haUrl)}"></label>
      <label class="field">Long-lived access token <input data-u="token" type="password" autocomplete="new-password" placeholder="${e.music.tokenSet?"(unchanged)":"Profile \u2192 Security \u2192 Create token"}"></label>
    </div>
    <div class="grid2">
      <label class="field">Speaker <select data-u="entity"><option value="${ve(e.music.entity)}">${ve(e.music.entity||"(loading\u2026)")}</option></select></label>
      <label class="field">Volume <select data-u="volume">${[-1,10,20,30,40,50,60,70,80,90,100].map(p=>`<option value="${p}" ${p===e.music.volume?"selected":""}>${p<0?"Leave as it is":p+"%"}</option>`).join("")}</select></label>
    </div>
    <label class="slider">Lights delay for this speaker: <span data-delayv>${e.music.delayMs}</span> ms
      <input data-u="delayMs" type="range" min="-1000" max="2000" step="10" value="${e.music.delayMs}"></label>
    <p class="hint">If the lights are ahead of the music, move it right; behind, left. Each show's own Lights delay
      adds to this.</p>
    <div class="row"><button data-save-music>Save</button> <span class="sub" data-music-status></span></div>
    <div class="grid2">
      <label class="field">Try it with <select data-test-show>${vl(n).filter(p=>p.audioFile).map(p=>`<option value="${ve(p.id)}">${ve(p.name)}</option>`).join("")||'<option value="">(no shows with music)</option>'}</select></label>
      <div class="row" style="align-self:end"><button data-test-music class="secondary">Play</button><button data-stop-music class="secondary">Stop</button></div>
    </div>

    <h2>Home Assistant</h2>
    <p class="hint">With MQTT, ESPectacle appears in Home Assistant by itself (MQTT discovery): a Lights light (on/off, brightness,
      effect, colour) for everything, a light for each prop (the first 30 with LEDs; firmware 1.16+) that gives it its own
      look until the main look changes again (effect <i>Same as all lights</i> puts it back), a Show picker, a Schedules switch,
      a Message box, a Stop button and a Now-playing sensor.
      Use your broker, e.g. the Mosquitto add-on, and its login.</p>
    <label class="toggle"><input type="checkbox" data-k="enabled" ${e.mqtt.enabled?"checked":""}> Connect to MQTT</label>
    <div class="grid2">
      <label class="field">Broker <input data-k="host" placeholder="homeassistant.local" value="${ve(e.mqtt.host)}"></label>
      <label class="field">Port <input data-k="port" type="number" value="${e.mqtt.port}"></label>
      <label class="field">Username <input data-k="username" autocomplete="off" value="${ve(e.mqtt.username)}"></label>
      <label class="field">Password <input data-k="password" type="password" autocomplete="new-password" placeholder="${e.mqtt.passwordSet?"(unchanged)":""}"></label>
      <label class="field">Discovery prefix <input data-k="prefix" value="${ve(e.mqtt.prefix)}"></label>
    </div>
    <div class="row"><button data-save-mqtt>Save</button> <span class="sub" data-mqtt-status>${ve(e.mqttStatus??"")}</span></div>

    <h2>Messages</h2>
    <p class="hint">A message (from Home Assistant, or below) scrolls over everything on these props \u2013 even with the lights
      off \u2013 then they go back to what they were doing. None ticked: every prop. Needs firmware 1.9.</p>
    <div class="msg-plants">${n.plants.map(p=>`<label class="check"><input type="checkbox" data-plant="${p.id}" ${r.includes(p.id)?"checked":""}> ${ve(p.name)}${s.includes(p.id)?' <span class="sub">panel</span>':""}</label>`).join("")||'<p class="hint">No props yet.</p>'}</div>
    <div class="grid2">
      <label class="field">Show for (seconds) <input data-m="seconds" type="number" min="1" max="3600" value="${e.messages.seconds}"></label>
      <label class="field">Colour <input data-m="color" type="color" value="${Bv(e.messages.color)}"></label>
      <label class="field">Text size <input data-m="scale" type="range" min="0" max="255" value="${e.messages.scale}"></label>
      <label class="field">Font <select data-m="font"><option value="0">Bold</option><option value="1"${e.messages.font===1?" selected":""}>Thin</option></select></label>
    </div>
    <div class="row"><input data-test placeholder="Test message" value="Hello from ESPectacle"><button data-send>Send</button><button data-clear class="secondary">Clear</button></div>

    <h2>REST (rest_command)</h2>
    <p class="hint">Or call the server from Home Assistant scripts. Put the server password in secrets.yaml.</p>
    <pre class="code">rest_command:
  espectacle_message:
    url: "${ve(location.origin)}/api/ha/message"
    method: post
    headers: { Authorization: !secret espectacle_bearer }   # "Bearer &lt;password&gt;"
    content_type: application/json
    payload: '{"text": "{{ text }}", "seconds": {{ seconds | default(30) }}}'
  espectacle_look:
    url: "${ve(location.origin)}/api/ha/look"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"on": true, "effect": "{{ effect }}"}'
  espectacle_show:
    url: "${ve(location.origin)}/api/ha/show"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"show": "{{ show }}"}'</pre>
    <p class="hint">Also: <code>POST /api/ha/show/stop</code>, <code>POST /api/ha/schedules {"enabled": false}</code>,
      <code>DELETE /api/ha/message</code>, <code>GET /api/ha/state</code>. Look fields: on, bri (0\u2013255), effect (name),
      rgb [r,g,b], pal, spd, scl, text, target. One prop: <code>POST /api/ha/prop {"prop": "Wreath", "on": false}</code>
      (the same fields, bri as a share of the main brightness, no text or video effects; <code>"follow": true</code> puts it
      back on the main look); <code>POST /api/ha/props/follow</code> puts every prop back.</p>`;let a=p=>i.querySelector(p),o=a("[data-mqtt-status]");a("[data-restore]").onchange=p=>{let y=p.target,g=y.files?.[0];if(y.value="",!g||!confirm(`Restore ${g.name}?

This replaces the project and settings on this server with the ones in the backup. Download a backup of the current state first if you might want it back.`))return;let m=a("[data-restore-status]"),v=new XMLHttpRequest;v.open("POST","/api/restore"),v.withCredentials=!0,v.setRequestHeader("Content-Type","application/gzip"),v.upload.onprogress=x=>{x.lengthComputable&&(m.textContent=`Uploading\u2026 ${Math.round(x.loaded/x.total*100)}%`)},v.upload.onload=()=>{m.textContent="Restoring\u2026"},v.onload=()=>{let x={};try{x=JSON.parse(v.responseText)}catch{}m.textContent=v.status===200?`Restored ${x.restored?.join(", ")??"the backup"}.`:`Couldn't restore: ${x.error??v.status}`,v.status===200&&setTimeout(()=>location.reload(),1500)},v.onerror=()=>{m.textContent="Couldn't reach the server."},v.send(g)};let l=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",c=p=>a(`[data-u="${p}"]`),h=a("[data-music-status]"),d=async()=>{let p=c("entity"),y=p.value;try{let g=await fn("/api/speakers");a("[data-ha-login]").hidden=g.addon,p.innerHTML='<option value="">(pick a speaker)</option>'+g.players.map(m=>`<option value="${ve(m.entity)}">${ve(m.name)} (${ve(m.state)})</option>`).join(""),y&&!g.players.some(m=>m.entity===y)&&p.insertAdjacentHTML("beforeend",`<option value="${ve(y)}">${ve(y)} (not found)</option>`),p.value=y,g.error&&(e.music.enabled||e.music.haUrl||g.addon)&&(h.textContent=g.error)}catch(g){h.textContent=String(g.message)}};d(),c("delayMs").oninput=()=>{a("[data-delayv]").textContent=c("delayMs").value};let f=async()=>{await fn("/api/settings",{method:"PUT",body:JSON.stringify({music:{enabled:c("enabled").checked,haUrl:c("haUrl").value.trim(),token:c("token").value,entity:c("entity").value,volume:Number(c("volume").value),delayMs:Number(c("delayMs").value)}})}),c("token").value&&(c("token").value="",c("token").placeholder="(unchanged)")};a("[data-save-music]").onclick=async()=>{try{await f(),h.textContent="Saved.",await d()}catch(p){h.textContent=String(p.message)}},a("[data-test-music]").onclick=async()=>{let p=a("[data-test-show]").value;if(p)try{await f(),h.textContent="Starting\u2026",await fn("/api/ha/show",{method:"POST",body:JSON.stringify({show:p})});let y=await fn("/api/schedule/status");h.textContent=y.message??"Playing."}catch(y){h.textContent=String(y.message)}},a("[data-stop-music]").onclick=()=>{fn("/api/ha/show/stop",{method:"POST"}),h.textContent=""},a("[data-save-build]").onclick=async()=>{let p=g=>a(`[data-b="${g}"]`).value,y=a("[data-build-status]");try{await fn("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,build:{wifiSsid:p("wifiSsid").trim(),wifiPassword:p("wifiPassword"),serverUrl:p("serverUrl").trim()}})}),y.textContent="Saved.",a('[data-b="wifiPassword"]').value=""}catch(g){y.textContent=String(g.message)}},a("[data-save-mqtt]").onclick=async()=>{let p=y=>a(`[data-k="${y}"]`);try{let y=await fn("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,mqtt:{enabled:p("enabled").checked,host:p("host").value.trim(),port:Number(p("port").value)||1883,username:p("username").value,password:p("password").value,prefix:p("prefix").value.trim()||"homeassistant"}})});o.textContent=`Saved. ${y.mqttStatus??""}`,p("password").value=""}catch(y){o.textContent=String(y.message)}};let u=async()=>{let p=[...i.querySelectorAll("[data-plant]")].filter(g=>g.checked).map(g=>g.dataset.plant),y=g=>a(`[data-m="${g}"]`);await fn("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,messages:{plants:p,seconds:Math.max(1,Number(y("seconds").value)||30),color:parseInt(y("color").value.slice(1),16),scale:Number(y("scale").value),font:Number(y("font").value)}})}).catch(()=>{})};i.querySelectorAll("[data-plant], [data-m]").forEach(p=>p.onchange=u),a("[data-send]").onclick=async()=>{await u(),await fn("/api/ha/message",{method:"POST",body:JSON.stringify({text:a("[data-test]").value})}).catch(p=>alert(p.message))},a("[data-clear]").onclick=()=>{fn("/api/ha/message",{method:"DELETE"})},clearInterval(Rp),Rp=window.setInterval(async()=>{if(!(i.hidden||!document.body.contains(o)))try{let p=await fn("/api/settings");o.textContent?.startsWith("Saved")||(o.textContent=p.mqttStatus??"")}catch{}},5e3)}var Ot=i=>String(i).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),nn=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},zv=i=>`${Math.round(i/1024)} KB`,Hv=i=>{let t=Math.floor(i/6e4);return t<60?`${t} min`:t<1440?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/1440)} d ${Math.floor(t/60)%24} h`},Nl=0,zh=new Map,Ii=null,Hh=0,Tn=null,pn={board:"",name:"",pin:"16",leds:"50"},Pp=[[800,"800 kHz (normal)"],[700,"700 kHz"],[650,"650 kHz (some curtain lights)"],[400,"400 kHz (old WS2811)"]],zn=null,Fl="",Vv=(()=>{let i=["GRB","RGB","BRG","RBG","GBR","BGR","GRBW","RGBW"],t=e=>e.length<=1?[e]:[...e].flatMap((n,s)=>t(e.slice(0,s)+e.slice(s+1)).map(r=>n+r));return i.concat(t("RGBW").filter(e=>!i.includes(e)))})(),Ip=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)],Gv=null,Wv=()=>Gv??=import(location.origin+"/espweb/install-button.js");function Lp(i){clearTimeout(Nl);let t=async()=>{if(i.hidden)return;try{e=await nn("/api/devices"),zn||s(e)}catch(u){i.querySelector("[data-error]").textContent=String(u.message)}let f=i.querySelector(".ota-progress");Nl=window.setTimeout(t,f?1e3:5e3)},e=null,n=()=>{e&&s(e,!0)};i.innerHTML='<p class="hint" data-error>Loading\u2026</p>',nn("/api/builds/boards").then(f=>{Tn=f,!pn.board&&f?.boards[0]&&(pn.board=f.boards[0].id)}).catch(()=>{}).finally(()=>t());function s({devices:f,firmware:u,found:p=[]},y=!1){let g=document.activeElement;if(!y&&i.contains(g)&&(g?.tagName==="SELECT"||g?.tagName==="INPUT"))return;let m=f.filter(b=>b.updateAvailable&&!d(b));i.innerHTML=`
      <p class="hint" data-error></p>
      ${p.length?`<div class="found"><h2>New controllers</h2>${p.map(b=>`<div class="row"><span><b>${Ot(b.name)}</b> <span class="sub">${Ot(b.ip)} \xB7 ${Ot(b.board)} \xB7 ${Ot(b.fw)}</span></span>
        <button data-add="${Ot(b.id)}">Add</button></div>`).join("")}</div>`:""}
      <p class="hint">Controllers you build below say hello and appear at the top of this tab, under New controllers. Add any other one by its address, then use
        <b>Set up</b> for its name, LED strings and current limit.</p>
      <div class="row add-host"><input data-add-host placeholder="192.168.1.40 or front-tree.local" value="${Ot(Fl)}" aria-label="Controller address">
        <button data-add-by-host>Add controller</button></div>
      ${m.length>1?`<button data-all>Update ${m.length} controllers</button>`:""}
      <div class="devices">${f.map(_).join("")||'<p class="hint">No controllers yet: build firmware below, or add one by its address.</p>'}</div>
      ${r()}
      <h2>Firmware</h2>
      <p class="hint">Building in PlatformIO puts the firmware here automatically (it copies <code>firmware.bin</code> into the
        server's data folder). Or upload a <code>firmware.bin</code> from <code>firmware/.pio/build/&lt;board&gt;/</code>.
        Controllers need firmware 1.10 or later (flashed once over USB) to update over WiFi.</p>
      <table class="fw-table"><thead><tr><th>Version</th><th>Board</th><th>Size</th><th>Added</th><th></th></tr></thead><tbody>
        ${u.map(b=>`<tr><td>${Ot(b.version??"?")}</td><td>${Ot(b.board??b.chip??"?")}</td><td>${zv(b.bytes)}</td>
          <td>${new Date(b.date).toLocaleDateString(void 0,{day:"numeric",month:"short"})}</td>
          <td><button data-del="${Ot(b.name)}" class="secondary" title="Delete ${Ot(b.name)}">\u2715</button></td></tr>`).join("")||'<tr><td colspan="5" class="hint">No firmware files yet.</td></tr>'}
      </tbody></table>
      <label class="button-like">Upload firmware.bin\u2026<input type="file" accept=".bin" hidden data-upload></label>
      <span class="sub" data-upstatus></span>`,i.querySelectorAll("[data-update]").forEach(b=>b.onclick=()=>A(b.dataset.update));let v=i.querySelector("[data-add-host]");v.oninput=()=>{Fl=v.value};let x=async()=>{let b=i.querySelector("[data-add-by-host]");b.disabled=!0,b.textContent="Adding\u2026";try{let T=await nn("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({host:Fl})});Fl="",T.updated&&alert("That controller was already added; its address is updated."),t()}catch(T){alert(T.message),b.disabled=!1,b.textContent="Add controller"}};i.querySelector("[data-add-by-host]").onclick=x,v.onkeydown=b=>{b.key==="Enter"&&x()},i.querySelectorAll("[data-setup]").forEach(b=>b.onclick=()=>{let T=f.find(C=>C.id===b.dataset.setup);zn={id:T.id,saving:!1,message:"",draft:{name:T.name,strings:T.strings.map(C=>({...C,order:C.order??"GRB",off:C.off??[],offText:pu(C.off),khz:C.khz??800})),amps:(T.maxMilliamps??0)/1e3}},n()}),h(f),i.querySelectorAll("[data-add]").forEach(b=>b.onclick=async()=>{try{await nn("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:b.dataset.add})}),t()}catch(T){alert(T.message)}}),i.querySelectorAll("[data-rebuild]").forEach(b=>b.onclick=()=>{let T=f.find(C=>C.id===b.dataset.rebuild);confirm(`Build the firmware for ${T.name} (${T.info?.board}) with your WiFi, then send it over WiFi?`)&&o({board:T.info?.board,updateController:T.id})}),a(),i.querySelectorAll("[data-pick]").forEach(b=>b.onchange=()=>zh.set(b.dataset.pick,b.value)),i.querySelectorAll("[data-identify]").forEach(b=>b.onclick=()=>nn(`/api/devices/${b.dataset.identify}/identify`,{method:"POST"}).catch(T=>alert(T.message))),i.querySelectorAll("[data-reboot]").forEach(b=>b.onclick=()=>{confirm("Restart this controller?")&&nn(`/api/devices/${b.dataset.reboot}/reboot`,{method:"POST"}).catch(T=>alert(T.message))}),i.querySelector("[data-all]")?.addEventListener("click",async()=>{for(let b of m)await A(b.id,!0)}),i.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{confirm(`Delete ${b.dataset.del}?`)&&(await nn(`/api/firmware/${encodeURIComponent(b.dataset.del)}`,{method:"DELETE"}).catch(T=>alert(T.message)),t())}),i.querySelector("[data-upload]").onchange=async b=>{let T=b.target.files?.[0];if(!T)return;let C=i.querySelector("[data-upstatus]");C.textContent=`Uploading ${T.name}\u2026`;let E=T.name==="firmware.bin"?`upload-${new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")}.bin`:T.name.replace(/[^\w .()+-]/g,"_");try{await nn(`/api/firmware/${encodeURIComponent(E)}`,{method:"PUT",body:T}),C.textContent="Uploaded.",t()}catch(S){C.textContent=String(S.message)}};function _(b){let T=b.info??{},C=b.update,E=zh.get(b.id)??b.best?.name??b.compatible[0]??"",S=b.compatible.map(P=>{let z=u.find(F=>F.name===P);return`<option value="${Ot(P)}" ${P===E?"selected":""}>${Ot(z.version??P)} \xB7 ${Ot(z.board??z.chip??"?")}</option>`}).join("");return zn?.id===b.id?c(b):`<div class="device ${b.online?"on":""}">
        <div class="title"><span class="dot ${b.online?"on":""}"></span><b>${Ot(b.name)}</b>
          <span class="sub">${Ot(b.host)}</span>${b.updateAvailable?`<span class="badge">update ${Ot(b.best?.version??"")}</span>`:""}</div>
        <div class="facts">
          <span>Firmware <b>${Ot(T.fw??"\u2013")}</b></span>
          <span>${Ot(T.board&&T.board!=="unknown"?T.board:T.chip??"\u2013")}${T.psram?` \xB7 ${Math.round(T.psram/1048576)} MB PSRAM`:""}</span>
          <span>${b.leds} LEDs on ${b.strings.length} string${b.strings.length===1?"":"s"} (GPIO ${b.strings.map(P=>P.pin).join(", ")})</span>
          ${b.online?`<span>WiFi ${T.ap?"setup hotspot":`${Ot(T.ssid??"")} ${T.rssi??""} dBm`}</span><span>Up ${Hv(T.up??0)}</span>`:"<span>Not responding</span>"}
          ${T.playing?"<span>Playing a show</span>":""}
        </div>
        ${C&&(C.state==="uploading"||C.state==="restarting")?`<div class="ota-progress"><div style="width:${Math.round(C.progress*100)}%"></div></div>
             <div class="sub">${C.state==="uploading"?`Sending ${Ot(C.to??"")}\u2026 ${Math.round(C.progress*100)}%`:Ot(C.message??"Restarting\u2026")}</div>`:`${C?.state==="failed"?`<div class="warn">Update failed: ${Ot(C.message??"")}</div>`:C?.state==="done"?`<div class="sub">${Ot(C.message??"Updated")}</div>`:""}
             ${b.online?`<div class="row">
               ${S?`<select data-pick="${b.id}">${S}</select><button data-update="${b.id}">Update</button>`:'<span class="sub">No firmware for this board yet.</span>'}
               ${Tn?.ok&&T.board&&T.board!=="unknown"&&Tn.boards.some(P=>P.id===T.board)?`<button data-rebuild="${b.id}" class="secondary" title="Build its firmware here (with your WiFi) and send it">Build &amp; update</button>`:""}
               <button data-setup="${b.id}" class="secondary" title="Name, LED strings and current limit">Set up</button>
               <button data-identify="${b.id}" class="secondary" title="Flash its LEDs">Identify</button>
               <button data-reboot="${b.id}" class="secondary">Restart</button></div>`:""}
             ${b.online?"":`<div class="row"><button data-setup="${b.id}" class="secondary">Set up</button></div>`}
             ${b.online&&!T.ota?`<div class="sub">This firmware can't update over WiFi yet: flash 1.10 or later over USB once.</div>`:""}
             ${b.online&&(!T.board||T.board==="unknown")&&S?`<div class="sub">This firmware doesn't say which board it is: pick the file built for this board (e.g. N8R2 vs N16R8).</div>`:""}`}
      </div>`}async function A(b,T=!1){let C=f.find(S=>S.id===b),E=zh.get(b)??C?.best?.name??C?.compatible[0];if(E&&!(!T&&!confirm(`Update ${C?.name} to ${u.find(S=>S.name===E)?.version??E}? Its lights go dark for about a minute.`))){try{await nn(`/api/devices/${b}/update`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({file:E})})}catch(S){alert(S.message)}clearTimeout(Nl),Nl=window.setTimeout(t,300)}}}function r(){if(!Tn)return"";let f=window.isSecureContext&&"serial"in navigator,u=Ii;return`<h2>Build firmware</h2>
      ${Tn.ok?`
      <p class="hint">Builds ESPectacle for a board with your WiFi${Tn.settings.wifiSsid?` (<b>${Ot(Tn.settings.wifiSsid)}</b>)`:" (none set: Settings \u2192 Firmware builds)"} baked in,
        so a new controller joins your network straight away. Then install it over USB from this browser.</p>
      <div class="grid2 build-form">
        <label class="field">Board <select data-f="board">${Tn.boards.map(p=>`<option value="${Ot(p.id)}" ${p.id===pn.board?"selected":""}>${Ot(p.id)}</option>`).join("")}</select></label>
        <label class="field">Name <input data-f="name" placeholder="Front tree" value="${Ot(pn.name)}"></label>
        <label class="field">LED data pin <input data-f="pin" type="number" min="0" max="48" value="${Ot(pn.pin)}"></label>
        <label class="field">LEDs on it <input data-f="leds" type="number" min="1" max="1500" value="${Ot(pn.leds)}"></label>
      </div>
      <p class="sub">${Ot(Tn.boards.find(p=>p.id===pn.board)?.label??"")}</p>
      <div class="row"><button data-build ${u&&(u.state==="building"||u.state==="queued")?"disabled":""}>Build</button>
        ${u?`<span class="sub">${u.state==="building"?"Building\u2026":u.state==="queued"?"Waiting\u2026":u.state==="done"?`Built ${Ot(u.version??"")}`:`Failed: ${Ot(u.error??"")}`}</span>`:""}</div>
      ${u?`<pre class="code build-log" data-log>${Ot(u.log.slice(-400).join(`
`))}</pre>`:""}
      ${u?.state==="done"&&!u.options?.updateController?`<div class="row install">
        ${f?`<esp-web-install-button manifest="/api/builds/${u.id}/manifest.json"><button slot="activate">Install over USB\u2026</button></esp-web-install-button>`:'<span class="hint">USB install works in Chrome or Edge at http://localhost:8080 on the computer the board is plugged into.</span>'}
        <a class="button-like" href="/api/builds/${u.id}/files/factory.bin" download="espectacle-${Ot(u.version??"")}-${Ot(u.options?.board??"")}-factory.bin">Download (flash at 0x0)</a>
      </div><p class="hint">Plug the board into this computer with USB first (S2 Mini: hold button 0 and tap RST to get into the bootloader). After installing it joins your WiFi and appears above under New controllers.</p>`:""}`:`<p class="warn">${Ot(Tn.reason??"Building isn't available.")}</p>`}`}function a(){i.querySelectorAll(".build-form [data-f]").forEach(u=>{u.oninput=u.onchange=()=>{if(pn[u.dataset.f]=u.value,u.dataset.f==="board"){let p=i.querySelector(".build-form + .sub");p&&(p.textContent=Tn?.boards.find(y=>y.id===u.value)?.label??"")}}}),i.querySelector("[data-build]")?.addEventListener("click",()=>void o({board:pn.board,name:pn.name,pin:pn.pin,leds:pn.leds}));let f=i.querySelector("[data-log]");f&&(f.scrollTop=f.scrollHeight),i.querySelector("esp-web-install-button")&&Wv()}async function o(f){try{Ii=await nn("/api/builds",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(f)}),l()}catch(u){alert(u.message)}}function l(){if(clearTimeout(Hh),!Ii)return;let f=Ii.log.length;nn(`/api/builds/${Ii.id}?from=${f}`).then(u=>{Ii={...u,log:Ii.log.concat(u.log)};let p=i.querySelector("[data-log]");if(p&&u.state==="building"){let y=p.scrollTop+p.clientHeight>=p.scrollHeight-20;p.textContent=Ii.log.slice(-400).join(`
`),y&&(p.scrollTop=p.scrollHeight)}else t();(u.state==="building"||u.state==="queued")&&(Hh=window.setTimeout(l,1e3))}).catch(()=>{Hh=window.setTimeout(l,3e3)})}function c(f){let u=zn,p=u.draft,y=f.info??{},g=[...new Set([...y.pins??Ip,...p.strings.map(A=>A.pin)])].sort((A,b)=>A-b),m=p.strings.map((A,b)=>`<div class="srow" data-k="${b}">
        <label class="field">GPIO <select data-s="pin">${g.map(T=>`<option value="${T}" ${T===A.pin?"selected":""}>${T}</option>`).join("")}</select></label>
        <label class="field">LEDs <input data-s="count" type="number" min="1" max="1500" inputmode="numeric" value="${A.count}"></label>
        <label class="field">Colour order <select data-s="order">${Vv.map(T=>`<option ${T===A.order?"selected":""}>${T}</option>`).join("")}</select></label>
        <button data-s-del class="secondary" title="Remove string ${b+1}" aria-label="Remove string ${b+1}" ${p.strings.length<2?"disabled":""}>\u2715</button>
        <label class="field off">Bit speed <select data-s="khz">${[...new Set([...Pp.map(T=>T[0]),A.khz])].map(T=>`<option value="${T}" ${T===A.khz?"selected":""}>${Ot(Pp.find(C=>C[0]===T)?.[1]??`${T} kHz`)}</option>`).join("")}</select></label>
        <label class="field off">Always off <span class="sub">${A.off.length?`${du(A)} LEDs`:""}</span>
          <input data-s="off" placeholder="none - e.g. 1-30, 100-120" value="${Ot(A.offText)}" autocomplete="off"></label>
      </div>`).join(""),x=p.strings.some(A=>A.off.length)&&f.info&&!f.info.offLeds?`<p class="hint warn-text">This controller's firmware doesn't know about LEDs that are always off yet: props and scans skip them already, but they only stay dark once it's updated (Update firmware).</p>`:"",_=p.strings.some(A=>A.khz!==800)&&f.info&&!f.info.khz?`<p class="hint warn-text">This controller's firmware always sends at 800 kHz; update it (Update firmware) to use another bit speed.</p>`:"";return`<div class="device setup on" data-setup-card="${f.id}">
      <div class="title"><span class="dot ${f.online?"on":""}"></span><b>Set up ${Ot(f.name)}</b><span class="sub">${Ot(f.host)}</span></div>
      <label class="field">Name <input data-s="name" maxlength="31" value="${Ot(p.name)}"></label>
      <div class="strings-head"><span>LED strings</span><span class="sub" data-s-total></span></div>
      <div class="srows">${m}</div>
      ${x}${_}
      ${p.strings.length<4?'<button data-s-add class="secondary">+ String</button>':""}
      <label class="field">Current limit in amps (0 = off) <input data-s="amps" type="number" min="0" max="60" step="0.25" inputmode="decimal" value="${p.amps}"></label>
      <p class="sub">The controller dims everything to stay under this estimate. Set it a little below what its power supply gives.</p>
      <p class="hint warn-text" data-s-why></p>
      <div class="row">
        <button data-s-save>${u.saving?"Saving\u2026":"Save to controller"}</button>
        <button data-s-cancel class="secondary">Cancel</button>
        <button data-s-forget class="danger" title="Remove this controller from the project">Remove\u2026</button>
      </div>
      ${u.message?`<p class="hint">${Ot(u.message)}</p>`:""}
      <p class="sub">WS2812B strips are usually GRB, WS2811 bullet pixels RGB, and SK6812 RGBW GRBW. If the colours look wrong, try
        another order. Moving a string to another pin keeps its prop's scan; if you change its LED count, the prop asks which LEDs changed.
        <b>Always off</b> LEDs (a lead-in run, LEDs hidden behind something) never light and belong to no prop: props wired over
        them skip them. <b>Bit speed</b>: leave it at 800 kHz unless LEDs after the first group show wrong colours or flicker (some curtain lights
        with a small repeater board between groups need 650 kHz). No rescan needed: props keep their LEDs' positions (ones switched back on go between their neighbours) and drawn shapes are redrawn.</p>
    </div>`}function h(f){let u=i.querySelector("[data-setup-card]");if(!u||!zn)return;let p=zn,y=f.find(v=>v.id===p.id);if(!y){zn=null;return}let g=()=>{let v=p.draft,x=v.strings.reduce((C,E)=>C+(E.count||0),0),_=Number(y.info?.maxLeds)||1500,A=v.strings.map(C=>C.pin),b=C=>C.map(E=>({pin:E.pin,count:E.count,order:E.order??"GRB",off:E.off??[],khz:E.khz??800})),T=JSON.stringify({n:v.name,s:b(v.strings),a:v.amps})===JSON.stringify({n:y.name,s:b(y.strings),a:(y.maxMilliamps??0)/1e3});return u.querySelector("[data-s-total]").textContent=`${x} of ${_} LEDs`,v.name.trim()?new Set(A).size!==A.length?"Two strings use the same GPIO pin; each needs its own.":v.strings.some(C=>!(C.count>=1))?"Each string needs at least 1 LED.":v.strings.some(C=>C.offBad)?"Write the LEDs to keep off like 1-30, 100-120 (numbered from 1, within the string).":v.strings.some(C=>C.off.length>8)?"At most 8 runs of LEDs that are always off per string.":x>_?`${x} LEDs in total; a controller can drive at most ${_}.`:v.amps>=0&&v.amps<=60?y.online?T?"No changes to save.":"":"It isn't responding, so changes can't be sent to it right now.":"The current limit must be between 0 and 60 A.":"Give the controller a name."},m=()=>{let v=g();u.querySelector("[data-s-why]").textContent=v,u.querySelector("[data-s-save]").disabled=!!v||p.saving};u.querySelectorAll("[data-s]").forEach(v=>{v.oninput=v.onchange=()=>{let x=v.closest(".srow")?.dataset.k,_=v.dataset.s;if(_==="name")p.draft.name=v.value;else if(_==="amps")p.draft.amps=Number(v.value);else if(x!==void 0){let A=p.draft.strings[Number(x)];if(_==="pin"||_==="count"?A[_]=Math.round(Number(v.value)):_==="order"?A.order=v.value:_==="khz"&&(A.khz=Number(v.value)),_==="off"||_==="count"){_==="off"&&(A.offText=v.value);let b=fu(A.offText,A.count);A.offBad=!b,b&&(A.off=b)}}m()}}),u.querySelectorAll("[data-s-del]").forEach(v=>v.onclick=()=>{p.draft.strings.splice(Number(v.closest(".srow").dataset.k),1),n()}),u.querySelector("[data-s-add]")?.addEventListener("click",()=>{let v=new Set(p.draft.strings.map(_=>_.pin)),x=y.info?.pins??Ip;p.draft.strings.push({pin:x.find(_=>!v.has(_)&&_>=16)??x.find(_=>!v.has(_))??17,count:50,order:p.draft.strings[0]?.order??"GRB",off:[],offText:"",khz:800}),n()}),u.querySelector("[data-s-cancel]").onclick=()=>{zn=null,n()},u.querySelector("[data-s-forget]").onclick=async()=>{if(confirm(`Remove ${y.name} from the project? Its props keep their scans; add it again any time.`))try{await nn(`/api/devices/${encodeURIComponent(y.id)}`,{method:"DELETE"}),zn=null,t()}catch(v){alert(v.message)}},u.querySelector("[data-s-save]").onclick=async()=>{p.saving=!0,p.message="",n();try{await nn(`/api/devices/${encodeURIComponent(y.id)}/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:p.draft.name.trim(),maxMilliamps:Math.round(p.draft.amps*1e3),strings:p.draft.strings.map(v=>({pin:v.pin,count:v.count,order:v.order,off:v.off,khz:v.khz}))})}),zn=null,t()}catch(v){p.saving=!1,p.message=`Couldn't save: ${v.message}`,n()}},m()}function d(f){return f.update?.state==="uploading"||f.update?.state==="restarting"}}var Bp=!1,lt=i=>document.getElementById(i),Qr=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),qv=i=>parseInt(i.slice(1),16),Dp=[.33,0,.58,.12,.83,.48,.07,.7],Yh=i=>rb(Dp[i%Dp.length],.85,1),ae,os=0,We,_t,as,ye,zp=[],zl=0,Up=0,Np=0,Zs=!1,js=!1,Ie=null,Zh;async function Xv(){try{await Hp()}catch(i){if(i instanceof ar)return Yv();throw i}}function Yv(){lt("login").hidden=!1,lt("login-form").onsubmit=async i=>{i.preventDefault();try{await Je.login(lt("password").value),lt("login").hidden=!0,await Hp()}catch{lt("login-error").textContent="Wrong password"}}}async function Hp(){let i=await Je.project();ae=i.data,os=i.revision,_t={...ae.state},as||(as=await lr.load(),Zh=new wl,ye=new ml(lt("view")),pp((t,e)=>ye.setDirArrow(t,e)),mp(t=>ye.lookAlong(t)),lt("vc-reset").onclick=()=>ye.resetView(),Kh=new Il({view:ye,data:()=>ae,layout:()=>We,moved:()=>{Js(),Li()},done:()=>{Li(),Hl()},started:()=>Bl?.stop()},lt("vc-move"),lt("move-hint")),Zv(),tb(),document.querySelectorAll(".tabs button").forEach(t=>t.onclick=()=>Xh(t.dataset.tab)),requestAnimationFrame(Wp),sb(),Yp(),Ap(lt("tab-schedule")),Xh((()=>{try{return localStorage.getItem("tl-tab")??"look"}catch{return"look"}})())),Js(),Hl(),Jh(),jh(),await Gp(),ls()}function Zv(){let i=(()=>{try{return JSON.parse(localStorage.getItem("tl-view")??"{}")}catch{return{}}})(),t={scan:i.scan??ye.scanLevel,glow:i.glow??ye.glow,unlit:i.unlit??ye.unlitLevel,detail:i.detail??ye.detail},e=()=>{ye.setScanLevel(t.scan),ye.glow=t.glow,ye.unlitLevel=t.unlit,ye.detail=t.detail;try{localStorage.setItem("tl-view",JSON.stringify(t))}catch{}};for(let[n,s]of[["vc-scan","scan"],["vc-glow","glow"],["vc-unlit","unlit"],["vc-detail","detail"]]){let r=lt(n);r.value=String(t[s]),r.oninput=()=>{t[s]=Number(r.value),e()}}e()}function Vp(){Nh(lt("tab-shows"),ae,jv,Li)}function jv(i){Ie?.close(),Xh("shows"),Ie=new Cl({data:()=>ae,layout:()=>We,save:Li,plantColor:t=>Qr(Yh(t)),closed:Jv},i,lt("editor-pane"),lt("tab-shows"))}function Jv(){Ie?.close(),Ie=null,Vp();let i=Pe(_t.fx);ss(i?.usesView?ta()??yn(90,0):ta(),!!i?.usesView)}function jh(){Kh?.reset(),Ie?Ie.refresh():Vp(),lt("tab-schedule").hidden||Zp()}var Fp=null,Vh=!1;async function Gp(){let i=ae.area?.date??null;if(i===Fp&&Vh||i===null&&Vh)return;Vh=!0;let t=await Je.area(),e=t&&zu(t);e&&(ye.setArea(e.positions,e.colors),Fp=i)}function Js(){We=gu(ae),ye.setFront(ra(ae)),as.setZoneFrames(We.zoneFrames);let i=new Map;We.placed.forEach((n,s)=>i.set(`${n.controllerID}#${n.index}`,s)),zp=We.controllers.map(n=>{let s=new Int32Array(n.geo.length).fill(-1);for(let r=0;r<n.geo.length;r++)s[r]=i.get(`${n.id}#${r}`)??-1;return{base:n.base,geo:lr.packGeo(n.geo),ledSlots:s}}),zl=We.placed.length,Zh.setLayout(We,ra(ae));let t=[];for(let n of ae.plants){if(!n.map?.portable||Gn(ae,n))continue;let s=n.rotation*Math.PI/180,r=Math.cos(s),a=Math.sin(s);for(let o of n.map.leds)t.push(o.x*r+o.z*a+n.x,o.y+n.y,-o.x*a+o.z*r+n.z)}ye.setGhosts(new Float32Array(t));let e=new Map(ae.plants.map(n=>[n.id,n]));ye.setLEDs(We.placed.map(n=>({x:n.yard[0],y:n.yard[1],z:n.yard[2],plant:n.plantID,q:e.get(n.plantID)?.map?.leds[n.ledIndex]?.quality??3}))),ye.setPlantRings(ae.plants.map((n,s)=>({p:n,i:s})).filter(({p:n})=>Gn(ae,n)).map(({p:n,i:s})=>({x:n.x,y:n.y,z:n.z,r:n.map.radius,color:Yh(s)}))),lt("empty").hidden=zl>0}var Kv=Uint8Array.from({length:256},(i,t)=>Math.round(255*Math.pow(t/255,2.2))),Gh=!1;function Qv(i){if(Gh||!i.length)return;let t=i.reduce((s,r)=>s+r.rgb.length,0),e=new Uint8Array(t),n=0;for(let s of i){for(let r=0;r<s.rgb.length;r++)e[n+r]=Kv[s.rgb[r]];n+=s.rgb.length}Gh=!0,fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:e,headers:{"Content-Type":"application/octet-stream","X-Controllers":i.map(s=>`${s.id}:${s.rgb.length/3}`).join(",")}}).then(s=>{if(!s.ok&&s.status!==204)throw new Error(`${s.status}`)}).catch(s=>Ie?.setProjecting(!1,String(s.message))).finally(()=>{Gh=!1})}var Op=0;function Wp(i){if(requestAnimationFrame(Wp),i-Op>=24&&zl){Op=i;let t=new Float32Array(zl*3),e=_t.on?_t.bri/255:0,n=Date.now(),s=Intl.DateTimeFormat().resolvedOptions().timeZone,r={fx:_t.fx,pal:_t.pal,bri:255,scl:_t.scl,rate:ma(_t.spd),c1:_t.c1,c2:_t.c2,dir:ta(),text:rs(_t.fx)?{text:Lh(_t.text),box:eb(),target:_t.fx===202?Dh(_t.target,n,s):0}:null};as.setWall(n),Ie&&(Ie.tick(),as.setZones(Ie.zonesNow()));let a=(ae.state.bri??255)/255,o=Ie?null:gp(_t,n,s),l=o&&!rs(o.params.fx)?o:null,c=Ie?Ie.onlineNow():l?[l]:[],h=c.length?Zh.render(c,_p):null,d=!!Ie?.projecting,f=[];for(let[u,p]of zp.entries()){if(!p.geo.length)continue;let y=Ie?as.renderZones(p.geo,p.base):as.render(p.geo,r,n,p.base,0),g=h?.mask[u],m=h?.rgb[u];if(g&&m){y=y.slice();for(let x=0;x<g.length&&x*3<y.length;x++)g[x]&&(y[x*3]=m[x*3],y[x*3+1]=m[x*3+1],y[x*3+2]=m[x*3+2])}d&&f.push({id:We.controllers[u].id,rgb:y.slice()});let v=Ie?a:e;for(let x=0;x<p.ledSlots.length;x++){let _=p.ledSlots[x];_<0||(t[_*3]=y[x*3]*v,t[_*3+1]=y[x*3+1]*v,t[_*3+2]=y[x*3+2]*v)}}ye.setColors(t),d&&Qv(f)}ye.render()}function tb(){let i=lt("effects");for(let n of pa){let s=document.createElement("button");s.textContent=n.name,s.dataset.fx=String(n.id),n.online&&(s.classList.add("online"),s.title="Online: drawn by the server and streamed to the lights"),s.onclick=()=>{!!Pe(_t.fx)?.usesView!=!!n.usesView&&(_t.dirYaw=null,_t.dirPitch=null),_t.fx=n.id,oi()},i.appendChild(s)}let t=lt("palettes");for(let n of Rn){let s=document.createElement("button");s.dataset.pal=String(n.id),s.innerHTML=`<div class="swatch"></div><span class="name">${n.name}</span>`,s.onclick=()=>{_t.pal=n.id,oi()},t.appendChild(s)}for(let n of["bri","spd","scl"])lt(n).oninput=s=>{_t[n]=Number(s.target.value),oi()};for(let n of["c1","c2"])lt(n).oninput=s=>{_t[n]=qv(s.target.value),oi()};lt("look-target").onchange=n=>{_t.target=Rl(n.target.value),oi(!0)},lt("look-xmas").onclick=()=>{_t.target=null,oi()};let e=()=>{_t.text=xl(Number(lt("look-font").value),lt("look-during").value,lt("look-text").value,Bp),oi(!0)};lt("look-text").oninput=lt("look-during").oninput=e,lt("look-font").onchange=e,lt("live").onchange=()=>{lt("live").checked&&$p()},lt("load-look").onclick=()=>{_t={...ae.state},Jh()}}var Ol={layout:null,dir:"",box:null};function eb(){let i=ta(),t=String(i);return(Ol.layout!==We||Ol.dir!==t)&&(Ol={layout:We,dir:t,box:Ih(We,null,i)}),Ol.box}function ta(){return rr(_t.fx)&&_t.dirYaw!=null&&_t.dirPitch!=null?yn(_t.dirYaw,_t.dirPitch):null}var Wh=-1;function Jh(i=!1){let t=Pe(_t.fx)??us[0],e=lt("dir-row"),n=rr(_t.fx);e.hidden=!n,n?(!i||Wh!==_t.fx)&&(Wh=_t.fx,jr(e,{yaw:_t.dirYaw??null,pitch:_t.dirPitch??null},{camera:t.usesView,defaultLabel:t.dirDefault},o=>{_t.dirYaw=o.yaw,_t.dirPitch=o.pitch,oi(!0)})):(Wh=-1,Ie||ss(null)),document.querySelectorAll("#effects button").forEach(o=>o.classList.toggle("active",Number(o.dataset.fx)===_t.fx)),document.querySelectorAll("#palettes button").forEach(o=>{let l=Rn[Number(o.dataset.pal)],c=l.id===0?[_t.c1,_t.c2]:l.colors;o.querySelector(".swatch").style.background=`linear-gradient(90deg, ${c.map(Qr).join(", ")})`,o.classList.toggle("active",l.id===_t.pal)}),lt("palette-row").hidden=!t.usesPalette;let s=t.usesPalette&&_t.pal===0;lt("c1-row").hidden=!(t.usesColor1||s),lt("c2-row").hidden=!(t.usesColor2||s),lt("c1").value=Qr(_t.c1),lt("c2").value=Qr(_t.c2),lt("bri").value=String(_t.bri),lt("spd").value=String(_t.spd),lt("scl").value=String(_t.scl),lt("scl-label").textContent=t.scaleLabel??"Scale",lt("text-row").hidden=!t.usesText,lt("text-row").firstChild.textContent=t.usesTarget?"When it gets there, show ":"Text ",lt("look-text").placeholder=t.usesTarget?"MERRY CHRISTMAS":"Merry Christmas",lt("target-row").hidden=!t.usesTarget,document.activeElement!==lt("look-target")&&(lt("look-target").value=_t.target?Al(_t.target):""),Bp=!!t.usesTarget,lt("during-row").hidden=lt("during-hint").hidden=!t.usesTarget,lt("font-row").hidden=!t.usesText;let r=yl(_t.text,!!t.usesTarget);lt("look-font").value=String(r.font),lt("look-text").value!==r.after&&(lt("look-text").value=r.after),lt("look-during").value!==r.during&&(lt("look-during").value=r.during),lt("online-note").hidden=!t.online,lt("text-note").hidden=!t.textFx;let a=lt("media-row");t.usesMedia&&a.dataset.fx!==String(_t.fx)&&(a.dataset.fx=String(_t.fx),El(a,_t.media,o=>{_t.media=o,oi(!0)})),t.usesMedia||(a.dataset.fx=""),a.hidden=!t.usesMedia}function oi(i=!1){Jh(i),lt("live").checked&&(clearTimeout(Np),Np=window.setTimeout($p,120))}async function $p(){try{let i=await Je.setLights({..._t,on:!0,dir:ta()}),t=i.filter(e=>!e.ok).length;lt("live-status").textContent=t?`${t} of ${i.length} controllers didn't respond`:`Sent to ${i.length} controller${i.length===1?"":"s"}`}catch(i){lt("live-status").textContent=String(i.message)}}var Bl=null,Kh=null;function Hl(){Fh(lt("plants"),{editLEDs:(i,t,e)=>{Bl?.stop(),Kh?.set(!1),Bl=new Pl({view:ye,data:()=>ae,layout:()=>We,changed:()=>{Js(),Li()}},i,t,()=>{Bl=null,e()})},data:()=>ae,changed:()=>{Js(),Li()},plantColor:i=>Qr(Yh(i)),lookFromStreet:()=>ye.lookAlong([0,0,-4096])})}function Li(){js=!0,ls(),clearTimeout(Up),Up=window.setTimeout(nb,800)}async function nb(){if(Zs){Li();return}Zs=!0;try{os=(await Je.saveProject(ae,os)).revision,js=!1}catch(i){i instanceof or?(ae=i.current.data,os=i.current.revision,js=!1,Js(),Hl(),jh(),ls("The project changed elsewhere, so your last edit was replaced by the newer copy.")):ls(`Couldn't save: ${i.message}`)}finally{Zs=!1,ls(),ib()}}async function qp(){let i=lt("prop-looks");if(lt("tab-look").offsetParent)try{let t=await fetch("/api/ha/state",{credentials:"same-origin"}),n=((t.ok?await t.json():{}).props??[]).filter(r=>r.own);if(i.hidden=!n.length,!n.length)return;let s=n.map(r=>`<b>${ea(r.name)}</b> (${r.on?ea(r.effect):"off"})`);i.innerHTML=`${s.join(", ")} ${n.length===1?"has its":"have their"} own look, set from Home Assistant: the 3D view
      shows the look below on every prop, the real lights don't. Changing the look here (with <i>Also show on the real lights</i>)
      puts every prop back on it. <button id="props-follow" class="secondary">Use this look on every prop now</button>`,lt("props-follow").onclick=async()=>{await fetch("/api/ha/props/follow",{method:"POST",credentials:"same-origin"}).catch(()=>{}),i.hidden=!0}}catch{}}setInterval(()=>{qp()},8e3);var Ys="",kp=0,qh=0;async function Xp(){try{let i=await Je.geometryStatus(),t=o=>ae?.controllers.find(l=>l.id===o)?.name??o,e=Object.keys(i.controllers).filter(o=>i.controllers[o]!=="none"),n=o=>e.filter(l=>i.controllers[l]===o),s=n("offline"),r=n("old"),a=s.length?` (${s.length} offline: ${s.length===1?"it gets":"they get"} them when back)`:"";return e.length?i.sending?Ys=' \xB7 <span class="geo">Updating the lights\u2026</span>':r.length?Ys=` \xB7 <span class="geo warn" title="${ea(r.map(t).join(", "))}">${r.length===e.length-s.length?"Lights":`${r.length} controller${r.length===1?"":"s"}`} not updated</span>`:s.length===e.length?Ys=' \xB7 <span class="geo">Lights offline: they get the positions when back</span>':Ys=` \xB7 <span class="geo ok" title="${ea(n("current").map(t).join(", "))}">\u2713 Lights updated${a}</span>`:Ys="",ls(),i.sending||r.length>0}catch{return!1}}function ib(){qh=Date.now()+2e4,clearTimeout(kp);let i=async()=>{await Xp()&&Date.now()<qh&&(kp=window.setTimeout(i,1e3))};i()}function sb(){let i=new EventSource("/api/events");i.onmessage=async t=>{let{revision:e}=JSON.parse(t.data);if(e>os&&!js&&!Zs){let n=await Je.project();ae=n.data,os=n.revision,Js(),Hl(),jh(),await Gp(),ls()}}}async function Yp(){try{let i=await Je.status(),t=lt("controllers");t.innerHTML="";for(let e of ae.controllers){let n=document.createElement("span");n.className="dot"+(i[e.id]?" on":""),n.title=`${e.name} \u2013 ${i[e.id]?"online":"offline"}`,t.appendChild(n)}Date.now()>qh&&await Xp()}catch{}setTimeout(Yp,5e3)}var $h="";function ls(i){i!==void 0&&($h=i);let t=ae?We?.placed.length??0:0;lt("sync").innerHTML=($h?`<span class="banner">${ea($h)}</span><br>`:"")+`${js||Zs?"Saving\u2026":`Saved \xB7 revision ${os}`} \xB7 ${t} mapped LEDs${js||Zs?"":Ys}`}var kl={look:"Look",plants:"Props",shows:"Shows",schedule:"Schedule",devices:"Devices",settings:"Settings"};function Xh(i){kl[i]||(i="look"),document.querySelectorAll(".tabs button").forEach(t=>{t.classList.toggle("active",t.dataset.tab===i),t.setAttribute("aria-selected",String(t.dataset.tab===i))});for(let t of Object.keys(kl))lt(`tab-${t}`).hidden=t!==i;lt("tab-title").textContent=kl[i],document.title=`${kl[i]} \xB7 ESPectacle`,i==="schedule"&&Zp(),i==="settings"&&Cp(lt("tab-settings"),()=>ae),i==="look"&&qp(),i==="devices"&&Lp(lt("tab-devices"));try{localStorage.setItem("tl-tab",i)}catch{}}function Zp(){Bh(lt("tab-schedule"),{data:()=>ae,changed:Li})}function ea(i){return i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t])}function rb(i,t,e){let n=Math.floor(i*6),s=i*6-n,r=e*(1-t),a=e*(1-s*t),o=e*(1-(1-s)*t),[l,c,h]=[[e,o,r],[a,e,r],[r,e,o],[r,a,e],[o,r,e],[e,r,a]][n%6];return Math.round(l*255)<<16|Math.round(c*255)<<8|Math.round(h*255)}Xv();var ab="https://github.com/spinbot/espectacle";function jp(){let i=document.querySelector("#side header");if(!i||document.querySelector(".demo-banner"))return;let t=document.createElement("div");t.className="demo-banner",t.innerHTML=`<strong>Demo</strong> \u2013 runs in your browser, with pretend controllers. Changes stay on this device.
    <span class="demo-actions"><a href="${ab}" target="_blank" rel="noopener">Get ESPectacle</a> \xB7 <a href="#" data-reset>Start again</a></span>`,t.querySelector("[data-reset]").onclick=n=>{n.preventDefault(),confirm("Start the demo again? Your changes in this browser are cleared.")&&Nu()},i.after(t);let e=document.createElement("style");e.textContent=`.demo-banner { margin: 6px 0 10px; padding: 8px 10px; border-radius: 10px; font-size: 13px; line-height: 1.4;
      background: rgba(255,181,74,.12); border: 1px solid rgba(255,181,74,.45); color: var(--text); }
    .demo-banner a { color: #ffb54a; } .demo-actions { white-space: nowrap; }`,document.head.appendChild(e)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",jp):jp();function li(i,t=i){let e=()=>{let r=window.goatcounter;return r?.count?(r.count({path:i,title:t,event:!0}),!0):!1};if(e())return;let n=0,s=window.setInterval(()=>{(e()||++n>20)&&clearInterval(s)},500)}var ob=i=>i.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");document.addEventListener("click",i=>{let t=i.target?.closest?.("button, a");if(!t)return;let e=t.dataset;t.matches(".tabs button")&&e.tab?li(`demo-tab-${e.tab}`):e.fx?li(`demo-effect-${ob(Pe(Number(e.fx))?.name??e.fx)}`):e.add?li(`demo-add-${e.add}`):t.matches(".demo-banner [data-reset]")?li("demo-start-again"):t.matches('.demo-banner a[href*="github"]')?li("demo-get-espectacle"):t.matches("a[data-backup]")?li("demo-backup"):t.matches("#t-play")&&li("demo-show-play")},!0);document.addEventListener("change",i=>{i.target?.matches?.("input[data-restore]")&&li("demo-restore"),i.target?.matches?.("#live")&&li("demo-live-lights")},!0);
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
