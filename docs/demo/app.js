var Ic=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],ad=i=>({enabled:!0,timeZone:i,items:[]}),rd=i=>{let t=/^(\d{1,2}):(\d{2})$/.exec(i??"");return t?Number(t[1])%24*60+Math.min(Number(t[2]),59):0};function Ug(i,t){let e;try{e=new Intl.DateTimeFormat("en-US",{timeZone:t,weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}catch{e=new Intl.DateTimeFormat("en-US",{weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}let n=s=>e.find(r=>r.type===s)?.value??"";return{day:Math.max(0,Ic.indexOf(n("weekday"))),minutes:Number(n("hour"))%24*60+Number(n("minute"))}}function kg(i,t,e){if(!i.days.length)return!1;let n=rd(i.start),s=rd(i.end);return n<s?i.days.includes(t)&&e>=n&&e<s:i.days.includes(t)&&e>=n||i.days.includes((t+6)%7)&&e<s}function Rr(i,t){if(!i?.enabled)return null;let{day:e,minutes:n}=Ug(t,i.timeZone);return i.items.find(s=>s.enabled&&s.shows.length>0&&kg(s,e,n))??null}function od(i,t){if(!i?.enabled)return null;let e=Math.ceil(t.getTime()/6e4)*6e4,n=Rr(i,new Date(e-6e4));for(let s=0;s<7*24*60;s++){let r=new Date(e+s*6e4),a=Rr(i,r);if(a&&a!==n)return{schedule:a,at:r};n=a}return null}var nt=Math.fround,ld=32,Nc=31,Fc=[0,0,0,2048,-2048,4096,2048],Oc=i=>i<0?-Math.round(-i):Math.round(i),vi=(i,t,e)=>Math.min(Math.max(i,t),e),xi=i=>Math.min(i,Nc-1);function $i(i){let t=(i.off??[]).map(([n,s])=>{let r=Math.trunc(n)||0,a=vi(r+(Math.trunc(s)||0),0,i.count),o=vi(r,0,i.count);return[o,a-o]}).filter(([,n])=>n>0).sort((n,s)=>n[0]-s[0]),e=[];for(let[n,s]of t){let r=e[e.length-1];r&&n<=r[0]+r[1]?r[1]=Math.max(r[1],n+s-r[0]):e.push([n,s])}return e}var ud=i=>$i(i).reduce((t,e)=>t+e[1],0);function dd(i,t){let e=[];for(let n of i.split(/[,;\s]+/).filter(Boolean)){let s=/^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(n);if(!s)return null;let r=Number(s[1]),a=s[2]?Number(s[2]):r;if(r<1||a<r||r>t)return null;e.push([r-1,Math.min(a,t)-r+1])}return $i({count:t,off:e})}var fd=i=>(i??[]).map(([t,e])=>e===1?`${t+1}`:`${t+1}-${t+e}`).join(", ");function cd(i,t,e,n){let s=i.strings[t],r=[],a=e,o=e+n;for(let[l,c]of $i(s))if(!(l+c<=a)){if(l>=o)break;l>a&&r.push({controller:i,stringIndex:t,start:a,count:l-a}),a=Math.max(a,l+c)}return a<o&&r.push({controller:i,stringIndex:t,start:a,count:o-a}),r}function Jn(i,t){let e=[];if(t.parts?.length){for(let n of t.parts){let s=i.controllers.find(l=>l.id===n.controller),r=s?.strings[n.string];if(!s||!r)continue;let a=vi(Math.trunc(n.start)||0,0,r.count),o=vi(Math.trunc(n.count)||0,0,r.count-a);o>0&&e.push(...cd(s,n.string,a,o))}return e}for(let n of i.controllers)n.strings.forEach((s,r)=>{s.plantID===t.id&&e.push(...cd(n,r,0,s.count))});return e}var Ss=(i,t)=>Jn(i,t).reduce((e,n)=>e+n.count,0);function sn(i,t){if(!t.map)return!1;let e=Ss(i,t);return e>0&&e===t.map.leds.length}function Pr(i,t,e){let n=i.leds.slice();if(t<=0)return i;if(n.length>t)n=e?n.slice(0,t):n.slice(n.length-t);else if(n.length<t){let s=e?n[n.length-1]:n[0],r=Array.from({length:t-n.length},()=>({x:s?.x??0,y:s?.y??0,z:s?.z??0,quality:0}));n=e?n.concat(r):r.concat(n)}return{...i,leds:n}}function pd(i){return{...i,leds:i.leds.slice().reverse()}}function Bc(i){let t=new Map,e=new Map;for(let n of i.controllers){let s=0;e.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a})),t.set(n.id,new Array(s).fill(null))}for(let n of i.plants)for(let s of Jn(i,n)){let r=t.get(s.controller.id),a=e.get(s.controller.id)[s.stringIndex];for(let o=0;o<s.count;o++)r[a+s.start+o]=n.id}return t}function Ng(i){let t=new Map;for(let n of i.controllers){let s=0;t.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a}))}let e=[];for(let n of i.plants){if(!sn(i,n))continue;let s=n.map,r=nt(nt(nt(n.rotation)*nt(Math.PI))/180),a=nt(Math.cos(r)),o=nt(Math.sin(r)),l=0;for(let c of Jn(i,n)){let h=t.get(c.controller.id)?.[c.stringIndex]??0;for(let u=0;u<c.count&&!(l>=s.leds.length);u++){let d=s.leds[l++],f=nt(d.x),y=nt(d.y),p=nt(d.z),g=[nt(nt(f*a)+nt(p*o)),y,nt(nt(-f*o)+nt(p*a))];e.push({controllerID:c.controller.id,index:h+c.start+u,yard:[nt(g[0]+nt(n.x)),nt(g[1]+nt(n.y)),nt(g[2]+nt(n.z))],local:g,plantHeight:Math.max(nt(s.height),nt(.01)),plantRadius:Math.max(nt(s.radius),nt(.01)),quality:d.quality,plantID:n.id,ledIndex:l-1})}}}return e}var Oa=i=>{let t=Number(i.yard?.front??0);return Number.isFinite(t)?t:0};function Fg(i,t){if(!t)return i;let e=nt(nt(nt(t)*nt(Math.PI))/180),n=nt(Math.cos(e)),s=nt(Math.sin(e));return i.map(r=>{let[a,o,l]=r.yard;return{...r,yard:[nt(nt(a*n)-nt(l*s)),o,nt(nt(a*s)+nt(l*n))]}})}function Og(i){if(!i.length)return null;let t=[...i[0].yard],e=[...i[0].yard];for(let r of i)for(let a=0;a<3;a++)t[a]=Math.min(t[a],r.yard[a]),e[a]=Math.max(e[a],r.yard[a]);let n=t.map((r,a)=>nt(nt(r+e[a])/2)),s=Math.max(...e.map((r,a)=>nt(r-t[a])));return{centre:n,half:Math.max(nt(s/2),nt(.05))}}var Dc=(i,t)=>vi(Oc(nt(nt(t/i.half)*2048)),-32767,32767),Uc=(i,t)=>t.map((e,n)=>vi(nt(nt(nt(e-i.centre[n])/i.half)*2048),-32767,32767)),kc=i=>vi(Oc(nt(i*65535)),0,65535);function hd(i,t){if(!i.length)return Fc.slice();let e=Uc(t,i[0].yard),n=[...e],s=[...e];for(let c of i){let h=Uc(t,c.yard);for(let u=0;u<3;u++)n[u]=Math.min(n[u],h[u]),s[u]=Math.max(s[u],h[u])}let r=n.map((c,h)=>nt(nt(c+s[h])/2)),a=nt(16);for(let c of i){let h=Uc(t,c.yard),u=nt(h[0]-r[0]),d=nt(h[2]-r[2]);a=Math.max(a,nt(Math.sqrt(nt(nt(u*u)+nt(d*d)))))}let o=c=>vi(Oc(c),-32767,32767),l=Math.max(...s.map((c,h)=>nt(c-n[h])));return[o(r[0]),o(r[1]),o(r[2]),o(Math.max(nt(l/2),64)),o(n[1]),o(Math.max(nt(s[1]-n[1]),16)),o(a)]}function md(i){let t=Ng(i),e=Fg(t,Oa(i)),n=new Map(i.plants.map((h,u)=>[h.id,u])),s=Og(e),r=new Map,a=Bc(i);for(let h of i.controllers){let u=[],d=a.get(h.id);h.strings.forEach(f=>{for(let y=0;y<f.count;y++){let p=d[u.length],g=p?n.get(p):void 0,m=g!==void 0?xi(g):Nc;u.push([0,0,0,f.count>1?Math.trunc(y*65535/(f.count-1)):0,y*2185&65535,32768,0,m])}}),r.set(h.id,u)}let o=[];if(s){let h=s.centre,u=f=>{let y=f.map((p,g)=>nt(p-h[g]));return nt(Math.sqrt(nt(nt(nt(y[0]*y[0])+nt(y[1]*y[1]))+nt(y[2]*y[2]))))},d=Math.max(e.reduce((f,y)=>Math.max(f,u(y.yard)),0),nt(.05));for(let f of e){let y=r.get(f.controllerID);if(!y||f.index>=y.length)continue;let p=f.yard.map((_,x)=>nt(_-h[x])),g=nt(nt(Math.atan2(f.local[2],f.local[0]))/nt(2*Math.PI));g<0&&(g=nt(g+1));let m=y[f.index][7];y[f.index]=[Dc(s,p[0]),Dc(s,p[1]),Dc(s,p[2]),kc(nt(f.local[1]/f.plantHeight)),Math.trunc(nt(g*65536))&65535,kc(nt(nt(Math.sqrt(nt(nt(f.local[0]*f.local[0])+nt(f.local[2]*f.local[2]))))/f.plantRadius)),kc(nt(u(f.yard)/d)),m]}for(let f=0;f<ld;f++){let y=new Set(i.plants.filter((p,g)=>xi(g)===f&&f!==Nc).map(p=>p.id));o=o.concat(hd(e.filter(p=>y.has(p.plantID)),s))}}else for(let h=0;h<ld;h++)o=o.concat(Fc);let l=0,c=i.controllers.map(h=>{let u={id:h.id,base:l,geo:r.get(h.id)};return l+=h.strings.reduce((d,f)=>d+f.count,0),u});return{placed:t,controllers:c,zoneFrames:o,groupFrame:h=>{if(!s)return Fc.slice();let u=new Set(h);return hd(h.length?e.filter(d=>u.has(d.plantID)):e,s)}}}var gd=["Neutral","Happy","Sad","Surprised","Angry","Wink","Sleepy","Singing"];var Hc=(i,t)=>Math.min(7,Math.max(0,i))*32+(t?16:0)+8,yd=i=>({expr:i>>5&7,outline:!!(i>>4&1)});function ws(i){i.c1=16756736,i.c2=0,i.scl=Hc(1,!1)}var Lr=i=>!!(de(i)?.usesDirection||de(i)?.usesView),ee=(i,t,e={})=>({id:i,name:t,usesPalette:!0,usesColor1:!1,usesColor2:!1,...e}),Kn=[ee(0,"Solid",{usesPalette:!1,usesColor1:!0}),ee(1,"Gradient",{scaleLabel:"Repeats",usesDirection:!0,dirDefault:"Up each prop"}),ee(2,"Spiral",{scaleLabel:"Twists"}),ee(3,"Stripes",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Twists"}),ee(4,"Sweep",{scaleLabel:"Thickness",usesDirection:!0,dirDefault:"Random each pass"}),ee(5,"Rings",{scaleLabel:"Rings",usesDirection:!0,dirDefault:"Up each prop"}),ee(6,"Beam",{scaleLabel:"Beam width"}),ee(7,"Pulse",{scaleLabel:"Rings"}),ee(8,"Twinkle",{scaleLabel:"Density"}),ee(9,"Glitter",{scaleLabel:"Sparkle"}),ee(10,"Plasma",{scaleLabel:"Detail",usesDirection:!0,dirDefault:"Swirl in place"}),ee(11,"Fire",{usesPalette:!1,scaleLabel:"Height"}),ee(12,"Snow",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Flake size"}),ee(13,"Chase",{scaleLabel:"Spacing"}),ee(14,"Flash",{scaleLabel:"Decay"}),ee(15,"Meteor",{scaleLabel:"Lane width",usesDirection:!0,dirDefault:"Falling"}),ee(16,"Ripple",{scaleLabel:"Thickness"}),ee(17,"Spin",{scaleLabel:"Twists",usesDirection:!0,dirDefault:"Around the vertical"}),ee(18,"Clouds",{scaleLabel:"Cloud size",usesDirection:!0,dirDefault:"Drift right"}),ee(19,"Bars",{scaleLabel:"Bars",usesView:!0}),ee(20,"Wave",{scaleLabel:"Thickness",usesView:!0}),ee(21,"Radar",{scaleLabel:"Trail",usesView:!0}),ee(22,"Tunnel",{scaleLabel:"Rings",usesView:!0}),ee(23,"Checker",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Square size",usesView:!0}),ee(24,"Face",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Expression",usesView:!0,face:!0})],Ba=[ee(200,"Marquee",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0}),ee(201,"Video",{usesPalette:!1,scaleLabel:"Zoom",usesView:!0,online:!0,usesMedia:!0}),ee(202,"Countdown",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0,usesTarget:!0}),ee(203,"Scope",{scaleLabel:"Size",usesView:!0,online:!0})],Ha=[...Kn,...Ba],de=i=>i>=200?Ba.find(t=>t.id===i):Kn[i];function dn(i,t){let e=i*Math.PI/180,n=t*Math.PI/180,s=r=>r<0?-Math.round(-r):Math.round(r);return[Math.cos(n)*Math.cos(e),Math.sin(n),-Math.cos(n)*Math.sin(e)].map(r=>s(r*4096))}var vd=[{name:"Street",yaw:90,pitch:0},{name:"Behind",yaw:270,pitch:0},{name:"Left side",yaw:0,pitch:0},{name:"Right side",yaw:180,pitch:0},{name:"Above",yaw:90,pitch:-90},{name:"Below",yaw:90,pitch:90}],xd=[{name:"Up",yaw:0,pitch:90},{name:"Down",yaw:0,pitch:-90},{name:"Right",yaw:0,pitch:0},{name:"Left",yaw:180,pitch:0},{name:"Away",yaw:90,pitch:0},{name:"Towards",yaw:270,pitch:0}],fn=[{id:0,name:"Custom",colors:[]},{id:1,name:"Rainbow",colors:[16711680,16764928,65280,57599,255,16711872]},{id:2,name:"Christmas",colors:[14680064,35328,16777215,35328]},{id:3,name:"Ice",colors:[6224,24831,8446207,16777215]},{id:4,name:"Fire",colors:[4194304,16719872,16752640,16773248]},{id:5,name:"Candy cane",colors:[16711680,16711680,16777215,16777215]},{id:6,name:"Warm gold",colors:[16747032,16762960,16734720]},{id:7,name:"Aurora",colors:[65376,41215,7340287,65472,16544]}],Es=i=>(i+1)*32;var Ts={grid:"Grid",cone:"Cone (mega tree)",polyline:"Polyline",circle:"Circle",arch:"Arch",panel:"Panel (matrix)",rings:"Rings (concentric)"};function kn(i){let t={kind:i,count:50,perMetre:null,width:1,height:1,topWidth:0,rows:10,columns:10,start:"left",vertical:!1,zigzag:!0,spiral:!1,turns:6,flat:!1,startAngle:270,clockwise:!1,reverse:!1,points:[]};switch(i){case"grid":return{...t,width:1,height:.6,rows:12,columns:20,count:240,start:"bottomLeft"};case"cone":return{...t,width:1.2,height:2,columns:16,count:800,start:"bottom"};case"polyline":return{...t,count:60,perMetre:30,points:[{x:-1,y:0,z:0},{x:1,y:0,z:0}]};case"circle":return{...t,width:.6,count:60};case"arch":return{...t,width:1.5,height:.8,count:50,start:"left"};case"panel":return{...t,rows:8,columns:32,count:256,pitch:.01,tilesX:1,tilesY:1,start:"topLeft",vertical:!0,zigzag:!0};case"rings":return{...t,...Wi[0].shape,ringCounts:[...Wi[0].shape.ringCounts],count:241,pitch:.0125,start:"outer",startAngle:90,clockwise:!0,zigzag:!1}}}var Wi=[{name:"241-LED disc (9 rings)",shape:{ringCounts:[1,8,12,16,24,32,40,48,60],rows:9,width:0,ringGap:.01}},{name:"93-LED disc (6 rings)",shape:{ringCounts:[1,8,12,16,24,32],rows:6,width:0,ringGap:.01}}];function As(i){if(i.ringCounts?.length)return i.ringCounts.map(n=>Math.max(1,Math.round(n)));let t=Math.max(.001,i.pitch??.0333),e=Math.max(0,i.ringGap??.05);return Array.from({length:Math.max(1,Math.round(i.rows))},(n,s)=>{let r=Math.max(0,i.width)/2+s*e;return Math.max(1,Math.round(2*Math.PI*r/t))})}function Bg(i){let t=As(i),e=Math.max(0,i.ringGap??.05),n=t.map((l,c)=>Math.max(0,i.width)/2+c*e),s=n[n.length-1],r=t.map((l,c)=>c);i.start!=="inner"&&r.reverse();let a=i.startAngle*Math.PI/180,o=[];return r.forEach((l,c)=>{let h=t[l],u=n[l],d=(i.clockwise?-1:1)*(i.zigzag&&c%2===1?-1:1);for(let f=0;f<h;f++){let y=a+d*2*Math.PI*f/h,p=u*Math.cos(y),g=u*Math.sin(y);o.push(i.flat?[p,0,-g]:[p,s+g,0])}}),o}var za=(i,t)=>Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]),_d=i=>i.reduce((t,e,n)=>n?t+za(i[n-1],e):0,0);function Hg(i,t,e=!1){if(!i.length||t<=0)return[];let n=e?[...i,i[0]]:i,s=_d(n);if(t===1||s<=0)return Array.from({length:t},()=>[...n[0]]);let r=s/(e?t:t-1),a=[],o=0,l=0;for(let c=0;c<t;c++){let h=Math.min(c*r,s);for(;o<n.length-2&&l+za(n[o],n[o+1])<h;)l+=za(n[o],n[o+1]),o++;let u=n[o],d=n[o+1]??u,f=za(u,d),y=f>0?Math.min(Math.max((h-l)/f,0),1):0;a.push([u[0]+(d[0]-u[0])*y,u[1]+(d[1]-u[1])*y,u[2]+(d[2]-u[2])*y])}return a}var zg=(i,t)=>i.perMetre&&i.perMetre>0?Math.max(1,Math.round(t*i.perMetre)):Math.max(1,Math.round(i.count));function Vg(i){switch(i.kind){case"circle":{let e=i.width/2,n=i.startAngle*Math.PI/180,s=i.clockwise?-1:1,r=[];for(let a=0;a<256;a++){let o=n+s*(2*Math.PI*a)/256;r.push(i.flat?[e*Math.cos(o),0,-e*Math.sin(o)]:[e*Math.cos(o),e+e*Math.sin(o),0])}return{pts:r,closed:!0}}case"arch":{let e=[];for(let n=0;n<=256;n++){let s=Math.PI-Math.PI*n/256;e.push([i.width/2*Math.cos(s),i.height*Math.sin(s),0])}return i.start==="right"&&e.reverse(),{pts:e,closed:!1}}case"cone":{let e=[],n=Math.max(16,Math.ceil(Math.abs(i.turns)*64));for(let s=0;s<=n;s++){let r=s/n,a=i.width/2*(1-r)+i.topWidth/2*r,o=2*Math.PI*i.turns*r;e.push([a*Math.sin(o),i.height*r,a*Math.cos(o)])}return i.start==="top"&&e.reverse(),{pts:e,closed:!1}}default:{let e=i.points.map(n=>[n.x,n.y,n.z]);return i.reverse&&e.reverse(),{pts:e.length?e:[[0,0,0]],closed:!1}}}}function Gg(i){if(i.kind==="panel")return $g(i);if(i.kind==="rings")return Bg(i);if(i.kind==="grid"){let n=Math.max(1,Math.round(i.rows)),s=Math.max(1,Math.round(i.columns)),r=d=>s>1?i.width*(d/(s-1)-.5):0,a=d=>n>1?i.height*d/(n-1):0,o=i.start.startsWith("top"),l=i.start.endsWith("Right"),c=[],h=i.vertical?s:n,u=i.vertical?n:s;for(let d=0;d<h;d++){let f=i.zigzag&&d%2===1;for(let y=0;y<u;y++){let p=f?u-1-y:y,g,m;i.vertical?(g=l?s-1-d:d,m=o?n-1-p:p):(m=o?n-1-d:d,g=l?s-1-p:p),c.push([r(g),a(m),0])}}return c}if(i.kind==="cone"&&!i.spiral){let n=Math.max(1,Math.round(i.columns)),s=i.width/2,r=i.topWidth/2,a=Math.hypot(i.height,s-r),o=i.perMetre&&i.perMetre>0?Math.max(1,Math.round(a*i.perMetre)):Math.max(1,Math.floor(i.count/n)),l=[];for(let c=0;c<n;c++){let h=2*Math.PI*c/n,u=i.start!=="top"!==(i.zigzag&&c%2===1);for(let d=0;d<o;d++){let f=o>1?d/(o-1):0,y=u?f:1-f,p=s*(1-y)+r*y;l.push([p*Math.sin(h),i.height*y,p*Math.cos(h)])}}return l}let{pts:t,closed:e}=Vg(i);return Hg(t,zg(i,_d(e?[...t,t[0]]:t)),e)}function bd(i,t,e,n,s){let r=e.startsWith("top"),a=e.endsWith("Right"),o=[],l=n?t:i,c=n?i:t;for(let h=0;h<l;h++){let u=s&&h%2===1;for(let d=0;d<c;d++){let f=u?c-1-d:d;n?o.push([a?t-1-h:h,r?i-1-f:f]):o.push([a?t-1-f:f,r?i-1-h:h])}}return o}function $g(i){let t=Math.max(1,Math.round(i.rows)),e=Math.max(1,Math.round(i.columns)),n=Math.max(1,Math.round(i.tilesX??1)),s=Math.max(1,Math.round(i.tilesY??1)),r=Math.max(.001,i.pitch??.01),a=Math.max(.001,i.rowPitch??r),o=n*e*r,l=bd(t,e,i.start,i.vertical,i.zigzag),c=bd(s,n,i.start,!1,!1),h=[];for(let[u,d]of c)for(let[f,y]of l)h.push([(u*e+f+.5)*r-o/2,(d*t+y)*a,0]);return h}var Wg=()=>Date.now()/1e3-978307200;function qi(i){let t=Gg(i),e=t.map(([r,a,o])=>({x:r,y:a,z:o,quality:3})),n=Math.max(.01,...t.map(r=>r[1])),s=Math.max(.01,...t.map(r=>Math.hypot(r[0],r[2])));return{date:Wg(),height:n,radius:s,layout:[],leds:e,portable:!0}}var Md=(i,t)=>Jn(i,t).flatMap(e=>Array.from({length:e.count},(n,s)=>`${e.controller.id}/${e.stringIndex}/${e.start+s}`));function Sd(i,t){let e=[],n=[];for(let s of t.plants){let r=i.plants.find(u=>u.id===s.id);if(!r?.map||!sn(i,r))continue;let a=Md(i,r),o=Md(t,s);if(a.length===o.length&&a.every((u,d)=>u===o[d])||!o.length)continue;if(s.shape&&!s.shape.perMetre){let u={...s.shape,count:o.length},d=qi(u);if(d.leds.length===o.length){s.shape=u,s.map={...d,portable:s.map?.portable??!0},e.push(s.name);continue}}let l=new Map(a.map((u,d)=>[u,d])),c=r.map.leds,h=qg(o.map(u=>{let d=l.get(u);return d===void 0?null:{...c[d]}}),c[0]);s.map={...s.map,leds:h},n.push(s.name)}return{redrawn:e,trimmed:n}}function qg(i,t){let e=i.map((n,s)=>n?s:-1).filter(n=>n>=0);return i.map((n,s)=>{if(n)return n;let r=e.filter(h=>h<s).pop(),a=e.find(h=>h>s),o=r!==void 0?i[r]:null,l=a!==void 0?i[a]:null;if(o&&l){let h=(s-r)/(a-r);return{x:o.x+(l.x-o.x)*h,y:o.y+(l.y-o.y)*h,z:o.z+(l.z-o.z)*h,quality:1}}let c=o??l??t;return{x:c.x,y:c.y,z:c.z,quality:1}})}var Xg=()=>Date.now()/1e3-978307200,wd=0,Yg=()=>`00000000-0000-4000-8000-${(++wd).toString(16).padStart(12,"0")}`,Ed=[{id:"3c61059a1f20",name:"Front yard",host:"192.168.1.41"},{id:"3c61059a2b84",name:"House",host:"192.168.1.42"}],bi={id:"3c61059a7d21",name:"ESPectacle-7d21",ip:"192.168.1.57",fw:"1.14.0",board:"lolin_s2_mini"};function Td(){wd=0;let[i,t]=Ed,e=[],n=(r,a,o,l,c,h,u=0)=>{e.push({id:Yg(),name:r,x:a,y:o,z:l,rotation:u,shape:c,map:qi(c),parts:h.map(([d,f,y,p])=>({controller:d,string:f,start:y,count:p}))})};return n("Mega tree",-3.8,0,-.6,{...kn("cone"),height:2.5,width:1.4,topWidth:.08,columns:12,count:360},[[i.id,0,0,360]]),n("Arch 1",2.2,0,.6,{...kn("arch"),width:1.6,height:1,count:50},[[i.id,1,0,50]]),n("Arch 2",2.2,0,2.2,{...kn("arch"),width:1.6,height:1,count:50},[[i.id,1,50,50]]),n("Eaves",0,3.02,-3.9,{...kn("polyline"),perMetre:null,count:150,points:[{x:-6,y:0,z:0},{x:0,y:2,z:0},{x:6,y:0,z:0}]},[[t.id,0,0,150]]),n("Ring disc",0,3.25,-3.9,{...kn("rings"),ringGap:.06},[[t.id,1,0,241]]),n("Sign",3.6,1.1,-3.9,{...kn("panel"),pitch:.04},[[t.id,2,0,256]]),n("Wreath",-1.4,1.2,-3.88,{...kn("circle"),width:.6,count:60},[[t.id,3,0,60]]),{controllers:[{...i,maxMilliamps:8e3,strings:[{pin:16,count:360,order:"GRB",plantID:null},{pin:17,count:100,order:"GRB",plantID:null}]},{...t,maxMilliamps:1e4,strings:[{pin:16,count:150,order:"GRB",plantID:null},{pin:17,count:241,order:"GRB",plantID:null},{pin:18,count:256,order:"GRB",plantID:null},{pin:21,count:60,order:"GRB",plantID:null}]}],plants:e,shows:[],state:{on:!0,fx:10,pal:1,bri:160,spd:96,scl:128,c1:16711680,c2:40960},yard:{front:0},area:{date:Xg(),pointCount:0},schedule:null}}function Ad(){let i=7,t=()=>(i=i*16807%2147483647)/2147483647,e=[],n=(o,l,c,h,u,d,f=18)=>{let y=(t()-.5)*f;e.push([o,l,c,h+y,u+y,d+y])};for(let o=0;o<42e3;o++){let l=-8+t()*16,c=-3.9+t()*11;l>1.5&&l<2.9?n(l,0,c,120,118,112,14):n(l,t()*.03,c,46,92+t()*30,40,22)}let s=(o,l)=>{let c=o>-5&&o<-3&&l>1&&l<2.2||o>2.6&&o<4.6&&l>1.7&&l<2.6;return o>-1.85&&o<-.95&&l<2.1?[92,52,32]:c?[40,52,70]:[196,184,160]};for(let o=0;o<26e3;o++){let l=-6+t()*12,c=t()*5;if(c>3&&c-3>2*(1-Math.abs(l)/6))continue;let h=c>3?[150,140,122]:s(l,c);n(l,c,-4+t()*.02,h[0],h[1],h[2])}for(let o=0;o<3e3;o++){let l=-6.3+t()*12.6;n(l,3+2*(1-Math.abs(l)/6)+.05,-4.05,70,66,64)}for(let o=0;o<4e3;o++){let l=t()<.5?-8:8;n(l,t()*.9,-3.9+t()*11,140,110,80)}let r=new ArrayBuffer(8+e.length*16),a=new DataView(r);return a.setUint32(0,826362964,!0),a.setUint32(4,e.length,!0),e.forEach(([o,l,c,h,u,d],f)=>{let y=8+f*16;a.setFloat32(y,o,!0),a.setFloat32(y+4,l,!0),a.setFloat32(y+8,c,!0);let p=g=>Math.max(0,Math.min(255,Math.round(g)));a.setUint8(y+12,p(h)),a.setUint8(y+13,p(u)),a.setUint8(y+14,p(d))}),r}var Cd=new TextEncoder,zc=new TextDecoder;function jg(i,t,e){let n=new Uint8Array(512),s=(l,c,h)=>n.set(Cd.encode(l).slice(0,h),c),r=(l,c)=>l.toString(8).padStart(c-1,"0")+"\0",a="";if(Cd.encode(i).length>100){let l=i.lastIndexOf("/",154);a=i.slice(0,l),i=i.slice(l+1)}s(i,0,100),s(r(420,8),100,8),s(r(0,8),108,8),s(r(0,8),116,8),s(r(t,12),124,12),s(r(Math.floor(e/1e3),12),136,12),s("        ",148,8),n[156]=48,s("ustar\0",257,6),s("00",263,2),s(a,345,155);let o=0;for(let l of n)o+=l;return s(o.toString(8).padStart(6,"0")+"\0 ",148,8),n}function Rd(i){let t=[],e=Date.now();for(let r of i){t.push(jg(r.name,r.data.length,e),r.data);let a=(512-r.data.length%512)%512;a&&t.push(new Uint8Array(a))}t.push(new Uint8Array(1024));let n=new Uint8Array(t.reduce((r,a)=>r+a.length,0)),s=0;for(let r of t)n.set(r,s),s+=r.length;return n}function Pd(i){let t=[],e=(r,a)=>{let o=i.subarray(r,r+a),l=o.indexOf(0);return zc.decode(l<0?o:o.subarray(0,l))},n=0,s=null;for(;n+512<=i.length&&!i.subarray(n,n+512).every(h=>h===0);){let r=parseInt(e(n+124,12).trim()||"0",8),a=String.fromCharCode(i[n+156]||48),o=e(n+0,100),l=e(n+345,155);l&&(o=l+"/"+o);let c=i.subarray(n+512,n+512+r);if(a==="x"){let h=/\d+ path=([^\n]*)\n/.exec(zc.decode(c));s=h?h[1]:null}else a==="L"?s=zc.decode(c).replace(/\0.*$/s,""):((a==="0"||a==="\0")&&t.push({name:(s??o).replace(/^\.\//,""),data:c.slice()}),s=null);n+=512+Math.ceil(r/512)*512}return t}async function Ld(i,t){return new Uint8Array(await new Response(new Blob([i]).stream().pipeThrough(t)).arrayBuffer())}var Id=i=>Ld(i,new CompressionStream("gzip")),Dd=i=>Ld(i,new DecompressionStream("gzip"));var $a="espectacle-demo:",jc=new Map,Ir=i=>{try{return localStorage.getItem($a+i)}catch{return jc.get(i)??null}},Yi=(i,t)=>{try{localStorage.setItem($a+i,t)}catch{jc.set(i,t)}};try{localStorage.getItem("tl-view")||localStorage.setItem("tl-view",JSON.stringify({scan:.45}))}catch{}var Wa=new Promise(i=>{try{let t=indexedDB.open("espectacle-demo",1);t.onupgradeneeded=()=>t.result.createObjectStore("files"),t.onsuccess=()=>i(t.result),t.onerror=()=>i(null)}catch{i(null)}}),qa=new Map;async function $c(i){let t=await Wa;return t?new Promise(e=>{let n=t.transaction("files").objectStore("files").get(i);n.onsuccess=()=>e(n.result??null),n.onerror=()=>e(null)}):qa.get(i)??null}async function Va(i,t){let e=await Wa;if(!e){qa.set(i,t);return}await new Promise(n=>{let s=e.transaction("files","readwrite");s.objectStore("files").put(t,i),s.oncomplete=s.onerror=()=>n(null)})}async function Zg(){let i=await Wa;return i?new Promise(t=>{let e=i.transaction("files").objectStore("files").getAllKeys();e.onsuccess=()=>t(e.result),e.onerror=()=>t([])}):[...qa.keys()]}async function Nd(){qa.clear();let i=await Wa;i&&await new Promise(t=>{let e=i.transaction("files","readwrite");e.objectStore("files").clear(),e.oncomplete=e.onerror=()=>t(null)})}function Fe(){let i=Ir("project");if(i)try{return JSON.parse(i)}catch{}let t={revision:1,updated:new Date().toISOString(),data:Td()};return Yi("project",JSON.stringify(t)),t}function Rs(i,t=0){let e={revision:Math.max(Fe().revision,t)+1,updated:new Date().toISOString(),data:i};return Yi("project",JSON.stringify(e)),e}var Wc=()=>({timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",mqtt:{enabled:!1,host:"",port:1883,username:"",password:"",prefix:"homeassistant"},messages:{plants:[],seconds:30,color:16777215,scale:128},build:{wifiSsid:"",wifiPassword:"",serverUrl:""},music:{enabled:!1,haUrl:"",token:"",entity:"",volume:-1,delayMs:0}});function Xa(i,t){if(!t||typeof t!="object")return i;for(let[e,n]of Object.entries(t)){let s=i[e];i[e]=s&&typeof s=="object"&&!Array.isArray(s)&&n&&typeof n=="object"&&!Array.isArray(n)?Xa(s,n):n}return i}var Ga=()=>{try{return Xa(Wc(),JSON.parse(Ir("settings")??"{}"))}catch{return Wc()}},Ud=()=>{let i=Ga();return{...i,mqtt:{...i.mqtt,password:"",passwordSet:!!i.mqtt.password},build:{...i.build,wifiPassword:"",wifiPasswordSet:!!i.build.wifiPassword},music:{...i.music,token:"",tokenSet:!!i.music.token},mqttStatus:i.mqtt.enabled?"Not connected: the demo has no server to connect from.":""}},Jg=Date.now(),Kg=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)];function Vc(i){return{id:i.id,name:i.name,ip:i.host,fw:"1.14.0",board:"lolin_s2_mini",chip:"ESP32-S2",offLeds:!0,khz:!0,strings:i.strings.map(t=>({pin:t.pin,count:t.count,order:t.order,off:$i(t),khz:t.khz??800})),pins:Kg,maxLeds:1500,maxStrings:4,maxMilliamps:i.maxMilliamps,ota:!0,ddp:!0,up:Date.now()-Jg+3*36e5,ssid:"Demo WiFi",rssi:-52-i.id.charCodeAt(i.id.length-1)%9}}var Xi=new Map,oe=(i={ok:!0})=>({json:i}),Ze=(i,t)=>({status:i,json:{error:t}}),Gc=i=>Ze(501,`${i} needs a real ESPectacle server \u2013 this is the demo, running only in your browser.`);async function Cs(i){try{return typeof i?.body=="string"?JSON.parse(i.body):{}}catch{return{}}}async function kd(i){let t=i?.body;return t instanceof Blob?t:t instanceof ArrayBuffer||ArrayBuffer.isView(t)?new Blob([t]):new Blob([typeof t=="string"?t:""])}async function Fd(i,t,e){let s=new URL(t,"http://demo").pathname,r;if(s==="/api/login")return oe();if(s==="/api/project"&&i==="GET")return oe(Fe());if(s==="/api/project"&&i==="PUT"){let{baseRevision:a,data:o,force:l}=await Cs(e),c=Fe();if(!l&&Number(a)!==c.revision)return{status:409,json:{error:"conflict",...c}};let h=Rs(o);return oe({revision:h.revision,updated:h.updated})}if(s==="/api/area"){let a=await $c("area");return!a&&!Ir("noarea")&&(a=new Blob([Ad()]),await Va("area",a)),a?{body:a,type:"application/octet-stream"}:Ze(404,"no yard scan")}if(s==="/api/status")return oe(Object.fromEntries(Fe().data.controllers.map(a=>[a.id,Vc(a)])));if(s==="/api/geometry/status")return oe({sending:!1,controllers:Object.fromEntries(Fe().data.controllers.map(a=>[a.id,"current"]))});if(s.startsWith("/api/schedule/")){s.endsWith("/pause")&&Yi("paused","1"),s.endsWith("/resume")&&Yi("paused","");let a=Fe().data.schedule,o=new Date,l=Ir("paused")?null:Rr(a,o),c=od(a,o);return oe({enabled:!!a?.enabled,active:l?{id:l.id,name:l.name}:null,show:null,manual:!1,next:c?{id:c.schedule.id,name:c.schedule.name,at:c.at.getTime()}:null,pausedUntilEnd:!!Ir("paused")&&!!Rr(a,o),message:null})}if(s==="/api/lights/state")return oe(Fe().data.controllers.map(a=>({id:a.id,ok:!0})));if(s==="/api/lights/frame"||s==="/api/lights/live"||s.startsWith("/api/online/"))return oe();if(s==="/api/devices"){let a=Fe().data;return oe({firmware:[],devices:a.controllers.map(o=>({id:o.id,name:o.name,host:o.host,maxMilliamps:o.maxMilliamps,strings:o.strings.map(l=>({pin:l.pin,count:l.count,order:l.order,off:$i(l),khz:l.khz??800})),leds:o.strings.reduce((l,c)=>l+c.count,0),online:!0,info:Vc(o),update:null,best:null,updateAvailable:!1,compatible:[]})),found:a.controllers.some(o=>o.id===bi.id)?[]:[{...bi}]})}if(s==="/api/devices/add"){let a=await Cs(e),o=structuredClone(Fe().data);if(a.id===bi.id||!a.id&&!a.host)o.controllers.some(l=>l.id===bi.id)||o.controllers.push({id:bi.id,name:bi.name,host:bi.ip,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]});else{let l=String(a.host??"").trim();if(!/^[\w.-]+(:\d+)?$/.test(l))return Ze(400,"give the controller's address, e.g. 192.168.1.50");let c="demo"+Array.from(l).reduce((h,u)=>h*31+u.charCodeAt(0)>>>0,7).toString(16).padStart(8,"0");o.controllers.some(h=>h.id===c)||o.controllers.push({id:c,name:`Controller at ${l}`,host:l,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]})}return Rs(o),oe({ok:!0,updated:!1})}if(r=/^\/api\/devices\/([^/]+)\/config$/.exec(s)){let{name:a,maxMilliamps:o,strings:l}=await Cs(e),c=structuredClone(Fe().data),h=c.controllers.find(u=>u.id===decodeURIComponent(r[1]));return h?String(a??"").trim()?!Array.isArray(l)||!l.length||l.length>4?Ze(400,"between 1 and 4 strings"):new Set(l.map(u=>u.pin)).size!==l.length?Ze(400,"GPIO pin used twice"):l.reduce((u,d)=>u+d.count,0)>1500?Ze(400,"too many LEDs (1500 at most)"):(h.name=String(a).trim(),h.maxMilliamps=Number(o)||h.maxMilliamps,h.strings=l.map((u,d)=>{let f=$i({count:u.count,off:u.off??[]}),y=Math.max(400,Math.min(800,Math.round(Number(u.khz)||800)));return{pin:u.pin,count:u.count,order:u.order,plantID:h.strings[d]?.plantID??null,...f.length?{off:f}:{},...y!==800?{khz:y}:{}}}),Sd(Fe().data,c),Rs(c),oe({ok:!0,info:Vc(h)})):Ze(400,"give it a name"):Ze(404,"no such controller")}if((r=/^\/api\/devices\/([^/]+)$/.exec(s))&&i==="DELETE"){let a=structuredClone(Fe().data);return a.controllers=a.controllers.filter(o=>o.id!==decodeURIComponent(r[1])),Rs(a),oe()}if(/^\/api\/devices\/[^/]+\/(identify|reboot)$/.test(s))return oe();if(/^\/api\/devices\/[^/]+\/update$/.test(s)||s.startsWith("/api/firmware/"))return Gc("Updating firmware");if(s==="/api/builds/boards"){let a=Ga();return oe({ok:!1,reason:"Building firmware needs a real ESPectacle server (it runs PlatformIO) \u2013 this is the demo.",boards:[{id:"lolin_s2_mini",label:"Wemos/Lolin S2 Mini"},{id:"esp32-s3-n16r8",label:"ESP32-S3 N16R8"},{id:"esp32dev",label:"ESP32 (WROOM)"}],settings:{wifiSsid:a.build.wifiSsid,serverUrl:a.build.serverUrl}})}if(s.startsWith("/api/builds"))return Gc("Building firmware");if(s==="/api/settings"&&i==="GET")return oe(Ud());if(s==="/api/settings"&&i==="PUT"){let a=await Cs(e),o=Ga(),l=Xa(structuredClone(o),a);return a.mqtt&&!a.mqtt.password&&(l.mqtt.password=o.mqtt.password),a.music&&!a.music.token&&(l.music.token=o.music.token),a.build&&!a.build.wifiPassword&&a.build.wifiSsid===o.build.wifiSsid&&(l.build.wifiPassword=o.build.wifiPassword),Yi("settings",JSON.stringify(l)),oe(Ud())}if(s==="/api/props/looks"){let a=Fe().data,o=a.plants.filter((l,c)=>c<30&&sn(a,l));return oe({looks:Object.fromEntries(Xi),own:Object.fromEntries(o.map(l=>[l.id,Xi.get(l.id)??null]))})}if(s==="/api/props/look"&&i==="PUT"){let a=await Cs(e);return a.look?Xi.set(String(a.prop),{...a.look,fixed:!0}):Xi.delete(String(a.prop)),oe({})}if(s==="/api/props/follow"||s==="/api/ha/props/follow")return Xi.clear(),oe({});if(s==="/api/ha/state"){let a=Fe().data;return oe({props:a.plants.filter(o=>Xi.has(o.id)).map(o=>{let l=Xi.get(o.id);return{id:o.id,name:o.name,own:!0,fixed:!0,on:l.on,effect:de(l.fx)?.name??String(l.fx)}})})}if(s==="/api/ha/look"&&i==="POST"){let a=await Cs(e),o=Fe();return typeof a.on=="boolean"&&(o.data.state.on=a.on),a.scene!==void 0&&(o.data.state.scene=a.scene||null),Rs(o.data),oe({})}if(s.startsWith("/api/ha/"))return oe();if(s==="/api/speakers")return oe({addon:!1,players:[],error:"Speakers need a real ESPectacle server \u2013 this is the demo."});if(r=/^\/api\/audio\/(.+)$/.exec(s)){let a=decodeURIComponent(r[1]);if(i==="PUT")return await Va("audio/"+a,await kd(e)),oe();let o=await $c("audio/"+a);return o?{body:o,type:o.type||"audio/mpeg"}:Ze(404,"no such music file")}return s==="/api/media"?oe([]):s.startsWith("/api/media/")?i==="PUT"?Gc("Converting videos"):Ze(404,"no such video"):s==="/api/restore"?t0(await kd(e)):Ze(404,`the demo doesn't do ${i} ${s}`)}async function Qg(){let i=new TextEncoder,t=[{name:"project.json",data:i.encode(JSON.stringify(Fe()))},{name:"settings.json",data:i.encode(JSON.stringify(Ga(),null,2))}];for(let e of await Zg()){let n=await $c(e);n&&t.push({name:e==="area"?"area.bin":e,data:new Uint8Array(await n.arrayBuffer())})}return new Blob([await Id(Rd(t))],{type:"application/gzip"})}async function t0(i){let t;try{t=Pd(await Dd(new Uint8Array(await i.arrayBuffer())))}catch{return Ze(400,"that file isn't an ESPectacle backup (.tar.gz), or it is damaged")}let e=h=>t.find(u=>u.name===h),n=e("project.json");if(!n)return Ze(400,"that isn't an ESPectacle backup (there is no project in it)");let s=JSON.parse(new TextDecoder().decode(n.data)),r=s?.data??s;if(!Array.isArray(r?.plants)||!Array.isArray(r?.controllers))return Ze(400,"the project in that backup is damaged");Rs(r,Number(s?.revision)||0);let a=[`the project (${r.plants.length} props, ${r.controllers.length} controllers)`],o=e("settings.json");o&&(Yi("settings",JSON.stringify(Xa(Wc(),JSON.parse(new TextDecoder().decode(o.data))))),a.push("settings"));let l=e("area.bin");await Nd(),l?(await Va("area",new Blob([l.data])),a.push("the yard scan")):Yi("noarea","1");let c=t.filter(h=>h.name.startsWith("audio/")&&h.name.length>6);for(let h of c)await Va(h.name,new Blob([h.data]));return c.length&&a.push(`${c.length} music file${c.length===1?"":"s"}`),oe({ok:!0,restored:a})}async function Od(){try{for(let i of Object.keys(localStorage))i.startsWith($a)&&localStorage.removeItem(i)}catch{jc.clear()}await Nd(),location.reload()}var Zc=i=>i.startsWith("/api/")||i.startsWith("/api?"),e0=window.fetch.bind(window);window.fetch=async(i,t)=>{let e=typeof i=="string"?i:i instanceof URL?i.pathname+i.search:i.url;if(!Zc(e))return e0(i,t);let n=(t?.method??(i instanceof Request?i.method:"GET")).toUpperCase();try{let s=await Fd(n,e,t);return s.json!==void 0?new Response(JSON.stringify(s.json),{status:s.status??200,headers:{"Content-Type":"application/json"}}):new Response(s.body??null,{status:s.status??200,headers:s.type?{"Content-Type":s.type}:{}})}catch(s){return new Response(JSON.stringify({error:s.message}),{status:500,headers:{"Content-Type":"application/json"}})}};var qc=new Set,Xc=class extends EventTarget{onmessage=null;onerror=null;readyState=1;constructor(){super(),qc.add(this)}close(){qc.delete(this),this.readyState=2}};window.addEventListener("storage",i=>{if(!(i.key!==$a+"project"||!i.newValue))try{let t=new MessageEvent("message",{data:JSON.stringify({revision:JSON.parse(i.newValue).revision})});for(let e of qc)e.onmessage?.(t),e.dispatchEvent(t)}catch{}});var n0=window.EventSource;window.EventSource=function(i,t){return Zc(String(i))?new Xc:new n0(i,t)};var i0=window.XMLHttpRequest,Yc=class extends i0{demoPath=null;demoStatus=0;demoText="";open(t,e,...n){let s=String(e);if(Zc(s)){this.demoPath=s;return}super.open(t,e,...n)}setRequestHeader(t,e){this.demoPath||super.setRequestHeader(t,e)}send(t){if(!this.demoPath){super.send(t);return}Fd("POST",this.demoPath,{method:"POST",body:t}).then(e=>{this.demoStatus=e.status??200,this.demoText=JSON.stringify(e.json??{}),this.upload.onload?.(new ProgressEvent("load")),this.onload?.(new ProgressEvent("load"))})}get status(){return this.demoPath?this.demoStatus:super.status}get responseText(){return this.demoPath?this.demoText:super.responseText}};window.XMLHttpRequest=Yc;document.addEventListener("click",i=>{i.target?.closest?.('a[href="/api/backup"]')&&(i.preventDefault(),Qg().then(e=>{let n=a=>String(a).padStart(2,"0"),s=new Date,r=document.createElement("a");r.href=URL.createObjectURL(e),r.download=`espectacle-demo-backup-${s.getFullYear()}-${n(s.getMonth()+1)}-${n(s.getDate())}.tar.gz`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e4)}))},!0);var Dr=class extends Error{},Ur=class extends Error{constructor(e){super("The project was changed somewhere else.");this.current=e}};async function Bd(i,t={}){let e=await fetch(i,{credentials:"same-origin",...t});if(e.status===401)throw new Dr("login required");return e}async function Qn(i,t){let e=await Bd(i,t),n=await e.json().catch(()=>({}));if(e.status===409)throw new Ur(n);if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n}var rn={login:i=>Qn("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:i})}),project:()=>Qn("/api/project"),saveProject:(i,t)=>Qn("/api/project",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({baseRevision:t,data:i})}),area:async()=>{let i=await Bd("/api/area");return i.ok?i.arrayBuffer():null},status:()=>Qn("/api/status"),scheduleStatus:()=>Qn("/api/schedule/status"),geometryStatus:()=>Qn("/api/geometry/status"),schedulePause:()=>Qn("/api/schedule/pause",{method:"POST"}),scheduleResume:()=>Qn("/api/schedule/resume",{method:"POST"}),setLights:i=>Qn("/api/lights/state",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)})};function Hd(i){let t=new DataView(i);if(i.byteLength<8||t.getUint32(0,!0)!==826362964)return null;let e=t.getUint32(4,!0);if(i.byteLength<8+e*16)return null;let n=new Float32Array(e*3),s=new Uint8Array(e*3);for(let r=0;r<e;r++){let a=8+r*16;n[r*3]=t.getFloat32(a,!0),n[r*3+1]=t.getFloat32(a+4,!0),n[r*3+2]=t.getFloat32(a+8,!0),s[r*3]=t.getUint8(a+12),s[r*3+1]=t.getUint8(a+13),s[r*3+2]=t.getUint8(a+14)}return{positions:n,colors:s}}var zd=[1,0,1,0],s0=new TextEncoder,r0=()=>({env:{sinf:t=>Math.fround(Math.sin(t)),atanf:t=>Math.fround(Math.atan(t)),lroundf:t=>t<0?-Math.round(-t):Math.round(t)}}),kr=class i{constructor(t){this.e=t}static async load(t="fx.wasm"){let{instance:e}=await WebAssembly.instantiateStreaming(fetch(t),r0());return i.fromInstance(e)}static fromInstance(t){let e=t.exports;return e.fx_init(),new i(e)}get maxLEDs(){return this.e.max_leds()}setWall(t){this.e.set_wall(t)}writeTexts(t){let e=this.e.text_bytes(),n=this.e.texts_ptr(),s=new Uint8Array(this.e.memory.buffer);return t.slice(0,64).map((r,a)=>{let o=s0.encode(r).subarray(0,e-1);return s.set(o,n+a*e),s[n+a*e+o.length]=0,a+1})}setZoneFrames(t){new Int16Array(this.e.memory.buffer,this.e.zone_frames_ptr(),t.length).set(t)}setGroupFrame(t){new Int16Array(this.e.memory.buffer,this.e.group_frame_ptr(),7).set(t)}static packGeo(t){let e=new ArrayBuffer(t.length*16),n=new DataView(e);return t.forEach((s,r)=>{let a=r*16;n.setInt16(a,s[0],!0),n.setInt16(a+2,s[1],!0),n.setInt16(a+4,s[2],!0),n.setUint16(a+6,s[3],!0),n.setUint16(a+8,s[4],!0),n.setUint16(a+10,s[5],!0),n.setUint16(a+12,s[6],!0),n.setUint8(a+14,s[7]),n.setUint8(a+15,0)}),new Uint8Array(e)}setZones(t){let e=[...new Set(t.filter(o=>o.text).map(o=>o.text.text))],n=this.writeTexts(e),s=new Map(e.map((o,l)=>[o,n[l]])),r=new Int32Array(this.e.memory.buffer,this.e.zone_in_ptr(),32*27),a=new Float64Array(this.e.memory.buffer,this.e.zone_ms_ptr(),32);r.fill(0);for(let o of t){if(o.zone<0||o.zone>=32)continue;let l=o.dir,c=o.text;r.set([1,o.fx,o.pal,o.bri,o.scl,o.rate,o.c1|0,o.c2|0,o.mode,...o.group.slice(0,7),l?1:0,l?l[0]:0,l?l[1]:0,l?l[2]:0,c?s.get(c.text)??0:0,...c?.box??zd,c?.target??0,o.mouth??0],o.zone*27),a[o.zone]=o.ms}}renderZones(t,e){let n=Math.min(t.length/16,this.maxLEDs);return new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),n*16).set(t.subarray(0,n*16)),this.e.render_zones(n,e),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),n*3)}render(t,e,n,s,r=0){let a=Math.min(t.length/16,this.maxLEDs);new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),a*16).set(t.subarray(0,a*16));let o=e.text,l=o?.box??zd,c=o?this.writeTexts([o.text])[0]:0;return this.e.render(a,e.fx,e.pal,e.bri,e.scl,e.rate,e.c1>>>0,e.c2>>>0,n,s,r,e.dir?1:0,e.dir?e.dir[0]:0,e.dir?e.dir[1]:0,e.dir?e.dir[2]:0,c,o?.target??0,l[0],l[1],l[2],l[3]),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),a*3)}};var Zo="177",ki={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Ni={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},vf=0,Ch=1,xf=2;var Rh=1,bf=2,Vn=3,li=0,Ye=1,vn=2,ui=0,ts=1,nr=2,Ph=3,Lh=4,_f=5,Ci=100,Mf=101,Sf=102,wf=103,Ef=104,Tf=200,Af=201,Cf=202,Rf=203,Mo=204,So=205,Pf=206,Lf=207,If=208,Df=209,Uf=210,kf=211,Nf=212,Ff=213,Of=214,Jo=0,Ko=1,Qo=2,es=3,tl=4,el=5,nl=6,il=7,Ih=0,Bf=1,Hf=2,di=0,zf=1,Vf=2,Gf=3,$f=4,Wf=5,qf=6,Xf=7;var Dh=300,os=301,ls=302,sl=303,rl=304,fa=306,wo=1e3,Ai=1001,Eo=1002,gn=1003,Yf=1004;var pa=1005;var Rn=1006,al=1007;var Fi=1008;var Gn=1009,Uh=1010,kh=1011,ir=1012,ol=1013,Oi=1014,$n=1015,sr=1016,ll=1017,cl=1018,rr=1020,Nh=35902,Fh=1021,Oh=1022,xn=1023,Xs=1026,ar=1027,Bh=1028,hl=1029,Hh=1030,ul=1031;var dl=1033,ma=33776,ga=33777,ya=33778,va=33779,fl=35840,pl=35841,ml=35842,gl=35843,yl=36196,vl=37492,xl=37496,bl=37808,_l=37809,Ml=37810,Sl=37811,wl=37812,El=37813,Tl=37814,Al=37815,Cl=37816,Rl=37817,Pl=37818,Ll=37819,Il=37820,Dl=37821,xa=36492,Ul=36494,kl=36495,zh=36283,Nl=36284,Fl=36285,Ol=36286;var qr=2300,To=2301,_o=2302,_h=2400,Mh=2401,Sh=2402;var jf=3200,Zf=3201;var Jf=0,Kf=1,fi="",Xe="srgb",ns="srgb-linear",Xr="linear",ie="srgb";var Qi=7680;var wh=519,Qf=512,tp=513,ep=514,Vh=515,np=516,ip=517,sp=518,rp=519,Ao=35044,Gh=35048;var $h="300 es",Nn=2e3,Yr=2001;var Fn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Vd=1234567,$r=Math.PI/180,Ys=180/Math.PI;function ai(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[i&255]+Oe[i>>8&255]+Oe[i>>16&255]+Oe[i>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function Vt(i,t,e){return Math.max(t,Math.min(e,i))}function Wh(i,t){return(i%t+t)%t}function a0(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function o0(i,t,e){return i!==t?(e-i)/(t-i):0}function Wr(i,t,e){return(1-e)*i+e*t}function l0(i,t,e,n){return Wr(i,t,1-Math.exp(-e*n))}function c0(i,t=1){return t-Math.abs(Wh(i,t*2)-t)}function h0(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function u0(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function d0(i,t){return i+Math.floor(Math.random()*(t-i+1))}function f0(i,t){return i+Math.random()*(t-i)}function p0(i){return i*(.5-Math.random())}function m0(i){i!==void 0&&(Vd=i);let t=Vd+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function g0(i){return i*$r}function y0(i){return i*Ys}function v0(i){return(i&i-1)===0&&i!==0}function x0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function b0(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function _0(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),y=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*y,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*y,o*c);break;case"ZYZ":i.set(l*y,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Cn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ne(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var qh={DEG2RAD:$r,RAD2DEG:Ys,generateUUID:ai,clamp:Vt,euclideanModulo:Wh,mapLinear:a0,inverseLerp:o0,lerp:Wr,damp:l0,pingpong:c0,smoothstep:h0,smootherstep:u0,randInt:d0,randFloat:f0,randFloatSpread:p0,seededRandom:m0,degToRad:g0,radToDeg:y0,isPowerOfTwo:v0,ceilPowerOfTwo:x0,floorPowerOfTwo:b0,setQuaternionFromProperEuler:_0,normalize:ne,denormalize:Cn},At=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},yn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],y=r[a+2],p=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=y,t[e+3]=p;return}if(u!==p||l!==d||c!==f||h!==y){let g=1-o,m=l*d+c*f+h*y+u*p,_=m>=0?1:-1,x=1-m*m;if(x>Number.EPSILON){let w=Math.sqrt(x),b=Math.atan2(w,m*_);g=Math.sin(g*b)/w,o=Math.sin(o*b)/w}let v=o*_;if(l=l*g+d*v,c=c*g+f*v,h=h*g+y*v,u=u*g+p*v,g===1-o){let w=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=w,c*=w,h*=w,u*=w}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],y=r[a+3];return t[e]=o*y+h*u+l*f-c*d,t[e+1]=l*y+h*d+c*u-o*f,t[e+2]=c*y+h*f+o*d-l*u,t[e+3]=h*y-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),y=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*y,this._y=c*f*u-d*h*y,this._z=c*h*y+d*f*u,this._w=c*h*u-d*f*y;break;case"YXZ":this._x=d*h*u+c*f*y,this._y=c*f*u-d*h*y,this._z=c*h*y-d*f*u,this._w=c*h*u+d*f*y;break;case"ZXY":this._x=d*h*u-c*f*y,this._y=c*f*u+d*h*y,this._z=c*h*y+d*f*u,this._w=c*h*u-d*f*y;break;case"ZYX":this._x=d*h*u-c*f*y,this._y=c*f*u+d*h*y,this._z=c*h*y-d*f*u,this._w=c*h*u+d*f*y;break;case"YZX":this._x=d*h*u+c*f*y,this._y=c*f*u+d*h*y,this._z=c*h*y-d*f*u,this._w=c*h*u-d*f*y;break;case"XZY":this._x=d*h*u-c*f*y,this._y=c*f*u-d*h*y,this._z=c*h*y+d*f*u,this._w=c*h*u+d*f*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Vt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Gd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Gd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Jc.copy(this).projectOnVector(t),this.sub(Jc)}reflect(t){return this.sub(Jc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Jc=new U,Gd=new yn,Ot=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],y=n[8],p=s[0],g=s[3],m=s[6],_=s[1],x=s[4],v=s[7],w=s[2],b=s[5],S=s[8];return r[0]=a*p+o*_+l*w,r[3]=a*g+o*x+l*b,r[6]=a*m+o*v+l*S,r[1]=c*p+h*_+u*w,r[4]=c*g+h*x+u*b,r[7]=c*m+h*v+u*S,r[2]=d*p+f*_+y*w,r[5]=d*g+f*x+y*b,r[8]=d*m+f*v+y*S,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,y=e*u+n*d+s*f;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let p=1/y;return t[0]=u*p,t[1]=(s*c-h*n)*p,t[2]=(o*n-s*a)*p,t[3]=d*p,t[4]=(h*e-s*l)*p,t[5]=(s*r-o*e)*p,t[6]=f*p,t[7]=(n*l-c*e)*p,t[8]=(a*e-n*r)*p,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Kc.makeScale(t,e)),this}rotate(t){return this.premultiply(Kc.makeRotation(-t)),this}translate(t,e){return this.premultiply(Kc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Kc=new Ot;function Xh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function jr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ap(){let i=jr("canvas");return i.style.display="block",i}var $d={};function is(i){i in $d||($d[i]=!0,console.warn(i))}function op(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function lp(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function cp(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var Wd=new Ot().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qd=new Ot().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function M0(){let i={enabled:!0,workingColorSpace:ns,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ie&&(s.r=oi(s.r),s.g=oi(s.g),s.b=oi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ie&&(s.r=qs(s.r),s.g=qs(s.g),s.b=qs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===fi?Xr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return is("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return is("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ns]:{primaries:t,whitePoint:n,transfer:Xr,toXYZ:Wd,fromXYZ:qd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Xe},outputColorSpaceConfig:{drawingBufferColorSpace:Xe}},[Xe]:{primaries:t,whitePoint:n,transfer:ie,toXYZ:Wd,fromXYZ:qd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Xe}}}),i}var qt=M0();function oi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function qs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ps,Co=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ps===void 0&&(Ps=jr("canvas")),Ps.width=t.width,Ps.height=t.height;let s=Ps.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ps}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=jr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=oi(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(oi(e[n]/255)*255):e[n]=oi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},S0=0,js=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:S0++}),this.uuid=ai(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Qc(s[a].image)):r.push(Qc(s[a]))}else r=Qc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Qc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Co.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var w0=0,th=new U,Je=class i extends Fn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ai,s=Ai,r=Rn,a=Fi,o=xn,l=Gn,c=i.DEFAULT_ANISOTROPY,h=fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=ai(),this.name="",this.source=new js(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new At(0,0),this.repeat=new At(1,1),this.center=new At(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ot,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(th).x}get height(){return this.source.getSize(th).y}get depth(){return this.source.getSize(th).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Dh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case wo:t.x=t.x-Math.floor(t.x);break;case Ai:t.x=t.x<0?0:1;break;case Eo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case wo:t.y=t.y-Math.floor(t.y);break;case Ai:t.y=t.y<0?0:1;break;case Eo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Je.DEFAULT_IMAGE=null;Je.DEFAULT_MAPPING=Dh;Je.DEFAULT_ANISOTROPY=1;var xe=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],y=l[9],p=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-p)<.01&&Math.abs(y-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+p)<.1&&Math.abs(y+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,v=(f+1)/2,w=(m+1)/2,b=(h+d)/4,S=(u+p)/4,C=(y+g)/4;return x>v&&x>w?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=b/n,r=S/n):v>w?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=b/s,r=C/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=S/r,s=C/r),this.set(n,s,r,e),this}let _=Math.sqrt((g-y)*(g-y)+(u-p)*(u-p)+(d-h)*(d-h));return Math.abs(_)<.001&&(_=1),this.x=(g-y)/_,this.y=(u-p)/_,this.z=(d-h)/_,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this.w=Vt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this.w=Vt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ro=class extends Fn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Rn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new Je(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:Rn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new js(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},On=class extends Ro{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Zr=class extends Je{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=gn,this.minFilter=gn,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Po=class extends Je{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=gn,this.minFilter=gn,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Pn=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(En.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(En.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=En.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,En):En.fromBufferAttribute(r,a),En.applyMatrix4(t.matrixWorld),this.expandByPoint(En);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ya.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ya.copy(n.boundingBox)),Ya.applyMatrix4(t.matrixWorld),this.union(Ya)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,En),En.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Nr),ja.subVectors(this.max,Nr),Ls.subVectors(t.a,Nr),Is.subVectors(t.b,Nr),Ds.subVectors(t.c,Nr),_i.subVectors(Is,Ls),Mi.subVectors(Ds,Is),ji.subVectors(Ls,Ds);let e=[0,-_i.z,_i.y,0,-Mi.z,Mi.y,0,-ji.z,ji.y,_i.z,0,-_i.x,Mi.z,0,-Mi.x,ji.z,0,-ji.x,-_i.y,_i.x,0,-Mi.y,Mi.x,0,-ji.y,ji.x,0];return!eh(e,Ls,Is,Ds,ja)||(e=[1,0,0,0,1,0,0,0,1],!eh(e,Ls,Is,Ds,ja))?!1:(Za.crossVectors(_i,Mi),e=[Za.x,Za.y,Za.z],eh(e,Ls,Is,Ds,ja))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,En).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(En).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ti),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ti=[new U,new U,new U,new U,new U,new U,new U,new U],En=new U,Ya=new Pn,Ls=new U,Is=new U,Ds=new U,_i=new U,Mi=new U,ji=new U,Nr=new U,ja=new U,Za=new U,Zi=new U;function eh(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Zi.fromArray(i,r);let o=s.x*Math.abs(Zi.x)+s.y*Math.abs(Zi.y)+s.z*Math.abs(Zi.z),l=t.dot(Zi),c=e.dot(Zi),h=n.dot(Zi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var E0=new Pn,Fr=new U,nh=new U,Ri=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):E0.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fr.subVectors(t,this.center);let e=Fr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Fr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(nh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fr.copy(t.center).add(nh)),this.expandByPoint(Fr.copy(t.center).sub(nh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ei=new U,ih=new U,Ja=new U,Si=new U,sh=new U,Ka=new U,rh=new U,ci=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ei)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ei.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ei.copy(this.origin).addScaledVector(this.direction,e),ei.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){ih.copy(t).add(e).multiplyScalar(.5),Ja.copy(e).sub(t).normalize(),Si.copy(this.origin).sub(ih);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Ja),o=Si.dot(this.direction),l=-Si.dot(Ja),c=Si.lengthSq(),h=Math.abs(1-a*a),u,d,f,y;if(h>0)if(u=a*l-o,d=a*o-l,y=r*h,u>=0)if(d>=-y)if(d<=y){let p=1/h;u*=p,d*=p,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-y?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=y?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ih).addScaledVector(Ja,d),f}intersectSphere(t,e){ei.subVectors(t.center,this.origin);let n=ei.dot(this.direction),s=ei.dot(ei)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ei)!==null}intersectTriangle(t,e,n,s,r){sh.subVectors(e,t),Ka.subVectors(n,t),rh.crossVectors(sh,Ka);let a=this.direction.dot(rh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Si.subVectors(this.origin,t);let l=o*this.direction.dot(Ka.crossVectors(Si,Ka));if(l<0)return null;let c=o*this.direction.dot(sh.cross(Si));if(c<0||l+c>a)return null;let h=-o*Si.dot(rh);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},fe=class i{constructor(t,e,n,s,r,a,o,l,c,h,u,d,f,y,p,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,f,y,p,g)}set(t,e,n,s,r,a,o,l,c,h,u,d,f,y,p,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=y,m[11]=p,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Us.setFromMatrixColumn(t,0).length(),r=1/Us.setFromMatrixColumn(t,1).length(),a=1/Us.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,y=o*h,p=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+y*c,e[5]=d-p*c,e[9]=-o*l,e[2]=p-d*c,e[6]=y+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,y=c*h,p=c*u;e[0]=d+p*o,e[4]=y*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-y,e[6]=p+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,y=c*h,p=c*u;e[0]=d-p*o,e[4]=-a*u,e[8]=y+f*o,e[1]=f+y*o,e[5]=a*h,e[9]=p-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,y=o*h,p=o*u;e[0]=l*h,e[4]=y*c-f,e[8]=d*c+p,e[1]=l*u,e[5]=p*c+d,e[9]=f*c-y,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,y=o*l,p=o*c;e[0]=l*h,e[4]=p-d*u,e[8]=y*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+y,e[10]=d-p*u}else if(t.order==="XZY"){let d=a*l,f=a*c,y=o*l,p=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+p,e[5]=a*h,e[9]=f*u-y,e[2]=y*u-f,e[6]=o*h,e[10]=p*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(T0,t,A0)}lookAt(t,e,n){let s=this.elements;return an.subVectors(t,e),an.lengthSq()===0&&(an.z=1),an.normalize(),wi.crossVectors(n,an),wi.lengthSq()===0&&(Math.abs(n.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),wi.crossVectors(n,an)),wi.normalize(),Qa.crossVectors(an,wi),s[0]=wi.x,s[4]=Qa.x,s[8]=an.x,s[1]=wi.y,s[5]=Qa.y,s[9]=an.y,s[2]=wi.z,s[6]=Qa.z,s[10]=an.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],y=n[2],p=n[6],g=n[10],m=n[14],_=n[3],x=n[7],v=n[11],w=n[15],b=s[0],S=s[4],C=s[8],E=s[12],M=s[1],R=s[5],P=s[9],I=s[13],O=s[2],G=s[6],z=s[10],tt=s[14],$=s[3],ot=s[7],dt=s[11],Et=s[15];return r[0]=a*b+o*M+l*O+c*$,r[4]=a*S+o*R+l*G+c*ot,r[8]=a*C+o*P+l*z+c*dt,r[12]=a*E+o*I+l*tt+c*Et,r[1]=h*b+u*M+d*O+f*$,r[5]=h*S+u*R+d*G+f*ot,r[9]=h*C+u*P+d*z+f*dt,r[13]=h*E+u*I+d*tt+f*Et,r[2]=y*b+p*M+g*O+m*$,r[6]=y*S+p*R+g*G+m*ot,r[10]=y*C+p*P+g*z+m*dt,r[14]=y*E+p*I+g*tt+m*Et,r[3]=_*b+x*M+v*O+w*$,r[7]=_*S+x*R+v*G+w*ot,r[11]=_*C+x*P+v*z+w*dt,r[15]=_*E+x*I+v*tt+w*Et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],y=t[3],p=t[7],g=t[11],m=t[15];return y*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*f-n*l*f)+p*(+e*l*f-e*c*d+r*a*d-s*a*f+s*c*h-r*l*h)+g*(+e*c*u-e*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+m*(-s*o*h-e*l*u+e*o*d+s*a*u-n*a*d+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],y=t[12],p=t[13],g=t[14],m=t[15],_=u*g*c-p*d*c+p*l*f-o*g*f-u*l*m+o*d*m,x=y*d*c-h*g*c-y*l*f+a*g*f+h*l*m-a*d*m,v=h*p*c-y*u*c+y*o*f-a*p*f-h*o*m+a*u*m,w=y*u*l-h*p*l-y*o*d+a*p*d+h*o*g-a*u*g,b=e*_+n*x+s*v+r*w;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/b;return t[0]=_*S,t[1]=(p*d*r-u*g*r-p*s*f+n*g*f+u*s*m-n*d*m)*S,t[2]=(o*g*r-p*l*r+p*s*c-n*g*c-o*s*m+n*l*m)*S,t[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*f-n*l*f)*S,t[4]=x*S,t[5]=(h*g*r-y*d*r+y*s*f-e*g*f-h*s*m+e*d*m)*S,t[6]=(y*l*r-a*g*r-y*s*c+e*g*c+a*s*m-e*l*m)*S,t[7]=(a*d*r-h*l*r+h*s*c-e*d*c-a*s*f+e*l*f)*S,t[8]=v*S,t[9]=(y*u*r-h*p*r-y*n*f+e*p*f+h*n*m-e*u*m)*S,t[10]=(a*p*r-y*o*r+y*n*c-e*p*c-a*n*m+e*o*m)*S,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*S,t[12]=w*S,t[13]=(h*p*s-y*u*s+y*n*d-e*p*d-h*n*g+e*u*g)*S,t[14]=(y*o*s-a*p*s-y*n*l+e*p*l+a*n*g-e*o*g)*S,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*d+e*o*d)*S,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,y=r*u,p=a*h,g=a*u,m=o*u,_=l*c,x=l*h,v=l*u,w=n.x,b=n.y,S=n.z;return s[0]=(1-(p+m))*w,s[1]=(f+v)*w,s[2]=(y-x)*w,s[3]=0,s[4]=(f-v)*b,s[5]=(1-(d+m))*b,s[6]=(g+_)*b,s[7]=0,s[8]=(y+x)*S,s[9]=(g-_)*S,s[10]=(1-(d+p))*S,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Us.set(s[0],s[1],s[2]).length(),a=Us.set(s[4],s[5],s[6]).length(),o=Us.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Tn.copy(this);let c=1/r,h=1/a,u=1/o;return Tn.elements[0]*=c,Tn.elements[1]*=c,Tn.elements[2]*=c,Tn.elements[4]*=h,Tn.elements[5]*=h,Tn.elements[6]*=h,Tn.elements[8]*=u,Tn.elements[9]*=u,Tn.elements[10]*=u,e.setFromRotationMatrix(Tn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Nn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),f,y;if(o===Nn)f=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Yr)f=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Nn){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),d=(e+t)*c,f=(n+s)*h,y,p;if(o===Nn)y=(a+r)*u,p=-2*u;else if(o===Yr)y=r*u,p=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=p,l[14]=-y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Us=new U,Tn=new fe,T0=new U(0,0,0),A0=new U(1,1,1),wi=new U,Qa=new U,an=new U,Xd=new fe,Yd=new yn,Bn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Vt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Vt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Vt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Xd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Xd,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Yd.setFromEuler(this),this.setFromQuaternion(Yd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Bn.DEFAULT_ORDER="XYZ";var Zs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},C0=0,jd=new U,ks=new yn,ni=new fe,to=new U,Or=new U,R0=new U,P0=new yn,Zd=new U(1,0,0),Jd=new U(0,1,0),Kd=new U(0,0,1),Qd={type:"added"},L0={type:"removed"},Ns={type:"childadded",child:null},ah={type:"childremoved",child:null},Ve=class i extends Fn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:C0++}),this.uuid=ai(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new U,e=new Bn,n=new yn,s=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new fe},normalMatrix:{value:new Ot}}),this.matrix=new fe,this.matrixWorld=new fe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ks.setFromAxisAngle(t,e),this.quaternion.multiply(ks),this}rotateOnWorldAxis(t,e){return ks.setFromAxisAngle(t,e),this.quaternion.premultiply(ks),this}rotateX(t){return this.rotateOnAxis(Zd,t)}rotateY(t){return this.rotateOnAxis(Jd,t)}rotateZ(t){return this.rotateOnAxis(Kd,t)}translateOnAxis(t,e){return jd.copy(t).applyQuaternion(this.quaternion),this.position.add(jd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Zd,t)}translateY(t){return this.translateOnAxis(Jd,t)}translateZ(t){return this.translateOnAxis(Kd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ni.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?to.copy(t):to.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Or.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ni.lookAt(Or,to,this.up):ni.lookAt(to,Or,this.up),this.quaternion.setFromRotationMatrix(ni),s&&(ni.extractRotation(s.matrixWorld),ks.setFromRotationMatrix(ni),this.quaternion.premultiply(ks.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Qd),Ns.child=t,this.dispatchEvent(Ns),Ns.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(L0),ah.child=t,this.dispatchEvent(ah),ah.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ni.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ni.multiply(t.parent.matrixWorld)),t.applyMatrix4(ni),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Qd),Ns.child=t,this.dispatchEvent(Ns),Ns.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Or,t,R0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Or,P0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),y=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),y.length>0&&(n.nodes=y)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Ve.DEFAULT_UP=new U(0,1,0);Ve.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var An=new U,ii=new U,oh=new U,si=new U,Fs=new U,Os=new U,tf=new U,lh=new U,ch=new U,hh=new U,uh=new xe,dh=new xe,fh=new xe,ri=class i{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),An.subVectors(t,e),s.cross(An);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){An.subVectors(s,e),ii.subVectors(n,e),oh.subVectors(t,e);let a=An.dot(An),o=An.dot(ii),l=An.dot(oh),c=ii.dot(ii),h=ii.dot(oh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,y=(a*h-o*l)*d;return r.set(1-f-y,y,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,si)===null?!1:si.x>=0&&si.y>=0&&si.x+si.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,si)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,si.x),l.addScaledVector(a,si.y),l.addScaledVector(o,si.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return uh.setScalar(0),dh.setScalar(0),fh.setScalar(0),uh.fromBufferAttribute(t,e),dh.fromBufferAttribute(t,n),fh.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(uh,r.x),a.addScaledVector(dh,r.y),a.addScaledVector(fh,r.z),a}static isFrontFacing(t,e,n,s){return An.subVectors(n,e),ii.subVectors(t,e),An.cross(ii).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return An.subVectors(this.c,this.b),ii.subVectors(this.a,this.b),An.cross(ii).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Fs.subVectors(s,n),Os.subVectors(r,n),lh.subVectors(t,n);let l=Fs.dot(lh),c=Os.dot(lh);if(l<=0&&c<=0)return e.copy(n);ch.subVectors(t,s);let h=Fs.dot(ch),u=Os.dot(ch);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Fs,a);hh.subVectors(t,r);let f=Fs.dot(hh),y=Os.dot(hh);if(y>=0&&f<=y)return e.copy(r);let p=f*c-l*y;if(p<=0&&c>=0&&y<=0)return o=c/(c-y),e.copy(n).addScaledVector(Os,o);let g=h*y-f*u;if(g<=0&&u-h>=0&&f-y>=0)return tf.subVectors(r,s),o=(u-h)/(u-h+(f-y)),e.copy(s).addScaledVector(tf,o);let m=1/(g+p+d);return a=p*m,o=d*m,e.copy(n).addScaledVector(Fs,a).addScaledVector(Os,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},hp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ei={h:0,s:0,l:0},eo={h:0,s:0,l:0};function ph(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Gt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,qt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,qt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=qt.workingColorSpace){if(t=Wh(t,1),e=Vt(e,0,1),n=Vt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ph(a,r,t+1/3),this.g=ph(a,r,t),this.b=ph(a,r,t-1/3)}return qt.colorSpaceToWorking(this,s),this}setStyle(t,e=Xe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Xe){let n=hp[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=oi(t.r),this.g=oi(t.g),this.b=oi(t.b),this}copyLinearToSRGB(t){return this.r=qs(t.r),this.g=qs(t.g),this.b=qs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Xe){return qt.workingToColorSpace(Be.copy(this),t),Math.round(Vt(Be.r*255,0,255))*65536+Math.round(Vt(Be.g*255,0,255))*256+Math.round(Vt(Be.b*255,0,255))}getHexString(t=Xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=qt.workingColorSpace){qt.workingToColorSpace(Be.copy(this),e);let n=Be.r,s=Be.g,r=Be.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=qt.workingColorSpace){return qt.workingToColorSpace(Be.copy(this),e),t.r=Be.r,t.g=Be.g,t.b=Be.b,t}getStyle(t=Xe){qt.workingToColorSpace(Be.copy(this),t);let e=Be.r,n=Be.g,s=Be.b;return t!==Xe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ei),this.setHSL(Ei.h+t,Ei.s+e,Ei.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ei),t.getHSL(eo);let n=Wr(Ei.h,eo.h,e),s=Wr(Ei.s,eo.s,e),r=Wr(Ei.l,eo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Be=new Gt;Gt.NAMES=hp;var I0=0,Hn=class extends Fn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:I0++}),this.uuid=ai(),this.name="",this.type="Material",this.blending=ts,this.side=li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mo,this.blendDst=So,this.blendEquation=Ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Gt(0,0,0),this.blendAlpha=0,this.depthFunc=es,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qi,this.stencilZFail=Qi,this.stencilZPass=Qi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ts&&(n.blending=this.blending),this.side!==li&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Mo&&(n.blendSrc=this.blendSrc),this.blendDst!==So&&(n.blendDst=this.blendDst),this.blendEquation!==Ci&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==es&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==wh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Qi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Qi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Qi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Ln=class extends Hn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bn,this.combine=Ih,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var we=new U,no=new At,D0=0,Ee=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:D0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ao,this.updateRanges=[],this.gpuType=$n,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)no.fromBufferAttribute(this,e),no.applyMatrix3(t),this.setXY(e,no.x,no.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Cn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ne(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Cn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Cn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Cn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Cn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ne(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),s=ne(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),s=ne(s,this.array),r=ne(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ao&&(t.usage=this.usage),t}};var Jr=class extends Ee{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Kr=class extends Ee{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Me=class extends Ee{constructor(t,e,n){super(new Float32Array(t),e,n)}},U0=0,pn=new fe,mh=new Ve,Bs=new U,on=new Pn,Br=new Pn,Ie=new U,ye=class i extends Fn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:U0++}),this.uuid=ai(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Xh(t)?Kr:Jr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ot().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return pn.makeRotationFromQuaternion(t),this.applyMatrix4(pn),this}rotateX(t){return pn.makeRotationX(t),this.applyMatrix4(pn),this}rotateY(t){return pn.makeRotationY(t),this.applyMatrix4(pn),this}rotateZ(t){return pn.makeRotationZ(t),this.applyMatrix4(pn),this}translate(t,e,n){return pn.makeTranslation(t,e,n),this.applyMatrix4(pn),this}scale(t,e,n){return pn.makeScale(t,e,n),this.applyMatrix4(pn),this}lookAt(t){return mh.lookAt(t),mh.updateMatrix(),this.applyMatrix4(mh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bs).negate(),this.translate(Bs.x,Bs.y,Bs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Me(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Pn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];on.setFromBufferAttribute(r),this.morphTargetsRelative?(Ie.addVectors(this.boundingBox.min,on.min),this.boundingBox.expandByPoint(Ie),Ie.addVectors(this.boundingBox.max,on.max),this.boundingBox.expandByPoint(Ie)):(this.boundingBox.expandByPoint(on.min),this.boundingBox.expandByPoint(on.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ri);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(on.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Br.setFromBufferAttribute(o),this.morphTargetsRelative?(Ie.addVectors(on.min,Br.min),on.expandByPoint(Ie),Ie.addVectors(on.max,Br.max),on.expandByPoint(Ie)):(on.expandByPoint(Br.min),on.expandByPoint(Br.max))}on.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ie.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ie));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ie.fromBufferAttribute(o,c),l&&(Bs.fromBufferAttribute(t,c),Ie.add(Bs)),s=Math.max(s,n.distanceToSquared(Ie))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ee(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<n.count;C++)o[C]=new U,l[C]=new U;let c=new U,h=new U,u=new U,d=new At,f=new At,y=new At,p=new U,g=new U;function m(C,E,M){c.fromBufferAttribute(n,C),h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,M),d.fromBufferAttribute(r,C),f.fromBufferAttribute(r,E),y.fromBufferAttribute(r,M),h.sub(c),u.sub(c),f.sub(d),y.sub(d);let R=1/(f.x*y.y-y.x*f.y);isFinite(R)&&(p.copy(h).multiplyScalar(y.y).addScaledVector(u,-f.y).multiplyScalar(R),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-y.x).multiplyScalar(R),o[C].add(p),o[E].add(p),o[M].add(p),l[C].add(g),l[E].add(g),l[M].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let C=0,E=_.length;C<E;++C){let M=_[C],R=M.start,P=M.count;for(let I=R,O=R+P;I<O;I+=3)m(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let x=new U,v=new U,w=new U,b=new U;function S(C){w.fromBufferAttribute(s,C),b.copy(w);let E=o[C];x.copy(E),x.sub(w.multiplyScalar(w.dot(E))).normalize(),v.crossVectors(b,E);let R=v.dot(l[C])<0?-1:1;a.setXYZW(C,x.x,x.y,x.z,R)}for(let C=0,E=_.length;C<E;++C){let M=_[C],R=M.start,P=M.count;for(let I=R,O=R+P;I<O;I+=3)S(t.getX(I+0)),S(t.getX(I+1)),S(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ee(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,u=new U;if(t)for(let d=0,f=t.count;d<f;d+=3){let y=t.getX(d+0),p=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,y),r.fromBufferAttribute(e,p),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,y),l.fromBufferAttribute(n,p),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(y,o.x,o.y,o.z),n.setXYZ(p,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ie.fromBufferAttribute(t,e),Ie.normalize(),t.setXYZ(e,Ie.x,Ie.y,Ie.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,y=0;for(let p=0,g=l.length;p<g;p++){o.isInterleavedBufferAttribute?f=l[p]*o.data.stride+o.offset:f=l[p]*h;for(let m=0;m<h;m++)d[y++]=c[f++]}return new Ee(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},ef=new fe,Ji=new ci,io=new Ri,nf=new U,so=new U,ro=new U,ao=new U,gh=new U,oo=new U,sf=new U,lo=new U,De=class extends Ve{constructor(t=new ye,e=new Ln){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){oo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(gh.fromBufferAttribute(u,t),a?oo.addScaledVector(gh,h):oo.addScaledVector(gh.sub(e),h))}e.add(oo)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),io.copy(n.boundingSphere),io.applyMatrix4(r),Ji.copy(t.ray).recast(t.near),!(io.containsPoint(Ji.origin)===!1&&(Ji.intersectSphere(io,nf)===null||Ji.origin.distanceToSquared(nf)>(t.far-t.near)**2))&&(ef.copy(r).invert(),Ji.copy(t.ray).applyMatrix4(ef),!(n.boundingBox!==null&&Ji.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ji)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,p=d.length;y<p;y++){let g=d[y],m=a[g.materialIndex],_=Math.max(g.start,f.start),x=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let v=_,w=x;v<w;v+=3){let b=o.getX(v),S=o.getX(v+1),C=o.getX(v+2);s=co(this,m,t,n,c,h,u,b,S,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let y=Math.max(0,f.start),p=Math.min(o.count,f.start+f.count);for(let g=y,m=p;g<m;g+=3){let _=o.getX(g),x=o.getX(g+1),v=o.getX(g+2);s=co(this,a,t,n,c,h,u,_,x,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let y=0,p=d.length;y<p;y++){let g=d[y],m=a[g.materialIndex],_=Math.max(g.start,f.start),x=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let v=_,w=x;v<w;v+=3){let b=v,S=v+1,C=v+2;s=co(this,m,t,n,c,h,u,b,S,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let y=Math.max(0,f.start),p=Math.min(l.count,f.start+f.count);for(let g=y,m=p;g<m;g+=3){let _=g,x=g+1,v=g+2;s=co(this,a,t,n,c,h,u,_,x,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function k0(i,t,e,n,s,r,a,o){let l;if(t.side===Ye?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===li,o),l===null)return null;lo.copy(o),lo.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(lo);return c<e.near||c>e.far?null:{distance:c,point:lo.clone(),object:i}}function co(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,so),i.getVertexPosition(l,ro),i.getVertexPosition(c,ao);let h=k0(i,t,e,n,so,ro,ao,sf);if(h){let u=new U;ri.getBarycoord(sf,so,ro,ao,u),s&&(h.uv=ri.getInterpolatedAttribute(s,o,l,c,u,new At)),r&&(h.uv1=ri.getInterpolatedAttribute(r,o,l,c,u,new At)),a&&(h.normal=ri.getInterpolatedAttribute(a,o,l,c,u,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new U,materialIndex:0};ri.getNormal(so,ro,ao,d.normal),h.face=d,h.barycoord=u}return h}var Pi=class i extends ye{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;y("z","y","x",-1,-1,n,e,t,a,r,0),y("z","y","x",1,-1,n,e,-t,a,r,1),y("x","z","y",1,1,t,n,e,s,a,2),y("x","z","y",1,-1,t,n,-e,s,a,3),y("x","y","z",1,-1,t,e,n,s,r,4),y("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Me(c,3)),this.setAttribute("normal",new Me(h,3)),this.setAttribute("uv",new Me(u,2));function y(p,g,m,_,x,v,w,b,S,C,E){let M=v/S,R=w/C,P=v/2,I=w/2,O=b/2,G=S+1,z=C+1,tt=0,$=0,ot=new U;for(let dt=0;dt<z;dt++){let Et=dt*R-I;for(let $t=0;$t<G;$t++){let re=$t*M-P;ot[p]=re*_,ot[g]=Et*x,ot[m]=O,c.push(ot.x,ot.y,ot.z),ot[p]=0,ot[g]=0,ot[m]=b>0?1:-1,h.push(ot.x,ot.y,ot.z),u.push($t/S),u.push(1-dt/C),tt+=1}}for(let dt=0;dt<C;dt++)for(let Et=0;Et<S;Et++){let $t=d+Et+G*dt,re=d+Et+G*(dt+1),X=d+(Et+1)+G*(dt+1),it=d+(Et+1)+G*dt;l.push($t,re,it),l.push(re,X,it),$+=6}o.addGroup(f,$,E),f+=$,d+=tt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function cs(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ge(i){let t={};for(let e=0;e<i.length;e++){let n=cs(i[e]);for(let s in n)t[s]=n[s]}return t}function N0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Yh(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:qt.workingColorSpace}var up={clone:cs,merge:Ge},F0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,O0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,In=class extends Hn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=F0,this.fragmentShader=O0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=cs(t.uniforms),this.uniformsGroups=N0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Qr=class extends Ve{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new fe,this.projectionMatrix=new fe,this.projectionMatrixInverse=new fe,this.coordinateSystem=Nn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ti=new U,rf=new At,af=new At,He=class extends Qr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ys*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan($r*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ys*2*Math.atan(Math.tan($r*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ti.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ti.x,Ti.y).multiplyScalar(-t/Ti.z),Ti.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ti.x,Ti.y).multiplyScalar(-t/Ti.z)}getViewSize(t,e){return this.getViewBounds(t,rf,af),e.subVectors(af,rf)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan($r*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Hs=-90,zs=1,Lo=class extends Ve{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new He(Hs,zs,t,e);s.layers=this.layers,this.add(s);let r=new He(Hs,zs,t,e);r.layers=this.layers,this.add(r);let a=new He(Hs,zs,t,e);a.layers=this.layers,this.add(a);let o=new He(Hs,zs,t,e);o.layers=this.layers,this.add(o);let l=new He(Hs,zs,t,e);l.layers=this.layers,this.add(l);let c=new He(Hs,zs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Nn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Yr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),y=t.xr.enabled;t.xr.enabled=!1;let p=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=p,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},ta=class extends Je{constructor(t=[],e=os,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Io=class extends On{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new ta(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Pi(5,5,5),r=new In({name:"CubemapFromEquirect",uniforms:cs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ye,blending:ui});r.uniforms.tEquirect.value=e;let a=new De(s,r),o=e.minFilter;return e.minFilter===Fi&&(e.minFilter=Rn),new Lo(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},mn=class extends Ve{constructor(){super(),this.isGroup=!0,this.type="Group"}},B0={type:"move"},Js=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new mn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new mn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new mn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let p of t.hand.values()){let g=e.getJointPose(p,n),m=this._getHandJoint(c,p);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,y=.005;c.inputState.pinching&&d>f+y?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-y&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(B0)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new mn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}};var ea=class extends Ve{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Bn,this.environmentIntensity=1,this.environmentRotation=new Bn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Do=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ao,this.updateRanges=[],this.version=0,this.uuid=ai()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ai()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ai()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},qe=new U,na=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix4(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyNormalMatrix(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.transformDirection(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Cn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ne(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ne(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Cn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Cn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Cn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Cn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),s=ne(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ne(e,this.array),n=ne(n,this.array),s=ne(s,this.array),r=ne(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Ee(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ks=class extends Hn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Gt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Vs,Hr=new U,Gs=new U,$s=new U,Ws=new At,zr=new At,dp=new fe,ho=new U,Vr=new U,uo=new U,of=new At,yh=new At,lf=new At,ia=class extends Ve{constructor(t=new Ks){if(super(),this.isSprite=!0,this.type="Sprite",Vs===void 0){Vs=new ye;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Do(e,5);Vs.setIndex([0,1,2,0,2,3]),Vs.setAttribute("position",new na(n,3,0,!1)),Vs.setAttribute("uv",new na(n,2,3,!1))}this.geometry=Vs,this.material=t,this.center=new At(.5,.5),this.count=1}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Gs.setFromMatrixScale(this.matrixWorld),dp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),$s.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Gs.multiplyScalar(-$s.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;fo(ho.set(-.5,-.5,0),$s,a,Gs,s,r),fo(Vr.set(.5,-.5,0),$s,a,Gs,s,r),fo(uo.set(.5,.5,0),$s,a,Gs,s,r),of.set(0,0),yh.set(1,0),lf.set(1,1);let o=t.ray.intersectTriangle(ho,Vr,uo,!1,Hr);if(o===null&&(fo(Vr.set(-.5,.5,0),$s,a,Gs,s,r),yh.set(0,1),o=t.ray.intersectTriangle(ho,uo,Vr,!1,Hr),o===null))return;let l=t.ray.origin.distanceTo(Hr);l<t.near||l>t.far||e.push({distance:l,point:Hr.clone(),uv:ri.getInterpolation(Hr,ho,Vr,uo,of,yh,lf,new At),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function fo(i,t,e,n,s,r){Ws.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(zr.x=r*Ws.x-s*Ws.y,zr.y=s*Ws.x+r*Ws.y):zr.copy(Ws),i.copy(t),i.x+=zr.x,i.y+=zr.y,i.applyMatrix4(dp)}var vh=new U,H0=new U,z0=new Ot,ze=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=vh.subVectors(n,e).cross(H0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(vh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||z0.getNormalMatrix(t),s=this.coplanarPoint(vh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ki=new Ri,po=new U,sa=class{constructor(t=new ze,e=new ze,n=new ze,s=new ze,r=new ze,a=new ze){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Nn){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],y=s[9],p=s[10],g=s[11],m=s[12],_=s[13],x=s[14],v=s[15];if(n[0].setComponents(l-r,d-c,g-f,v-m).normalize(),n[1].setComponents(l+r,d+c,g+f,v+m).normalize(),n[2].setComponents(l+a,d+h,g+y,v+_).normalize(),n[3].setComponents(l-a,d-h,g-y,v-_).normalize(),n[4].setComponents(l-o,d-u,g-p,v-x).normalize(),e===Nn)n[5].setComponents(l+o,d+u,g+p,v+x).normalize();else if(e===Yr)n[5].setComponents(o,u,p,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ki.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ki.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ki)}intersectsSprite(t){return Ki.center.set(0,0,0),Ki.radius=.7071067811865476,Ki.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ki)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(po.x=s.normal.x>0?t.max.x:t.min.x,po.y=s.normal.y>0?t.max.y:t.min.y,po.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(po)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var zn=class extends Hn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Gt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Uo=new U,ko=new U,cf=new fe,Gr=new ci,mo=new Ri,xh=new U,hf=new U,ss=class extends Ve{constructor(t=new ye,e=new zn){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Uo.fromBufferAttribute(e,s-1),ko.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Uo.distanceTo(ko);t.setAttribute("lineDistance",new Me(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),mo.copy(n.boundingSphere),mo.applyMatrix4(s),mo.radius+=r,t.ray.intersectsSphere(mo)===!1)return;cf.copy(s).invert(),Gr.copy(t.ray).applyMatrix4(cf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),y=Math.min(h.count,a.start+a.count);for(let p=f,g=y-1;p<g;p+=c){let m=h.getX(p),_=h.getX(p+1),x=go(this,t,Gr,l,m,_,p);x&&e.push(x)}if(this.isLineLoop){let p=h.getX(y-1),g=h.getX(f),m=go(this,t,Gr,l,p,g,y-1);m&&e.push(m)}}else{let f=Math.max(0,a.start),y=Math.min(d.count,a.start+a.count);for(let p=f,g=y-1;p<g;p+=c){let m=go(this,t,Gr,l,p,p+1,p);m&&e.push(m)}if(this.isLineLoop){let p=go(this,t,Gr,l,y-1,f,y-1);p&&e.push(p)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function go(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(Uo.fromBufferAttribute(o,s),ko.fromBufferAttribute(o,r),e.distanceSqToSegment(Uo,ko,xh,hf)>n)return;xh.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(xh);if(!(c<t.near||c>t.far))return{distance:c,point:hf.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var uf=new U,df=new U,Li=class extends ss{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)uf.fromBufferAttribute(e,s),df.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+uf.distanceTo(df);t.setAttribute("lineDistance",new Me(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var hi=class extends Hn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Gt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ff=new fe,Eh=new ci,yo=new Ri,vo=new U,Ii=class extends Ve{constructor(t=new ye,e=new hi){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),yo.copy(n.boundingSphere),yo.applyMatrix4(s),yo.radius+=r,t.ray.intersectsSphere(yo)===!1)return;ff.copy(s).invert(),Eh.copy(t.ray).applyMatrix4(ff);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let y=d,p=f;y<p;y++){let g=c.getX(y);vo.fromBufferAttribute(u,g),pf(vo,g,l,s,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let y=d,p=f;y<p;y++)vo.fromBufferAttribute(u,y),pf(vo,y,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function pf(i,t,e,n,s,r,a){let o=Eh.distanceSqToPoint(i);if(o<e){let l=new U;Eh.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Qs=class extends Je{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ra=class extends Je{constructor(t,e,n=Oi,s,r,a,o=gn,l=gn,c,h=Xs,u=1){if(h!==Xs&&h!==ar)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new js(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}};var No=class i extends ye{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],y=0,p=[],g=n/2,m=0;_(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new Me(u,3)),this.setAttribute("normal",new Me(d,3)),this.setAttribute("uv",new Me(f,2));function _(){let v=new U,w=new U,b=0,S=(e-t)/n;for(let C=0;C<=r;C++){let E=[],M=C/r,R=M*(e-t)+t;for(let P=0;P<=s;P++){let I=P/s,O=I*l+o,G=Math.sin(O),z=Math.cos(O);w.x=R*G,w.y=-M*n+g,w.z=R*z,u.push(w.x,w.y,w.z),v.set(G,S,z).normalize(),d.push(v.x,v.y,v.z),f.push(I,1-M),E.push(y++)}p.push(E)}for(let C=0;C<s;C++)for(let E=0;E<r;E++){let M=p[E][C],R=p[E+1][C],P=p[E+1][C+1],I=p[E][C+1];(t>0||E!==0)&&(h.push(M,R,I),b+=3),(e>0||E!==r-1)&&(h.push(R,P,I),b+=3)}c.addGroup(m,b,0),m+=b}function x(v){let w=y,b=new At,S=new U,C=0,E=v===!0?t:e,M=v===!0?1:-1;for(let P=1;P<=s;P++)u.push(0,g*M,0),d.push(0,M,0),f.push(.5,.5),y++;let R=y;for(let P=0;P<=s;P++){let O=P/s*l+o,G=Math.cos(O),z=Math.sin(O);S.x=E*z,S.y=g*M,S.z=E*G,u.push(S.x,S.y,S.z),d.push(0,M,0),b.x=G*.5+.5,b.y=z*.5*M+.5,f.push(b.x,b.y),y++}for(let P=0;P<s;P++){let I=w+P,O=R+P;v===!0?h.push(O,O+1,I):h.push(O+1,O,I),C+=3}c.addGroup(m,C,v===!0?1:2),m+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},rs=class i extends No{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var aa=class i extends ye{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,f=[],y=[],p=[],g=[];for(let m=0;m<h;m++){let _=m*d-a;for(let x=0;x<c;x++){let v=x*u-r;y.push(v,-_,0),p.push(0,0,1),g.push(x/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let _=0;_<o;_++){let x=_+c*m,v=_+c*(m+1),w=_+1+c*(m+1),b=_+1+c*m;f.push(x,v,b),f.push(v,w,b)}this.setIndex(f),this.setAttribute("position",new Me(y,3)),this.setAttribute("normal",new Me(p,3)),this.setAttribute("uv",new Me(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},oa=class i extends ye{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=t,d=(e-t)/s,f=new U,y=new At;for(let p=0;p<=s;p++){for(let g=0;g<=n;g++){let m=r+g/n*a;f.x=u*Math.cos(m),f.y=u*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),y.x=(f.x/e+1)/2,y.y=(f.y/e+1)/2,h.push(y.x,y.y)}u+=d}for(let p=0;p<s;p++){let g=p*(n+1);for(let m=0;m<n;m++){let _=m+g,x=_,v=_+n+1,w=_+n+2,b=_+1;o.push(x,v,b),o.push(v,w,b)}}this.setIndex(o),this.setAttribute("position",new Me(l,3)),this.setAttribute("normal",new Me(c,3)),this.setAttribute("uv",new Me(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Fo=class extends Hn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=jf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Oo=class extends Hn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};var la=class extends zn{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function xo(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function V0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var as=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Bo=class extends as{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_h,endingEnd:_h}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Mh:r=t,o=2*e-n;break;case Sh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Mh:a=t,l=2*n-e;break;case Sh:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,y=(n-e)/(s-e),p=y*y,g=p*y,m=-d*g+2*d*p-d*y,_=(1+d)*g+(-1.5-2*d)*p+(-.5+d)*y+1,x=(-1-f)*g+(1.5+f)*p+.5*y,v=f*g-f*p;for(let w=0;w!==o;++w)r[w]=m*a[h+w]+_*a[c+w]+x*a[l+w]+v*a[u+w];return r}},Ho=class extends as{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},zo=class extends as{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ln=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=xo(e,this.TimeBufferType),this.values=xo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:xo(t.times,Array),values:xo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new zo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ho(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Bo(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case qr:e=this.InterpolantFactoryMethodDiscrete;break;case To:e=this.InterpolantFactoryMethodLinear;break;case _o:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return qr;case this.InterpolantFactoryMethodLinear:return To;case this.InterpolantFactoryMethodSmooth:return _o}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&V0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===_o,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let y=0;y!==n;++y){let p=e[u+y];if(p!==e[d+y]||p!==e[f+y]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};ln.prototype.ValueTypeName="";ln.prototype.TimeBufferType=Float32Array;ln.prototype.ValueBufferType=Float32Array;ln.prototype.DefaultInterpolation=To;var Di=class extends ln{constructor(t,e,n){super(t,e,n)}};Di.prototype.ValueTypeName="bool";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=qr;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Vo=class extends ln{constructor(t,e,n,s){super(t,e,n,s)}};Vo.prototype.ValueTypeName="color";var Go=class extends ln{constructor(t,e,n,s){super(t,e,n,s)}};Go.prototype.ValueTypeName="number";var $o=class extends as{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)yn.slerpFlat(r,0,a,c-o,a,c,l);return r}},ca=class extends ln{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new $o(this.times,this.values,this.getValueSize(),t)}};ca.prototype.ValueTypeName="quaternion";ca.prototype.InterpolantFactoryMethodSmooth=void 0;var Ui=class extends ln{constructor(t,e,n){super(t,e,n)}};Ui.prototype.ValueTypeName="string";Ui.prototype.ValueBufferType=Array;Ui.prototype.DefaultInterpolation=qr;Ui.prototype.InterpolantFactoryMethodLinear=void 0;Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Wo=class extends ln{constructor(t,e,n,s){super(t,e,n,s)}};Wo.prototype.ValueTypeName="vector";var qo=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],y=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return y}return null}}},fp=new qo,Xo=class{constructor(t){this.manager=t!==void 0?t:fp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Xo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yo=class extends Qr{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var jo=class extends He{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var jh="\\[\\]\\.:\\/",G0=new RegExp("["+jh+"]","g"),Zh="[^"+jh+"]",$0="[^"+jh.replace("\\.","")+"]",W0=/((?:WC+[\/:])*)/.source.replace("WC",Zh),q0=/(WCOD+)?/.source.replace("WCOD",$0),X0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zh),Y0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zh),j0=new RegExp("^"+W0+q0+X0+Y0+"$"),Z0=["material","materials","bones","map"],Th=class{constructor(t,e,n){let s=n||he.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},he=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(G0,"")}static parseTrackName(t){let e=j0.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Z0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};he.Composite=Th;he.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};he.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};he.prototype.GetterByBindingType=[he.prototype._getValue_direct,he.prototype._getValue_array,he.prototype._getValue_arrayElement,he.prototype._getValue_toArray];he.prototype.SetterByBindingTypeAndVersioning=[[he.prototype._setValue_direct,he.prototype._setValue_direct_setNeedsUpdate,he.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[he.prototype._setValue_array,he.prototype._setValue_array_setNeedsUpdate,he.prototype._setValue_array_setMatrixWorldNeedsUpdate],[he.prototype._setValue_arrayElement,he.prototype._setValue_arrayElement_setNeedsUpdate,he.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[he.prototype._setValue_fromArray,he.prototype._setValue_fromArray_setNeedsUpdate,he.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var bS=new Float32Array(1);var mf=new fe,tr=class{constructor(t,e,n=0,s=1/0){this.ray=new ci(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Zs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return mf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(mf),this}intersectObject(t,e=!0,n=[]){return Ah(t,this,n,e),n.sort(gf),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Ah(t[s],this,n,e);return n.sort(gf),n}};function gf(i,t){return i.distance-t.distance}function Ah(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Ah(r[a],t,e,!0)}}var er=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Vt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Vt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var ha=class extends Li{constructor(t=10,e=10,n=4473924,s=8947848){n=new Gt(n),s=new Gt(s);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let d=0,f=0,y=-o;d<=e;d++,y+=a){l.push(-o,0,y,o,0,y),l.push(y,0,-o,y,0,o);let p=d===r?n:s;p.toArray(c,f),f+=3,p.toArray(c,f),f+=3,p.toArray(c,f),f+=3,p.toArray(c,f),f+=3}let h=new ye;h.setAttribute("position",new Me(l,3)),h.setAttribute("color",new Me(c,3));let u=new zn({vertexColors:!0,toneMapped:!1});super(h,u),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}};var yf=new U,bo,bh,ua=class extends Ve{constructor(t=new U(0,0,1),e=new U(0,0,0),n=1,s=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",bo===void 0&&(bo=new ye,bo.setAttribute("position",new Me([0,0,0,0,1,0],3)),bh=new rs(.5,1,5,1),bh.translate(0,-.5,0)),this.position.copy(e),this.line=new ss(bo,new zn({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new De(bh,new Ln({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{yf.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(yf,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};var da=class extends Fn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function Jh(i,t,e,n){let s=J0(n);switch(e){case Fh:return i*t;case Bh:return i*t/s.components*s.byteLength;case hl:return i*t/s.components*s.byteLength;case Hh:return i*t*2/s.components*s.byteLength;case ul:return i*t*2/s.components*s.byteLength;case Oh:return i*t*3/s.components*s.byteLength;case xn:return i*t*4/s.components*s.byteLength;case dl:return i*t*4/s.components*s.byteLength;case ma:case ga:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ya:case va:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case pl:case gl:return Math.max(i,16)*Math.max(t,8)/4;case fl:case ml:return Math.max(i,8)*Math.max(t,8)/2;case yl:case vl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case xl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case bl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case _l:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ml:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Sl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case wl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case El:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Tl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Al:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Cl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Rl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Pl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Il:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Dl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case xa:case Ul:case kl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case zh:case Nl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Fl:case Ol:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function J0(i){switch(i){case Gn:case Uh:return{byteLength:1,components:1};case ir:case kh:case sr:return{byteLength:2,components:1};case ll:case cl:return{byteLength:2,components:4};case Oi:case ol:case $n:return{byteLength:4,components:1};case Nh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Zo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Zo);function Fp(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function K0(i){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,y)=>f.start-y.start);let d=0;for(let f=1;f<u.length;f++){let y=u[d],p=u[f];p.start<=y.start+y.count+1?y.count=Math.max(y.count,p.start+p.count-y.start):(++d,u[d]=p)}u.length=d+1;for(let f=0,y=u.length;f<y;f++){let p=u[f];i.bufferSubData(c,p.start*h.BYTES_PER_ELEMENT,h,p.start,p.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Q0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ty=`#ifdef USE_ALPHAHASH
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
#endif`,ey=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ny=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,iy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,sy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ry=`#ifdef USE_AOMAP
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
#endif`,ay=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,oy=`#ifdef USE_BATCHING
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
#endif`,ly=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cy=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hy=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,uy=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,dy=`#ifdef USE_IRIDESCENCE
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
#endif`,fy=`#ifdef USE_BUMPMAP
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
#endif`,py=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,my=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,yy=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vy=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,xy=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,by=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,_y=`#if defined( USE_COLOR_ALPHA )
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
#endif`,My=`#define PI 3.141592653589793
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
} // validated`,Sy=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,wy=`vec3 transformedNormal = objectNormal;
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
#endif`,Ey=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ty=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ay=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Cy=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ry="gl_FragColor = linearToOutputTexel( gl_FragColor );",Py=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ly=`#ifdef USE_ENVMAP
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
#endif`,Iy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Dy=`#ifdef USE_ENVMAP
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
#endif`,Uy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ky=`#ifdef USE_ENVMAP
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
#endif`,Ny=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Fy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Oy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,By=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Hy=`#ifdef USE_GRADIENTMAP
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
}`,zy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$y=`uniform bool receiveShadow;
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
#endif`,Wy=`#ifdef USE_ENVMAP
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
#endif`,qy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Yy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zy=`PhysicalMaterial material;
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
#endif`,Jy=`struct PhysicalMaterial {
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
}`,Ky=`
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
#endif`,Qy=`#if defined( RE_IndirectDiffuse )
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
#endif`,tv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ev=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,nv=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,iv=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sv=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,rv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,av=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ov=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,lv=`#if defined( USE_POINTS_UV )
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
#endif`,cv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,uv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,dv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,fv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pv=`#ifdef USE_MORPHTARGETS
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
#endif`,mv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,yv=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,vv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,_v=`#ifdef USE_NORMALMAP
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
#endif`,Mv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Sv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ev=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Tv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Av=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Cv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Lv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Iv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Uv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,kv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Nv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Fv=`float getShadowMask() {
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
}`,Ov=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bv=`#ifdef USE_SKINNING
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
#endif`,Hv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,zv=`#ifdef USE_SKINNING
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
#endif`,Vv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$v=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Wv=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qv=`#ifdef USE_TRANSMISSION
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
#endif`,Xv=`#ifdef USE_TRANSMISSION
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
#endif`,Yv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,jv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Zv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Kv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qv=`uniform sampler2D t2D;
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
}`,tx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ex=`#ifdef ENVMAP_TYPE_CUBE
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
}`,nx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ix=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sx=`#include <common>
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
}`,rx=`#if DEPTH_PACKING == 3200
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
}`,ax=`#define DISTANCE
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
}`,ox=`#define DISTANCE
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
}`,lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,cx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hx=`uniform float scale;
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
}`,ux=`uniform vec3 diffuse;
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
}`,dx=`#include <common>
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
}`,fx=`uniform vec3 diffuse;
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
}`,px=`#define LAMBERT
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
}`,mx=`#define LAMBERT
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
}`,gx=`#define MATCAP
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
}`,yx=`#define MATCAP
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
}`,vx=`#define NORMAL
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
}`,xx=`#define NORMAL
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
}`,bx=`#define PHONG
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
}`,_x=`#define PHONG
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
}`,Mx=`#define STANDARD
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
}`,Sx=`#define STANDARD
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
}`,wx=`#define TOON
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
}`,Ex=`#define TOON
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
}`,Tx=`uniform float size;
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
}`,Ax=`uniform vec3 diffuse;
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
}`,Cx=`#include <common>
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
}`,Rx=`uniform vec3 color;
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
}`,Px=`uniform float rotation;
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
}`,Lx=`uniform vec3 diffuse;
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
}`,zt={alphahash_fragment:Q0,alphahash_pars_fragment:ty,alphamap_fragment:ey,alphamap_pars_fragment:ny,alphatest_fragment:iy,alphatest_pars_fragment:sy,aomap_fragment:ry,aomap_pars_fragment:ay,batching_pars_vertex:oy,batching_vertex:ly,begin_vertex:cy,beginnormal_vertex:hy,bsdfs:uy,iridescence_fragment:dy,bumpmap_pars_fragment:fy,clipping_planes_fragment:py,clipping_planes_pars_fragment:my,clipping_planes_pars_vertex:gy,clipping_planes_vertex:yy,color_fragment:vy,color_pars_fragment:xy,color_pars_vertex:by,color_vertex:_y,common:My,cube_uv_reflection_fragment:Sy,defaultnormal_vertex:wy,displacementmap_pars_vertex:Ey,displacementmap_vertex:Ty,emissivemap_fragment:Ay,emissivemap_pars_fragment:Cy,colorspace_fragment:Ry,colorspace_pars_fragment:Py,envmap_fragment:Ly,envmap_common_pars_fragment:Iy,envmap_pars_fragment:Dy,envmap_pars_vertex:Uy,envmap_physical_pars_fragment:Wy,envmap_vertex:ky,fog_vertex:Ny,fog_pars_vertex:Fy,fog_fragment:Oy,fog_pars_fragment:By,gradientmap_pars_fragment:Hy,lightmap_pars_fragment:zy,lights_lambert_fragment:Vy,lights_lambert_pars_fragment:Gy,lights_pars_begin:$y,lights_toon_fragment:qy,lights_toon_pars_fragment:Xy,lights_phong_fragment:Yy,lights_phong_pars_fragment:jy,lights_physical_fragment:Zy,lights_physical_pars_fragment:Jy,lights_fragment_begin:Ky,lights_fragment_maps:Qy,lights_fragment_end:tv,logdepthbuf_fragment:ev,logdepthbuf_pars_fragment:nv,logdepthbuf_pars_vertex:iv,logdepthbuf_vertex:sv,map_fragment:rv,map_pars_fragment:av,map_particle_fragment:ov,map_particle_pars_fragment:lv,metalnessmap_fragment:cv,metalnessmap_pars_fragment:hv,morphinstance_vertex:uv,morphcolor_vertex:dv,morphnormal_vertex:fv,morphtarget_pars_vertex:pv,morphtarget_vertex:mv,normal_fragment_begin:gv,normal_fragment_maps:yv,normal_pars_fragment:vv,normal_pars_vertex:xv,normal_vertex:bv,normalmap_pars_fragment:_v,clearcoat_normal_fragment_begin:Mv,clearcoat_normal_fragment_maps:Sv,clearcoat_pars_fragment:wv,iridescence_pars_fragment:Ev,opaque_fragment:Tv,packing:Av,premultiplied_alpha_fragment:Cv,project_vertex:Rv,dithering_fragment:Pv,dithering_pars_fragment:Lv,roughnessmap_fragment:Iv,roughnessmap_pars_fragment:Dv,shadowmap_pars_fragment:Uv,shadowmap_pars_vertex:kv,shadowmap_vertex:Nv,shadowmask_pars_fragment:Fv,skinbase_vertex:Ov,skinning_pars_vertex:Bv,skinning_vertex:Hv,skinnormal_vertex:zv,specularmap_fragment:Vv,specularmap_pars_fragment:Gv,tonemapping_fragment:$v,tonemapping_pars_fragment:Wv,transmission_fragment:qv,transmission_pars_fragment:Xv,uv_pars_fragment:Yv,uv_pars_vertex:jv,uv_vertex:Zv,worldpos_vertex:Jv,background_vert:Kv,background_frag:Qv,backgroundCube_vert:tx,backgroundCube_frag:ex,cube_vert:nx,cube_frag:ix,depth_vert:sx,depth_frag:rx,distanceRGBA_vert:ax,distanceRGBA_frag:ox,equirect_vert:lx,equirect_frag:cx,linedashed_vert:hx,linedashed_frag:ux,meshbasic_vert:dx,meshbasic_frag:fx,meshlambert_vert:px,meshlambert_frag:mx,meshmatcap_vert:gx,meshmatcap_frag:yx,meshnormal_vert:vx,meshnormal_frag:xx,meshphong_vert:bx,meshphong_frag:_x,meshphysical_vert:Mx,meshphysical_frag:Sx,meshtoon_vert:wx,meshtoon_frag:Ex,points_vert:Tx,points_frag:Ax,shadow_vert:Cx,shadow_frag:Rx,sprite_vert:Px,sprite_frag:Lx},rt={common:{diffuse:{value:new Gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ot}},envmap:{envMap:{value:null},envMapRotation:{value:new Ot},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ot},normalScale:{value:new At(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Gt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0},uvTransform:{value:new Ot}},sprite:{diffuse:{value:new Gt(16777215)},opacity:{value:1},center:{value:new At(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}}},Wn={basic:{uniforms:Ge([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:Ge([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:Ge([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)},specular:{value:new Gt(1118481)},shininess:{value:30}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:Ge([rt.common,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.roughnessmap,rt.metalnessmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:Ge([rt.common,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.gradientmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:Ge([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:Ge([rt.points,rt.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:Ge([rt.common,rt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:Ge([rt.common,rt.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:Ge([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:Ge([rt.sprite,rt.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ot}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distanceRGBA:{uniforms:Ge([rt.common,rt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distanceRGBA_vert,fragmentShader:zt.distanceRGBA_frag},shadow:{uniforms:Ge([rt.lights,rt.fog,{color:{value:new Gt(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};Wn.physical={uniforms:Ge([Wn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ot},clearcoatNormalScale:{value:new At(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ot},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ot},sheen:{value:0},sheenColor:{value:new Gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ot},transmissionSamplerSize:{value:new At},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ot},attenuationDistance:{value:0},attenuationColor:{value:new Gt(0)},specularColor:{value:new Gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ot},anisotropyVector:{value:new At},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ot}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};var Bl={r:0,b:0,g:0},hs=new Bn,Ix=new fe;function Dx(i,t,e,n,s,r,a){let o=new Gt(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function y(x){let v=x.isScene===!0?x.background:null;return v&&v.isTexture&&(v=(x.backgroundBlurriness>0?e:t).get(v)),v}function p(x){let v=!1,w=y(x);w===null?m(o,l):w&&w.isColor&&(m(w,1),v=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(x,v){let w=y(v);w&&(w.isCubeTexture||w.mapping===fa)?(h===void 0&&(h=new De(new Pi(1,1,1),new In({name:"BackgroundCubeMaterial",uniforms:cs(Wn.backgroundCube.uniforms),vertexShader:Wn.backgroundCube.vertexShader,fragmentShader:Wn.backgroundCube.fragmentShader,side:Ye,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(b,S,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),hs.copy(v.backgroundRotation),hs.x*=-1,hs.y*=-1,hs.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(hs.y*=-1,hs.z*=-1),h.material.uniforms.envMap.value=w,h.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ix.makeRotationFromEuler(hs)),h.material.toneMapped=qt.getTransfer(w.colorSpace)!==ie,(u!==w||d!==w.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=w,d=w.version,f=i.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new De(new aa(2,2),new In({name:"BackgroundMaterial",uniforms:cs(Wn.background.uniforms),vertexShader:Wn.background.vertexShader,fragmentShader:Wn.background.fragmentShader,side:li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=qt.getTransfer(w.colorSpace)!==ie,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||d!==w.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=w,d=w.version,f=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function m(x,v){x.getRGB(Bl,Yh(i)),n.buffers.color.setClear(Bl.r,Bl.g,Bl.b,v,a)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,v=1){o.set(x),l=v,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,m(o,l)},render:p,addToRenderList:g,dispose:_}}function Ux(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(M,R,P,I,O){let G=!1,z=u(I,P,R);r!==z&&(r=z,c(r.object)),G=f(M,I,P,O),G&&y(M,I,P,O),O!==null&&t.update(O,i.ELEMENT_ARRAY_BUFFER),(G||a)&&(a=!1,v(M,R,P,I),O!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,R,P){let I=P.wireframe===!0,O=n[M.id];O===void 0&&(O={},n[M.id]=O);let G=O[R.id];G===void 0&&(G={},O[R.id]=G);let z=G[I];return z===void 0&&(z=d(l()),G[I]=z),z}function d(M){let R=[],P=[],I=[];for(let O=0;O<e;O++)R[O]=0,P[O]=0,I[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:P,attributeDivisors:I,object:M,attributes:{},index:null}}function f(M,R,P,I){let O=r.attributes,G=R.attributes,z=0,tt=P.getAttributes();for(let $ in tt)if(tt[$].location>=0){let dt=O[$],Et=G[$];if(Et===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(Et=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(Et=M.instanceColor)),dt===void 0||dt.attribute!==Et||Et&&dt.data!==Et.data)return!0;z++}return r.attributesNum!==z||r.index!==I}function y(M,R,P,I){let O={},G=R.attributes,z=0,tt=P.getAttributes();for(let $ in tt)if(tt[$].location>=0){let dt=G[$];dt===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(dt=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(dt=M.instanceColor));let Et={};Et.attribute=dt,dt&&dt.data&&(Et.data=dt.data),O[$]=Et,z++}r.attributes=O,r.attributesNum=z,r.index=I}function p(){let M=r.newAttributes;for(let R=0,P=M.length;R<P;R++)M[R]=0}function g(M){m(M,0)}function m(M,R){let P=r.newAttributes,I=r.enabledAttributes,O=r.attributeDivisors;P[M]=1,I[M]===0&&(i.enableVertexAttribArray(M),I[M]=1),O[M]!==R&&(i.vertexAttribDivisor(M,R),O[M]=R)}function _(){let M=r.newAttributes,R=r.enabledAttributes;for(let P=0,I=R.length;P<I;P++)R[P]!==M[P]&&(i.disableVertexAttribArray(P),R[P]=0)}function x(M,R,P,I,O,G,z){z===!0?i.vertexAttribIPointer(M,R,P,O,G):i.vertexAttribPointer(M,R,P,I,O,G)}function v(M,R,P,I){p();let O=I.attributes,G=P.getAttributes(),z=R.defaultAttributeValues;for(let tt in G){let $=G[tt];if($.location>=0){let ot=O[tt];if(ot===void 0&&(tt==="instanceMatrix"&&M.instanceMatrix&&(ot=M.instanceMatrix),tt==="instanceColor"&&M.instanceColor&&(ot=M.instanceColor)),ot!==void 0){let dt=ot.normalized,Et=ot.itemSize,$t=t.get(ot);if($t===void 0)continue;let re=$t.buffer,X=$t.type,it=$t.bytesPerElement,Mt=X===i.INT||X===i.UNSIGNED_INT||ot.gpuType===ol;if(ot.isInterleavedBufferAttribute){let ut=ot.data,St=ut.stride,jt=ot.offset;if(ut.isInstancedInterleavedBuffer){for(let It=0;It<$.locationSize;It++)m($.location+It,ut.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let It=0;It<$.locationSize;It++)g($.location+It);i.bindBuffer(i.ARRAY_BUFFER,re);for(let It=0;It<$.locationSize;It++)x($.location+It,Et/$.locationSize,X,dt,St*it,(jt+Et/$.locationSize*It)*it,Mt)}else{if(ot.isInstancedBufferAttribute){for(let ut=0;ut<$.locationSize;ut++)m($.location+ut,ot.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let ut=0;ut<$.locationSize;ut++)g($.location+ut);i.bindBuffer(i.ARRAY_BUFFER,re);for(let ut=0;ut<$.locationSize;ut++)x($.location+ut,Et/$.locationSize,X,dt,Et*it,Et/$.locationSize*ut*it,Mt)}}else if(z!==void 0){let dt=z[tt];if(dt!==void 0)switch(dt.length){case 2:i.vertexAttrib2fv($.location,dt);break;case 3:i.vertexAttrib3fv($.location,dt);break;case 4:i.vertexAttrib4fv($.location,dt);break;default:i.vertexAttrib1fv($.location,dt)}}}}_()}function w(){C();for(let M in n){let R=n[M];for(let P in R){let I=R[P];for(let O in I)h(I[O].object),delete I[O];delete R[P]}delete n[M]}}function b(M){if(n[M.id]===void 0)return;let R=n[M.id];for(let P in R){let I=R[P];for(let O in I)h(I[O].object),delete I[O];delete R[P]}delete n[M.id]}function S(M){for(let R in n){let P=n[R];if(P[M.id]===void 0)continue;let I=P[M.id];for(let O in I)h(I[O].object),delete I[O];delete P[M.id]}}function C(){E(),a=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:E,dispose:w,releaseStatesOfGeometry:b,releaseStatesOfProgram:S,initAttributes:p,enableAttribute:g,disableUnusedAttributes:_}}function kx(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let y=0;y<u;y++)f+=h[y];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let y=0;y<c.length;y++)a(c[y],h[y],d[y]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let y=0;for(let p=0;p<u;p++)y+=h[p]*d[p];e.update(y,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Nx(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let S=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(S.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(S){return!(S!==xn&&n.convert(S)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(S){let C=S===sr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(S!==Gn&&n.convert(S)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&S!==$n&&!C)}function l(S){if(S==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";S="mediump"}return S==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=y>0,b=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:y,maxTextureSize:p,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:_,maxVaryings:x,maxFragmentUniforms:v,vertexTextures:w,maxSamples:b}}function Fx(i){let t=this,e=null,n=0,s=!1,r=!1,a=new ze,o=new Ot,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let y=u.clippingPlanes,p=u.clipIntersection,g=u.clipShadows,m=i.get(u);if(!s||y===null||y.length===0||r&&!g)r?h(null):c();else{let _=r?0:n,x=_*4,v=m.clippingState||null;l.value=v,v=h(y,d,x,f);for(let w=0;w!==x;++w)v[w]=e[w];m.clippingState=v,this.numIntersection=p?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,y){let p=u!==null?u.length:0,g=null;if(p!==0){if(g=l.value,y!==!0||g===null){let m=f+p*4,_=d.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<m)&&(g=new Float32Array(m));for(let x=0,v=f;x!==p;++x,v+=4)a.copy(u[x]).applyMatrix4(_,o),a.normal.toArray(g,v),g[v+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=p,t.numIntersection=0,g}}function Ox(i){let t=new WeakMap;function e(a,o){return o===sl?a.mapping=os:o===rl&&(a.mapping=ls),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===sl||o===rl)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Io(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var lr=4,pp=[.125,.215,.35,.446,.526,.582],fs=20,Kh=new Yo,mp=new Gt,Qh=null,tu=0,eu=0,nu=!1,ds=(1+Math.sqrt(5))/2,or=1/ds,gp=[new U(-ds,or,0),new U(ds,or,0),new U(-or,0,ds),new U(or,0,ds),new U(0,ds,-or),new U(0,ds,or),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)],Bx=new U,Vl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=Bx}=r;Qh=this._renderer.getRenderTarget(),tu=this._renderer.getActiveCubeFace(),eu=this._renderer.getActiveMipmapLevel(),nu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Qh,tu,eu),this._renderer.xr.enabled=nu,t.scissorTest=!1,Hl(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===os||t.mapping===ls?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Qh=this._renderer.getRenderTarget(),tu=this._renderer.getActiveCubeFace(),eu=this._renderer.getActiveMipmapLevel(),nu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Rn,minFilter:Rn,generateMipmaps:!1,type:sr,format:xn,colorSpace:ns,depthBuffer:!1},s=yp(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=yp(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Hx(r)),this._blurMaterial=zx(r,t,e)}return s}_compileMaterial(t){let e=new De(this._lodPlanes[0],t);this._renderer.compile(e,Kh)}_sceneToCubeUV(t,e,n,s,r){let l=new He(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(mp),u.toneMapping=di,u.autoClear=!1;let y=new Ln({name:"PMREM.Background",side:Ye,depthWrite:!1,depthTest:!1}),p=new De(new Pi,y),g=!1,m=t.background;m?m.isColor&&(y.color.copy(m),t.background=null,g=!0):(y.color.copy(mp),g=!0);for(let _=0;_<6;_++){let x=_%3;x===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[_],r.y,r.z)):x===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[_]));let v=this._cubeSize;Hl(s,x*v,_>2?v:0,v,v),u.setRenderTarget(s),g&&u.render(p,l),u.render(t,l)}p.geometry.dispose(),p.material.dispose(),u.toneMapping=f,u.autoClear=d,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===os||t.mapping===ls;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=xp()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=vp());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new De(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Hl(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Kh)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=gp[(s-r-1)%gp.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new De(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,y=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*fs-1),p=r/y,g=isFinite(r)?1+Math.floor(h*p):fs;g>fs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${fs}`);let m=[],_=0;for(let S=0;S<fs;++S){let C=S/p,E=Math.exp(-C*C/2);m.push(E),S===0?_+=E:S<g&&(_+=2*E)}for(let S=0;S<m.length;S++)m[S]=m[S]/_;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:x}=this;d.dTheta.value=y,d.mipInt.value=x-n;let v=this._sizeLods[s],w=3*v*(s>x-lr?s-x+lr:0),b=4*(this._cubeSize-v);Hl(e,w,b,3*v,2*v),l.setRenderTarget(e),l.render(u,Kh)}};function Hx(i){let t=[],e=[],n=[],s=i,r=i-lr+1+pp.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-lr?l=pp[a-i+lr-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,y=6,p=3,g=2,m=1,_=new Float32Array(p*y*f),x=new Float32Array(g*y*f),v=new Float32Array(m*y*f);for(let b=0;b<f;b++){let S=b%3*2/3-1,C=b>2?0:-1,E=[S,C,0,S+2/3,C,0,S+2/3,C+1,0,S,C,0,S+2/3,C+1,0,S,C+1,0];_.set(E,p*y*b),x.set(d,g*y*b);let M=[b,b,b,b,b,b];v.set(M,m*y*b)}let w=new ye;w.setAttribute("position",new Ee(_,p)),w.setAttribute("uv",new Ee(x,g)),w.setAttribute("faceIndex",new Ee(v,m)),t.push(w),s>lr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function yp(i,t,e){let n=new On(i,t,e);return n.texture.mapping=fa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Hl(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function zx(i,t,e){let n=new Float32Array(fs),s=new U(0,1,0);return new In({name:"SphericalGaussianBlur",defines:{n:fs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:du(),fragmentShader:`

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
		`,blending:ui,depthTest:!1,depthWrite:!1})}function vp(){return new In({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:du(),fragmentShader:`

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
		`,blending:ui,depthTest:!1,depthWrite:!1})}function xp(){return new In({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:du(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ui,depthTest:!1,depthWrite:!1})}function du(){return`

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
	`}function Vx(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===sl||l===rl,h=l===os||l===ls;if(c||h){let u=t.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new Vl(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{let f=o.image;return c&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new Vl(i)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Gx(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&is("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function $x(i,t,e,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let y in d.attributes)t.remove(d.attributes[y]);d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let f in d)t.update(d[f],i.ARRAY_BUFFER)}function c(u){let d=[],f=u.index,y=u.attributes.position,p=0;if(f!==null){let _=f.array;p=f.version;for(let x=0,v=_.length;x<v;x+=3){let w=_[x+0],b=_[x+1],S=_[x+2];d.push(w,b,b,S,S,w)}}else if(y!==void 0){let _=y.array;p=y.version;for(let x=0,v=_.length/3-1;x<v;x+=3){let w=x+0,b=x+1,S=x+2;d.push(w,b,b,S,S,w)}}else return;let g=new(Xh(d)?Kr:Jr)(d,1);g.version=p;let m=r.get(u);m&&t.remove(m),r.set(u,g)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Wx(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,y){y!==0&&(i.drawElementsInstanced(n,f,r,d*a,y),e.update(f,n,y))}function h(d,f,y){if(y===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,y);let g=0;for(let m=0;m<y;m++)g+=f[m];e.update(g,n,1)}function u(d,f,y,p){if(y===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<d.length;m++)c(d[m]/a,f[m],p[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,p,0,y);let m=0;for(let _=0;_<y;_++)m+=f[_]*p[_];e.update(m,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function qx(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Xx(i,t,e){let n=new WeakMap,s=new xe;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let E=function(){S.dispose(),n.delete(o),o.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],x=0;f===!0&&(x=1),y===!0&&(x=2),p===!0&&(x=3);let v=o.attributes.position.count*x,w=1;v>t.maxTextureSize&&(w=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let b=new Float32Array(v*w*4*u),S=new Zr(b,v,w,u);S.type=$n,S.needsUpdate=!0;let C=x*4;for(let M=0;M<u;M++){let R=g[M],P=m[M],I=_[M],O=v*w*4*M;for(let G=0;G<R.count;G++){let z=G*C;f===!0&&(s.fromBufferAttribute(R,G),b[O+z+0]=s.x,b[O+z+1]=s.y,b[O+z+2]=s.z,b[O+z+3]=0),y===!0&&(s.fromBufferAttribute(P,G),b[O+z+4]=s.x,b[O+z+5]=s.y,b[O+z+6]=s.z,b[O+z+7]=0),p===!0&&(s.fromBufferAttribute(I,G),b[O+z+8]=s.x,b[O+z+9]=s.y,b[O+z+10]=s.z,b[O+z+11]=I.itemSize===4?s.w:1)}}d={count:u,texture:S,size:new At(v,w)},n.set(o,d),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let f=0;for(let p=0;p<c.length;p++)f+=c[p];let y=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",y),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Yx(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var Op=new Je,bp=new ra(1,1),Bp=new Zr,Hp=new Po,zp=new ta,_p=[],Mp=[],Sp=new Float32Array(16),wp=new Float32Array(9),Ep=new Float32Array(4);function hr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=_p[s];if(r===void 0&&(r=new Float32Array(s),_p[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Ce(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Re(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function $l(i,t){let e=Mp[t];e===void 0&&(e=new Int32Array(t),Mp[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function jx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Zx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2fv(this.addr,t),Re(e,t)}}function Jx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ce(e,t))return;i.uniform3fv(this.addr,t),Re(e,t)}}function Kx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4fv(this.addr,t),Re(e,t)}}function Qx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Ep.set(n),i.uniformMatrix2fv(this.addr,!1,Ep),Re(e,n)}}function tb(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;wp.set(n),i.uniformMatrix3fv(this.addr,!1,wp),Re(e,n)}}function eb(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Sp.set(n),i.uniformMatrix4fv(this.addr,!1,Sp),Re(e,n)}}function nb(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ib(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2iv(this.addr,t),Re(e,t)}}function sb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;i.uniform3iv(this.addr,t),Re(e,t)}}function rb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4iv(this.addr,t),Re(e,t)}}function ab(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function ob(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2uiv(this.addr,t),Re(e,t)}}function lb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;i.uniform3uiv(this.addr,t),Re(e,t)}}function cb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4uiv(this.addr,t),Re(e,t)}}function hb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(bp.compareFunction=Vh,r=bp):r=Op,e.setTexture2D(t||r,s)}function ub(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Hp,s)}function db(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||zp,s)}function fb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Bp,s)}function pb(i){switch(i){case 5126:return jx;case 35664:return Zx;case 35665:return Jx;case 35666:return Kx;case 35674:return Qx;case 35675:return tb;case 35676:return eb;case 5124:case 35670:return nb;case 35667:case 35671:return ib;case 35668:case 35672:return sb;case 35669:case 35673:return rb;case 5125:return ab;case 36294:return ob;case 36295:return lb;case 36296:return cb;case 35678:case 36198:case 36298:case 36306:case 35682:return hb;case 35679:case 36299:case 36307:return ub;case 35680:case 36300:case 36308:case 36293:return db;case 36289:case 36303:case 36311:case 36292:return fb}}function mb(i,t){i.uniform1fv(this.addr,t)}function gb(i,t){let e=hr(t,this.size,2);i.uniform2fv(this.addr,e)}function yb(i,t){let e=hr(t,this.size,3);i.uniform3fv(this.addr,e)}function vb(i,t){let e=hr(t,this.size,4);i.uniform4fv(this.addr,e)}function xb(i,t){let e=hr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function bb(i,t){let e=hr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function _b(i,t){let e=hr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Mb(i,t){i.uniform1iv(this.addr,t)}function Sb(i,t){i.uniform2iv(this.addr,t)}function wb(i,t){i.uniform3iv(this.addr,t)}function Eb(i,t){i.uniform4iv(this.addr,t)}function Tb(i,t){i.uniform1uiv(this.addr,t)}function Ab(i,t){i.uniform2uiv(this.addr,t)}function Cb(i,t){i.uniform3uiv(this.addr,t)}function Rb(i,t){i.uniform4uiv(this.addr,t)}function Pb(i,t,e){let n=this.cache,s=t.length,r=$l(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||Op,r[a])}function Lb(i,t,e){let n=this.cache,s=t.length,r=$l(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Hp,r[a])}function Ib(i,t,e){let n=this.cache,s=t.length,r=$l(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||zp,r[a])}function Db(i,t,e){let n=this.cache,s=t.length,r=$l(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Bp,r[a])}function Ub(i){switch(i){case 5126:return mb;case 35664:return gb;case 35665:return yb;case 35666:return vb;case 35674:return xb;case 35675:return bb;case 35676:return _b;case 5124:case 35670:return Mb;case 35667:case 35671:return Sb;case 35668:case 35672:return wb;case 35669:case 35673:return Eb;case 5125:return Tb;case 36294:return Ab;case 36295:return Cb;case 36296:return Rb;case 35678:case 36198:case 36298:case 36306:case 35682:return Pb;case 35679:case 36299:case 36307:return Lb;case 35680:case 36300:case 36308:case 36293:return Ib;case 36289:case 36303:case 36311:case 36292:return Db}}var su=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=pb(e.type)}},ru=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ub(e.type)}},au=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},iu=/(\w+)(\])?(\[|\.)?/g;function Tp(i,t){i.seq.push(t),i.map[t.id]=t}function kb(i,t,e){let n=i.name,s=n.length;for(iu.lastIndex=0;;){let r=iu.exec(n),a=iu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Tp(e,c===void 0?new su(o,i,t):new ru(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new au(o),Tp(e,u)),e=u}}}var cr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);kb(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Ap(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Nb=37297,Fb=0;function Ob(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Cp=new Ot;function Bb(i){qt._getMatrix(Cp,qt.workingColorSpace,i);let t=`mat3( ${Cp.elements.map(e=>e.toFixed(4))} )`;switch(qt.getTransfer(i)){case Xr:return[t,"LinearTransferOETF"];case ie:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Rp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Ob(i.getShaderSource(t),a)}else return s}function Hb(i,t){let e=Bb(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function zb(i,t){let e;switch(t){case zf:e="Linear";break;case Vf:e="Reinhard";break;case Gf:e="Cineon";break;case $f:e="ACESFilmic";break;case qf:e="AgX";break;case Xf:e="Neutral";break;case Wf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var zl=new U;function Vb(){qt.getLuminanceCoefficients(zl);let i=zl.x.toFixed(4),t=zl.y.toFixed(4),e=zl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Gb(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ba).join(`
`)}function $b(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Wb(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function ba(i){return i!==""}function Pp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Lp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var qb=/^[ \t]*#include +<([\w\d./]+)>/gm;function ou(i){return i.replace(qb,Yb)}var Xb=new Map;function Yb(i,t){let e=zt[t];if(e===void 0){let n=Xb.get(t);if(n!==void 0)e=zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return ou(e)}var jb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ip(i){return i.replace(jb,Zb)}function Zb(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Dp(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function Jb(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Rh?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===bf?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Vn&&(t="SHADOWMAP_TYPE_VSM"),t}function Kb(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case os:case ls:t="ENVMAP_TYPE_CUBE";break;case fa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Qb(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ls:t="ENVMAP_MODE_REFRACTION";break}return t}function t_(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Ih:t="ENVMAP_BLENDING_MULTIPLY";break;case Bf:t="ENVMAP_BLENDING_MIX";break;case Hf:t="ENVMAP_BLENDING_ADD";break}return t}function e_(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function n_(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Jb(e),c=Kb(e),h=Qb(e),u=t_(e),d=e_(e),f=Gb(e),y=$b(r),p=s.createProgram(),g,m,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(ba).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(ba).join(`
`),m.length>0&&(m+=`
`)):(g=[Dp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ba).join(`
`),m=[Dp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==di?"#define TONE_MAPPING":"",e.toneMapping!==di?zt.tonemapping_pars_fragment:"",e.toneMapping!==di?zb("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,Hb("linearToOutputTexel",e.outputColorSpace),Vb(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ba).join(`
`)),a=ou(a),a=Pp(a,e),a=Lp(a,e),o=ou(o),o=Pp(o,e),o=Lp(o,e),a=Ip(a),o=Ip(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===$h?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===$h?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let x=_+g+a,v=_+m+o,w=Ap(s,s.VERTEX_SHADER,x),b=Ap(s,s.FRAGMENT_SHADER,v);s.attachShader(p,w),s.attachShader(p,b),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function S(R){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(p).trim(),I=s.getShaderInfoLog(w).trim(),O=s.getShaderInfoLog(b).trim(),G=!0,z=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,w,b);else{let tt=Rp(s,w,"vertex"),$=Rp(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+P+`
`+tt+`
`+$)}else P!==""?console.warn("THREE.WebGLProgram: Program Info Log:",P):(I===""||O==="")&&(z=!1);z&&(R.diagnostics={runnable:G,programLog:P,vertexShader:{log:I,prefix:g},fragmentShader:{log:O,prefix:m}})}s.deleteShader(w),s.deleteShader(b),C=new cr(s,p),E=Wb(s,p)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let E;this.getAttributes=function(){return E===void 0&&S(this),E};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(p,Nb)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Fb++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=w,this.fragmentShader=b,this}var i_=0,lu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new cu(t),e.set(t,n)),n}},cu=class{constructor(t){this.id=i_++,this.code=t,this.usedTimes=0}};function s_(i,t,e,n,s,r,a){let o=new Zs,l=new lu,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(E){return c.add(E),E===0?"uv":`uv${E}`}function g(E,M,R,P,I){let O=P.fog,G=I.geometry,z=E.isMeshStandardMaterial?P.environment:null,tt=(E.isMeshStandardMaterial?e:t).get(E.envMap||z),$=tt&&tt.mapping===fa?tt.image.height:null,ot=y[E.type];E.precision!==null&&(f=s.getMaxPrecision(E.precision),f!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",f,"instead."));let dt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Et=dt!==void 0?dt.length:0,$t=0;G.morphAttributes.position!==void 0&&($t=1),G.morphAttributes.normal!==void 0&&($t=2),G.morphAttributes.color!==void 0&&($t=3);let re,X,it,Mt;if(ot){let Qt=Wn[ot];re=Qt.vertexShader,X=Qt.fragmentShader}else re=E.vertexShader,X=E.fragmentShader,l.update(E),it=l.getVertexShaderID(E),Mt=l.getFragmentShaderID(E);let ut=i.getRenderTarget(),St=i.state.buffers.depth.getReversed(),jt=I.isInstancedMesh===!0,It=I.isBatchedMesh===!0,pe=!!E.map,me=!!E.matcap,Zt=!!tt,D=!!E.aoMap,$e=!!E.lightMap,Jt=!!E.bumpMap,ae=!!E.normalMap,xt=!!E.displacementMap,Xt=!!E.emissiveMap,Ct=!!E.metalnessMap,Ht=!!E.roughnessMap,Ae=E.anisotropy>0,L=E.clearcoat>0,T=E.dispersion>0,B=E.iridescence>0,q=E.sheen>0,j=E.transmission>0,W=Ae&&!!E.anisotropyMap,bt=L&&!!E.clearcoatMap,at=L&&!!E.clearcoatNormalMap,vt=L&&!!E.clearcoatRoughnessMap,_t=B&&!!E.iridescenceMap,Z=B&&!!E.iridescenceThicknessMap,ft=q&&!!E.sheenColorMap,Lt=q&&!!E.sheenRoughnessMap,Pt=!!E.specularMap,st=!!E.specularColorMap,kt=!!E.specularIntensityMap,k=j&&!!E.transmissionMap,lt=j&&!!E.thicknessMap,J=!!E.gradientMap,mt=!!E.alphaMap,K=E.alphaTest>0,Y=!!E.alphaHash,gt=!!E.extensions,Ft=di;E.toneMapped&&(ut===null||ut.isXRRenderTarget===!0)&&(Ft=i.toneMapping);let ce={shaderID:ot,shaderType:E.type,shaderName:E.name,vertexShader:re,fragmentShader:X,defines:E.defines,customVertexShaderID:it,customFragmentShaderID:Mt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:f,batching:It,batchingColor:It&&I._colorsTexture!==null,instancing:jt,instancingColor:jt&&I.instanceColor!==null,instancingMorph:jt&&I.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ut===null?i.outputColorSpace:ut.isXRRenderTarget===!0?ut.texture.colorSpace:ns,alphaToCoverage:!!E.alphaToCoverage,map:pe,matcap:me,envMap:Zt,envMapMode:Zt&&tt.mapping,envMapCubeUVHeight:$,aoMap:D,lightMap:$e,bumpMap:Jt,normalMap:ae,displacementMap:d&&xt,emissiveMap:Xt,normalMapObjectSpace:ae&&E.normalMapType===Kf,normalMapTangentSpace:ae&&E.normalMapType===Jf,metalnessMap:Ct,roughnessMap:Ht,anisotropy:Ae,anisotropyMap:W,clearcoat:L,clearcoatMap:bt,clearcoatNormalMap:at,clearcoatRoughnessMap:vt,dispersion:T,iridescence:B,iridescenceMap:_t,iridescenceThicknessMap:Z,sheen:q,sheenColorMap:ft,sheenRoughnessMap:Lt,specularMap:Pt,specularColorMap:st,specularIntensityMap:kt,transmission:j,transmissionMap:k,thicknessMap:lt,gradientMap:J,opaque:E.transparent===!1&&E.blending===ts&&E.alphaToCoverage===!1,alphaMap:mt,alphaTest:K,alphaHash:Y,combine:E.combine,mapUv:pe&&p(E.map.channel),aoMapUv:D&&p(E.aoMap.channel),lightMapUv:$e&&p(E.lightMap.channel),bumpMapUv:Jt&&p(E.bumpMap.channel),normalMapUv:ae&&p(E.normalMap.channel),displacementMapUv:xt&&p(E.displacementMap.channel),emissiveMapUv:Xt&&p(E.emissiveMap.channel),metalnessMapUv:Ct&&p(E.metalnessMap.channel),roughnessMapUv:Ht&&p(E.roughnessMap.channel),anisotropyMapUv:W&&p(E.anisotropyMap.channel),clearcoatMapUv:bt&&p(E.clearcoatMap.channel),clearcoatNormalMapUv:at&&p(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:vt&&p(E.clearcoatRoughnessMap.channel),iridescenceMapUv:_t&&p(E.iridescenceMap.channel),iridescenceThicknessMapUv:Z&&p(E.iridescenceThicknessMap.channel),sheenColorMapUv:ft&&p(E.sheenColorMap.channel),sheenRoughnessMapUv:Lt&&p(E.sheenRoughnessMap.channel),specularMapUv:Pt&&p(E.specularMap.channel),specularColorMapUv:st&&p(E.specularColorMap.channel),specularIntensityMapUv:kt&&p(E.specularIntensityMap.channel),transmissionMapUv:k&&p(E.transmissionMap.channel),thicknessMapUv:lt&&p(E.thicknessMap.channel),alphaMapUv:mt&&p(E.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(ae||Ae),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!G.attributes.uv&&(pe||mt),fog:!!O,useFog:E.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:St,skinning:I.isSkinnedMesh===!0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:$t,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ft,decodeVideoTexture:pe&&E.map.isVideoTexture===!0&&qt.getTransfer(E.map.colorSpace)===ie,decodeVideoTextureEmissive:Xt&&E.emissiveMap.isVideoTexture===!0&&qt.getTransfer(E.emissiveMap.colorSpace)===ie,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===vn,flipSided:E.side===Ye,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:gt&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(gt&&E.extensions.multiDraw===!0||It)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return ce.vertexUv1s=c.has(1),ce.vertexUv2s=c.has(2),ce.vertexUv3s=c.has(3),c.clear(),ce}function m(E){let M=[];if(E.shaderID?M.push(E.shaderID):(M.push(E.customVertexShaderID),M.push(E.customFragmentShaderID)),E.defines!==void 0)for(let R in E.defines)M.push(R),M.push(E.defines[R]);return E.isRawShaderMaterial===!1&&(_(M,E),x(M,E),M.push(i.outputColorSpace)),M.push(E.customProgramCacheKey),M.join()}function _(E,M){E.push(M.precision),E.push(M.outputColorSpace),E.push(M.envMapMode),E.push(M.envMapCubeUVHeight),E.push(M.mapUv),E.push(M.alphaMapUv),E.push(M.lightMapUv),E.push(M.aoMapUv),E.push(M.bumpMapUv),E.push(M.normalMapUv),E.push(M.displacementMapUv),E.push(M.emissiveMapUv),E.push(M.metalnessMapUv),E.push(M.roughnessMapUv),E.push(M.anisotropyMapUv),E.push(M.clearcoatMapUv),E.push(M.clearcoatNormalMapUv),E.push(M.clearcoatRoughnessMapUv),E.push(M.iridescenceMapUv),E.push(M.iridescenceThicknessMapUv),E.push(M.sheenColorMapUv),E.push(M.sheenRoughnessMapUv),E.push(M.specularMapUv),E.push(M.specularColorMapUv),E.push(M.specularIntensityMapUv),E.push(M.transmissionMapUv),E.push(M.thicknessMapUv),E.push(M.combine),E.push(M.fogExp2),E.push(M.sizeAttenuation),E.push(M.morphTargetsCount),E.push(M.morphAttributeCount),E.push(M.numDirLights),E.push(M.numPointLights),E.push(M.numSpotLights),E.push(M.numSpotLightMaps),E.push(M.numHemiLights),E.push(M.numRectAreaLights),E.push(M.numDirLightShadows),E.push(M.numPointLightShadows),E.push(M.numSpotLightShadows),E.push(M.numSpotLightShadowsWithMaps),E.push(M.numLightProbes),E.push(M.shadowMapType),E.push(M.toneMapping),E.push(M.numClippingPlanes),E.push(M.numClipIntersection),E.push(M.depthPacking)}function x(E,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),E.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),E.push(o.mask)}function v(E){let M=y[E.type],R;if(M){let P=Wn[M];R=up.clone(P.uniforms)}else R=E.uniforms;return R}function w(E,M){let R;for(let P=0,I=h.length;P<I;P++){let O=h[P];if(O.cacheKey===M){R=O,++R.usedTimes;break}}return R===void 0&&(R=new n_(i,M,E,r),h.push(R)),R}function b(E){if(--E.usedTimes===0){let M=h.indexOf(E);h[M]=h[h.length-1],h.pop(),E.destroy()}}function S(E){l.remove(E)}function C(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:v,acquireProgram:w,releaseProgram:b,releaseShaderCache:S,programs:h,dispose:C}}function r_(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function a_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Up(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function kp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,d,f,y,p,g){let m=i[t];return m===void 0?(m={id:u.id,object:u,geometry:d,material:f,groupOrder:y,renderOrder:u.renderOrder,z:p,group:g},i[t]=m):(m.id=u.id,m.object=u,m.geometry=d,m.material=f,m.groupOrder=y,m.renderOrder=u.renderOrder,m.z=p,m.group=g),t++,m}function o(u,d,f,y,p,g){let m=a(u,d,f,y,p,g);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):e.push(m)}function l(u,d,f,y,p,g){let m=a(u,d,f,y,p,g);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):e.unshift(m)}function c(u,d){e.length>1&&e.sort(u||a_),n.length>1&&n.sort(d||Up),s.length>1&&s.sort(d||Up)}function h(){for(let u=t,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function o_(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new kp,i.set(n,[a])):s>=r.length?(a=new kp,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function l_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new U,color:new Gt};break;case"SpotLight":e={position:new U,direction:new U,color:new Gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new Gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new Gt,groundColor:new Gt};break;case"RectAreaLight":e={color:new Gt,position:new U,halfWidth:new U,halfHeight:new U};break}return i[t.id]=e,e}}}function c_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var h_=0;function u_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function d_(i){let t=new l_,e=c_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let s=new U,r=new fe,a=new fe;function o(c){let h=0,u=0,d=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let f=0,y=0,p=0,g=0,m=0,_=0,x=0,v=0,w=0,b=0,S=0;c.sort(u_);for(let E=0,M=c.length;E<M;E++){let R=c[E],P=R.color,I=R.intensity,O=R.distance,G=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=P.r*I,u+=P.g*I,d+=P.b*I;else if(R.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(R.sh.coefficients[z],I);S++}else if(R.isDirectionalLight){let z=t.get(R);if(z.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let tt=R.shadow,$=e.get(R);$.shadowIntensity=tt.intensity,$.shadowBias=tt.bias,$.shadowNormalBias=tt.normalBias,$.shadowRadius=tt.radius,$.shadowMapSize=tt.mapSize,n.directionalShadow[f]=$,n.directionalShadowMap[f]=G,n.directionalShadowMatrix[f]=R.shadow.matrix,_++}n.directional[f]=z,f++}else if(R.isSpotLight){let z=t.get(R);z.position.setFromMatrixPosition(R.matrixWorld),z.color.copy(P).multiplyScalar(I),z.distance=O,z.coneCos=Math.cos(R.angle),z.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),z.decay=R.decay,n.spot[p]=z;let tt=R.shadow;if(R.map&&(n.spotLightMap[w]=R.map,w++,tt.updateMatrices(R),R.castShadow&&b++),n.spotLightMatrix[p]=tt.matrix,R.castShadow){let $=e.get(R);$.shadowIntensity=tt.intensity,$.shadowBias=tt.bias,$.shadowNormalBias=tt.normalBias,$.shadowRadius=tt.radius,$.shadowMapSize=tt.mapSize,n.spotShadow[p]=$,n.spotShadowMap[p]=G,v++}p++}else if(R.isRectAreaLight){let z=t.get(R);z.color.copy(P).multiplyScalar(I),z.halfWidth.set(R.width*.5,0,0),z.halfHeight.set(0,R.height*.5,0),n.rectArea[g]=z,g++}else if(R.isPointLight){let z=t.get(R);if(z.color.copy(R.color).multiplyScalar(R.intensity),z.distance=R.distance,z.decay=R.decay,R.castShadow){let tt=R.shadow,$=e.get(R);$.shadowIntensity=tt.intensity,$.shadowBias=tt.bias,$.shadowNormalBias=tt.normalBias,$.shadowRadius=tt.radius,$.shadowMapSize=tt.mapSize,$.shadowCameraNear=tt.camera.near,$.shadowCameraFar=tt.camera.far,n.pointShadow[y]=$,n.pointShadowMap[y]=G,n.pointShadowMatrix[y]=R.shadow.matrix,x++}n.point[y]=z,y++}else if(R.isHemisphereLight){let z=t.get(R);z.skyColor.copy(R.color).multiplyScalar(I),z.groundColor.copy(R.groundColor).multiplyScalar(I),n.hemi[m]=z,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=rt.LTC_FLOAT_1,n.rectAreaLTC2=rt.LTC_FLOAT_2):(n.rectAreaLTC1=rt.LTC_HALF_1,n.rectAreaLTC2=rt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let C=n.hash;(C.directionalLength!==f||C.pointLength!==y||C.spotLength!==p||C.rectAreaLength!==g||C.hemiLength!==m||C.numDirectionalShadows!==_||C.numPointShadows!==x||C.numSpotShadows!==v||C.numSpotMaps!==w||C.numLightProbes!==S)&&(n.directional.length=f,n.spot.length=p,n.rectArea.length=g,n.point.length=y,n.hemi.length=m,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=v+w-b,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=S,C.directionalLength=f,C.pointLength=y,C.spotLength=p,C.rectAreaLength=g,C.hemiLength=m,C.numDirectionalShadows=_,C.numPointShadows=x,C.numSpotShadows=v,C.numSpotMaps=w,C.numLightProbes=S,n.version=h_++)}function l(c,h){let u=0,d=0,f=0,y=0,p=0,g=h.matrixWorldInverse;for(let m=0,_=c.length;m<_;m++){let x=c[m];if(x.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),u++}else if(x.isSpotLight){let v=n.spot[f];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),f++}else if(x.isRectAreaLight){let v=n.rectArea[y];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),a.identity(),r.copy(x.matrixWorld),r.premultiply(g),a.extractRotation(r),v.halfWidth.set(x.width*.5,0,0),v.halfHeight.set(0,x.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),y++}else if(x.isPointLight){let v=n.point[d];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),d++}else if(x.isHemisphereLight){let v=n.hemi[p];v.direction.setFromMatrixPosition(x.matrixWorld),v.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:n}}function Np(i){let t=new d_(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function f_(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Np(i),t.set(s,[o])):r>=a.length?(o=new Np(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var p_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,m_=`uniform sampler2D shadow_pass;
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
}`;function g_(i,t,e){let n=new sa,s=new At,r=new At,a=new xe,o=new Fo({depthPacking:Zf}),l=new Oo,c={},h=e.maxTextureSize,u={[li]:Ye,[Ye]:li,[vn]:vn},d=new In({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new At},radius:{value:4}},vertexShader:p_,fragmentShader:m_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let y=new ye;y.setAttribute("position",new Ee(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let p=new De(y,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Rh;let m=this.type;this.render=function(b,S,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;let E=i.getRenderTarget(),M=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),P=i.state;P.setBlending(ui),P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let I=m!==Vn&&this.type===Vn,O=m===Vn&&this.type!==Vn;for(let G=0,z=b.length;G<z;G++){let tt=b[G],$=tt.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",tt,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);let ot=$.getFrameExtents();if(s.multiply(ot),r.copy($.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ot.x),s.x=r.x*ot.x,$.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ot.y),s.y=r.y*ot.y,$.mapSize.y=r.y)),$.map===null||I===!0||O===!0){let Et=this.type!==Vn?{minFilter:gn,magFilter:gn}:{};$.map!==null&&$.map.dispose(),$.map=new On(s.x,s.y,Et),$.map.texture.name=tt.name+".shadowMap",$.camera.updateProjectionMatrix()}i.setRenderTarget($.map),i.clear();let dt=$.getViewportCount();for(let Et=0;Et<dt;Et++){let $t=$.getViewport(Et);a.set(r.x*$t.x,r.y*$t.y,r.x*$t.z,r.y*$t.w),P.viewport(a),$.updateMatrices(tt,Et),n=$.getFrustum(),v(S,C,$.camera,tt,this.type)}$.isPointLightShadow!==!0&&this.type===Vn&&_($,C),$.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(E,M,R)};function _(b,S){let C=t.update(p);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new On(s.x,s.y)),d.uniforms.shadow_pass.value=b.map.texture,d.uniforms.resolution.value=b.mapSize,d.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(S,null,C,d,p,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(S,null,C,f,p,null)}function x(b,S,C,E){let M=null,R=C.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(R!==void 0)M=R;else if(M=C.isPointLight===!0?l:o,i.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0||S.alphaToCoverage===!0){let P=M.uuid,I=S.uuid,O=c[P];O===void 0&&(O={},c[P]=O);let G=O[I];G===void 0&&(G=M.clone(),O[I]=G,S.addEventListener("dispose",w)),M=G}if(M.visible=S.visible,M.wireframe=S.wireframe,E===Vn?M.side=S.shadowSide!==null?S.shadowSide:S.side:M.side=S.shadowSide!==null?S.shadowSide:u[S.side],M.alphaMap=S.alphaMap,M.alphaTest=S.alphaToCoverage===!0?.5:S.alphaTest,M.map=S.map,M.clipShadows=S.clipShadows,M.clippingPlanes=S.clippingPlanes,M.clipIntersection=S.clipIntersection,M.displacementMap=S.displacementMap,M.displacementScale=S.displacementScale,M.displacementBias=S.displacementBias,M.wireframeLinewidth=S.wireframeLinewidth,M.linewidth=S.linewidth,C.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let P=i.properties.get(M);P.light=C}return M}function v(b,S,C,E,M){if(b.visible===!1)return;if(b.layers.test(S.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&M===Vn)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,b.matrixWorld);let I=t.update(b),O=b.material;if(Array.isArray(O)){let G=I.groups;for(let z=0,tt=G.length;z<tt;z++){let $=G[z],ot=O[$.materialIndex];if(ot&&ot.visible){let dt=x(b,ot,E,M);b.onBeforeShadow(i,b,S,C,I,dt,$),i.renderBufferDirect(C,null,I,dt,b,$),b.onAfterShadow(i,b,S,C,I,dt,$)}}}else if(O.visible){let G=x(b,O,E,M);b.onBeforeShadow(i,b,S,C,I,G,null),i.renderBufferDirect(C,null,I,G,b,null),b.onAfterShadow(i,b,S,C,I,G,null)}}let P=b.children;for(let I=0,O=P.length;I<O;I++)v(P[I],S,C,E,M)}function w(b){b.target.removeEventListener("dispose",w);for(let C in c){let E=c[C],M=b.target.uuid;M in E&&(E[M].dispose(),delete E[M])}}}var y_={[Jo]:Ko,[Qo]:nl,[tl]:il,[es]:el,[Ko]:Jo,[nl]:Qo,[il]:tl,[el]:es};function v_(i,t){function e(){let k=!1,lt=new xe,J=null,mt=new xe(0,0,0,0);return{setMask:function(K){J!==K&&!k&&(i.colorMask(K,K,K,K),J=K)},setLocked:function(K){k=K},setClear:function(K,Y,gt,Ft,ce){ce===!0&&(K*=Ft,Y*=Ft,gt*=Ft),lt.set(K,Y,gt,Ft),mt.equals(lt)===!1&&(i.clearColor(K,Y,gt,Ft),mt.copy(lt))},reset:function(){k=!1,J=null,mt.set(-1,0,0,0)}}}function n(){let k=!1,lt=!1,J=null,mt=null,K=null;return{setReversed:function(Y){if(lt!==Y){let gt=t.get("EXT_clip_control");Y?gt.clipControlEXT(gt.LOWER_LEFT_EXT,gt.ZERO_TO_ONE_EXT):gt.clipControlEXT(gt.LOWER_LEFT_EXT,gt.NEGATIVE_ONE_TO_ONE_EXT),lt=Y;let Ft=K;K=null,this.setClear(Ft)}},getReversed:function(){return lt},setTest:function(Y){Y?ut(i.DEPTH_TEST):St(i.DEPTH_TEST)},setMask:function(Y){J!==Y&&!k&&(i.depthMask(Y),J=Y)},setFunc:function(Y){if(lt&&(Y=y_[Y]),mt!==Y){switch(Y){case Jo:i.depthFunc(i.NEVER);break;case Ko:i.depthFunc(i.ALWAYS);break;case Qo:i.depthFunc(i.LESS);break;case es:i.depthFunc(i.LEQUAL);break;case tl:i.depthFunc(i.EQUAL);break;case el:i.depthFunc(i.GEQUAL);break;case nl:i.depthFunc(i.GREATER);break;case il:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}mt=Y}},setLocked:function(Y){k=Y},setClear:function(Y){K!==Y&&(lt&&(Y=1-Y),i.clearDepth(Y),K=Y)},reset:function(){k=!1,J=null,mt=null,K=null,lt=!1}}}function s(){let k=!1,lt=null,J=null,mt=null,K=null,Y=null,gt=null,Ft=null,ce=null;return{setTest:function(Qt){k||(Qt?ut(i.STENCIL_TEST):St(i.STENCIL_TEST))},setMask:function(Qt){lt!==Qt&&!k&&(i.stencilMask(Qt),lt=Qt)},setFunc:function(Qt,Sn,Zn){(J!==Qt||mt!==Sn||K!==Zn)&&(i.stencilFunc(Qt,Sn,Zn),J=Qt,mt=Sn,K=Zn)},setOp:function(Qt,Sn,Zn){(Y!==Qt||gt!==Sn||Ft!==Zn)&&(i.stencilOp(Qt,Sn,Zn),Y=Qt,gt=Sn,Ft=Zn)},setLocked:function(Qt){k=Qt},setClear:function(Qt){ce!==Qt&&(i.clearStencil(Qt),ce=Qt)},reset:function(){k=!1,lt=null,J=null,mt=null,K=null,Y=null,gt=null,Ft=null,ce=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,f=[],y=null,p=!1,g=null,m=null,_=null,x=null,v=null,w=null,b=null,S=new Gt(0,0,0),C=0,E=!1,M=null,R=null,P=null,I=null,O=null,G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,tt=0,$=i.getParameter(i.VERSION);$.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec($)[1]),z=tt>=1):$.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),z=tt>=2);let ot=null,dt={},Et=i.getParameter(i.SCISSOR_BOX),$t=i.getParameter(i.VIEWPORT),re=new xe().fromArray(Et),X=new xe().fromArray($t);function it(k,lt,J,mt){let K=new Uint8Array(4),Y=i.createTexture();i.bindTexture(k,Y),i.texParameteri(k,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(k,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let gt=0;gt<J;gt++)k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY?i.texImage3D(lt,0,i.RGBA,1,1,mt,0,i.RGBA,i.UNSIGNED_BYTE,K):i.texImage2D(lt+gt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,K);return Y}let Mt={};Mt[i.TEXTURE_2D]=it(i.TEXTURE_2D,i.TEXTURE_2D,1),Mt[i.TEXTURE_CUBE_MAP]=it(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Mt[i.TEXTURE_2D_ARRAY]=it(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Mt[i.TEXTURE_3D]=it(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ut(i.DEPTH_TEST),a.setFunc(es),Jt(!1),ae(Ch),ut(i.CULL_FACE),D(ui);function ut(k){h[k]!==!0&&(i.enable(k),h[k]=!0)}function St(k){h[k]!==!1&&(i.disable(k),h[k]=!1)}function jt(k,lt){return u[k]!==lt?(i.bindFramebuffer(k,lt),u[k]=lt,k===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=lt),k===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=lt),!0):!1}function It(k,lt){let J=f,mt=!1;if(k){J=d.get(lt),J===void 0&&(J=[],d.set(lt,J));let K=k.textures;if(J.length!==K.length||J[0]!==i.COLOR_ATTACHMENT0){for(let Y=0,gt=K.length;Y<gt;Y++)J[Y]=i.COLOR_ATTACHMENT0+Y;J.length=K.length,mt=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,mt=!0);mt&&i.drawBuffers(J)}function pe(k){return y!==k?(i.useProgram(k),y=k,!0):!1}let me={[Ci]:i.FUNC_ADD,[Mf]:i.FUNC_SUBTRACT,[Sf]:i.FUNC_REVERSE_SUBTRACT};me[wf]=i.MIN,me[Ef]=i.MAX;let Zt={[Tf]:i.ZERO,[Af]:i.ONE,[Cf]:i.SRC_COLOR,[Mo]:i.SRC_ALPHA,[Uf]:i.SRC_ALPHA_SATURATE,[If]:i.DST_COLOR,[Pf]:i.DST_ALPHA,[Rf]:i.ONE_MINUS_SRC_COLOR,[So]:i.ONE_MINUS_SRC_ALPHA,[Df]:i.ONE_MINUS_DST_COLOR,[Lf]:i.ONE_MINUS_DST_ALPHA,[kf]:i.CONSTANT_COLOR,[Nf]:i.ONE_MINUS_CONSTANT_COLOR,[Ff]:i.CONSTANT_ALPHA,[Of]:i.ONE_MINUS_CONSTANT_ALPHA};function D(k,lt,J,mt,K,Y,gt,Ft,ce,Qt){if(k===ui){p===!0&&(St(i.BLEND),p=!1);return}if(p===!1&&(ut(i.BLEND),p=!0),k!==_f){if(k!==g||Qt!==E){if((m!==Ci||v!==Ci)&&(i.blendEquation(i.FUNC_ADD),m=Ci,v=Ci),Qt)switch(k){case ts:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case nr:i.blendFunc(i.ONE,i.ONE);break;case Ph:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Lh:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case ts:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case nr:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Ph:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Lh:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}_=null,x=null,w=null,b=null,S.set(0,0,0),C=0,g=k,E=Qt}return}K=K||lt,Y=Y||J,gt=gt||mt,(lt!==m||K!==v)&&(i.blendEquationSeparate(me[lt],me[K]),m=lt,v=K),(J!==_||mt!==x||Y!==w||gt!==b)&&(i.blendFuncSeparate(Zt[J],Zt[mt],Zt[Y],Zt[gt]),_=J,x=mt,w=Y,b=gt),(Ft.equals(S)===!1||ce!==C)&&(i.blendColor(Ft.r,Ft.g,Ft.b,ce),S.copy(Ft),C=ce),g=k,E=!1}function $e(k,lt){k.side===vn?St(i.CULL_FACE):ut(i.CULL_FACE);let J=k.side===Ye;lt&&(J=!J),Jt(J),k.blending===ts&&k.transparent===!1?D(ui):D(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),a.setFunc(k.depthFunc),a.setTest(k.depthTest),a.setMask(k.depthWrite),r.setMask(k.colorWrite);let mt=k.stencilWrite;o.setTest(mt),mt&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),Xt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?ut(i.SAMPLE_ALPHA_TO_COVERAGE):St(i.SAMPLE_ALPHA_TO_COVERAGE)}function Jt(k){M!==k&&(k?i.frontFace(i.CW):i.frontFace(i.CCW),M=k)}function ae(k){k!==vf?(ut(i.CULL_FACE),k!==R&&(k===Ch?i.cullFace(i.BACK):k===xf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):St(i.CULL_FACE),R=k}function xt(k){k!==P&&(z&&i.lineWidth(k),P=k)}function Xt(k,lt,J){k?(ut(i.POLYGON_OFFSET_FILL),(I!==lt||O!==J)&&(i.polygonOffset(lt,J),I=lt,O=J)):St(i.POLYGON_OFFSET_FILL)}function Ct(k){k?ut(i.SCISSOR_TEST):St(i.SCISSOR_TEST)}function Ht(k){k===void 0&&(k=i.TEXTURE0+G-1),ot!==k&&(i.activeTexture(k),ot=k)}function Ae(k,lt,J){J===void 0&&(ot===null?J=i.TEXTURE0+G-1:J=ot);let mt=dt[J];mt===void 0&&(mt={type:void 0,texture:void 0},dt[J]=mt),(mt.type!==k||mt.texture!==lt)&&(ot!==J&&(i.activeTexture(J),ot=J),i.bindTexture(k,lt||Mt[k]),mt.type=k,mt.texture=lt)}function L(){let k=dt[ot];k!==void 0&&k.type!==void 0&&(i.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function T(){try{i.compressedTexImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function B(){try{i.compressedTexImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function q(){try{i.texSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function j(){try{i.texSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function W(){try{i.compressedTexSubImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function bt(){try{i.compressedTexSubImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function at(){try{i.texStorage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function vt(){try{i.texStorage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function _t(){try{i.texImage2D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Z(){try{i.texImage3D(...arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ft(k){re.equals(k)===!1&&(i.scissor(k.x,k.y,k.z,k.w),re.copy(k))}function Lt(k){X.equals(k)===!1&&(i.viewport(k.x,k.y,k.z,k.w),X.copy(k))}function Pt(k,lt){let J=c.get(lt);J===void 0&&(J=new WeakMap,c.set(lt,J));let mt=J.get(k);mt===void 0&&(mt=i.getUniformBlockIndex(lt,k.name),J.set(k,mt))}function st(k,lt){let mt=c.get(lt).get(k);l.get(lt)!==mt&&(i.uniformBlockBinding(lt,mt,k.__bindingPointIndex),l.set(lt,mt))}function kt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ot=null,dt={},u={},d=new WeakMap,f=[],y=null,p=!1,g=null,m=null,_=null,x=null,v=null,w=null,b=null,S=new Gt(0,0,0),C=0,E=!1,M=null,R=null,P=null,I=null,O=null,re.set(0,0,i.canvas.width,i.canvas.height),X.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ut,disable:St,bindFramebuffer:jt,drawBuffers:It,useProgram:pe,setBlending:D,setMaterial:$e,setFlipSided:Jt,setCullFace:ae,setLineWidth:xt,setPolygonOffset:Xt,setScissorTest:Ct,activeTexture:Ht,bindTexture:Ae,unbindTexture:L,compressedTexImage2D:T,compressedTexImage3D:B,texImage2D:_t,texImage3D:Z,updateUBOMapping:Pt,uniformBlockBinding:st,texStorage2D:at,texStorage3D:vt,texSubImage2D:q,texSubImage3D:j,compressedTexSubImage2D:W,compressedTexSubImage3D:bt,scissor:ft,viewport:Lt,reset:kt}}function x_(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new At,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(L,T){return f?new OffscreenCanvas(L,T):jr("canvas")}function p(L,T,B){let q=1,j=Ae(L);if((j.width>B||j.height>B)&&(q=B/Math.max(j.width,j.height)),q<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let W=Math.floor(q*j.width),bt=Math.floor(q*j.height);u===void 0&&(u=y(W,bt));let at=T?y(W,bt):u;return at.width=W,at.height=bt,at.getContext("2d").drawImage(L,0,0,W,bt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+W+"x"+bt+")."),at}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),L;return L}function g(L){return L.generateMipmaps}function m(L){i.generateMipmap(L)}function _(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(L,T,B,q,j=!1){if(L!==null){if(i[L]!==void 0)return i[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let W=T;if(T===i.RED&&(B===i.FLOAT&&(W=i.R32F),B===i.HALF_FLOAT&&(W=i.R16F),B===i.UNSIGNED_BYTE&&(W=i.R8)),T===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(W=i.R8UI),B===i.UNSIGNED_SHORT&&(W=i.R16UI),B===i.UNSIGNED_INT&&(W=i.R32UI),B===i.BYTE&&(W=i.R8I),B===i.SHORT&&(W=i.R16I),B===i.INT&&(W=i.R32I)),T===i.RG&&(B===i.FLOAT&&(W=i.RG32F),B===i.HALF_FLOAT&&(W=i.RG16F),B===i.UNSIGNED_BYTE&&(W=i.RG8)),T===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(W=i.RG8UI),B===i.UNSIGNED_SHORT&&(W=i.RG16UI),B===i.UNSIGNED_INT&&(W=i.RG32UI),B===i.BYTE&&(W=i.RG8I),B===i.SHORT&&(W=i.RG16I),B===i.INT&&(W=i.RG32I)),T===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(W=i.RGB8UI),B===i.UNSIGNED_SHORT&&(W=i.RGB16UI),B===i.UNSIGNED_INT&&(W=i.RGB32UI),B===i.BYTE&&(W=i.RGB8I),B===i.SHORT&&(W=i.RGB16I),B===i.INT&&(W=i.RGB32I)),T===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(W=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(W=i.RGBA16UI),B===i.UNSIGNED_INT&&(W=i.RGBA32UI),B===i.BYTE&&(W=i.RGBA8I),B===i.SHORT&&(W=i.RGBA16I),B===i.INT&&(W=i.RGBA32I)),T===i.RGB&&B===i.UNSIGNED_INT_5_9_9_9_REV&&(W=i.RGB9_E5),T===i.RGBA){let bt=j?Xr:qt.getTransfer(q);B===i.FLOAT&&(W=i.RGBA32F),B===i.HALF_FLOAT&&(W=i.RGBA16F),B===i.UNSIGNED_BYTE&&(W=bt===ie?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(W=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(W=i.RGB5_A1)}return(W===i.R16F||W===i.R32F||W===i.RG16F||W===i.RG32F||W===i.RGBA16F||W===i.RGBA32F)&&t.get("EXT_color_buffer_float"),W}function v(L,T){let B;return L?T===null||T===Oi||T===rr?B=i.DEPTH24_STENCIL8:T===$n?B=i.DEPTH32F_STENCIL8:T===ir&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Oi||T===rr?B=i.DEPTH_COMPONENT24:T===$n?B=i.DEPTH_COMPONENT32F:T===ir&&(B=i.DEPTH_COMPONENT16),B}function w(L,T){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==gn&&L.minFilter!==Rn?Math.log2(Math.max(T.width,T.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?T.mipmaps.length:1}function b(L){let T=L.target;T.removeEventListener("dispose",b),C(T),T.isVideoTexture&&h.delete(T)}function S(L){let T=L.target;T.removeEventListener("dispose",S),M(T)}function C(L){let T=n.get(L);if(T.__webglInit===void 0)return;let B=L.source,q=d.get(B);if(q){let j=q[T.__cacheKey];j.usedTimes--,j.usedTimes===0&&E(L),Object.keys(q).length===0&&d.delete(B)}n.remove(L)}function E(L){let T=n.get(L);i.deleteTexture(T.__webglTexture);let B=L.source,q=d.get(B);delete q[T.__cacheKey],a.memory.textures--}function M(L){let T=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(T.__webglFramebuffer[q]))for(let j=0;j<T.__webglFramebuffer[q].length;j++)i.deleteFramebuffer(T.__webglFramebuffer[q][j]);else i.deleteFramebuffer(T.__webglFramebuffer[q]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[q])}else{if(Array.isArray(T.__webglFramebuffer))for(let q=0;q<T.__webglFramebuffer.length;q++)i.deleteFramebuffer(T.__webglFramebuffer[q]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let q=0;q<T.__webglColorRenderbuffer.length;q++)T.__webglColorRenderbuffer[q]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[q]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let B=L.textures;for(let q=0,j=B.length;q<j;q++){let W=n.get(B[q]);W.__webglTexture&&(i.deleteTexture(W.__webglTexture),a.memory.textures--),n.remove(B[q])}n.remove(L)}let R=0;function P(){R=0}function I(){let L=R;return L>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),R+=1,L}function O(L){let T=[];return T.push(L.wrapS),T.push(L.wrapT),T.push(L.wrapR||0),T.push(L.magFilter),T.push(L.minFilter),T.push(L.anisotropy),T.push(L.internalFormat),T.push(L.format),T.push(L.type),T.push(L.generateMipmaps),T.push(L.premultiplyAlpha),T.push(L.flipY),T.push(L.unpackAlignment),T.push(L.colorSpace),T.join()}function G(L,T){let B=n.get(L);if(L.isVideoTexture&&Ct(L),L.isRenderTargetTexture===!1&&L.version>0&&B.__version!==L.version){let q=L.image;if(q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Mt(B,L,T);return}}e.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+T)}function z(L,T){let B=n.get(L);if(L.version>0&&B.__version!==L.version){Mt(B,L,T);return}e.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+T)}function tt(L,T){let B=n.get(L);if(L.version>0&&B.__version!==L.version){Mt(B,L,T);return}e.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+T)}function $(L,T){let B=n.get(L);if(L.version>0&&B.__version!==L.version){ut(B,L,T);return}e.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+T)}let ot={[wo]:i.REPEAT,[Ai]:i.CLAMP_TO_EDGE,[Eo]:i.MIRRORED_REPEAT},dt={[gn]:i.NEAREST,[Yf]:i.NEAREST_MIPMAP_NEAREST,[pa]:i.NEAREST_MIPMAP_LINEAR,[Rn]:i.LINEAR,[al]:i.LINEAR_MIPMAP_NEAREST,[Fi]:i.LINEAR_MIPMAP_LINEAR},Et={[Qf]:i.NEVER,[rp]:i.ALWAYS,[tp]:i.LESS,[Vh]:i.LEQUAL,[ep]:i.EQUAL,[sp]:i.GEQUAL,[np]:i.GREATER,[ip]:i.NOTEQUAL};function $t(L,T){if(T.type===$n&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===Rn||T.magFilter===al||T.magFilter===pa||T.magFilter===Fi||T.minFilter===Rn||T.minFilter===al||T.minFilter===pa||T.minFilter===Fi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,ot[T.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,ot[T.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,ot[T.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,dt[T.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,dt[T.minFilter]),T.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,Et[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===gn||T.minFilter!==pa&&T.minFilter!==Fi||T.type===$n&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let B=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function re(L,T){let B=!1;L.__webglInit===void 0&&(L.__webglInit=!0,T.addEventListener("dispose",b));let q=T.source,j=d.get(q);j===void 0&&(j={},d.set(q,j));let W=O(T);if(W!==L.__cacheKey){j[W]===void 0&&(j[W]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),j[W].usedTimes++;let bt=j[L.__cacheKey];bt!==void 0&&(j[L.__cacheKey].usedTimes--,bt.usedTimes===0&&E(T)),L.__cacheKey=W,L.__webglTexture=j[W].texture}return B}function X(L,T,B){return Math.floor(Math.floor(L/B)/T)}function it(L,T,B,q){let W=L.updateRanges;if(W.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,B,q,T.data);else{W.sort((Z,ft)=>Z.start-ft.start);let bt=0;for(let Z=1;Z<W.length;Z++){let ft=W[bt],Lt=W[Z],Pt=ft.start+ft.count,st=X(Lt.start,T.width,4),kt=X(ft.start,T.width,4);Lt.start<=Pt+1&&st===kt&&X(Lt.start+Lt.count-1,T.width,4)===st?ft.count=Math.max(ft.count,Lt.start+Lt.count-ft.start):(++bt,W[bt]=Lt)}W.length=bt+1;let at=i.getParameter(i.UNPACK_ROW_LENGTH),vt=i.getParameter(i.UNPACK_SKIP_PIXELS),_t=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let Z=0,ft=W.length;Z<ft;Z++){let Lt=W[Z],Pt=Math.floor(Lt.start/4),st=Math.ceil(Lt.count/4),kt=Pt%T.width,k=Math.floor(Pt/T.width),lt=st,J=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,kt),i.pixelStorei(i.UNPACK_SKIP_ROWS,k),e.texSubImage2D(i.TEXTURE_2D,0,kt,k,lt,J,B,q,T.data)}L.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,at),i.pixelStorei(i.UNPACK_SKIP_PIXELS,vt),i.pixelStorei(i.UNPACK_SKIP_ROWS,_t)}}function Mt(L,T,B){let q=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(q=i.TEXTURE_3D);let j=re(L,T),W=T.source;e.bindTexture(q,L.__webglTexture,i.TEXTURE0+B);let bt=n.get(W);if(W.version!==bt.__version||j===!0){e.activeTexture(i.TEXTURE0+B);let at=qt.getPrimaries(qt.workingColorSpace),vt=T.colorSpace===fi?null:qt.getPrimaries(T.colorSpace),_t=T.colorSpace===fi||at===vt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,_t);let Z=p(T.image,!1,s.maxTextureSize);Z=Ht(T,Z);let ft=r.convert(T.format,T.colorSpace),Lt=r.convert(T.type),Pt=x(T.internalFormat,ft,Lt,T.colorSpace,T.isVideoTexture);$t(q,T);let st,kt=T.mipmaps,k=T.isVideoTexture!==!0,lt=bt.__version===void 0||j===!0,J=W.dataReady,mt=w(T,Z);if(T.isDepthTexture)Pt=v(T.format===ar,T.type),lt&&(k?e.texStorage2D(i.TEXTURE_2D,1,Pt,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,Pt,Z.width,Z.height,0,ft,Lt,null));else if(T.isDataTexture)if(kt.length>0){k&&lt&&e.texStorage2D(i.TEXTURE_2D,mt,Pt,kt[0].width,kt[0].height);for(let K=0,Y=kt.length;K<Y;K++)st=kt[K],k?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,ft,Lt,st.data):e.texImage2D(i.TEXTURE_2D,K,Pt,st.width,st.height,0,ft,Lt,st.data);T.generateMipmaps=!1}else k?(lt&&e.texStorage2D(i.TEXTURE_2D,mt,Pt,Z.width,Z.height),J&&it(T,Z,ft,Lt)):e.texImage2D(i.TEXTURE_2D,0,Pt,Z.width,Z.height,0,ft,Lt,Z.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){k&&lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,Pt,kt[0].width,kt[0].height,Z.depth);for(let K=0,Y=kt.length;K<Y;K++)if(st=kt[K],T.format!==xn)if(ft!==null)if(k){if(J)if(T.layerUpdates.size>0){let gt=Jh(st.width,st.height,T.format,T.type);for(let Ft of T.layerUpdates){let ce=st.data.subarray(Ft*gt/st.data.BYTES_PER_ELEMENT,(Ft+1)*gt/st.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,Ft,st.width,st.height,1,ft,ce)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,st.width,st.height,Z.depth,ft,st.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,K,Pt,st.width,st.height,Z.depth,0,st.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else k?J&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,st.width,st.height,Z.depth,ft,Lt,st.data):e.texImage3D(i.TEXTURE_2D_ARRAY,K,Pt,st.width,st.height,Z.depth,0,ft,Lt,st.data)}else{k&&lt&&e.texStorage2D(i.TEXTURE_2D,mt,Pt,kt[0].width,kt[0].height);for(let K=0,Y=kt.length;K<Y;K++)st=kt[K],T.format!==xn?ft!==null?k?J&&e.compressedTexSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,ft,st.data):e.compressedTexImage2D(i.TEXTURE_2D,K,Pt,st.width,st.height,0,st.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):k?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,ft,Lt,st.data):e.texImage2D(i.TEXTURE_2D,K,Pt,st.width,st.height,0,ft,Lt,st.data)}else if(T.isDataArrayTexture)if(k){if(lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,Pt,Z.width,Z.height,Z.depth),J)if(T.layerUpdates.size>0){let K=Jh(Z.width,Z.height,T.format,T.type);for(let Y of T.layerUpdates){let gt=Z.data.subarray(Y*K/Z.data.BYTES_PER_ELEMENT,(Y+1)*K/Z.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Y,Z.width,Z.height,1,ft,Lt,gt)}T.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ft,Lt,Z.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Pt,Z.width,Z.height,Z.depth,0,ft,Lt,Z.data);else if(T.isData3DTexture)k?(lt&&e.texStorage3D(i.TEXTURE_3D,mt,Pt,Z.width,Z.height,Z.depth),J&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ft,Lt,Z.data)):e.texImage3D(i.TEXTURE_3D,0,Pt,Z.width,Z.height,Z.depth,0,ft,Lt,Z.data);else if(T.isFramebufferTexture){if(lt)if(k)e.texStorage2D(i.TEXTURE_2D,mt,Pt,Z.width,Z.height);else{let K=Z.width,Y=Z.height;for(let gt=0;gt<mt;gt++)e.texImage2D(i.TEXTURE_2D,gt,Pt,K,Y,0,ft,Lt,null),K>>=1,Y>>=1}}else if(kt.length>0){if(k&&lt){let K=Ae(kt[0]);e.texStorage2D(i.TEXTURE_2D,mt,Pt,K.width,K.height)}for(let K=0,Y=kt.length;K<Y;K++)st=kt[K],k?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,ft,Lt,st):e.texImage2D(i.TEXTURE_2D,K,Pt,ft,Lt,st);T.generateMipmaps=!1}else if(k){if(lt){let K=Ae(Z);e.texStorage2D(i.TEXTURE_2D,mt,Pt,K.width,K.height)}J&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ft,Lt,Z)}else e.texImage2D(i.TEXTURE_2D,0,Pt,ft,Lt,Z);g(T)&&m(q),bt.__version=W.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function ut(L,T,B){if(T.image.length!==6)return;let q=re(L,T),j=T.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+B);let W=n.get(j);if(j.version!==W.__version||q===!0){e.activeTexture(i.TEXTURE0+B);let bt=qt.getPrimaries(qt.workingColorSpace),at=T.colorSpace===fi?null:qt.getPrimaries(T.colorSpace),vt=T.colorSpace===fi||bt===at?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);let _t=T.isCompressedTexture||T.image[0].isCompressedTexture,Z=T.image[0]&&T.image[0].isDataTexture,ft=[];for(let Y=0;Y<6;Y++)!_t&&!Z?ft[Y]=p(T.image[Y],!0,s.maxCubemapSize):ft[Y]=Z?T.image[Y].image:T.image[Y],ft[Y]=Ht(T,ft[Y]);let Lt=ft[0],Pt=r.convert(T.format,T.colorSpace),st=r.convert(T.type),kt=x(T.internalFormat,Pt,st,T.colorSpace),k=T.isVideoTexture!==!0,lt=W.__version===void 0||q===!0,J=j.dataReady,mt=w(T,Lt);$t(i.TEXTURE_CUBE_MAP,T);let K;if(_t){k&&lt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,kt,Lt.width,Lt.height);for(let Y=0;Y<6;Y++){K=ft[Y].mipmaps;for(let gt=0;gt<K.length;gt++){let Ft=K[gt];T.format!==xn?Pt!==null?k?J&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,0,0,Ft.width,Ft.height,Pt,Ft.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,kt,Ft.width,Ft.height,0,Ft.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):k?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,0,0,Ft.width,Ft.height,Pt,st,Ft.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,kt,Ft.width,Ft.height,0,Pt,st,Ft.data)}}}else{if(K=T.mipmaps,k&&lt){K.length>0&&mt++;let Y=Ae(ft[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,kt,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(Z){k?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,ft[Y].width,ft[Y].height,Pt,st,ft[Y].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,kt,ft[Y].width,ft[Y].height,0,Pt,st,ft[Y].data);for(let gt=0;gt<K.length;gt++){let ce=K[gt].image[Y].image;k?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,0,0,ce.width,ce.height,Pt,st,ce.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,kt,ce.width,ce.height,0,Pt,st,ce.data)}}else{k?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,Pt,st,ft[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,kt,Pt,st,ft[Y]);for(let gt=0;gt<K.length;gt++){let Ft=K[gt];k?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,0,0,Pt,st,Ft.image[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,kt,Pt,st,Ft.image[Y])}}}g(T)&&m(i.TEXTURE_CUBE_MAP),W.__version=j.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function St(L,T,B,q,j,W){let bt=r.convert(B.format,B.colorSpace),at=r.convert(B.type),vt=x(B.internalFormat,bt,at,B.colorSpace),_t=n.get(T),Z=n.get(B);if(Z.__renderTarget=T,!_t.__hasExternalTextures){let ft=Math.max(1,T.width>>W),Lt=Math.max(1,T.height>>W);j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?e.texImage3D(j,W,vt,ft,Lt,T.depth,0,bt,at,null):e.texImage2D(j,W,vt,ft,Lt,0,bt,at,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),Xt(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,j,Z.__webglTexture,0,xt(T)):(j===i.TEXTURE_2D||j>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,j,Z.__webglTexture,W),e.bindFramebuffer(i.FRAMEBUFFER,null)}function jt(L,T,B){if(i.bindRenderbuffer(i.RENDERBUFFER,L),T.depthBuffer){let q=T.depthTexture,j=q&&q.isDepthTexture?q.type:null,W=v(T.stencilBuffer,j),bt=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=xt(T);Xt(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at,W,T.width,T.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,at,W,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,W,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,bt,i.RENDERBUFFER,L)}else{let q=T.textures;for(let j=0;j<q.length;j++){let W=q[j],bt=r.convert(W.format,W.colorSpace),at=r.convert(W.type),vt=x(W.internalFormat,bt,at,W.colorSpace),_t=xt(T);B&&Xt(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,_t,vt,T.width,T.height):Xt(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_t,vt,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,vt,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function It(L,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let q=n.get(T.depthTexture);q.__renderTarget=T,(!q.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),G(T.depthTexture,0);let j=q.__webglTexture,W=xt(T);if(T.depthTexture.format===Xs)Xt(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,j,0,W):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,j,0);else if(T.depthTexture.format===ar)Xt(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,j,0,W):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,j,0);else throw new Error("Unknown depthTexture format")}function pe(L){let T=n.get(L),B=L.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==L.depthTexture){let q=L.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),q){let j=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,q.removeEventListener("dispose",j)};q.addEventListener("dispose",j),T.__depthDisposeCallback=j}T.__boundDepthTexture=q}if(L.depthTexture&&!T.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");let q=L.texture.mipmaps;q&&q.length>0?It(T.__webglFramebuffer[0],L):It(T.__webglFramebuffer,L)}else if(B){T.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[q]),T.__webglDepthbuffer[q]===void 0)T.__webglDepthbuffer[q]=i.createRenderbuffer(),jt(T.__webglDepthbuffer[q],L,!1);else{let j=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=T.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,W),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,W)}}else{let q=L.texture.mipmaps;if(q&&q.length>0?e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),jt(T.__webglDepthbuffer,L,!1);else{let j=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,W),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,W)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function me(L,T,B){let q=n.get(L);T!==void 0&&St(q.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&pe(L)}function Zt(L){let T=L.texture,B=n.get(L),q=n.get(T);L.addEventListener("dispose",S);let j=L.textures,W=L.isWebGLCubeRenderTarget===!0,bt=j.length>1;if(bt||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=T.version,a.memory.textures++),W){B.__webglFramebuffer=[];for(let at=0;at<6;at++)if(T.mipmaps&&T.mipmaps.length>0){B.__webglFramebuffer[at]=[];for(let vt=0;vt<T.mipmaps.length;vt++)B.__webglFramebuffer[at][vt]=i.createFramebuffer()}else B.__webglFramebuffer[at]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){B.__webglFramebuffer=[];for(let at=0;at<T.mipmaps.length;at++)B.__webglFramebuffer[at]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(bt)for(let at=0,vt=j.length;at<vt;at++){let _t=n.get(j[at]);_t.__webglTexture===void 0&&(_t.__webglTexture=i.createTexture(),a.memory.textures++)}if(L.samples>0&&Xt(L)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let at=0;at<j.length;at++){let vt=j[at];B.__webglColorRenderbuffer[at]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[at]);let _t=r.convert(vt.format,vt.colorSpace),Z=r.convert(vt.type),ft=x(vt.internalFormat,_t,Z,vt.colorSpace,L.isXRRenderTarget===!0),Lt=xt(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,Lt,ft,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.RENDERBUFFER,B.__webglColorRenderbuffer[at])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),jt(B.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(W){e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),$t(i.TEXTURE_CUBE_MAP,T);for(let at=0;at<6;at++)if(T.mipmaps&&T.mipmaps.length>0)for(let vt=0;vt<T.mipmaps.length;vt++)St(B.__webglFramebuffer[at][vt],L,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+at,vt);else St(B.__webglFramebuffer[at],L,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+at,0);g(T)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(bt){for(let at=0,vt=j.length;at<vt;at++){let _t=j[at],Z=n.get(_t);e.bindTexture(i.TEXTURE_2D,Z.__webglTexture),$t(i.TEXTURE_2D,_t),St(B.__webglFramebuffer,L,_t,i.COLOR_ATTACHMENT0+at,i.TEXTURE_2D,0),g(_t)&&m(i.TEXTURE_2D)}e.unbindTexture()}else{let at=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(at=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(at,q.__webglTexture),$t(at,T),T.mipmaps&&T.mipmaps.length>0)for(let vt=0;vt<T.mipmaps.length;vt++)St(B.__webglFramebuffer[vt],L,T,i.COLOR_ATTACHMENT0,at,vt);else St(B.__webglFramebuffer,L,T,i.COLOR_ATTACHMENT0,at,0);g(T)&&m(at),e.unbindTexture()}L.depthBuffer&&pe(L)}function D(L){let T=L.textures;for(let B=0,q=T.length;B<q;B++){let j=T[B];if(g(j)){let W=_(L),bt=n.get(j).__webglTexture;e.bindTexture(W,bt),m(W),e.unbindTexture()}}}let $e=[],Jt=[];function ae(L){if(L.samples>0){if(Xt(L)===!1){let T=L.textures,B=L.width,q=L.height,j=i.COLOR_BUFFER_BIT,W=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,bt=n.get(L),at=T.length>1;if(at)for(let _t=0;_t<T.length;_t++)e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,bt.__webglMultisampledFramebuffer);let vt=L.texture.mipmaps;vt&&vt.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let _t=0;_t<T.length;_t++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(j|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(j|=i.STENCIL_BUFFER_BIT)),at){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,bt.__webglColorRenderbuffer[_t]);let Z=n.get(T[_t]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Z,0)}i.blitFramebuffer(0,0,B,q,0,0,B,q,j,i.NEAREST),l===!0&&($e.length=0,Jt.length=0,$e.push(i.COLOR_ATTACHMENT0+_t),L.depthBuffer&&L.resolveDepthBuffer===!1&&($e.push(W),Jt.push(W),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Jt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,$e))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),at)for(let _t=0;_t<T.length;_t++){e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,bt.__webglColorRenderbuffer[_t]);let Z=n.get(T[_t]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,Z,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){let T=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function xt(L){return Math.min(s.maxSamples,L.samples)}function Xt(L){let T=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Ct(L){let T=a.render.frame;h.get(L)!==T&&(h.set(L,T),L.update())}function Ht(L,T){let B=L.colorSpace,q=L.format,j=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||B!==ns&&B!==fi&&(qt.getTransfer(B)===ie?(q!==xn||j!==Gn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),T}function Ae(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=P,this.setTexture2D=G,this.setTexture2DArray=z,this.setTexture3D=tt,this.setTextureCube=$,this.rebindTextures=me,this.setupRenderTarget=Zt,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=ae,this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=St,this.useMultisampledRTT=Xt}function b_(i,t){function e(n,s=fi){let r,a=qt.getTransfer(s);if(n===Gn)return i.UNSIGNED_BYTE;if(n===ll)return i.UNSIGNED_SHORT_4_4_4_4;if(n===cl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Nh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Uh)return i.BYTE;if(n===kh)return i.SHORT;if(n===ir)return i.UNSIGNED_SHORT;if(n===ol)return i.INT;if(n===Oi)return i.UNSIGNED_INT;if(n===$n)return i.FLOAT;if(n===sr)return i.HALF_FLOAT;if(n===Fh)return i.ALPHA;if(n===Oh)return i.RGB;if(n===xn)return i.RGBA;if(n===Xs)return i.DEPTH_COMPONENT;if(n===ar)return i.DEPTH_STENCIL;if(n===Bh)return i.RED;if(n===hl)return i.RED_INTEGER;if(n===Hh)return i.RG;if(n===ul)return i.RG_INTEGER;if(n===dl)return i.RGBA_INTEGER;if(n===ma||n===ga||n===ya||n===va)if(a===ie)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ma)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ma)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ga)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===va)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===fl||n===pl||n===ml||n===gl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===fl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===pl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ml)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===gl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===yl||n===vl||n===xl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===yl||n===vl)return a===ie?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===xl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===bl||n===_l||n===Ml||n===Sl||n===wl||n===El||n===Tl||n===Al||n===Cl||n===Rl||n===Pl||n===Ll||n===Il||n===Dl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===bl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===_l)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ml)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Sl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===wl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===El)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Tl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Al)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Cl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Rl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Pl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ll)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Il)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Dl)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===xa||n===Ul||n===kl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===xa)return a===ie?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ul)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===kl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===zh||n===Nl||n===Fl||n===Ol)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===xa)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Nl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ol)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===rr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var __=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,M_=`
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

}`,hu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Je,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new In({vertexShader:__,fragmentShader:M_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new De(new aa(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},uu=class extends Fn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,y=null,p=new hu,g=e.getContextAttributes(),m=null,_=null,x=[],v=[],w=new At,b=null,S=new He;S.viewport=new xe;let C=new He;C.viewport=new xe;let E=[S,C],M=new jo,R=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let it=x[X];return it===void 0&&(it=new Js,x[X]=it),it.getTargetRaySpace()},this.getControllerGrip=function(X){let it=x[X];return it===void 0&&(it=new Js,x[X]=it),it.getGripSpace()},this.getHand=function(X){let it=x[X];return it===void 0&&(it=new Js,x[X]=it),it.getHandSpace()};function I(X){let it=v.indexOf(X.inputSource);if(it===-1)return;let Mt=x[it];Mt!==void 0&&(Mt.update(X.inputSource,X.frame,c||a),Mt.dispatchEvent({type:X.type,data:X.inputSource}))}function O(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",G);for(let X=0;X<x.length;X++){let it=v[X];it!==null&&(v[X]=null,x[X].disconnect(it))}R=null,P=null,p.reset(),t.setRenderTarget(m),f=null,d=null,u=null,s=null,_=null,re.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",O),s.addEventListener("inputsourceschange",G),g.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(w),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,ut=null,St=null;g.depth&&(St=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=g.stencil?ar:Xs,ut=g.stencil?rr:Oi);let jt={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(jt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),_=new On(d.textureWidth,d.textureHeight,{format:xn,type:Gn,depthTexture:new ra(d.textureWidth,d.textureHeight,ut,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let Mt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Mt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new On(f.framebufferWidth,f.framebufferHeight,{format:xn,type:Gn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),re.setContext(s),re.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function G(X){for(let it=0;it<X.removed.length;it++){let Mt=X.removed[it],ut=v.indexOf(Mt);ut>=0&&(v[ut]=null,x[ut].disconnect(Mt))}for(let it=0;it<X.added.length;it++){let Mt=X.added[it],ut=v.indexOf(Mt);if(ut===-1){for(let jt=0;jt<x.length;jt++)if(jt>=v.length){v.push(Mt),ut=jt;break}else if(v[jt]===null){v[jt]=Mt,ut=jt;break}if(ut===-1)break}let St=x[ut];St&&St.connect(Mt)}}let z=new U,tt=new U;function $(X,it,Mt){z.setFromMatrixPosition(it.matrixWorld),tt.setFromMatrixPosition(Mt.matrixWorld);let ut=z.distanceTo(tt),St=it.projectionMatrix.elements,jt=Mt.projectionMatrix.elements,It=St[14]/(St[10]-1),pe=St[14]/(St[10]+1),me=(St[9]+1)/St[5],Zt=(St[9]-1)/St[5],D=(St[8]-1)/St[0],$e=(jt[8]+1)/jt[0],Jt=It*D,ae=It*$e,xt=ut/(-D+$e),Xt=xt*-D;if(it.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Xt),X.translateZ(xt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),St[10]===-1)X.projectionMatrix.copy(it.projectionMatrix),X.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let Ct=It+xt,Ht=pe+xt,Ae=Jt-Xt,L=ae+(ut-Xt),T=me*pe/Ht*Ct,B=Zt*pe/Ht*Ct;X.projectionMatrix.makePerspective(Ae,L,T,B,Ct,Ht),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function ot(X,it){it===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(it.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let it=X.near,Mt=X.far;p.texture!==null&&(p.depthNear>0&&(it=p.depthNear),p.depthFar>0&&(Mt=p.depthFar)),M.near=C.near=S.near=it,M.far=C.far=S.far=Mt,(R!==M.near||P!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),R=M.near,P=M.far),S.layers.mask=X.layers.mask|2,C.layers.mask=X.layers.mask|4,M.layers.mask=S.layers.mask|C.layers.mask;let ut=X.parent,St=M.cameras;ot(M,ut);for(let jt=0;jt<St.length;jt++)ot(St[jt],ut);St.length===2?$(M,S,C):M.projectionMatrix.copy(S.projectionMatrix),dt(X,M,ut)};function dt(X,it,Mt){Mt===null?X.matrix.copy(it.matrixWorld):(X.matrix.copy(Mt.matrixWorld),X.matrix.invert(),X.matrix.multiply(it.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(it.projectionMatrix),X.projectionMatrixInverse.copy(it.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Ys*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(X){l=X,d!==null&&(d.fixedFoveation=X),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=X)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(M)};let Et=null;function $t(X,it){if(h=it.getViewerPose(c||a),y=it,h!==null){let Mt=h.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let ut=!1;Mt.length!==M.cameras.length&&(M.cameras.length=0,ut=!0);for(let It=0;It<Mt.length;It++){let pe=Mt[It],me=null;if(f!==null)me=f.getViewport(pe);else{let D=u.getViewSubImage(d,pe);me=D.viewport,It===0&&(t.setRenderTargetTextures(_,D.colorTexture,D.depthStencilTexture),t.setRenderTarget(_))}let Zt=E[It];Zt===void 0&&(Zt=new He,Zt.layers.enable(It),Zt.viewport=new xe,E[It]=Zt),Zt.matrix.fromArray(pe.transform.matrix),Zt.matrix.decompose(Zt.position,Zt.quaternion,Zt.scale),Zt.projectionMatrix.fromArray(pe.projectionMatrix),Zt.projectionMatrixInverse.copy(Zt.projectionMatrix).invert(),Zt.viewport.set(me.x,me.y,me.width,me.height),It===0&&(M.matrix.copy(Zt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ut===!0&&M.cameras.push(Zt)}let St=s.enabledFeatures;if(St&&St.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){let It=u.getDepthInformation(Mt[0]);It&&It.isValid&&It.texture&&p.init(t,It,s.renderState)}}for(let Mt=0;Mt<x.length;Mt++){let ut=v[Mt],St=x[Mt];ut!==null&&St!==void 0&&St.update(ut,it,c||a)}Et&&Et(X,it),it.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:it}),y=null}let re=new Fp;re.setAnimationLoop($t),this.setAnimationLoop=function(X){Et=X},this.dispose=function(){}}},us=new Bn,S_=new fe;function w_(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Yh(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,_,x,v){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),y(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),p(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,_,x):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Ye&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Ye&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let _=t.get(m),x=_.envMap,v=_.envMapRotation;x&&(g.envMap.value=x,us.copy(v),us.x*=-1,us.y*=-1,us.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(us.y*=-1,us.z*=-1),g.envMapRotation.value.setFromMatrix4(S_.makeRotationFromEuler(us)),g.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,_,x){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*_,g.scale.value=x*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,_){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ye&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function y(g,m){m.matcap&&(g.matcap.value=m.matcap)}function p(g,m){let _=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function E_(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,x){let v=x.program;n.uniformBlockBinding(_,v)}function c(_,x){let v=s[_.id];v===void 0&&(y(_),v=h(_),s[_.id]=v,_.addEventListener("dispose",g));let w=x.program;n.updateUBOMapping(_,w);let b=t.render.frame;r[_.id]!==b&&(d(_),r[_.id]=b)}function h(_){let x=u();_.__bindingPointIndex=x;let v=i.createBuffer(),w=_.__size,b=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,w,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,v),v}function u(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(_){let x=s[_.id],v=_.uniforms,w=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let b=0,S=v.length;b<S;b++){let C=Array.isArray(v[b])?v[b]:[v[b]];for(let E=0,M=C.length;E<M;E++){let R=C[E];if(f(R,b,E,w)===!0){let P=R.__offset,I=Array.isArray(R.value)?R.value:[R.value],O=0;for(let G=0;G<I.length;G++){let z=I[G],tt=p(z);typeof z=="number"||typeof z=="boolean"?(R.__data[0]=z,i.bufferSubData(i.UNIFORM_BUFFER,P+O,R.__data)):z.isMatrix3?(R.__data[0]=z.elements[0],R.__data[1]=z.elements[1],R.__data[2]=z.elements[2],R.__data[3]=0,R.__data[4]=z.elements[3],R.__data[5]=z.elements[4],R.__data[6]=z.elements[5],R.__data[7]=0,R.__data[8]=z.elements[6],R.__data[9]=z.elements[7],R.__data[10]=z.elements[8],R.__data[11]=0):(z.toArray(R.__data,O),O+=tt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,P,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(_,x,v,w){let b=_.value,S=x+"_"+v;if(w[S]===void 0)return typeof b=="number"||typeof b=="boolean"?w[S]=b:w[S]=b.clone(),!0;{let C=w[S];if(typeof b=="number"||typeof b=="boolean"){if(C!==b)return w[S]=b,!0}else if(C.equals(b)===!1)return C.copy(b),!0}return!1}function y(_){let x=_.uniforms,v=0,w=16;for(let S=0,C=x.length;S<C;S++){let E=Array.isArray(x[S])?x[S]:[x[S]];for(let M=0,R=E.length;M<R;M++){let P=E[M],I=Array.isArray(P.value)?P.value:[P.value];for(let O=0,G=I.length;O<G;O++){let z=I[O],tt=p(z),$=v%w,ot=$%tt.boundary,dt=$+ot;v+=ot,dt!==0&&w-dt<tt.storage&&(v+=w-dt),P.__data=new Float32Array(tt.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=v,v+=tt.storage}}}let b=v%w;return b>0&&(v+=w-b),_.__size=v,_.__cache={},this}function p(_){let x={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(x.boundary=4,x.storage=4):_.isVector2?(x.boundary=8,x.storage=8):_.isVector3||_.isColor?(x.boundary=16,x.storage=12):_.isVector4?(x.boundary=16,x.storage=16):_.isMatrix3?(x.boundary=48,x.storage=48):_.isMatrix4?(x.boundary=64,x.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),x}function g(_){let x=_.target;x.removeEventListener("dispose",g);let v=a.indexOf(x.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function m(){for(let _ in s)i.deleteBuffer(s[_]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var Gl=class{constructor(t={}){let{canvas:e=ap(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let y=new Uint32Array(4),p=new Int32Array(4),g=null,m=null,_=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,w=!1;this._outputColorSpace=Xe;let b=0,S=0,C=null,E=-1,M=null,R=new xe,P=new xe,I=null,O=new Gt(0),G=0,z=e.width,tt=e.height,$=1,ot=null,dt=null,Et=new xe(0,0,z,tt),$t=new xe(0,0,z,tt),re=!1,X=new sa,it=!1,Mt=!1,ut=new fe,St=new fe,jt=new U,It=new xe,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},me=!1;function Zt(){return C===null?$:1}let D=n;function $e(A,N){return e.getContext(A,N)}try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Zo}`),e.addEventListener("webglcontextlost",mt,!1),e.addEventListener("webglcontextrestored",K,!1),e.addEventListener("webglcontextcreationerror",Y,!1),D===null){let N="webgl2";if(D=$e(N,A),D===null)throw $e(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Jt,ae,xt,Xt,Ct,Ht,Ae,L,T,B,q,j,W,bt,at,vt,_t,Z,ft,Lt,Pt,st,kt,k;function lt(){Jt=new Gx(D),Jt.init(),st=new b_(D,Jt),ae=new Nx(D,Jt,t,st),xt=new v_(D,Jt),ae.reverseDepthBuffer&&d&&xt.buffers.depth.setReversed(!0),Xt=new qx(D),Ct=new r_,Ht=new x_(D,Jt,xt,Ct,ae,st,Xt),Ae=new Ox(v),L=new Vx(v),T=new K0(D),kt=new Ux(D,T),B=new $x(D,T,Xt,kt),q=new Yx(D,B,T,Xt),ft=new Xx(D,ae,Ht),vt=new Fx(Ct),j=new s_(v,Ae,L,Jt,ae,kt,vt),W=new w_(v,Ct),bt=new o_,at=new f_(Jt),Z=new Dx(v,Ae,L,xt,q,f,l),_t=new g_(v,q,ae),k=new E_(D,Xt,ae,xt),Lt=new kx(D,Jt,Xt),Pt=new Wx(D,Jt,Xt),Xt.programs=j.programs,v.capabilities=ae,v.extensions=Jt,v.properties=Ct,v.renderLists=bt,v.shadowMap=_t,v.state=xt,v.info=Xt}lt();let J=new uu(v,D);this.xr=J,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let A=Jt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Jt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(A){A!==void 0&&($=A,this.setSize(z,tt,!1))},this.getSize=function(A){return A.set(z,tt)},this.setSize=function(A,N,H=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=A,tt=N,e.width=Math.floor(A*$),e.height=Math.floor(N*$),H===!0&&(e.style.width=A+"px",e.style.height=N+"px"),this.setViewport(0,0,A,N)},this.getDrawingBufferSize=function(A){return A.set(z*$,tt*$).floor()},this.setDrawingBufferSize=function(A,N,H){z=A,tt=N,$=H,e.width=Math.floor(A*H),e.height=Math.floor(N*H),this.setViewport(0,0,A,N)},this.getCurrentViewport=function(A){return A.copy(R)},this.getViewport=function(A){return A.copy(Et)},this.setViewport=function(A,N,H,V){A.isVector4?Et.set(A.x,A.y,A.z,A.w):Et.set(A,N,H,V),xt.viewport(R.copy(Et).multiplyScalar($).round())},this.getScissor=function(A){return A.copy($t)},this.setScissor=function(A,N,H,V){A.isVector4?$t.set(A.x,A.y,A.z,A.w):$t.set(A,N,H,V),xt.scissor(P.copy($t).multiplyScalar($).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(A){xt.setScissorTest(re=A)},this.setOpaqueSort=function(A){ot=A},this.setTransparentSort=function(A){dt=A},this.getClearColor=function(A){return A.copy(Z.getClearColor())},this.setClearColor=function(){Z.setClearColor(...arguments)},this.getClearAlpha=function(){return Z.getClearAlpha()},this.setClearAlpha=function(){Z.setClearAlpha(...arguments)},this.clear=function(A=!0,N=!0,H=!0){let V=0;if(A){let F=!1;if(C!==null){let Q=C.texture.format;F=Q===dl||Q===ul||Q===hl}if(F){let Q=C.texture.type,ct=Q===Gn||Q===Oi||Q===ir||Q===rr||Q===ll||Q===cl,yt=Z.getClearColor(),pt=Z.getClearAlpha(),Dt=yt.r,Ut=yt.g,wt=yt.b;ct?(y[0]=Dt,y[1]=Ut,y[2]=wt,y[3]=pt,D.clearBufferuiv(D.COLOR,0,y)):(p[0]=Dt,p[1]=Ut,p[2]=wt,p[3]=pt,D.clearBufferiv(D.COLOR,0,p))}else V|=D.COLOR_BUFFER_BIT}N&&(V|=D.DEPTH_BUFFER_BIT),H&&(V|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",mt,!1),e.removeEventListener("webglcontextrestored",K,!1),e.removeEventListener("webglcontextcreationerror",Y,!1),Z.dispose(),bt.dispose(),at.dispose(),Ct.dispose(),Ae.dispose(),L.dispose(),q.dispose(),kt.dispose(),k.dispose(),j.dispose(),J.dispose(),J.removeEventListener("sessionstart",Ku),J.removeEventListener("sessionend",Qu),Vi.stop()};function mt(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function K(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let A=Xt.autoReset,N=_t.enabled,H=_t.autoUpdate,V=_t.needsUpdate,F=_t.type;lt(),Xt.autoReset=A,_t.enabled=N,_t.autoUpdate=H,_t.needsUpdate=V,_t.type=F}function Y(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function gt(A){let N=A.target;N.removeEventListener("dispose",gt),Ft(N)}function Ft(A){ce(A),Ct.remove(A)}function ce(A){let N=Ct.get(A).programs;N!==void 0&&(N.forEach(function(H){j.releaseProgram(H)}),A.isShaderMaterial&&j.releaseShaderCache(A))}this.renderBufferDirect=function(A,N,H,V,F,Q){N===null&&(N=pe);let ct=F.isMesh&&F.matrixWorld.determinant()<0,yt=Cg(A,N,H,V,F);xt.setMaterial(V,ct);let pt=H.index,Dt=1;if(V.wireframe===!0){if(pt=B.getWireframeAttribute(H),pt===void 0)return;Dt=2}let Ut=H.drawRange,wt=H.attributes.position,Wt=Ut.start*Dt,te=(Ut.start+Ut.count)*Dt;Q!==null&&(Wt=Math.max(Wt,Q.start*Dt),te=Math.min(te,(Q.start+Q.count)*Dt)),pt!==null?(Wt=Math.max(Wt,0),te=Math.min(te,pt.count)):wt!=null&&(Wt=Math.max(Wt,0),te=Math.min(te,wt.count));let ge=te-Wt;if(ge<0||ge===1/0)return;kt.setup(F,V,yt,H,pt);let ve,Yt=Lt;if(pt!==null&&(ve=T.get(pt),Yt=Pt,Yt.setIndex(ve)),F.isMesh)V.wireframe===!0?(xt.setLineWidth(V.wireframeLinewidth*Zt()),Yt.setMode(D.LINES)):Yt.setMode(D.TRIANGLES);else if(F.isLine){let Rt=V.linewidth;Rt===void 0&&(Rt=1),xt.setLineWidth(Rt*Zt()),F.isLineSegments?Yt.setMode(D.LINES):F.isLineLoop?Yt.setMode(D.LINE_LOOP):Yt.setMode(D.LINE_STRIP)}else F.isPoints?Yt.setMode(D.POINTS):F.isSprite&&Yt.setMode(D.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)is("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Yt.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(Jt.get("WEBGL_multi_draw"))Yt.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let Rt=F._multiDrawStarts,ke=F._multiDrawCounts,Kt=F._multiDrawCount,wn=pt?T.get(pt).bytesPerElement:1,Ms=Ct.get(V).currentProgram.getUniforms();for(let nn=0;nn<Kt;nn++)Ms.setValue(D,"_gl_DrawID",nn),Yt.render(Rt[nn]/wn,ke[nn])}else if(F.isInstancedMesh)Yt.renderInstances(Wt,ge,F.count);else if(H.isInstancedBufferGeometry){let Rt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,ke=Math.min(H.instanceCount,Rt);Yt.renderInstances(Wt,ge,ke)}else Yt.render(Wt,ge)};function Qt(A,N,H){A.transparent===!0&&A.side===vn&&A.forceSinglePass===!1?(A.side=Ye,A.needsUpdate=!0,Fa(A,N,H),A.side=li,A.needsUpdate=!0,Fa(A,N,H),A.side=vn):Fa(A,N,H)}this.compile=function(A,N,H=null){H===null&&(H=A),m=at.get(H),m.init(N),x.push(m),H.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(m.pushLight(F),F.castShadow&&m.pushShadow(F))}),A!==H&&A.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(m.pushLight(F),F.castShadow&&m.pushShadow(F))}),m.setupLights();let V=new Set;return A.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let Q=F.material;if(Q)if(Array.isArray(Q))for(let ct=0;ct<Q.length;ct++){let yt=Q[ct];Qt(yt,H,F),V.add(yt)}else Qt(Q,H,F),V.add(Q)}),m=x.pop(),V},this.compileAsync=function(A,N,H=null){let V=this.compile(A,N,H);return new Promise(F=>{function Q(){if(V.forEach(function(ct){Ct.get(ct).currentProgram.isReady()&&V.delete(ct)}),V.size===0){F(A);return}setTimeout(Q,10)}Jt.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let Sn=null;function Zn(A){Sn&&Sn(A)}function Ku(){Vi.stop()}function Qu(){Vi.start()}let Vi=new Fp;Vi.setAnimationLoop(Zn),typeof self<"u"&&Vi.setContext(self),this.setAnimationLoop=function(A){Sn=A,J.setAnimationLoop(A),A===null?Vi.stop():Vi.start()},J.addEventListener("sessionstart",Ku),J.addEventListener("sessionend",Qu),this.render=function(A,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(N),N=J.getCamera()),A.isScene===!0&&A.onBeforeRender(v,A,N,C),m=at.get(A,x.length),m.init(N),x.push(m),St.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),X.setFromProjectionMatrix(St),Mt=this.localClippingEnabled,it=vt.init(this.clippingPlanes,Mt),g=bt.get(A,_.length),g.init(),_.push(g),J.enabled===!0&&J.isPresenting===!0){let Q=v.xr.getDepthSensingMesh();Q!==null&&Pc(Q,N,-1/0,v.sortObjects)}Pc(A,N,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(ot,dt),me=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,me&&Z.addToRenderList(g,A),this.info.render.frame++,it===!0&&vt.beginShadows();let H=m.state.shadowsArray;_t.render(H,A,N),it===!0&&vt.endShadows(),this.info.autoReset===!0&&this.info.reset();let V=g.opaque,F=g.transmissive;if(m.setupLights(),N.isArrayCamera){let Q=N.cameras;if(F.length>0)for(let ct=0,yt=Q.length;ct<yt;ct++){let pt=Q[ct];ed(V,F,A,pt)}me&&Z.render(A);for(let ct=0,yt=Q.length;ct<yt;ct++){let pt=Q[ct];td(g,A,pt,pt.viewport)}}else F.length>0&&ed(V,F,A,N),me&&Z.render(A),td(g,A,N);C!==null&&S===0&&(Ht.updateMultisampleRenderTarget(C),Ht.updateRenderTargetMipmap(C)),A.isScene===!0&&A.onAfterRender(v,A,N),kt.resetDefaultState(),E=-1,M=null,x.pop(),x.length>0?(m=x[x.length-1],it===!0&&vt.setGlobalState(v.clippingPlanes,m.state.camera)):m=null,_.pop(),_.length>0?g=_[_.length-1]:g=null};function Pc(A,N,H,V){if(A.visible===!1)return;if(A.layers.test(N.layers)){if(A.isGroup)H=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(N);else if(A.isLight)m.pushLight(A),A.castShadow&&m.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||X.intersectsSprite(A)){V&&It.setFromMatrixPosition(A.matrixWorld).applyMatrix4(St);let ct=q.update(A),yt=A.material;yt.visible&&g.push(A,ct,yt,H,It.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||X.intersectsObject(A))){let ct=q.update(A),yt=A.material;if(V&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),It.copy(A.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),It.copy(ct.boundingSphere.center)),It.applyMatrix4(A.matrixWorld).applyMatrix4(St)),Array.isArray(yt)){let pt=ct.groups;for(let Dt=0,Ut=pt.length;Dt<Ut;Dt++){let wt=pt[Dt],Wt=yt[wt.materialIndex];Wt&&Wt.visible&&g.push(A,ct,Wt,H,It.z,wt)}}else yt.visible&&g.push(A,ct,yt,H,It.z,null)}}let Q=A.children;for(let ct=0,yt=Q.length;ct<yt;ct++)Pc(Q[ct],N,H,V)}function td(A,N,H,V){let F=A.opaque,Q=A.transmissive,ct=A.transparent;m.setupLightsView(H),it===!0&&vt.setGlobalState(v.clippingPlanes,H),V&&xt.viewport(R.copy(V)),F.length>0&&Na(F,N,H),Q.length>0&&Na(Q,N,H),ct.length>0&&Na(ct,N,H),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function ed(A,N,H,V){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[V.id]===void 0&&(m.state.transmissionRenderTarget[V.id]=new On(1,1,{generateMipmaps:!0,type:Jt.has("EXT_color_buffer_half_float")||Jt.has("EXT_color_buffer_float")?sr:Gn,minFilter:Fi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qt.workingColorSpace}));let Q=m.state.transmissionRenderTarget[V.id],ct=V.viewport||R;Q.setSize(ct.z*v.transmissionResolutionScale,ct.w*v.transmissionResolutionScale);let yt=v.getRenderTarget();v.setRenderTarget(Q),v.getClearColor(O),G=v.getClearAlpha(),G<1&&v.setClearColor(16777215,.5),v.clear(),me&&Z.render(H);let pt=v.toneMapping;v.toneMapping=di;let Dt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),m.setupLightsView(V),it===!0&&vt.setGlobalState(v.clippingPlanes,V),Na(A,H,V),Ht.updateMultisampleRenderTarget(Q),Ht.updateRenderTargetMipmap(Q),Jt.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let wt=0,Wt=N.length;wt<Wt;wt++){let te=N[wt],ge=te.object,ve=te.geometry,Yt=te.material,Rt=te.group;if(Yt.side===vn&&ge.layers.test(V.layers)){let ke=Yt.side;Yt.side=Ye,Yt.needsUpdate=!0,nd(ge,H,V,ve,Yt,Rt),Yt.side=ke,Yt.needsUpdate=!0,Ut=!0}}Ut===!0&&(Ht.updateMultisampleRenderTarget(Q),Ht.updateRenderTargetMipmap(Q))}v.setRenderTarget(yt),v.setClearColor(O,G),Dt!==void 0&&(V.viewport=Dt),v.toneMapping=pt}function Na(A,N,H){let V=N.isScene===!0?N.overrideMaterial:null;for(let F=0,Q=A.length;F<Q;F++){let ct=A[F],yt=ct.object,pt=ct.geometry,Dt=ct.group,Ut=ct.material;Ut.allowOverride===!0&&V!==null&&(Ut=V),yt.layers.test(H.layers)&&nd(yt,N,H,pt,Ut,Dt)}}function nd(A,N,H,V,F,Q){A.onBeforeRender(v,N,H,V,F,Q),A.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),F.onBeforeRender(v,N,H,V,A,Q),F.transparent===!0&&F.side===vn&&F.forceSinglePass===!1?(F.side=Ye,F.needsUpdate=!0,v.renderBufferDirect(H,N,V,F,A,Q),F.side=li,F.needsUpdate=!0,v.renderBufferDirect(H,N,V,F,A,Q),F.side=vn):v.renderBufferDirect(H,N,V,F,A,Q),A.onAfterRender(v,N,H,V,F,Q)}function Fa(A,N,H){N.isScene!==!0&&(N=pe);let V=Ct.get(A),F=m.state.lights,Q=m.state.shadowsArray,ct=F.state.version,yt=j.getParameters(A,F.state,Q,N,H),pt=j.getProgramCacheKey(yt),Dt=V.programs;V.environment=A.isMeshStandardMaterial?N.environment:null,V.fog=N.fog,V.envMap=(A.isMeshStandardMaterial?L:Ae).get(A.envMap||V.environment),V.envMapRotation=V.environment!==null&&A.envMap===null?N.environmentRotation:A.envMapRotation,Dt===void 0&&(A.addEventListener("dispose",gt),Dt=new Map,V.programs=Dt);let Ut=Dt.get(pt);if(Ut!==void 0){if(V.currentProgram===Ut&&V.lightsStateVersion===ct)return sd(A,yt),Ut}else yt.uniforms=j.getUniforms(A),A.onBeforeCompile(yt,v),Ut=j.acquireProgram(yt,pt),Dt.set(pt,Ut),V.uniforms=yt.uniforms;let wt=V.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(wt.clippingPlanes=vt.uniform),sd(A,yt),V.needsLights=Pg(A),V.lightsStateVersion=ct,V.needsLights&&(wt.ambientLightColor.value=F.state.ambient,wt.lightProbe.value=F.state.probe,wt.directionalLights.value=F.state.directional,wt.directionalLightShadows.value=F.state.directionalShadow,wt.spotLights.value=F.state.spot,wt.spotLightShadows.value=F.state.spotShadow,wt.rectAreaLights.value=F.state.rectArea,wt.ltc_1.value=F.state.rectAreaLTC1,wt.ltc_2.value=F.state.rectAreaLTC2,wt.pointLights.value=F.state.point,wt.pointLightShadows.value=F.state.pointShadow,wt.hemisphereLights.value=F.state.hemi,wt.directionalShadowMap.value=F.state.directionalShadowMap,wt.directionalShadowMatrix.value=F.state.directionalShadowMatrix,wt.spotShadowMap.value=F.state.spotShadowMap,wt.spotLightMatrix.value=F.state.spotLightMatrix,wt.spotLightMap.value=F.state.spotLightMap,wt.pointShadowMap.value=F.state.pointShadowMap,wt.pointShadowMatrix.value=F.state.pointShadowMatrix),V.currentProgram=Ut,V.uniformsList=null,Ut}function id(A){if(A.uniformsList===null){let N=A.currentProgram.getUniforms();A.uniformsList=cr.seqWithValue(N.seq,A.uniforms)}return A.uniformsList}function sd(A,N){let H=Ct.get(A);H.outputColorSpace=N.outputColorSpace,H.batching=N.batching,H.batchingColor=N.batchingColor,H.instancing=N.instancing,H.instancingColor=N.instancingColor,H.instancingMorph=N.instancingMorph,H.skinning=N.skinning,H.morphTargets=N.morphTargets,H.morphNormals=N.morphNormals,H.morphColors=N.morphColors,H.morphTargetsCount=N.morphTargetsCount,H.numClippingPlanes=N.numClippingPlanes,H.numIntersection=N.numClipIntersection,H.vertexAlphas=N.vertexAlphas,H.vertexTangents=N.vertexTangents,H.toneMapping=N.toneMapping}function Cg(A,N,H,V,F){N.isScene!==!0&&(N=pe),Ht.resetTextureUnits();let Q=N.fog,ct=V.isMeshStandardMaterial?N.environment:null,yt=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:ns,pt=(V.isMeshStandardMaterial?L:Ae).get(V.envMap||ct),Dt=V.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Ut=!!H.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),wt=!!H.morphAttributes.position,Wt=!!H.morphAttributes.normal,te=!!H.morphAttributes.color,ge=di;V.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(ge=v.toneMapping);let ve=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Yt=ve!==void 0?ve.length:0,Rt=Ct.get(V),ke=m.state.lights;if(it===!0&&(Mt===!0||A!==M)){let We=A===M&&V.id===E;vt.setState(V,A,We)}let Kt=!1;V.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==ke.state.version||Rt.outputColorSpace!==yt||F.isBatchedMesh&&Rt.batching===!1||!F.isBatchedMesh&&Rt.batching===!0||F.isBatchedMesh&&Rt.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Rt.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Rt.instancing===!1||!F.isInstancedMesh&&Rt.instancing===!0||F.isSkinnedMesh&&Rt.skinning===!1||!F.isSkinnedMesh&&Rt.skinning===!0||F.isInstancedMesh&&Rt.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Rt.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Rt.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Rt.instancingMorph===!1&&F.morphTexture!==null||Rt.envMap!==pt||V.fog===!0&&Rt.fog!==Q||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==vt.numPlanes||Rt.numIntersection!==vt.numIntersection)||Rt.vertexAlphas!==Dt||Rt.vertexTangents!==Ut||Rt.morphTargets!==wt||Rt.morphNormals!==Wt||Rt.morphColors!==te||Rt.toneMapping!==ge||Rt.morphTargetsCount!==Yt)&&(Kt=!0):(Kt=!0,Rt.__version=V.version);let wn=Rt.currentProgram;Kt===!0&&(wn=Fa(V,N,F));let Ms=!1,nn=!1,Cr=!1,ue=wn.getUniforms(),hn=Rt.uniforms;if(xt.useProgram(wn.program)&&(Ms=!0,nn=!0,Cr=!0),V.id!==E&&(E=V.id,nn=!0),Ms||M!==A){xt.buffers.depth.getReversed()?(ut.copy(A.projectionMatrix),lp(ut),cp(ut),ue.setValue(D,"projectionMatrix",ut)):ue.setValue(D,"projectionMatrix",A.projectionMatrix),ue.setValue(D,"viewMatrix",A.matrixWorldInverse);let je=ue.map.cameraPosition;je!==void 0&&je.setValue(D,jt.setFromMatrixPosition(A.matrixWorld)),ae.logarithmicDepthBuffer&&ue.setValue(D,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&ue.setValue(D,"isOrthographic",A.isOrthographicCamera===!0),M!==A&&(M=A,nn=!0,Cr=!0)}if(F.isSkinnedMesh){ue.setOptional(D,F,"bindMatrix"),ue.setOptional(D,F,"bindMatrixInverse");let We=F.skeleton;We&&(We.boneTexture===null&&We.computeBoneTexture(),ue.setValue(D,"boneTexture",We.boneTexture,Ht))}F.isBatchedMesh&&(ue.setOptional(D,F,"batchingTexture"),ue.setValue(D,"batchingTexture",F._matricesTexture,Ht),ue.setOptional(D,F,"batchingIdTexture"),ue.setValue(D,"batchingIdTexture",F._indirectTexture,Ht),ue.setOptional(D,F,"batchingColorTexture"),F._colorsTexture!==null&&ue.setValue(D,"batchingColorTexture",F._colorsTexture,Ht));let un=H.morphAttributes;if((un.position!==void 0||un.normal!==void 0||un.color!==void 0)&&ft.update(F,H,wn),(nn||Rt.receiveShadow!==F.receiveShadow)&&(Rt.receiveShadow=F.receiveShadow,ue.setValue(D,"receiveShadow",F.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(hn.envMap.value=pt,hn.flipEnvMap.value=pt.isCubeTexture&&pt.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&N.environment!==null&&(hn.envMapIntensity.value=N.environmentIntensity),nn&&(ue.setValue(D,"toneMappingExposure",v.toneMappingExposure),Rt.needsLights&&Rg(hn,Cr),Q&&V.fog===!0&&W.refreshFogUniforms(hn,Q),W.refreshMaterialUniforms(hn,V,$,tt,m.state.transmissionRenderTarget[A.id]),cr.upload(D,id(Rt),hn,Ht)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(cr.upload(D,id(Rt),hn,Ht),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&ue.setValue(D,"center",F.center),ue.setValue(D,"modelViewMatrix",F.modelViewMatrix),ue.setValue(D,"normalMatrix",F.normalMatrix),ue.setValue(D,"modelMatrix",F.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){let We=V.uniformsGroups;for(let je=0,Lc=We.length;je<Lc;je++){let Gi=We[je];k.update(Gi,wn),k.bind(Gi,wn)}}return wn}function Rg(A,N){A.ambientLightColor.needsUpdate=N,A.lightProbe.needsUpdate=N,A.directionalLights.needsUpdate=N,A.directionalLightShadows.needsUpdate=N,A.pointLights.needsUpdate=N,A.pointLightShadows.needsUpdate=N,A.spotLights.needsUpdate=N,A.spotLightShadows.needsUpdate=N,A.rectAreaLights.needsUpdate=N,A.hemisphereLights.needsUpdate=N}function Pg(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(A,N,H){let V=Ct.get(A);V.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Ct.get(A.texture).__webglTexture=N,Ct.get(A.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:H,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,N){let H=Ct.get(A);H.__webglFramebuffer=N,H.__useDefaultFramebuffer=N===void 0};let Lg=D.createFramebuffer();this.setRenderTarget=function(A,N=0,H=0){C=A,b=N,S=H;let V=!0,F=null,Q=!1,ct=!1;if(A){let pt=Ct.get(A);if(pt.__useDefaultFramebuffer!==void 0)xt.bindFramebuffer(D.FRAMEBUFFER,null),V=!1;else if(pt.__webglFramebuffer===void 0)Ht.setupRenderTarget(A);else if(pt.__hasExternalTextures)Ht.rebindTextures(A,Ct.get(A.texture).__webglTexture,Ct.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let wt=A.depthTexture;if(pt.__boundDepthTexture!==wt){if(wt!==null&&Ct.has(wt)&&(A.width!==wt.image.width||A.height!==wt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(A)}}let Dt=A.texture;(Dt.isData3DTexture||Dt.isDataArrayTexture||Dt.isCompressedArrayTexture)&&(ct=!0);let Ut=Ct.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ut[N])?F=Ut[N][H]:F=Ut[N],Q=!0):A.samples>0&&Ht.useMultisampledRTT(A)===!1?F=Ct.get(A).__webglMultisampledFramebuffer:Array.isArray(Ut)?F=Ut[H]:F=Ut,R.copy(A.viewport),P.copy(A.scissor),I=A.scissorTest}else R.copy(Et).multiplyScalar($).floor(),P.copy($t).multiplyScalar($).floor(),I=re;if(H!==0&&(F=Lg),xt.bindFramebuffer(D.FRAMEBUFFER,F)&&V&&xt.drawBuffers(A,F),xt.viewport(R),xt.scissor(P),xt.setScissorTest(I),Q){let pt=Ct.get(A.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+N,pt.__webglTexture,H)}else if(ct){let pt=Ct.get(A.texture),Dt=N;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,pt.__webglTexture,H,Dt)}else if(A!==null&&H!==0){let pt=Ct.get(A.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,pt.__webglTexture,H)}E=-1},this.readRenderTargetPixels=function(A,N,H,V,F,Q,ct,yt=0){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pt=Ct.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(pt=pt[ct]),pt){xt.bindFramebuffer(D.FRAMEBUFFER,pt);try{let Dt=A.textures[yt],Ut=Dt.format,wt=Dt.type;if(!ae.textureFormatReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ae.textureTypeReadable(wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=A.width-V&&H>=0&&H<=A.height-F&&(A.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+yt),D.readPixels(N,H,V,F,st.convert(Ut),st.convert(wt),Q))}finally{let Dt=C!==null?Ct.get(C).__webglFramebuffer:null;xt.bindFramebuffer(D.FRAMEBUFFER,Dt)}}},this.readRenderTargetPixelsAsync=async function(A,N,H,V,F,Q,ct,yt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let pt=Ct.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(pt=pt[ct]),pt)if(N>=0&&N<=A.width-V&&H>=0&&H<=A.height-F){xt.bindFramebuffer(D.FRAMEBUFFER,pt);let Dt=A.textures[yt],Ut=Dt.format,wt=Dt.type;if(!ae.textureFormatReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ae.textureTypeReadable(wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Wt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Wt),D.bufferData(D.PIXEL_PACK_BUFFER,Q.byteLength,D.STREAM_READ),A.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+yt),D.readPixels(N,H,V,F,st.convert(Ut),st.convert(wt),0);let te=C!==null?Ct.get(C).__webglFramebuffer:null;xt.bindFramebuffer(D.FRAMEBUFFER,te);let ge=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await op(D,ge,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Wt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,Q),D.deleteBuffer(Wt),D.deleteSync(ge),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,N=null,H=0){let V=Math.pow(2,-H),F=Math.floor(A.image.width*V),Q=Math.floor(A.image.height*V),ct=N!==null?N.x:0,yt=N!==null?N.y:0;Ht.setTexture2D(A,0),D.copyTexSubImage2D(D.TEXTURE_2D,H,0,0,ct,yt,F,Q),xt.unbindTexture()};let Ig=D.createFramebuffer(),Dg=D.createFramebuffer();this.copyTextureToTexture=function(A,N,H=null,V=null,F=0,Q=null){Q===null&&(F!==0?(is("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=F,F=0):Q=0);let ct,yt,pt,Dt,Ut,wt,Wt,te,ge,ve=A.isCompressedTexture?A.mipmaps[Q]:A.image;if(H!==null)ct=H.max.x-H.min.x,yt=H.max.y-H.min.y,pt=H.isBox3?H.max.z-H.min.z:1,Dt=H.min.x,Ut=H.min.y,wt=H.isBox3?H.min.z:0;else{let un=Math.pow(2,-F);ct=Math.floor(ve.width*un),yt=Math.floor(ve.height*un),A.isDataArrayTexture?pt=ve.depth:A.isData3DTexture?pt=Math.floor(ve.depth*un):pt=1,Dt=0,Ut=0,wt=0}V!==null?(Wt=V.x,te=V.y,ge=V.z):(Wt=0,te=0,ge=0);let Yt=st.convert(N.format),Rt=st.convert(N.type),ke;N.isData3DTexture?(Ht.setTexture3D(N,0),ke=D.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(Ht.setTexture2DArray(N,0),ke=D.TEXTURE_2D_ARRAY):(Ht.setTexture2D(N,0),ke=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,N.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,N.unpackAlignment);let Kt=D.getParameter(D.UNPACK_ROW_LENGTH),wn=D.getParameter(D.UNPACK_IMAGE_HEIGHT),Ms=D.getParameter(D.UNPACK_SKIP_PIXELS),nn=D.getParameter(D.UNPACK_SKIP_ROWS),Cr=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,ve.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ve.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Dt),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ut),D.pixelStorei(D.UNPACK_SKIP_IMAGES,wt);let ue=A.isDataArrayTexture||A.isData3DTexture,hn=N.isDataArrayTexture||N.isData3DTexture;if(A.isDepthTexture){let un=Ct.get(A),We=Ct.get(N),je=Ct.get(un.__renderTarget),Lc=Ct.get(We.__renderTarget);xt.bindFramebuffer(D.READ_FRAMEBUFFER,je.__webglFramebuffer),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,Lc.__webglFramebuffer);for(let Gi=0;Gi<pt;Gi++)ue&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ct.get(A).__webglTexture,F,wt+Gi),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ct.get(N).__webglTexture,Q,ge+Gi)),D.blitFramebuffer(Dt,Ut,ct,yt,Wt,te,ct,yt,D.DEPTH_BUFFER_BIT,D.NEAREST);xt.bindFramebuffer(D.READ_FRAMEBUFFER,null),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(F!==0||A.isRenderTargetTexture||Ct.has(A)){let un=Ct.get(A),We=Ct.get(N);xt.bindFramebuffer(D.READ_FRAMEBUFFER,Ig),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,Dg);for(let je=0;je<pt;je++)ue?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,un.__webglTexture,F,wt+je):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,un.__webglTexture,F),hn?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,We.__webglTexture,Q,ge+je):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,We.__webglTexture,Q),F!==0?D.blitFramebuffer(Dt,Ut,ct,yt,Wt,te,ct,yt,D.COLOR_BUFFER_BIT,D.NEAREST):hn?D.copyTexSubImage3D(ke,Q,Wt,te,ge+je,Dt,Ut,ct,yt):D.copyTexSubImage2D(ke,Q,Wt,te,Dt,Ut,ct,yt);xt.bindFramebuffer(D.READ_FRAMEBUFFER,null),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else hn?A.isDataTexture||A.isData3DTexture?D.texSubImage3D(ke,Q,Wt,te,ge,ct,yt,pt,Yt,Rt,ve.data):N.isCompressedArrayTexture?D.compressedTexSubImage3D(ke,Q,Wt,te,ge,ct,yt,pt,Yt,ve.data):D.texSubImage3D(ke,Q,Wt,te,ge,ct,yt,pt,Yt,Rt,ve):A.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,Q,Wt,te,ct,yt,Yt,Rt,ve.data):A.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,Q,Wt,te,ve.width,ve.height,Yt,ve.data):D.texSubImage2D(D.TEXTURE_2D,Q,Wt,te,ct,yt,Yt,Rt,ve);D.pixelStorei(D.UNPACK_ROW_LENGTH,Kt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,wn),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Ms),D.pixelStorei(D.UNPACK_SKIP_ROWS,nn),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Cr),Q===0&&N.generateMipmaps&&D.generateMipmap(ke),xt.unbindTexture()},this.copyTextureToTexture3D=function(A,N,H=null,V=null,F=0){return is('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,N,H,V,F)},this.initRenderTarget=function(A){Ct.get(A).__webglFramebuffer===void 0&&Ht.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Ht.setTextureCube(A,0):A.isData3DTexture?Ht.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Ht.setTexture2DArray(A,0):Ht.setTexture2D(A,0),xt.unbindTexture()},this.resetState=function(){b=0,S=0,C=null,xt.reset(),kt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=qt._getUnpackColorSpace()}};var Gp={type:"change"},pu={type:"start"},Wp={type:"end"},Wl=new ci,$p=new ze,T_=Math.cos(70*qh.DEG2RAD),Pe=new U,Ke=2*Math.PI,se={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},fu=1e-6,ql=class extends da{constructor(t,e=null){super(t,e),this.state=se.NONE,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ki.ROTATE,MIDDLE:ki.DOLLY,RIGHT:ki.PAN},this.touches={ONE:Ni.ROTATE,TWO:Ni.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new yn,this._lastTargetPosition=new U,this._quat=new yn().setFromUnitVectors(t.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new er,this._sphericalDelta=new er,this._scale=1,this._panOffset=new U,this._rotateStart=new At,this._rotateEnd=new At,this._rotateDelta=new At,this._panStart=new At,this._panEnd=new At,this._panDelta=new At,this._dollyStart=new At,this._dollyEnd=new At,this._dollyDelta=new At,this._dollyDirection=new U,this._mouse=new At,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=C_.bind(this),this._onPointerDown=A_.bind(this),this._onPointerUp=R_.bind(this),this._onContextMenu=N_.bind(this),this._onMouseWheel=I_.bind(this),this._onKeyDown=D_.bind(this),this._onTouchStart=U_.bind(this),this._onTouchMove=k_.bind(this),this._onMouseDown=P_.bind(this),this._onMouseMove=L_.bind(this),this._interceptControlDown=F_.bind(this),this._interceptControlUp=O_.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Gp),this.update(),this.state=se.NONE}update(t=null){let e=this.object.position;Pe.copy(e).sub(this.target),Pe.applyQuaternion(this._quat),this._spherical.setFromVector3(Pe),this.autoRotate&&this.state===se.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Ke:n>Math.PI&&(n-=Ke),s<-Math.PI?s+=Ke:s>Math.PI&&(s-=Ke),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Pe.setFromSpherical(this._spherical),Pe.applyQuaternion(this._quatInverse),e.copy(this.target).add(Pe),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Pe.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new U(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new U(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Pe.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Wl.origin.copy(this.object.position),Wl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Wl.direction))<T_?this.object.lookAt(this.target):($p.setFromNormalAndCoplanarPoint(this.object.up,this.target),Wl.intersectPlane($p,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>fu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>fu||this._lastTargetPosition.distanceToSquared(this.target)>fu?(this.dispatchEvent(Gp),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Ke/60*this.autoRotateSpeed*t:Ke/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Pe.setFromMatrixColumn(e,0),Pe.multiplyScalar(-t),this._panOffset.add(Pe)}_panUp(t,e){this.screenSpacePanning===!0?Pe.setFromMatrixColumn(e,1):(Pe.setFromMatrixColumn(e,0),Pe.crossVectors(this.object.up,Pe)),Pe.multiplyScalar(t),this._panOffset.add(Pe)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Pe.copy(s).sub(this.target);let r=Pe.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Ke*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ke*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Ke*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Ke*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Ke*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Ke*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Ke*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ke*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new At,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function A_(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function C_(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function R_(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Wp),this.state=se.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function P_(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ki.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=se.DOLLY;break;case ki.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=se.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=se.ROTATE}break;case ki.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=se.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=se.PAN}break;default:this.state=se.NONE}this.state!==se.NONE&&this.dispatchEvent(pu)}function L_(i){switch(this.state){case se.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case se.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case se.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function I_(i){this.enabled===!1||this.enableZoom===!1||this.state!==se.NONE||(i.preventDefault(),this.dispatchEvent(pu),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Wp))}function D_(i){this.enabled!==!1&&this._handleKeyDown(i)}function U_(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ni.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=se.TOUCH_ROTATE;break;case Ni.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=se.TOUCH_PAN;break;default:this.state=se.NONE}break;case 2:switch(this.touches.TWO){case Ni.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=se.TOUCH_DOLLY_PAN;break;case Ni.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=se.TOUCH_DOLLY_ROTATE;break;default:this.state=se.NONE}break;default:this.state=se.NONE}this.state!==se.NONE&&this.dispatchEvent(pu)}function k_(i){switch(this._trackPointer(i),this.state){case se.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case se.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case se.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case se.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=se.NONE}}function N_(i){this.enabled!==!1&&i.preventDefault()}function F_(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function O_(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var qp=[[.95,.3,.3],[1,.55,.15],[1,.85,.1],[.25,.9,.45]],Xl=class i{constructor(t){this.host=t;this.renderer=new Gl({antialias:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),t.appendChild(this.renderer.domElement),this.scene.background=new Gt(329485),this.camera.position.set(0,3,8),this.controls=new ql(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.target.set(0,1,0),this.controls.zoomToCursor=!0,this.controls.screenSpacePanning=!0,this.controls.keyPanSpeed=20;let e=this.renderer.domElement;e.tabIndex=0,e.style.outline="none",e.addEventListener("pointerdown",()=>e.focus({preventScroll:!0})),e.addEventListener("contextmenu",h=>h.preventDefault()),e.addEventListener("dblclick",h=>this.focusAt(h));let n=null;e.addEventListener("pointerdown",h=>{n=h.button===0?{x:h.clientX,y:h.clientY}:null}),e.addEventListener("pointerup",h=>{n&&Math.hypot(h.clientX-n.x,h.clientY-n.y)<5&&this.onClick?.(h.clientX,h.clientY),n=null}),this.controls.listenToKeyEvents(e);let s=new Map,r=!1;t.addEventListener("pointerdown",h=>{if(h.target===e){if(r)s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s);else{if(!this.onDragStart?.(h))return;r=!0,s.clear(),s.set(h.pointerId,{x:h.clientX,y:h.clientY})}try{e.setPointerCapture(h.pointerId)}catch{}e.focus({preventScroll:!0}),h.stopPropagation(),h.preventDefault()}},!0),e.addEventListener("pointermove",h=>{!r||!s.has(h.pointerId)||(s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s))});let a=h=>{!r||!s.has(h.pointerId)||(s.delete(h.pointerId),s.size||(r=!1,this.onDragEnd?.()))};e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a);let o=new ha(40,40,1844536,1120295);this.scene.add(o,this.rings);let l=new De(new rs(.08,.25,12),new Ln({color:3900150}));l.rotation.x=Math.PI/2,l.position.set(0,.02,2);let c=new ss(new ye().setFromPoints([new U(0,.02,.3),new U(0,.02,1.9)]),new la({color:3900150,dashSize:.1,gapSize:.08}));c.computeLineDistances(),this.frontMarker.add(l,c),this.scene.add(this.frontMarker),new ResizeObserver(()=>this.resize()).observe(t),this.resize()}renderer;scene=new ea;camera=new He(45,1,.05,500);controls;area;leds;halo;ledColors;scanLevel=.15;glow=1.6;unlitLevel=.012;maxPx={value:16};detailLevel=3;rings=new mn;framed=!1;front=0;frontMarker=new mn;ledPos;arrow;camMesh;ghosts;markers=[];points=[];focus=null;onClick;onDragStart;onDragMove;onDragEnd;resize(){let t=this.host.clientWidth,e=this.host.clientHeight;!t||!e||(this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}setArea(t,e){this.area&&(this.scene.remove(this.area),this.area.geometry.dispose());let n=new ye;n.setAttribute("position",new Ee(t,3)),n.setAttribute("color",new Ee(e,3,!0));let s=new hi({size:.02,vertexColors:!0,color:9081504,transparent:!0,opacity:this.scanLevel,depthWrite:!1});this.area=new Ii(n,s),this.area.visible=this.scanLevel>.001&&!this.focus,this.scene.add(this.area),!this.framed&&t.length&&this.frame(t)}setLEDs(t){this.leds&&(this.scene.remove(this.leds),this.leds.geometry.dispose()),this.halo&&this.scene.remove(this.halo);let e=new Float32Array(t.length*3);t.forEach((r,a)=>{e[a*3]=r.x,e[a*3+1]=r.y,e[a*3+2]=r.z});let n=new ye;n.setAttribute("position",new Ee(e,3)),this.ledColors=new Ee(new Float32Array(t.length*3),3),this.ledColors.setUsage(Gh),n.setAttribute("color",this.ledColors);let s=this.capped(new hi({size:.1,map:Xp(),vertexColors:!0,transparent:!0,blending:nr,depthWrite:!1}),1);this.leds=new Ii(n,s),this.halo=new Ii(n,this.capped(new hi({size:.45,map:Xp(),vertexColors:!0,transparent:!0,opacity:.3,blending:nr,depthWrite:!1}),1.5)),this.scene.add(this.halo,this.leds),this.ledPos=e,this.points=t,this.focus&&this.applyFocus(this.focus.plant),!this.framed&&t.length&&this.frame(e)}setFocus(t){t?this.applyFocus(t):this.focus&&(this.focus=null,this.leds&&(this.leds.material.size=.1),this.halo&&(this.halo.visible=!0),this.rings.visible=this.frontMarker.visible=!0,this.ghosts&&(this.ghosts.visible=!0),this.setScanLevel(this.scanLevel),this.camera.near=.05,this.camera.updateProjectionMatrix())}get focusedPlant(){return this.focus?.plant??null}applyFocus(t){let e=new Set;this.points.forEach((l,c)=>{l.plant===t&&e.add(c)});let n=[...e].map(l=>this.points[l]),s=Math.max(1,Math.floor(n.length/400)),r=[];for(let l=0;l<n.length;l+=s){let c=1/0;for(let h=0;h<n.length;h++){if(l===h)continue;let u=Math.hypot(n[l].x-n[h].x,n[l].y-n[h].y,n[l].z-n[h].z);u>1e-4&&u<c&&(c=u)}c<1/0&&r.push(c)}r.sort((l,c)=>l-c);let a=r.length?r[r.length>>1]:.05,o=Math.min(Math.max(a*.6,.003),.1);this.focus={plant:t,slots:e,size:o},this.leds&&(this.leds.material.size=o),this.halo&&(this.halo.visible=!1),this.rings.visible=this.frontMarker.visible=!1,this.ghosts&&(this.ghosts.visible=!1),this.area&&(this.area.visible=!1),this.camera.near=.005,this.camera.updateProjectionMatrix()}get detail(){return this.detailLevel}set detail(t){this.detailLevel=Math.min(10,Math.max(1,t)),this.maxPx.value=48/this.detailLevel*this.renderer.getPixelRatio()}capped(t,e){return t.onBeforeCompile=n=>{n.uniforms.maxPx=this.maxPx,n.uniforms.capK={value:e},n.vertexShader=`uniform float maxPx;
uniform float capK;
`+n.vertexShader.replace("#include <worldpos_vertex>",`gl_PointSize = min(gl_PointSize, maxPx * capK);
#include <worldpos_vertex>`)},t.customProgramCacheKey=()=>"capped"+e,t}setColors(t){if(!this.ledColors)return;let e=this.ledColors.array;if(this.focus){e.fill(0);for(let n of this.focus.slots)e.set(qp[this.points[n].q??3]??qp[3],n*3);this.ledColors.needsUpdate=!0;return}for(let n=0;n<e.length;n+=3){let s=t[n]/255,r=t[n+1]/255,a=t[n+2]/255,o=Math.max(s,r,a),l=o>0?Math.min(1,Math.pow(o,.6)*this.glow)/o:0;e[n]=this.unlitLevel+s*l,e[n+1]=this.unlitLevel+r*l,e[n+2]=this.unlitLevel+a*l}this.ledColors.needsUpdate=!0}setScanLevel(t){this.scanLevel=t,this.area&&(this.area.material.opacity=t,this.area.visible=t>.001&&!this.focus)}setPlantRings(t){this.rings.clear();for(let e of t){let n=new oa(Math.max(e.r,.05),Math.max(e.r,.05)+.02,48),s=new De(n,new Ln({color:e.color,side:vn,transparent:!0,opacity:.6}));s.rotation.x=-Math.PI/2,s.position.set(e.x,e.y+.005,e.z),this.rings.add(s)}}frame(t){let e=Yp(t),n=e.getCenter(new U),s=e.getSize(new U),r=Math.max(s.x,s.y,s.z,2);this.controls.target.copy(n);let a=this.toYard([0,0,1]);this.camera.position.set(n.x+a.x*r*1.4,n.y+r*.45,n.z+a.z*r*1.4),this.frontMarker.position.set(n.x,0,n.z),this.framed=!0}setGhosts(t){if(this.ghosts&&(this.scene.remove(this.ghosts),this.ghosts.geometry.dispose(),this.ghosts=void 0),!t.length)return;let e=new ye;e.setAttribute("position",new Ee(t,3)),this.ghosts=new Ii(e,new hi({size:.05,color:6583435,transparent:!0,opacity:.7,depthWrite:!1})),this.ghosts.visible=!this.focus,this.scene.add(this.ghosts)}setFront(t){this.front=t,this.frontMarker.rotation.y=t*Math.PI/180}toYard(t){let e=this.front*Math.PI/180,n=Math.cos(e),s=Math.sin(e);return new U(t[0]*n+t[2]*s,t[1],-t[0]*s+t[2]*n)}resetView(){this.ledPos?.length?this.frame(this.ledPos):(this.controls.target.set(0,1,0),this.camera.position.set(0,3,8))}rayAt(t,e){let n=this.renderer.domElement.getBoundingClientRect(),s=new At((t-n.left)/n.width*2-1,-((e-n.top)/n.height)*2+1),r=new tr;return r.setFromCamera(s,this.camera),r.ray}groundAt(t,e,n){let s=this.rayAt(t,e),r=new U;return s.intersectPlane(new ze(new U(0,1,0),-n),r)?r.distanceTo(this.camera.position)>300?null:r:null}uprightAt(t,e,n){let s=n.clone().sub(this.camera.position),r=new U(s.x,0,s.z);r.lengthSq()<1e-8&&r.copy(s),r.normalize();let a=new U;return this.rayAt(t,e).intersectPlane(new ze().setFromNormalAndCoplanarPoint(r,n),a)?a:null}focusAt(t){let e=this.renderer.domElement.getBoundingClientRect(),n=new At((t.clientX-e.left)/e.width*2-1,-((t.clientY-e.top)/e.height)*2+1),s=new tr;s.setFromCamera(n,this.camera),s.params.Points={threshold:this.focus?this.focus.size:.06};let r=[this.leds,this.area].filter(l=>!!l&&l.visible),a=s.intersectObjects(r,!1)[0]?.point;if(!a){let l=new U;s.ray.intersectPlane(new ze(new U(0,1,0),0),l)&&(a=l)}if(!a)return;let o=a.clone().sub(this.controls.target);this.controls.target.add(o),this.camera.position.add(o)}ledBounds(){let t=Yp(this.ledPos),e=t.getCenter(new U),n=t.getSize(new U);return{c:e,half:Math.max(n.x,n.y,n.z,1)/2}}static cameraAxes(t){let e=Math.abs(t.y)>.9521484375?new U(0,0,-1):new U(0,1,0),n=t.clone().cross(e).normalize(),s=n.clone().cross(t).normalize();return{right:n,up:s}}setDirArrow(t,e=!1){if(this.arrow&&(this.scene.remove(this.arrow),this.arrow.traverse(c=>{let h=c;h.geometry?.dispose(),h.material?.dispose()}),this.arrow=void 0),!t||!this.ledPos?.length)return;let n=new U(t[0],t[1],t[2]);if(n.lengthSq()<1e-6)return;n.normalize();let s=this.toYard([n.x,n.y,n.z]),{c:r,half:a}=this.ledBounds(),o=new mn,l=c=>(c.depthTest=!1,c.transparent=!0,c);if(e){let c=i.cameraAxes(n),h=this.toYard([c.right.x,c.right.y,c.right.z]),u=this.toYard([c.up.x,c.up.y,c.up.z]),d=r.clone().addScaledVector(s,-this.viewDistance(a)),f=(S,C)=>r.clone().addScaledVector(h,S*a).addScaledVector(u,C*a),y=[f(-1,-1),f(1,-1),f(1,1),f(-1,1)],p=[y[0],y[1],y[1],y[2],y[2],y[3],y[3],y[0]],g=l(new zn({color:3718648,opacity:.9}));o.add(new Li(new ye().setFromPoints(p),g));let m=y.flatMap(S=>[d,S]);o.add(new Li(new ye().setFromPoints(m),l(new zn({color:3718648,opacity:.35}))));let _=r.clone().addScaledVector(u,a);o.add(new Li(new ye().setFromPoints([_,_.clone().addScaledVector(u,a*.15)]),g));let x=a*.07,v=new De(new Pi(x*1.6,x,x),l(new Ln({color:3718648}))),w=new De(new rs(x*.45,x*.8,16),l(new Ln({color:8246268})));w.position.set(0,0,-x*.8),w.rotation.x=-Math.PI/2;let b=new mn;b.add(v,w),b.position.copy(d),b.matrixAutoUpdate=!0,b.lookAt(r),b.rotateY(Math.PI),o.add(b),b.userData.size=x,this.camMesh=b}else{let c=a*1.2,h=new ua(s,r.clone().addScaledVector(s,-c/2),c,16436245,c*.2,c*.09);l(h.line.material),l(h.cone.material),o.add(h)}o.renderOrder=10,o.traverse(c=>{c.renderOrder=10}),this.arrow=o,this.scene.add(o)}lookAlong(t){if(!this.ledPos?.length)return;let e=this.toYard(t).normalize(),{c:n,half:s}=this.ledBounds();Math.abs(e.y)>.999&&e.add(this.toYard([0,0,e.y>0?.002:-.002])).normalize();let r=this.viewDistance(s);this.controls.target.copy(n),this.camera.position.copy(n).addScaledVector(e,-r),this.controls.update()}flight;frameOn(t,e){if(!t.length)return;t=jp(t.flat());let n=new Pn;for(let f of t)n.expandByPoint(new U(f[0],f[1],f[2]));let s=n.getCenter(new U),r=new U(e[0],Math.tan(15*Math.PI/180),e[1]).normalize(),a=r.clone().negate(),o=new U().crossVectors(a,new U(0,1,0)).normalize(),l=new U().crossVectors(o,a),c=Math.tan(this.camera.fov*Math.PI/360),h=c*this.camera.aspect,u=.3,d=new U;for(let f of t){d.set(f[0],f[1],f[2]).sub(s);let y=d.dot(a);u=Math.max(u,Math.abs(d.dot(o))/h-y,Math.abs(d.dot(l))/c-y)}u*=1.12,this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:s.clone().addScaledVector(r,u),toTarget:s}}saveView(){return{pos:this.camera.position.clone(),target:this.controls.target.clone()}}flyTo(t){this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:t.pos.clone(),toTarget:t.target.clone()}}nearest(t,e,n,s=16){let r=this.renderer.domElement.getBoundingClientRect(),a=new U,o=-1,l=1/0;return t.forEach((c,h)=>{if(a.set(c[0],c[1],c[2]).project(this.camera),a.z>1)return;let u=r.left+(a.x+1)/2*r.width,d=r.top+(1-a.y)/2*r.height,f=Math.hypot(u-e,d-n);if(f>s)return;let y=f+a.z*4;y<l&&(l=y,o=h)}),o}setMarker(t,e=0){let n=this.markers[e];if(!n){let s=document.createElement("canvas");s.width=s.height=64;let r=s.getContext("2d");r.strokeStyle=e===0?"#ffd60a":"#22d3ee",r.lineWidth=6,r.beginPath(),r.arc(32,32,26,0,Math.PI*2),r.stroke();let a=new Ks({map:new Qs(s),depthTest:!1,sizeAttenuation:!1,transparent:!0});n=this.markers[e]=new ia(a),n.scale.set(.045,.045,1),n.renderOrder=10}t?(n.position.set(t[0],t[1],t[2]),n.parent||this.scene.add(n)):this.scene.remove(n)}viewAxes(){let t=this.controls.target.clone().sub(this.camera.position),e=t.x,n=t.z;if(Math.hypot(e,n)<1e-6){let a=new U(0,1,0).applyQuaternion(this.camera.quaternion);e=a.x,n=a.z}let r=Math.hypot(e,n)||1;return e/=r,n/=r,{right:[-n,e],toward:[-e,-n]}}viewDistance(t){return t/Math.tan(this.camera.fov*Math.PI/360)*1.25}render(){if(this.flight){let t=this.flight,e=Math.min(1,(performance.now()-t.t0)/600),n=e*e*(3-2*e);this.camera.position.lerpVectors(t.fromPos,t.toPos,n),this.controls.target.lerpVectors(t.fromTarget,t.toTarget,n),e>=1&&(this.flight=void 0)}this.controls.update(),this.camMesh?.parent&&(this.camMesh.visible=this.camera.position.distanceTo(this.camMesh.position)>this.camMesh.userData.size*6),this.renderer.render(this.scene,this.camera)}};function Xp(){let i=document.createElement("canvas");i.width=i.height=64;let t=i.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.25,"rgba(255,255,255,0.8)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64);let n=new Qs(i);return n.colorSpace=Xe,n}function jp(i){let t=Math.floor(i.length/3),e=Math.max(1,Math.floor(t/2e4)),n=[];for(let c=0;c<t;c+=e)n.push([i[c*3],i[c*3+1],i[c*3+2]]);if(n.length<8)return n;let s=c=>{let h=c.slice().sort((u,d)=>u-d);return h[h.length>>1]},r=[0,1,2].map(c=>s(n.map(h=>h[c]))),a=n.map(c=>Math.hypot(c[0]-r[0],c[1]-r[1],c[2]-r[2])),o=Math.max(s(a)*4,1),l=n.filter((c,h)=>a[h]<=o);return l.length>=n.length*.8?l:n}function Yp(i){let t=new Pn;for(let e of jp(i))t.expandByPoint(new U(e[0],e[1],e[2]));return t}var B_=200,gu=200,H_=201,ur=202,yu=203,_a=i=>i>=B_&&i<=209;function Zp(i,t,e,n,s,r){let a=Date.UTC(i,t-1,e,n,s),o=a;for(let l=0;l<2;l++){let c;try{c=new Intl.DateTimeFormat("en-US",{timeZone:r,year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(o)}catch{return a}let h=d=>Number(c.find(f=>f.type===d)?.value??0),u=Date.UTC(h("year"),h("month")-1,h("day"),h("hour")%24,h("minute"));o+=a-u}return o}function vu(i,t){let e=Number(new Intl.DateTimeFormat("en-US",{timeZone:t,year:"numeric"}).format(i)),n=Zp(e,12,25,0,0,t);return i>=n+864e5?Zp(e+1,12,25,0,0,t):n}function z_(i,t,e){let{during:n,after:s}=Kp(e),r=i-t;if(r<=0)return s||"MERRY CHRISTMAS";let a=Math.floor(r/1e3),o=Math.floor(a/86400),l=Math.floor((a+86399)/86400),c=/%[hms]/.test(n)?o:l,h=d=>String(d).padStart(2,"0"),u=`${h(Math.floor(a/3600)%24)}:${h(Math.floor(a/60)%60)}:${h(a%60)}`;return n?n.replace(/%(.)/g,(d,f)=>f==="d"?String(c):f==="D"?o?`${l} day${l===1?"":"s"}`:u:f==="h"?String(Math.floor(a/3600)%24):f==="m"?h(Math.floor(a/60)%60):f==="s"?h(a%60):f==="t"?u:f==="%"?"%":d):o?`${l} DAY${l===1?"":"S"}`:u}function Kp(i){let t=i??"",e=t.indexOf(`
`);return e>=0?{during:t.slice(0,e),after:t.slice(e+1)}:t.includes("%")?{during:t,after:""}:{during:"",after:t}}var Qp="";function tm(i){let t=i??"";return t.startsWith(Qp)?{font:1,body:t.slice(1)}:{font:0,body:t}}var V_=(i,t)=>i===1?Qp+t:t;function dr(i,t){let{font:e,body:n}=tm(i);return{font:e,...t?Kp(n):{during:"",after:n}}}var fr=(i,t,e,n)=>V_(i,n?G_(t,e):e),G_=(i,t)=>i?`${i}
${t}`:t,em={w:[4,3,4,6,6,6,6,4,4,4,5,6,4,6,3,5,6,7,6,6,7,6,6,6,6,6,3,4,5,5,5,6,7,7,6,6,6,6,6,6,7,5,6,7,6,6,7,6,6,6,7,6,6,7,7,7,7,7,6,4,5,4,6,7,4,7,6,6,7,6,6,7,6,7,5,7,7,6,6,6,6,7,7,7,7,7,6,7,7,7,6,5,2,5,6],c:[0,0,0,0,188,188,0,28,0,28,0,72,510,72,510,72,0,204,222,411,250,118,0,78,42,254,168,228,0,232,188,244,228,160,0,8,6,2,0,120,252,258,0,258,252,120,0,20,12,14,20,0,16,16,124,16,16,0,512,384,128,0,16,16,16,16,16,0,128,128,0,384,96,24,6,0,124,254,130,254,124,0,132,132,254,254,128,128,0,196,230,178,222,204,0,68,214,146,254,108,0,48,56,36,254,254,32,0,222,158,138,250,114,0,124,254,146,246,100,0,6,198,242,62,14,0,108,254,146,254,108,0,76,222,146,254,124,0,144,144,0,512,400,144,0,16,56,108,68,0,40,40,40,40,0,68,108,56,16,0,8,164,180,28,8,0,252,390,306,330,124,64,0,228,252,44,252,224,128,0,252,252,148,252,104,0,120,252,132,204,76,0,252,252,132,252,120,0,252,252,148,212,196,0,252,252,148,20,4,0,120,252,164,236,232,0,252,252,16,252,252,132,0,132,252,252,132,0,224,132,252,124,4,0,252,252,176,108,196,128,0,252,252,132,192,192,0,252,56,224,56,252,0,252,252,24,100,252,4,0,120,252,132,252,120,0,252,252,164,60,24,0,120,252,132,508,376,0,252,252,164,124,216,128,0,216,156,180,244,108,0,132,252,252,132,12,0,124,252,128,252,124,4,0,12,124,224,124,12,4,0,60,224,124,224,60,4,0,132,204,120,120,204,132,0,12,156,240,240,156,12,0,204,236,180,220,204,0,510,510,258,0,6,24,96,384,0,258,510,510,0,8,12,6,12,8,0,512,512,512,512,512,512,0,2,6,8,0,208,248,168,248,240,128,0,254,254,136,248,112,0,112,248,136,216,80,0,112,248,138,254,254,128,0,112,248,168,184,176,0,136,252,254,138,138,0,624,760,648,1008,504,8,0,254,254,8,248,240,0,136,136,250,250,128,128,0,520,520,1018,506,0,254,254,112,216,136,128,0,130,130,254,254,128,128,0,248,24,248,24,240,0,248,240,8,248,240,0,112,248,136,248,112,0,1016,1016,648,248,112,0,112,248,648,1008,1016,520,0,136,248,240,152,8,24,0,144,184,184,232,232,64,0,8,126,254,136,200,64,0,120,248,128,248,248,128,0,24,120,224,120,24,0,56,224,120,224,120,8,0,136,216,120,240,216,136,0,568,1016,384,248,56,8,0,216,232,184,216,200,0,16,252,494,258,0,508,0,258,494,252,16,0,16,8,24,16,8,0]},nm=[];{let i=0;for(let t of em.w)nm.push(i),i+=t}var im={w:[3,2,4,6,6,6,6,3,4,4,6,6,3,6,3,6,6,4,6,6,6,6,6,6,6,6,3,3,5,6,5,6,6,6,6,6,6,6,6,6,6,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,6,4,6,6,4,6,6,6,6,6,6,6,6,4,5,5,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,2,4,6],c:[0,0,0,0,190,0,6,0,6,0,40,254,40,254,40,0,72,84,254,84,36,0,70,38,16,200,196,0,108,146,170,68,160,0,10,6,0,56,68,130,0,130,68,56,0,40,16,124,16,40,0,16,16,124,16,16,0,160,96,0,16,16,16,16,16,0,192,192,0,64,32,16,8,4,0,124,162,146,138,124,0,132,254,128,0,132,194,162,146,140,0,66,130,138,150,98,0,48,40,36,254,32,0,78,138,138,138,114,0,120,148,146,146,96,0,2,226,18,10,6,0,108,146,146,146,108,0,12,146,146,82,60,0,108,108,0,172,108,0,16,40,68,130,0,40,40,40,40,40,0,130,68,40,16,0,4,2,162,18,12,0,100,146,242,130,124,0,252,34,34,34,252,0,254,146,146,146,108,0,124,130,130,130,68,0,254,130,130,68,56,0,254,146,146,146,130,0,254,18,18,18,2,0,124,130,146,146,244,0,254,16,16,16,254,0,130,254,130,0,64,128,130,126,2,0,254,16,40,68,130,0,254,128,128,128,128,0,254,4,24,4,254,0,254,8,16,32,254,0,124,130,130,130,124,0,254,18,18,18,12,0,124,130,162,66,188,0,254,18,50,82,140,0,140,146,146,146,98,0,2,2,254,2,2,0,126,128,128,128,126,0,62,64,128,64,62,0,126,128,112,128,126,0,198,40,16,40,198,0,14,16,224,16,14,0,194,162,146,138,134,0,254,130,130,0,4,8,16,32,64,0,130,130,254,0,8,4,2,4,8,0,128,128,128,128,128,0,2,4,8,0,64,168,168,168,240,0,254,144,136,136,112,0,112,136,136,136,64,0,112,136,136,144,254,0,112,168,168,168,48,0,16,252,18,2,4,0,24,164,164,164,124,0,254,16,8,8,240,0,136,250,128,0,64,128,136,122,0,254,32,80,136,0,130,254,128,0,248,8,48,8,240,0,248,16,8,8,240,0,112,136,136,136,112,0,248,40,40,40,16,0,16,40,40,48,248,0,248,16,8,8,16,0,144,168,168,168,64,0,8,126,136,128,64,0,120,128,128,64,248,0,56,64,128,64,56,0,120,128,96,128,120,0,136,80,32,80,136,0,24,160,160,160,120,0,136,200,168,152,136,0,16,108,130,0,254,0,130,108,16,0,32,16,16,32,16]},sm=[];{let i=0;for(let t of im.w)sm.push(i),i+=t}var $_=8,Yl=new Map;function W_(i,t=0){let e=t+i,n=Yl.get(e);if(n)return n;let s=t?im:em,r=t?sm:nm,a=[];for(let o of i){let l=o.charCodeAt(0),c=l>=32&&l<=126?l-32:31;for(let h=0;h<s.w[c];h++)a.push(s.c[r[c]+h])}for(let o=0;o<8;o++)a.push(0);return n=Uint16Array.from(a),Yl.size>50&&Yl.clear(),Yl.set(e,n),n}function mu(i,t,e,n){let s=i===0?[t,e]:fn[i]?.colors??[16777215],r=(n&255)*s.length/256,a=Math.floor(r),o=r-a,l=s[a%s.length],c=s[(a+1)%s.length],h=u=>Math.round((l>>u&255)*(1-o)+(c>>u&255)*o);return h(16)<<16|h(8)<<8|h(0)}function rm(i,t,e,n,s,r,a){if(s.fill(0,0,n*3),!n)return;let o=1/0,l=-1/0,c=1/0,h=-1/0;for(let y=0;y<n;y++){let p=e[y*2],g=e[y*2+1];p<o&&(o=p),p>l&&(l=p),g<c&&(c=g),g>h&&(h=g)}let u=.25+i.scl/255*1.5,d=i.rate*1e3/16777216,f=(y,p)=>{s[y*3]=p>>16&255,s[y*3+1]=p>>8&255,s[y*3+2]=p&255};if(i.fx===gu||i.fx===ur){let{font:y,body:p}=tm(i.text),g=p.length?p:"Merry Christmas";if(i.fx===ur){let P=i.now??Date.now();g=z_(i.target??vu(P,i.timeZone??"UTC"),P,p)}let m=W_(g,y),_=0;for(let P of m)_|=P;let x=2;if(_&255)for(x=0;!(_>>x&1);)x++;let v=(x+7)/2,w=h-c;w<(l-o)/50&&(w=Math.max(l-o,.001)/6);let b=w/($_-1)*u,S=(c+h)/2,C=t/1e3*d*24,E=m.length-8-1,M=i.fx===ur&&E*b<=l-o+b,R=(o+l)/2;for(let P=0;P<n;P++){let I=Math.round(v-(e[P*2+1]-S)/b);if(I<0||I>9)continue;let O;if(M){if(O=Math.floor((e[P*2]-R)/b+E/2+.5),O<0||O>=E)continue}else O=Math.floor((e[P*2]-o)/b+.5+C)%m.length,O<0&&(O+=m.length);m[O]>>I&1&&f(P,i.pal===0?i.c1:mu(i.pal,i.c1,i.c2,O*5+t/40))}return}if(i.fx===yu){let p=X_(a??null,t,128,d),g=(o+l)/2,m=(c+h)/2,_=Math.max(l-o,.001),x=Math.max(h-c,.001),v=_/x<2&&x/_<2,w=u*.8,b=(S,C,E)=>{let M=jl(p,C-1,E),R=jl(p,C,E),P=jl(p,C+1,E),I=Math.min(M,R,P),O=Math.max(M,R,P);return S<I?I-S:S>O?S-O:0};if(v){let S=Math.min(_,x)/2,C=1/0;for(let P=0;P<n;P++)C=Math.min(C,Math.hypot(e[P*2]-g,e[P*2+1]-m));let E=C>S*.6,M=Math.sqrt(Math.PI*S*S/n),R=Math.max(.05*S,.7*M)/(S*.42*Math.max(w,.1));for(let P=0;P<n;P++){let I=e[P*2]-g,O=e[P*2+1]-m,G=Math.atan2(O,I)/(2*Math.PI);G<0&&(G+=1);let z;if(E)z=Math.max(.05,Math.min(1,.5+.75*w*jl(p,G*128,!0)));else{let tt=(Math.hypot(I,O)/S-.55)/(.42*Math.max(w,.1));z=Math.min(1,(1-b(tt,G*128,!0)/R)*1.5)}z>0&&f(P,Jp(mu(i.pal,i.c1,i.c2,G*256+t/40),z))}}else{let S=.18/(.9*Math.max(w,.1));for(let C=0;C<n;C++){let E=(e[C*2]-o)/_,M=(e[C*2+1]-m)/(x/2*.9*Math.max(w,.1)),R=Math.min(1,(1-b(M,E*127,!1)/S)*1.5);R>0&&f(C,Jp(mu(i.pal,i.c1,i.c2,E*256+t/40),R))}}return}if(i.fx===H_){if(!r||!r.count)return;let y=Math.min(r.count-1,Math.max(0,Math.floor((i.mediaFrom??0)*r.fps))),p=Math.max(y+1,Math.min(r.count,i.mediaTo!=null?Math.ceil(i.mediaTo*r.fps):r.count)),m=(y+Math.floor(Math.max(0,t)/1e3*r.fps)%(p-y))*r.w*r.h*3,_=Math.max(l-o,.001),x=Math.max(h-c,.001),v=Math.min(r.w/_,r.h/x)/u,w=(o+l)/2,b=(c+h)/2;for(let S=0;S<n;S++){let C=Math.floor(r.w/2+(e[S*2]-w)*v),E=Math.floor(r.h/2-(e[S*2+1]-b)*v);if(C<0||E<0||C>=r.w||E>=r.h)continue;let M=m+(E*r.w+C)*3;s[S*3]=r.data[M],s[S*3+1]=r.data[M+1],s[S*3+2]=r.data[M+2]}}}var Jp=(i,t)=>Math.round((i>>16&255)*t)<<16|Math.round((i>>8&255)*t)<<8|Math.round((i&255)*t);function jl(i,t,e){let n=i.length,s=Math.floor(t),r=t-s,a=e?i[(s%n+n)%n]:i[Math.min(n-1,Math.max(0,s))];s++;let o=e?i[(s%n+n)%n]:i[Math.min(n-1,Math.max(0,s))];return a+(o-a)*r}var q_=.03;function X_(i,t,e,n=1){let s=new Float32Array(e),r=i?.data,a=i?.rate??0,o=i?Math.floor(i.pos*a):-1,l=Math.round(q_*a);if(!i||!r||o<0||o+l*2>=r.length||l<8){let _=t/1e3*n*2*Math.PI;for(let x=0;x<e;x++){let v=x/e*2*Math.PI;s[x]=.35*Math.sin(3*v+_)+.15*Math.sin(5*v-_*1.7)}return s}let c=_=>r[_]*i.scale,h=Math.round(a*.1),u=0,d=0;for(let _=Math.max(0,o-h);_<Math.min(r.length,o+h);_+=4){let x=c(_);u+=x*x,d++}let f=Math.sqrt(u/Math.max(1,d)),y=1/Math.max(f*2.2,.05),p=o;for(let _=o;_<o+l;_++)if(c(_)<=0&&c(_+1)>0){p=_;break}let g=Math.floor(e/5),m=_=>{let x=p+_/e*l,v=Math.floor(x);return c(v)+(c(v+1)-c(v))*(x-v)};for(let _=0;_<e;_++){let x=m(_);if(_>=e-g&&p-l>=0){let v=(_-(e-g))/g;x=x*(1-v)+m(_-e)*v}s[_]=Math.max(-1,Math.min(1,x*y))}return s}function am(i){let t=new DataView(i);if(i.byteLength<20||t.getUint32(0,!0)!==827739220)return null;let e=t.getUint32(4,!0),n=t.getUint32(8,!0),s=t.getUint32(12,!0)/100,r=t.getUint32(16,!0);return i.byteLength<20+e*n*3*r?null:{w:e,h:n,fps:s,count:r,data:new Uint8Array(i,20,e*n*3*r)}}var Ma=[{name:"Rest",key:"r"},{name:"M B P",key:"m"},{name:"Ah",key:"a"},{name:"Ee",key:"e"},{name:"Oh",key:"o"},{name:"Oo",key:"u"},{name:"F V",key:"f"},{name:"L",key:"l"},{name:"W Q",key:"w"}];function Zl(i,t){if(!i?.length||t<0)return 0;let e=0,n=i.length-1,s=-1;for(;e<=n;){let r=e+n>>1;i[r][0]<=t?(s=r,e=r+1):n=r-1}return s<0?0:i[s][1]+1}var Jl=8,Kl=[{id:"easeIn",name:"Ease in",points:[[0,0],[.25,1],[1,1]]},{id:"easeOut",name:"Ease out",points:[[0,1],[.75,1],[1,0]]},{id:"easeInOut",name:"Ease in and out",points:[[0,0],[.2,1],[.8,1],[1,0]]},{id:"swell",name:"Swell",points:[[0,0],[.5,1],[1,0]]},{id:"rise",name:"Rise",points:[[0,0],[1,1]]},{id:"decay",name:"Decay",points:[[0,1],[1,0]]},{id:"dip",name:"Dip",points:[[0,1],[.5,.15],[1,1]]}];function pr(i,t){if(!i.length)return 1;if(t<=i[0][0])return i[0][1];for(let e=0;e+1<i.length;e++){let[n,s]=i[e],[r,a]=i[e+1];if(t>r)continue;if(r<=n)return a;let o=(t-n)/(r-n);return o=o*o*(3-2*o),s+(a-s)*o}return i[i.length-1][1]}function xu(i){let t=n=>Math.min(1,Math.max(0,Number.isFinite(n)?n:0)),e=i.points.map(([n,s])=>[t(n),t(s)]).sort((n,s)=>n[0]-s[0]).slice(0,Jl);return{preset:i.preset??"custom",span:i.span==="cycle"?"cycle":"clip",points:e.length?e:[[0,1],[1,1]]}}var lm=i=>Math.min(200,Math.max(0,i.volume??100))/100;function ms(i){let t=Math.min(Math.max(0,i.trimStart??0),Math.max(0,i.duration-.5)),e=Math.max(t+.5,Math.min(i.duration,i.trimEnd??i.duration));return{start:t,end:e,length:e-t}}var Le=()=>{let i=crypto.getRandomValues(new Uint8Array(16));i[6]=i[6]&15|64,i[8]=i[8]&63|128;let t=[...i].map(e=>e.toString(16).padStart(2,"0")).join("").toUpperCase();return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`},bu=()=>({id:Le(),targets:[],together:!1,muted:!1,clips:[]});var mr=(i,t,e)=>({fx:1,pal:2,bri:255,scl:128,c1:16711680,c2:40960,beats:4,seconds:2,dirYaw:null,dirPitch:null,text:null,media:null,target:null,curve:null,...e,id:Le(),start:i,duration:t});function cm(i){return{id:i.id,name:i.name??"Show",audioFile:i.audioFile??null,audioName:i.audioName??null,duration:i.duration??60,bpm:i.bpm??null,beatOffset:i.beatOffset??0,latencyMs:i.latencyMs??0,stream:i.stream??!1,trimStart:i.trimStart??null,trimEnd:i.trimEnd??null,volume:i.volume??null,lyrics:i.lyrics??null,lyricsOffset:i.lyricsOffset??null,tracks:(i.tracks??[]).map(t=>({id:t.id??Le(),targets:t.targets??[],together:t.together??!1,muted:t.muted??!1,clips:(t.clips??[]).map(e=>({...mr(e.start??0,e.duration??1),...e}))}))}}var gr=(i,t)=>i.beats!=null&&t!=null&&t>0?i.beats*60/t:i.seconds,Y_=i=>Math.min(Math.max(Math.round(16777216/(Math.max(i,.001)*1e3)),1),65535);function Ql(i,t){let e=i.curve;if(!e||e.span<=0)return i.bri;let n=Math.max(0,t-i.p0);return e.mode===2?n%=e.span:n=Math.min(n,e.span),Math.round(i.bri*pr(e.points,n/e.span))}function j_(i,t){if(!i.curve?.points?.length)return null;let e=i.curve.span==="cycle",n=e?Math.round(gr(i,t)*1e3):ps(i.duration);return n<=0?null:{points:xu(i.curve).points,mode:e?2:1,span:n}}var om=[0,0,0,2048,-2048,4096,2048],Z_=i=>i<0?-Math.round(-i):Math.round(i),ps=i=>Math.max(0,Z_(i*1e3)),J_=i=>Lr(i.fx)&&i.dirYaw!=null&&i.dirPitch!=null?dn(i.dirYaw,i.dirPitch):null;function tc(i,t,e,n,s){let r=new Map;for(let c of i.tracks)c.together&&r.set(c.id,s(c.targets));let a=new Set,o=[...t.map((c,h)=>({zone:e(h),plant:c.id})),{zone:n,plant:null}].filter(c=>!a.has(c.zone)&&!!a.add(c.zone)).sort((c,h)=>c.zone-h.zone),l=[];for(let{zone:c,plant:h}of o){let u=[];if(i.tracks.forEach((f,y)=>{if(!(f.muted||!(f.targets.length===0||h!==null&&f.targets.includes(h))||h===null&&f.targets.length>0))for(let g of f.clips)g.duration>.001&&u.push({prio:y,clip:g,track:f})}),!u.length)continue;let d=[...new Set(u.flatMap(f=>[ps(f.clip.start),ps(f.clip.start+f.clip.duration)]))].sort((f,y)=>f-y);for(let f=0;f+1<d.length;f++){let y=d[f],p=d[f+1];if(p<=y)continue;let g;for(let v of u)ps(v.clip.start)<=y&&ps(v.clip.start+v.clip.duration)>=p&&(!g||v.prio>g.prio||v.prio===g.prio&&v.clip.start>g.clip.start)&&(g=v);if(!g)continue;let m=g.clip,_={zone:c,t0:y,t1:p,p0:ps(m.start),fx:m.fx,pal:m.pal,bri:m.bri,scl:m.scl,rate:Y_(gr(m,i.bpm)),c1:m.c1,c2:m.c2,mode:g.track.together?2:1,group:g.track.together?r.get(g.track.id)??om:om,dir:J_(m),curve:j_(m,i.bpm),...m.fx===24&&m.mouth?.length?{mouth:m.mouth.map(([v,w])=>[ps(v),w]).sort((v,w)=>v[0]-w[0])}:{},..._a(m.fx)?{text:m.text??null,media:m.media??null,target:m.target??null,...m.media&&(m.mediaFrom!=null||m.mediaTo!=null)?{mediaFrom:m.mediaFrom??null,mediaTo:m.mediaTo??null}:{}}:{}},x=l[l.length-1];x&&x.zone===c&&x.t1===y&&x.p0===_.p0&&x.fx===_.fx&&x.pal===_.pal&&x.bri===_.bri&&x.scl===_.scl&&x.rate===_.rate&&x.c1===_.c1&&x.c2===_.c2&&x.mode===_.mode&&x.group.join()===_.group.join()&&String(x.dir)===String(_.dir)&&JSON.stringify(x.curve)===JSON.stringify(_.curve)&&JSON.stringify(x.mouth)===JSON.stringify(_.mouth)&&x.text===_.text&&x.media===_.media&&x.target===_.target&&x.mediaFrom===_.mediaFrom&&x.mediaTo===_.mediaTo?x.t1=p:l.push(_)}}return l}function yr(i,t){let e=new Map;if(t<0)return e;for(let n of i)n.t0<=t&&t<n.t1&&e.set(n.zone,n);return e}var ec=i=>i.shows??[];function hm(i){let t=Math.max(1,Math.floor(i.sampleRate/100)),e=Math.floor(i.length/t),n=new Float32Array(e),s=Array.from({length:i.numberOfChannels},(o,l)=>i.getChannelData(l));for(let o=0;o<e;o++){let l=0;for(let c=o*t;c<(o+1)*t;c++){let h=0;for(let u of s)h+=u[c]*u[c];l+=h/s.length}n[o]=Math.sqrt(l/t)}let r=1e-6;for(let o of n)r=Math.max(r,o);for(let o=0;o<e;o++)n[o]=Math.min(1,n[o]/r);let a=K_(n);return{duration:i.duration,envelope:n,bpm:a?.bpm??null,beatOffset:a?.offset??0}}function K_(i){if(i.length<=100*8)return null;let e=new Float32Array(i.length);for(let _=1;_<i.length;_++)e[_]=Math.max(0,Math.log(1+100*i[_])-Math.log(1+100*i[_-1]));let n=100/2,s=new Float32Array(i.length),r=0;for(let _=0;_<e.length;_++)r+=e[_],_>=n&&(r-=e[_-n]),s[_]=Math.max(0,e[_]-r/Math.min(_+1,n));let a=Math.floor(100*60/180),o=Math.floor(100*60/70),l=new Float64Array(o+2);for(let _=a;_<=o+1;_++){let x=0;for(let w=_;w<s.length;w++)x+=s[w]*s[w-_];let v=100*60/_;l[_]=x*Math.exp(-.5*Math.pow(Math.log2(v/120)/.9,2))}let c=a;for(let _=a;_<=o;_++)l[_]>l[c]&&(c=_);if(l[c]<=0)return null;let h=c,u=l[c-1>=a?c-1:c],d=l[c],f=l[c+1],y=u-2*d+f;y<0&&(h+=.5*(u-f)/y);let p=h,g=0,m=-1;for(let _=-50;_<=50;_++){let x=h+_*.02;for(let v=0;v<Math.ceil(x);v++){let w=0,b=0;for(let S=v;Math.floor(S)<s.length;S+=x)w+=s[Math.floor(S)],b++;w/=Math.max(b,1),w>m&&(m=w,g=v,p=x)}}return{bpm:Math.round(100*60/p*10)/10,offset:g/100}}var nc=class{ctx=new AudioContext;source;startedAt=0;gain=this.ctx.createGain();buffer;constructor(){let t=this.ctx.createDynamicsCompressor();t.threshold.value=-1,t.knee.value=0,t.ratio.value=20,t.attack.value=.003,t.release.value=.1,this.gain.connect(t).connect(this.ctx.destination)}set volume(t){this.gain.gain.value=t}playing=!1;async load(t){return this.buffer=await this.ctx.decodeAudioData(t),this.buffer}play(t){this.stop(),this.ctx.state==="suspended"&&this.ctx.resume();let e=this.ctx.currentTime+.05;if(this.startedAt=e-t,this.buffer&&t<this.buffer.duration){let n=this.ctx.createBufferSource();n.buffer=this.buffer,n.connect(this.gain),n.start(e,t),this.source=n}this.playing=!0}stop(){try{this.source?.stop()}catch{}this.source?.disconnect(),this.source=void 0,this.playing=!1}get position(){let t=this.ctx.outputLatency??0;return this.ctx.currentTime-this.startedAt-t-this.ctx.baseLatency}};var le=26,Te=56,bn=54,Q_=8,Sa=14,sc=class{constructor(t,e){this.host=t;this.holder=e;e.appendChild(this.canvas),new ResizeObserver(()=>this.draw()).observe(e),this.canvas.addEventListener("pointerdown",n=>this.down(n)),this.canvas.addEventListener("pointermove",n=>this.move(n)),this.canvas.addEventListener("pointerup",n=>this.up(n)),this.canvas.addEventListener("dblclick",n=>this.dbl(n)),this.canvas.addEventListener("wheel",n=>this.wheel(n),{passive:!1}),queueMicrotask(()=>this.scroller?.addEventListener("scroll",()=>this.draw(),{passive:!0}))}canvas=document.createElement("canvas");ctx=this.canvas.getContext("2d");pps=60;scrollX=0;position=0;snap=!0;follow=!0;envelope;selection=null;template={};drag;get scroller(){return this.holder.parentElement}get top(){return Math.max(0,Math.min(this.scroller?.scrollTop??0,this.height-le-Te))}get width(){return this.holder.clientWidth}get height(){return le+Te+this.host.show().tracks.length*bn}x(t){return(t-this.scrollX)*this.pps}t(t){return this.scrollX+t/this.pps}beat(){let t=this.host.show().bpm;return t&&t>0?60/t:null}snapTime(t){let e=this.host.show(),n=this.beat();return this.snap?n?e.beatOffset+Math.round((t-e.beatOffset)/n)*n:Math.round(t*4)/4:Math.round(t*20)/20}setPosition(t){if(this.position=t,this.follow&&this.host.playing()){let e=this.width/this.pps;(t>this.scrollX+e*.9||t<this.scrollX)&&(this.scrollX=Math.max(0,t-e*.1))}this.draw()}zoom(t,e=this.width/2){let n=this.t(e);this.pps=Math.min(400,Math.max(8,this.pps*t)),this.scrollX=Math.max(0,n-e/this.pps),this.draw()}draw(){let t=this.host.show(),e=window.devicePixelRatio||1,n=this.width,s=this.height;(this.canvas.width!==Math.round(n*e)||this.canvas.height!==Math.round(s*e))&&(this.canvas.width=Math.round(n*e),this.canvas.height=Math.round(s*e),this.canvas.style.width=n+"px",this.canvas.style.height=s+"px");let r=this.ctx;r.setTransform(e,0,0,e,0,0),r.fillStyle="#0d1320",r.fillRect(0,0,n,s);let a=this.scrollX,o=this.t(n),l=this.beat();if(l&&l*this.pps>=4){let h=Math.floor((a-t.beatOffset)/l);for(let u=t.beatOffset+h*l;u<=o;u+=l,h++){let d=(h%4+4)%4===0;r.fillStyle=d?"rgba(148,163,184,0.35)":"rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(u)),le,d?1:.5,s-le)}}else for(let h=Math.floor(a);h<=o;h++)r.fillStyle="rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(h)),le,.5,s-le);t.tracks.forEach((h,u)=>{let d=le+Te+u*bn;r.fillStyle=u%2?"rgba(255,255,255,0.025)":"rgba(255,255,255,0.045)",r.fillRect(0,d,n,bn),r.fillStyle="#1f2937",r.fillRect(0,d+bn-1,n,1);for(let f of h.clips){let y=this.x(f.start),p=this.x(f.start+f.duration);p<0||y>n||this.drawClip(f,y,Math.max(p,y+6),d+5,bn-10,h.muted,this.selection?.clip===f.id)}this.selection&&!this.selection.clip&&this.selection.track===h.id&&(r.strokeStyle="rgba(34,197,94,0.6)",r.strokeRect(.5,d+.5,n-1,bn-2))}),this.drawTrim(t,n,0,s);let c=this.top;r.save(),r.translate(0,c),this.drawHeader(t,n,a,o),this.drawTrim(t,n,0,le+Te),r.restore(),r.fillStyle="rgba(0,0,0,0.35)",c>0&&r.fillRect(0,c+le+Te,n,2),r.fillStyle="#ef4444",r.fillRect(Math.round(this.x(this.position))-1,0,2,s)}drawHeader(t,e,n,s){let r=this.ctx;r.fillStyle="#0d1320",r.fillRect(0,0,e,le+Te);let a=le+Te;r.fillStyle="#111827",r.fillRect(0,0,e,le);let o=[.5,1,2,5,10,15,30,60,120].find(h=>h*this.pps>=64)??300;r.font="11px -apple-system, sans-serif",r.textBaseline="top";for(let h=Math.floor(n/o)*o;h<=s;h+=o){let u=Math.round(this.x(h));r.fillStyle="#64748b",r.fillRect(u,le-8,1,8),r.fillText(rc(h,!0),u+3,4)}t.duration&&(r.fillStyle="rgba(248,113,113,0.5)",r.fillRect(Math.round(this.x(t.duration)),0,1,a));let l=le,c=l+Te/2;if(r.fillStyle="rgba(30,41,59,0.6)",r.fillRect(0,l,e,Te),this.envelope){r.fillStyle="rgba(34,197,94,0.75)";let h=this.envelope;for(let u=0;u<e;u+=2){let d=Math.floor(this.t(u)*100),f=Math.max(d+1,Math.floor(this.t(u+2)*100));if(d<0||d>=h.length)continue;let y=0;for(let g=d;g<Math.min(f,h.length);g++)y=Math.max(y,h[g]);let p=Math.max(1,y*(Te-8)/2);r.fillRect(u,c-p,1.5,p*2)}}else r.fillStyle="#64748b",r.fillText(t.audioFile?"Loading music\u2026":"No music \u2013 choose some in the show settings",10,l+Te/2-6)}drawTrim(t,e,n,s){if(!t.duration)return;let r=this.ctx,a=ms(t),o=Math.round(this.x(a.start)),l=Math.round(this.x(a.end)),c=Math.max(n,le);r.fillStyle="rgba(2,6,23,0.55)",o>0&&r.fillRect(0,c,Math.min(o,e),s-c),l<e&&r.fillRect(Math.max(l,0),c,e-Math.max(l,0),s-c);let h=(u,d,f)=>{r.fillStyle=d,r.fillRect(u-1,n,2,s-n),r.beginPath(),r.moveTo(u,0),r.lineTo(u+(f?-10:10),0),r.lineTo(u,14),r.closePath(),r.fill()};t.trimStart||this.drag?.mode==="trimStart"?h(o,"#22c55e",!1):h(o,"rgba(34,197,94,0.6)",!1),h(l,"#ef4444",!0)}trimAt(t,e){let n=this.host.show();if(e>=le||!n.duration)return null;let s=ms(n);return Math.abs(t-this.x(s.end))<=7?"trimEnd":Math.abs(t-this.x(s.start))<=7?"trimStart":null}drawClip(t,e,n,s,r,a,o){let l=this.ctx,c=tM(t),h=l.createLinearGradient(e,0,n,0);if(c.forEach((u,d)=>h.addColorStop(c.length>1?d/(c.length-1):0,u)),l.globalAlpha=a?.35:Math.max(.35,t.bri/255),l.fillStyle=h,um(l,e,s,n-e,r,6),l.fill(),l.globalAlpha=1,t.curve?.points?.length&&n-e>8){let u=t.curve.span==="cycle"?gr(t,this.host.show().bpm):t.duration,d=Math.max(2,Math.min(400,Math.round(n-e)));l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.beginPath();for(let f=0;f<=d;f++){let y=t.duration*f/d,p=u>0?t.curve.span==="cycle"?y%u/u:Math.min(1,y/u):1,g=e+(n-e)*f/d,m=s+r-3-(r-6)*pr(t.curve.points,p);f?l.lineTo(g,m):l.moveTo(g,m)}l.strokeStyle="rgba(255,255,255,0.85)",l.lineWidth=1.5,l.shadowColor="#000",l.shadowBlur=2,l.stroke(),l.restore()}if(l.lineWidth=o?2.5:1,l.strokeStyle=o?"#ffffff":"rgba(0,0,0,0.5)",um(l,e,s,n-e,r,6),l.stroke(),n-e>30&&(l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.fillStyle="#fff",l.shadowColor="#000",l.shadowBlur=3,l.font="600 11px -apple-system, sans-serif",l.fillText(de(t.fx)?.name??"?",Math.max(e,0)+5,s+5),l.restore()),l.fillStyle="rgba(255,255,255,0.8)",l.fillRect(n-5,s+r/2-8,2,16),t.fx===24&&t.mouth?.length){l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.font="600 9px -apple-system, sans-serif",l.textBaseline="bottom";let u=-1e9;for(let[d,f]of t.mouth){let y=Math.round(e+d*this.pps);y<e-1||y>n+1||(l.fillStyle="rgba(0,0,0,0.6)",l.fillRect(y-1,s+r-Sa,3,Sa),l.fillStyle="#fde68a",l.fillRect(y,s+r-Sa,1,Sa),y-u>=12&&(l.fillText(Ma[f]?.key.toUpperCase()??"?",y+2,s+r-1),u=y))}l.restore()}}hit(t){let e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top,r=this.host.show(),a=s-this.top<le+Te?s-this.top:1/0,o=Math.floor((s-le-Te)/bn),l=a===1/0&&s>=le+Te?r.tracks[o]:void 0,c,h=!1;if(l)for(let u of l.clips){let d=this.x(u.start),f=Math.max(this.x(u.start+u.duration),d+6);n>=d&&n<=f&&(c=u,h=f-n<=Q_)}return{x:n,y:s,hy:a,track:l,clip:c,edge:h}}down(t){let e=this.hit(t);this.canvas.setPointerCapture(t.pointerId);let n=this.trimAt(e.x,e.hy);if(n){this.drag={mode:n,track:void 0,x0:e.x,y0:e.y,start:0,duration:0,moved:!1};return}if(e.hy<le+Te){this.drag={mode:"seek",track:void 0,x0:e.x,y0:e.y,start:0,duration:0,moved:!1},this.host.seek(Math.max(0,this.t(e.x)));return}if(!e.track)return;let s=this.mouthKeyAt(e);if(s&&e.clip){this.select({track:e.track.id,clip:e.clip.id}),this.drag={mode:"mouth",track:e.track,clip:e.clip,key:s,x0:e.x,y0:e.y,start:s[0],duration:0,moved:!1};return}e.clip?(this.select({track:e.track.id,clip:e.clip.id}),this.drag={mode:e.edge?"resize":"move",track:e.track,clip:e.clip,x0:e.x,y0:e.y,start:e.clip.start,duration:e.clip.duration,moved:!1}):this.drag={mode:"add",track:e.track,x0:e.x,y0:e.y,start:this.t(e.x),duration:0,moved:!1}}move(t){let e=this.hit(t);if(!this.drag){this.canvas.style.cursor=this.trimAt(e.x,e.hy)?"ew-resize":e.clip?e.edge?"ew-resize":"grab":e.hy<le+Te?"pointer":"copy";return}let n=this.drag;(Math.abs(e.x-n.x0)>3||Math.abs(e.y-n.y0)>3)&&(n.moved=!0);let s=(e.x-n.x0)/this.pps,r=this.beat();if(n.mode==="seek")this.host.seek(Math.max(0,this.t(e.x)));else if(n.mode==="trimStart"||n.mode==="trimEnd"){let a=this.host.show(),o=ms(a),l=Math.min(Math.max(0,this.snapTime(this.t(e.x))),a.duration);n.mode==="trimStart"?a.trimStart=l<=.05?null:Math.min(l,o.end-.5):a.trimEnd=l>=a.duration-.05?null:Math.max(l,o.start+.5),this.host.changed(),this.draw()}else if(n.mode==="move"&&n.clip&&n.moved){n.clip.start=Math.max(0,this.snapTime(n.start+s));let a=this.host.show(),o=Math.floor((e.y-le-Te)/bn),l=a.tracks[o];l&&l!==n.track&&(n.track.clips=n.track.clips.filter(c=>c!==n.clip),l.clips.push(n.clip),n.track=l,this.selection={track:l.id,clip:n.clip.id}),this.host.changed(),this.draw()}else if(n.mode==="mouth"&&n.clip&&n.key&&n.moved)n.key[0]=Math.round(Math.min(n.clip.duration,Math.max(0,n.start+s))*100)/100,n.clip.mouth.sort((a,o)=>a[0]-o[0]),this.host.changed(),this.draw();else if(n.mode==="resize"&&n.clip){let a=this.snapTime(n.start+n.duration+s);n.clip.duration=Math.max((r??.4)/2,a-n.clip.start),this.host.changed(),this.draw()}}up(t){let e=this.drag;if(this.drag=void 0,this.canvas.releasePointerCapture(t.pointerId),!!e){if(e.mode==="trimStart"||e.mode==="trimEnd"){this.host.selected(this.selection),this.draw();return}if(e.mode==="mouth"){e.moved&&this.host.selected(this.selection),this.draw();return}if(e.mode==="add"&&!e.moved){let n=this.beat()??.5,s=Math.max(0,this.snap?this.snapTime(e.start-n/2):e.start),r=mr(s,n*4,this.template);e.track.clips.push(r),e.track.clips.sort((a,o)=>a.start-o.start),this.select({track:e.track.id,clip:r.id}),this.host.changed()}else e.mode==="add"?this.select({track:e.track.id}):e.clip&&e.track.clips.sort((n,s)=>n.start-s.start);this.draw()}}mouthKeyAt(t){let e=t.clip;if(!e||e.fx!==24||!e.mouth?.length||this.selection?.clip!==e.id||!t.track)return null;let n=this.host.show().tracks.indexOf(t.track),s=le+Te+n*bn+bn-5;if(t.y<s-Sa-2||t.y>s)return null;let r=null,a=6;for(let o of e.mouth){let l=Math.abs(this.x(e.start+o[0])-t.x);l<=a&&(a=l,r=o)}return r}dbl(t){let e=this.hit(t),n=this.mouthKeyAt(e);!n||!e.clip?.mouth||(e.clip.mouth=e.clip.mouth.filter(s=>s!==n),this.host.changed(),this.host.selected(this.selection),this.draw())}wheel(t){if(t.ctrlKey||t.metaKey){t.preventDefault();let n=this.canvas.getBoundingClientRect();this.zoom(Math.exp(-t.deltaY*.01),t.clientX-n.left);return}let e=t.shiftKey?t.deltaY:t.deltaX;Math.abs(e)>0&&(t.preventDefault(),this.scrollX=Math.max(0,this.scrollX+e/this.pps),this.draw())}select(t){this.selection=t,this.host.selected(t),this.draw()}};function tM(i){let t=de(i.fx),e;return i.fx===11?e=fn[4].colors:t?.usesPalette&&i.pal!==0?e=fn[i.pal]?.colors??[i.c1]:t?.usesColor2||t?.usesPalette&&i.pal===0?e=[i.c1,i.c2]:e=[i.c1],e.map(n=>"#"+(n&16777215).toString(16).padStart(6,"0"))}function rc(i,t=!1){i=Math.max(0,i);let e=Math.floor(i/60),n=i-e*60;return t?`${e}:${String(Math.floor(n)).padStart(2,"0")}`:`${e}:${n.toFixed(1).padStart(4,"0")}`}function um(i,t,e,n,s,r){i.beginPath(),i.roundRect(t,e,n,s,Math.min(r,n/2,s/2))}function dm(i,t,e,n,s){let r=n&&n>0?60/n:.5,a=[];for(let P=Math.max(0,s%r);P<e;P+=r)a.push(gs(P));let o=4,l=[];for(let P=0;P<a.length;P+=o)l.push(a[P]);l.length||l.push(0),l[0]=0;let c=P=>Math.min(i.length-1,Math.max(0,Math.round(P*t))),h=(P,I)=>{let O=0,G=0;for(let z=c(P);z<c(I);z++)O+=i[z],G++;return G?O/G:0},u=P=>P+1<l.length?l[P+1]:e,d=l.map((P,I)=>h(P,u(I))),f=4,y=l.length,p=(P,I)=>{let O=0,G=0;for(let z=Math.max(0,P);z<Math.min(y,I);z++)O+=d[z],G++;return G?O/G:0},g=d.map((P,I)=>I<f||I>y-f?0:Math.abs(p(I,I+f)-p(I-f,I))),m=Math.max(1e-6,Math.max(...d)-Math.min(...d)),_=[0];for(let P=f;P<=y-f;P++){let I=g[P];if(!(I/m<.12)&&!(I<(g[P-1]??0)||I<(g[P+1]??0))){if(P-_[_.length-1]<4){_.length>1&&I>g[_[_.length-1]]&&(_[_.length-1]=P);continue}_.push(P)}}_.push(y);let x=[...d].sort((P,I)=>P-I),v=Math.max(1e-6,x[Math.floor(x.length*.9)]??0),w=[];for(let P=0;P+1<_.length;P++){let I=_[P],O=_[P+1];if(O<=I)continue;let G=l[I],z=O<y?l[O]:e,tt=Math.min(1,p(I,O)/v),$=p(I,I+Math.ceil((O-I)/2)),dt=(p(I+Math.ceil((O-I)/2),O)-$)/v;w.push({index:w.length,start:gs(G),end:gs(z),bars:[I,O],energy:gs(tt),level:tt<.45?"quiet":tt<.75?"medium":"loud",trend:dt>.12?"rising":dt<-.12?"falling":"steady",hits:[]})}let b=[];for(let P=1;P<i.length;P++)b.push(Math.max(0,i[P]-i[P-1]));let S=b.reduce((P,I)=>P+I,0)/Math.max(1,b.length),C=Math.sqrt(b.reduce((P,I)=>P+(I-S)*(I-S),0)/Math.max(1,b.length)),E=[];for(let P=1;P+1<b.length;P++){let I=b[P];I>S+2*C&&I>=b[P-1]&&I>=b[P+1]&&E.push({t:(P+1)/t,v:I})}let M=E.filter(P=>{let I=E.filter(G=>G!==P&&Math.abs(G.t-P.t)<4),O=I.length?I.reduce((G,z)=>G+z.v,0)/I.length:0;return P.v>S+4*C&&P.v>1.8*O});M.sort((P,I)=>I.v-P.v);let R=[];for(let P of M){if(R.length>=48)break;if(R.some(G=>Math.abs(G-P.t)<r*1.5))continue;let I=P.t,O=a.reduce((G,z)=>Math.abs(z-I)<Math.abs(G-I)?z:G,a[0]??I);Math.abs(O-I)<.08&&(I=O),R.push(gs(I))}R.sort((P,I)=>P-I);for(let P of R){let I=w.find(O=>P>=O.start&&P<O.end);I&&I.hits.length<8&&I.hits.push(P)}return{duration:gs(e),bpm:n&&n>0?n:null,beatOffset:gs(a[0]??0),beats:a,beatsPerBar:o,sections:w}}var gs=i=>Math.round(i*1e3)/1e3;var fm=()=>{},pm=()=>{};function mm(i){fm=i}function qn(i,t=!1){fm(i,t)}function gm(i){pm=i}function wa(i,t,e,n){let s=!!e.camera,r=e.defaultLabel??(s?"From the street":"default"),a=t.yaw==null||t.pitch==null,o=t.yaw??(s?90:0),l=t.pitch??0,c=s?vd:xd,h=()=>dn(t.yaw??o,t.pitch??l);i.innerHTML=`
    <h2>${s?"Camera":"Direction"}</h2>
    <div class="dir-presets">
      <button data-def class="${a?"active":""}" title="${s?"Looking from the street":"The effect's own movement"}">Default \xB7 ${r}</button>
      ${c.map(f=>`<button data-yaw="${f.yaw}" data-pitch="${f.pitch}" class="${!a&&f.yaw===o&&f.pitch===l?"active":""}">${f.name}</button>`).join("")}
    </div>
    <div class="dir-sliders" ${a?"hidden":""}>
      <label class="slider">Turn <span class="val">${Math.round(o)}\xB0</span><input data-k="yaw" type="range" min="0" max="359" value="${o}"></label>
      <label class="slider">Tilt <span class="val">${Math.round(l)}\xB0</span><input data-k="pitch" type="range" min="-90" max="90" value="${l}"></label>
    </div>
    ${s?`<button data-look class="secondary">Look through the camera</button>
    <p class="hint">The picture is drawn as seen from the camera (shown in the 3D view). Turn moves it round the yard; tilt looks down from above or up from below.</p>`:'<p class="hint">As seen from the street. The arrow in the 3D view shows the way it moves.</p>'}`;let u=f=>{n(f),wa(i,f,e,n)},d=i.querySelector("[data-look]");d&&(d.onclick=()=>pm(h())),i.querySelector("[data-def]").onclick=()=>u({yaw:null,pitch:null}),i.querySelectorAll("[data-yaw]").forEach(f=>f.onclick=()=>u({yaw:Number(f.dataset.yaw),pitch:Number(f.dataset.pitch)})),i.querySelectorAll("input[data-k]").forEach(f=>{f.oninput=()=>{f.dataset.k==="yaw"?t.yaw=Number(f.value):t.pitch=Number(f.value);let y={yaw:t.yaw??0,pitch:t.pitch??0};f.previousElementSibling.textContent=`${f.value}\xB0`,n(y),qn(dn(y.yaw,y.pitch),s),i.querySelectorAll("[data-yaw]").forEach(p=>p.classList.remove("active"))}}),qn(a&&!s?null:dn(o,l),s)}var ym=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Ea=new Map;function vm(i){let t=Ea.get(i);return t===void 0?(Ea.set(i,"loading"),fetch(`/api/media/${encodeURIComponent(i)}/frames`,{credentials:"same-origin"}).then(e=>e.ok?e.arrayBuffer():null).then(e=>{Ea.set(i,e?am(e):null)}).catch(()=>Ea.set(i,null)),null):t==="loading"?null:t}function ac(i,t,e,n){let s=l=>l!=null?String(Math.round(l*10)/10):"";if(i.innerHTML=`<h2>Video</h2><div class="row media-row"><select data-media><option value="">Loading\u2026</option></select>
    <label class="button-like">Upload\u2026<input type="file" accept="video/*,image/gif" hidden></label></div>
    ${n?`<div class="row"><label class="field">Start at (s) <input data-mfrom type="number" min="0" step="0.1" placeholder="0" value="${s(n.from)}"></label>
      <label class="field">End at (s) <input data-mto type="number" min="0" step="0.1" placeholder="the end" value="${s(n.to)}"></label></div>`:""}
    <p class="hint" data-mstatus>Videos are stored on the server and shrunk to LED size. Up to 2 minutes is used; it loops${n?" (just the part between Start at and End at, when set)":""}.</p>`,n){let l=i.querySelector("[data-mfrom]"),c=i.querySelector("[data-mto]"),h=u=>u.value.trim()===""||!(Number(u.value)>=0)?null:Math.round(Number(u.value)*10)/10;l.onchange=c.onchange=()=>{let u=h(l),d=h(c);u===0&&(u=null),u!=null&&d!=null&&d<=u&&(d=null,c.value=""),n.set(u,d)}}let r=i.querySelector("[data-media]"),a=i.querySelector("[data-mstatus]"),o=async l=>{try{let h=await(await fetch("/api/media",{credentials:"same-origin"})).json(),u=l??t??"";r.innerHTML=`<option value="">${h.length?"Choose a video\u2026":"No videos yet \u2013 upload one"}</option>`+h.map(d=>`<option value="${ym(d.name)}" ${d.name===u?"selected":""}>${ym(d.name)}${d.seconds?` (${Math.round(d.seconds)} s)`:d.error?" (can\u2019t read)":""}</option>`).join("")}catch{r.innerHTML='<option value="">Can\u2019t reach the server</option>'}};r.onchange=()=>e(r.value||null),i.querySelector("input[type=file]").onchange=async l=>{let c=l.target.files?.[0];if(!c)return;let h=c.name.replace(/[^\w .()-]/g,"_").slice(0,100);a.textContent=`Uploading ${h}\u2026`;try{let u=await fetch(`/api/media/${encodeURIComponent(h)}`,{method:"PUT",body:c,credentials:"same-origin"});if(!u.ok)throw new Error((await u.json().catch(()=>({}))).error??`HTTP ${u.status}`);a.textContent=`Uploaded ${h}. Preparing it for the LEDs\u2026`,Ea.delete(h);let d=await fetch(`/api/media/${encodeURIComponent(h)}/frames`,{credentials:"same-origin"});a.textContent=d.ok?`${h} is ready.`:`The server couldn\u2019t read ${h}: ${(await d.json().catch(()=>({}))).error??""}`,await o(h),e(h)}catch(u){a.textContent=`Upload failed: ${u.message}`}},o()}var oc=i=>String(i).padStart(2,"0");function vr(i){let t=new Date(i);return`${t.getFullYear()}-${oc(t.getMonth()+1)}-${oc(t.getDate())}T${oc(t.getHours())}:${oc(t.getMinutes())}`}function xr(i){if(!i)return null;let t=new Date(i).getTime();return Number.isFinite(t)?t:null}function br(i,t,e){let n=yd(t);i.innerHTML=`<label class="field">Expression <select data-fexpr>${gd.map((a,o)=>`<option value="${o}" ${o===n.expr?"selected":""}>${a}</option>`).join("")}</select></label>
    <label class="check"><input type="checkbox" data-fout ${n.outline?"checked":""}> Outline only (no filled face)</label>
    <p class="hint">Colour 1 is the face, colour 2 the eyes and mouth (black: cut out of the face). Singing changes the mouth every
      cycle (Speed). It fits each prop, like a 20 x 20 panel; needs the updated controller firmware.</p>`;let s=i.querySelector("[data-fexpr]"),r=i.querySelector("[data-fout]");s.onchange=r.onchange=()=>e(Hc(Number(s.value),r.checked))}var _u=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),xm=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]);function lc(i,t,e){let n=e.edit,s=e.effects??Ha,r=de(t.fx)??Kn[0],a=e.bpm??null,o=r.usesPalette&&t.pal===0,l=dr(t.text,!!r.usesTarget);i.innerHTML=`
    <h2>Effect</h2><div class="effect-grid">${s.map(v=>`<button data-fx="${v.id}" class="${v.id===t.fx?"active":""}${v.online?" online":""}" title="${v.online?"Online: drawn by the server":""}">${v.name}</button>`).join("")}</div>
    ${r.usesPalette?`<h2>Palette</h2><div class="palettes">${fn.map(v=>{let w=v.id===0?[t.c1,t.c2]:v.colors;return`<button data-pal="${v.id}" class="${v.id===t.pal?"active":""}"><div class="swatch" style="background:linear-gradient(90deg,${w.map(_u).join(",")})"></div><span class="name">${v.name}</span></button>`}).join("")}</div>`:""}
    <div class="row colors">
      ${r.usesColor1||o?`<label>Colour 1 <input id="c-c1" type="color" value="${_u(t.c1)}"></label>`:""}
      ${r.usesColor2||o?`<label>Colour 2 <input id="c-c2" type="color" value="${_u(t.c2)}"></label>`:""}
    </div>
    <label class="slider">Brightness <input id="c-bri" type="range" min="0" max="255" value="${t.bri}"></label>
    ${r.face?'<div id="c-face"></div>':r.scaleLabel?`<label class="slider">${r.scaleLabel} <input id="c-scl" type="range" min="0" max="255" value="${t.scl}"></label>`:""}
    ${r.usesTarget?`<label class="field">While counting <input id="c-during" maxlength="64" value="${xm(l.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
      <p class="hint">%d days \xB7 %D \u201C24 days\u201D (the clock on the last day) \xB7 %h, %m, %s hours, minutes, seconds \xB7 %t 05:12:09</p>`:""}
    ${r.usesText?`<label class="field">${r.usesTarget?"When it gets there, show":"Text"} <input id="c-text" maxlength="64" value="${xm(l.after)}" placeholder="${r.usesTarget?"MERRY CHRISTMAS":"Merry Christmas"}"></label>
      <label class="field">Font <select id="c-font"><option value="0"${l.font?"":" selected"}>Bold</option><option value="1"${l.font?" selected":""}>Thin</option></select></label>`:""}
    ${r.usesTarget?`<label class="field">Count down to <input id="c-target" type="datetime-local" value="${t.target?vr(t.target):""}"></label><p class="hint">Empty: Christmas Day.</p>`:""}
    ${r.usesMedia?'<div id="c-media"></div>':""}
    ${r.online?`<p class="hint">Online effect: drawn by the server and streamed to the lights, so the server must be running.${r.id===203?" Scope follows the show's music: round on a disc or ring, across on anything long.":""}</p>`:""}
    ${r.textFx?'<p class="hint">The controllers draw the text themselves (firmware 1.15 or later). Older firmware gets it streamed by the server while it is running.</p>':""}
    ${r.usesDirection||r.usesView?'<div id="c-dir"></div>':""}
    ${t.fx!==0?`<h2>Speed</h2>${a?`<label class="field">Cycle <select id="c-beats">
        ${[.5,1,2,4,8,16,32].filter(v=>v*60/a>=.26).map(v=>`<option value="${v}" ${t.beats===v?"selected":""}>${v===.5?"\xBD beat":v===1?"1 beat":`${v} beats`}</option>`).join("")}
        <option value="free" ${t.beats==null?"selected":""}>Free (seconds)</option></select></label>`:""}
      ${t.beats==null||!a?`<label class="field">Seconds per cycle <input id="c-secs" type="number" min="0.3" max="60" step="0.1" value="${t.seconds}"></label>`:""}`:""}`,i.querySelectorAll("[data-fx]").forEach(v=>v.onclick=()=>n(()=>{let w=Number(v.dataset.fx);!!de(t.fx)?.usesView!=!!de(w)?.usesView&&(t.dirYaw=null,t.dirPitch=null),w===24&&t.fx!==24&&ws(t),t.fx=w},!0)),i.querySelectorAll("[data-pal]").forEach(v=>v.onclick=()=>n(()=>{t.pal=Number(v.dataset.pal)},!0));let c=(v,w,b=!1)=>{let S=i.querySelector(v);S&&(S.oninput=()=>n(()=>w(Number(S.value)),b))},h=(v,w)=>{let b=i.querySelector(v);b&&(b.oninput=()=>n(()=>w(parseInt(b.value.slice(1),16))))};h("#c-c1",v=>{t.c1=v}),h("#c-c2",v=>{t.c2=v}),c("#c-bri",v=>{t.bri=v}),c("#c-scl",v=>{t.scl=v}),c("#c-secs",v=>{v>0&&(t.seconds=v)});let u=i.querySelector("#c-beats");u&&(u.onchange=()=>n(()=>{t.beats=u.value==="free"?null:Number(u.value)},!0));let d=i.querySelector("#c-text"),f=i.querySelector("#c-during"),y=i.querySelector("#c-font"),p=()=>n(()=>{t.text=fr(Number(y?.value??0),f?.value??"",d?.value??"",!!f)});d&&(d.oninput=p),f&&(f.oninput=p),y&&(y.onchange=p);let g=i.querySelector("#c-target");g&&(g.onchange=()=>n(()=>{t.target=xr(g.value)}));let m=i.querySelector("#c-face");m&&br(m,t.scl,v=>n(()=>{t.scl=v}));let _=i.querySelector("#c-media");_&&ac(_,t.media,v=>n(()=>{t.media=v}),{from:t.mediaFrom??null,to:t.mediaTo??null,set:(v,w)=>n(()=>{t.mediaFrom=v,t.mediaTo=w})});let x=i.querySelector("#c-dir");x&&wa(x,{yaw:t.dirYaw??null,pitch:t.dirPitch??null},{camera:r.usesView,defaultLabel:r.dirDefault},v=>n(()=>{t.dirYaw=v.yaw,t.dirPitch=v.pitch}))}var bm=110,_n=8,eM=10;function _m(i,t,e,n){let s=gr(t,e),r=t.beats!=null&&e?t.beats===1?"1 beat":t.beats===.5?"\xBD beat":`${t.beats} beats`:`${+s.toFixed(2)} s`,a=t.curve;i.innerHTML=`<h2>Brightness curve</h2>
    <div class="curve-presets">
      <button data-cp="" class="${a?"":"active"}">Steady</button>
      ${Kl.map(v=>`<button data-cp="${v.id}" class="${a?.preset===v.id?"active":""}">${v.name}</button>`).join("")}
      ${a?`<button data-custom disabled class="${Kl.some(v=>v.id===a.preset)?"":"active"}" title="Drag the points on the graph">Custom</button>`:""}
    </div>
    ${a?`<div class="curve-span">
        <label class="check"><input type="radio" name="cspan" value="clip" ${a.span==="cycle"?"":"checked"}> Over the whole effect</label>
        <label class="check"><input type="radio" name="cspan" value="cycle" ${a.span==="cycle"?"checked":""}> Every cycle (${r})</label>
      </div>
      <canvas class="curve-graph" height="${bm}"></canvas>
      <p class="hint">Drag the points. Click to add one (up to ${Jl}), double-click one to remove it.
        Needs the updated controller firmware ("curves"); older firmware plays it steady.</p>`:""}`,i.querySelectorAll("[data-cp]").forEach(v=>v.onclick=()=>n(()=>{let w=Kl.find(b=>b.id===v.dataset.cp);t.curve=w?{preset:w.id,span:t.curve?.span??"clip",points:w.points.map(b=>[...b])}:null},!0)),i.querySelectorAll("input[name=cspan]").forEach(v=>v.onchange=()=>n(()=>{t.curve&&(t.curve.span=v.value==="cycle"?"cycle":"clip")}));let o=i.querySelector("canvas");if(!o||!t.curve)return;let l=o.getContext("2d"),c=()=>t.curve.points,h=()=>o.clientHeight||bm,u=()=>{let v=Math.max(120,o.clientWidth||260),w=h(),b=window.devicePixelRatio||1;return(o.width!==Math.round(v*b)||o.height!==Math.round(w*b))&&(o.width=Math.round(v*b),o.height=Math.round(w*b)),l.setTransform(b,0,0,b,0,0),v},d=(v,w)=>_n+v*(w-2*_n),f=v=>_n+(1-v)*(h()-2*_n),y=-1,p=()=>{let v=u(),w=h();l.clearRect(0,0,v,w),l.fillStyle="#0b1220",l.fillRect(0,0,v,w),l.strokeStyle="#1f2937",l.lineWidth=1;for(let S of[0,.25,.5,.75,1])l.beginPath(),l.moveTo(d(S,v),_n),l.lineTo(d(S,v),w-_n),l.stroke(),l.beginPath(),l.moveTo(_n,f(S)),l.lineTo(v-_n,f(S)),l.stroke();let b=c();l.beginPath(),l.moveTo(d(0,v),f(0));for(let S=0;S<=100;S++)l.lineTo(d(S/100,v),f(pr(b,S/100)));l.lineTo(d(1,v),f(0)),l.closePath(),l.fillStyle="rgba(34,197,94,0.18)",l.fill(),l.beginPath();for(let S=0;S<=100;S++){let C=d(S/100,v),E=f(pr(b,S/100));S?l.lineTo(C,E):l.moveTo(C,E)}l.strokeStyle="#22c55e",l.lineWidth=2,l.stroke(),b.forEach(([S,C],E)=>{l.beginPath(),l.arc(d(S,v),f(C),E===y?6:4.5,0,Math.PI*2),l.fillStyle=E===y?"#fff":"#22c55e",l.fill(),l.strokeStyle="#0b1220",l.lineWidth=1.5,l.stroke()})},g=v=>{let w=o.getBoundingClientRect(),b=o.clientWidth,S=v.clientX-w.left-o.clientLeft,C=v.clientY-w.top-o.clientTop,E=Math.min(1,Math.max(0,(S-_n)/(b-2*_n))),M=Math.min(1,Math.max(0,1-(C-_n)/(h()-2*_n))),R=c().findIndex(([P,I])=>Math.hypot(d(P,b)-S,f(I)-C)<=eM);return{u:E,l:M,near:R}},m=()=>{t.curve={...xu(t.curve),preset:"custom"}},_=()=>{i.querySelectorAll("[data-cp]").forEach(v=>v.classList.remove("active")),i.querySelector("[data-custom]")?.classList.add("active")},x=-1;o.onpointerdown=v=>{let w=g(v);w.near>=0?x=w.near:c().length<Jl&&(n(()=>{let b=c(),S=b.findIndex(([C])=>C>w.u);b.splice(S<0?b.length:S,0,[w.u,w.l]),m(),x=c().findIndex(([C,E])=>C===w.u&&E===w.l)}),_()),x>=0&&o.setPointerCapture(v.pointerId),y=x,p()},o.onpointermove=v=>{let w=g(v);if(x<0){let b=y;y=w.near,o.style.cursor=w.near>=0?"grab":"crosshair",b!==y&&p();return}n(()=>{let b=c(),S=b.length-1,C=x===0?0:x===S?1:Math.min(b[x+1][0],Math.max(b[x-1][0],w.u));b[x]=[C,w.l],t.curve.preset="custom"}),_(),p()},o.onpointerup=o.onpointercancel=()=>{x=-1},o.ondblclick=v=>{let w=g(v),b=c();w.near<=0||w.near>=b.length-1||(n(()=>{b.splice(w.near,1),m()}),y=-1,_(),p())},requestAnimationFrame(p),window.addEventListener("resize",p,{once:!0})}var Mu=/\[(\d+):(\d+(?:\.\d+)?)\]/g,Su=/<(\d+):(\d+(?:\.\d+)?)>/g;function Sm(i){let t=[];for(let n of(i??"").split(/\r?\n/)){if(/^\s*\[[a-z]+:.*\]\s*$/i.test(n))continue;let s=[],r;for(Mu.lastIndex=0;r=Mu.exec(n);)s.push(Number(r[1])*60+Number(r[2]));let a=n.replace(Mu,"").trim(),o=[],l=null;for(let h of a.split(/(<\d+:\d+(?:\.\d+)?>)/)){Su.lastIndex=0;let u=Su.exec(h);if(u){l=Number(u[1])*60+Number(u[2]);continue}for(let d of h.split(/\s+/).filter(f=>/[a-z0-9]/i.test(f)))o.push({t:l,w:d}),l=null}let c=a.replace(Su,"").replace(/\s+/g," ").trim();if(!(!c&&!s.length))if(s.length)for(let h of s)t.push({t:h,text:c,words:o.map(u=>({...u}))});else t.push({t:null,text:c,words:o})}let e=t.length>0&&t.every(n=>n.t!=null);return e&&t.sort((n,s)=>n.t-s.t),{lines:t,synced:e}}var Mm=i=>/[mbp]/.test(i)?1:/[fv]/.test(i)?6:/(wh|w|q)/.test(i)||/(sh|ch|j)/.test(i)?8:/(th|l)/.test(i)?7:null;function nM(i,t,e){return i==="y"&&t&&e?2:/oo|ew|ue|^u/.test(i)||i==="ou"&&t?5:/ou|ow|^o|oa/.test(i)?4:/ee|ea|ie|ey|^e|^i|^y/.test(i)?3:2}function wm(i){let t=i.toLowerCase().replace(/[^a-z']/g,"").replace(/'/g,"");if(!t)return[];t.length>2&&/[^aeiouy]e$/.test(t)&&/[aeiouy]/.test(t.slice(0,-1))&&(t=t.slice(0,-1));let e=[],n=/[aeiou]+|(?<=[^aeiou])y(?![aeiou])|y$/g,s,r=0,a=[];for(;s=n.exec(t);)a.push(s);for(let l of a){let c=l.index+l[0].length===t.length;e.push({before:Mm(t.slice(r,l.index)),vowel:nM(l[0],c,a.length===1),after:null}),r=l.index+l[0].length}e.length||e.push({before:Mm(t),vowel:3,after:null});let o=t.slice(r);return o&&(e[e.length-1].after=/[mbp]$/.test(o)?1:/[fv]$/.test(o)?6:null),e}var cc=.02,iM=.09;function wu(i,t,e,n){let s=Math.sqrt(e*n),r=Math.log2(n/e),a=2*Math.PI*s/t,o=Math.sin(a),l=Math.cos(a),c=o*Math.sinh(Math.LN2/2*r*a/o),h=1+c,u=c/h,d=-c/h,f=-2*l/h,y=(1-c)/h,p=new Float32Array(i.length),g=0,m=0,_=0,x=0;for(let v=0;v<i.length;v++){let w=u*i[v]+d*m-f*_-y*x;m=g,g=i[v],x=_,_=w,p[v]=w}return p}function Eu(i,t){let e=Math.floor(i.length/t),n=new Float32Array(e);for(let s=0;s<e;s++){let r=0;for(let a=s*t;a<(s+1)*t;a++)r+=i[a]*i[a];n[s]=Math.sqrt(r/t)}return n}var Tu=(i,t)=>{let e=Array.from(i).sort((n,s)=>n-s);return e.length?e[Math.min(e.length-1,Math.floor(t*e.length))]:0};function Em(i,t,e,n=.5){let s=i.sampleRate,r=Math.max(0,Math.floor(t*s)),a=Math.min(i.length,Math.floor((t+e)*s));if(a-r<s*cc*4)return null;let o=i.getChannelData(0).subarray(r,a),l=i.numberOfChannels>1?i.getChannelData(1).subarray(r,a):o,c=new Float32Array(o.length),h=new Float32Array(o.length);for(let C=0;C<o.length;C++)c[C]=(o[C]+l[C])/2,h[C]=(o[C]-l[C])/2;let u=Math.round(s*cc),d=Eu(wu(c,s,250,1e3),u),f=Eu(wu(c,s,1e3,3500),u),y=Eu(wu(h,s,250,3500),u),p=d.length,g=new Float32Array(p),m=new Float32Array(p);for(let C=0;C<p;C++)g[C]=Math.max(0,d[C]+f[C]-.7*y[C]),m[C]=f[C]/(d[C]+f[C]+1e-9);let _=new Float32Array(p);for(let C=0;C<p;C++)_[C]=(g[Math.max(0,C-1)]+g[C]*2+g[Math.min(p-1,C+1)])/4;let x=Tu(_,.15),v=Tu(_,.95),w=Math.max(1e-6,v-x),b=.32-.22*Math.min(1,Math.max(0,n)),S=new Float32Array(p);for(let C=0;C<p;C++)S[C]=Math.min(1.5,Math.max(0,(_[C]-x)/w));return{level:S,bright:m,midBright:Tu(m,.5),open:b,frame:cc}}function Tm(i,t,e,n=.5){let s=Em(i,t,e,n);if(!s)return[];let{level:r,bright:a,open:o}=s,l=s.midBright,c=r.length,h=y=>{let p=r[y];if(p<o)return 0;let g=a[y]>l;return p<o+.3?g?3:5:g?2:4},u=[],d=-1,f=-1e9;for(let y=0;y<c;y++){let p=h(y);if(p===d||y+1<c&&h(y+1)!==p)continue;let g=y*cc;if(g-f<iM)continue;let m=p===0&&d>0&&y%3===0?1:p;u.push([Math.round(g*100)/100,m]),d=p,f=g}return u}function Am(i,t,e,n,s=0,r=.5){let{lines:a,synced:o}=Sm(n);if(!a.length)return[];let l=i.length/i.sampleRate,c=Em(i,0,l,r);if(!c)return[];let{level:h,open:u,frame:d}=c,f=h.length,y=w=>Math.min(f-1,Math.max(0,Math.round(w/d))),p=w=>h[w]>=u,g=sM(h,u),m=a.map(w=>w.words.flatMap(b=>wm(b.w))),_=[];if(o)a.forEach((w,b)=>{let S=w.t+s,C=b+1<a.length?a[b+1].t+s:l;_.push([S,Math.min(C-.1,S+Math.max(2,m[b].length*.6+1.5))])});else{let w=[],b=0;for(let M=0;M<f;M++)p(M)&&(b+=d),w.push(b);let S=m.reduce((M,R)=>M+Math.max(1,R.length),0),C=M=>{let R=M*b,P=0,I=f-1;for(;P<I;){let O=P+I>>1;w[O]<R?P=O+1:I=O}return P*d},E=0;m.forEach(M=>{let R=C(E/S);E+=Math.max(1,M.length),_.push([R,C(E/S)+d])})}let x=[],v=(w,b)=>{if(w<t-.001||w>t+e)return;let S=Math.round((w-t)*100)/100,C=x[x.length-1],E=M=>M>=2&&M<=5;if(C&&S-C[0]<.05){b!==0&&!(E(C[1])&&!E(b))&&(C[1]=b);return}C&&C[1]===b||x.push([S,b])};return _.forEach(([w,b],S)=>{let C=m[S];if(!C.length||b<=t||w>=t+e)return;let E=rM(h,u,g,y(w),y(b),C.length).map(M=>M*d);C.forEach((M,R)=>{let P=E[R],I=R+1<C.length?E[R+1]:b;M.before!=null&&P-.07>(x.length?x[x.length-1][0]+t+.05:-1)&&v(P-.07,M.before),v(P,M.vowel);let O=y(P+.1);for(;O<y(I)&&h[O]>=u*.8;)O++;let G=O*d;I-G>.12?v(G,M.after??0):M.after!=null&&v(Math.max(P+.06,I-.08),M.after)}),v(Math.min(b,E[E.length-1]+.6),0)}),x}function sM(i,t){let e=[];for(let n=0;n<i.length;n++){let s=n?i[n-1]:0,r=i[n]-s;if(i[n]>=t&&s<t||r>.12&&i[n]>=t){if(e.length&&n-e[e.length-1].f<6){r>e[e.length-1].s&&(e[e.length-1]={f:n,s:r});continue}e.push({f:n,s:Math.max(r,.01)})}}return e}function rM(i,t,e,n,s,r){if(s<=n)return Array.from({length:r},()=>n);let a=e.filter(h=>h.f>=n-5&&h.f<s);if(a.length>=r){let h=a.map(d=>d.s).sort((d,f)=>d-f)[Math.floor(a.length/2)]*.3,u=a.filter(d=>d.s>=h);return(u.length>=r?u:a).slice(0,r).map(d=>d.f)}let o=[];for(let h=n;h<s;h++)i[h]>=t&&o.push(h);let l=o.length>=r?o:Array.from({length:s-n},(h,u)=>n+u),c=[];for(let h=0;h<r;h++)c.push(l[Math.floor(h*l.length/r)]);for(let h of a){let u=0,d=1/0;c.forEach((f,y)=>{let p=Math.abs(f-h.f);p<d&&(d=p,u=y)}),c[u]=h.f}return c.sort((h,u)=>h-u)}var hc=.5,Cm=.12;function Au(i,t,e){let n=Math.round((t-i.start)*100)/100;if(n<0||n>i.duration)return!1;let s=(i.mouth??[]).filter(([r])=>Math.abs(r-n)>.06);return s.push([n,e]),s.sort((r,a)=>r[0]-a[0]),i.mouth=s,!0}var Rm=i=>Ma.findIndex(t=>t.key===i.toLowerCase());function Pm(i,t,e){let n=t.mouth??[],s=Zl(n,Math.round((e.position()-t.start)*1e3)/1e3);i.innerHTML=`<h2>Mouth</h2>
    <p class="hint">Put mouth shapes on this clip at the playhead (they take over from the expression's mouth until the clip ends).</p>
    <div class="mouth-shapes">${Ma.map((l,c)=>`<button data-mouth="${c}" class="${s===c+1?"active":""}">${l.name} <kbd>${l.key.toUpperCase()}</kbd></button>`).join("")}</div>
    <label class="check"><input type="checkbox" data-mtype ${e.typing?"checked":""}> Type them with those keys while it plays</label>
    <p class="hint">${n.length?`${n.length} shape${n.length===1?"":"s"}.`:"None yet."} On the timeline they're the ticks along the
      clip's bottom: drag one to move it, double-click to delete it.</p>
    <div class="row"><button data-mdel ${n.length?"":"disabled"}>Delete at playhead</button>
      <button data-mclear class="danger" ${n.length?"":"disabled"}>Clear all</button></div>
    <p class="hint warn-text" data-mmsg></p>
    <h3 class="sub-h">From the music</h3>
    <label class="slider">Sensitivity <input data-msens type="range" min="0" max="100" value="${Math.round(hc*100)}"></label>
    <div class="row"><button data-mauto>Fill from the music</button>
      <button data-mlyr ${e.lyrics()?"":'disabled title="Add the lyrics in Show settings first"'}>Fill from the lyrics</button></div>
    <p class="hint">Opens and closes the mouth with the singing over this clip: louder opens it wider, brighter sounds
      (ee, ah) and darker ones (oh, oo) pick the shape. It works best when the singer is in the middle of the mix. Raise
      the sensitivity if it stays shut in quiet parts, lower it if it chatters along with the band. From the lyrics (Show
      settings \u2192 Lyrics), the words are spelled out as mouth shapes on the notes sung in each line. Either replaces this clip's shapes.</p>`;let r=i.querySelector("[data-mmsg]");i.querySelectorAll("[data-mouth]").forEach(l=>l.onclick=()=>{let c=!1;e.edit(()=>{c=Au(t,e.position(),Number(l.dataset.mouth))},!0),c||(r.textContent="Move the playhead into this clip first.")});let a=i.querySelector("[data-msens]");a.oninput=()=>{hc=Number(a.value)/100},i.querySelector("[data-mauto]").onclick=()=>{let l=e.music();if(!l){r.textContent="The show needs its music loaded (Show settings) first.";return}if(n.length&&!confirm(`Replace this clip's ${n.length} mouth shapes with ones from the music?`))return;let c=Tm(l,t.start,t.duration,hc);if(!c.length){r.textContent="There's no music under this clip.";return}e.edit(()=>{t.mouth=c},!0)},i.querySelector("[data-mlyr]").onclick=()=>{let l=e.music(),c=e.lyrics();if(!l){r.textContent="The show needs its music loaded (Show settings) first.";return}if(!c||n.length&&!confirm(`Replace this clip's ${n.length} mouth shapes with ones from the lyrics?`))return;let h=Am(l,t.start,t.duration,c.text,c.offset,hc);if(!h.length){r.textContent="No lyrics fall in this clip (check the lyrics timing in Show settings).";return}e.edit(()=>{t.mouth=h},!0)};let o=i.querySelector("[data-mtype]");o.onchange=()=>{e.setTyping(o.checked),o.blur()},i.querySelector("[data-mdel]").onclick=()=>e.edit(()=>{let l=e.position()-t.start,c=-1,h=.25;(t.mouth??[]).forEach(([u],d)=>{let f=Math.abs(u-l);f<=h&&(h=f,c=d)}),c>=0?t.mouth.splice(c,1):r.textContent="No mouth shape within a quarter of a second of the playhead."},!0),i.querySelector("[data-mclear]").onclick=()=>{confirm(`Delete all ${n.length} mouth shapes on this clip?`)&&e.edit(()=>{t.mouth=null},!0)}}function Lm(i,t,e){if(!e)return i;for(let n of i)n.params.fx===yu&&(n.wave={...e,pos:t/1e3});return i}var aM=[0,0,0,2048,-2048,4096,2048];function Im(i,t,e="UTC"){if(!i||i.on===!1||!_a(i.fx))return null;let n=de(i.fx)?.usesView&&i.dirYaw!=null&&i.dirPitch!=null?dn(i.dirYaw,i.dirPitch):null;return{params:{fx:i.fx,pal:i.pal,c1:i.c1,c2:i.c2,scl:i.scl,rate:Es(i.spd),text:i.text,media:i.media,mediaFrom:i.mediaFrom,mediaTo:i.mediaTo,target:i.target,now:t,timeZone:e},mode:0,group:aM,dir:n,ms:t,zones:null}}function Dm(i,t,e=Date.now(),n="UTC"){let s=new Map;for(let[r,a]of yr(i,t)){if(!_a(a.fx))continue;let o=[a.p0,a.fx,a.pal,a.c1,a.c2,a.scl,a.rate,a.mode,a.mode===2?a.group.join():r,String(a.dir),a.text,a.media,a.mediaFrom,a.mediaTo,a.target].join("|"),l=s.get(o);l||(l={params:{fx:a.fx,pal:a.pal,c1:a.c1,c2:a.c2,scl:a.scl,rate:a.rate,text:a.text,media:a.media,mediaFrom:a.mediaFrom,mediaTo:a.mediaTo,target:a.target,now:e,timeZone:n},mode:a.mode,group:a.group,dir:a.dir,ms:t-a.p0,zones:new Set,level:a.curve?Ql({...a,bri:255},t)/255:1},s.set(o,l)),l.zones.add(r)}return[...s.values()]}function oM(i){let[t,e,n]=i??[0,0,-4096],s=Math.hypot(t,e,n)||1;t/=s,e/=s,n/=s;let[r,a,o]=Math.abs(e)>3900/4096?[0,0,-1]:[0,1,0],l=e*o-n*a,c=n*r-t*o,h=t*a-e*r,u=Math.hypot(l,c,h)||1;return l/=u,c/=u,h/=u,{right:[l,c,h],up:[c*n-h*e,h*t-l*n,l*e-c*t]}}var uc=class{coords=new Map;layout;pos=[];setLayout(t,e=0){this.layout=t,this.coords.clear();let n=e*Math.PI/180,s=Math.cos(n),r=Math.sin(n),a=new Map(t.controllers.map((o,l)=>[o.id,l]));this.pos=t.controllers.map(o=>new Float32Array(o.geo.length*3).fill(NaN));for(let o of t.placed){let l=a.get(o.controllerID);if(l===void 0||o.index>=t.controllers[l].geo.length)continue;let[c,h,u]=o.yard;this.pos[l].set([c*s-u*r,h,c*r+u*s],o.index*3)}}view(t,e){let n=`${t}|${e??""}`,s=this.coords.get(n);if(!s){let{right:r,up:a}=oM(e),o=this.pos[t];s=new Float32Array(o.length/3*2);for(let l=0;l<o.length/3;l++){let c=o[l*3],h=o[l*3+1],u=o[l*3+2];s[l*2]=c*r[0]+h*r[1]+u*r[2],s[l*2+1]=c*a[0]+h*a[1]+u*a[2]}this.coords.size>200&&this.coords.clear(),this.coords.set(n,s)}return s}render(t,e){let n=this.layout,s=n?.controllers.length??0,r=new Array(s).fill(null),a=new Array(s).fill(null);if(!n)return{rgb:r,mask:a};for(let o of t){let l=[],c=[];n.controllers.forEach((d,f)=>{if(!d.geo.length||!this.pos[f])return;let y=null;for(let p=0;p<d.geo.length;p++)o.zones&&!o.zones.has(d.geo[p][7])||(y??=this.view(f,o.dir),!Number.isNaN(y[p*2])&&(l.push(f,p),c.push(y[p*2],y[p*2+1])))});let h=l.length/2;if(!h)continue;let u=new Uint8Array(h*3);if(rm(o.params,o.ms,c,h,u,o.params.media?e(o.params.media):null,o.wave),o.level!=null&&o.level<1)for(let d=0;d<u.length;d++)u[d]=Math.round(u[d]*o.level);for(let d=0;d<h;d++){let f=l[d*2],y=l[d*2+1],p=n.controllers[f].geo.length,g=r[f]??=new Uint8Array(p*3),m=a[f]??=new Uint8Array(p);g[y*3]=u[d*3],g[y*3+1]=u[d*3+1],g[y*3+2]=u[d*3+2],m[y]=1}}return{rgb:r,mask:a}}};var lM=31,cM=64,pi=i=>i===gu||i===ur;function hM(i){i>>>=0;let t=0,e=1<<30;for(;e>i;)e=Math.floor(e/4);for(;e;)i>=t+e?(i-=t+e,t=(t>>>1)+e):t>>>=1,e=Math.floor(e/4);return t>>>0}var Cu=(i,t)=>Math.trunc(i/t),Um=i=>i>32767?32767:i<-32767?-32767:i;function uM(i){let t=0,e=0,n=-4096;if(i&&(i[0]||i[1]||i[2])){let y=p=>Math.max(-4096,Math.min(4096,Math.trunc(p)));t=y(i[0]),e=y(i[1]),n=y(i[2])}let s=4096,r=0,a=0;(e>3900||e<-3900)&&(s=0,r=-4096);let o=e*r-n*s>>12,l=n*a-t*r>>12,c=t*s-e*a>>12,h=hM(o*o+l*l+c*c);h<1&&(h=1),o=Cu(o*4096,h),l=Cu(l*4096,h),c=Cu(c*4096,h);let u=l*n-c*e>>12,d=c*t-o*n>>12,f=o*e-l*t>>12;return{r:[o,l,c],q:[u,d,f]}}function dM(i,t){let e=Um(i[0]*t.r[0]+i[1]*t.r[1]+i[2]*t.r[2]>>12),n=Um(i[0]*t.q[0]+i[1]*t.q[1]+i[2]*t.q[2]>>12);return[e,n]}function Ta(i,t,e){let n=uM(e),s=t?new Set(t):null,r=1/0,a=-1/0,o=1/0,l=-1/0;for(let c of i.controllers)for(let h of c.geo){if(h[7]===lM||s&&!s.has(h[7]))continue;let[u,d]=dM(h,n);u<r&&(r=u),u>a&&(a=u),d<o&&(o=d),d>l&&(l=d)}return r<=a?[r,a,o,l]:null}function Aa(i){let t="",e=0,n=!1;for(let s of i??""){let r=s.codePointAt(0);if(r===1&&!t){t="";continue}if(r===10&&!n){t+=`
`,e=0,n=!0;continue}e>=cM||(t+=r>=32&&r<=126?s:"?",e++)}return t}function Ca(i,t,e){return Math.floor((i??vu(t,e))/1e3)}function dc(i,t,e,n){let s=[],r=new Map,a=new Map,o=h=>[h.p0,h.fx,h.pal,h.c1,h.c2,h.scl,h.rate,h.mode,h.mode===2?h.group.join():h.zone,String(h.dir),h.text,h.target].join("|");for(let h of i){if(!pi(h.fx))continue;let u=o(h),d=a.get(u);d||a.set(u,d=new Set),d.add(h.zone)}let l=new Map,c=i.map(h=>{if(!pi(h.fx))return null;let u=Aa(h.text),d=r.get(u);d===void 0&&(d=s.length,s.push(u),r.set(u,d));let f=o(h);return l.has(f)||l.set(f,Ta(t,a.get(f),h.dir)),{text:d+1,box:l.get(f),target:h.fx===ur?Ca(h.target,e,n):0}});return{texts:s,seg:c}}var fM=2*60*1e3,km="Show this on the real lights: this computer draws every frame and the server sends it to the controllers. While it is on they show only this (no schedules). They go back to normal a few seconds after you turn it off, leave the Shows tab, or leave the editor paused for 2 minutes.",pM=31,Tt=(i,t=document)=>t.querySelector(i),Ne=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Ru=new Set,Nm=new Map,fc=class{constructor(t,e,n,s){this.host=t;this.showId=e;this.pane=n;this.side=s;n.hidden=!1,n.innerHTML=`
      <div class="transport">
        <button id="t-play" title="Play / pause (space)">\u25B6</button>
        <button id="t-stop" title="Back to the start">\u23EE</button>
        <span id="t-time" class="time"></span>
        <button id="t-lights" class="lights" title="${km}">\u{1F4A1} On the lights</button>
        <span class="spacer"></span>
        <label class="toggle"><input id="t-snap" type="checkbox" checked> Snap to beats</label>
        <label class="toggle"><input id="t-follow" type="checkbox" checked> Follow</label>
        <button id="t-zoomout" title="Zoom out">\u2212</button>
        <button id="t-zoomin" title="Zoom in">+</button>
      </div>
      <div class="tl-body">
        <div class="tl-labels"></div>
        <div class="tl-canvas"></div>
      </div>`,this.timeline=new sc({show:()=>this.show,changed:()=>this.changed(),selected:r=>this.renderInspector(r),seek:r=>this.seek(r),playing:()=>this.playing},Tt(".tl-canvas",n)),Tt("#t-play",n).onclick=()=>this.toggle(),Tt("#t-stop",n).onclick=()=>{this.stop(),this.seek(0)},Tt("#t-lights",n).onclick=()=>this.setProjecting(!this.projecting),Tt("#t-snap",n).onchange=r=>{this.timeline.snap=r.target.checked},Tt("#t-follow",n).onchange=r=>{this.timeline.follow=r.target.checked},Tt("#t-zoomin",n).onclick=()=>this.timeline.zoom(1.5),Tt("#t-zoomout",n).onclick=()=>this.timeline.zoom(1/1.5),document.addEventListener("keydown",this.keys),this.recompile(),this.renderLabels(),this.renderInspector(null),this.loadMusic(),this.timeline.draw()}timeline;music=new nc;segments=[];loadedAudio=null;playing=!1;projecting=!1;analysedBpm=null;analysis=null;get show(){return this.host.data().shows.find(e=>e.id===this.showId)??{id:this.showId,name:"",duration:60,beatOffset:0,latencyMs:0,tracks:[]}}get exists(){return this.host.data().shows.some(t=>t.id===this.showId)}lastActive=Date.now();touch(){this.lastActive=Date.now()}setProjecting(t,e){this.projecting=t,this.touch();let n=this.pane.querySelector("#t-lights");n&&(n.classList.toggle("on",t),n.textContent=t?"\u{1F4A1} On the lights \u25CF":"\u{1F4A1} On the lights",t&&(n.title=km),e&&(n.title=`Couldn't reach the server: ${e}`))}idleOff(){if(this.projecting&&!this.playing&&Date.now()-this.lastActive>fM){this.setProjecting(!1);let t=this.pane.querySelector("#t-lights");t&&(t.title="Turned off after 2 minutes paused, so the lights went back to their schedule and look. Click to show the editor on the lights again.")}}close(){this.projecting=!1,this.stop(),document.removeEventListener("keydown",this.keys),this.pane.hidden=!0,this.pane.innerHTML="",this.music.ctx.close()}refresh(){if(!this.exists){this.host.closed();return}this.recompile(),this.renderLabels(),this.renderInspector(this.timeline.selection),this.loadMusic(),this.timeline.draw()}mouthTyping=!1;keys=t=>{let e=t.target.tagName;if(e==="INPUT"||e==="SELECT"||e==="TEXTAREA")return;let n=this.timeline.selection,s=Rm(t.key);if(this.mouthTyping&&n?.clip&&s>=0&&!t.metaKey&&!t.ctrlKey&&!t.altKey){let r=this.show.tracks.find(a=>a.id===n.track)?.clips.find(a=>a.id===n.clip);if(r?.fx===24){t.preventDefault();let a=this.playing?Math.max(0,this.music.position-Cm):this.timeline.position;Au(r,a,s)&&(this.changed(),this.timeline.draw(),this.playing||this.renderInspector(n));return}}t.code==="Space"&&(t.preventDefault(),this.toggle()),(t.key==="Delete"||t.key==="Backspace")&&this.timeline.selection?.clip&&(t.preventDefault(),this.deleteClip(this.timeline.selection.track,this.timeline.selection.clip))};recompile(){let t=this.host.data(),e=this.host.layout();this.segments=tc(this.show,t.plants,xi,pM,e.groupFrame);let n=dc(this.segments,e,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone);this.texts=new Map,this.segments.forEach((s,r)=>{let a=n.seg[r];a&&this.texts.set(s,{...a,str:n.texts[a.text-1]})})}texts=new Map;changed(){this.touch(),this.recompile(),this.host.save()}zonesNow(){let t=Math.round(this.timeline.position*1e3);return[...yr(this.segments,t).values()].map(e=>{let n=this.texts.get(e);return{zone:e.zone,fx:e.fx,pal:e.pal,bri:Ql(e,t),scl:e.scl,rate:e.rate,c1:e.c1,c2:e.c2,mode:e.mode,group:e.group,ms:t-e.p0,dir:e.dir,mouth:Zl(e.mouth,t-e.p0),text:n?{text:n.str,box:n.box,target:n.target}:null}})}onlineNow(){let t=Math.round(this.timeline.position*1e3),e=Dm(this.segments,t,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone).filter(n=>!pi(n.params.fx));return e.some(n=>n.params.fx===203)?Lm(e,t,this.scopeMusic()):e}mono;scopeMusic(){let t=this.music.buffer;if(!t)return null;if(this.mono?.from!==t){let e=new Float32Array(t.getChannelData(0));for(let n=1;n<t.numberOfChannels;n++){let s=t.getChannelData(n);for(let r=0;r<e.length;r++)e[r]+=s[r]}if(t.numberOfChannels>1)for(let n=0;n<e.length;n++)e[n]/=t.numberOfChannels;this.mono={from:t,data:e}}return{data:this.mono.data,rate:t.sampleRate,scale:1}}tick(){if(this.idleOff(),this.playing){let t=this.music.position,e=ms(this.show).end;t>=e?(this.stop(),this.timeline.setPosition(e)):this.timeline.setPosition(Math.max(0,t))}Tt("#t-time",this.pane).textContent=`${rc(this.timeline.position)} / ${rc(this.show.duration)}`}toggle(){this.touch(),this.playing?this.stop():this.play()}play(){let t=ms(this.show);(this.timeline.position<t.start-.01||this.timeline.position>=t.end-.05)&&this.timeline.setPosition(t.start),this.music.volume=lm(this.show),this.music.play(this.timeline.position),this.playing=!0,Tt("#t-play",this.pane).textContent="\u275A\u275A"}stop(){this.playing&&(this.timeline.position=Math.max(0,this.music.position)),this.music.stop(),this.playing=!1,this.touch();let t=this.pane.querySelector("#t-play");t&&(t.textContent="\u25B6")}seek(t){this.touch(),t=Math.min(Math.max(0,t),this.show.duration),this.playing&&this.music.play(t),this.timeline.setPosition(t)}async loadMusic(){let t=this.show.audioFile??null;if(t!==this.loadedAudio&&(this.loadedAudio=t,this.timeline.envelope=void 0,this.music.buffer=void 0,this.analysis=null,this.timeline.draw(),!!t)){try{let e=await fetch(`/api/audio/${encodeURIComponent(t)}`);if(!e.ok)throw new Error(`HTTP ${e.status}`);let n=await this.music.load(await e.arrayBuffer()),s=hm(n);this.analysis=s,this.timeline.envelope=s.envelope,this.analysedBpm={bpm:s.bpm,offset:s.beatOffset};let r=this.show,a=!1;Math.abs(r.duration-s.duration)>.01&&(r.duration=s.duration,a=!0),r.bpm==null&&s.bpm&&(r.bpm=s.bpm,r.beatOffset=s.beatOffset,a=!0),a&&this.changed(),this.renderInspector(this.timeline.selection)}catch(e){this.loadedAudio=null,alert(`Couldn't load the music: ${e.message}`)}this.timeline.draw()}}async uploadMusic(t){let e=(t.name.split(".").pop()??"mp3").replace(/[^A-Za-z0-9]/g,"")||"mp3",n=`${Le()}.${e}`,s=await fetch(`/api/audio/${n}`,{method:"PUT",body:t});if(!s.ok){alert(`Upload failed (HTTP ${s.status})`);return}let r=this.show;r.audioFile=n,r.audioName=t.name.replace(/\.[^.]+$/,""),r.bpm=null,r.beatOffset=0,this.changed(),await this.loadMusic()}renderLabels(){let t=Tt(".tl-labels",this.pane),e=this.host.data();t.innerHTML=`<div class="tl-label head stick" style="height:${le}px;top:0">Time</div>
      <div class="tl-label head stick" style="height:${Te}px;top:${le}px">${Ne(this.show.audioName??"No music")}</div>`,this.show.tracks.forEach(s=>{let r=document.createElement("div");r.className="tl-label track"+(this.timeline.selection?.track===s.id&&!this.timeline.selection.clip?" sel":""),r.style.height=bn+"px";let a=s.targets.map(h=>e.plants.findIndex(u=>u.id===h)).filter(h=>h>=0),o=s.targets.length===0?"All props":a.length===1?e.plants[a[0]].name:`${a.length} props`,l=a.length===1?this.host.plantColor(a[0]):"#e5e7eb",c=s.targets.length===0||a.length>1;r.innerHTML=`<span class="chip" style="background:${l}"></span>
        <span><b>${Ne(o)}</b>${c?`<br><small>${s.together?"as one":"each own"}</small>`:""}</span>
        ${s.muted?'<span title="Muted">\u{1F507}</span>':""}`,r.onclick=()=>this.timeline.select({track:s.id}),t.appendChild(r)});let n=document.createElement("button");n.textContent="+ Track",n.className="add-track",n.onclick=()=>{this.show.tracks.push(bu()),this.changed(),this.renderLabels(),this.timeline.draw()},t.appendChild(n)}renderInspector(t){this.renderLabels(),qn(null);let e=this.show,n=t?e.tracks.find(o=>o.id===t.track):void 0,s=t?.clip?n?.clips.find(o=>o.id===t.clip):void 0;this.side.innerHTML=`
      <div class="show-head"><button id="i-back" class="secondary">\u2190 All shows</button></div>
      <div id="i-body"></div>
      <details id="i-show" ${s||n?"":"open"}><summary>Show settings</summary><div id="i-settings"></div></details>
      <details id="i-ai" ${Ru.has(this.showId)?"open":""}><summary>Create with AI</summary><div id="i-ai-body"></div></details>`,Tt("#i-back",this.side).onclick=()=>this.host.closed();let r=Tt("#i-body",this.side);s&&n?this.clipInspector(r,n,s):n?this.trackInspector(r,n):r.innerHTML=`<p class="hint">Click an empty spot on a track to add a clip. Drag a clip to move it (up or down to another track), drag its right edge to change its length, Delete removes it. Click the ruler to move the playhead; space plays. Scroll sideways with the trackpad (or shift + wheel) and pinch or ctrl + wheel to zoom.</p>
      <p class="hint">Tracks lower in the list win where they overlap.</p>`,this.settingsInspector(Tt("#i-settings",this.side));let a=Tt("#i-ai",this.side);a.ontoggle=()=>{a.open?(Ru.add(this.showId),this.aiInspector(Tt("#i-ai-body",this.side))):Ru.delete(this.showId)},a.open&&this.aiInspector(Tt("#i-ai-body",this.side))}async aiInspector(t){let e=this.showId,n=Nm.get(e)??{direction:"",note:"",result:null,undo:null,busy:!1,error:""};Nm.set(e,n);let s={configured:!1,hasPlan:!1};try{s=await(await fetch(`/api/ai/status?show=${encodeURIComponent(e)}`,{credentials:"same-origin"})).json()}catch{t.innerHTML='<p class="hint">Create with AI needs the ESPectacle server.</p>';return}let r=!!this.show.audioFile;t.innerHTML=s.configured?r?`<p class="hint">Claude listens to the music's shape (tempo, sections, loud and quiet parts, big hits), looks at your
           props and plans the show. It replaces this show's tracks; Undo brings them back.</p>
         <label class="field">Direction (optional) <textarea id="ai-dir" rows="3" placeholder="e.g. warm and gentle, big finish; candy cane colours; keep the mega tree on Spiral">${Ne(n.direction)}</textarea></label>
         <div class="row"><button id="ai-go" ${n.busy||!this.analysis?"disabled":""}>${n.busy?"Claude is planning\u2026":"Create show"}</button>
           ${n.undo?'<button id="ai-undo" class="secondary">Undo</button>':""}</div>
         ${this.analysis?"":'<p class="hint">Loading the music\u2026</p>'}
         ${n.busy?'<p class="hint">This usually takes under a minute.</p>':""}
         ${n.error?`<p class="hint warn">${Ne(n.error)}</p>`:""}
         ${n.result?`<p class="hint"><b>Claude:</b> ${Ne(n.result.notes||"Done.")}</p>
           ${n.result.warnings.length?`<p class="hint">Skipped: ${Ne(n.result.warnings.slice(0,5).join("; "))}</p>`:""}`:""}
         ${s.hasPlan?`<label class="field">Change it <textarea id="ai-note" rows="2" placeholder="e.g. less flashing in the verses; more red in the last chorus">${Ne(n.note)}</textarea></label>
           <div class="row"><button id="ai-change" ${n.busy||!this.analysis?"disabled":""}>Change the show</button></div>`:""}`:'<p class="hint">Choose the music first (Show settings \u2192 Choose music): Claude lights the show to it.</p>':'<p class="hint">Add an Anthropic API key in <b>Settings \u2192 AI</b> first.</p>';let a=t.querySelector("#ai-dir");a&&(a.oninput=()=>{n.direction=a.value});let o=t.querySelector("#ai-note");o&&(o.oninput=()=>{n.note=o.value});let l=async c=>{let h=this.analysis;if(!h)return;let u=this.show;if(!c&&u.tracks.some(p=>p.clips.length)&&!n.undo&&!confirm("Replace this show's tracks with Claude's? (Undo brings them back.)"))return;let d=u.bpm??h.bpm,f=u.bpm?u.beatOffset:h.beatOffset,y=dm(h.envelope,100,h.duration,d,f);n.busy=!0,n.error="",this.aiInspector(t);try{let p=await fetch("/api/ai/show",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({showId:e,song:y,direction:n.direction,note:c?n.note:void 0})}),g=await p.json().catch(()=>({}));if(!p.ok)throw new Error(g.error??`HTTP ${p.status}`);let m=this.show;n.undo||(n.undo=structuredClone(m.tracks)),m.tracks=g.tracks,m.bpm==null&&y.bpm&&(m.bpm=y.bpm,m.beatOffset=y.beatOffset),n.result={notes:g.notes??"",warnings:g.warnings??[],model:g.model??""},c&&(n.note=""),this.changed(),this.timeline.draw()}catch(p){n.error=p.message}finally{n.busy=!1,this.exists&&this.renderInspector(this.timeline.selection)}};t.querySelector("#ai-go")?.addEventListener("click",()=>{l(!1)}),t.querySelector("#ai-change")?.addEventListener("click",()=>{l(!0)}),t.querySelector("#ai-undo")?.addEventListener("click",()=>{n.undo&&(this.show.tracks=n.undo,n.undo=null,n.result=null,this.changed(),this.timeline.draw(),this.renderInspector(null))})}clipInspector(t,e,n){t.innerHTML=`<div id="c-look"></div><div id="c-mouth"></div><div id="c-curve"></div>
      <h2>Timing</h2>
      <div class="row"><label class="field">Start (s) <input id="c-start" type="number" step="0.05" min="0" value="${n.start.toFixed(2)}"></label>
      <label class="field">Length (s) <input id="c-dur" type="number" step="0.05" min="0.1" value="${n.duration.toFixed(2)}"></label></div>
      <div class="row"><button id="c-dup">Duplicate</button><button id="c-play">Play from here</button><button id="c-del" class="danger">Delete</button></div>`;let s=(a,o=!1)=>{a(),this.timeline.template={fx:n.fx,pal:n.pal,bri:n.bri,scl:n.scl,c1:n.c1,c2:n.c2,beats:n.beats,seconds:n.seconds,dirYaw:n.dirYaw??null,dirPitch:n.dirPitch??null,text:n.text??null,media:n.media??null,target:n.target??null,mediaFrom:n.mediaFrom??null,mediaTo:n.mediaTo??null},this.changed(),this.timeline.draw(),o&&this.renderInspector(this.timeline.selection)};lc(Tt("#c-look",t),n,{bpm:this.show.bpm,edit:s}),_m(Tt("#c-curve",t),n,this.show.bpm,s),n.fx===24&&Pm(Tt("#c-mouth",t),n,{position:()=>this.timeline.position,typing:this.mouthTyping,setTyping:a=>{this.mouthTyping=a},edit:s,music:()=>this.music.buffer,lyrics:()=>this.show.lyrics?{text:this.show.lyrics,offset:this.show.lyricsOffset??0}:null});let r=(a,o)=>{let l=t.querySelector(a);l&&(l.oninput=()=>s(()=>o(Number(l.value))))};r("#c-start",a=>{a>=0&&(n.start=a)}),r("#c-dur",a=>{a>0&&(n.duration=a)}),Tt("#c-dup",t).onclick=()=>{let a={...n,id:Le(),start:n.start+n.duration,curve:n.curve?structuredClone(n.curve):null,mouth:n.mouth?n.mouth.map(o=>[...o]):null};e.clips.push(a),e.clips.sort((o,l)=>o.start-l.start),this.changed(),this.timeline.select({track:e.id,clip:a.id})},Tt("#c-play",t).onclick=()=>{this.seek(n.start),this.playing||this.play()},Tt("#c-del",t).onclick=()=>this.deleteClip(e.id,n.id)}deleteClip(t,e){let n=this.show.tracks.find(s=>s.id===t);n&&(n.clips=n.clips.filter(s=>s.id!==e),this.changed(),this.timeline.select({track:t}))}trackInspector(t,e){let n=this.host.data(),s=this.show.tracks.indexOf(e);t.innerHTML=`
      <h2>Plays on</h2>
      <label class="check"><input type="checkbox" data-all ${e.targets.length===0?"checked":""}> All props</label>
      ${n.plants.map((o,l)=>`<label class="check"><input type="checkbox" data-plant="${o.id}" ${e.targets.includes(o.id)?"checked":""}>
        <span class="chip" style="background:${this.host.plantColor(l)}"></span>${Ne(o.name)}</label>`).join("")}
      <h2>Animate</h2>
      <label class="check"><input type="radio" name="tog" value="0" ${e.together?"":"checked"}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog" value="1" ${e.together?"checked":""}> All as one prop</label>
      <p class="hint">${e.together?"The props are treated as one big prop: spirals wind round the whole group, sweeps cross it.":"Every prop runs the effect by itself, fitted to its own size."}</p>
      <label class="check"><input type="checkbox" id="t-mute" ${e.muted?"checked":""}> Mute</label>
      <div class="row">
        <button id="t-up" ${s===0?"disabled":""}>Move up</button>
        <button id="t-down" ${s===this.show.tracks.length-1?"disabled":""}>Move down</button>
        <button id="t-del" class="danger">Delete track</button>
      </div>`;let r=o=>{o(),this.changed(),this.renderInspector(this.timeline.selection),this.timeline.draw()};Tt("[data-all]",t).onchange=()=>r(()=>{e.targets=[]}),t.querySelectorAll("[data-plant]").forEach(o=>o.onchange=()=>r(()=>{let l=o.dataset.plant;e.targets=o.checked?[...e.targets,l]:e.targets.filter(c=>c!==l)})),t.querySelectorAll("[name=tog]").forEach(o=>o.onchange=()=>r(()=>{e.together=o.value==="1"})),Tt("#t-mute",t).onchange=o=>r(()=>{e.muted=o.target.checked});let a=o=>r(()=>{let l=this.show.tracks;[l[s],l[s+o]]=[l[s+o],l[s]]});Tt("#t-up",t).onclick=()=>a(-1),Tt("#t-down",t).onclick=()=>a(1),Tt("#t-del",t).onclick=()=>{e.clips.length&&!confirm(`Delete this track and its ${e.clips.length} clips?`)||(this.show.tracks.splice(s,1),this.changed(),this.timeline.select(null))}}settingsInspector(t){let e=this.show;t.innerHTML=`
      <label class="field">Name <input id="s-name" type="text" value="${Ne(e.name)}"></label>
      <label class="field">Music <span class="hint">${Ne(e.audioName??"None")}</span></label>
      <input id="s-file" type="file" accept="audio/*,.mp3,.m4a,.wav,.aiff" hidden>
      <div class="row"><button id="s-choose">${e.audioFile?"Replace music\u2026":"Choose music\u2026"}</button></div>
      ${e.audioFile?"":`<label class="field">Length (s) <input id="s-len" type="number" min="5" step="5" value="${Math.round(e.duration)}"></label>`}
      <h2>Beat grid</h2>
      <div class="row"><label class="field">Tempo (BPM) <input id="s-bpm" type="number" min="0" step="0.1" value="${e.bpm??""}"></label>
      <label class="field">First beat (s) <input id="s-off" type="number" step="0.01" value="${e.beatOffset.toFixed(2)}"></label></div>
      <div class="row"><button id="s-half">Half</button><button id="s-double">Double</button><button id="s-detect" ${this.analysedBpm?.bpm?"":"disabled"}>Detect</button><button id="s-here">Beat at playhead</button></div>
      <label class="slider">Lights delay: <span id="s-latv">${Math.round(e.latencyMs)}</span> ms <input id="s-lat" type="range" min="-500" max="500" step="10" value="${e.latencyMs}"></label>
      <p class="hint">Lights delay is used when the show plays on the real lights from the app.</p>
      <label class="slider">Music volume: <span id="s-volv">${Math.round(e.volume??100)}</span>% <input id="s-vol" type="range" min="0" max="200" step="5" value="${Math.round(e.volume??100)}"></label>
      <p class="hint">For this show's song on every speaker (Home Assistant and the controllers'), and here. Over 100% boosts a quiet song
        (a limiter keeps it from distorting).</p>
      <h2>Lyrics</h2>
      <div class="row lyr-find"><input id="s-lq" placeholder="Artist and song title" value="${Ne(e.audioName?e.audioName.replace(/\.[a-z0-9]+$/i,"").replace(/[_-]+/g," "):e.name)}">
        <button id="s-lfind">Find lyrics</button></div>
      <div id="s-lres"></div>
      <label class="field">Lyrics <textarea id="s-lyr" rows="6" spellcheck="false" placeholder="[00:12.30] A line with its time&#10;or plain lines, one per sung line">${Ne(e.lyrics??"")}</textarea></label>
      <label class="field">Lyrics timing (s, + later) <input id="s-loff" type="number" step="0.05" value="${e.lyricsOffset??0}"></label>
      <p class="hint">For Face clips' mouths (Fill from the lyrics). Lyrics with line times ([00:12.30] \u2026, from lrclib.net or a .lrc
        file) are followed line by line; plain lines are shared out over the singing in order. If the mouth is early or late
        on a whole song, move the lyrics with the timing.</p>
      <h2>Trim</h2>
      <div class="row"><label class="field">Start at (s) <input id="s-tstart" type="number" min="0" step="0.1" value="${e.trimStart!=null?e.trimStart.toFixed(1):""}" placeholder="0"></label>
      <label class="field">End at (s) <input id="s-tend" type="number" min="0" step="0.1" value="${e.trimEnd!=null?e.trimEnd.toFixed(1):""}" placeholder="${e.duration.toFixed(1)}"></label></div>
      <div class="row"><button id="s-tstart-here">Start at playhead</button><button id="s-tend-here">End at playhead</button><button id="s-tclear" class="secondary">No trim</button></div>
      <p class="hint">Only this part plays (on the lights and the speakers); you can also drag the green and red markers on the ruler.
        Empty: from the start / to the end. Clips outside it stay, just not played.</p>
      <h2>Playing</h2>
      <label class="check"><input id="s-stream" type="checkbox" ${e.stream?"checked":""}> Stream every frame from the server</label>
      <p class="hint">When the server plays it (schedules, Home Assistant), it draws every frame itself and streams it to the
        controllers, like \u201COn the lights\u201D, instead of loading the show onto them. No limit on the show's size and the same
        on every controller's firmware, but it needs the server running and a steady WiFi for the whole show. Videos play
        either way.</p>`;let n=(u,d=!1)=>{u(),this.changed(),this.timeline.draw(),d&&this.renderInspector(this.timeline.selection)};Tt("#s-name",t).onchange=u=>n(()=>{e.name=u.target.value||"Show"});let s=Tt("#s-file",t);Tt("#s-choose",t).onclick=()=>s.click(),s.onchange=()=>{s.files?.[0]&&this.uploadMusic(s.files[0])};let r=t.querySelector("#s-len");r&&(r.onchange=()=>n(()=>{e.duration=Math.max(5,Number(r.value))})),Tt("#s-bpm",t).onchange=u=>n(()=>{let d=Number(u.target.value);e.bpm=d>0?d:null}),Tt("#s-off",t).onchange=u=>n(()=>{e.beatOffset=Number(u.target.value)||0}),Tt("#s-half",t).onclick=()=>n(()=>{e.bpm&&(e.bpm/=2)},!0),Tt("#s-double",t).onclick=()=>n(()=>{e.bpm&&(e.bpm*=2)},!0),Tt("#s-detect",t).onclick=()=>n(()=>{this.analysedBpm?.bpm&&(e.bpm=this.analysedBpm.bpm,e.beatOffset=this.analysedBpm.offset)},!0),Tt("#s-here",t).onclick=()=>n(()=>{let u=this.timeline.position;e.beatOffset=e.bpm?u%(60/e.bpm):u},!0);let a=Tt("#s-vol",t);a.oninput=()=>{Tt("#s-volv",t).textContent=a.value,this.music.volume=Number(a.value)/100},a.onchange=()=>n(()=>{let u=Number(a.value);e.volume=u===100?null:u});let o=Tt("#s-lyr",t);o.onchange=()=>n(()=>{e.lyrics=o.value.trim()?o.value:null}),Tt("#s-loff",t).onchange=u=>n(()=>{let d=Number(u.target.value);e.lyricsOffset=d||null});let l=Tt("#s-lres",t);Tt("#s-lfind",t).onclick=async()=>{let u=Tt("#s-lq",t).value.trim();if(u){l.innerHTML='<p class="hint">Looking\u2026</p>';try{let d=await fetch(`/api/lyrics/search?q=${encodeURIComponent(u)}`,{credentials:"same-origin"}),f=await d.json();if(!d.ok)throw new Error(f.error??`HTTP ${d.status}`);let y=f;if(!y.length){l.innerHTML='<p class="hint">Nothing found. Try fewer words, or paste the lyrics below.</p>';return}let p=g=>g?`${Math.floor(g/60)}:${String(Math.round(g%60)).padStart(2,"0")}`:"";l.innerHTML=y.map((g,m)=>`<div class="lyr-res"><span><b>${Ne(g.title)}</b> \xB7 ${Ne(g.artist)}${g.duration?` \xB7 ${p(g.duration)}`:""}
          <span class="sub">${g.synced?"with line times":"plain"}</span></span><button data-luse="${m}">Use</button></div>`).join("")+`<p class="hint">Pick the one as long as your song (${p(e.duration)}) with line times if there is one.</p>`,l.querySelectorAll("[data-luse]").forEach(g=>g.onclick=()=>{let m=y[Number(g.dataset.luse)];e.lyrics&&e.lyrics!==m.lyrics&&!confirm("Replace the lyrics you have?")||n(()=>{e.lyrics=m.lyrics},!0)})}catch(d){l.innerHTML=`<p class="hint warn-text">${Ne(d.message)}</p>`}}};let c=(u,d)=>n(()=>{e[u]=d==null||!Number.isFinite(d)?null:Math.min(Math.max(0,Math.round(d*20)/20),e.duration),e.trimStart!=null&&e.trimEnd!=null&&e.trimEnd-e.trimStart<.5&&(e[u==="trimStart"?"trimEnd":"trimStart"]=null),e.trimStart===0&&(e.trimStart=null),e.trimEnd!=null&&e.trimEnd>=e.duration&&(e.trimEnd=null)},!0);Tt("#s-tstart",t).onchange=u=>{let d=u.target.value;c("trimStart",d===""?null:Number(d))},Tt("#s-tend",t).onchange=u=>{let d=u.target.value;c("trimEnd",d===""?null:Number(d))},Tt("#s-tstart-here",t).onclick=()=>c("trimStart",this.timeline.position),Tt("#s-tend-here",t).onclick=()=>c("trimEnd",this.timeline.position),Tt("#s-tclear",t).onclick=()=>n(()=>{e.trimStart=null,e.trimEnd=null},!0),Tt("#s-stream",t).onchange=u=>n(()=>{e.stream=u.target.checked});let h=Tt("#s-lat",t);h.oninput=()=>{Tt("#s-latv",t).textContent=h.value},h.onchange=()=>n(()=>{e.latencyMs=Number(h.value)})}};function Pu(i,t,e,n){let s=t.shows;i.innerHTML=`<div class="show-list">${s.map(r=>{let a=r.tracks.reduce((o,l)=>o+l.clips.length,0);return`<div class="show-item" data-id="${r.id}"><div><b>${Ne(r.name)}</b><br><small>${Ne(r.audioName??"No music")} \xB7 ${a} clip${a===1?"":"s"}${r.bpm?` \xB7 ${Math.round(r.bpm)} BPM`:""}</small></div>
      <button data-del="${r.id}" class="secondary" title="Delete show">\u2715</button></div>`}).join("")}</div><button id="new-show">+ New show</button>
  <p class="hint">Shows made here appear in the app (and the other way round). Play them on the real lights from the app.</p>`,i.querySelectorAll(".show-item").forEach(r=>r.onclick=a=>{a.target.dataset.del||e(r.dataset.id)}),i.querySelectorAll("[data-del]").forEach(r=>r.onclick=()=>{let a=s.find(o=>o.id===r.dataset.del);!a||!confirm(`Delete the show "${a.name}"?`)||(t.shows=s.filter(o=>o!==a),n(),Pu(i,t,e,n))}),Tt("#new-show",i).onclick=()=>{let r=cm({id:Le(),name:`Show ${s.length+1}`,tracks:[bu()]});t.shows=[...s,r],n(),e(r.id)}}var mM=[...Kn,...Ba.filter(i=>i.textFx)],Fm=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Om=i=>`#${(i&16777215).toString(16).padStart(6,"0")}`,ys=null,Ra=null,gM=new Set;async function Hm(){try{let i=await fetch("/api/props/looks",{credentials:"same-origin"});ys=i.ok?await i.json():null}catch{ys=null}}function yM(){return ys?.looks??{}}async function Pa(){await Hm();for(let i of gM)i()}setInterval(()=>{document.hidden||Pa()},15e3);Pa();async function Bm(i,t){let e=await fetch("/api/props/look",{method:"PUT",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify({prop:i,look:t})});if(!e.ok)throw new Error((await e.json().catch(()=>({}))).error??`${e.status}`);await Pa()}function pc(i,t){if(!ys&&!Ra&&(Ra=Hm().finally(()=>{Ra=null})),Ra){Ra.then(()=>pc(i,t));return}if(!ys){i.innerHTML="";return}if(!(t.id in ys.own)){i.innerHTML='<h3>Own look</h3><p class="hint">Only the first 30 props, once they have LEDs mapped, can have their own look.</p>';return}let e=ys.looks[t.id]??null,n=e?{...e}:{on:!0,fx:202,pal:1,bri:255,spd:96,scl:128,c1:16777215,c2:40960,fixed:!0,text:null,target:null},s=de(n.fx)??Kn[0],r=dr(n.text,!!s.usesTarget);i.innerHTML=`<h3>Own look</h3>
    <label class="check"><input type="checkbox" data-own ${e?"checked":""}> Always show its own look</label>
    <p class="hint">When no show is running, this prop shows the look below whatever the main look is. Shows still take
      over every prop; it comes back when they end. Marquee and Countdown need the updated controller firmware.</p>
    <div data-body ${e?"":"hidden"}>
      <div class="grid2">
        <label class="field">Effect <select data-k="fx">${mM.map(f=>`<option value="${f.id}" ${f.id===n.fx?"selected":""}>${f.name}</option>`).join("")}</select></label>
        ${s.usesPalette?`<label class="field">Palette <select data-k="pal">${fn.map(f=>`<option value="${f.id}" ${f.id===n.pal?"selected":""}>${f.name}</option>`).join("")}</select></label>`:""}
        ${s.usesColor1||s.usesPalette&&n.pal===0||s.textFx?`<label class="field">Colour 1 <input data-k="c1" type="color" value="${Om(n.c1)}"></label>`:""}
        ${s.usesColor2||s.usesPalette&&n.pal===0?`<label class="field">Colour 2 <input data-k="c2" type="color" value="${Om(n.c2)}"></label>`:""}
      </div>
      <label class="slider">Brightness <input data-k="bri" type="range" min="1" max="255" value="${n.bri}"></label>
      <label class="slider">Speed <input data-k="spd" type="range" min="0" max="255" value="${n.spd}"></label>
      ${s.face?"<div data-face></div>":`<label class="slider">${s.scaleLabel??"Scale"} <input data-k="scl" type="range" min="0" max="255" value="${n.scl}"></label>`}
      ${s.usesTarget?`<label class="field">While counting <input data-t="during" maxlength="64" value="${Fm(r.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
        <p class="hint">%d days \xB7 %D \u201C24 days\u201D (the clock on the last day) \xB7 %h, %m, %s hours, minutes, seconds \xB7 %t 05:12:09</p>`:""}
      ${s.usesText?`<label class="field">${s.usesTarget?"When it gets there, show":"Text"} <input data-t="after" maxlength="64" value="${Fm(r.after)}" placeholder="${s.usesTarget?"MERRY CHRISTMAS":"Merry Christmas"}"></label>
        <label class="field">Font <select data-t="font"><option value="0">Bold</option><option value="1" ${r.font?"selected":""}>Thin</option></select></label>`:""}
      ${s.usesTarget?`<label class="field">Count down to <input data-target type="datetime-local" value="${n.target?vr(n.target):""}"></label><p class="hint">Empty: Christmas Day.</p>`:""}
      <p class="hint" data-status></p>
    </div>`;let a=f=>i.querySelector(f),o=a("[data-status]"),l,c=(f=!1)=>{clearTimeout(l),l=setTimeout(async()=>{try{await Bm(t.id,n),o&&(o.textContent=""),f&&pc(i,t)}catch(y){o&&(o.textContent=`Couldn't save: ${y.message}`)}},f?0:300)};a("[data-own]").onchange=async f=>{let y=f.target.checked;a("[data-body]").hidden=!y;try{await Bm(t.id,y?{...n,fixed:!0}:null)}catch(p){alert(`Couldn't save: ${p.message}`)}},i.querySelectorAll("[data-k]").forEach(f=>{f.oninput=f.onchange=()=>{let y=f.dataset.k,p=f.type==="color"?parseInt(f.value.slice(1),16):Number(f.value);y==="fx"&&p===24&&n.fx!==24&&ws(n),n[y]=p,n.fixed=!0,c(y==="fx"||y==="pal")}});let h=()=>{n.text=fr(Number(a('[data-t="font"]')?.value??0),a('[data-t="during"]')?.value??"",a('[data-t="after"]')?.value??"",!!s.usesTarget)||null,c()};i.querySelectorAll("[data-t]").forEach(f=>{f.oninput=f.onchange=h});let u=a("[data-face]");u&&br(u,n.scl,f=>{n.scl=f,n.fixed=!0,c()});let d=a("[data-target]");d&&(d.onchange=()=>{n.target=xr(d.value),c()})}function zm(i,t,e,n){let s=yM(),r=[];return i.plants.forEach((a,o)=>{let l=s[a.id];if(!l||o>=30||!sn(i,a))return;let c=xi(o),h=l.on?Math.round(255*Math.pow(Math.min(Math.max(l.bri,0),255)/255,1/2.2)):0;r.push({zone:c,fx:l.fx,pal:l.pal,bri:h,scl:l.scl,rate:Es(l.spd),c1:l.c1,c2:l.c2,mode:0,group:[0,0,0,2048,-2048,4096,2048],ms:e,dir:null,text:pi(l.fx)?{text:Aa(l.text),box:Ta(t,[c],null),target:l.fx===202?Ca(l.target,e,n):0}:null})}),r}var Vm=i=>i===0?"straight ahead":`${Math.abs(i)}\xB0 ${i>0?"right":"left"}`,tn=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Bi=new Set;function Lu(i,t){let e=t.data(),n=()=>Lu(i,t);i.innerHTML=`
    <details class="plant yard" ${Bi.has("yard")?"open":""}>
      <summary class="title"><span class="name">Yard</span><span class="sub" data-front-sum>street ${Vm(e.yard?.front??0)}</span></summary>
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
      ${["panel","grid","cone","polyline","circle","arch","rings"].map(c=>`<button data-add="${c}">${Ts[c]}</button>`).join("")}
      <button data-add="scan" title="A prop you'll scan with the iPhone or Android app">Prop to scan</button>
    </div>
    <p class="hint">Scan props with the iPhone app, or on Android with the
      <a href="https://github.com/spinbot/espectacle/blob/main/android/README.md" target="_blank" rel="noopener">ESPectacle scanner</a>
      (connect it to <code>${tn(location.host)}</code>). Add the prop and wire it here first.</p>
    <div id="plant-list"></div>`;let s=i.querySelector("details.yard");s.ontoggle=()=>{s.open?Bi.add("yard"):Bi.delete("yard")};let r=i.querySelector("[data-front]"),a=i.querySelector("[data-front-num]"),o=c=>{c=Math.round((c+540)%360-180),e.yard={...e.yard??{},front:c},r.value=a.value=String(c),i.querySelector("[data-front-sum]").textContent=`street ${Vm(c)}`,t.changed()};r.oninput=()=>o(Number(r.value)),a.onchange=()=>{Number.isFinite(Number(a.value))&&o(Number(a.value))},i.querySelectorAll("[data-nudge]").forEach(c=>c.onclick=()=>o((e.yard?.front??0)+Number(c.dataset.nudge))),i.querySelector("[data-look-street]").onclick=()=>t.lookFromStreet(),i.querySelectorAll("[data-add]").forEach(c=>c.onclick=()=>{let h=c.dataset.add,u={id:Le(),name:h==="scan"?`Prop ${e.plants.length+1}`:`${Ts[h].split(" ")[0]} ${e.plants.length+1}`,x:0,y:0,z:0,rotation:0,map:null};h!=="scan"&&(u.shape=kn(h),u.map=qi(u.shape),u.parts=[]),e.plants.push(u),Bi.add(u.id),t.changed(),n()});let l=i.querySelector("#plant-list");e.plants.forEach((c,h)=>l.appendChild(vM(c,h,t,n))),e.plants.length||(l.innerHTML='<p class="hint">No props yet. Add a prop to scan (then scan it with the iPhone or Android app), or a drawn shape above.</p>')}function vM(i,t,e,n){let s=e.data(),r=document.createElement("details");r.className="plant",r.open=Bi.has(i.id),r.ontoggle=()=>{r.open?Bi.add(i.id):Bi.delete(i.id)};let a=()=>{let g=Ss(s,i),m=i.map?.leds.length??0;return sn(s,i)?`${m} LEDs`:i.shape?g?`<span class="warn">wired ${g}, shape ${m}</span>`:'<span class="warn">not wired</span>':i.map?`<span class="warn">wired ${g}, scan ${m}</span>`:g?"not scanned":"no LEDs"};r.innerHTML=`<summary class="title"><span class="chip" style="background:${e.plantColor(t)}"></span>
      <span class="name">${tn(i.name)}</span><span class="sub" data-summary>${i.shape?Ts[i.shape.kind]+" \xB7 ":""}${a()}</span></summary>
    <label class="field">Name <input data-name value="${tn(i.name)}"></label>
    <div class="grid" data-pos></div>
    <div data-shape></div>
    <div data-wiring></div>
    <div data-ledit-wrap></div>
    <div data-ownlook></div>
    <div data-from-backup></div>
    <div class="row actions"><button data-clone>Clone</button>
      <label class="button-like" title="Put back this prop's scan or shape from a backup file, leaving everything else as it is">Restore 3D from a backup\u2026<input type="file" accept=".gz,.tgz,application/gzip" data-backup3d hidden></label>
      <button data-delete class="danger">Delete</button></div>`;let o=()=>{},l=()=>{e.changed();let g=r.querySelector("[data-summary]");g.innerHTML=`${i.shape?Ts[i.shape.kind]+" \xB7 ":""}${a()}`,o()},c=r.querySelector("[data-name]");c.oninput=()=>{i.name=c.value,r.querySelector(".name").textContent=i.name,e.changed()};let h=r.querySelector("[data-pos]");for(let[g,m,_]of[["x","X (m)",.05],["y","Y (m)",.05],["z","Z (m)",.05],["rotation","Turn (\xB0)",5]]){let x=document.createElement("label");x.textContent=m;let v=document.createElement("input");v.type="number",v.step=String(_),v.value=String(Math.round(i[g]*100)/100),v.oninput=()=>{let w=Number(v.value);Number.isFinite(w)&&(i[g]=w,e.changed())},x.appendChild(v),h.appendChild(x)}i.shape&&Wm(r.querySelector("[data-shape]"),i,()=>{i.map=qi(i.shape),l()});let u=r.querySelector("[data-wiring]"),d=()=>{let g=Jn(s,i),m=!!i.parts?.length||i.parts!=null&&!g.length||!!i.shape;if(u.innerHTML="<h3>Wiring</h3>",m){let _=i.parts??(i.parts=[]),x=_.map((v,w)=>{let b=s.controllers.find(S=>S.id===v.controller);return`<div class="part" data-k="${w}">
          <select data-f="controller">${s.controllers.map(S=>`<option value="${tn(S.id)}" ${S.id===v.controller?"selected":""}>${tn(S.name)}</option>`).join("")}</select>
          <select data-f="string">${(b?.strings??[]).map((S,C)=>`<option value="${C}" ${C===v.string?"selected":""}>String ${C+1} (${S.count})</option>`).join("")}</select>
          <label>From LED <input data-f="start" type="number" min="1" value="${v.start+1}"></label>
          <label>Count <input data-f="count" type="number" min="1" value="${v.count}"></label>
          <button data-remove title="Remove this range">\u2715</button></div>`}).join("");u.innerHTML+=`<div class="parts">${x}</div>
        <div class="row"><button data-add-part>+ LED range</button></div>
        <p class="hint" data-wstatus></p>
        <p class="hint">LEDs are numbered from 1 along each string. Ranges run one after another, in this order.${i.shape?"":" A scan follows its LEDs: rewire freely (other controllers, strings or ranges) as long as the same LEDs stay in the same order."}</p>`,u.querySelectorAll(".part").forEach(v=>{let w=_[Number(v.dataset.k)];v.querySelectorAll("[data-f]").forEach(b=>{b.onchange=b.oninput=()=>{let S=b.dataset.f;if(S==="controller"){w.controller=b.value,w.string=0,l(),d();return}let C=Math.max(0,Math.round(Number(b.value)));Number.isFinite(C)&&(S==="start"?w.start=Math.max(0,C-1):S==="string"?w.string=C:w.count=Math.max(1,C),l())}}),v.querySelector("[data-remove]").onclick=()=>{_.splice(_.indexOf(w),1),l(),d()}}),u.querySelector("[data-add-part]").onclick=()=>{_.push(Gm(s,i)),l(),d()}}else{let _=new Map(s.plants.map(v=>[v.id,v.name])),x=s.controllers.flatMap(v=>v.strings.map((w,b)=>({c:v,s:w,si:b})));u.innerHTML+=`<p class="hint">Tick the strings on this prop. A string belongs to one prop; to share one between props, use LED ranges.</p>
        <div class="string-pick">${x.map(({c:v,s:w,si:b})=>{let S=w.plantID&&w.plantID!==i.id?_.get(w.plantID):null;return`<label class="check"><input type="checkbox" data-str="${tn(v.id)}#${b}" ${w.plantID===i.id?"checked":""}>
            <span>${tn(v.name)} \xB7 string ${b+1} \xB7 ${w.count} LEDs <span class="sub">GPIO ${w.pin}${S?` \xB7 on ${tn(S)}`:""}</span></span></label>`}).join("")||'<p class="hint">No controllers yet: add them on the Devices tab.</p>'}</div>
        <button data-to-parts>Use LED ranges</button>
        <p class="hint" data-wstatus></p>`,u.querySelectorAll("[data-str]").forEach(v=>v.onchange=()=>{let[w,b]=v.dataset.str.split("#"),S=s.controllers.find(C=>C.id===w)?.strings[Number(b)];if(S){if(v.checked&&S.plantID&&S.plantID!==i.id&&!confirm(`That string is on ${_.get(S.plantID)??"another prop"}. Move it to ${i.name}?`)){v.checked=!1;return}S.plantID=v.checked?i.id:null,e.changed(),n()}}),u.querySelector("[data-to-parts]").onclick=()=>{i.parts=g.map(v=>({controller:v.controller.id,string:v.stringIndex,start:0,count:v.count})),i.parts.length||i.parts.push(Gm(s,i)),l(),d()}}o=()=>{let _=u.querySelector("[data-wstatus]");if(!_)return;let x=Ss(s,i),v=i.map?.leds.length??0,w=xM(s,i),b=[];i.map&&x!==v?b.push(`<span class="warn">It's wired to ${x} LEDs but the ${i.shape?"shape":i.map.portable?"copied shape":"scan"} has ${v}.</span>`):x&&b.push(`${x} LEDs.`),w.length&&b.push(`<span class="warn">Shares LEDs with ${w.map(tn).join(", ")}.</span>`),_.innerHTML=b.join(" ");let S=(E,M,R)=>{let P=document.createElement("button");P.textContent=E,P.title=M,P.onclick=()=>{R(),l(),d()},_.append(" ",P)};if(i.map&&!i.shape&&x>0&&x!==v){let E=Math.abs(x-v);x<v?(S(`Use the first ${x}`,`Keep the positions of scanned LEDs 1\u2013${x} (the strip was shortened at its far end)`,()=>{i.map=Pr(i.map,x,!0)}),S(`Use the last ${x}`,`Keep the positions of scanned LEDs ${v-x+1}\u2013${v} (the strip was shortened where the data comes in)`,()=>{i.map=Pr(i.map,x,!1)})):(S(`Add ${E} at the end`,`LEDs were added at the far end; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=Pr(i.map,x,!0)}),S(`Add ${E} at the start`,`LEDs were added where the data comes in; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=Pr(i.map,x,!1)}))}if(i.map&&!i.shape&&!i.map.portable&&x===v&&x>1&&S("Reverse LED order","The data now goes in at the other end of the same LEDs",()=>{i.map=pd(i.map)}),i.map&&x!==v&&(i.parts?.length??0)>0){let E=document.createElement("button");E.textContent=`Make the last range fit (${v} LEDs)`,E.onclick=()=>{let M=i.parts[i.parts.length-1];M.count=Math.max(1,M.count+v-x),l(),d()},_.append(" ",E)}},o()};d();let f=r.querySelector("[data-ledit-wrap]");(()=>{if(i.shape||!sn(s,i)){f.innerHTML="";return}f.innerHTML=`<h3>LED positions</h3><div data-ledit></div>
      <button data-ledit-start>Fine-tune LED positions\u2026</button>`;let g=f.querySelector("[data-ledit-start]");g.onclick=()=>{g.hidden=!0,e.editLEDs(i,f.querySelector("[data-ledit]"),()=>{g.hidden=!1})}})(),pc(r.querySelector("[data-ownlook]"),i);let p=r.querySelector("[data-from-backup]");return r.querySelector("[data-backup3d]").onchange=async g=>{let m=g.target,_=m.files?.[0];if(m.value="",!_)return;p.innerHTML='<p class="hint">Reading the backup\u2026</p>';let x,v;try{let M=await fetch("/api/backup/props",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/gzip"},body:_}),R=await M.json().catch(()=>({}));if(!M.ok)throw new Error(R.error??`HTTP ${M.status}`);x=R.props.filter(P=>P.map?.leds?.length),v=R.updated??null}catch(M){p.innerHTML=`<p class="hint warn">Couldn't read it: ${tn(M.message)}</p>`;return}if(!x.length){p.innerHTML='<p class="hint warn">No prop in that backup has a scan or shape.</p>';return}let w=x.find(M=>M.id===i.id)??x.find(M=>M.name.trim().toLowerCase()===i.name.trim().toLowerCase())??x[0],b=M=>new Date((M.map.date+978307200)*1e3).toLocaleDateString(),S=M=>M.shape?Ts[M.shape.kind]:M.map.portable?"copied shape":"scan";p.innerHTML=`<h3>Restore 3D from a backup</h3>
      <p class="hint">From ${tn(_.name)}${v?` (saved ${tn(new Date(v).toLocaleString())})`:""}. Only this prop's LED positions change; its wiring and everything else stay as they are.</p>
      <label class="field">Take the 3D of <select data-bp>${x.map(M=>`<option value="${tn(M.id)}" ${M===w?"selected":""}>${tn(M.name)} \xB7 ${S(M)} \xB7 ${M.map.leds.length} LEDs \xB7 ${b(M)}</option>`).join("")}</select></label>
      <label class="check"><input type="checkbox" data-bp-pos> Also its place in the yard (X, Y, Z and turn)</label>
      <p class="hint" data-bp-note></p>
      <div class="row"><button data-bp-go>Restore</button><button data-bp-cancel>Cancel</button></div>`;let C=p.querySelector("[data-bp]"),E=()=>{let M=x.find(I=>I.id===C.value),R=Ss(s,i),P=M.map.leds.length;p.querySelector("[data-bp-note]").innerHTML=R&&R!==P?`<span class="warn">This prop is wired to ${R} LEDs and that ${S(M)} has ${P}.</span> You can fix it afterwards under Wiring.`:""};C.onchange=E,E(),p.querySelector("[data-bp-cancel]").onclick=()=>{p.innerHTML=""},p.querySelector("[data-bp-go]").onclick=()=>{let M=x.find(R=>R.id===C.value);confirm(`Replace ${i.name}'s LED positions with the ${S(M)} of ${M.name} from the backup?`)&&(i.map=JSON.parse(JSON.stringify(M.map)),i.shape=M.shape?JSON.parse(JSON.stringify(M.shape)):null,p.querySelector("[data-bp-pos]").checked&&(i.x=M.x,i.y=M.y,i.z=M.z,i.rotation=M.rotation),e.changed(),n())}},r.querySelector("[data-clone]").onclick=()=>{let g=JSON.parse(JSON.stringify(i));g.id=Le(),g.name=`${i.name} copy`,g.x=i.x+.5,g.parts=[],g.map&&(g.map.portable=!0),s.plants.splice(t+1,0,g),Bi.add(g.id),e.changed(),n()},r.querySelector("[data-delete]").onclick=()=>{if(confirm(`Delete ${i.name}?`)){s.plants.splice(s.plants.indexOf(i),1);for(let g of s.controllers)for(let m of g.strings)m.plantID===i.id&&(m.plantID=null);e.changed(),n()}},r}function Gm(i,t){let e=Bc(i),n=Math.max(1,(t.map?.leds.length??0)-Ss(i,t))||50;for(let r of i.controllers){let a=e.get(r.id),o=0;for(let l=0;l<r.strings.length;l++){let c=r.strings[l],h=-1;for(let u=0;u<c.count;u++)a[o+u]&&a[o+u]!==t.id&&(h=u);if(h<c.count-1)return{controller:r.id,string:l,start:h+1,count:Math.min(n,c.count-h-1)};o+=c.count}}return{controller:i.controllers[0]?.id??"",string:0,start:0,count:n}}function xM(i,t){let e=new Set;for(let s of Jn(i,t))for(let r=0;r<s.count;r++)e.add(`${s.controller.id}/${s.stringIndex}/${s.start+r}`);let n=[];for(let s of i.plants)s!==t&&Jn(i,s).some(r=>{for(let a=0;a<r.count;a++)if(e.has(`${r.controller.id}/${r.stringIndex}/${r.start+a}`))return!0;return!1})&&n.push(s.name);return n}function Wm(i,t,e){let n=t.shape,s=(x,v,w=.05,b=0)=>`<label>${v} <input data-n="${x}" type="number" step="${w}" min="${b}" value="${n[x]}"></label>`,r=(x,v)=>`<label class="check"><input data-c="${x}" type="checkbox" ${n[x]?"checked":""}> ${v}</label>`,a=(x,v,w)=>`<label>${v} <select data-s="${x}">${w.map(([b,S])=>`<option value="${b}" ${String(n[x])===b?"selected":""}>${S}</option>`).join("")}</select></label>`,o=()=>`<label>LEDs by <select data-countmode><option value="n" ${n.perMetre?"":"selected"}>Number</option>
      <option value="m" ${n.perMetre?"selected":""}>Per metre</option></select></label>
    ${n.perMetre?s("perMetre","LEDs per metre",1,1):s("count",n.kind==="cone"&&!n.spiral?"LEDs (all strands)":"LEDs",1,1)}`,l="";switch(n.kind){case"grid":l=s("width","Width (m)")+s("height","Height (m)")+s("columns","Columns",1,1)+s("rows","Rows",1,1)+a("start","First LED",[["bottomLeft","Bottom left"],["bottomRight","Bottom right"],["topLeft","Top left"],["topRight","Top right"]])+a("vertical","Wired along",[["false","Rows"],["true","Columns"]])+r("zigzag","Zigzag (every other row runs back)");break;case"cone":l=s("height","Height (m)")+s("width","Bottom diameter (m)")+s("topWidth","Top diameter (m)")+a("spiral","Wired as",[["false","Strands, bottom to top"],["true","One spiral"]])+(n.spiral?s("turns","Turns",.5,.5):s("columns","Strands",1,1)+r("zigzag","Zigzag (every other strand runs back)"))+a("start","First LED",[["bottom","Bottom"],["top","Top"]])+o();break;case"circle":l=s("width","Diameter (m)")+s("startAngle","First LED at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("flat","Lying flat (else standing, facing the street)")+o();break;case"arch":l=s("width","Span (m)")+s("height","Height (m)")+a("start","First LED",[["left","Left foot"],["right","Right foot"]])+o();break;case"polyline":l=r("reverse","First LED at the last point")+o();break;case"panel":{let x=`${n.columns}x${n.rows}`,v=["8x8","16x16","32x8","8x32"];l=`<label>Panel <select data-preset>${v.map(w=>`<option value="${w}" ${w===x?"selected":""}>${w.replace("x"," \xD7 ")}</option>`).join("")}
          <option value="" ${v.includes(x)?"":"selected"}>Custom</option></select></label><label>Column spacing (mm, across) <input data-pitch type="number" step="0.5" min="1" value="${Math.round((n.pitch??.01)*1e4)/10}"></label><label>Row spacing (mm, down) <input data-rowpitch type="number" step="0.5" min="1" value="${Math.round((n.rowPitch??n.pitch??.01)*1e4)/10}"></label>`+s("columns","Columns (per panel)",1,1)+s("rows","Rows (per panel)",1,1)+s("tilesX","Panels across",1,1)+s("tilesY","Panels down",1,1)+a("start","First LED",[["topLeft","Top left"],["topRight","Top right"],["bottomLeft","Bottom left"],["bottomRight","Bottom right"]])+a("vertical","Wired along",[["true","Columns"],["false","Rows"]])+r("zigzag","Zigzag (serpentine)");break}case"rings":{let x=n.ringCounts?.length?n.ringCounts.join(", "):"",v=Wi.findIndex(b=>b.shape.ringCounts.join(", ")===x),w=(b,S,C,E=0)=>`<label>${S} <input ${b} type="number" step="0.5" min="${E}" value="${Math.round(C*1e4)/10}"></label>`;l=`<label>Rings <select data-ringpreset>${Wi.map((b,S)=>`<option value="${S}" ${S===v?"selected":""}>${b.name}</option>`).join("")}
          <option value="list" ${v<0&&x?"selected":""}>My own LEDs per ring</option>
          <option value="even" ${x?"":"selected"}>Even LED spacing</option></select></label>`+(x?`<label>LEDs per ring, innermost first <input data-ringlist value="${x}" placeholder="1, 8, 12, 16"></label>`:s("rows","Number of rings",1,1)+w("data-pitch","LED spacing (mm; 30/m = 33.3)",n.pitch??.0333,1))+w("data-gap","Ring spacing (mm)",n.ringGap??.05)+w("data-inner","Innermost ring diameter (mm; 0 = one LED in the middle)",n.width)+a("start","Data comes in on",[["outer","The outer ring"],["inner","The inner ring"]])+s("startAngle","Each ring starts at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("zigzag","Every other ring runs back")+r("flat","Lying flat (else standing, facing the street)");break}}let c=t.map?.leds.length??0;i.innerHTML=`<h3>Shape</h3><div class="grid shape">${l}</div>
    ${n.kind==="polyline"?`<div class="points">${n.points.map((x,v)=>`<div class="pt" data-k="${v}">
        <span class="sub">${v+1}</span>${["x","y","z"].map(w=>`<label>${w.toUpperCase()} <input data-a="${w}" type="number" step="0.05" value="${x[w]}"></label>`).join("")}
        <button data-del title="Remove point">\u2715</button></div>`).join("")}
      <button data-addpt>+ Point</button></div>`:""}
    <p class="hint" data-count>${c} LEDs. ${$m(n)}</p>`;let h=(x=!1)=>{e();let v=i.querySelector("[data-count]");v&&(v.textContent=`${t.map?.leds.length??0} LEDs. ${$m(n)}`),x&&Wm(i,t,e)};i.querySelectorAll("[data-n]").forEach(x=>x.oninput=()=>{let v=Number(x.value);if(!Number.isFinite(v)||x.value==="")return;let w=x.dataset.n,b=["count","rows","columns","tilesX","tilesY"];n[w]=b.includes(w)?Math.max(1,Math.round(v)):v,h()}),i.querySelectorAll("[data-c]").forEach(x=>x.onchange=()=>{n[x.dataset.c]=x.checked,h()}),i.querySelectorAll("[data-s]").forEach(x=>x.onchange=()=>{let v=x.dataset.s,w=x.value==="true"?!0:x.value==="false"?!1:x.value;n[v]=w,h(!0)});let u=i.querySelector("[data-preset]");u&&(u.onchange=()=>{if(!u.value)return;let[x,v]=u.value.split("x").map(Number);n.columns=x,n.rows=v,h(!0)});let d=i.querySelector("[data-ringpreset]");d&&(d.onchange=()=>{if(d.value==="even"){let x=As(n),v=n.width/2+(x.length-1)*(n.ringGap??.05);n.pitch=v>0?Math.round(2*Math.PI*v/x[x.length-1]*1e4)/1e4:n.pitch,n.ringCounts=[]}else d.value==="list"?n.ringCounts=As(n):Object.assign(n,Wi[Number(d.value)].shape,{ringCounts:[...Wi[Number(d.value)].shape.ringCounts]});n.rows=As(n).length,h(!0)});let f=i.querySelector("[data-ringlist]");f&&(f.onchange=()=>{let x=f.value.split(/[^0-9]+/).map(Number).filter(v=>v>0);x.length&&(n.ringCounts=x,n.rows=x.length,h(!0))});let y=(x,v)=>{let w=i.querySelector(x);w&&(w.oninput=()=>{let b=Number(w.value);w.value!==""&&b>=0&&(v(b/1e3),h())})};y("[data-gap]",x=>{n.ringGap=x}),y("[data-inner]",x=>{n.width=x});let p=i.querySelector("[data-pitch]");p&&(p.oninput=()=>{let x=Number(p.value);x>0&&(n.pitch=x/1e3,h())});let g=i.querySelector("[data-rowpitch]");g&&(g.oninput=()=>{let x=Number(g.value);x>0&&(n.rowPitch=x/1e3,h())});let m=i.querySelector("[data-countmode]");m&&(m.onchange=()=>{n.perMetre=m.value==="m"?30:null,h(!0)}),i.querySelectorAll(".pt").forEach(x=>{let v=n.points[Number(x.dataset.k)];x.querySelectorAll("[data-a]").forEach(w=>w.oninput=()=>{let b=Number(w.value);!Number.isFinite(b)||w.value===""||(v[w.dataset.a]=b,h())}),x.querySelector("[data-del]").onclick=()=>{n.points.splice(n.points.indexOf(v),1),h(!0)}});let _=i.querySelector("[data-addpt]");_&&(_.onclick=()=>{let x=n.points[n.points.length-1]??{x:0,y:0,z:0};n.points.push({x:x.x+.5,y:x.y,z:x.z}),h(!0)})}function $m(i){switch(i.kind){case"grid":return"Standing up, facing the street, bottom edge at the prop's height (Y).";case"cone":return"Strands start at the front and go round to the right (seen from above).";case"circle":return"0\xB0 is the right-hand side, 90\xB0 the top (away from the street when flat).";case"arch":return"Standing up, facing the street; turn the prop to angle it.";case"polyline":return"Points are in metres from the prop's position: X right, Y up, Z towards the street.";case"panel":return"Facing the street, bottom edge at the prop's height. Panels chain from the first-LED corner along each row of panels. Great for Marquee and Video.";case"rings":return`${As(i).join(" + ")}. Facing the street, bottom edge at the prop's height. 0\xB0 is the right-hand side, 90\xB0 the top; rings are wired one after another.`}}var La=86400,Hi=i=>Array.isArray(i.scenes)?i.scenes:[];function qm(i){let{id:t,start:e,duration:n,beats:s,...r}=mr(0,1,i);return r}var Iu=i=>({id:Le(),targets:[],together:!1,muted:!1,look:qm(i)}),Xm=i=>({id:Le(),name:i,tracks:[Iu({fx:1,pal:2})]});function Ym(i){return{id:i.id,name:i.name??"Scene",tracks:(i.tracks??[]).map(t=>({id:t.id??Le(),targets:t.targets??[],together:t.together??!1,muted:t.muted??!1,look:qm(t.look??{})}))}}function jm(i){return{id:i.id,name:i.name,audioFile:null,audioName:null,duration:La,bpm:null,beatOffset:0,latencyMs:0,tracks:i.tracks.map(t=>({id:t.id,targets:t.targets,together:t.together,muted:t.muted,clips:[{...mr(0,La),...t.look,id:t.id,start:0,duration:La,beats:null}]}))}}function mc(i,t){if(!t)return;let e=String(t).trim().toLowerCase(),n=Hi(i);return n.find(s=>s.id.toLowerCase()===e)??n.find(s=>s.name.toLowerCase()===e)}var bM=31,Da=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),vs=null,Ia=new Set;function Du(i){return vs?Hi(i).find(t=>t.id===vs)??null:null}function Mr(i,t){let e=t.data(),n=Du(e);if(!n){vs=null,_M(i,t);return}MM(i,t,n)}function Jm(i){return Array.isArray(i.scenes)||(i.scenes=[]),i.scenes}function _M(i,t){let e=t.data(),n=Hi(e);i.innerHTML=`
    <p class="hint">A scene says what each prop shows \u2013 one effect per prop or group of props, with no timeline or music.
      Make one the normal look on the Look tab, or play it in a schedule.</p>
    <div class="show-list">${n.map(s=>`<div class="show-item" data-id="${s.id}"><div><b>${Da(s.name)}</b><br>
      <small>${s.tracks.length} track${s.tracks.length===1?"":"s"}${e.state.scene===s.id?' \xB7 <span class="ok">the normal look</span>':""}</small></div>
      <button data-del="${s.id}" class="secondary" title="Delete scene">\u2715</button></div>`).join("")}</div>
    <button id="new-scene">+ New scene</button>`,i.querySelectorAll(".show-item").forEach(s=>s.onclick=r=>{r.target.dataset.del||(vs=s.dataset.id,Mr(i,t))}),i.querySelectorAll("[data-del]").forEach(s=>s.onclick=()=>{let r=n.find(o=>o.id===s.dataset.del);if(!r)return;let a=e.state.scene===r.id?" It is the normal look: the lights go back to one effect.":"";confirm(`Delete the scene "${r.name}"?${a}`)&&(e.scenes=n.filter(o=>o!==r),e.state.scene===r.id&&t.useScene(null),t.save(),Mr(i,t))}),i.querySelector("#new-scene").onclick=()=>{let s=Xm(`Scene ${n.length+1}`);Jm(e).push(s),t.save(),vs=s.id,Ia.add(s.tracks[0].id),Mr(i,t)}}function Zm(i,t){let e=t.targets.length?t.targets.map(s=>i.plants.find(r=>r.id===s)?.name??"?").join(", "):"All props",n=de(t.look.fx)?.name??`Effect ${t.look.fx}`;return`${Da(e)}${t.together&&t.targets.length>1?" (as one)":""} \xB7 ${Da(n)}${t.muted?" \xB7 muted":""}`}function MM(i,t,e){let n=t.data(),s=n.state.scene===e.id;i.innerHTML=`
    <div class="show-head"><button id="sc-back" class="secondary">\u2190 All scenes</button></div>
    <label class="field">Name <input id="sc-name" value="${Da(e.name)}"></label>
    <div class="row">${s?'<span class="ok">The normal look</span><button id="sc-stop" class="secondary">Use one effect instead</button>':'<button id="sc-use">Make it the normal look</button>'}</div>
    <p class="hint">The 3D view shows this scene while you edit it. Tracks lower in the list win where they share a
      prop; props in no track stay dark.</p>
    <div id="sc-tracks"></div>
    <div class="row"><button id="sc-add">+ Add track</button><button id="sc-dup" class="secondary">Duplicate scene</button></div>`;let r=()=>Mr(i,t);i.querySelector("#sc-back").onclick=()=>{vs=null,r()};let a=i.querySelector("#sc-name");a.onchange=()=>{e.name=a.value.trim()||"Scene",t.save()},i.querySelector("#sc-use")?.addEventListener("click",async()=>{await t.useScene(e.id),r()}),i.querySelector("#sc-stop")?.addEventListener("click",async()=>{await t.useScene(null),r()}),i.querySelector("#sc-add").onclick=()=>{let l=e.tracks[e.tracks.length-1],c=Iu(l?{...l.look}:void 0);e.tracks.push(c),Ia.add(c.id),t.save(),r()},i.querySelector("#sc-dup").onclick=()=>{let l=Ym({...structuredClone(e),id:Le(),name:`${e.name} copy`});l.tracks.forEach(c=>{c.id=Le()}),Jm(n).push(l),t.save(),vs=l.id,r()};let o=i.querySelector("#sc-tracks");e.tracks.forEach((l,c)=>{let h=document.createElement("details");h.className="plant scene-track",h.open=Ia.has(l.id),h.ontoggle=()=>{h.open?Ia.add(l.id):Ia.delete(l.id)},h.innerHTML=`<summary class="title"><span class="name">Track ${c+1}</span><span class="sub" data-sum>${Zm(n,l)}</span></summary>
      <h3>Plays on</h3>
      <label class="check"><input type="checkbox" data-all ${l.targets.length===0?"checked":""}> All props</label>
      ${n.plants.map((y,p)=>`<label class="check"><input type="checkbox" data-plant="${y.id}" ${l.targets.includes(y.id)?"checked":""}>
        <span class="chip" style="background:${t.plantColor(p)}"></span>${Da(y.name)}</label>`).join("")}
      <h3>Animate</h3>
      <label class="check"><input type="radio" name="tog-${l.id}" value="0" ${l.together?"":"checked"}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog-${l.id}" value="1" ${l.together?"checked":""}> All as one prop</label>
      <label class="check"><input type="checkbox" data-mute ${l.muted?"checked":""}> Mute</label>
      <div data-look></div>
      <div class="row">
        <button data-up ${c===0?"disabled":""}>Move up</button>
        <button data-down ${c===e.tracks.length-1?"disabled":""}>Move down</button>
        <button data-del class="danger">Delete track</button>
      </div>`;let u=()=>{h.querySelector("[data-sum]").innerHTML=Zm(n,l)},d=(y,p=!1)=>{y(),t.save(),p?r():u()};h.querySelector("[data-all]").onchange=()=>d(()=>{l.targets=[]},!0),h.querySelectorAll("[data-plant]").forEach(y=>y.onchange=()=>d(()=>{let p=y.dataset.plant;l.targets=y.checked?[...l.targets,p]:l.targets.filter(g=>g!==p)},!0)),h.querySelectorAll(`[name="tog-${l.id}"]`).forEach(y=>y.onchange=()=>d(()=>{l.together=y.value==="1"})),h.querySelector("[data-mute]").onchange=y=>d(()=>{l.muted=y.target.checked}),lc(h.querySelector("[data-look]"),l.look,{edit:d});let f=y=>d(()=>{let p=e.tracks;[p[c],p[c+y]]=[p[c+y],p[c]]},!0);h.querySelector("[data-up]").onclick=()=>f(-1),h.querySelector("[data-down]").onclick=()=>f(1),h.querySelector("[data-del]").onclick=()=>{confirm(`Delete track ${c+1}?`)&&d(()=>{e.tracks.splice(c,1)},!0)},o.appendChild(h)}),e.tracks.length||(o.innerHTML='<p class="hint">No tracks: every prop stays dark. Add one.</p>')}var _r=null;function Km(i,t,e,n){let s=JSON.stringify(i)+t.plants.length;if(!_r||_r.key!==s||_r.layout!==e){let a=tc(jm(i),t.plants,xi,bM,e.groupFrame),o=dc(a,e,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone),l=new Map;a.forEach((c,h)=>{let u=o.seg[h];u&&l.set(c,{...u,str:o.texts[u.text-1]})}),_r={key:s,layout:e,segs:a,texts:l}}let r=n%(La*1e3);return[...yr(_r.segs,r).values()].map(a=>{let o=_r.texts.get(a);return{zone:a.zone,fx:a.fx,pal:a.pal,bri:a.bri,scl:a.scl,rate:a.rate,c1:a.c1,c2:a.c2,mode:a.mode,group:a.group,ms:n-a.p0,dir:a.dir,text:o?{text:o.str,box:o.box,target:o.target}:null}})}var SM=["not found (guessed)","between neighbours","one view + LiDAR","scanned or set by hand"],wM=[.005,.01,.02,.05,.1],gc=class{constructor(t,e,n,s){this.host=t;this.plant=e;this.box=n;this.ended=s;t.view.onClick=(a,o)=>this.pick(a,o),document.addEventListener("keydown",this.keys,!0),this.timer=window.setInterval(()=>this.light(),800),this.before=t.view.saveView(),t.view.setFocus(e.id),this.render();let r=e.rotation*Math.PI/180;t.view.frameOn(this.placed().map(a=>a.yard),[Math.sin(r),Math.cos(r)])}sel=-1;step=.02;undo=[];anchor=-1;timer=0;stopped=!1;alone=!0;before;stop(){this.stopped||(this.stopped=!0,this.host.view.onClick&&(this.host.view.onClick=void 0),this.host.view.setMarker(null),this.host.view.setMarker(null,1),this.host.view.setFocus(null),this.host.view.flyTo(this.before),document.removeEventListener("keydown",this.keys,!0),clearInterval(this.timer),this.box.innerHTML="",this.ended())}alive(){let t=this.box.isConnected&&this.box.offsetParent!==null&&this.host.data().plants.includes(this.plant)&&!!this.plant.map;return t||this.stop(),t}placed(){return this.host.layout().placed.filter(t=>t.plantID===this.plant.id)}pick(t,e){if(!this.alive())return;let n=this.placed(),s=this.host.view.nearest(n.map(r=>r.yard),t,e);s>=0&&this.select(n[s].ledIndex)}select(t){let e=this.plant.map.leds.length;this.sel=(t%e+e)%e,this.render(),this.mark(),this.light()}mark(){let t=this.placed(),e=t.find(s=>s.ledIndex===this.sel),n=t.find(s=>s.ledIndex===this.anchor);this.host.view.setMarker(e?e.yard:null),this.host.view.setMarker(n&&this.anchor!==this.sel?n.yard:null,1)}run(){return this.anchor<0||this.sel<0||Math.abs(this.sel-this.anchor)<2?null:{lo:Math.min(this.sel,this.anchor),hi:Math.max(this.sel,this.anchor)}}straighten(){let t=this.run(),e=this.plant.map?.leds;if(!t||!e)return;let n=e[t.lo],s=e[t.hi],r=[],a=o=>Math.round(o*1e4)/1e4;for(let o=t.lo+1;o<t.hi;o++){let l=(o-t.lo)/(t.hi-t.lo);r.push({i:o,led:{...e[o]}}),e[o]={...e[o],x:a(n.x+(s.x-n.x)*l),y:a(n.y+(s.y-n.y)*l),z:a(n.z+(s.z-n.z)*l),quality:3,rescan:null}}this.undo.push(r),this.host.changed(),this.render(),this.mark()}light(){if(!this.alive()||this.sel<0)return;let t=this.placed().find(r=>r.ledIndex===this.sel),e=t&&this.host.layout().controllers.find(r=>r.id===t.controllerID);if(!t||!e)return;let n=new Uint8Array(e.geo.length*3),s=this.run();if(s)for(let r of this.placed())r.controllerID!==e.id||r.ledIndex<s.lo||r.ledIndex>s.hi||(r.ledIndex===s.lo||r.ledIndex===s.hi?n.fill(255,r.index*3,r.index*3+3):n[r.index*3+2]=60);n.fill(255,t.index*3,t.index*3+3),fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:n,headers:{"Content-Type":"application/octet-stream","X-Controllers":`${e.id}:${e.geo.length}`}}).catch(()=>{})}move(t,e,n){let s=this.plant.map?.leds[this.sel];if(!s)return;let r=this.plant.rotation*Math.PI/180,a=Math.cos(r),o=Math.sin(r);this.set({x:s.x+t*a-n*o,y:s.y+e,z:s.z+t*o+n*a})}set(t){let e=this.plant.map?.leds,n=e?.[this.sel];if(!e||!n)return;this.undo.push([{i:this.sel,led:{...n}}]);let s=r=>Math.round(r*1e4)/1e4;e[this.sel]={...n,x:s(t.x??n.x),y:s(t.y??n.y),z:s(t.z??n.z),quality:3,rescan:null},this.host.changed(),this.mark(),this.refreshValues()}nudge(t){let{right:e,toward:n}=this.host.view.viewAxes(),s=this.step;if(t==="up")this.move(0,s,0);else if(t==="down")this.move(0,-s,0);else{let[r,a]=t==="left"||t==="right"?e:n,o=t==="right"||t==="closer"?s:-s;this.move(r*o,0,a*o)}}keys=t=>{if(this.stopped||!this.alive())return;let e=t.target.tagName;if(e==="INPUT"||e==="SELECT"||e==="TEXTAREA")return;let n=this.plant.map.leds.length,s=!0;t.key==="["?this.select(this.sel<0?n-1:this.sel-1):t.key==="]"?this.select(this.sel+1):t.altKey&&this.sel>=0&&t.key==="ArrowLeft"?this.nudge("left"):t.altKey&&this.sel>=0&&t.key==="ArrowRight"?this.nudge("right"):t.altKey&&this.sel>=0&&t.key==="ArrowUp"?this.nudge(t.shiftKey?"further":"up"):t.altKey&&this.sel>=0&&t.key==="ArrowDown"?this.nudge(t.shiftKey?"closer":"down"):(t.metaKey||t.ctrlKey)&&t.key==="z"?this.undoLast():s=!1,s&&(t.preventDefault(),t.stopPropagation())};undoLast(){let t=this.undo.pop(),e=this.plant.map?.leds;if(!t||!e)return;for(let s of t)s.i<e.length&&(e[s.i]=s.led);this.host.changed();let n=t[0]?.i??this.sel;t.length===1&&n!==this.sel?this.select(n):(this.render(),this.mark())}refreshValues(){let t=this.plant.map?.leds[this.sel];if(!t)return;for(let s of["x","y","z"]){let r=this.box.querySelector(`[data-v="${s}"]`);r&&document.activeElement!==r&&(r.value=t[s].toFixed(3))}let e=this.box.querySelector("[data-q]");e&&(e.textContent=SM[t.quality]??"");let n=this.box.querySelector("[data-undo]");n&&(n.disabled=!this.undo.length)}render(){let t=this.plant.map,e=t.leds[this.sel],n=(r,a,o)=>`<button data-n="${r}" title="${o}">${a}</button>`;this.box.innerHTML=`<div class="ledit">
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
      <label class="field">Step <select data-step>${wM.map(r=>`<option value="${r}" ${r===this.step?"selected":""}>${r*100} cm</option>`).join("")}</select></label>
      <div class="grid">${["x","y","z"].map(r=>`<label>${r.toUpperCase()} (m, prop) <input data-v="${r}" type="number" step="0.005"></label>`).join("")}</div>
      <h4>Straight run</h4>
      ${this.anchor<0?`<p class="hint">For a straight section: put each end in the right place, mark one end, select the other, then straighten.</p>
        <div class="row"><button data-anchor>Mark LED ${this.sel+1} as one end</button></div>`:`
        <p class="hint">One end: LED ${this.anchor+1} (cyan ring). ${this.run()?`Other end: LED ${this.sel+1}.`:"Now select the other end (click it, or use \u2039 \u203A)."}</p>
        <div class="row">${this.run()?`<button data-straighten>Straighten the ${this.run().hi-this.run().lo-1} LEDs between</button>`:""}
          <button data-anchor-clear>Clear the end</button></div>`}`:""}
      <div class="row"><button data-undo title="Undo (Ctrl/\u2318+Z)">Undo</button><button data-done>Done</button></div>
      <p class="hint">Keys: [ and ] previous / next LED; Alt+arrows move it; Alt+Shift+\u2191/\u2193 further / closer.
        Moved LEDs count as good (green), so a partial scan in the app leaves them alone.</p></div>`;let s=r=>this.box.querySelector(r);if(s("[data-done]").onclick=()=>this.stop(),s("[data-alone]").onchange=r=>{this.alone=r.target.checked,this.host.view.setFocus(this.alone?this.plant.id:null),this.render()},s("[data-undo]").onclick=()=>this.undoLast(),e){s("[data-prev]").onclick=()=>this.select(this.sel-1),s("[data-next]").onclick=()=>this.select(this.sel+1);let r=s("[data-goto]");r.onchange=()=>{let a=Math.round(Number(r.value));a>=1&&a<=t.leds.length&&this.select(a-1)},this.box.querySelectorAll("[data-n]").forEach(a=>a.onclick=()=>this.nudge(a.dataset.n)),s("[data-anchor]")?.addEventListener("click",()=>{this.anchor=this.sel,this.render(),this.mark()}),s("[data-anchor-clear]")?.addEventListener("click",()=>{this.anchor=-1,this.render(),this.mark(),this.light()}),s("[data-straighten]")?.addEventListener("click",()=>this.straighten()),s("[data-step]").onchange=a=>{this.step=Number(a.target.value)},this.box.querySelectorAll("[data-v]").forEach(a=>{a.addEventListener("wheel",o=>{document.activeElement===a&&o.preventDefault()},{passive:!1}),a.onchange=()=>{let o=Number(a.value),l=a.dataset.v,c=this.plant.map?.leds[this.sel];if(!(!Number.isFinite(o)||!c)){if(Math.abs(o-c[l])>.5&&!confirm(`Move LED ${this.sel+1} by ${(o-c[l]).toFixed(2)} m along ${l.toUpperCase()}?`)){a.value=c[l].toFixed(3);return}this.set({[l]:o})}}})}this.refreshValues()}};var Ua=(i,t)=>Number((Math.round(i/t)*t).toFixed(t<1?2:0)),Qm=i=>{let t=((i+180)%360+360)%360-180;return t===-180&&(t=180),t},EM=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),TM=()=>matchMedia("(pointer: coarse)").matches,yc=class{constructor(t,e,n){this.host=t;this.button=e;this.hint=n;e.onclick=()=>this.set(!this.active);let s=t.view;s.onDragStart=a=>this.start(a),s.onDragMove=(a,o)=>this.move(a,o),s.onDragEnd=()=>this.end();let r=s.renderer.domElement;r.addEventListener("pointermove",a=>{!this.active||this.drag||a.buttons||(r.style.cursor=this.pick(a.clientX,a.clientY)?"grab":"")}),window.addEventListener("keydown",a=>{!this.active||!(a.metaKey||a.ctrlKey)||a.key.toLowerCase()!=="z"||a.shiftKey||a.target?.closest?.("input, textarea, select")||(a.preventDefault(),this.undoLast())})}active=!1;undo=[];drag=null;last=null;frame=0;reset(){this.drag=null,this.last=null,this.mark(),this.showHint()}set(t){t!==this.active&&(this.active=t,this.button.classList.toggle("active",t),this.button.setAttribute("aria-pressed",String(t)),t?this.host.started():(this.host.view.setMarker(null,1),this.host.view.renderer.domElement.style.cursor="",this.last=null),this.showHint())}pick(t,e){let n=this.host.data(),s=this.host.layout(),r=this.host.view,a=r.nearest(s.placed.map(c=>c.yard),t,e,18);if(a>=0)return n.plants.find(c=>c.id===s.placed[a].plantID)??null;let o=null,l=1/0;for(let c of n.plants){if(!c.map)continue;let h=r.groundAt(t,e,c.y);if(!h)continue;let u=Math.hypot(h.x-c.x,h.z-c.z);u<=Math.max(c.map.radius,.25)+.1&&u<l&&(o=c,l=u)}return o}start(t){if(!this.active||t.pointerType==="mouse"&&t.button!==0)return!1;let e=this.pick(t.clientX,t.clientY);return e?(this.drag={p:e,start:{id:e.id,x:e.x,y:e.y,z:e.z,rotation:e.rotation},mode:"ground",grab:new U,off:new U,x0:0,rot0:0,twist0:0},this.regrab(this.modeOf(t),t.clientX,t.clientY),this.host.view.renderer.domElement.style.cursor="grabbing",this.last=e,this.mark(),this.showHint(),!0):!1}modeOf(t){return t.altKey?"turn":t.shiftKey?"height":"ground"}regrab(t,e,n,s=0){let r=this.drag,a=r.p,o=this.host.view;r.mode=t,r.x0=e,r.rot0=a.rotation,r.twist0=s;let l=new U(a.x,a.y,a.z),c=t==="height"?o.uprightAt(e,n,l):o.groundAt(e,n,a.y);r.grab.copy(c??l),r.off.copy(l).sub(r.grab)}move(t,e){let n=this.drag;if(!n)return;let s=n.p,r=this.host.view,a=[...e.values()];if(a.length>=2){let o=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)*180/Math.PI;n.mode!=="twist"&&this.regrab("twist",t.clientX,t.clientY,o),s.rotation=Qm(Ua(n.rot0-(o-n.twist0),1))}else{let o=this.modeOf(t);if(o!==n.mode&&this.regrab(o,t.clientX,t.clientY),o==="turn")s.rotation=Qm(Ua(n.rot0-(t.clientX-n.x0)*.5,1));else if(o==="height"){let l=r.uprightAt(t.clientX,t.clientY,new U(s.x,s.y,s.z));l&&(s.y=Ua(Math.max(-2,l.y+n.off.y),.01))}else{let l=r.groundAt(t.clientX,t.clientY,s.y);l&&(s.x=Ua(l.x+n.off.x,.01),s.z=Ua(l.z+n.off.z,.01))}}this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.host.moved(),this.mark(),this.showHint()}))}end(){let t=this.drag;if(!t)return;this.drag=null,this.host.view.renderer.domElement.style.cursor="grab";let e=t.p,n=t.start;(e.x!==n.x||e.y!==n.y||e.z!==n.z||e.rotation!==n.rotation)&&(this.undo.push(n),this.undo.length>50&&this.undo.shift(),this.host.done()),this.mark(),this.showHint()}undoLast(){let t=this.undo.pop();if(!t)return;let e=this.host.data().plants.find(n=>n.id===t.id);e&&(e.x=t.x,e.y=t.y,e.z=t.z,e.rotation=t.rotation,this.last=e),this.host.moved(),this.host.done(),this.mark(),this.showHint()}mark(){let t=this.last;this.host.view.setMarker(t&&this.active?[t.x,t.y,t.z]:null,1)}showHint(){let t=this.hint;if(t.hidden=!this.active,!this.active)return;let e=this.drag?.p??this.last,n=e?`<b>${EM(e.name)}</b>: X ${e.x.toFixed(2)}, Y ${e.y.toFixed(2)}, Z ${e.z.toFixed(2)} m, turned ${e.rotation.toFixed(0)}\xB0`:"",s=TM()?"Drag a prop by its lights or its ring; put a second finger down to turn it.":"Drag a prop by its lights or its ring. <b>Shift</b>-drag: up and down \xB7 <b>Alt</b>-drag: turn \xB7 <b>\u2318/Ctrl+Z</b>: undo. Drag empty space to look around.";t.innerHTML=`<div>${n||s}</div>${n?`<div class="sub">${s}</div>`:""}
      <div class="row"><button data-undo class="secondary" ${this.undo.length?"":"disabled"}>Undo</button><button data-done>Done</button></div>`,t.querySelector("[data-undo]").onclick=()=>this.undoLast(),t.querySelector("[data-done]").onclick=()=>this.set(!1)}};var Xn=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Uu=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",AM=[1,2,3,4,5,6,0],CM=i=>new Date(i).toLocaleString(void 0,{weekday:"short",hour:"numeric",minute:"2-digit"}),ku=i=>{let t=Math.max(0,Math.round(i/1e3));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},xc=null;function vc(i){return i.schedule||(i.schedule=ad(Uu())),i.schedule}function Nu(i,t){let e=t.data(),n=e.schedule,s=ec(e),r=Hi(e),a=()=>Nu(i,t),o=()=>{let h=vc(e);h.timeZone=Uu(),t.changed()};i.innerHTML=`
    <div class="sched-status" data-status></div>
    <label class="toggle"><input type="checkbox" data-master ${n?.enabled!==!1?"checked":""}> Run schedules</label>
    <p class="hint">During a schedule's times the server plays its shows and scenes on the real lights, one after
      another, looping until the end time. A scene on its own shows for the whole time. The music plays on a Home Assistant speaker if one is set up (Settings \u2192 Music on
      speakers); otherwise lights only. Times are in ${Xn(n?.timeZone??Uu())}.
      If schedules overlap, the first one in the list wins.</p>
    <div data-list></div>
    <button data-add>+ Add schedule</button>`,i.querySelector("[data-master]").onchange=h=>{vc(e).enabled=h.target.checked,o()},i.querySelector("[data-add]").onclick=()=>{let h=vc(e);h.items.push({id:Le(),name:`Schedule ${h.items.length+1}`,enabled:!0,days:[0,1,2,3,4,5,6],start:"18:30",end:"22:00",shows:s.slice(0,1).map(u=>u.id),after:"off"}),o(),a()};let l=i.querySelector("[data-list]");for(let h of n?.items??[])l.appendChild(c(h));n?.items.length||(l.innerHTML='<p class="hint">No schedules yet.</p>'),bc(i);function c(h){let u=document.createElement("div");u.className="sched",u.innerHTML=`
      <div class="row head"><input data-name value="${Xn(h.name)}">
        <label class="check"><input type="checkbox" data-on ${h.enabled?"checked":""}> On</label></div>
      <div class="days">${AM.map(p=>`<button data-day="${p}" class="${h.days.includes(p)?"active":""}">${Ic[p]}</button>`).join("")}</div>
      <div class="row times"><label>From <input data-start type="time" value="${h.start}"></label>
        <label>To <input data-end type="time" value="${h.end}"></label>
        <span class="sub" data-overnight>${h.end<=h.start?"ends the next morning":""}</span></div>
      <h3>Shows and scenes, in order</h3>
      <div class="sched-shows">${h.shows.map((p,g)=>{let m=s.find(v=>v.id===p),_=m?void 0:r.find(v=>v.id===p),x=m?ku(m.duration*1e3):_?h.shows.length===1?"scene \xB7 the whole time":`scene \xB7 ${h.sceneMinutes??10} min`:"";return`<div class="sched-show" data-k="${g}"><span>${g+1}. ${m?Xn(m.name):_?Xn(_.name):"<i>deleted</i>"}</span>
          <span class="sub">${x}</span>
          <button data-up title="Earlier" ${g===0?"disabled":""}>\u2191</button><button data-down title="Later" ${g===h.shows.length-1?"disabled":""}>\u2193</button>
          <button data-remove title="Remove">\u2715</button></div>`}).join("")||'<p class="hint">Nothing yet.</p>'}</div>
      <div class="row"><select data-addshow><option value="">+ Add a show or scene\u2026</option>
        ${s.length?`<optgroup label="Shows">${s.map(p=>`<option value="${p.id}">${Xn(p.name)}</option>`).join("")}</optgroup>`:""}
        ${r.length?`<optgroup label="Scenes">${r.map(p=>`<option value="${p.id}">${Xn(p.name)}</option>`).join("")}</optgroup>`:""}
      </select></div>
      ${h.shows.length>1&&h.shows.some(p=>r.some(g=>g.id===p))?`<label class="field">Each scene shows for (minutes)
        <input data-scenemin type="number" min="0.5" max="1440" step="0.5" value="${h.sceneMinutes??10}"></label>`:""}
      <label class="field">When it ends <select data-after>
        <option value="off" ${h.after==="off"?"selected":""}>All lights off</option>
        <option value="look" ${h.after==="look"?"selected":""}>Back to the normal look</option></select></label>
      <div class="row"><button data-delete class="danger">Delete schedule</button></div>`;let d=p=>u.querySelector(p);d("[data-name]").oninput=p=>{h.name=p.target.value,o()},d("[data-on]").onchange=p=>{h.enabled=p.target.checked,o()},u.querySelectorAll("[data-day]").forEach(p=>p.onclick=()=>{let g=Number(p.dataset.day);h.days=h.days.includes(g)?h.days.filter(m=>m!==g):[...h.days,g].sort(),p.classList.toggle("active",h.days.includes(g)),o()});let f=()=>{d("[data-overnight]").textContent=h.end<=h.start?"ends the next morning":"",o()};d("[data-start]").onchange=p=>{h.start=p.target.value||h.start,f()},d("[data-end]").onchange=p=>{h.end=p.target.value||h.end,f()},u.querySelectorAll(".sched-show").forEach(p=>{let g=Number(p.dataset.k),m=_=>{[h.shows[g],h.shows[_]]=[h.shows[_],h.shows[g]],o(),a()};p.querySelector("[data-up]").onclick=()=>m(g-1),p.querySelector("[data-down]").onclick=()=>m(g+1),p.querySelector("[data-remove]").onclick=()=>{h.shows.splice(g,1),o(),a()}}),d("[data-addshow]").onchange=p=>{let g=p.target.value;g&&(h.shows.push(g),o(),a())};let y=u.querySelector("[data-scenemin]");return y&&(y.onchange=()=>{let p=Number(y.value);p>0&&(h.sceneMinutes=p,o(),a())}),d("[data-after]").onchange=p=>{h.after=p.target.value,o()},d("[data-delete]").onclick=()=>{if(!confirm(`Delete ${h.name}?`))return;let p=vc(e);p.items=p.items.filter(g=>g!==h),o(),a()},u}}function bc(i){let t=i.querySelector("[data-status]");if(!t)return;let e=xc;if(!e){t.innerHTML="";return}let n;e.enabled?e.active&&e.show?n=`<b>Now: ${Xn(e.active.name)}</b> \u2013 playing \u201C${Xn(e.show.name)}\u201D (${ku(Date.now()-e.show.startedAt)} of ${ku(e.show.endsAt-e.show.startedAt)})
      <button data-pause class="secondary">Stop until this one ends</button>`:e.pausedUntilEnd?n='<b>Stopped</b> until the current schedule\u2019s end time. <button data-resume class="secondary">Start again</button>':n=e.next?`Nothing scheduled right now. Next: <b>${Xn(e.next.name)}</b>, ${CM(e.next.at)}.`:"Nothing scheduled in the next week.":n="<b>Schedules are off.</b>",e.message&&(n+=`<div class="warn">${Xn(e.message)}</div>`),t.innerHTML=n,t.querySelector("[data-pause]")?.addEventListener("click",async()=>{xc=await rn.schedulePause(),bc(i)}),t.querySelector("[data-resume]")?.addEventListener("click",async()=>{xc=await rn.scheduleResume(),bc(i)})}function tg(i){let t=async()=>{try{xc=await rn.scheduleStatus(),bc(i)}catch{}setTimeout(t,3e3)};t()}var be=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),RM=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),en=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",headers:{"Content-Type":"application/json"},...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},eg=0;async function ng(i,t){i.innerHTML='<p class="hint">Loading\u2026</p>';let e;try{e=await en("/api/settings")}catch(p){i.innerHTML=`<p class="hint">${be(String(p))}</p>`;return}let n=t(),s=n.plants.filter(p=>p.shape?.kind==="panel").map(p=>p.id),r=e.messages.plants.length?e.messages.plants:[];i.innerHTML=`
    <h2>Backup &amp; restore</h2>
    <p class="hint">One file with everything the server keeps: the project (props, scans, shows, schedules), these
      settings, the yard scan, music, videos and firmware files. It includes the WiFi and MQTT passwords, so keep it
      somewhere safe. Restoring replaces the project and settings on this server and adds the files; every app and
      browser picks it up straight away.</p>
    <div class="row"><a class="button-like" href="/api/backup" data-backup download>Download backup</a>
      <label class="button-like">Restore from a backup\u2026<input type="file" accept=".gz,.tgz,application/gzip" data-restore hidden></label></div>
    <p class="hint" data-restore-status></p>

    <h2>LED pictures from scans</h2>
    <p class="hint">Small pictures of the spots the scanner considered, sent by the phone apps when a scan is saved
      with \u201CSave LED pictures\u201D on (scan settings). For training a better LED detector. The download has each scan's
      data and a picture sheet: spots that were the LED in green, the rest in red. Not part of backups.</p>
    <div class="row"><a class="button-like" href="/api/scan/spots/download" data-spots-dl download>Download LED pictures</a>
      <span class="hint" data-spots-count></span></div>

    <h2>Firmware builds</h2>
    <p class="hint">Baked into firmware built here (Devices \u2192 Build firmware), so new controllers join your WiFi on
      their own and say hello to this server. Kept on the server only (and inside the firmware files it builds).</p>
    <div class="grid2">
      <label class="field">WiFi name <input data-b="wifiSsid" autocomplete="off" value="${be(e.build.wifiSsid)}"></label>
      <label class="field">WiFi password <input data-b="wifiPassword" type="password" autocomplete="new-password" placeholder="${e.build.wifiPasswordSet?"(unchanged)":""}"></label>
    </div>
    <label class="field">This server's address, as the controllers reach it
      <input data-b="serverUrl" placeholder="http://192.168.1.20:8080" value="${be(e.build.serverUrl||(/^(localhost|127\.)/.test(location.hostname)?"":location.origin))}"></label>
    <p class="hint">Your Mac's network address, not localhost (System Settings \u2192 Wi-Fi \u2192 Details). Leave empty to skip the hello.</p>
    <div class="row"><button data-save-build>Save</button> <span class="sub" data-build-status></span></div>

    <h2>Music on speakers</h2>
    <p class="hint">Shows the server plays \u2013 schedules, and shows started from Home Assistant \u2013 play their music on a
      Home Assistant speaker (Sonos, Google/Nest, AirPlay\u2026). The speaker fetches the song from this server's address
      (Firmware builds, above), and the lights follow where the speaker says the song is. Not for shows played from
      the app, which plays the music itself.</p>
    <label class="toggle"><input type="checkbox" data-u="enabled" ${e.music.enabled?"checked":""}> Play the music on a speaker</label>
    <div class="grid2" data-ha-login>
      <label class="field">Home Assistant address <input data-u="haUrl" placeholder="http://homeassistant.local:8123" value="${be(e.music.haUrl)}"></label>
      <label class="field">Long-lived access token <input data-u="token" type="password" autocomplete="new-password" placeholder="${e.music.tokenSet?"(unchanged)":"Profile \u2192 Security \u2192 Create token"}"></label>
    </div>
    <div class="grid2">
      <label class="field">Speaker <select data-u="entity"><option value="${be(e.music.entity)}">${be(e.music.entity||"(loading\u2026)")}</option></select></label>
      <label class="field">Volume <select data-u="volume">${[-1,10,20,30,40,50,60,70,80,90,100].map(p=>`<option value="${p}" ${p===e.music.volume?"selected":""}>${p<0?"Leave as it is":p+"%"}</option>`).join("")}</select></label>
    </div>
    <label class="slider">Lights delay for this speaker: <span data-delayv>${e.music.delayMs}</span> ms
      <input data-u="delayMs" type="range" min="-1000" max="2000" step="10" value="${e.music.delayMs}"></label>
    <p class="hint">If the lights are ahead of the music, move it right; behind, left. Each show's own Lights delay
      adds to this.</p>
    <div class="row"><button data-save-music>Save</button> <span class="sub" data-music-status></span></div>
    <div class="grid2">
      <label class="field">Try it with <select data-test-show>${ec(n).filter(p=>p.audioFile).map(p=>`<option value="${be(p.id)}">${be(p.name)}</option>`).join("")||'<option value="">(no shows with music)</option>'}</select></label>
      <div class="row" style="align-self:end"><button data-test-music class="secondary">Play</button><button data-stop-music class="secondary">Stop</button></div>
    </div>

    <h2>AI (Create with AI)</h2>
    <p class="hint">The show editor's <i>Create with AI</i> asks Claude to light a show to its music. It needs an Anthropic API
      key (console.anthropic.com \u2192 API keys); each show costs a few cents to some tens of cents of API use. The key
      stays on this server.</p>
    <div class="grid2">
      <label class="field">API key <input data-ai="key" type="password" autocomplete="new-password" placeholder="${e.ai?.keySet?"(unchanged)":"sk-ant-\u2026"}"></label>
      <label class="field">Model <input data-ai="model" placeholder="(automatic: the newest Sonnet)" value="${be(e.ai?.model??"")}"></label>
    </div>
    <div class="row"><button data-save-ai>Save</button>${e.ai?.keySet?'<button data-clear-ai class="secondary">Remove the key</button>':""} <span class="sub" data-ai-status>${e.ai?.keySet?"A key is set.":""}</span></div>

    <h2>Home Assistant</h2>
    <p class="hint">With MQTT, ESPectacle appears in Home Assistant by itself (MQTT discovery): a Lights light (on/off, brightness,
      effect, colour) for everything, a light for each prop (the first 30 with LEDs; firmware 1.16+) that gives it its own
      look until the main look changes again (effect <i>Same as all lights</i> puts it back), a Show picker, a Schedules switch,
      a Message box, a Stop button and a Now-playing sensor.
      Use your broker, e.g. the Mosquitto add-on, and its login.</p>
    <label class="toggle"><input type="checkbox" data-k="enabled" ${e.mqtt.enabled?"checked":""}> Connect to MQTT</label>
    <div class="grid2">
      <label class="field">Broker <input data-k="host" placeholder="homeassistant.local" value="${be(e.mqtt.host)}"></label>
      <label class="field">Port <input data-k="port" type="number" value="${e.mqtt.port}"></label>
      <label class="field">Username <input data-k="username" autocomplete="off" value="${be(e.mqtt.username)}"></label>
      <label class="field">Password <input data-k="password" type="password" autocomplete="new-password" placeholder="${e.mqtt.passwordSet?"(unchanged)":""}"></label>
      <label class="field">Discovery prefix <input data-k="prefix" value="${be(e.mqtt.prefix)}"></label>
    </div>
    <div class="row"><button data-save-mqtt>Save</button> <span class="sub" data-mqtt-status>${be(e.mqttStatus??"")}</span></div>

    <h2>Messages</h2>
    <p class="hint">A message (from Home Assistant, or below) scrolls over everything on these props \u2013 even with the lights
      off \u2013 then they go back to what they were doing. None ticked: every prop. Needs firmware 1.9.</p>
    <div class="msg-plants">${n.plants.map(p=>`<label class="check"><input type="checkbox" data-plant="${p.id}" ${r.includes(p.id)?"checked":""}> ${be(p.name)}${s.includes(p.id)?' <span class="sub">panel</span>':""}</label>`).join("")||'<p class="hint">No props yet.</p>'}</div>
    <div class="grid2">
      <label class="field">Show for (seconds) <input data-m="seconds" type="number" min="1" max="3600" value="${e.messages.seconds}"></label>
      <label class="field">Colour <input data-m="color" type="color" value="${RM(e.messages.color)}"></label>
      <label class="field">Text size <input data-m="scale" type="range" min="0" max="255" value="${e.messages.scale}"></label>
      <label class="field">Font <select data-m="font"><option value="0">Bold</option><option value="1"${e.messages.font===1?" selected":""}>Thin</option></select></label>
    </div>
    <div class="row"><input data-test placeholder="Test message" value="Hello from ESPectacle"><button data-send>Send</button><button data-clear class="secondary">Clear</button></div>

    <h2>REST (rest_command)</h2>
    <p class="hint">Or call the server from Home Assistant scripts. Put the server password in secrets.yaml.</p>
    <pre class="code">rest_command:
  espectacle_message:
    url: "${be(location.origin)}/api/ha/message"
    method: post
    headers: { Authorization: !secret espectacle_bearer }   # "Bearer &lt;password&gt;"
    content_type: application/json
    payload: '{"text": "{{ text }}", "seconds": {{ seconds | default(30) }}}'
  espectacle_look:
    url: "${be(location.origin)}/api/ha/look"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"on": true, "effect": "{{ effect }}"}'
  espectacle_show:
    url: "${be(location.origin)}/api/ha/show"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"show": "{{ show }}"}'</pre>
    <p class="hint">Also: <code>POST /api/ha/show/stop</code>, <code>POST /api/ha/schedules {"enabled": false}</code>,
      <code>DELETE /api/ha/message</code>, <code>GET /api/ha/state</code>. Look fields: on, bri (0\u2013255), effect (name),
      rgb [r,g,b], pal, spd, scl, text, target. One prop: <code>POST /api/ha/prop {"prop": "Wreath", "on": false}</code>
      (the same fields, bri as a share of the main brightness, no text or video effects; <code>"follow": true</code> puts it
      back on the main look); <code>POST /api/ha/props/follow</code> puts every prop back.</p>`;let a=p=>i.querySelector(p),o=a("[data-mqtt-status]");fetch("/api/scan/spots",{credentials:"same-origin"}).then(p=>p.ok?p.json():null).then(p=>{p&&(a("[data-spots-count]").textContent=p.scans?`${p.scans} scan${p.scans===1?"":"s"}, ${p.samples} spots (${p.real} were the LED)`:"None yet.",p.scans||(a("[data-spots-dl]").hidden=!0))}).catch(()=>{}),a("[data-restore]").onchange=p=>{let g=p.target,m=g.files?.[0];if(g.value="",!m||!confirm(`Restore ${m.name}?

This replaces the project and settings on this server with the ones in the backup. Download a backup of the current state first if you might want it back.`))return;let _=a("[data-restore-status]"),x=new XMLHttpRequest;x.open("POST","/api/restore"),x.withCredentials=!0,x.setRequestHeader("Content-Type","application/gzip"),x.upload.onprogress=v=>{v.lengthComputable&&(_.textContent=`Uploading\u2026 ${Math.round(v.loaded/v.total*100)}%`)},x.upload.onload=()=>{_.textContent="Restoring\u2026"},x.onload=()=>{let v={};try{v=JSON.parse(x.responseText)}catch{}_.textContent=x.status===200?`Restored ${v.restored?.join(", ")??"the backup"}.`:`Couldn't restore: ${v.error??x.status}`,x.status===200&&setTimeout(()=>location.reload(),1500)},x.onerror=()=>{_.textContent="Couldn't reach the server."},x.send(m)};let l=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",c=p=>a(`[data-u="${p}"]`),h=a("[data-music-status]"),u=async()=>{let p=c("entity"),g=p.value;try{let m=await en("/api/speakers");a("[data-ha-login]").hidden=m.addon,p.innerHTML='<option value="">(pick a speaker)</option>'+m.players.map(_=>`<option value="${be(_.entity)}">${be(_.name)} (${be(_.state)})</option>`).join(""),g&&!m.players.some(_=>_.entity===g)&&p.insertAdjacentHTML("beforeend",`<option value="${be(g)}">${be(g)} (not found)</option>`),p.value=g,m.error&&(e.music.enabled||e.music.haUrl||m.addon)&&(h.textContent=m.error)}catch(m){h.textContent=String(m.message)}};u(),c("delayMs").oninput=()=>{a("[data-delayv]").textContent=c("delayMs").value};let d=async()=>{await en("/api/settings",{method:"PUT",body:JSON.stringify({music:{enabled:c("enabled").checked,haUrl:c("haUrl").value.trim(),token:c("token").value,entity:c("entity").value,volume:Number(c("volume").value),delayMs:Number(c("delayMs").value)}})}),c("token").value&&(c("token").value="",c("token").placeholder="(unchanged)")},f=a("[data-ai-status]");a("[data-save-ai]").onclick=async()=>{try{await en("/api/settings",{method:"PUT",body:JSON.stringify({ai:{key:a('[data-ai="key"]').value.trim(),model:a('[data-ai="model"]').value.trim()}})}),a('[data-ai="key"]').value="",f.textContent="Saved."}catch(p){f.textContent=String(p.message)}},i.querySelector("[data-clear-ai]")?.addEventListener("click",async()=>{try{await en("/api/settings",{method:"PUT",body:JSON.stringify({ai:{key:"",clearKey:!0,model:a('[data-ai="model"]').value.trim()}})}),f.textContent="Key removed."}catch(p){f.textContent=String(p.message)}}),a("[data-save-music]").onclick=async()=>{try{await d(),h.textContent="Saved.",await u()}catch(p){h.textContent=String(p.message)}},a("[data-test-music]").onclick=async()=>{let p=a("[data-test-show]").value;if(p)try{await d(),h.textContent="Starting\u2026",await en("/api/ha/show",{method:"POST",body:JSON.stringify({show:p})});let g=await en("/api/schedule/status");h.textContent=g.message??"Playing."}catch(g){h.textContent=String(g.message)}},a("[data-stop-music]").onclick=()=>{en("/api/ha/show/stop",{method:"POST"}),h.textContent=""},a("[data-save-build]").onclick=async()=>{let p=m=>a(`[data-b="${m}"]`).value,g=a("[data-build-status]");try{await en("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,build:{wifiSsid:p("wifiSsid").trim(),wifiPassword:p("wifiPassword"),serverUrl:p("serverUrl").trim()}})}),g.textContent="Saved.",a('[data-b="wifiPassword"]').value=""}catch(m){g.textContent=String(m.message)}},a("[data-save-mqtt]").onclick=async()=>{let p=g=>a(`[data-k="${g}"]`);try{let g=await en("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,mqtt:{enabled:p("enabled").checked,host:p("host").value.trim(),port:Number(p("port").value)||1883,username:p("username").value,password:p("password").value,prefix:p("prefix").value.trim()||"homeassistant"}})});o.textContent=`Saved. ${g.mqttStatus??""}`,p("password").value=""}catch(g){o.textContent=String(g.message)}};let y=async()=>{let p=[...i.querySelectorAll("[data-plant]")].filter(m=>m.checked).map(m=>m.dataset.plant),g=m=>a(`[data-m="${m}"]`);await en("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,messages:{plants:p,seconds:Math.max(1,Number(g("seconds").value)||30),color:parseInt(g("color").value.slice(1),16),scale:Number(g("scale").value),font:Number(g("font").value)}})}).catch(()=>{})};i.querySelectorAll("[data-plant], [data-m]").forEach(p=>p.onchange=y),a("[data-send]").onclick=async()=>{await y(),await en("/api/ha/message",{method:"POST",body:JSON.stringify({text:a("[data-test]").value})}).catch(p=>alert(p.message))},a("[data-clear]").onclick=()=>{en("/api/ha/message",{method:"DELETE"})},clearInterval(eg),eg=window.setInterval(async()=>{if(!(i.hidden||!document.body.contains(o)))try{let p=await en("/api/settings");o.textContent?.startsWith("Saved")||(o.textContent=p.mqttStatus??"")}catch{}},5e3)}var Bt=i=>String(i).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),cn=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},PM=i=>`${Math.round(i/1024)} KB`,LM=i=>{let t=Math.floor(i/6e4);return t<60?`${t} min`:t<1440?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/1440)} d ${Math.floor(t/60)%24} h`},_c=0,Fu=new Map,zi=null,Ou=0,Dn=null,Mn={board:"",name:"",pin:"16",leds:"50"},ig=i=>{let t=i?.speaker;return t?{on:!0,bclk:t.bclk,lrc:t.lrc,din:t.din,vol:t.vol}:{on:!1,bclk:5,lrc:6,din:7,vol:60}},sg=[[800,"800 kHz (normal)"],[700,"700 kHz"],[650,"650 kHz (some curtain lights)"],[400,"400 kHz (old WS2811)"]],Yn=null,Mc="",IM=(()=>{let i=["GRB","RGB","BRG","RBG","GBR","BGR","GRBW","RGBW"],t=e=>e.length<=1?[e]:[...e].flatMap((n,s)=>t(e.slice(0,s)+e.slice(s+1)).map(r=>n+r));return i.concat(t("RGBW").filter(e=>!i.includes(e)))})(),Bu=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)],DM=null,UM=()=>DM??=import(location.origin+"/espweb/install-button.js");function rg(i){clearTimeout(_c);let t=async()=>{if(i.hidden)return;try{e=await cn("/api/devices"),Yn||s(e)}catch(f){i.querySelector("[data-error]").textContent=String(f.message)}let d=i.querySelector(".ota-progress");_c=window.setTimeout(t,d?1e3:5e3)},e=null,n=()=>{e&&s(e,!0)};i.innerHTML='<p class="hint" data-error>Loading\u2026</p>',cn("/api/builds/boards").then(d=>{Dn=d,!Mn.board&&d?.boards[0]&&(Mn.board=d.boards[0].id)}).catch(()=>{}).finally(()=>t());function s({devices:d,firmware:f,found:y=[]},p=!1){let g=document.activeElement;if(!p&&i.contains(g)&&(g?.tagName==="SELECT"||g?.tagName==="INPUT"))return;let m=d.filter(b=>b.updateAvailable&&!u(b));i.innerHTML=`
      <p class="hint" data-error></p>
      ${y.length?`<div class="found"><h2>New controllers</h2>${y.map(b=>`<div class="row"><span><b>${Bt(b.name)}</b> <span class="sub">${Bt(b.ip)} \xB7 ${Bt(b.board)} \xB7 ${Bt(b.fw)}</span></span>
        <button data-add="${Bt(b.id)}">Add</button></div>`).join("")}</div>`:""}
      <p class="hint">Controllers you build below say hello and appear at the top of this tab, under New controllers. Add any other one by its address, then use
        <b>Set up</b> for its name, LED strings and current limit.</p>
      <div class="row add-host"><input data-add-host placeholder="192.168.1.40 or front-tree.local" value="${Bt(Mc)}" aria-label="Controller address">
        <button data-add-by-host>Add controller</button></div>
      ${m.length>1?`<button data-all>Update ${m.length} controllers</button>`:""}
      <div class="devices">${d.map(v).join("")||'<p class="hint">No controllers yet: build firmware below, or add one by its address.</p>'}</div>
      ${r()}
      <h2>Firmware</h2>
      <p class="hint">Building in PlatformIO puts the firmware here automatically (it copies <code>firmware.bin</code> into the
        server's data folder). Or upload a <code>firmware.bin</code> from <code>firmware/.pio/build/&lt;board&gt;/</code>.
        Controllers need firmware 1.10 or later (flashed once over USB) to update over WiFi.</p>
      <table class="fw-table"><thead><tr><th>Version</th><th>Board</th><th>Size</th><th>Added</th><th></th></tr></thead><tbody>
        ${f.map(b=>`<tr><td>${Bt(b.version??"?")}</td><td>${Bt(b.board??b.chip??"?")}</td><td>${PM(b.bytes)}</td>
          <td>${new Date(b.date).toLocaleDateString(void 0,{day:"numeric",month:"short"})}</td>
          <td><button data-del="${Bt(b.name)}" class="secondary" title="Delete ${Bt(b.name)}">\u2715</button></td></tr>`).join("")||'<tr><td colspan="5" class="hint">No firmware files yet.</td></tr>'}
      </tbody></table>
      <label class="button-like">Upload firmware.bin\u2026<input type="file" accept=".bin" hidden data-upload></label>
      <span class="sub" data-upstatus></span>`,i.querySelectorAll("[data-update]").forEach(b=>b.onclick=()=>w(b.dataset.update));let _=i.querySelector("[data-add-host]");_.oninput=()=>{Mc=_.value};let x=async()=>{let b=i.querySelector("[data-add-by-host]");b.disabled=!0,b.textContent="Adding\u2026";try{let S=await cn("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({host:Mc})});Mc="",S.updated&&alert("That controller was already added; its address is updated."),t()}catch(S){alert(S.message),b.disabled=!1,b.textContent="Add controller"}};i.querySelector("[data-add-by-host]").onclick=x,_.onkeydown=b=>{b.key==="Enter"&&x()},i.querySelectorAll("[data-setup]").forEach(b=>b.onclick=()=>{let S=d.find(C=>C.id===b.dataset.setup);Yn={id:S.id,saving:!1,message:"",draft:{name:S.name,strings:S.strings.map(C=>({...C,order:C.order??"GRB",off:C.off??[],offText:fd(C.off),khz:C.khz??800})),amps:(S.maxMilliamps??0)/1e3,speaker:ig(S.info)}},n()}),h(d),i.querySelectorAll("[data-add]").forEach(b=>b.onclick=async()=>{try{await cn("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:b.dataset.add})}),t()}catch(S){alert(S.message)}}),i.querySelectorAll("[data-rebuild]").forEach(b=>b.onclick=()=>{let S=d.find(C=>C.id===b.dataset.rebuild);confirm(`Build the firmware for ${S.name} (${S.info?.board}) with your WiFi, then send it over WiFi?`)&&o({board:S.info?.board,updateController:S.id})}),a(),i.querySelectorAll("[data-pick]").forEach(b=>b.onchange=()=>Fu.set(b.dataset.pick,b.value)),i.querySelectorAll("[data-identify]").forEach(b=>b.onclick=()=>cn(`/api/devices/${b.dataset.identify}/identify`,{method:"POST"}).catch(S=>alert(S.message))),i.querySelectorAll("[data-reboot]").forEach(b=>b.onclick=()=>{confirm("Restart this controller?")&&cn(`/api/devices/${b.dataset.reboot}/reboot`,{method:"POST"}).catch(S=>alert(S.message))}),i.querySelector("[data-all]")?.addEventListener("click",async()=>{for(let b of m)await w(b.id,!0)}),i.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{confirm(`Delete ${b.dataset.del}?`)&&(await cn(`/api/firmware/${encodeURIComponent(b.dataset.del)}`,{method:"DELETE"}).catch(S=>alert(S.message)),t())}),i.querySelector("[data-upload]").onchange=async b=>{let S=b.target.files?.[0];if(!S)return;let C=i.querySelector("[data-upstatus]");C.textContent=`Uploading ${S.name}\u2026`;let E=S.name==="firmware.bin"?`upload-${new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")}.bin`:S.name.replace(/[^\w .()+-]/g,"_");try{await cn(`/api/firmware/${encodeURIComponent(E)}`,{method:"PUT",body:S}),C.textContent="Uploaded.",t()}catch(M){C.textContent=String(M.message)}};function v(b){let S=b.info??{},C=b.update,E=Fu.get(b.id)??b.best?.name??b.compatible[0]??"",M=b.compatible.map(R=>{let P=f.find(I=>I.name===R);return`<option value="${Bt(R)}" ${R===E?"selected":""}>${Bt(P.version??R)} \xB7 ${Bt(P.board??P.chip??"?")}</option>`}).join("");return Yn?.id===b.id?c(b):`<div class="device ${b.online?"on":""}">
        <div class="title"><span class="dot ${b.online?"on":""}"></span><b>${Bt(b.name)}</b>
          <span class="sub">${Bt(b.host)}</span>${b.updateAvailable?`<span class="badge">update ${Bt(b.best?.version??"")}</span>`:""}</div>
        <div class="facts">
          <span>Firmware <b>${Bt(S.fw??"\u2013")}</b></span>
          <span>${Bt(S.board&&S.board!=="unknown"?S.board:S.chip??"\u2013")}${S.psram?` \xB7 ${Math.round(S.psram/1048576)} MB PSRAM`:""}</span>
          <span>${b.strings.length?`${b.leds} LEDs on ${b.strings.length} string${b.strings.length===1?"":"s"} (GPIO ${b.strings.map(R=>R.pin).join(", ")})`:"No LEDs (speaker only)"}</span>
          ${b.online?`<span>WiFi ${S.ap?"setup hotspot":`${Bt(S.ssid??"")} ${S.rssi??""} dBm`}</span><span>Up ${LM(S.up??0)}</span>`:"<span>Not responding</span>"}
          ${S.playing?"<span>Playing a show</span>":""}
          ${S.speaker?`<span>Speaker on GPIO ${S.speaker.bclk}, ${S.speaker.lrc}, ${S.speaker.din}${S.speaker.playing?" \xB7 playing":""}</span>`:""}
          ${b.online&&S.ddp?`<span class="warn" title="Frames sent to it (the show editor's On the lights, or xLights) take it over completely; it goes back to its shows and look 2.5 s after they stop.">Taken over by streamed frames</span>`:""}
        </div>
        ${C&&(C.state==="uploading"||C.state==="restarting")?`<div class="ota-progress"><div style="width:${Math.round(C.progress*100)}%"></div></div>
             <div class="sub">${C.state==="uploading"?`Sending ${Bt(C.to??"")}\u2026 ${Math.round(C.progress*100)}%`:Bt(C.message??"Restarting\u2026")}</div>`:`${C?.state==="failed"?`<div class="warn">Update failed: ${Bt(C.message??"")}</div>`:C?.state==="done"?`<div class="sub">${Bt(C.message??"Updated")}</div>`:""}
             ${b.online?`<div class="row">
               ${M?`<select data-pick="${b.id}">${M}</select><button data-update="${b.id}">Update</button>`:'<span class="sub">No firmware for this board yet.</span>'}
               ${Dn?.ok&&S.board&&S.board!=="unknown"&&Dn.boards.some(R=>R.id===S.board)?`<button data-rebuild="${b.id}" class="secondary" title="Build its firmware here (with your WiFi) and send it">Build &amp; update</button>`:""}
               <button data-setup="${b.id}" class="secondary" title="Name, LED strings and current limit">Set up</button>
               <button data-identify="${b.id}" class="secondary" title="Flash its LEDs">Identify</button>
               <button data-reboot="${b.id}" class="secondary">Restart</button></div>`:""}
             ${b.online?"":`<div class="row"><button data-setup="${b.id}" class="secondary">Set up</button></div>`}
             ${b.online&&!S.ota?`<div class="sub">This firmware can't update over WiFi yet: flash 1.10 or later over USB once.</div>`:""}
             ${b.online&&(!S.board||S.board==="unknown")&&M?`<div class="sub">This firmware doesn't say which board it is: pick the file built for this board (e.g. N8R2 vs N16R8).</div>`:""}`}
      </div>`}async function w(b,S=!1){let C=d.find(M=>M.id===b),E=Fu.get(b)??C?.best?.name??C?.compatible[0];if(E&&!(!S&&!confirm(`Update ${C?.name} to ${f.find(M=>M.name===E)?.version??E}? Its lights go dark for about a minute.`))){try{await cn(`/api/devices/${b}/update`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({file:E})})}catch(M){alert(M.message)}clearTimeout(_c),_c=window.setTimeout(t,300)}}}function r(){if(!Dn)return"";let d=window.isSecureContext&&"serial"in navigator,f=zi;return`<h2>Build firmware</h2>
      ${Dn.ok?`
      <p class="hint">Builds ESPectacle for a board with your WiFi${Dn.settings.wifiSsid?` (<b>${Bt(Dn.settings.wifiSsid)}</b>)`:" (none set: Settings \u2192 Firmware builds)"} baked in,
        so a new controller joins your network straight away. Then install it over USB from this browser.</p>
      <div class="grid2 build-form">
        <label class="field">Board <select data-f="board">${Dn.boards.map(y=>`<option value="${Bt(y.id)}" ${y.id===Mn.board?"selected":""}>${Bt(y.id)}</option>`).join("")}</select></label>
        <label class="field">Name <input data-f="name" placeholder="Front tree" value="${Bt(Mn.name)}"></label>
        <label class="field">LED data pin <input data-f="pin" type="number" min="0" max="48" value="${Bt(Mn.pin)}"></label>
        <label class="field">LEDs on it <input data-f="leds" type="number" min="1" max="1500" value="${Bt(Mn.leds)}"></label>
      </div>
      <p class="sub">${Bt(Dn.boards.find(y=>y.id===Mn.board)?.label??"")}</p>
      <div class="row"><button data-build ${f&&(f.state==="building"||f.state==="queued")?"disabled":""}>Build</button>
        ${f?`<span class="sub">${f.state==="building"?"Building\u2026":f.state==="queued"?"Waiting\u2026":f.state==="done"?`Built ${Bt(f.version??"")}`:`Failed: ${Bt(f.error??"")}`}</span>`:""}</div>
      ${f?`<pre class="code build-log" data-log>${Bt(f.log.slice(-400).join(`
`))}</pre>`:""}
      ${f?.state==="done"&&!f.options?.updateController?`<div class="row install">
        ${d?`<esp-web-install-button manifest="/api/builds/${f.id}/manifest.json"><button slot="activate">Install over USB\u2026</button></esp-web-install-button>`:'<span class="hint">USB install works in Chrome or Edge at http://localhost:8080 on the computer the board is plugged into.</span>'}
        <a class="button-like" href="/api/builds/${f.id}/files/factory.bin" download="espectacle-${Bt(f.version??"")}-${Bt(f.options?.board??"")}-factory.bin">Download (flash at 0x0)</a>
      </div><p class="hint">Plug the board into this computer with USB first (S2 Mini: hold button 0 and tap RST to get into the bootloader). After installing it joins your WiFi and appears above under New controllers.</p>`:""}`:`<p class="warn">${Bt(Dn.reason??"Building isn't available.")}</p>`}`}function a(){i.querySelectorAll(".build-form [data-f]").forEach(f=>{f.oninput=f.onchange=()=>{if(Mn[f.dataset.f]=f.value,f.dataset.f==="board"){let y=i.querySelector(".build-form + .sub");y&&(y.textContent=Dn?.boards.find(p=>p.id===f.value)?.label??"")}}}),i.querySelector("[data-build]")?.addEventListener("click",()=>void o({board:Mn.board,name:Mn.name,pin:Mn.pin,leds:Mn.leds}));let d=i.querySelector("[data-log]");d&&(d.scrollTop=d.scrollHeight),i.querySelector("esp-web-install-button")&&UM()}async function o(d){try{zi=await cn("/api/builds",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}),l()}catch(f){alert(f.message)}}function l(){if(clearTimeout(Ou),!zi)return;let d=zi.log.length;cn(`/api/builds/${zi.id}?from=${d}`).then(f=>{zi={...f,log:zi.log.concat(f.log)};let y=i.querySelector("[data-log]");if(y&&f.state==="building"){let p=y.scrollTop+y.clientHeight>=y.scrollHeight-20;y.textContent=zi.log.slice(-400).join(`
`),p&&(y.scrollTop=y.scrollHeight)}else t();(f.state==="building"||f.state==="queued")&&(Ou=window.setTimeout(l,1e3))}).catch(()=>{Ou=window.setTimeout(l,3e3)})}function c(d){let f=Yn,y=f.draft,p=d.info??{},g=[...new Set([...p.pins??Bu,...y.strings.map(w=>w.pin)])].sort((w,b)=>w-b),m=y.strings.map((w,b)=>`<div class="srow" data-k="${b}">
        <label class="field">GPIO <select data-s="pin">${g.map(S=>`<option value="${S}" ${S===w.pin?"selected":""}>${S}</option>`).join("")}</select></label>
        <label class="field">LEDs <input data-s="count" type="number" min="1" max="1500" inputmode="numeric" value="${w.count}"></label>
        <label class="field">Colour order <select data-s="order">${IM.map(S=>`<option ${S===w.order?"selected":""}>${S}</option>`).join("")}</select></label>
        <button data-s-del class="secondary" title="Remove string ${b+1}" aria-label="Remove string ${b+1}" ${y.strings.length<2&&!y.speaker.on?"disabled":""}>\u2715</button>
        <label class="field off">Bit speed <select data-s="khz">${[...new Set([...sg.map(S=>S[0]),w.khz])].map(S=>`<option value="${S}" ${S===w.khz?"selected":""}>${Bt(sg.find(C=>C[0]===S)?.[1]??`${S} kHz`)}</option>`).join("")}</select></label>
        <label class="field off">Always off <span class="sub">${w.off.length?`${ud(w)} LEDs`:""}</span>
          <input data-s="off" placeholder="none - e.g. 1-30, 100-120" value="${Bt(w.offText)}" autocomplete="off"></label>
      </div>`).join(""),x=y.strings.some(w=>w.off.length)&&d.info&&!d.info.offLeds?`<p class="hint warn-text">This controller's firmware doesn't know about LEDs that are always off yet: props and scans skip them already, but they only stay dark once it's updated (Update firmware).</p>`:"",v=y.strings.some(w=>w.khz!==800)&&d.info&&!d.info.khz?`<p class="hint warn-text">This controller's firmware always sends at 800 kHz; update it (Update firmware) to use another bit speed.</p>`:"";return`<div class="device setup on" data-setup-card="${d.id}">
      <div class="title"><span class="dot ${d.online?"on":""}"></span><b>Set up ${Bt(d.name)}</b><span class="sub">${Bt(d.host)}</span></div>
      <label class="field">Name <input data-s="name" maxlength="31" value="${Bt(y.name)}"></label>
      <div class="strings-head"><span>LED strings</span><span class="sub" data-s-total></span></div>
      <div class="srows">${m||'<p class="sub">None: this controller is only a speaker.</p>'}</div>
      ${x}${v}
      ${y.strings.length<4?'<button data-s-add class="secondary">+ String</button>':""}
      ${p.audio?`<div class="strings-head"><span>Speaker</span><span class="sub">${p.speaker?p.speaker.ready?p.speaker.playing?"playing":"ready":'<span class="warn">not starting: check the pins</span>':""}</span></div>
      <label class="check"><input type="checkbox" data-sp="on" ${y.speaker.on?"checked":""}> An I2S amplifier (MAX98357A) plays the shows' music</label>
      ${y.speaker.on?`<div class="srow">
        ${["bclk","lrc","din"].map(w=>`<label class="field">${{bclk:"BCLK",lrc:"LRC",din:"DIN"}[w]} <select data-sp="${w}">${g.map(b=>`<option value="${b}" ${b===y.speaker[w]?"selected":""}>${b}</option>`).join("")}</select></label>`).join("")}
        <label class="field">Volume <input data-sp="vol" type="range" min="0" max="100" value="${y.speaker.vol}"></label></div>
      <p class="sub">Wire the board's BCLK, LRC and DIN to these GPIOs, VIN to 5 V and GND to ground. It plays a show's music whenever the
        server plays the show (schedules, Home Assistant), in step with this controller's lights, alongside any Home Assistant speaker.
        The server's address (Settings \u2192 Firmware builds) must be set so it can fetch the music.</p>`:""}`:""}
      <label class="field">Current limit in amps (0 = off) <input data-s="amps" type="number" min="0" max="60" step="0.25" inputmode="decimal" value="${y.amps}"></label>
      <p class="sub">The controller dims everything to stay under this estimate. Set it a little below what its power supply gives.</p>
      <p class="hint warn-text" data-s-why></p>
      <div class="row">
        <button data-s-save>${f.saving?"Saving\u2026":"Save to controller"}</button>
        <button data-s-cancel class="secondary">Cancel</button>
        <button data-s-forget class="danger" title="Remove this controller from the project">Remove\u2026</button>
      </div>
      ${f.message?`<p class="hint">${Bt(f.message)}</p>`:""}
      <p class="sub">WS2812B strips are usually GRB, WS2811 bullet pixels RGB, and SK6812 RGBW GRBW. If the colours look wrong, try
        another order. Moving a string to another pin keeps its prop's scan; if you change its LED count, the prop asks which LEDs changed.
        <b>Always off</b> LEDs (a lead-in run, LEDs hidden behind something) never light and belong to no prop: props wired over
        them skip them. <b>Bit speed</b>: leave it at 800 kHz unless LEDs after the first group show wrong colours or flicker (some curtain lights
        with a small repeater board between groups need 650 kHz). No rescan needed: props keep their LEDs' positions (ones switched back on go between their neighbours) and drawn shapes are redrawn.</p>
    </div>`}function h(d){let f=i.querySelector("[data-setup-card]");if(!f||!Yn)return;let y=Yn,p=d.find(_=>_.id===y.id);if(!p){Yn=null;return}let g=()=>{let _=y.draft,x=_.strings.reduce((R,P)=>R+(P.count||0),0),v=Number(p.info?.maxLeds)||1500,w=_.strings.map(R=>R.pin),b=R=>R.map(P=>({pin:P.pin,count:P.count,order:P.order??"GRB",off:P.off??[],khz:P.khz??800})),S=R=>R.on?[R.bclk,R.lrc,R.din,R.vol]:null,C=JSON.stringify({n:_.name,s:b(_.strings),a:_.amps,p:S(_.speaker)})===JSON.stringify({n:p.name,s:b(p.strings),a:(p.maxMilliamps??0)/1e3,p:S(ig(p.info))}),E=_.speaker,M=E.on?[E.bclk,E.lrc,E.din]:[];return f.querySelector("[data-s-total]").textContent=`${x} of ${v} LEDs`,_.name.trim()?new Set(w).size!==w.length?"Two strings use the same GPIO pin; each needs its own.":!_.strings.length&&!E.on?"Add an LED string, or set up a speaker.":new Set(M).size!==M.length?"The speaker needs three different GPIO pins.":M.some(R=>w.includes(R))?"A speaker pin is also an LED string's pin.":_.strings.some(R=>!(R.count>=1))?"Each string needs at least 1 LED.":_.strings.some(R=>R.offBad)?"Write the LEDs to keep off like 1-30, 100-120 (numbered from 1, within the string).":_.strings.some(R=>R.off.length>8)?"At most 8 runs of LEDs that are always off per string.":x>v?`${x} LEDs in total; a controller can drive at most ${v}.`:_.amps>=0&&_.amps<=60?p.online?C?"No changes to save.":"":"It isn't responding, so changes can't be sent to it right now.":"The current limit must be between 0 and 60 A.":"Give the controller a name."},m=()=>{let _=g();f.querySelector("[data-s-why]").textContent=_,f.querySelector("[data-s-save]").disabled=!!_||y.saving};f.querySelectorAll("[data-s]").forEach(_=>{_.oninput=_.onchange=()=>{let x=_.closest(".srow")?.dataset.k,v=_.dataset.s;if(v==="name")y.draft.name=_.value;else if(v==="amps")y.draft.amps=Number(_.value);else if(x!==void 0){let w=y.draft.strings[Number(x)];if(v==="pin"||v==="count"?w[v]=Math.round(Number(_.value)):v==="order"?w.order=_.value:v==="khz"&&(w.khz=Number(_.value)),v==="off"||v==="count"){v==="off"&&(w.offText=_.value);let b=dd(w.offText,w.count);w.offBad=!b,b&&(w.off=b)}}m()}}),f.querySelectorAll("[data-sp]").forEach(_=>{_.oninput=_.onchange=()=>{let x=_.dataset.sp;if(x==="on"){let v=y.draft.speaker;v.on=_.checked;let w=(p.info?.pins??Bu).filter(b=>!y.draft.strings.some(S=>S.pin===b));v.on&&![v.bclk,v.lrc,v.din].every(b=>w.includes(b))&&w.length>=3&&([v.bclk,v.lrc,v.din]=w.slice(0,3)),n();return}y.draft.speaker[x]=Math.round(Number(_.value)),m()}}),f.querySelectorAll("[data-s-del]").forEach(_=>_.onclick=()=>{y.draft.strings.splice(Number(_.closest(".srow").dataset.k),1),n()}),f.querySelector("[data-s-add]")?.addEventListener("click",()=>{let _=new Set(y.draft.strings.map(v=>v.pin)),x=p.info?.pins??Bu;y.draft.strings.push({pin:x.find(v=>!_.has(v)&&v>=16)??x.find(v=>!_.has(v))??17,count:50,order:y.draft.strings[0]?.order??"GRB",off:[],offText:"",khz:800}),n()}),f.querySelector("[data-s-cancel]").onclick=()=>{Yn=null,n()},f.querySelector("[data-s-forget]").onclick=async()=>{if(confirm(`Remove ${p.name} from the project? Its props keep their scans; add it again any time.`))try{await cn(`/api/devices/${encodeURIComponent(p.id)}`,{method:"DELETE"}),Yn=null,t()}catch(_){alert(_.message)}},f.querySelector("[data-s-save]").onclick=async()=>{y.saving=!0,y.message="",n();try{await cn(`/api/devices/${encodeURIComponent(p.id)}/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:y.draft.name.trim(),maxMilliamps:Math.round(y.draft.amps*1e3),strings:y.draft.strings.map(_=>({pin:_.pin,count:_.count,order:_.order,off:_.off,khz:_.khz})),...p.info?.audio?{speaker:y.draft.speaker.on?{bclk:y.draft.speaker.bclk,lrc:y.draft.speaker.lrc,din:y.draft.speaker.din,vol:y.draft.speaker.vol}:!1}:{}})}),Yn=null,t()}catch(_){y.saving=!1,y.message=`Couldn't save: ${_.message}`,n()}},m()}function u(d){return d.update?.state==="uploading"||d.update?.state==="restarting"}}var fg=!1,et=i=>document.getElementById(i),wr=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),NM=i=>parseInt(i.slice(1),16),ag=[.33,0,.58,.12,.83,.48,.07,.7],Rc=i=>KM(ag[i%ag.length],.85,1),Nt,xs=0,Ue,ht,jn,_e,pg=[],Tc=0,og=0,lg=0,Er=!1,Tr=!1,Se=null,Yu;async function FM(){try{await mg()}catch(i){if(i instanceof Dr)return OM();throw i}}function OM(){et("login").hidden=!1,et("login-form").onsubmit=async i=>{i.preventDefault();try{await rn.login(et("password").value),et("login").hidden=!0,await mg()}catch{et("login-error").textContent="Wrong password"}}}async function mg(){let i=await rn.project();Nt=i.data,xs=i.revision,ht={...Nt.state},VM(),JM(),jn||(jn=await kr.load(),Yu=new uc,_e=new Xl(et("view")),mm((t,e)=>_e.setDirArrow(t,e)),gm(t=>_e.lookAlong(t)),et("vc-reset").onclick=()=>_e.resetView(),Ju=new yc({view:_e,data:()=>Nt,layout:()=>Ue,moved:()=>{Ar(),gi()},done:()=>{gi(),Ac()},started:()=>Ec?.stop()},et("vc-move"),et("move-hint")),BM(),qM(),document.querySelectorAll(".tabs button").forEach(t=>t.onclick=()=>Cc(t.dataset.tab)),requestAnimationFrame(xg),ZM(),Sg(),tg(et("tab-schedule")),Cc((()=>{try{return localStorage.getItem("tl-tab")??"look"}catch{return"look"}})())),Ar(),Ac(),Zu(),ju(),await vg(),bs()}function BM(){let i=(()=>{try{return JSON.parse(localStorage.getItem("tl-view")??"{}")}catch{return{}}})(),t={scan:i.scan??_e.scanLevel,glow:i.glow??_e.glow,unlit:i.unlit??_e.unlitLevel,detail:i.detail??_e.detail},e=()=>{_e.setScanLevel(t.scan),_e.glow=t.glow,_e.unlitLevel=t.unlit,_e.detail=t.detail;try{localStorage.setItem("tl-view",JSON.stringify(t))}catch{}};for(let[n,s]of[["vc-scan","scan"],["vc-glow","glow"],["vc-unlit","unlit"],["vc-detail","detail"]]){let r=et(n);r.value=String(t[s]),r.oninput=()=>{t[s]=Number(r.value),e()}}e()}function gg(){Pu(et("tab-shows"),Nt,HM,gi)}function HM(i){Se?.close(),Cc("shows"),Se=new fc({data:()=>Nt,layout:()=>Ue,save:gi,plantColor:t=>wr(Rc(t)),closed:zM},i,et("editor-pane"),et("tab-shows"))}function zM(){Se?.close(),Se=null,gg();let i=de(ht.fx);qn(i?.usesView?_s()??dn(90,0):_s(),!!i?.usesView)}function yg(){let i=et("power");document.activeElement!==i&&(i.checked=Nt.state.on!==!1)}function VM(){let i=et("power");i.onchange=async()=>{let t=i.checked;try{let e=await fetch("/api/ha/look",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({on:t})});if(!e.ok)throw new Error((await e.json().catch(()=>({}))).error??`${e.status}`);Nt.state.on=t,ht.on=t}catch(e){i.checked=!t,alert(`Couldn't switch the lights ${t?"on":"off"}: ${e.message}`)}},yg()}function ju(){yg(),ka(),!et("tab-scenes").hidden&&!et("tab-scenes").contains(document.activeElement)&&wg(),Ju?.reset(),Se?Se.refresh():gg(),et("tab-schedule").hidden||Tg()}var cg=null,Hu=!1;async function vg(){let i=Nt.area?.date??null;if(i===cg&&Hu||i===null&&Hu)return;Hu=!0;let t=await rn.area(),e=t&&Hd(t);e&&(_e.setArea(e.positions,e.colors),cg=i)}function Ar(){Ue=md(Nt),_e.setFront(Oa(Nt)),jn.setZoneFrames(Ue.zoneFrames);let i=new Map;Ue.placed.forEach((n,s)=>i.set(`${n.controllerID}#${n.index}`,s)),pg=Ue.controllers.map(n=>{let s=new Int32Array(n.geo.length).fill(-1);for(let r=0;r<n.geo.length;r++)s[r]=i.get(`${n.id}#${r}`)??-1;return{base:n.base,geo:kr.packGeo(n.geo),ledSlots:s}}),Tc=Ue.placed.length,Yu.setLayout(Ue,Oa(Nt));let t=[];for(let n of Nt.plants){if(!n.map?.portable||sn(Nt,n))continue;let s=n.rotation*Math.PI/180,r=Math.cos(s),a=Math.sin(s);for(let o of n.map.leds)t.push(o.x*r+o.z*a+n.x,o.y+n.y,-o.x*a+o.z*r+n.z)}_e.setGhosts(new Float32Array(t));let e=new Map(Nt.plants.map(n=>[n.id,n]));_e.setLEDs(Ue.placed.map(n=>({x:n.yard[0],y:n.yard[1],z:n.yard[2],plant:n.plantID,q:e.get(n.plantID)?.map?.leds[n.ledIndex]?.quality??3}))),_e.setPlantRings(Nt.plants.map((n,s)=>({p:n,i:s})).filter(({p:n})=>sn(Nt,n)).map(({p:n,i:s})=>({x:n.x,y:n.y,z:n.z,r:n.map.radius,color:Rc(s)}))),et("empty").hidden=Tc>0}var GM=Uint8Array.from({length:256},(i,t)=>Math.round(255*Math.pow(t/255,2.2))),zu=!1;function $M(i){if(zu||!i.length)return;let t=i.reduce((s,r)=>s+r.rgb.length,0),e=new Uint8Array(t),n=0;for(let s of i){for(let r=0;r<s.rgb.length;r++)e[n+r]=GM[s.rgb[r]];n+=s.rgb.length}zu=!0,fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:e,headers:{"Content-Type":"application/octet-stream","X-Controllers":i.map(s=>`${s.id}:${s.rgb.length/3}`).join(",")}}).then(s=>{if(!s.ok&&s.status!==204)throw new Error(`${s.status}`)}).catch(s=>Se?.setProjecting(!1,String(s.message))).finally(()=>{zu=!1})}var hg=0,WM=Date.now();function xg(i){if(requestAnimationFrame(xg),i-hg>=24&&Tc){hg=i;let t=new Float32Array(Tc*3),e=ht.on&&Nt.state.on!==!1?ht.bri/255:0,n=Date.now(),s=Intl.DateTimeFormat().resolvedOptions().timeZone,r={fx:ht.fx,pal:ht.pal,bri:255,scl:ht.scl,rate:Es(ht.spd),c1:ht.c1,c2:ht.c2,dir:_s(),text:pi(ht.fx)?{text:Aa(ht.text),box:XM(),target:ht.fx===202?Ca(ht.target,n,s):0}:null};jn.setWall(n),Se&&(Se.tick(),jn.setZones(Se.zonesNow()));let a=(Nt.state.bri??255)/255,o=Se?null:(et("tab-scenes").hidden?null:Du(Nt))??(Nt.state.on!==!1?mc(Nt,Nt.state.scene)??null:null),l=o?Km(o,Nt,Ue,n-WM):null,c=Se||l?null:Im(ht,n,s),h=c&&!pi(c.params.fx)?c:null,u=Se?Se.onlineNow():h?[h]:[],d=u.length?Yu.render(u,vm):null,f=Se?[]:zm(Nt,Ue,n,s),y=new Set(f.map(m=>m.zone)),p=!!Se?.projecting,g=[];for(let[m,_]of pg.entries()){if(!_.geo.length)continue;l&&jn.setZones(l);let x=Se||l?jn.renderZones(_.geo,_.base):jn.render(_.geo,r,n,_.base,0),v=null;if(f.length){x=x.slice(),jn.setZones(f);let E=jn.renderZones(_.geo,_.base);v=new Uint8Array(_.geo.length/16);for(let M=0;M<v.length;M++)y.has(_.geo[M*16+14])&&(v[M]=1,x[M*3]=E[M*3],x[M*3+1]=E[M*3+1],x[M*3+2]=E[M*3+2])}let w=d?.mask[m],b=d?.rgb[m];if(w&&b){x=x.slice();for(let E=0;E<w.length&&E*3<x.length;E++)w[E]&&!v?.[E]&&(x[E*3]=b[E*3],x[E*3+1]=b[E*3+1],x[E*3+2]=b[E*3+2])}p&&g.push({id:Ue.controllers[m].id,rgb:x.slice()});let S=Se||l?a:e,C=(ht.bri??255)/255;for(let E=0;E<_.ledSlots.length;E++){let M=_.ledSlots[E];if(M<0)continue;let R=v?.[E]?C:S;t[M*3]=x[E*3]*R,t[M*3+1]=x[E*3+1]*R,t[M*3+2]=x[E*3+2]*R}}_e.setColors(t),p&&$M(g)}_e.render()}function qM(){let i=et("effects");for(let n of Ha){let s=document.createElement("button");s.textContent=n.name,s.dataset.fx=String(n.id),n.online&&(s.classList.add("online"),s.title="Online: drawn by the server and streamed to the lights"),s.onclick=()=>{!!de(ht.fx)?.usesView!=!!n.usesView&&(ht.dirYaw=null,ht.dirPitch=null),n.id===24&&ht.fx!==24&&ws(ht),ht.fx=n.id,Un()},i.appendChild(s)}let t=et("palettes");for(let n of fn){let s=document.createElement("button");s.dataset.pal=String(n.id),s.innerHTML=`<div class="swatch"></div><span class="name">${n.name}</span>`,s.onclick=()=>{ht.pal=n.id,Un()},t.appendChild(s)}for(let n of["bri","spd","scl"])et(n).oninput=s=>{ht[n]=Number(s.target.value),Un()};for(let n of["c1","c2"])et(n).oninput=s=>{ht[n]=NM(s.target.value),Un()};et("look-target").onchange=n=>{ht.target=xr(n.target.value),Un(!0)},et("look-xmas").onclick=()=>{ht.target=null,Un()};let e=()=>{ht.text=fr(Number(et("look-font").value),et("look-during").value,et("look-text").value,fg),Un(!0)};et("look-text").oninput=et("look-during").oninput=e,et("look-font").onchange=e,et("live").onchange=()=>{et("live").checked&&bg()},et("load-look").onclick=()=>{ht={...Nt.state},Zu()}}var Sc={layout:null,dir:"",box:null};function XM(){let i=_s(),t=String(i);return(Sc.layout!==Ue||Sc.dir!==t)&&(Sc={layout:Ue,dir:t,box:Ta(Ue,null,i)}),Sc.box}function _s(){return Lr(ht.fx)&&ht.dirYaw!=null&&ht.dirPitch!=null?dn(ht.dirYaw,ht.dirPitch):null}var Vu=-1;function Zu(i=!1){let t=de(ht.fx)??Kn[0],e=et("dir-row"),n=Lr(ht.fx);e.hidden=!n,n?(!i||Vu!==ht.fx)&&(Vu=ht.fx,wa(e,{yaw:ht.dirYaw??null,pitch:ht.dirPitch??null},{camera:t.usesView,defaultLabel:t.dirDefault},l=>{ht.dirYaw=l.yaw,ht.dirPitch=l.pitch,Un(!0)})):(Vu=-1,Se||qn(null)),document.querySelectorAll("#effects button").forEach(l=>l.classList.toggle("active",Number(l.dataset.fx)===ht.fx)),document.querySelectorAll("#palettes button").forEach(l=>{let c=fn[Number(l.dataset.pal)],h=c.id===0?[ht.c1,ht.c2]:c.colors;l.querySelector(".swatch").style.background=`linear-gradient(90deg, ${h.map(wr).join(", ")})`,l.classList.toggle("active",c.id===ht.pal)}),et("palette-row").hidden=!t.usesPalette;let s=t.usesPalette&&ht.pal===0;et("c1-row").hidden=!(t.usesColor1||s),et("c2-row").hidden=!(t.usesColor2||s),et("c1").value=wr(ht.c1),et("c2").value=wr(ht.c2),et("bri").value=String(ht.bri),et("spd").value=String(ht.spd),et("scl").value=String(ht.scl),et("scl-label").textContent=t.scaleLabel??"Scale";let r=et("face-row");et("scl-row").hidden=!!t.face,r.hidden=!t.face,t.face&&r.dataset.scl!==String(ht.scl)&&(r.dataset.scl=String(ht.scl),br(r,ht.scl,l=>{ht.scl=l,r.dataset.scl=String(l),Un()})),et("text-row").hidden=!t.usesText,et("text-row").firstChild.textContent=t.usesTarget?"When it gets there, show ":"Text ",et("look-text").placeholder=t.usesTarget?"MERRY CHRISTMAS":"Merry Christmas",et("target-row").hidden=!t.usesTarget,document.activeElement!==et("look-target")&&(et("look-target").value=ht.target?vr(ht.target):""),fg=!!t.usesTarget,et("during-row").hidden=et("during-hint").hidden=!t.usesTarget,et("font-row").hidden=!t.usesText;let a=dr(ht.text,!!t.usesTarget);et("look-font").value=String(a.font),et("look-text").value!==a.after&&(et("look-text").value=a.after),et("look-during").value!==a.during&&(et("look-during").value=a.during),et("online-note").hidden=!t.online,et("text-note").hidden=!t.textFx;let o=et("media-row");t.usesMedia&&o.dataset.fx!==String(ht.fx)&&(o.dataset.fx=String(ht.fx),ac(o,ht.media,l=>{ht.media=l,Un(!0)},{from:ht.mediaFrom??null,to:ht.mediaTo??null,set:(l,c)=>{ht.mediaFrom=l,ht.mediaTo=c,Un(!0)}})),t.usesMedia||(o.dataset.fx=""),o.hidden=!t.usesMedia}function Un(i=!1){Zu(i),et("live").checked&&(clearTimeout(lg),lg=window.setTimeout(bg,120))}async function bg(){try{let i=await rn.setLights({...ht,on:Nt.state.on!==!1,dir:_s()}),t=i.filter(e=>!e.ok).length;et("live-status").textContent=t?`${t} of ${i.length} controllers didn't respond`:`Sent to ${i.length} controller${i.length===1?"":"s"}`}catch(i){et("live-status").textContent=String(i.message)}}var Ec=null,Ju=null;function Ac(){Lu(et("plants"),{editLEDs:(i,t,e)=>{Ec?.stop(),Ju?.set(!1),Ec=new gc({view:_e,data:()=>Nt,layout:()=>Ue,changed:()=>{Ar(),gi()}},i,t,()=>{Ec=null,e()})},data:()=>Nt,changed:()=>{Ar(),gi()},plantColor:i=>wr(Rc(i)),lookFromStreet:()=>_e.lookAlong([0,0,-4096])})}function gi(){Tr=!0,bs(),clearTimeout(og),og=window.setTimeout(YM,800)}async function YM(){if(Er){gi();return}Er=!0;try{xs=(await rn.saveProject(Nt,xs)).revision,Tr=!1}catch(i){i instanceof Ur?(Nt=i.current.data,xs=i.current.revision,Tr=!1,Ar(),Ac(),ju(),bs("The project changed elsewhere, so your last edit was replaced by the newer copy.")):bs(`Couldn't save: ${i.message}`)}finally{Er=!1,bs(),jM()}}async function _g(){let i=et("prop-looks");if(et("tab-look").offsetParent)try{let t=await fetch("/api/ha/state",{credentials:"same-origin"}),n=((t.ok?await t.json():{}).props??[]).filter(o=>o.own);if(i.hidden=!n.length,!n.length)return;let s=o=>`<b>${mi(o.name)}</b> (${o.on?mi(o.effect):"off"})`,r=n.filter(o=>o.fixed),a=n.filter(o=>!o.fixed);i.innerHTML=[r.length?`${r.map(s).join(", ")} always ${r.length===1?"shows its":"show their"} own look (Props tab), whatever the look below.`:"",a.length?`${a.map(s).join(", ")} ${a.length===1?"has its":"have their"} own look from Home Assistant until the look
        changes: the 3D view shows the look below on ${a.length===1?"it":"them"}, the real lights don't.`:""].filter(Boolean).join(" ")+' <button id="props-follow" class="secondary">Use this look on every prop now</button>',et("props-follow").onclick=async()=>{await fetch("/api/ha/props/follow",{method:"POST",credentials:"same-origin"}).catch(()=>{}),i.hidden=!0,Pa()}}catch{}}setInterval(()=>{_g()},8e3);var Sr="",ug=0,$u=0;async function Mg(){try{let i=await rn.geometryStatus(),t=o=>Nt?.controllers.find(l=>l.id===o)?.name??o,e=Object.keys(i.controllers).filter(o=>i.controllers[o]!=="none"),n=o=>e.filter(l=>i.controllers[l]===o),s=n("offline"),r=n("old"),a=s.length?` (${s.length} offline: ${s.length===1?"it gets":"they get"} them when back)`:"";return e.length?i.sending?Sr=' \xB7 <span class="geo">Updating the lights\u2026</span>':r.length?Sr=` \xB7 <span class="geo warn" title="${mi(r.map(t).join(", "))}">${r.length===e.length-s.length?"Lights":`${r.length} controller${r.length===1?"":"s"}`} not updated</span>`:s.length===e.length?Sr=' \xB7 <span class="geo">Lights offline: they get the positions when back</span>':Sr=` \xB7 <span class="geo ok" title="${mi(n("current").map(t).join(", "))}">\u2713 Lights updated${a}</span>`:Sr="",bs(),i.sending||r.length>0}catch{return!1}}function jM(){$u=Date.now()+2e4,clearTimeout(ug);let i=async()=>{await Mg()&&Date.now()<$u&&(ug=window.setTimeout(i,1e3))};i()}function ZM(){let i=new EventSource("/api/events");i.onmessage=async t=>{let{revision:e}=JSON.parse(t.data);if(e>xs&&!Tr&&!Er){let n=await rn.project();Nt=n.data,xs=n.revision,Ar(),Ac(),ju(),await vg(),bs()}}}async function Sg(){try{let i=await rn.status(),t=et("controllers");t.innerHTML="";for(let e of Nt.controllers){let n=document.createElement("span");n.className="dot"+(i[e.id]?" on":""),n.title=`${e.name} \u2013 ${i[e.id]?"online":"offline"}`,t.appendChild(n)}Date.now()>$u&&await Mg()}catch{}setTimeout(Sg,5e3)}var Gu="";function bs(i){i!==void 0&&(Gu=i);let t=Nt?Ue?.placed.length??0:0;et("sync").innerHTML=(Gu?`<span class="banner">${mi(Gu)}</span><br>`:"")+`${Tr||Er?"Saving\u2026":`Saved \xB7 revision ${xs}`} \xB7 ${t} mapped LEDs${Tr||Er?"":Sr}`}var wc={look:"Look",plants:"Props",shows:"Shows",scenes:"Scenes",schedule:"Schedule",devices:"Devices",settings:"Settings"},dg="";function Cc(i){wc[i]||(i="look"),document.querySelectorAll(".tabs button").forEach(t=>{t.classList.toggle("active",t.dataset.tab===i),t.setAttribute("aria-selected",String(t.dataset.tab===i))});for(let t of Object.keys(wc))et(`tab-${t}`).hidden=t!==i;if(i!=="shows"&&Se?.projecting&&Se.setProjecting(!1),et("tab-title").textContent=wc[i],document.title=`${wc[i]} \xB7 ESPectacle`,i==="schedule"&&Tg(),i==="scenes"&&wg(),i==="look"){let t=de(ht.fx);mc(Nt,Nt.state.scene)?qn(null):qn(t?.usesView?_s()??dn(90,0):_s(),!!t?.usesView)}else dg==="scenes"&&qn(null);dg=i,i==="settings"&&ng(et("tab-settings"),()=>Nt),i==="look"&&_g(),i==="devices"&&rg(et("tab-devices"));try{localStorage.setItem("tl-tab",i)}catch{}}function wg(){Mr(et("tab-scenes"),{data:()=>Nt,layout:()=>Ue,save:gi,plantColor:i=>wr(Rc(i)),useScene:Eg})}async function Eg(i){try{let t=await fetch("/api/ha/look",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({scene:i})});if(!t.ok)throw new Error((await t.json().catch(()=>({}))).error??`${t.status}`);Nt.state.scene=i}catch(t){alert(`Couldn't change the scene: ${t.message}`)}ka(),et("tab-look").hidden||Cc("look")}function ka(){let i=et("look-scene"),t=Hi(Nt),e=mc(Nt,Nt.state.scene),n=qu,s=!!n?.active||!!n?.pausedUntilEnd;i.innerHTML=(s?`<option value="${Wu}">Scheduled${n?.active?` \u2013 ${mi(n.active.name)}`:""}</option>`:"")+`<option value="">None \u2013 one effect for everything</option>${t.map(a=>`<option value="${a.id}">${mi(a.name)}</option>`).join("")}`,document.activeElement!==i&&(i.value=n?.active?Wu:e?.id??""),et("look-effect").hidden=!!e;let r=et("scene-note");r.hidden=!e&&!s&&t.length>0,r.innerHTML=n?.active?`The schedule <b>${mi(n.active.name)}</b> is playing. Pick a scene (or None) to show that instead until the
       schedule's time is up; <i>Scheduled</i> goes back to it.`:e?`The lights show the scene <b>${mi(e.name)}</b> whenever no show or schedule is playing (your ESPectacle server
       plays it, so it needs to be running). Edit it on the Scenes tab; pick <i>None</i> to go back to one effect.`+(n?.pausedUntilEnd?" A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.":"")+(Nt.state.on===!1?" <b>Lights on is off</b>, so it isn't showing now.":""):n?.pausedUntilEnd?"A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.":"No scenes yet: make one on the Scenes tab to show different effects on different props."}var Wu="__scheduled",qu=null;async function Xu(){try{let i=await fetch("/api/schedule/status",{credentials:"same-origin"}),t=i.ok?await i.json():null;JSON.stringify(t)!==JSON.stringify(qu)&&(qu=t,ka())}catch{}}setInterval(()=>{!et("tab-look").hidden&&!document.hidden&&Xu()},1e4);function JM(){let i=et("look-scene");i.onchange=async()=>{i.value===Wu?await fetch("/api/schedule/resume",{method:"POST",credentials:"same-origin"}).catch(()=>{}):await Eg(i.value||null),await Xu(),i.blur(),ka()},ka(),Xu()}function Tg(){Nu(et("tab-schedule"),{data:()=>Nt,changed:gi})}function mi(i){return i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t])}function KM(i,t,e){let n=Math.floor(i*6),s=i*6-n,r=e*(1-t),a=e*(1-s*t),o=e*(1-(1-s)*t),[l,c,h]=[[e,o,r],[a,e,r],[r,e,o],[r,a,e],[o,r,e],[e,r,a]][n%6];return Math.round(l*255)<<16|Math.round(c*255)<<8|Math.round(h*255)}FM();var QM="https://github.com/spinbot/espectacle";function Ag(){let i=document.querySelector("#side header");if(!i||document.querySelector(".demo-banner"))return;let t=document.createElement("div");t.className="demo-banner",t.innerHTML=`<strong>Demo</strong> \u2013 runs in your browser, with pretend controllers. Changes stay on this device.
    <span class="demo-actions"><a href="${QM}" target="_blank" rel="noopener">Get ESPectacle</a> \xB7 <a href="#" data-reset>Start again</a></span>`,t.querySelector("[data-reset]").onclick=n=>{n.preventDefault(),confirm("Start the demo again? Your changes in this browser are cleared.")&&Od()},i.after(t);let e=document.createElement("style");e.textContent=`.demo-banner { margin: 6px 0 10px; padding: 8px 10px; border-radius: 10px; font-size: 13px; line-height: 1.4;
      background: rgba(255,181,74,.12); border: 1px solid rgba(255,181,74,.45); color: var(--text); }
    .demo-banner a { color: #ffb54a; } .demo-actions { white-space: nowrap; }`,document.head.appendChild(e)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ag):Ag();function yi(i,t=i){let e=()=>{let r=window.goatcounter;return r?.count?(r.count({path:i,title:t,event:!0}),!0):!1};if(e())return;let n=0,s=window.setInterval(()=>{(e()||++n>20)&&clearInterval(s)},500)}var tS=i=>i.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");document.addEventListener("click",i=>{let t=i.target?.closest?.("button, a");if(!t)return;let e=t.dataset;t.matches(".tabs button")&&e.tab?yi(`demo-tab-${e.tab}`):e.fx?yi(`demo-effect-${tS(de(Number(e.fx))?.name??e.fx)}`):e.add?yi(`demo-add-${e.add}`):t.matches(".demo-banner [data-reset]")?yi("demo-start-again"):t.matches('.demo-banner a[href*="github"]')?yi("demo-get-espectacle"):t.matches("a[data-backup]")?yi("demo-backup"):t.matches("#t-play")&&yi("demo-show-play")},!0);document.addEventListener("change",i=>{i.target?.matches?.("input[data-restore]")&&yi("demo-restore"),i.target?.matches?.("#live")&&yi("demo-live-lights")},!0);
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
