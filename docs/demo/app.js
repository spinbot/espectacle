var Mc=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],zu=i=>({enabled:!0,timeZone:i,items:[]}),Hu=i=>{let t=/^(\d{1,2}):(\d{2})$/.exec(i??"");return t?Number(t[1])%24*60+Math.min(Number(t[2]),59):0};function eg(i,t){let e;try{e=new Intl.DateTimeFormat("en-US",{timeZone:t,weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}catch{e=new Intl.DateTimeFormat("en-US",{weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}let n=s=>e.find(r=>r.type===s)?.value??"";return{day:Math.max(0,Mc.indexOf(n("weekday"))),minutes:Number(n("hour"))%24*60+Number(n("minute"))}}function ng(i,t,e){if(!i.days.length)return!1;let n=Hu(i.start),s=Hu(i.end);return n<s?i.days.includes(t)&&e>=n&&e<s:i.days.includes(t)&&e>=n||i.days.includes((t+6)%7)&&e<s}function Er(i,t){if(!i?.enabled)return null;let{day:e,minutes:n}=eg(t,i.timeZone);return i.items.find(s=>s.enabled&&s.shows.length>0&&ng(s,e,n))??null}function Vu(i,t){if(!i?.enabled)return null;let e=Math.ceil(t.getTime()/6e4)*6e4,n=Er(i,new Date(e-6e4));for(let s=0;s<7*24*60;s++){let r=new Date(e+s*6e4),a=Er(i,r);if(a&&a!==n)return{schedule:a,at:r};n=a}return null}var nt=Math.fround,Gu=32,Tc=31,Ac=[0,0,0,2048,-2048,4096,2048],Cc=i=>i<0?-Math.round(-i):Math.round(i),yi=(i,t,e)=>Math.min(Math.max(i,t),e),vi=i=>Math.min(i,Tc-1);function Gi(i){let t=(i.off??[]).map(([n,s])=>{let r=Math.trunc(n)||0,a=yi(r+(Math.trunc(s)||0),0,i.count),o=yi(r,0,i.count);return[o,a-o]}).filter(([,n])=>n>0).sort((n,s)=>n[0]-s[0]),e=[];for(let[n,s]of t){let r=e[e.length-1];r&&n<=r[0]+r[1]?r[1]=Math.max(r[1],n+s-r[0]):e.push([n,s])}return e}var qu=i=>Gi(i).reduce((t,e)=>t+e[1],0);function Xu(i,t){let e=[];for(let n of i.split(/[,;\s]+/).filter(Boolean)){let s=/^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(n);if(!s)return null;let r=Number(s[1]),a=s[2]?Number(s[2]):r;if(r<1||a<r||r>t)return null;e.push([r-1,Math.min(a,t)-r+1])}return Gi({count:t,off:e})}var Yu=i=>(i??[]).map(([t,e])=>e===1?`${t+1}`:`${t+1}-${t+e}`).join(", ");function $u(i,t,e,n){let s=i.strings[t],r=[],a=e,o=e+n;for(let[l,c]of Gi(s))if(!(l+c<=a)){if(l>=o)break;l>a&&r.push({controller:i,stringIndex:t,start:a,count:l-a}),a=Math.max(a,l+c)}return a<o&&r.push({controller:i,stringIndex:t,start:a,count:o-a}),r}function Zn(i,t){let e=[];if(t.parts?.length){for(let n of t.parts){let s=i.controllers.find(l=>l.id===n.controller),r=s?.strings[n.string];if(!s||!r)continue;let a=yi(Math.trunc(n.start)||0,0,r.count),o=yi(Math.trunc(n.count)||0,0,r.count-a);o>0&&e.push(...$u(s,n.string,a,o))}return e}for(let n of i.controllers)n.strings.forEach((s,r)=>{s.plantID===t.id&&e.push(...$u(n,r,0,s.count))});return e}var _s=(i,t)=>Zn(i,t).reduce((e,n)=>e+n.count,0);function tn(i,t){if(!t.map)return!1;let e=_s(i,t);return e>0&&e===t.map.leds.length}function Tr(i,t,e){let n=i.leds.slice();if(t<=0)return i;if(n.length>t)n=e?n.slice(0,t):n.slice(n.length-t);else if(n.length<t){let s=e?n[n.length-1]:n[0],r=Array.from({length:t-n.length},()=>({x:s?.x??0,y:s?.y??0,z:s?.z??0,quality:0}));n=e?n.concat(r):r.concat(n)}return{...i,leds:n}}function Zu(i){return{...i,leds:i.leds.slice().reverse()}}function Rc(i){let t=new Map,e=new Map;for(let n of i.controllers){let s=0;e.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a})),t.set(n.id,new Array(s).fill(null))}for(let n of i.plants)for(let s of Zn(i,n)){let r=t.get(s.controller.id),a=e.get(s.controller.id)[s.stringIndex];for(let o=0;o<s.count;o++)r[a+s.start+o]=n.id}return t}function ig(i){let t=new Map;for(let n of i.controllers){let s=0;t.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a}))}let e=[];for(let n of i.plants){if(!tn(i,n))continue;let s=n.map,r=nt(nt(nt(n.rotation)*nt(Math.PI))/180),a=nt(Math.cos(r)),o=nt(Math.sin(r)),l=0;for(let c of Zn(i,n)){let h=t.get(c.controller.id)?.[c.stringIndex]??0;for(let f=0;f<c.count&&!(l>=s.leds.length);f++){let u=s.leds[l++],d=nt(u.x),g=nt(u.y),y=nt(u.z),m=[nt(nt(d*a)+nt(y*o)),g,nt(nt(-d*o)+nt(y*a))];e.push({controllerID:c.controller.id,index:h+c.start+f,yard:[nt(m[0]+nt(n.x)),nt(m[1]+nt(n.y)),nt(m[2]+nt(n.z))],local:m,plantHeight:Math.max(nt(s.height),nt(.01)),plantRadius:Math.max(nt(s.radius),nt(.01)),quality:u.quality,plantID:n.id,ledIndex:l-1})}}}return e}var Ia=i=>{let t=Number(i.yard?.front??0);return Number.isFinite(t)?t:0};function sg(i,t){if(!t)return i;let e=nt(nt(nt(t)*nt(Math.PI))/180),n=nt(Math.cos(e)),s=nt(Math.sin(e));return i.map(r=>{let[a,o,l]=r.yard;return{...r,yard:[nt(nt(a*n)-nt(l*s)),o,nt(nt(a*s)+nt(l*n))]}})}function rg(i){if(!i.length)return null;let t=[...i[0].yard],e=[...i[0].yard];for(let r of i)for(let a=0;a<3;a++)t[a]=Math.min(t[a],r.yard[a]),e[a]=Math.max(e[a],r.yard[a]);let n=t.map((r,a)=>nt(nt(r+e[a])/2)),s=Math.max(...e.map((r,a)=>nt(r-t[a])));return{centre:n,half:Math.max(nt(s/2),nt(.05))}}var Sc=(i,t)=>yi(Cc(nt(nt(t/i.half)*2048)),-32767,32767),wc=(i,t)=>t.map((e,n)=>yi(nt(nt(nt(e-i.centre[n])/i.half)*2048),-32767,32767)),Ec=i=>yi(Cc(nt(i*65535)),0,65535);function Wu(i,t){if(!i.length)return Ac.slice();let e=wc(t,i[0].yard),n=[...e],s=[...e];for(let c of i){let h=wc(t,c.yard);for(let f=0;f<3;f++)n[f]=Math.min(n[f],h[f]),s[f]=Math.max(s[f],h[f])}let r=n.map((c,h)=>nt(nt(c+s[h])/2)),a=nt(16);for(let c of i){let h=wc(t,c.yard),f=nt(h[0]-r[0]),u=nt(h[2]-r[2]);a=Math.max(a,nt(Math.sqrt(nt(nt(f*f)+nt(u*u)))))}let o=c=>yi(Cc(c),-32767,32767),l=Math.max(...s.map((c,h)=>nt(c-n[h])));return[o(r[0]),o(r[1]),o(r[2]),o(Math.max(nt(l/2),64)),o(n[1]),o(Math.max(nt(s[1]-n[1]),16)),o(a)]}function ju(i){let t=ig(i),e=sg(t,Ia(i)),n=new Map(i.plants.map((h,f)=>[h.id,f])),s=rg(e),r=new Map,a=Rc(i);for(let h of i.controllers){let f=[],u=a.get(h.id);h.strings.forEach(d=>{for(let g=0;g<d.count;g++){let y=u[f.length],m=y?n.get(y):void 0,p=m!==void 0?vi(m):Tc;f.push([0,0,0,d.count>1?Math.trunc(g*65535/(d.count-1)):0,g*2185&65535,32768,0,p])}}),r.set(h.id,f)}let o=[];if(s){let h=s.centre,f=d=>{let g=d.map((y,m)=>nt(y-h[m]));return nt(Math.sqrt(nt(nt(nt(g[0]*g[0])+nt(g[1]*g[1]))+nt(g[2]*g[2]))))},u=Math.max(e.reduce((d,g)=>Math.max(d,f(g.yard)),0),nt(.05));for(let d of e){let g=r.get(d.controllerID);if(!g||d.index>=g.length)continue;let y=d.yard.map((b,x)=>nt(b-h[x])),m=nt(nt(Math.atan2(d.local[2],d.local[0]))/nt(2*Math.PI));m<0&&(m=nt(m+1));let p=g[d.index][7];g[d.index]=[Sc(s,y[0]),Sc(s,y[1]),Sc(s,y[2]),Ec(nt(d.local[1]/d.plantHeight)),Math.trunc(nt(m*65536))&65535,Ec(nt(nt(Math.sqrt(nt(nt(d.local[0]*d.local[0])+nt(d.local[2]*d.local[2]))))/d.plantRadius)),Ec(nt(f(d.yard)/u)),p]}for(let d=0;d<Gu;d++){let g=new Set(i.plants.filter((y,m)=>vi(m)===d&&d!==Tc).map(y=>y.id));o=o.concat(Wu(e.filter(y=>g.has(y.plantID)),s))}}else for(let h=0;h<Gu;h++)o=o.concat(Ac);let l=0,c=i.controllers.map(h=>{let f={id:h.id,base:l,geo:r.get(h.id)};return l+=h.strings.reduce((u,d)=>u+d.count,0),f});return{placed:t,controllers:c,zoneFrames:o,groupFrame:h=>{if(!s)return Ac.slice();let f=new Set(h);return Wu(h.length?e.filter(u=>f.has(u.plantID)):e,s)}}}var Ar=i=>!!(ue(i)?.usesDirection||ue(i)?.usesView),re=(i,t,e={})=>({id:i,name:t,usesPalette:!0,usesColor1:!1,usesColor2:!1,...e}),jn=[re(0,"Solid",{usesPalette:!1,usesColor1:!0}),re(1,"Gradient",{scaleLabel:"Repeats",usesDirection:!0,dirDefault:"Up each prop"}),re(2,"Spiral",{scaleLabel:"Twists"}),re(3,"Stripes",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Twists"}),re(4,"Sweep",{scaleLabel:"Thickness",usesDirection:!0,dirDefault:"Random each pass"}),re(5,"Rings",{scaleLabel:"Rings",usesDirection:!0,dirDefault:"Up each prop"}),re(6,"Beam",{scaleLabel:"Beam width"}),re(7,"Pulse",{scaleLabel:"Rings"}),re(8,"Twinkle",{scaleLabel:"Density"}),re(9,"Glitter",{scaleLabel:"Sparkle"}),re(10,"Plasma",{scaleLabel:"Detail",usesDirection:!0,dirDefault:"Swirl in place"}),re(11,"Fire",{usesPalette:!1,scaleLabel:"Height"}),re(12,"Snow",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Flake size"}),re(13,"Chase",{scaleLabel:"Spacing"}),re(14,"Flash",{scaleLabel:"Decay"}),re(15,"Meteor",{scaleLabel:"Lane width",usesDirection:!0,dirDefault:"Falling"}),re(16,"Ripple",{scaleLabel:"Thickness"}),re(17,"Spin",{scaleLabel:"Twists",usesDirection:!0,dirDefault:"Around the vertical"}),re(18,"Clouds",{scaleLabel:"Cloud size",usesDirection:!0,dirDefault:"Drift right"}),re(19,"Bars",{scaleLabel:"Bars",usesView:!0}),re(20,"Wave",{scaleLabel:"Thickness",usesView:!0}),re(21,"Radar",{scaleLabel:"Trail",usesView:!0}),re(22,"Tunnel",{scaleLabel:"Rings",usesView:!0}),re(23,"Checker",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Square size",usesView:!0})],Da=[re(200,"Marquee",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0}),re(201,"Video",{usesPalette:!1,scaleLabel:"Zoom",usesView:!0,online:!0,usesMedia:!0}),re(202,"Countdown",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0,usesTarget:!0})],Ua=[...jn,...Da],ue=i=>i>=200?Da.find(t=>t.id===i):jn[i];function hn(i,t){let e=i*Math.PI/180,n=t*Math.PI/180,s=r=>r<0?-Math.round(-r):Math.round(r);return[Math.cos(n)*Math.cos(e),Math.sin(n),-Math.cos(n)*Math.sin(e)].map(r=>s(r*4096))}var Ju=[{name:"Street",yaw:90,pitch:0},{name:"Behind",yaw:270,pitch:0},{name:"Left side",yaw:0,pitch:0},{name:"Right side",yaw:180,pitch:0},{name:"Above",yaw:90,pitch:-90},{name:"Below",yaw:90,pitch:90}],Ku=[{name:"Up",yaw:0,pitch:90},{name:"Down",yaw:0,pitch:-90},{name:"Right",yaw:0,pitch:0},{name:"Left",yaw:180,pitch:0},{name:"Away",yaw:90,pitch:0},{name:"Towards",yaw:270,pitch:0}],un=[{id:0,name:"Custom",colors:[]},{id:1,name:"Rainbow",colors:[16711680,16764928,65280,57599,255,16711872]},{id:2,name:"Christmas",colors:[14680064,35328,16777215,35328]},{id:3,name:"Ice",colors:[6224,24831,8446207,16777215]},{id:4,name:"Fire",colors:[4194304,16719872,16752640,16773248]},{id:5,name:"Candy cane",colors:[16711680,16711680,16777215,16777215]},{id:6,name:"Warm gold",colors:[16747032,16762960,16734720]},{id:7,name:"Aurora",colors:[65376,41215,7340287,65472,16544]}],bs=i=>(i+1)*32;var Ms={grid:"Grid",cone:"Cone (mega tree)",polyline:"Polyline",circle:"Circle",arch:"Arch",panel:"Panel (matrix)",rings:"Rings (concentric)"};function In(i){let t={kind:i,count:50,perMetre:null,width:1,height:1,topWidth:0,rows:10,columns:10,start:"left",vertical:!1,zigzag:!0,spiral:!1,turns:6,flat:!1,startAngle:270,clockwise:!1,reverse:!1,points:[]};switch(i){case"grid":return{...t,width:1,height:.6,rows:12,columns:20,count:240,start:"bottomLeft"};case"cone":return{...t,width:1.2,height:2,columns:16,count:800,start:"bottom"};case"polyline":return{...t,count:60,perMetre:30,points:[{x:-1,y:0,z:0},{x:1,y:0,z:0}]};case"circle":return{...t,width:.6,count:60};case"arch":return{...t,width:1.5,height:.8,count:50,start:"left"};case"panel":return{...t,rows:8,columns:32,count:256,pitch:.01,tilesX:1,tilesY:1,start:"topLeft",vertical:!0,zigzag:!0};case"rings":return{...t,...$i[0].shape,ringCounts:[...$i[0].shape.ringCounts],count:241,pitch:.0125,start:"outer",startAngle:90,clockwise:!0,zigzag:!1}}}var $i=[{name:"241-LED disc (9 rings)",shape:{ringCounts:[1,8,12,16,24,32,40,48,60],rows:9,width:0,ringGap:.01}},{name:"93-LED disc (6 rings)",shape:{ringCounts:[1,8,12,16,24,32],rows:6,width:0,ringGap:.01}}];function Ss(i){if(i.ringCounts?.length)return i.ringCounts.map(n=>Math.max(1,Math.round(n)));let t=Math.max(.001,i.pitch??.0333),e=Math.max(0,i.ringGap??.05);return Array.from({length:Math.max(1,Math.round(i.rows))},(n,s)=>{let r=Math.max(0,i.width)/2+s*e;return Math.max(1,Math.round(2*Math.PI*r/t))})}function ag(i){let t=Ss(i),e=Math.max(0,i.ringGap??.05),n=t.map((l,c)=>Math.max(0,i.width)/2+c*e),s=n[n.length-1],r=t.map((l,c)=>c);i.start!=="inner"&&r.reverse();let a=i.startAngle*Math.PI/180,o=[];return r.forEach((l,c)=>{let h=t[l],f=n[l],u=(i.clockwise?-1:1)*(i.zigzag&&c%2===1?-1:1);for(let d=0;d<h;d++){let g=a+u*2*Math.PI*d/h,y=f*Math.cos(g),m=f*Math.sin(g);o.push(i.flat?[y,0,-m]:[y,s+m,0])}}),o}var Na=(i,t)=>Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]),td=i=>i.reduce((t,e,n)=>n?t+Na(i[n-1],e):0,0);function og(i,t,e=!1){if(!i.length||t<=0)return[];let n=e?[...i,i[0]]:i,s=td(n);if(t===1||s<=0)return Array.from({length:t},()=>[...n[0]]);let r=s/(e?t:t-1),a=[],o=0,l=0;for(let c=0;c<t;c++){let h=Math.min(c*r,s);for(;o<n.length-2&&l+Na(n[o],n[o+1])<h;)l+=Na(n[o],n[o+1]),o++;let f=n[o],u=n[o+1]??f,d=Na(f,u),g=d>0?Math.min(Math.max((h-l)/d,0),1):0;a.push([f[0]+(u[0]-f[0])*g,f[1]+(u[1]-f[1])*g,f[2]+(u[2]-f[2])*g])}return a}var lg=(i,t)=>i.perMetre&&i.perMetre>0?Math.max(1,Math.round(t*i.perMetre)):Math.max(1,Math.round(i.count));function cg(i){switch(i.kind){case"circle":{let e=i.width/2,n=i.startAngle*Math.PI/180,s=i.clockwise?-1:1,r=[];for(let a=0;a<256;a++){let o=n+s*(2*Math.PI*a)/256;r.push(i.flat?[e*Math.cos(o),0,-e*Math.sin(o)]:[e*Math.cos(o),e+e*Math.sin(o),0])}return{pts:r,closed:!0}}case"arch":{let e=[];for(let n=0;n<=256;n++){let s=Math.PI-Math.PI*n/256;e.push([i.width/2*Math.cos(s),i.height*Math.sin(s),0])}return i.start==="right"&&e.reverse(),{pts:e,closed:!1}}case"cone":{let e=[],n=Math.max(16,Math.ceil(Math.abs(i.turns)*64));for(let s=0;s<=n;s++){let r=s/n,a=i.width/2*(1-r)+i.topWidth/2*r,o=2*Math.PI*i.turns*r;e.push([a*Math.sin(o),i.height*r,a*Math.cos(o)])}return i.start==="top"&&e.reverse(),{pts:e,closed:!1}}default:{let e=i.points.map(n=>[n.x,n.y,n.z]);return i.reverse&&e.reverse(),{pts:e.length?e:[[0,0,0]],closed:!1}}}}function hg(i){if(i.kind==="panel")return ug(i);if(i.kind==="rings")return ag(i);if(i.kind==="grid"){let n=Math.max(1,Math.round(i.rows)),s=Math.max(1,Math.round(i.columns)),r=u=>s>1?i.width*(u/(s-1)-.5):0,a=u=>n>1?i.height*u/(n-1):0,o=i.start.startsWith("top"),l=i.start.endsWith("Right"),c=[],h=i.vertical?s:n,f=i.vertical?n:s;for(let u=0;u<h;u++){let d=i.zigzag&&u%2===1;for(let g=0;g<f;g++){let y=d?f-1-g:g,m,p;i.vertical?(m=l?s-1-u:u,p=o?n-1-y:y):(p=o?n-1-u:u,m=l?s-1-y:y),c.push([r(m),a(p),0])}}return c}if(i.kind==="cone"&&!i.spiral){let n=Math.max(1,Math.round(i.columns)),s=i.width/2,r=i.topWidth/2,a=Math.hypot(i.height,s-r),o=i.perMetre&&i.perMetre>0?Math.max(1,Math.round(a*i.perMetre)):Math.max(1,Math.floor(i.count/n)),l=[];for(let c=0;c<n;c++){let h=2*Math.PI*c/n,f=i.start!=="top"!==(i.zigzag&&c%2===1);for(let u=0;u<o;u++){let d=o>1?u/(o-1):0,g=f?d:1-d,y=s*(1-g)+r*g;l.push([y*Math.sin(h),i.height*g,y*Math.cos(h)])}}return l}let{pts:t,closed:e}=cg(i);return og(t,lg(i,td(e?[...t,t[0]]:t)),e)}function Qu(i,t,e,n,s){let r=e.startsWith("top"),a=e.endsWith("Right"),o=[],l=n?t:i,c=n?i:t;for(let h=0;h<l;h++){let f=s&&h%2===1;for(let u=0;u<c;u++){let d=f?c-1-u:u;n?o.push([a?t-1-h:h,r?i-1-d:d]):o.push([a?t-1-d:d,r?i-1-h:h])}}return o}function ug(i){let t=Math.max(1,Math.round(i.rows)),e=Math.max(1,Math.round(i.columns)),n=Math.max(1,Math.round(i.tilesX??1)),s=Math.max(1,Math.round(i.tilesY??1)),r=Math.max(.001,i.pitch??.01),a=Math.max(.001,i.rowPitch??r),o=n*e*r,l=Qu(t,e,i.start,i.vertical,i.zigzag),c=Qu(s,n,i.start,!1,!1),h=[];for(let[f,u]of c)for(let[d,g]of l)h.push([(f*e+d+.5)*r-o/2,(u*t+g)*a,0]);return h}var dg=()=>Date.now()/1e3-978307200;function Wi(i){let t=hg(i),e=t.map(([r,a,o])=>({x:r,y:a,z:o,quality:3})),n=Math.max(.01,...t.map(r=>r[1])),s=Math.max(.01,...t.map(r=>Math.hypot(r[0],r[2])));return{date:dg(),height:n,radius:s,layout:[],leds:e,portable:!0}}var ed=(i,t)=>Zn(i,t).flatMap(e=>Array.from({length:e.count},(n,s)=>`${e.controller.id}/${e.stringIndex}/${e.start+s}`));function nd(i,t){let e=[],n=[];for(let s of t.plants){let r=i.plants.find(f=>f.id===s.id);if(!r?.map||!tn(i,r))continue;let a=ed(i,r),o=ed(t,s);if(a.length===o.length&&a.every((f,u)=>f===o[u])||!o.length)continue;if(s.shape&&!s.shape.perMetre){let f={...s.shape,count:o.length},u=Wi(f);if(u.leds.length===o.length){s.shape=f,s.map={...u,portable:s.map?.portable??!0},e.push(s.name);continue}}let l=new Map(a.map((f,u)=>[f,u])),c=r.map.leds,h=fg(o.map(f=>{let u=l.get(f);return u===void 0?null:{...c[u]}}),c[0]);s.map={...s.map,leds:h},n.push(s.name)}return{redrawn:e,trimmed:n}}function fg(i,t){let e=i.map((n,s)=>n?s:-1).filter(n=>n>=0);return i.map((n,s)=>{if(n)return n;let r=e.filter(h=>h<s).pop(),a=e.find(h=>h>s),o=r!==void 0?i[r]:null,l=a!==void 0?i[a]:null;if(o&&l){let h=(s-r)/(a-r);return{x:o.x+(l.x-o.x)*h,y:o.y+(l.y-o.y)*h,z:o.z+(l.z-o.z)*h,quality:1}}let c=o??l??t;return{x:c.x,y:c.y,z:c.z,quality:1}})}var pg=()=>Date.now()/1e3-978307200,id=0,mg=()=>`00000000-0000-4000-8000-${(++id).toString(16).padStart(12,"0")}`,sd=[{id:"3c61059a1f20",name:"Front yard",host:"192.168.1.41"},{id:"3c61059a2b84",name:"House",host:"192.168.1.42"}],xi={id:"3c61059a7d21",name:"ESPectacle-7d21",ip:"192.168.1.57",fw:"1.14.0",board:"lolin_s2_mini"};function rd(){id=0;let[i,t]=sd,e=[],n=(r,a,o,l,c,h,f=0)=>{e.push({id:mg(),name:r,x:a,y:o,z:l,rotation:f,shape:c,map:Wi(c),parts:h.map(([u,d,g,y])=>({controller:u,string:d,start:g,count:y}))})};return n("Mega tree",-3.8,0,-.6,{...In("cone"),height:2.5,width:1.4,topWidth:.08,columns:12,count:360},[[i.id,0,0,360]]),n("Arch 1",2.2,0,.6,{...In("arch"),width:1.6,height:1,count:50},[[i.id,1,0,50]]),n("Arch 2",2.2,0,2.2,{...In("arch"),width:1.6,height:1,count:50},[[i.id,1,50,50]]),n("Eaves",0,3.02,-3.9,{...In("polyline"),perMetre:null,count:150,points:[{x:-6,y:0,z:0},{x:0,y:2,z:0},{x:6,y:0,z:0}]},[[t.id,0,0,150]]),n("Ring disc",0,3.25,-3.9,{...In("rings"),ringGap:.06},[[t.id,1,0,241]]),n("Sign",3.6,1.1,-3.9,{...In("panel"),pitch:.04},[[t.id,2,0,256]]),n("Wreath",-1.4,1.2,-3.88,{...In("circle"),width:.6,count:60},[[t.id,3,0,60]]),{controllers:[{...i,maxMilliamps:8e3,strings:[{pin:16,count:360,order:"GRB",plantID:null},{pin:17,count:100,order:"GRB",plantID:null}]},{...t,maxMilliamps:1e4,strings:[{pin:16,count:150,order:"GRB",plantID:null},{pin:17,count:241,order:"GRB",plantID:null},{pin:18,count:256,order:"GRB",plantID:null},{pin:21,count:60,order:"GRB",plantID:null}]}],plants:e,shows:[],state:{on:!0,fx:10,pal:1,bri:160,spd:96,scl:128,c1:16711680,c2:40960},yard:{front:0},area:{date:pg(),pointCount:0},schedule:null}}function ad(){let i=7,t=()=>(i=i*16807%2147483647)/2147483647,e=[],n=(o,l,c,h,f,u,d=18)=>{let g=(t()-.5)*d;e.push([o,l,c,h+g,f+g,u+g])};for(let o=0;o<42e3;o++){let l=-8+t()*16,c=-3.9+t()*11;l>1.5&&l<2.9?n(l,0,c,120,118,112,14):n(l,t()*.03,c,46,92+t()*30,40,22)}let s=(o,l)=>{let c=o>-5&&o<-3&&l>1&&l<2.2||o>2.6&&o<4.6&&l>1.7&&l<2.6;return o>-1.85&&o<-.95&&l<2.1?[92,52,32]:c?[40,52,70]:[196,184,160]};for(let o=0;o<26e3;o++){let l=-6+t()*12,c=t()*5;if(c>3&&c-3>2*(1-Math.abs(l)/6))continue;let h=c>3?[150,140,122]:s(l,c);n(l,c,-4+t()*.02,h[0],h[1],h[2])}for(let o=0;o<3e3;o++){let l=-6.3+t()*12.6;n(l,3+2*(1-Math.abs(l)/6)+.05,-4.05,70,66,64)}for(let o=0;o<4e3;o++){let l=t()<.5?-8:8;n(l,t()*.9,-3.9+t()*11,140,110,80)}let r=new ArrayBuffer(8+e.length*16),a=new DataView(r);return a.setUint32(0,826362964,!0),a.setUint32(4,e.length,!0),e.forEach(([o,l,c,h,f,u],d)=>{let g=8+d*16;a.setFloat32(g,o,!0),a.setFloat32(g+4,l,!0),a.setFloat32(g+8,c,!0);let y=m=>Math.max(0,Math.min(255,Math.round(m)));a.setUint8(g+12,y(h)),a.setUint8(g+13,y(f)),a.setUint8(g+14,y(u))}),r}var od=new TextEncoder,Pc=new TextDecoder;function gg(i,t,e){let n=new Uint8Array(512),s=(l,c,h)=>n.set(od.encode(l).slice(0,h),c),r=(l,c)=>l.toString(8).padStart(c-1,"0")+"\0",a="";if(od.encode(i).length>100){let l=i.lastIndexOf("/",154);a=i.slice(0,l),i=i.slice(l+1)}s(i,0,100),s(r(420,8),100,8),s(r(0,8),108,8),s(r(0,8),116,8),s(r(t,12),124,12),s(r(Math.floor(e/1e3),12),136,12),s("        ",148,8),n[156]=48,s("ustar\0",257,6),s("00",263,2),s(a,345,155);let o=0;for(let l of n)o+=l;return s(o.toString(8).padStart(6,"0")+"\0 ",148,8),n}function ld(i){let t=[],e=Date.now();for(let r of i){t.push(gg(r.name,r.data.length,e),r.data);let a=(512-r.data.length%512)%512;a&&t.push(new Uint8Array(a))}t.push(new Uint8Array(1024));let n=new Uint8Array(t.reduce((r,a)=>r+a.length,0)),s=0;for(let r of t)n.set(r,s),s+=r.length;return n}function cd(i){let t=[],e=(r,a)=>{let o=i.subarray(r,r+a),l=o.indexOf(0);return Pc.decode(l<0?o:o.subarray(0,l))},n=0,s=null;for(;n+512<=i.length&&!i.subarray(n,n+512).every(h=>h===0);){let r=parseInt(e(n+124,12).trim()||"0",8),a=String.fromCharCode(i[n+156]||48),o=e(n+0,100),l=e(n+345,155);l&&(o=l+"/"+o);let c=i.subarray(n+512,n+512+r);if(a==="x"){let h=/\d+ path=([^\n]*)\n/.exec(Pc.decode(c));s=h?h[1]:null}else a==="L"?s=Pc.decode(c).replace(/\0.*$/s,""):((a==="0"||a==="\0")&&t.push({name:(s??o).replace(/^\.\//,""),data:c.slice()}),s=null);n+=512+Math.ceil(r/512)*512}return t}async function hd(i,t){return new Uint8Array(await new Response(new Blob([i]).stream().pipeThrough(t)).arrayBuffer())}var ud=i=>hd(i,new CompressionStream("gzip")),dd=i=>hd(i,new DecompressionStream("gzip"));var Oa="espectacle-demo:",Oc=new Map,Cr=i=>{try{return localStorage.getItem(Oa+i)}catch{return Oc.get(i)??null}},Xi=(i,t)=>{try{localStorage.setItem(Oa+i,t)}catch{Oc.set(i,t)}};try{localStorage.getItem("tl-view")||localStorage.setItem("tl-view",JSON.stringify({scan:.45}))}catch{}var Ba=new Promise(i=>{try{let t=indexedDB.open("espectacle-demo",1);t.onupgradeneeded=()=>t.result.createObjectStore("files"),t.onsuccess=()=>i(t.result),t.onerror=()=>i(null)}catch{i(null)}}),Ha=new Map;async function Dc(i){let t=await Ba;return t?new Promise(e=>{let n=t.transaction("files").objectStore("files").get(i);n.onsuccess=()=>e(n.result??null),n.onerror=()=>e(null)}):Ha.get(i)??null}async function ka(i,t){let e=await Ba;if(!e){Ha.set(i,t);return}await new Promise(n=>{let s=e.transaction("files","readwrite");s.objectStore("files").put(t,i),s.oncomplete=s.onerror=()=>n(null)})}async function yg(){let i=await Ba;return i?new Promise(t=>{let e=i.transaction("files").objectStore("files").getAllKeys();e.onsuccess=()=>t(e.result),e.onerror=()=>t([])}):[...Ha.keys()]}async function md(){Ha.clear();let i=await Ba;i&&await new Promise(t=>{let e=i.transaction("files","readwrite");e.objectStore("files").clear(),e.oncomplete=e.onerror=()=>t(null)})}function Ue(){let i=Cr("project");if(i)try{return JSON.parse(i)}catch{}let t={revision:1,updated:new Date().toISOString(),data:rd()};return Xi("project",JSON.stringify(t)),t}function Es(i,t=0){let e={revision:Math.max(Ue().revision,t)+1,updated:new Date().toISOString(),data:i};return Xi("project",JSON.stringify(e)),e}var Uc=()=>({timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",mqtt:{enabled:!1,host:"",port:1883,username:"",password:"",prefix:"homeassistant"},messages:{plants:[],seconds:30,color:16777215,scale:128},build:{wifiSsid:"",wifiPassword:"",serverUrl:""},music:{enabled:!1,haUrl:"",token:"",entity:"",volume:-1,delayMs:0}});function za(i,t){if(!t||typeof t!="object")return i;for(let[e,n]of Object.entries(t)){let s=i[e];i[e]=s&&typeof s=="object"&&!Array.isArray(s)&&n&&typeof n=="object"&&!Array.isArray(n)?za(s,n):n}return i}var Fa=()=>{try{return za(Uc(),JSON.parse(Cr("settings")??"{}"))}catch{return Uc()}},fd=()=>{let i=Fa();return{...i,mqtt:{...i.mqtt,password:"",passwordSet:!!i.mqtt.password},build:{...i.build,wifiPassword:"",wifiPasswordSet:!!i.build.wifiPassword},music:{...i.music,token:"",tokenSet:!!i.music.token},mqttStatus:i.mqtt.enabled?"Not connected: the demo has no server to connect from.":""}},vg=Date.now(),xg=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)];function Lc(i){return{id:i.id,name:i.name,ip:i.host,fw:"1.14.0",board:"lolin_s2_mini",chip:"ESP32-S2",offLeds:!0,khz:!0,strings:i.strings.map(t=>({pin:t.pin,count:t.count,order:t.order,off:Gi(t),khz:t.khz??800})),pins:xg,maxLeds:1500,maxStrings:4,maxMilliamps:i.maxMilliamps,ota:!0,ddp:!0,up:Date.now()-vg+3*36e5,ssid:"Demo WiFi",rssi:-52-i.id.charCodeAt(i.id.length-1)%9}}var qi=new Map,oe=(i={ok:!0})=>({json:i}),Ye=(i,t)=>({status:i,json:{error:t}}),Ic=i=>Ye(501,`${i} needs a real ESPectacle server \u2013 this is the demo, running only in your browser.`);async function ws(i){try{return typeof i?.body=="string"?JSON.parse(i.body):{}}catch{return{}}}async function pd(i){let t=i?.body;return t instanceof Blob?t:t instanceof ArrayBuffer||ArrayBuffer.isView(t)?new Blob([t]):new Blob([typeof t=="string"?t:""])}async function gd(i,t,e){let s=new URL(t,"http://demo").pathname,r;if(s==="/api/login")return oe();if(s==="/api/project"&&i==="GET")return oe(Ue());if(s==="/api/project"&&i==="PUT"){let{baseRevision:a,data:o,force:l}=await ws(e),c=Ue();if(!l&&Number(a)!==c.revision)return{status:409,json:{error:"conflict",...c}};let h=Es(o);return oe({revision:h.revision,updated:h.updated})}if(s==="/api/area"){let a=await Dc("area");return!a&&!Cr("noarea")&&(a=new Blob([ad()]),await ka("area",a)),a?{body:a,type:"application/octet-stream"}:Ye(404,"no yard scan")}if(s==="/api/status")return oe(Object.fromEntries(Ue().data.controllers.map(a=>[a.id,Lc(a)])));if(s==="/api/geometry/status")return oe({sending:!1,controllers:Object.fromEntries(Ue().data.controllers.map(a=>[a.id,"current"]))});if(s.startsWith("/api/schedule/")){s.endsWith("/pause")&&Xi("paused","1"),s.endsWith("/resume")&&Xi("paused","");let a=Ue().data.schedule,o=new Date,l=Cr("paused")?null:Er(a,o),c=Vu(a,o);return oe({enabled:!!a?.enabled,active:l?{id:l.id,name:l.name}:null,show:null,manual:!1,next:c?{id:c.schedule.id,name:c.schedule.name,at:c.at.getTime()}:null,pausedUntilEnd:!!Cr("paused")&&!!Er(a,o),message:null})}if(s==="/api/lights/state")return oe(Ue().data.controllers.map(a=>({id:a.id,ok:!0})));if(s==="/api/lights/frame"||s==="/api/lights/live"||s.startsWith("/api/online/"))return oe();if(s==="/api/devices"){let a=Ue().data;return oe({firmware:[],devices:a.controllers.map(o=>({id:o.id,name:o.name,host:o.host,maxMilliamps:o.maxMilliamps,strings:o.strings.map(l=>({pin:l.pin,count:l.count,order:l.order,off:Gi(l),khz:l.khz??800})),leds:o.strings.reduce((l,c)=>l+c.count,0),online:!0,info:Lc(o),update:null,best:null,updateAvailable:!1,compatible:[]})),found:a.controllers.some(o=>o.id===xi.id)?[]:[{...xi}]})}if(s==="/api/devices/add"){let a=await ws(e),o=structuredClone(Ue().data);if(a.id===xi.id||!a.id&&!a.host)o.controllers.some(l=>l.id===xi.id)||o.controllers.push({id:xi.id,name:xi.name,host:xi.ip,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]});else{let l=String(a.host??"").trim();if(!/^[\w.-]+(:\d+)?$/.test(l))return Ye(400,"give the controller's address, e.g. 192.168.1.50");let c="demo"+Array.from(l).reduce((h,f)=>h*31+f.charCodeAt(0)>>>0,7).toString(16).padStart(8,"0");o.controllers.some(h=>h.id===c)||o.controllers.push({id:c,name:`Controller at ${l}`,host:l,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]})}return Es(o),oe({ok:!0,updated:!1})}if(r=/^\/api\/devices\/([^/]+)\/config$/.exec(s)){let{name:a,maxMilliamps:o,strings:l}=await ws(e),c=structuredClone(Ue().data),h=c.controllers.find(f=>f.id===decodeURIComponent(r[1]));return h?String(a??"").trim()?!Array.isArray(l)||!l.length||l.length>4?Ye(400,"between 1 and 4 strings"):new Set(l.map(f=>f.pin)).size!==l.length?Ye(400,"GPIO pin used twice"):l.reduce((f,u)=>f+u.count,0)>1500?Ye(400,"too many LEDs (1500 at most)"):(h.name=String(a).trim(),h.maxMilliamps=Number(o)||h.maxMilliamps,h.strings=l.map((f,u)=>{let d=Gi({count:f.count,off:f.off??[]}),g=Math.max(400,Math.min(800,Math.round(Number(f.khz)||800)));return{pin:f.pin,count:f.count,order:f.order,plantID:h.strings[u]?.plantID??null,...d.length?{off:d}:{},...g!==800?{khz:g}:{}}}),nd(Ue().data,c),Es(c),oe({ok:!0,info:Lc(h)})):Ye(400,"give it a name"):Ye(404,"no such controller")}if((r=/^\/api\/devices\/([^/]+)$/.exec(s))&&i==="DELETE"){let a=structuredClone(Ue().data);return a.controllers=a.controllers.filter(o=>o.id!==decodeURIComponent(r[1])),Es(a),oe()}if(/^\/api\/devices\/[^/]+\/(identify|reboot)$/.test(s))return oe();if(/^\/api\/devices\/[^/]+\/update$/.test(s)||s.startsWith("/api/firmware/"))return Ic("Updating firmware");if(s==="/api/builds/boards"){let a=Fa();return oe({ok:!1,reason:"Building firmware needs a real ESPectacle server (it runs PlatformIO) \u2013 this is the demo.",boards:[{id:"lolin_s2_mini",label:"Wemos/Lolin S2 Mini"},{id:"esp32-s3-n16r8",label:"ESP32-S3 N16R8"},{id:"esp32dev",label:"ESP32 (WROOM)"}],settings:{wifiSsid:a.build.wifiSsid,serverUrl:a.build.serverUrl}})}if(s.startsWith("/api/builds"))return Ic("Building firmware");if(s==="/api/settings"&&i==="GET")return oe(fd());if(s==="/api/settings"&&i==="PUT"){let a=await ws(e),o=Fa(),l=za(structuredClone(o),a);return a.mqtt&&!a.mqtt.password&&(l.mqtt.password=o.mqtt.password),a.music&&!a.music.token&&(l.music.token=o.music.token),a.build&&!a.build.wifiPassword&&a.build.wifiSsid===o.build.wifiSsid&&(l.build.wifiPassword=o.build.wifiPassword),Xi("settings",JSON.stringify(l)),oe(fd())}if(s==="/api/props/looks"){let a=Ue().data,o=a.plants.filter((l,c)=>c<30&&tn(a,l));return oe({looks:Object.fromEntries(qi),own:Object.fromEntries(o.map(l=>[l.id,qi.get(l.id)??null]))})}if(s==="/api/props/look"&&i==="PUT"){let a=await ws(e);return a.look?qi.set(String(a.prop),{...a.look,fixed:!0}):qi.delete(String(a.prop)),oe({})}if(s==="/api/props/follow"||s==="/api/ha/props/follow")return qi.clear(),oe({});if(s==="/api/ha/state"){let a=Ue().data;return oe({props:a.plants.filter(o=>qi.has(o.id)).map(o=>{let l=qi.get(o.id);return{id:o.id,name:o.name,own:!0,fixed:!0,on:l.on,effect:ue(l.fx)?.name??String(l.fx)}})})}if(s==="/api/ha/look"&&i==="POST"){let a=await ws(e),o=Ue();return typeof a.on=="boolean"&&(o.data.state.on=a.on),a.scene!==void 0&&(o.data.state.scene=a.scene||null),Es(o.data),oe({})}if(s.startsWith("/api/ha/"))return oe();if(s==="/api/speakers")return oe({addon:!1,players:[],error:"Speakers need a real ESPectacle server \u2013 this is the demo."});if(r=/^\/api\/audio\/(.+)$/.exec(s)){let a=decodeURIComponent(r[1]);if(i==="PUT")return await ka("audio/"+a,await pd(e)),oe();let o=await Dc("audio/"+a);return o?{body:o,type:o.type||"audio/mpeg"}:Ye(404,"no such music file")}return s==="/api/media"?oe([]):s.startsWith("/api/media/")?i==="PUT"?Ic("Converting videos"):Ye(404,"no such video"):s==="/api/restore"?bg(await pd(e)):Ye(404,`the demo doesn't do ${i} ${s}`)}async function _g(){let i=new TextEncoder,t=[{name:"project.json",data:i.encode(JSON.stringify(Ue()))},{name:"settings.json",data:i.encode(JSON.stringify(Fa(),null,2))}];for(let e of await yg()){let n=await Dc(e);n&&t.push({name:e==="area"?"area.bin":e,data:new Uint8Array(await n.arrayBuffer())})}return new Blob([await ud(ld(t))],{type:"application/gzip"})}async function bg(i){let t;try{t=cd(await dd(new Uint8Array(await i.arrayBuffer())))}catch{return Ye(400,"that file isn't an ESPectacle backup (.tar.gz), or it is damaged")}let e=h=>t.find(f=>f.name===h),n=e("project.json");if(!n)return Ye(400,"that isn't an ESPectacle backup (there is no project in it)");let s=JSON.parse(new TextDecoder().decode(n.data)),r=s?.data??s;if(!Array.isArray(r?.plants)||!Array.isArray(r?.controllers))return Ye(400,"the project in that backup is damaged");Es(r,Number(s?.revision)||0);let a=[`the project (${r.plants.length} props, ${r.controllers.length} controllers)`],o=e("settings.json");o&&(Xi("settings",JSON.stringify(za(Uc(),JSON.parse(new TextDecoder().decode(o.data))))),a.push("settings"));let l=e("area.bin");await md(),l?(await ka("area",new Blob([l.data])),a.push("the yard scan")):Xi("noarea","1");let c=t.filter(h=>h.name.startsWith("audio/")&&h.name.length>6);for(let h of c)await ka(h.name,new Blob([h.data]));return c.length&&a.push(`${c.length} music file${c.length===1?"":"s"}`),oe({ok:!0,restored:a})}async function yd(){try{for(let i of Object.keys(localStorage))i.startsWith(Oa)&&localStorage.removeItem(i)}catch{Oc.clear()}await md(),location.reload()}var Bc=i=>i.startsWith("/api/")||i.startsWith("/api?"),Mg=window.fetch.bind(window);window.fetch=async(i,t)=>{let e=typeof i=="string"?i:i instanceof URL?i.pathname+i.search:i.url;if(!Bc(e))return Mg(i,t);let n=(t?.method??(i instanceof Request?i.method:"GET")).toUpperCase();try{let s=await gd(n,e,t);return s.json!==void 0?new Response(JSON.stringify(s.json),{status:s.status??200,headers:{"Content-Type":"application/json"}}):new Response(s.body??null,{status:s.status??200,headers:s.type?{"Content-Type":s.type}:{}})}catch(s){return new Response(JSON.stringify({error:s.message}),{status:500,headers:{"Content-Type":"application/json"}})}};var Nc=new Set,kc=class extends EventTarget{onmessage=null;onerror=null;readyState=1;constructor(){super(),Nc.add(this)}close(){Nc.delete(this),this.readyState=2}};window.addEventListener("storage",i=>{if(!(i.key!==Oa+"project"||!i.newValue))try{let t=new MessageEvent("message",{data:JSON.stringify({revision:JSON.parse(i.newValue).revision})});for(let e of Nc)e.onmessage?.(t),e.dispatchEvent(t)}catch{}});var Sg=window.EventSource;window.EventSource=function(i,t){return Bc(String(i))?new kc:new Sg(i,t)};var wg=window.XMLHttpRequest,Fc=class extends wg{demoPath=null;demoStatus=0;demoText="";open(t,e,...n){let s=String(e);if(Bc(s)){this.demoPath=s;return}super.open(t,e,...n)}setRequestHeader(t,e){this.demoPath||super.setRequestHeader(t,e)}send(t){if(!this.demoPath){super.send(t);return}gd("POST",this.demoPath,{method:"POST",body:t}).then(e=>{this.demoStatus=e.status??200,this.demoText=JSON.stringify(e.json??{}),this.upload.onload?.(new ProgressEvent("load")),this.onload?.(new ProgressEvent("load"))})}get status(){return this.demoPath?this.demoStatus:super.status}get responseText(){return this.demoPath?this.demoText:super.responseText}};window.XMLHttpRequest=Fc;document.addEventListener("click",i=>{i.target?.closest?.('a[href="/api/backup"]')&&(i.preventDefault(),_g().then(e=>{let n=a=>String(a).padStart(2,"0"),s=new Date,r=document.createElement("a");r.href=URL.createObjectURL(e),r.download=`espectacle-demo-backup-${s.getFullYear()}-${n(s.getMonth()+1)}-${n(s.getDate())}.tar.gz`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e4)}))},!0);var Rr=class extends Error{},Pr=class extends Error{constructor(e){super("The project was changed somewhere else.");this.current=e}};async function vd(i,t={}){let e=await fetch(i,{credentials:"same-origin",...t});if(e.status===401)throw new Rr("login required");return e}async function Jn(i,t){let e=await vd(i,t),n=await e.json().catch(()=>({}));if(e.status===409)throw new Pr(n);if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n}var en={login:i=>Jn("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:i})}),project:()=>Jn("/api/project"),saveProject:(i,t)=>Jn("/api/project",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({baseRevision:t,data:i})}),area:async()=>{let i=await vd("/api/area");return i.ok?i.arrayBuffer():null},status:()=>Jn("/api/status"),scheduleStatus:()=>Jn("/api/schedule/status"),geometryStatus:()=>Jn("/api/geometry/status"),schedulePause:()=>Jn("/api/schedule/pause",{method:"POST"}),scheduleResume:()=>Jn("/api/schedule/resume",{method:"POST"}),setLights:i=>Jn("/api/lights/state",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)})};function xd(i){let t=new DataView(i);if(i.byteLength<8||t.getUint32(0,!0)!==826362964)return null;let e=t.getUint32(4,!0);if(i.byteLength<8+e*16)return null;let n=new Float32Array(e*3),s=new Uint8Array(e*3);for(let r=0;r<e;r++){let a=8+r*16;n[r*3]=t.getFloat32(a,!0),n[r*3+1]=t.getFloat32(a+4,!0),n[r*3+2]=t.getFloat32(a+8,!0),s[r*3]=t.getUint8(a+12),s[r*3+1]=t.getUint8(a+13),s[r*3+2]=t.getUint8(a+14)}return{positions:n,colors:s}}var _d=[1,0,1,0],Eg=new TextEncoder,Tg=()=>({env:{sinf:t=>Math.fround(Math.sin(t)),atanf:t=>Math.fround(Math.atan(t)),lroundf:t=>t<0?-Math.round(-t):Math.round(t)}}),Lr=class i{constructor(t){this.e=t}static async load(t="fx.wasm"){let{instance:e}=await WebAssembly.instantiateStreaming(fetch(t),Tg());return i.fromInstance(e)}static fromInstance(t){let e=t.exports;return e.fx_init(),new i(e)}get maxLEDs(){return this.e.max_leds()}setWall(t){this.e.set_wall(t)}writeTexts(t){let e=this.e.text_bytes(),n=this.e.texts_ptr(),s=new Uint8Array(this.e.memory.buffer);return t.slice(0,64).map((r,a)=>{let o=Eg.encode(r).subarray(0,e-1);return s.set(o,n+a*e),s[n+a*e+o.length]=0,a+1})}setZoneFrames(t){new Int16Array(this.e.memory.buffer,this.e.zone_frames_ptr(),t.length).set(t)}setGroupFrame(t){new Int16Array(this.e.memory.buffer,this.e.group_frame_ptr(),7).set(t)}static packGeo(t){let e=new ArrayBuffer(t.length*16),n=new DataView(e);return t.forEach((s,r)=>{let a=r*16;n.setInt16(a,s[0],!0),n.setInt16(a+2,s[1],!0),n.setInt16(a+4,s[2],!0),n.setUint16(a+6,s[3],!0),n.setUint16(a+8,s[4],!0),n.setUint16(a+10,s[5],!0),n.setUint16(a+12,s[6],!0),n.setUint8(a+14,s[7]),n.setUint8(a+15,0)}),new Uint8Array(e)}setZones(t){let e=[...new Set(t.filter(o=>o.text).map(o=>o.text.text))],n=this.writeTexts(e),s=new Map(e.map((o,l)=>[o,n[l]])),r=new Int32Array(this.e.memory.buffer,this.e.zone_in_ptr(),32*26),a=new Float64Array(this.e.memory.buffer,this.e.zone_ms_ptr(),32);r.fill(0);for(let o of t){if(o.zone<0||o.zone>=32)continue;let l=o.dir,c=o.text;r.set([1,o.fx,o.pal,o.bri,o.scl,o.rate,o.c1|0,o.c2|0,o.mode,...o.group.slice(0,7),l?1:0,l?l[0]:0,l?l[1]:0,l?l[2]:0,c?s.get(c.text)??0:0,...c?.box??_d,c?.target??0],o.zone*26),a[o.zone]=o.ms}}renderZones(t,e){let n=Math.min(t.length/16,this.maxLEDs);return new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),n*16).set(t.subarray(0,n*16)),this.e.render_zones(n,e),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),n*3)}render(t,e,n,s,r=0){let a=Math.min(t.length/16,this.maxLEDs);new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),a*16).set(t.subarray(0,a*16));let o=e.text,l=o?.box??_d,c=o?this.writeTexts([o.text])[0]:0;return this.e.render(a,e.fx,e.pal,e.bri,e.scl,e.rate,e.c1>>>0,e.c2>>>0,n,s,r,e.dir?1:0,e.dir?e.dir[0]:0,e.dir?e.dir[1]:0,e.dir?e.dir[2]:0,c,o?.target??0,l[0],l[1],l[2],l[3]),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),a*3)}};var $o="177",Ui={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Ni={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},jd=0,yh=1,Jd=2;var vh=1,Kd=2,Bn=3,ai=0,qe=1,gn=2,ci=0,Qi=1,Ks=2,xh=3,_h=4,Qd=5,Ai=100,tf=101,ef=102,nf=103,sf=104,rf=200,af=201,of=202,lf=203,go=204,yo=205,cf=206,hf=207,uf=208,df=209,ff=210,pf=211,mf=212,gf=213,yf=214,Wo=0,qo=1,Xo=2,ts=3,Yo=4,Zo=5,jo=6,Jo=7,bh=0,vf=1,xf=2,hi=0,_f=1,bf=2,Mf=3,Sf=4,wf=5,Ef=6,Tf=7;var Mh=300,as=301,os=302,Ko=303,Qo=304,ca=306,vo=1e3,Ti=1001,xo=1002,pn=1003,Af=1004;var ha=1005;var An=1006,tl=1007;var ki=1008;var Hn=1009,Sh=1010,wh=1011,Qs=1012,el=1013,Fi=1014,zn=1015,tr=1016,nl=1017,il=1018,er=1020,Eh=35902,Th=1021,Ah=1022,yn=1023,Gs=1026,nr=1027,Ch=1028,sl=1029,Rh=1030,rl=1031;var al=1033,ua=33776,da=33777,fa=33778,pa=33779,ol=35840,ll=35841,cl=35842,hl=35843,ul=36196,dl=37492,fl=37496,pl=37808,ml=37809,gl=37810,yl=37811,vl=37812,xl=37813,_l=37814,bl=37815,Ml=37816,Sl=37817,wl=37818,El=37819,Tl=37820,Al=37821,ma=36492,Cl=36494,Rl=36495,Ph=36283,Pl=36284,Ll=36285,Il=36286;var Vr=2300,_o=2301,mo=2302,hh=2400,uh=2401,dh=2402;var Cf=3200,Rf=3201;var Pf=0,Lf=1,ui="",We="srgb",es="srgb-linear",Gr="linear",ne="srgb";var Ki=7680;var fh=519,If=512,Df=513,Uf=514,Lh=515,Nf=516,kf=517,Ff=518,Of=519,bo=35044,Ih=35048;var Dh="300 es",Dn=2e3,$r=2001;var Un=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],bd=1234567,Hr=Math.PI/180,$s=180/Math.PI;function si(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[i&255]+Ne[i>>8&255]+Ne[i>>16&255]+Ne[i>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function Vt(i,t,e){return Math.max(t,Math.min(e,i))}function Uh(i,t){return(i%t+t)%t}function Ag(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Cg(i,t,e){return i!==t?(e-i)/(t-i):0}function zr(i,t,e){return(1-e)*i+e*t}function Rg(i,t,e,n){return zr(i,t,1-Math.exp(-e*n))}function Pg(i,t=1){return t-Math.abs(Uh(i,t*2)-t)}function Lg(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Ig(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Dg(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Ug(i,t){return i+Math.random()*(t-i)}function Ng(i){return i*(.5-Math.random())}function kg(i){i!==void 0&&(bd=i);let t=bd+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Fg(i){return i*Hr}function Og(i){return i*$s}function Bg(i){return(i&i-1)===0&&i!==0}function Hg(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function zg(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Vg(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),f=r((t-n)/2),u=a((t-n)/2),d=r((n-t)/2),g=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*f,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*f,o*c);break;case"ZXZ":i.set(l*f,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*d,o*c);break;case"YXY":i.set(l*d,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Tn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ee(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Nh={DEG2RAD:Hr,RAD2DEG:$s,generateUUID:si,clamp:Vt,euclideanModulo:Uh,mapLinear:Ag,inverseLerp:Cg,lerp:zr,damp:Rg,pingpong:Pg,smoothstep:Lg,smootherstep:Ig,randInt:Dg,randFloat:Ug,randFloatSpread:Ng,seededRandom:kg,degToRad:Fg,radToDeg:Og,isPowerOfTwo:Bg,ceilPowerOfTwo:Hg,floorPowerOfTwo:zg,setQuaternionFromProperEuler:Vg,normalize:ee,denormalize:Tn},Tt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},mn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3],u=r[a+0],d=r[a+1],g=r[a+2],y=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f;return}if(o===1){t[e+0]=u,t[e+1]=d,t[e+2]=g,t[e+3]=y;return}if(f!==y||l!==u||c!==d||h!==g){let m=1-o,p=l*u+c*d+h*g+f*y,b=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){let E=Math.sqrt(x),_=Math.atan2(E,p*b);m=Math.sin(m*_)/E,o=Math.sin(o*_)/E}let v=o*b;if(l=l*m+u*v,c=c*m+d*v,h=h*m+g*v,f=f*m+y*v,m===1-o){let E=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=E,c*=E,h*=E,f*=E}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=r[a],u=r[a+1],d=r[a+2],g=r[a+3];return t[e]=o*g+h*f+l*d-c*u,t[e+1]=l*g+h*u+c*f-o*d,t[e+2]=c*g+h*d+o*u-l*f,t[e+3]=h*g-o*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),f=o(r/2),u=l(n/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"YXZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"ZXY":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"ZYX":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"YZX":this._x=u*h*f+c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f-u*d*g;break;case"XZY":this._x=u*h*f-c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f+u*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Vt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-e;return this._w=d*a+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),f=Math.sin((1-e)*h)/c,u=Math.sin(e*h)/c;return this._w=a*f+this._w*u,this._x=n*f+this._x*u,this._y=s*f+this._y*u,this._z=r*f+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Md.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Md.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=s+l*f+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Hc.copy(this).projectOnVector(t),this.sub(Hc)}reflect(t){return this.sub(Hc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Hc=new U,Md=new mn,Ft=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],g=n[8],y=s[0],m=s[3],p=s[6],b=s[1],x=s[4],v=s[7],E=s[2],_=s[5],w=s[8];return r[0]=a*y+o*b+l*E,r[3]=a*m+o*x+l*_,r[6]=a*p+o*v+l*w,r[1]=c*y+h*b+f*E,r[4]=c*m+h*x+f*_,r[7]=c*p+h*v+f*w,r[2]=u*y+d*b+g*E,r[5]=u*m+d*x+g*_,r[8]=u*p+d*v+g*w,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,u=o*l-h*r,d=c*r-a*l,g=e*f+n*u+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=f*y,t[1]=(s*c-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=u*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=d*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(zc.makeScale(t,e)),this}rotate(t){return this.premultiply(zc.makeRotation(-t)),this}translate(t,e){return this.premultiply(zc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zc=new Ft;function kh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Wr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Bf(){let i=Wr("canvas");return i.style.display="block",i}var Sd={};function ns(i){i in Sd||(Sd[i]=!0,console.warn(i))}function Hf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function zf(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Vf(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var wd=new Ft().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ed=new Ft().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gg(){let i={enabled:!0,workingColorSpace:es,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ne&&(s.r=ri(s.r),s.g=ri(s.g),s.b=ri(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ne&&(s.r=Vs(s.r),s.g=Vs(s.g),s.b=Vs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ui?Gr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ns("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ns("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[es]:{primaries:t,whitePoint:n,transfer:Gr,toXYZ:wd,fromXYZ:Ed,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:We},outputColorSpaceConfig:{drawingBufferColorSpace:We}},[We]:{primaries:t,whitePoint:n,transfer:ne,toXYZ:wd,fromXYZ:Ed,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:We}}}),i}var qt=Gg();function ri(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Vs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ts,Mo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ts===void 0&&(Ts=Wr("canvas")),Ts.width=t.width,Ts.height=t.height;let s=Ts.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ts}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Wr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ri(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ri(e[n]/255)*255):e[n]=ri(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},$g=0,Ws=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:$g++}),this.uuid=si(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Vc(s[a].image)):r.push(Vc(s[a]))}else r=Vc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Vc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Mo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Wg=0,Gc=new U,Ze=class i extends Un{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ti,s=Ti,r=An,a=ki,o=yn,l=Hn,c=i.DEFAULT_ANISOTROPY,h=ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wg++}),this.uuid=si(),this.name="",this.source=new Ws(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Tt(0,0),this.repeat=new Tt(1,1),this.center=new Tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Gc).x}get height(){return this.source.getSize(Gc).y}get depth(){return this.source.getSize(Gc).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Mh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case vo:t.x=t.x-Math.floor(t.x);break;case Ti:t.x=t.x<0?0:1;break;case xo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case vo:t.y=t.y-Math.floor(t.y);break;case Ti:t.y=t.y<0?0:1;break;case xo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ze.DEFAULT_IMAGE=null;Ze.DEFAULT_MAPPING=Mh;Ze.DEFAULT_ANISOTROPY=1;var ve=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],g=l[9],y=l[2],m=l[6],p=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+y)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,v=(d+1)/2,E=(p+1)/2,_=(h+u)/4,w=(f+y)/4,P=(g+m)/4;return x>v&&x>E?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=_/n,r=w/n):v>E?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=_/s,r=P/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=w/r,s=P/r),this.set(n,s,r,e),this}let b=Math.sqrt((m-g)*(m-g)+(f-y)*(f-y)+(u-h)*(u-h));return Math.abs(b)<.001&&(b=1),this.x=(m-g)/b,this.y=(f-y)/b,this.z=(u-h)/b,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this.w=Vt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this.w=Vt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},So=class extends Un{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ve(0,0,t,e),this.scissorTest=!1,this.viewport=new ve(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new Ze(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:An,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ws(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nn=class extends So{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},qr=class extends Ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var wo=class extends Ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Cn=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Sn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Sn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Sn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Sn):Sn.fromBufferAttribute(r,a),Sn.applyMatrix4(t.matrixWorld),this.expandByPoint(Sn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Va.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Va.copy(n.boundingBox)),Va.applyMatrix4(t.matrixWorld),this.union(Va)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Sn),Sn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ir),Ga.subVectors(this.max,Ir),As.subVectors(t.a,Ir),Cs.subVectors(t.b,Ir),Rs.subVectors(t.c,Ir),_i.subVectors(Cs,As),bi.subVectors(Rs,Cs),Yi.subVectors(As,Rs);let e=[0,-_i.z,_i.y,0,-bi.z,bi.y,0,-Yi.z,Yi.y,_i.z,0,-_i.x,bi.z,0,-bi.x,Yi.z,0,-Yi.x,-_i.y,_i.x,0,-bi.y,bi.x,0,-Yi.y,Yi.x,0];return!$c(e,As,Cs,Rs,Ga)||(e=[1,0,0,0,1,0,0,0,1],!$c(e,As,Cs,Rs,Ga))?!1:($a.crossVectors(_i,bi),e=[$a.x,$a.y,$a.z],$c(e,As,Cs,Rs,Ga))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Sn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Sn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Kn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Kn=[new U,new U,new U,new U,new U,new U,new U,new U],Sn=new U,Va=new Cn,As=new U,Cs=new U,Rs=new U,_i=new U,bi=new U,Yi=new U,Ir=new U,Ga=new U,$a=new U,Zi=new U;function $c(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Zi.fromArray(i,r);let o=s.x*Math.abs(Zi.x)+s.y*Math.abs(Zi.y)+s.z*Math.abs(Zi.z),l=t.dot(Zi),c=e.dot(Zi),h=n.dot(Zi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var qg=new Cn,Dr=new U,Wc=new U,Ci=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):qg.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Dr.subVectors(t,this.center);let e=Dr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Dr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Wc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Dr.copy(t.center).add(Wc)),this.expandByPoint(Dr.copy(t.center).sub(Wc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Qn=new U,qc=new U,Wa=new U,Mi=new U,Xc=new U,qa=new U,Yc=new U,oi=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Qn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Qn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Qn.copy(this.origin).addScaledVector(this.direction,e),Qn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){qc.copy(t).add(e).multiplyScalar(.5),Wa.copy(e).sub(t).normalize(),Mi.copy(this.origin).sub(qc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Wa),o=Mi.dot(this.direction),l=-Mi.dot(Wa),c=Mi.lengthSq(),h=Math.abs(1-a*a),f,u,d,g;if(h>0)if(f=a*l-o,u=a*o-l,g=r*h,f>=0)if(u>=-g)if(u<=g){let y=1/h;f*=y,u*=y,d=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(qc).addScaledVector(Wa,u),d}intersectSphere(t,e){Qn.subVectors(t.center,this.origin);let n=Qn.dot(this.direction),s=Qn.dot(Qn)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Qn)!==null}intersectTriangle(t,e,n,s,r){Xc.subVectors(e,t),qa.subVectors(n,t),Yc.crossVectors(Xc,qa);let a=this.direction.dot(Yc),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Mi.subVectors(this.origin,t);let l=o*this.direction.dot(qa.crossVectors(Mi,qa));if(l<0)return null;let c=o*this.direction.dot(Xc.cross(Mi));if(c<0||l+c>a)return null;let h=-o*Mi.dot(Yc);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},de=class i{constructor(t,e,n,s,r,a,o,l,c,h,f,u,d,g,y,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,f,u,d,g,y,m)}set(t,e,n,s,r,a,o,l,c,h,f,u,d,g,y,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=f,p[14]=u,p[3]=d,p[7]=g,p[11]=y,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Ps.setFromMatrixColumn(t,0).length(),r=1/Ps.setFromMatrixColumn(t,1).length(),a=1/Ps.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*f,g=o*h,y=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+g*c,e[5]=u-y*c,e[9]=-o*l,e[2]=y-u*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,d=l*f,g=c*h,y=c*f;e[0]=u+y*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-g,e[6]=y+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,d=l*f,g=c*h,y=c*f;e[0]=u-y*o,e[4]=-a*f,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*h,e[9]=y-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,d=a*f,g=o*h,y=o*f;e[0]=l*h,e[4]=g*c-d,e[8]=u*c+y,e[1]=l*f,e[5]=y*c+u,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,d=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=y-u*f,e[8]=g*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*f+g,e[10]=u-y*f}else if(t.order==="XZY"){let u=a*l,d=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+y,e[5]=a*h,e[9]=d*f-g,e[2]=g*f-d,e[6]=o*h,e[10]=y*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xg,t,Yg)}lookAt(t,e,n){let s=this.elements;return nn.subVectors(t,e),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),Si.crossVectors(n,nn),Si.lengthSq()===0&&(Math.abs(n.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),Si.crossVectors(n,nn)),Si.normalize(),Xa.crossVectors(nn,Si),s[0]=Si.x,s[4]=Xa.x,s[8]=nn.x,s[1]=Si.y,s[5]=Xa.y,s[9]=nn.y,s[2]=Si.z,s[6]=Xa.z,s[10]=nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],g=n[2],y=n[6],m=n[10],p=n[14],b=n[3],x=n[7],v=n[11],E=n[15],_=s[0],w=s[4],P=s[8],T=s[12],M=s[1],C=s[5],L=s[9],I=s[13],B=s[2],W=s[6],V=s[10],tt=s[14],G=s[3],ot=s[7],ut=s[11],Et=s[15];return r[0]=a*_+o*M+l*B+c*G,r[4]=a*w+o*C+l*W+c*ot,r[8]=a*P+o*L+l*V+c*ut,r[12]=a*T+o*I+l*tt+c*Et,r[1]=h*_+f*M+u*B+d*G,r[5]=h*w+f*C+u*W+d*ot,r[9]=h*P+f*L+u*V+d*ut,r[13]=h*T+f*I+u*tt+d*Et,r[2]=g*_+y*M+m*B+p*G,r[6]=g*w+y*C+m*W+p*ot,r[10]=g*P+y*L+m*V+p*ut,r[14]=g*T+y*I+m*tt+p*Et,r[3]=b*_+x*M+v*B+E*G,r[7]=b*w+x*C+v*W+E*ot,r[11]=b*P+x*L+v*V+E*ut,r[15]=b*T+x*I+v*tt+E*Et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],g=t[3],y=t[7],m=t[11],p=t[15];return g*(+r*l*f-s*c*f-r*o*u+n*c*u+s*o*d-n*l*d)+y*(+e*l*d-e*c*u+r*a*u-s*a*d+s*c*h-r*l*h)+m*(+e*c*f-e*o*d-r*a*f+n*a*d+r*o*h-n*c*h)+p*(-s*o*h-e*l*f+e*o*u+s*a*f-n*a*u+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],g=t[12],y=t[13],m=t[14],p=t[15],b=f*m*c-y*u*c+y*l*d-o*m*d-f*l*p+o*u*p,x=g*u*c-h*m*c-g*l*d+a*m*d+h*l*p-a*u*p,v=h*y*c-g*f*c+g*o*d-a*y*d-h*o*p+a*f*p,E=g*f*l-h*y*l-g*o*u+a*y*u+h*o*m-a*f*m,_=e*b+n*x+s*v+r*E;if(_===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/_;return t[0]=b*w,t[1]=(y*u*r-f*m*r-y*s*d+n*m*d+f*s*p-n*u*p)*w,t[2]=(o*m*r-y*l*r+y*s*c-n*m*c-o*s*p+n*l*p)*w,t[3]=(f*l*r-o*u*r-f*s*c+n*u*c+o*s*d-n*l*d)*w,t[4]=x*w,t[5]=(h*m*r-g*u*r+g*s*d-e*m*d-h*s*p+e*u*p)*w,t[6]=(g*l*r-a*m*r-g*s*c+e*m*c+a*s*p-e*l*p)*w,t[7]=(a*u*r-h*l*r+h*s*c-e*u*c-a*s*d+e*l*d)*w,t[8]=v*w,t[9]=(g*f*r-h*y*r-g*n*d+e*y*d+h*n*p-e*f*p)*w,t[10]=(a*y*r-g*o*r+g*n*c-e*y*c-a*n*p+e*o*p)*w,t[11]=(h*o*r-a*f*r-h*n*c+e*f*c+a*n*d-e*o*d)*w,t[12]=E*w,t[13]=(h*y*s-g*f*s+g*n*u-e*y*u-h*n*m+e*f*m)*w,t[14]=(g*o*s-a*y*s-g*n*l+e*y*l+a*n*m-e*o*m)*w,t[15]=(a*f*s-h*o*s+h*n*l-e*f*l-a*n*u+e*o*u)*w,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,f=o+o,u=r*c,d=r*h,g=r*f,y=a*h,m=a*f,p=o*f,b=l*c,x=l*h,v=l*f,E=n.x,_=n.y,w=n.z;return s[0]=(1-(y+p))*E,s[1]=(d+v)*E,s[2]=(g-x)*E,s[3]=0,s[4]=(d-v)*_,s[5]=(1-(u+p))*_,s[6]=(m+b)*_,s[7]=0,s[8]=(g+x)*w,s[9]=(m-b)*w,s[10]=(1-(u+y))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Ps.set(s[0],s[1],s[2]).length(),a=Ps.set(s[4],s[5],s[6]).length(),o=Ps.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],wn.copy(this);let c=1/r,h=1/a,f=1/o;return wn.elements[0]*=c,wn.elements[1]*=c,wn.elements[2]*=c,wn.elements[4]*=h,wn.elements[5]*=h,wn.elements[6]*=h,wn.elements[8]*=f,wn.elements[9]*=f,wn.elements[10]*=f,e.setFromRotationMatrix(wn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Dn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),f=(e+t)/(e-t),u=(n+s)/(n-s),d,g;if(o===Dn)d=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===$r)d=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Dn){let l=this.elements,c=1/(e-t),h=1/(n-s),f=1/(a-r),u=(e+t)*c,d=(n+s)*h,g,y;if(o===Dn)g=(a+r)*f,y=-2*f;else if(o===$r)g=r*f,y=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ps=new U,wn=new de,Xg=new U(0,0,0),Yg=new U(1,1,1),Si=new U,Xa=new U,nn=new U,Td=new de,Ad=new mn,kn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],f=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Vt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Vt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Vt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Td.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Td,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ad.setFromEuler(this),this.setFromQuaternion(Ad,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var qs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Zg=0,Cd=new U,Ls=new mn,ti=new de,Ya=new U,Ur=new U,jg=new U,Jg=new mn,Rd=new U(1,0,0),Pd=new U(0,1,0),Ld=new U(0,0,1),Id={type:"added"},Kg={type:"removed"},Is={type:"childadded",child:null},Zc={type:"childremoved",child:null},Be=class i extends Un{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Zg++}),this.uuid=si(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new U,e=new kn,n=new mn,s=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new de},normalMatrix:{value:new Ft}}),this.matrix=new de,this.matrixWorld=new de,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new qs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ls.setFromAxisAngle(t,e),this.quaternion.multiply(Ls),this}rotateOnWorldAxis(t,e){return Ls.setFromAxisAngle(t,e),this.quaternion.premultiply(Ls),this}rotateX(t){return this.rotateOnAxis(Rd,t)}rotateY(t){return this.rotateOnAxis(Pd,t)}rotateZ(t){return this.rotateOnAxis(Ld,t)}translateOnAxis(t,e){return Cd.copy(t).applyQuaternion(this.quaternion),this.position.add(Cd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Rd,t)}translateY(t){return this.translateOnAxis(Pd,t)}translateZ(t){return this.translateOnAxis(Ld,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ti.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ya.copy(t):Ya.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ti.lookAt(Ur,Ya,this.up):ti.lookAt(Ya,Ur,this.up),this.quaternion.setFromRotationMatrix(ti),s&&(ti.extractRotation(s.matrixWorld),Ls.setFromRotationMatrix(ti),this.quaternion.premultiply(Ls.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Id),Is.child=t,this.dispatchEvent(Is),Is.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Kg),Zc.child=t,this.dispatchEvent(Zc),Zc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ti.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ti.multiply(t.parent.matrixWorld)),t.applyMatrix4(ti),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Id),Is.child=t,this.dispatchEvent(Is),Is.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,t,jg),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,Jg,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Be.DEFAULT_UP=new U(0,1,0);Be.DEFAULT_MATRIX_AUTO_UPDATE=!0;Be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var En=new U,ei=new U,jc=new U,ni=new U,Ds=new U,Us=new U,Dd=new U,Jc=new U,Kc=new U,Qc=new U,th=new ve,eh=new ve,nh=new ve,ii=class i{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),En.subVectors(t,e),s.cross(En);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){En.subVectors(s,e),ei.subVectors(n,e),jc.subVectors(t,e);let a=En.dot(En),o=En.dot(ei),l=En.dot(jc),c=ei.dot(ei),h=ei.dot(jc),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(c*l-o*h)*u,g=(a*h-o*l)*u;return r.set(1-d-g,g,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ni)===null?!1:ni.x>=0&&ni.y>=0&&ni.x+ni.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,ni)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ni.x),l.addScaledVector(a,ni.y),l.addScaledVector(o,ni.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return th.setScalar(0),eh.setScalar(0),nh.setScalar(0),th.fromBufferAttribute(t,e),eh.fromBufferAttribute(t,n),nh.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(th,r.x),a.addScaledVector(eh,r.y),a.addScaledVector(nh,r.z),a}static isFrontFacing(t,e,n,s){return En.subVectors(n,e),ei.subVectors(t,e),En.cross(ei).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return En.subVectors(this.c,this.b),ei.subVectors(this.a,this.b),En.cross(ei).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Ds.subVectors(s,n),Us.subVectors(r,n),Jc.subVectors(t,n);let l=Ds.dot(Jc),c=Us.dot(Jc);if(l<=0&&c<=0)return e.copy(n);Kc.subVectors(t,s);let h=Ds.dot(Kc),f=Us.dot(Kc);if(h>=0&&f<=h)return e.copy(s);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Ds,a);Qc.subVectors(t,r);let d=Ds.dot(Qc),g=Us.dot(Qc);if(g>=0&&d<=g)return e.copy(r);let y=d*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(Us,o);let m=h*g-d*f;if(m<=0&&f-h>=0&&d-g>=0)return Dd.subVectors(r,s),o=(f-h)/(f-h+(d-g)),e.copy(s).addScaledVector(Dd,o);let p=1/(m+y+u);return a=y*p,o=u*p,e.copy(n).addScaledVector(Ds,a).addScaledVector(Us,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Gf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},wi={h:0,s:0,l:0},Za={h:0,s:0,l:0};function ih(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Gt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=We){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,qt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,qt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=qt.workingColorSpace){if(t=Uh(t,1),e=Vt(e,0,1),n=Vt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ih(a,r,t+1/3),this.g=ih(a,r,t),this.b=ih(a,r,t-1/3)}return qt.colorSpaceToWorking(this,s),this}setStyle(t,e=We){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=We){let n=Gf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ri(t.r),this.g=ri(t.g),this.b=ri(t.b),this}copyLinearToSRGB(t){return this.r=Vs(t.r),this.g=Vs(t.g),this.b=Vs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=We){return qt.workingToColorSpace(ke.copy(this),t),Math.round(Vt(ke.r*255,0,255))*65536+Math.round(Vt(ke.g*255,0,255))*256+Math.round(Vt(ke.b*255,0,255))}getHexString(t=We){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=qt.workingColorSpace){qt.workingToColorSpace(ke.copy(this),e);let n=ke.r,s=ke.g,r=ke.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=qt.workingColorSpace){return qt.workingToColorSpace(ke.copy(this),e),t.r=ke.r,t.g=ke.g,t.b=ke.b,t}getStyle(t=We){qt.workingToColorSpace(ke.copy(this),t);let e=ke.r,n=ke.g,s=ke.b;return t!==We?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(wi),this.setHSL(wi.h+t,wi.s+e,wi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(wi),t.getHSL(Za);let n=zr(wi.h,Za.h,e),s=zr(wi.s,Za.s,e),r=zr(wi.l,Za.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ke=new Gt;Gt.NAMES=Gf;var Qg=0,Fn=class extends Un{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Qg++}),this.uuid=si(),this.name="",this.type="Material",this.blending=Qi,this.side=ai,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=go,this.blendDst=yo,this.blendEquation=Ai,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Gt(0,0,0),this.blendAlpha=0,this.depthFunc=ts,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=fh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ki,this.stencilZFail=Ki,this.stencilZPass=Ki,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Qi&&(n.blending=this.blending),this.side!==ai&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==go&&(n.blendSrc=this.blendSrc),this.blendDst!==yo&&(n.blendDst=this.blendDst),this.blendEquation!==Ai&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ts&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==fh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ki&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ki&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ki&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Rn=class extends Fn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=bh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Se=new U,ja=new Tt,t0=0,we=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:t0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=bo,this.updateRanges=[],this.gpuType=zn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ja.fromBufferAttribute(this,e),ja.applyMatrix3(t),this.setXY(e,ja.x,ja.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix3(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix4(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.applyNormalMatrix(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.transformDirection(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Tn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ee(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Tn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Tn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Tn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Tn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array),r=ee(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==bo&&(t.usage=this.usage),t}};var Xr=class extends we{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Yr=class extends we{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var be=class extends we{constructor(t,e,n){super(new Float32Array(t),e,n)}},e0=0,dn=new de,sh=new Be,Ns=new U,sn=new Cn,Nr=new Cn,Pe=new U,ge=class i extends Un{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:e0++}),this.uuid=si(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(kh(t)?Yr:Xr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ft().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return dn.makeRotationFromQuaternion(t),this.applyMatrix4(dn),this}rotateX(t){return dn.makeRotationX(t),this.applyMatrix4(dn),this}rotateY(t){return dn.makeRotationY(t),this.applyMatrix4(dn),this}rotateZ(t){return dn.makeRotationZ(t),this.applyMatrix4(dn),this}translate(t,e,n){return dn.makeTranslation(t,e,n),this.applyMatrix4(dn),this}scale(t,e,n){return dn.makeScale(t,e,n),this.applyMatrix4(dn),this}lookAt(t){return sh.lookAt(t),sh.updateMatrix(),this.applyMatrix4(sh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ns).negate(),this.translate(Ns.x,Ns.y,Ns.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new be(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Cn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Pe.addVectors(this.boundingBox.min,sn.min),this.boundingBox.expandByPoint(Pe),Pe.addVectors(this.boundingBox.max,sn.max),this.boundingBox.expandByPoint(Pe)):(this.boundingBox.expandByPoint(sn.min),this.boundingBox.expandByPoint(sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(sn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Nr.setFromBufferAttribute(o),this.morphTargetsRelative?(Pe.addVectors(sn.min,Nr.min),sn.expandByPoint(Pe),Pe.addVectors(sn.max,Nr.max),sn.expandByPoint(Pe)):(sn.expandByPoint(Nr.min),sn.expandByPoint(Nr.max))}sn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Pe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Pe));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Pe.fromBufferAttribute(o,c),l&&(Ns.fromBufferAttribute(t,c),Pe.add(Ns)),s=Math.max(s,n.distanceToSquared(Pe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new we(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new U,l[P]=new U;let c=new U,h=new U,f=new U,u=new Tt,d=new Tt,g=new Tt,y=new U,m=new U;function p(P,T,M){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,T),f.fromBufferAttribute(n,M),u.fromBufferAttribute(r,P),d.fromBufferAttribute(r,T),g.fromBufferAttribute(r,M),h.sub(c),f.sub(c),d.sub(u),g.sub(u);let C=1/(d.x*g.y-g.x*d.y);isFinite(C)&&(y.copy(h).multiplyScalar(g.y).addScaledVector(f,-d.y).multiplyScalar(C),m.copy(f).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(C),o[P].add(y),o[T].add(y),o[M].add(y),l[P].add(m),l[T].add(m),l[M].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let P=0,T=b.length;P<T;++P){let M=b[P],C=M.start,L=M.count;for(let I=C,B=C+L;I<B;I+=3)p(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let x=new U,v=new U,E=new U,_=new U;function w(P){E.fromBufferAttribute(s,P),_.copy(E);let T=o[P];x.copy(T),x.sub(E.multiplyScalar(E.dot(T))).normalize(),v.crossVectors(_,T);let C=v.dot(l[P])<0?-1:1;a.setXYZW(P,x.x,x.y,x.z,C)}for(let P=0,T=b.length;P<T;++P){let M=b[P],C=M.start,L=M.count;for(let I=C,B=C+L;I<B;I+=3)w(t.getX(I+0)),w(t.getX(I+1)),w(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new we(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,f=new U;if(t)for(let u=0,d=t.count;u<d;u+=3){let g=t.getX(u+0),y=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,m),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Pe.fromBufferAttribute(t,e),Pe.normalize(),t.setXYZ(e,Pe.x,Pe.y,Pe.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h),d=0,g=0;for(let y=0,m=l.length;y<m;y++){o.isInterleavedBufferAttribute?d=l[y]*o.data.stride+o.offset:d=l[y]*h;for(let p=0;p<h;p++)u[g++]=c[d++]}return new we(u,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=t(u,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ud=new de,ji=new oi,Ja=new Ci,Nd=new U,Ka=new U,Qa=new U,to=new U,rh=new U,eo=new U,kd=new U,no=new U,Le=class extends Be{constructor(t=new ge,e=new Rn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){eo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],f=r[l];h!==0&&(rh.fromBufferAttribute(f,t),a?eo.addScaledVector(rh,h):eo.addScaledVector(rh.sub(e),h))}e.add(eo)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ja.copy(n.boundingSphere),Ja.applyMatrix4(r),ji.copy(t.ray).recast(t.near),!(Ja.containsPoint(ji.origin)===!1&&(ji.intersectSphere(Ja,Nd)===null||ji.origin.distanceToSquared(Nd)>(t.far-t.near)**2))&&(Ud.copy(r).invert(),ji.copy(t.ray).applyMatrix4(Ud),!(n.boundingBox!==null&&ji.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ji)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=u.length;g<y;g++){let m=u[g],p=a[m.materialIndex],b=Math.max(m.start,d.start),x=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let v=b,E=x;v<E;v+=3){let _=o.getX(v),w=o.getX(v+1),P=o.getX(v+2);s=io(this,p,t,n,c,h,f,_,w,P),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),y=Math.min(o.count,d.start+d.count);for(let m=g,p=y;m<p;m+=3){let b=o.getX(m),x=o.getX(m+1),v=o.getX(m+2);s=io(this,a,t,n,c,h,f,b,x,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,y=u.length;g<y;g++){let m=u[g],p=a[m.materialIndex],b=Math.max(m.start,d.start),x=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let v=b,E=x;v<E;v+=3){let _=v,w=v+1,P=v+2;s=io(this,p,t,n,c,h,f,_,w,P),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),y=Math.min(l.count,d.start+d.count);for(let m=g,p=y;m<p;m+=3){let b=m,x=m+1,v=m+2;s=io(this,a,t,n,c,h,f,b,x,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function n0(i,t,e,n,s,r,a,o){let l;if(t.side===qe?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===ai,o),l===null)return null;no.copy(o),no.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(no);return c<e.near||c>e.far?null:{distance:c,point:no.clone(),object:i}}function io(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Ka),i.getVertexPosition(l,Qa),i.getVertexPosition(c,to);let h=n0(i,t,e,n,Ka,Qa,to,kd);if(h){let f=new U;ii.getBarycoord(kd,Ka,Qa,to,f),s&&(h.uv=ii.getInterpolatedAttribute(s,o,l,c,f,new Tt)),r&&(h.uv1=ii.getInterpolatedAttribute(r,o,l,c,f,new Tt)),a&&(h.normal=ii.getInterpolatedAttribute(a,o,l,c,f,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new U,materialIndex:0};ii.getNormal(Ka,Qa,to,u.normal),h.face=u,h.barycoord=f}return h}var Ri=class i extends ge{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],f=[],u=0,d=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new be(c,3)),this.setAttribute("normal",new be(h,3)),this.setAttribute("uv",new be(f,2));function g(y,m,p,b,x,v,E,_,w,P,T){let M=v/w,C=E/P,L=v/2,I=E/2,B=_/2,W=w+1,V=P+1,tt=0,G=0,ot=new U;for(let ut=0;ut<V;ut++){let Et=ut*C-I;for(let $t=0;$t<W;$t++){let se=$t*M-L;ot[y]=se*b,ot[m]=Et*x,ot[p]=B,c.push(ot.x,ot.y,ot.z),ot[y]=0,ot[m]=0,ot[p]=_>0?1:-1,h.push(ot.x,ot.y,ot.z),f.push($t/w),f.push(1-ut/P),tt+=1}}for(let ut=0;ut<P;ut++)for(let Et=0;Et<w;Et++){let $t=u+Et+W*ut,se=u+Et+W*(ut+1),X=u+(Et+1)+W*(ut+1),it=u+(Et+1)+W*ut;l.push($t,se,it),l.push(se,X,it),G+=6}o.addGroup(d,G,T),d+=G,u+=tt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ls(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function He(i){let t={};for(let e=0;e<i.length;e++){let n=ls(i[e]);for(let s in n)t[s]=n[s]}return t}function i0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Fh(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:qt.workingColorSpace}var $f={clone:ls,merge:He},s0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,r0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Pn=class extends Fn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=s0,this.fragmentShader=r0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ls(t.uniforms),this.uniformsGroups=i0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Zr=class extends Be{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new de,this.projectionMatrix=new de,this.projectionMatrixInverse=new de,this.coordinateSystem=Dn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ei=new U,Fd=new Tt,Od=new Tt,Fe=class extends Zr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=$s*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Hr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $s*2*Math.atan(Math.tan(Hr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ei.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ei.x,Ei.y).multiplyScalar(-t/Ei.z),Ei.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ei.x,Ei.y).multiplyScalar(-t/Ei.z)}getViewSize(t,e){return this.getViewBounds(t,Fd,Od),e.subVectors(Od,Fd)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Hr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ks=-90,Fs=1,Eo=class extends Be{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Fe(ks,Fs,t,e);s.layers=this.layers,this.add(s);let r=new Fe(ks,Fs,t,e);r.layers=this.layers,this.add(r);let a=new Fe(ks,Fs,t,e);a.layers=this.layers,this.add(a);let o=new Fe(ks,Fs,t,e);o.layers=this.layers,this.add(o);let l=new Fe(ks,Fs,t,e);l.layers=this.layers,this.add(l);let c=new Fe(ks,Fs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Dn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===$r)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=y,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},jr=class extends Ze{constructor(t=[],e=as,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},To=class extends Nn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new jr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ri(5,5,5),r=new Pn({name:"CubemapFromEquirect",uniforms:ls(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:qe,blending:ci});r.uniforms.tEquirect.value=e;let a=new Le(s,r),o=e.minFilter;return e.minFilter===ki&&(e.minFilter=An),new Eo(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},fn=class extends Be{constructor(){super(),this.isGroup=!0,this.type="Group"}},a0={type:"move"},Xs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,n),p=this._getHandJoint(c,y);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,g=.005;c.inputState.pinching&&u>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(a0)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new fn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}};var Jr=class extends Be{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ao=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=bo,this.updateRanges=[],this.version=0,this.uuid=si()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=si()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=si()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},$e=new U,Kr=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix4(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.applyNormalMatrix(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.transformDirection(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Tn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ee(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Tn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Tn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Tn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Tn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array),r=ee(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new we(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ys=class extends Fn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Gt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Os,kr=new U,Bs=new U,Hs=new U,zs=new Tt,Fr=new Tt,Wf=new de,so=new U,Or=new U,ro=new U,Bd=new Tt,ah=new Tt,Hd=new Tt,Qr=class extends Be{constructor(t=new Ys){if(super(),this.isSprite=!0,this.type="Sprite",Os===void 0){Os=new ge;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Ao(e,5);Os.setIndex([0,1,2,0,2,3]),Os.setAttribute("position",new Kr(n,3,0,!1)),Os.setAttribute("uv",new Kr(n,2,3,!1))}this.geometry=Os,this.material=t,this.center=new Tt(.5,.5),this.count=1}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Bs.setFromMatrixScale(this.matrixWorld),Wf.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Hs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Bs.multiplyScalar(-Hs.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;ao(so.set(-.5,-.5,0),Hs,a,Bs,s,r),ao(Or.set(.5,-.5,0),Hs,a,Bs,s,r),ao(ro.set(.5,.5,0),Hs,a,Bs,s,r),Bd.set(0,0),ah.set(1,0),Hd.set(1,1);let o=t.ray.intersectTriangle(so,Or,ro,!1,kr);if(o===null&&(ao(Or.set(-.5,.5,0),Hs,a,Bs,s,r),ah.set(0,1),o=t.ray.intersectTriangle(so,ro,Or,!1,kr),o===null))return;let l=t.ray.origin.distanceTo(kr);l<t.near||l>t.far||e.push({distance:l,point:kr.clone(),uv:ii.getInterpolation(kr,so,Or,ro,Bd,ah,Hd,new Tt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function ao(i,t,e,n,s,r){zs.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Fr.x=r*zs.x-s*zs.y,Fr.y=s*zs.x+r*zs.y):Fr.copy(zs),i.copy(t),i.x+=Fr.x,i.y+=Fr.y,i.applyMatrix4(Wf)}var oh=new U,o0=new U,l0=new Ft,Oe=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=oh.subVectors(n,e).cross(o0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(oh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||l0.getNormalMatrix(t),s=this.coplanarPoint(oh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ji=new Ci,oo=new U,ta=class{constructor(t=new Oe,e=new Oe,n=new Oe,s=new Oe,r=new Oe,a=new Oe){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Dn){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],f=s[6],u=s[7],d=s[8],g=s[9],y=s[10],m=s[11],p=s[12],b=s[13],x=s[14],v=s[15];if(n[0].setComponents(l-r,u-c,m-d,v-p).normalize(),n[1].setComponents(l+r,u+c,m+d,v+p).normalize(),n[2].setComponents(l+a,u+h,m+g,v+b).normalize(),n[3].setComponents(l-a,u-h,m-g,v-b).normalize(),n[4].setComponents(l-o,u-f,m-y,v-x).normalize(),e===Dn)n[5].setComponents(l+o,u+f,m+y,v+x).normalize();else if(e===$r)n[5].setComponents(o,f,y,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ji.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ji.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ji)}intersectsSprite(t){return Ji.center.set(0,0,0),Ji.radius=.7071067811865476,Ji.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ji)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(oo.x=s.normal.x>0?t.max.x:t.min.x,oo.y=s.normal.y>0?t.max.y:t.min.y,oo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(oo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var On=class extends Fn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Gt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Co=new U,Ro=new U,zd=new de,Br=new oi,lo=new Ci,lh=new U,Vd=new U,is=class extends Be{constructor(t=new ge,e=new On){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Co.fromBufferAttribute(e,s-1),Ro.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Co.distanceTo(Ro);t.setAttribute("lineDistance",new be(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),lo.copy(n.boundingSphere),lo.applyMatrix4(s),lo.radius+=r,t.ray.intersectsSphere(lo)===!1)return;zd.copy(s).invert(),Br.copy(t.ray).applyMatrix4(zd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let y=d,m=g-1;y<m;y+=c){let p=h.getX(y),b=h.getX(y+1),x=co(this,t,Br,l,p,b,y);x&&e.push(x)}if(this.isLineLoop){let y=h.getX(g-1),m=h.getX(d),p=co(this,t,Br,l,y,m,g-1);p&&e.push(p)}}else{let d=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let y=d,m=g-1;y<m;y+=c){let p=co(this,t,Br,l,y,y+1,y);p&&e.push(p)}if(this.isLineLoop){let y=co(this,t,Br,l,g-1,d,g-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function co(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(Co.fromBufferAttribute(o,s),Ro.fromBufferAttribute(o,r),e.distanceSqToSegment(Co,Ro,lh,Vd)>n)return;lh.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(lh);if(!(c<t.near||c>t.far))return{distance:c,point:Vd.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Gd=new U,$d=new U,Pi=class extends is{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Gd.fromBufferAttribute(e,s),$d.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Gd.distanceTo($d);t.setAttribute("lineDistance",new be(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var li=class extends Fn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Gt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Wd=new de,ph=new oi,ho=new Ci,uo=new U,Li=class extends Be{constructor(t=new ge,e=new li){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ho.copy(n.boundingSphere),ho.applyMatrix4(s),ho.radius+=r,t.ray.intersectsSphere(ho)===!1)return;Wd.copy(s).invert(),ph.copy(t.ray).applyMatrix4(Wd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let g=u,y=d;g<y;g++){let m=c.getX(g);uo.fromBufferAttribute(f,m),qd(uo,m,l,s,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let g=u,y=d;g<y;g++)uo.fromBufferAttribute(f,g),qd(uo,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function qd(i,t,e,n,s,r,a){let o=ph.distanceSqToPoint(i);if(o<e){let l=new U;ph.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Zs=class extends Ze{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ea=class extends Ze{constructor(t,e,n=Fi,s,r,a,o=pn,l=pn,c,h=Gs,f=1){if(h!==Gs&&h!==nr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ws(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}};var Po=class i extends ge{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],u=[],d=[],g=0,y=[],m=n/2,p=0;b(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new be(f,3)),this.setAttribute("normal",new be(u,3)),this.setAttribute("uv",new be(d,2));function b(){let v=new U,E=new U,_=0,w=(e-t)/n;for(let P=0;P<=r;P++){let T=[],M=P/r,C=M*(e-t)+t;for(let L=0;L<=s;L++){let I=L/s,B=I*l+o,W=Math.sin(B),V=Math.cos(B);E.x=C*W,E.y=-M*n+m,E.z=C*V,f.push(E.x,E.y,E.z),v.set(W,w,V).normalize(),u.push(v.x,v.y,v.z),d.push(I,1-M),T.push(g++)}y.push(T)}for(let P=0;P<s;P++)for(let T=0;T<r;T++){let M=y[T][P],C=y[T+1][P],L=y[T+1][P+1],I=y[T][P+1];(t>0||T!==0)&&(h.push(M,C,I),_+=3),(e>0||T!==r-1)&&(h.push(C,L,I),_+=3)}c.addGroup(p,_,0),p+=_}function x(v){let E=g,_=new Tt,w=new U,P=0,T=v===!0?t:e,M=v===!0?1:-1;for(let L=1;L<=s;L++)f.push(0,m*M,0),u.push(0,M,0),d.push(.5,.5),g++;let C=g;for(let L=0;L<=s;L++){let B=L/s*l+o,W=Math.cos(B),V=Math.sin(B);w.x=T*V,w.y=m*M,w.z=T*W,f.push(w.x,w.y,w.z),u.push(0,M,0),_.x=W*.5+.5,_.y=V*.5*M+.5,d.push(_.x,_.y),g++}for(let L=0;L<s;L++){let I=E+L,B=C+L;v===!0?h.push(B,B+1,I):h.push(B+1,B,I),P+=3}c.addGroup(p,P,v===!0?1:2),p+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ss=class i extends Po{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var na=class i extends ge{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,f=t/o,u=e/l,d=[],g=[],y=[],m=[];for(let p=0;p<h;p++){let b=p*u-a;for(let x=0;x<c;x++){let v=x*f-r;g.push(v,-b,0),y.push(0,0,1),m.push(x/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){let x=b+c*p,v=b+c*(p+1),E=b+1+c*(p+1),_=b+1+c*p;d.push(x,v,_),d.push(v,E,_)}this.setIndex(d),this.setAttribute("position",new be(g,3)),this.setAttribute("normal",new be(y,3)),this.setAttribute("uv",new be(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},ia=class i extends ge{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],f=t,u=(e-t)/s,d=new U,g=new Tt;for(let y=0;y<=s;y++){for(let m=0;m<=n;m++){let p=r+m/n*a;d.x=f*Math.cos(p),d.y=f*Math.sin(p),l.push(d.x,d.y,d.z),c.push(0,0,1),g.x=(d.x/e+1)/2,g.y=(d.y/e+1)/2,h.push(g.x,g.y)}f+=u}for(let y=0;y<s;y++){let m=y*(n+1);for(let p=0;p<n;p++){let b=p+m,x=b,v=b+n+1,E=b+n+2,_=b+1;o.push(x,v,_),o.push(v,E,_)}}this.setIndex(o),this.setAttribute("position",new be(l,3)),this.setAttribute("normal",new be(c,3)),this.setAttribute("uv",new be(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Lo=class extends Fn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Cf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Io=class extends Fn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};var sa=class extends On{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function fo(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function c0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var rs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Do=class extends rs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:hh,endingEnd:hh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case uh:r=t,o=2*e-n;break;case dh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case uh:a=t,l=2*n-e;break;case dh:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,g=(n-e)/(s-e),y=g*g,m=y*g,p=-u*m+2*u*y-u*g,b=(1+u)*m+(-1.5-2*u)*y+(-.5+u)*g+1,x=(-1-d)*m+(1.5+d)*y+.5*g,v=d*m-d*y;for(let E=0;E!==o;++E)r[E]=p*a[h+E]+b*a[c+E]+x*a[l+E]+v*a[f+E];return r}},Uo=class extends rs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*h;return r}},No=class extends rs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},rn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=fo(e,this.TimeBufferType),this.values=fo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:fo(t.times,Array),values:fo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new No(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Uo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Do(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Vr:e=this.InterpolantFactoryMethodDiscrete;break;case _o:e=this.InterpolantFactoryMethodLinear;break;case mo:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return _o;case this.InterpolantFactoryMethodSmooth:return mo}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&c0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===mo,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let f=o*n,u=f-n,d=f+n;for(let g=0;g!==n;++g){let y=e[f+g];if(y!==e[u+g]||y!==e[d+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};rn.prototype.ValueTypeName="";rn.prototype.TimeBufferType=Float32Array;rn.prototype.ValueBufferType=Float32Array;rn.prototype.DefaultInterpolation=_o;var Ii=class extends rn{constructor(t,e,n){super(t,e,n)}};Ii.prototype.ValueTypeName="bool";Ii.prototype.ValueBufferType=Array;Ii.prototype.DefaultInterpolation=Vr;Ii.prototype.InterpolantFactoryMethodLinear=void 0;Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var ko=class extends rn{constructor(t,e,n,s){super(t,e,n,s)}};ko.prototype.ValueTypeName="color";var Fo=class extends rn{constructor(t,e,n,s){super(t,e,n,s)}};Fo.prototype.ValueTypeName="number";var Oo=class extends rs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)mn.slerpFlat(r,0,a,c-o,a,c,l);return r}},ra=class extends rn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Oo(this.times,this.values,this.getValueSize(),t)}};ra.prototype.ValueTypeName="quaternion";ra.prototype.InterpolantFactoryMethodSmooth=void 0;var Di=class extends rn{constructor(t,e,n){super(t,e,n)}};Di.prototype.ValueTypeName="string";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=Vr;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Bo=class extends rn{constructor(t,e,n,s){super(t,e,n,s)}};Bo.prototype.ValueTypeName="vector";var Ho=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],g=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null}}},qf=new Ho,zo=class{constructor(t){this.manager=t!==void 0?t:qf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};zo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Vo=class extends Zr{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Go=class extends Fe{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Oh="\\[\\]\\.:\\/",h0=new RegExp("["+Oh+"]","g"),Bh="[^"+Oh+"]",u0="[^"+Oh.replace("\\.","")+"]",d0=/((?:WC+[\/:])*)/.source.replace("WC",Bh),f0=/(WCOD+)?/.source.replace("WCOD",u0),p0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Bh),m0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Bh),g0=new RegExp("^"+d0+f0+p0+m0+"$"),y0=["material","materials","bones","map"],mh=class{constructor(t,e,n){let s=n||ce.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ce=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(h0,"")}static parseTrackName(t){let e=g0.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);y0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ce.Composite=mh;ce.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ce.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ce.prototype.GetterByBindingType=[ce.prototype._getValue_direct,ce.prototype._getValue_array,ce.prototype._getValue_arrayElement,ce.prototype._getValue_toArray];ce.prototype.SetterByBindingTypeAndVersioning=[[ce.prototype._setValue_direct,ce.prototype._setValue_direct_setNeedsUpdate,ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_array,ce.prototype._setValue_array_setNeedsUpdate,ce.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_arrayElement,ce.prototype._setValue_arrayElement_setNeedsUpdate,ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_fromArray,ce.prototype._setValue_fromArray_setNeedsUpdate,ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var kM=new Float32Array(1);var Xd=new de,js=class{constructor(t,e,n=0,s=1/0){this.ray=new oi(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new qs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Xd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Xd),this}intersectObject(t,e=!0,n=[]){return gh(t,this,n,e),n.sort(Yd),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)gh(t[s],this,n,e);return n.sort(Yd),n}};function Yd(i,t){return i.distance-t.distance}function gh(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)gh(r[a],t,e,!0)}}var Js=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Vt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Vt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var aa=class extends Pi{constructor(t=10,e=10,n=4473924,s=8947848){n=new Gt(n),s=new Gt(s);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let u=0,d=0,g=-o;u<=e;u++,g+=a){l.push(-o,0,g,o,0,g),l.push(g,0,-o,g,0,o);let y=u===r?n:s;y.toArray(c,d),d+=3,y.toArray(c,d),d+=3,y.toArray(c,d),d+=3,y.toArray(c,d),d+=3}let h=new ge;h.setAttribute("position",new be(l,3)),h.setAttribute("color",new be(c,3));let f=new On({vertexColors:!0,toneMapped:!1});super(h,f),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}};var Zd=new U,po,ch,oa=class extends Be{constructor(t=new U(0,0,1),e=new U(0,0,0),n=1,s=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",po===void 0&&(po=new ge,po.setAttribute("position",new be([0,0,0,0,1,0],3)),ch=new ss(.5,1,5,1),ch.translate(0,-.5,0)),this.position.copy(e),this.line=new is(po,new On({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new Le(ch,new Rn({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{Zd.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(Zd,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};var la=class extends Un{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function Hh(i,t,e,n){let s=v0(n);switch(e){case Th:return i*t;case Ch:return i*t/s.components*s.byteLength;case sl:return i*t/s.components*s.byteLength;case Rh:return i*t*2/s.components*s.byteLength;case rl:return i*t*2/s.components*s.byteLength;case Ah:return i*t*3/s.components*s.byteLength;case yn:return i*t*4/s.components*s.byteLength;case al:return i*t*4/s.components*s.byteLength;case ua:case da:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case fa:case pa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ll:case hl:return Math.max(i,16)*Math.max(t,8)/4;case ol:case cl:return Math.max(i,8)*Math.max(t,8)/2;case ul:case dl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case fl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case pl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ml:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case gl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case yl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case vl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case xl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case _l:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case bl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ml:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case wl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case El:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Tl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Al:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ma:case Cl:case Rl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Ph:case Pl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ll:case Il:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function v0(i){switch(i){case Hn:case Sh:return{byteLength:1,components:1};case Qs:case wh:case tr:return{byteLength:2,components:1};case nl:case il:return{byteLength:2,components:4};case Fi:case el:case zn:return{byteLength:4,components:1};case Eh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:$o}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=$o);function gp(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function x0(i){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,f=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){let h=l.array,f=l.updateRanges;if(i.bindBuffer(c,o),f.length===0)i.bufferSubData(c,0,h);else{f.sort((d,g)=>d.start-g.start);let u=0;for(let d=1;d<f.length;d++){let g=f[u],y=f[d];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++u,f[u]=y)}f.length=u+1;for(let d=0,g=f.length;d<g;d++){let y=f[d];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var _0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,b0=`#ifdef USE_ALPHAHASH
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
#endif`,M0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,S0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,w0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,E0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,T0=`#ifdef USE_AOMAP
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
#endif`,A0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,C0=`#ifdef USE_BATCHING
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
#endif`,R0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,P0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,L0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,I0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,D0=`#ifdef USE_IRIDESCENCE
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
#endif`,U0=`#ifdef USE_BUMPMAP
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
#endif`,N0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,k0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,F0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,O0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,B0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,H0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,z0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,V0=`#if defined( USE_COLOR_ALPHA )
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
#endif`,G0=`#define PI 3.141592653589793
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
} // validated`,$0=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,W0=`vec3 transformedNormal = objectNormal;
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
#endif`,q0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,X0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Y0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Z0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,j0="gl_FragColor = linearToOutputTexel( gl_FragColor );",J0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,K0=`#ifdef USE_ENVMAP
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
#endif`,Q0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ty=`#ifdef USE_ENVMAP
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
#endif`,ey=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ny=`#ifdef USE_ENVMAP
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
#endif`,iy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,sy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ry=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ay=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,oy=`#ifdef USE_GRADIENTMAP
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
}`,ly=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,cy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,hy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,uy=`uniform bool receiveShadow;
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
#endif`,dy=`#ifdef USE_ENVMAP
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
#endif`,fy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,py=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,my=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,gy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,yy=`PhysicalMaterial material;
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
#endif`,vy=`struct PhysicalMaterial {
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
}`,xy=`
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
#endif`,_y=`#if defined( RE_IndirectDiffuse )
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
#endif`,by=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,My=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Sy=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wy=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ey=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ty=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ay=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ry=`#if defined( USE_POINTS_UV )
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
#endif`,Py=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ly=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Iy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Dy=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Uy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ny=`#ifdef USE_MORPHTARGETS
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
#endif`,ky=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Oy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,By=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Vy=`#ifdef USE_NORMALMAP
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
#endif`,Gy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$y=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Wy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,qy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Xy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Yy=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Zy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,jy=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jy=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ky=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Qy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ev=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,nv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,iv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,sv=`float getShadowMask() {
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
}`,rv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,av=`#ifdef USE_SKINNING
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
#endif`,ov=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,lv=`#ifdef USE_SKINNING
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
#endif`,cv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,hv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,uv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,dv=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,fv=`#ifdef USE_TRANSMISSION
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
#endif`,pv=`#ifdef USE_TRANSMISSION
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
#endif`,mv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,yv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,xv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_v=`uniform sampler2D t2D;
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
}`,bv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Mv=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Sv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ev=`#include <common>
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
}`,Tv=`#if DEPTH_PACKING == 3200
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
}`,Av=`#define DISTANCE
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
}`,Cv=`#define DISTANCE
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
}`,Rv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Pv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lv=`uniform float scale;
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
}`,Iv=`uniform vec3 diffuse;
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
}`,Dv=`#include <common>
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
}`,Uv=`uniform vec3 diffuse;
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
}`,Nv=`#define LAMBERT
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
}`,kv=`#define LAMBERT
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
}`,Fv=`#define MATCAP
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
}`,Ov=`#define MATCAP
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
}`,Bv=`#define NORMAL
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
}`,Hv=`#define NORMAL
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
}`,zv=`#define PHONG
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
}`,Vv=`#define PHONG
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
}`,Gv=`#define STANDARD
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
}`,$v=`#define STANDARD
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
}`,Wv=`#define TOON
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
}`,qv=`#define TOON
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
}`,Xv=`uniform float size;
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
}`,Yv=`uniform vec3 diffuse;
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
}`,Zv=`#include <common>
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
}`,jv=`uniform vec3 color;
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
}`,Jv=`uniform float rotation;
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
}`,Kv=`uniform vec3 diffuse;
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
}`,Ht={alphahash_fragment:_0,alphahash_pars_fragment:b0,alphamap_fragment:M0,alphamap_pars_fragment:S0,alphatest_fragment:w0,alphatest_pars_fragment:E0,aomap_fragment:T0,aomap_pars_fragment:A0,batching_pars_vertex:C0,batching_vertex:R0,begin_vertex:P0,beginnormal_vertex:L0,bsdfs:I0,iridescence_fragment:D0,bumpmap_pars_fragment:U0,clipping_planes_fragment:N0,clipping_planes_pars_fragment:k0,clipping_planes_pars_vertex:F0,clipping_planes_vertex:O0,color_fragment:B0,color_pars_fragment:H0,color_pars_vertex:z0,color_vertex:V0,common:G0,cube_uv_reflection_fragment:$0,defaultnormal_vertex:W0,displacementmap_pars_vertex:q0,displacementmap_vertex:X0,emissivemap_fragment:Y0,emissivemap_pars_fragment:Z0,colorspace_fragment:j0,colorspace_pars_fragment:J0,envmap_fragment:K0,envmap_common_pars_fragment:Q0,envmap_pars_fragment:ty,envmap_pars_vertex:ey,envmap_physical_pars_fragment:dy,envmap_vertex:ny,fog_vertex:iy,fog_pars_vertex:sy,fog_fragment:ry,fog_pars_fragment:ay,gradientmap_pars_fragment:oy,lightmap_pars_fragment:ly,lights_lambert_fragment:cy,lights_lambert_pars_fragment:hy,lights_pars_begin:uy,lights_toon_fragment:fy,lights_toon_pars_fragment:py,lights_phong_fragment:my,lights_phong_pars_fragment:gy,lights_physical_fragment:yy,lights_physical_pars_fragment:vy,lights_fragment_begin:xy,lights_fragment_maps:_y,lights_fragment_end:by,logdepthbuf_fragment:My,logdepthbuf_pars_fragment:Sy,logdepthbuf_pars_vertex:wy,logdepthbuf_vertex:Ey,map_fragment:Ty,map_pars_fragment:Ay,map_particle_fragment:Cy,map_particle_pars_fragment:Ry,metalnessmap_fragment:Py,metalnessmap_pars_fragment:Ly,morphinstance_vertex:Iy,morphcolor_vertex:Dy,morphnormal_vertex:Uy,morphtarget_pars_vertex:Ny,morphtarget_vertex:ky,normal_fragment_begin:Fy,normal_fragment_maps:Oy,normal_pars_fragment:By,normal_pars_vertex:Hy,normal_vertex:zy,normalmap_pars_fragment:Vy,clearcoat_normal_fragment_begin:Gy,clearcoat_normal_fragment_maps:$y,clearcoat_pars_fragment:Wy,iridescence_pars_fragment:qy,opaque_fragment:Xy,packing:Yy,premultiplied_alpha_fragment:Zy,project_vertex:jy,dithering_fragment:Jy,dithering_pars_fragment:Ky,roughnessmap_fragment:Qy,roughnessmap_pars_fragment:tv,shadowmap_pars_fragment:ev,shadowmap_pars_vertex:nv,shadowmap_vertex:iv,shadowmask_pars_fragment:sv,skinbase_vertex:rv,skinning_pars_vertex:av,skinning_vertex:ov,skinnormal_vertex:lv,specularmap_fragment:cv,specularmap_pars_fragment:hv,tonemapping_fragment:uv,tonemapping_pars_fragment:dv,transmission_fragment:fv,transmission_pars_fragment:pv,uv_pars_fragment:mv,uv_pars_vertex:gv,uv_vertex:yv,worldpos_vertex:vv,background_vert:xv,background_frag:_v,backgroundCube_vert:bv,backgroundCube_frag:Mv,cube_vert:Sv,cube_frag:wv,depth_vert:Ev,depth_frag:Tv,distanceRGBA_vert:Av,distanceRGBA_frag:Cv,equirect_vert:Rv,equirect_frag:Pv,linedashed_vert:Lv,linedashed_frag:Iv,meshbasic_vert:Dv,meshbasic_frag:Uv,meshlambert_vert:Nv,meshlambert_frag:kv,meshmatcap_vert:Fv,meshmatcap_frag:Ov,meshnormal_vert:Bv,meshnormal_frag:Hv,meshphong_vert:zv,meshphong_frag:Vv,meshphysical_vert:Gv,meshphysical_frag:$v,meshtoon_vert:Wv,meshtoon_frag:qv,points_vert:Xv,points_frag:Yv,shadow_vert:Zv,shadow_frag:jv,sprite_vert:Jv,sprite_frag:Kv},rt={common:{diffuse:{value:new Gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ft}},envmap:{envMap:{value:null},envMapRotation:{value:new Ft},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ft}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ft}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ft},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ft},normalScale:{value:new Tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ft},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ft}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ft}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ft}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Gt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0},uvTransform:{value:new Ft}},sprite:{diffuse:{value:new Gt(16777215)},opacity:{value:1},center:{value:new Tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}}},Vn={basic:{uniforms:He([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.fog]),vertexShader:Ht.meshbasic_vert,fragmentShader:Ht.meshbasic_frag},lambert:{uniforms:He([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:Ht.meshlambert_vert,fragmentShader:Ht.meshlambert_frag},phong:{uniforms:He([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)},specular:{value:new Gt(1118481)},shininess:{value:30}}]),vertexShader:Ht.meshphong_vert,fragmentShader:Ht.meshphong_frag},standard:{uniforms:He([rt.common,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.roughnessmap,rt.metalnessmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag},toon:{uniforms:He([rt.common,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.gradientmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:Ht.meshtoon_vert,fragmentShader:Ht.meshtoon_frag},matcap:{uniforms:He([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,{matcap:{value:null}}]),vertexShader:Ht.meshmatcap_vert,fragmentShader:Ht.meshmatcap_frag},points:{uniforms:He([rt.points,rt.fog]),vertexShader:Ht.points_vert,fragmentShader:Ht.points_frag},dashed:{uniforms:He([rt.common,rt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ht.linedashed_vert,fragmentShader:Ht.linedashed_frag},depth:{uniforms:He([rt.common,rt.displacementmap]),vertexShader:Ht.depth_vert,fragmentShader:Ht.depth_frag},normal:{uniforms:He([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,{opacity:{value:1}}]),vertexShader:Ht.meshnormal_vert,fragmentShader:Ht.meshnormal_frag},sprite:{uniforms:He([rt.sprite,rt.fog]),vertexShader:Ht.sprite_vert,fragmentShader:Ht.sprite_frag},background:{uniforms:{uvTransform:{value:new Ft},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ht.background_vert,fragmentShader:Ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ft}},vertexShader:Ht.backgroundCube_vert,fragmentShader:Ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ht.cube_vert,fragmentShader:Ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ht.equirect_vert,fragmentShader:Ht.equirect_frag},distanceRGBA:{uniforms:He([rt.common,rt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ht.distanceRGBA_vert,fragmentShader:Ht.distanceRGBA_frag},shadow:{uniforms:He([rt.lights,rt.fog,{color:{value:new Gt(0)},opacity:{value:1}}]),vertexShader:Ht.shadow_vert,fragmentShader:Ht.shadow_frag}};Vn.physical={uniforms:He([Vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ft},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ft},clearcoatNormalScale:{value:new Tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ft},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ft},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ft},sheen:{value:0},sheenColor:{value:new Gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ft},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ft},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ft},transmissionSamplerSize:{value:new Tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ft},attenuationDistance:{value:0},attenuationColor:{value:new Gt(0)},specularColor:{value:new Gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ft},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ft},anisotropyVector:{value:new Tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ft}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag};var Dl={r:0,b:0,g:0},cs=new kn,Qv=new de;function tx(i,t,e,n,s,r,a){let o=new Gt(0),l=r===!0?0:1,c,h,f=null,u=0,d=null;function g(x){let v=x.isScene===!0?x.background:null;return v&&v.isTexture&&(v=(x.backgroundBlurriness>0?e:t).get(v)),v}function y(x){let v=!1,E=g(x);E===null?p(o,l):E&&E.isColor&&(p(E,1),v=!0);let _=i.xr.getEnvironmentBlendMode();_==="additive"?n.buffers.color.setClear(0,0,0,1,a):_==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(x,v){let E=g(v);E&&(E.isCubeTexture||E.mapping===ca)?(h===void 0&&(h=new Le(new Ri(1,1,1),new Pn({name:"BackgroundCubeMaterial",uniforms:ls(Vn.backgroundCube.uniforms),vertexShader:Vn.backgroundCube.vertexShader,fragmentShader:Vn.backgroundCube.fragmentShader,side:qe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(_,w,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),cs.copy(v.backgroundRotation),cs.x*=-1,cs.y*=-1,cs.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(cs.y*=-1,cs.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Qv.makeRotationFromEuler(cs)),h.material.toneMapped=qt.getTransfer(E.colorSpace)!==ne,(f!==E||u!==E.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,f=E,u=E.version,d=i.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new Le(new na(2,2),new Pn({name:"BackgroundMaterial",uniforms:ls(Vn.background.uniforms),vertexShader:Vn.background.vertexShader,fragmentShader:Vn.background.fragmentShader,side:ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=qt.getTransfer(E.colorSpace)!==ne,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(f!==E||u!==E.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,f=E,u=E.version,d=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function p(x,v){x.getRGB(Dl,Fh(i)),n.buffers.color.setClear(Dl.r,Dl.g,Dl.b,v,a)}function b(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,v=1){o.set(x),l=v,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,p(o,l)},render:y,addToRenderList:m,dispose:b}}function ex(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(M,C,L,I,B){let W=!1,V=f(I,L,C);r!==V&&(r=V,c(r.object)),W=d(M,I,L,B),W&&g(M,I,L,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,v(M,C,L,I),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function f(M,C,L){let I=L.wireframe===!0,B=n[M.id];B===void 0&&(B={},n[M.id]=B);let W=B[C.id];W===void 0&&(W={},B[C.id]=W);let V=W[I];return V===void 0&&(V=u(l()),W[I]=V),V}function u(M){let C=[],L=[],I=[];for(let B=0;B<e;B++)C[B]=0,L[B]=0,I[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:L,attributeDivisors:I,object:M,attributes:{},index:null}}function d(M,C,L,I){let B=r.attributes,W=C.attributes,V=0,tt=L.getAttributes();for(let G in tt)if(tt[G].location>=0){let ut=B[G],Et=W[G];if(Et===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(Et=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(Et=M.instanceColor)),ut===void 0||ut.attribute!==Et||Et&&ut.data!==Et.data)return!0;V++}return r.attributesNum!==V||r.index!==I}function g(M,C,L,I){let B={},W=C.attributes,V=0,tt=L.getAttributes();for(let G in tt)if(tt[G].location>=0){let ut=W[G];ut===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(ut=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(ut=M.instanceColor));let Et={};Et.attribute=ut,ut&&ut.data&&(Et.data=ut.data),B[G]=Et,V++}r.attributes=B,r.attributesNum=V,r.index=I}function y(){let M=r.newAttributes;for(let C=0,L=M.length;C<L;C++)M[C]=0}function m(M){p(M,0)}function p(M,C){let L=r.newAttributes,I=r.enabledAttributes,B=r.attributeDivisors;L[M]=1,I[M]===0&&(i.enableVertexAttribArray(M),I[M]=1),B[M]!==C&&(i.vertexAttribDivisor(M,C),B[M]=C)}function b(){let M=r.newAttributes,C=r.enabledAttributes;for(let L=0,I=C.length;L<I;L++)C[L]!==M[L]&&(i.disableVertexAttribArray(L),C[L]=0)}function x(M,C,L,I,B,W,V){V===!0?i.vertexAttribIPointer(M,C,L,B,W):i.vertexAttribPointer(M,C,L,I,B,W)}function v(M,C,L,I){y();let B=I.attributes,W=L.getAttributes(),V=C.defaultAttributeValues;for(let tt in W){let G=W[tt];if(G.location>=0){let ot=B[tt];if(ot===void 0&&(tt==="instanceMatrix"&&M.instanceMatrix&&(ot=M.instanceMatrix),tt==="instanceColor"&&M.instanceColor&&(ot=M.instanceColor)),ot!==void 0){let ut=ot.normalized,Et=ot.itemSize,$t=t.get(ot);if($t===void 0)continue;let se=$t.buffer,X=$t.type,it=$t.bytesPerElement,Mt=X===i.INT||X===i.UNSIGNED_INT||ot.gpuType===el;if(ot.isInterleavedBufferAttribute){let ht=ot.data,St=ht.stride,Zt=ot.offset;if(ht.isInstancedInterleavedBuffer){for(let Lt=0;Lt<G.locationSize;Lt++)p(G.location+Lt,ht.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let Lt=0;Lt<G.locationSize;Lt++)m(G.location+Lt);i.bindBuffer(i.ARRAY_BUFFER,se);for(let Lt=0;Lt<G.locationSize;Lt++)x(G.location+Lt,Et/G.locationSize,X,ut,St*it,(Zt+Et/G.locationSize*Lt)*it,Mt)}else{if(ot.isInstancedBufferAttribute){for(let ht=0;ht<G.locationSize;ht++)p(G.location+ht,ot.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let ht=0;ht<G.locationSize;ht++)m(G.location+ht);i.bindBuffer(i.ARRAY_BUFFER,se);for(let ht=0;ht<G.locationSize;ht++)x(G.location+ht,Et/G.locationSize,X,ut,Et*it,Et/G.locationSize*ht*it,Mt)}}else if(V!==void 0){let ut=V[tt];if(ut!==void 0)switch(ut.length){case 2:i.vertexAttrib2fv(G.location,ut);break;case 3:i.vertexAttrib3fv(G.location,ut);break;case 4:i.vertexAttrib4fv(G.location,ut);break;default:i.vertexAttrib1fv(G.location,ut)}}}}b()}function E(){P();for(let M in n){let C=n[M];for(let L in C){let I=C[L];for(let B in I)h(I[B].object),delete I[B];delete C[L]}delete n[M]}}function _(M){if(n[M.id]===void 0)return;let C=n[M.id];for(let L in C){let I=C[L];for(let B in I)h(I[B].object),delete I[B];delete C[L]}delete n[M.id]}function w(M){for(let C in n){let L=n[C];if(L[M.id]===void 0)continue;let I=L[M.id];for(let B in I)h(I[B].object),delete I[B];delete L[M.id]}}function P(){T(),a=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:T,dispose:E,releaseStatesOfGeometry:_,releaseStatesOfProgram:w,initAttributes:y,enableAttribute:m,disableUnusedAttributes:b}}function nx(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,f){f!==0&&(i.drawArraysInstanced(n,c,h,f),e.update(h,n,f))}function o(c,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,f);let d=0;for(let g=0;g<f;g++)d+=h[g];e.update(d,n,1)}function l(c,h,f,u){if(f===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)a(c[g],h[g],u[g]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,f);let g=0;for(let y=0;y<f;y++)g+=h[y]*u[y];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function ix(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let w=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(w){return!(w!==yn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){let P=w===tr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==Hn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==zn&&!P)}function l(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=g>0,_=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:b,maxVaryings:x,maxFragmentUniforms:v,vertexTextures:E,maxSamples:_}}function sx(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Oe,o=new Ft,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||s;return s=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let g=f.clippingPlanes,y=f.clipIntersection,m=f.clipShadows,p=i.get(f);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let b=r?0:n,x=b*4,v=p.clippingState||null;l.value=v,v=h(g,u,x,d);for(let E=0;E!==x;++E)v[E]=e[E];p.clippingState=v,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,g){let y=f!==null?f.length:0,m=null;if(y!==0){if(m=l.value,g!==!0||m===null){let p=d+y*4,b=u.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,v=d;x!==y;++x,v+=4)a.copy(f[x]).applyMatrix4(b,o),a.normal.toArray(m,v),m[v+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}function rx(i){let t=new WeakMap;function e(a,o){return o===Ko?a.mapping=as:o===Qo&&(a.mapping=os),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Ko||o===Qo)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new To(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var sr=4,Xf=[.125,.215,.35,.446,.526,.582],ds=20,zh=new Vo,Yf=new Gt,Vh=null,Gh=0,$h=0,Wh=!1,us=(1+Math.sqrt(5))/2,ir=1/us,Zf=[new U(-us,ir,0),new U(us,ir,0),new U(-ir,0,us),new U(ir,0,us),new U(0,us,-ir),new U(0,us,ir),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)],ax=new U,kl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=ax}=r;Vh=this._renderer.getRenderTarget(),Gh=this._renderer.getActiveCubeFace(),$h=this._renderer.getActiveMipmapLevel(),Wh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Kf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Vh,Gh,$h),this._renderer.xr.enabled=Wh,t.scissorTest=!1,Ul(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===as||t.mapping===os?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Vh=this._renderer.getRenderTarget(),Gh=this._renderer.getActiveCubeFace(),$h=this._renderer.getActiveMipmapLevel(),Wh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:An,minFilter:An,generateMipmaps:!1,type:tr,format:yn,colorSpace:es,depthBuffer:!1},s=jf(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=jf(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ox(r)),this._blurMaterial=lx(r,t,e)}return s}_compileMaterial(t){let e=new Le(this._lodPlanes[0],t);this._renderer.compile(e,zh)}_sceneToCubeUV(t,e,n,s,r){let l=new Fe(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,d=f.toneMapping;f.getClearColor(Yf),f.toneMapping=hi,f.autoClear=!1;let g=new Rn({name:"PMREM.Background",side:qe,depthWrite:!1,depthTest:!1}),y=new Le(new Ri,g),m=!1,p=t.background;p?p.isColor&&(g.color.copy(p),t.background=null,m=!0):(g.color.copy(Yf),m=!0);for(let b=0;b<6;b++){let x=b%3;x===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[b],r.y,r.z)):x===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[b]));let v=this._cubeSize;Ul(s,x*v,b>2?v:0,v,v),f.setRenderTarget(s),m&&f.render(y,l),f.render(t,l)}y.geometry.dispose(),y.material.dispose(),f.toneMapping=d,f.autoClear=u,t.background=p}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===as||t.mapping===os;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Kf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Jf());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Le(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Ul(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,zh)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Zf[(s-r-1)%Zf.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,f=new Le(this._lodPlanes[s],c),u=c.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*ds-1),y=r/g,m=isFinite(r)?1+Math.floor(h*y):ds;m>ds&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ds}`);let p=[],b=0;for(let w=0;w<ds;++w){let P=w/y,T=Math.exp(-P*P/2);p.push(T),w===0?b+=T:w<m&&(b+=2*T)}for(let w=0;w<p.length;w++)p[w]=p[w]/b;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);let{_lodMax:x}=this;u.dTheta.value=g,u.mipInt.value=x-n;let v=this._sizeLods[s],E=3*v*(s>x-sr?s-x+sr:0),_=4*(this._cubeSize-v);Ul(e,E,_,3*v,2*v),l.setRenderTarget(e),l.render(f,zh)}};function ox(i){let t=[],e=[],n=[],s=i,r=i-sr+1+Xf.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-sr?l=Xf[a-i+sr-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,f=1+c,u=[h,h,f,h,f,f,h,h,f,f,h,f],d=6,g=6,y=3,m=2,p=1,b=new Float32Array(y*g*d),x=new Float32Array(m*g*d),v=new Float32Array(p*g*d);for(let _=0;_<d;_++){let w=_%3*2/3-1,P=_>2?0:-1,T=[w,P,0,w+2/3,P,0,w+2/3,P+1,0,w,P,0,w+2/3,P+1,0,w,P+1,0];b.set(T,y*g*_),x.set(u,m*g*_);let M=[_,_,_,_,_,_];v.set(M,p*g*_)}let E=new ge;E.setAttribute("position",new we(b,y)),E.setAttribute("uv",new we(x,m)),E.setAttribute("faceIndex",new we(v,p)),t.push(E),s>sr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function jf(i,t,e){let n=new Nn(i,t,e);return n.texture.mapping=ca,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ul(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function lx(i,t,e){let n=new Float32Array(ds),s=new U(0,1,0);return new Pn({name:"SphericalGaussianBlur",defines:{n:ds,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:eu(),fragmentShader:`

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
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Jf(){return new Pn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:eu(),fragmentShader:`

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
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Kf(){return new Pn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:eu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function eu(){return`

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
	`}function cx(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Ko||l===Qo,h=l===as||l===os;if(c||h){let f=t.get(o),u=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return e===null&&(e=new kl(i)),f=c?e.fromEquirectangular(o,f):e.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),f.texture;if(f!==void 0)return f.texture;{let d=o.image;return c&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new kl(i)),f=c?e.fromEquirectangular(o):e.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),o.addEventListener("dispose",r),f.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function hx(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ns("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function ux(i,t,e,n){let s={},r=new WeakMap;function a(f){let u=f.target;u.index!==null&&t.remove(u.index);for(let g in u.attributes)t.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete s[u.id];let d=r.get(u);d&&(t.remove(d),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(f,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,e.memory.geometries++),u}function l(f){let u=f.attributes;for(let d in u)t.update(u[d],i.ARRAY_BUFFER)}function c(f){let u=[],d=f.index,g=f.attributes.position,y=0;if(d!==null){let b=d.array;y=d.version;for(let x=0,v=b.length;x<v;x+=3){let E=b[x+0],_=b[x+1],w=b[x+2];u.push(E,_,_,w,w,E)}}else if(g!==void 0){let b=g.array;y=g.version;for(let x=0,v=b.length/3-1;x<v;x+=3){let E=x+0,_=x+1,w=x+2;u.push(E,_,_,w,w,E)}}else return;let m=new(kh(u)?Yr:Xr)(u,1);m.version=y;let p=r.get(f);p&&t.remove(p),r.set(f,m)}function h(f){let u=r.get(f);if(u){let d=f.index;d!==null&&u.version<d.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:h}}function dx(i,t,e){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*a),e.update(d,n,1)}function c(u,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,u*a,g),e.update(d,n,g))}function h(u,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,n,1)}function f(u,d,g,y){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)c(u[p]/a,d[p],y[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,u,0,y,0,g);let p=0;for(let b=0;b<g;b++)p+=d[b]*y[b];e.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function fx(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function px(i,t,e){let n=new WeakMap,s=new ve;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==f){let T=function(){w.dispose(),n.delete(o),o.removeEventListener("dispose",T)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],x=0;d===!0&&(x=1),g===!0&&(x=2),y===!0&&(x=3);let v=o.attributes.position.count*x,E=1;v>t.maxTextureSize&&(E=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let _=new Float32Array(v*E*4*f),w=new qr(_,v,E,f);w.type=zn,w.needsUpdate=!0;let P=x*4;for(let M=0;M<f;M++){let C=m[M],L=p[M],I=b[M],B=v*E*4*M;for(let W=0;W<C.count;W++){let V=W*P;d===!0&&(s.fromBufferAttribute(C,W),_[B+V+0]=s.x,_[B+V+1]=s.y,_[B+V+2]=s.z,_[B+V+3]=0),g===!0&&(s.fromBufferAttribute(L,W),_[B+V+4]=s.x,_[B+V+5]=s.y,_[B+V+6]=s.z,_[B+V+7]=0),y===!0&&(s.fromBufferAttribute(I,W),_[B+V+8]=s.x,_[B+V+9]=s.y,_[B+V+10]=s.z,_[B+V+11]=I.itemSize===4?s.w:1)}}u={count:f,texture:w,size:new Tt(v,E)},n.set(o,u),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let d=0;for(let y=0;y<c.length;y++)d+=c[y];let g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function mx(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,f=t.get(l,h);if(s.get(f)!==c&&(t.update(f),s.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return f}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var yp=new Ze,Qf=new ea(1,1),vp=new qr,xp=new wo,_p=new jr,tp=[],ep=[],np=new Float32Array(16),ip=new Float32Array(9),sp=new Float32Array(4);function ar(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=tp[s];if(r===void 0&&(r=new Float32Array(s),tp[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Te(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ae(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ol(i,t){let e=ep[t];e===void 0&&(e=new Int32Array(t),ep[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function gx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function yx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;i.uniform2fv(this.addr,t),Ae(e,t)}}function vx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;i.uniform3fv(this.addr,t),Ae(e,t)}}function xx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;i.uniform4fv(this.addr,t),Ae(e,t)}}function _x(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;sp.set(n),i.uniformMatrix2fv(this.addr,!1,sp),Ae(e,n)}}function bx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;ip.set(n),i.uniformMatrix3fv(this.addr,!1,ip),Ae(e,n)}}function Mx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;np.set(n),i.uniformMatrix4fv(this.addr,!1,np),Ae(e,n)}}function Sx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function wx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;i.uniform2iv(this.addr,t),Ae(e,t)}}function Ex(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;i.uniform3iv(this.addr,t),Ae(e,t)}}function Tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;i.uniform4iv(this.addr,t),Ae(e,t)}}function Ax(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Cx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;i.uniform2uiv(this.addr,t),Ae(e,t)}}function Rx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;i.uniform3uiv(this.addr,t),Ae(e,t)}}function Px(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;i.uniform4uiv(this.addr,t),Ae(e,t)}}function Lx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Qf.compareFunction=Lh,r=Qf):r=yp,e.setTexture2D(t||r,s)}function Ix(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||xp,s)}function Dx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||_p,s)}function Ux(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||vp,s)}function Nx(i){switch(i){case 5126:return gx;case 35664:return yx;case 35665:return vx;case 35666:return xx;case 35674:return _x;case 35675:return bx;case 35676:return Mx;case 5124:case 35670:return Sx;case 35667:case 35671:return wx;case 35668:case 35672:return Ex;case 35669:case 35673:return Tx;case 5125:return Ax;case 36294:return Cx;case 36295:return Rx;case 36296:return Px;case 35678:case 36198:case 36298:case 36306:case 35682:return Lx;case 35679:case 36299:case 36307:return Ix;case 35680:case 36300:case 36308:case 36293:return Dx;case 36289:case 36303:case 36311:case 36292:return Ux}}function kx(i,t){i.uniform1fv(this.addr,t)}function Fx(i,t){let e=ar(t,this.size,2);i.uniform2fv(this.addr,e)}function Ox(i,t){let e=ar(t,this.size,3);i.uniform3fv(this.addr,e)}function Bx(i,t){let e=ar(t,this.size,4);i.uniform4fv(this.addr,e)}function Hx(i,t){let e=ar(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function zx(i,t){let e=ar(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Vx(i,t){let e=ar(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Gx(i,t){i.uniform1iv(this.addr,t)}function $x(i,t){i.uniform2iv(this.addr,t)}function Wx(i,t){i.uniform3iv(this.addr,t)}function qx(i,t){i.uniform4iv(this.addr,t)}function Xx(i,t){i.uniform1uiv(this.addr,t)}function Yx(i,t){i.uniform2uiv(this.addr,t)}function Zx(i,t){i.uniform3uiv(this.addr,t)}function jx(i,t){i.uniform4uiv(this.addr,t)}function Jx(i,t,e){let n=this.cache,s=t.length,r=Ol(e,s);Te(n,r)||(i.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||yp,r[a])}function Kx(i,t,e){let n=this.cache,s=t.length,r=Ol(e,s);Te(n,r)||(i.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||xp,r[a])}function Qx(i,t,e){let n=this.cache,s=t.length,r=Ol(e,s);Te(n,r)||(i.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||_p,r[a])}function t_(i,t,e){let n=this.cache,s=t.length,r=Ol(e,s);Te(n,r)||(i.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||vp,r[a])}function e_(i){switch(i){case 5126:return kx;case 35664:return Fx;case 35665:return Ox;case 35666:return Bx;case 35674:return Hx;case 35675:return zx;case 35676:return Vx;case 5124:case 35670:return Gx;case 35667:case 35671:return $x;case 35668:case 35672:return Wx;case 35669:case 35673:return qx;case 5125:return Xx;case 36294:return Yx;case 36295:return Zx;case 36296:return jx;case 35678:case 36198:case 36298:case 36306:case 35682:return Jx;case 35679:case 36299:case 36307:return Kx;case 35680:case 36300:case 36308:case 36293:return Qx;case 36289:case 36303:case 36311:case 36292:return t_}}var Xh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Nx(e.type)}},Yh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=e_(e.type)}},Zh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},qh=/(\w+)(\])?(\[|\.)?/g;function rp(i,t){i.seq.push(t),i.map[t.id]=t}function n_(i,t,e){let n=i.name,s=n.length;for(qh.lastIndex=0;;){let r=qh.exec(n),a=qh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){rp(e,c===void 0?new Xh(o,i,t):new Yh(o,i,t));break}else{let f=e.map[o];f===void 0&&(f=new Zh(o),rp(e,f)),e=f}}}var rr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);n_(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function ap(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var i_=37297,s_=0;function r_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var op=new Ft;function a_(i){qt._getMatrix(op,qt.workingColorSpace,i);let t=`mat3( ${op.elements.map(e=>e.toFixed(4))} )`;switch(qt.getTransfer(i)){case Gr:return[t,"LinearTransferOETF"];case ne:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function lp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+r_(i.getShaderSource(t),a)}else return s}function o_(i,t){let e=a_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function l_(i,t){let e;switch(t){case _f:e="Linear";break;case bf:e="Reinhard";break;case Mf:e="Cineon";break;case Sf:e="ACESFilmic";break;case Ef:e="AgX";break;case Tf:e="Neutral";break;case wf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Nl=new U;function c_(){qt.getLuminanceCoefficients(Nl);let i=Nl.x.toFixed(4),t=Nl.y.toFixed(4),e=Nl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function h_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ga).join(`
`)}function u_(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function d_(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function ga(i){return i!==""}function cp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function hp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var f_=/^[ \t]*#include +<([\w\d./]+)>/gm;function jh(i){return i.replace(f_,m_)}var p_=new Map;function m_(i,t){let e=Ht[t];if(e===void 0){let n=p_.get(t);if(n!==void 0)e=Ht[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return jh(e)}var g_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function up(i){return i.replace(g_,y_)}function y_(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function dp(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function v_(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===vh?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Kd?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Bn&&(t="SHADOWMAP_TYPE_VSM"),t}function x_(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case as:case os:t="ENVMAP_TYPE_CUBE";break;case ca:t="ENVMAP_TYPE_CUBE_UV";break}return t}function __(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case os:t="ENVMAP_MODE_REFRACTION";break}return t}function b_(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case bh:t="ENVMAP_BLENDING_MULTIPLY";break;case vf:t="ENVMAP_BLENDING_MIX";break;case xf:t="ENVMAP_BLENDING_ADD";break}return t}function M_(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function S_(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=v_(e),c=x_(e),h=__(e),f=b_(e),u=M_(e),d=h_(e),g=u_(r),y=s.createProgram(),m,p,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ga).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ga).join(`
`),p.length>0&&(p+=`
`)):(m=[dp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ga).join(`
`),p=[dp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==hi?"#define TONE_MAPPING":"",e.toneMapping!==hi?Ht.tonemapping_pars_fragment:"",e.toneMapping!==hi?l_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ht.colorspace_pars_fragment,o_("linearToOutputTexel",e.outputColorSpace),c_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ga).join(`
`)),a=jh(a),a=cp(a,e),a=hp(a,e),o=jh(o),o=cp(o,e),o=hp(o,e),a=up(a),o=up(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Dh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Dh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let x=b+m+a,v=b+p+o,E=ap(s,s.VERTEX_SHADER,x),_=ap(s,s.FRAGMENT_SHADER,v);s.attachShader(y,E),s.attachShader(y,_),e.index0AttributeName!==void 0?s.bindAttribLocation(y,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function w(C){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(y).trim(),I=s.getShaderInfoLog(E).trim(),B=s.getShaderInfoLog(_).trim(),W=!0,V=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,E,_);else{let tt=lp(s,E,"vertex"),G=lp(s,_,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+L+`
`+tt+`
`+G)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(I===""||B==="")&&(V=!1);V&&(C.diagnostics={runnable:W,programLog:L,vertexShader:{log:I,prefix:m},fragmentShader:{log:B,prefix:p}})}s.deleteShader(E),s.deleteShader(_),P=new rr(s,y),T=d_(s,y)}let P;this.getUniforms=function(){return P===void 0&&w(this),P};let T;this.getAttributes=function(){return T===void 0&&w(this),T};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(y,i_)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=s_++,this.cacheKey=t,this.usedTimes=1,this.program=y,this.vertexShader=E,this.fragmentShader=_,this}var w_=0,Jh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Kh(t),e.set(t,n)),n}},Kh=class{constructor(t){this.id=w_++,this.code=t,this.usedTimes=0}};function E_(i,t,e,n,s,r,a){let o=new qs,l=new Jh,c=new Set,h=[],f=s.logarithmicDepthBuffer,u=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(T){return c.add(T),T===0?"uv":`uv${T}`}function m(T,M,C,L,I){let B=L.fog,W=I.geometry,V=T.isMeshStandardMaterial?L.environment:null,tt=(T.isMeshStandardMaterial?e:t).get(T.envMap||V),G=tt&&tt.mapping===ca?tt.image.height:null,ot=g[T.type];T.precision!==null&&(d=s.getMaxPrecision(T.precision),d!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",d,"instead."));let ut=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Et=ut!==void 0?ut.length:0,$t=0;W.morphAttributes.position!==void 0&&($t=1),W.morphAttributes.normal!==void 0&&($t=2),W.morphAttributes.color!==void 0&&($t=3);let se,X,it,Mt;if(ot){let Qt=Vn[ot];se=Qt.vertexShader,X=Qt.fragmentShader}else se=T.vertexShader,X=T.fragmentShader,l.update(T),it=l.getVertexShaderID(T),Mt=l.getFragmentShaderID(T);let ht=i.getRenderTarget(),St=i.state.buffers.depth.getReversed(),Zt=I.isInstancedMesh===!0,Lt=I.isBatchedMesh===!0,fe=!!T.map,pe=!!T.matcap,jt=!!tt,D=!!T.aoMap,Ve=!!T.lightMap,Jt=!!T.bumpMap,ae=!!T.normalMap,xt=!!T.displacementMap,Xt=!!T.emissiveMap,At=!!T.metalnessMap,Bt=!!T.roughnessMap,Ee=T.anisotropy>0,R=T.clearcoat>0,S=T.dispersion>0,O=T.iridescence>0,q=T.sheen>0,Z=T.transmission>0,$=Ee&&!!T.anisotropyMap,_t=R&&!!T.clearcoatMap,at=R&&!!T.clearcoatNormalMap,vt=R&&!!T.clearcoatRoughnessMap,bt=O&&!!T.iridescenceMap,j=O&&!!T.iridescenceThicknessMap,dt=q&&!!T.sheenColorMap,Pt=q&&!!T.sheenRoughnessMap,Rt=!!T.specularMap,st=!!T.specularColorMap,Ut=!!T.specularIntensityMap,N=Z&&!!T.transmissionMap,lt=Z&&!!T.thicknessMap,J=!!T.gradientMap,pt=!!T.alphaMap,K=T.alphaTest>0,Y=!!T.alphaHash,mt=!!T.extensions,kt=hi;T.toneMapped&&(ht===null||ht.isXRRenderTarget===!0)&&(kt=i.toneMapping);let le={shaderID:ot,shaderType:T.type,shaderName:T.name,vertexShader:se,fragmentShader:X,defines:T.defines,customVertexShaderID:it,customFragmentShaderID:Mt,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:d,batching:Lt,batchingColor:Lt&&I._colorsTexture!==null,instancing:Zt,instancingColor:Zt&&I.instanceColor!==null,instancingMorph:Zt&&I.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ht===null?i.outputColorSpace:ht.isXRRenderTarget===!0?ht.texture.colorSpace:es,alphaToCoverage:!!T.alphaToCoverage,map:fe,matcap:pe,envMap:jt,envMapMode:jt&&tt.mapping,envMapCubeUVHeight:G,aoMap:D,lightMap:Ve,bumpMap:Jt,normalMap:ae,displacementMap:u&&xt,emissiveMap:Xt,normalMapObjectSpace:ae&&T.normalMapType===Lf,normalMapTangentSpace:ae&&T.normalMapType===Pf,metalnessMap:At,roughnessMap:Bt,anisotropy:Ee,anisotropyMap:$,clearcoat:R,clearcoatMap:_t,clearcoatNormalMap:at,clearcoatRoughnessMap:vt,dispersion:S,iridescence:O,iridescenceMap:bt,iridescenceThicknessMap:j,sheen:q,sheenColorMap:dt,sheenRoughnessMap:Pt,specularMap:Rt,specularColorMap:st,specularIntensityMap:Ut,transmission:Z,transmissionMap:N,thicknessMap:lt,gradientMap:J,opaque:T.transparent===!1&&T.blending===Qi&&T.alphaToCoverage===!1,alphaMap:pt,alphaTest:K,alphaHash:Y,combine:T.combine,mapUv:fe&&y(T.map.channel),aoMapUv:D&&y(T.aoMap.channel),lightMapUv:Ve&&y(T.lightMap.channel),bumpMapUv:Jt&&y(T.bumpMap.channel),normalMapUv:ae&&y(T.normalMap.channel),displacementMapUv:xt&&y(T.displacementMap.channel),emissiveMapUv:Xt&&y(T.emissiveMap.channel),metalnessMapUv:At&&y(T.metalnessMap.channel),roughnessMapUv:Bt&&y(T.roughnessMap.channel),anisotropyMapUv:$&&y(T.anisotropyMap.channel),clearcoatMapUv:_t&&y(T.clearcoatMap.channel),clearcoatNormalMapUv:at&&y(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:vt&&y(T.clearcoatRoughnessMap.channel),iridescenceMapUv:bt&&y(T.iridescenceMap.channel),iridescenceThicknessMapUv:j&&y(T.iridescenceThicknessMap.channel),sheenColorMapUv:dt&&y(T.sheenColorMap.channel),sheenRoughnessMapUv:Pt&&y(T.sheenRoughnessMap.channel),specularMapUv:Rt&&y(T.specularMap.channel),specularColorMapUv:st&&y(T.specularColorMap.channel),specularIntensityMapUv:Ut&&y(T.specularIntensityMap.channel),transmissionMapUv:N&&y(T.transmissionMap.channel),thicknessMapUv:lt&&y(T.thicknessMap.channel),alphaMapUv:pt&&y(T.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(ae||Ee),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!W.attributes.uv&&(fe||pt),fog:!!B,useFog:T.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:T.flatShading===!0,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:St,skinning:I.isSkinnedMesh===!0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:$t,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:kt,decodeVideoTexture:fe&&T.map.isVideoTexture===!0&&qt.getTransfer(T.map.colorSpace)===ne,decodeVideoTextureEmissive:Xt&&T.emissiveMap.isVideoTexture===!0&&qt.getTransfer(T.emissiveMap.colorSpace)===ne,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===gn,flipSided:T.side===qe,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:mt&&T.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(mt&&T.extensions.multiDraw===!0||Lt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return le.vertexUv1s=c.has(1),le.vertexUv2s=c.has(2),le.vertexUv3s=c.has(3),c.clear(),le}function p(T){let M=[];if(T.shaderID?M.push(T.shaderID):(M.push(T.customVertexShaderID),M.push(T.customFragmentShaderID)),T.defines!==void 0)for(let C in T.defines)M.push(C),M.push(T.defines[C]);return T.isRawShaderMaterial===!1&&(b(M,T),x(M,T),M.push(i.outputColorSpace)),M.push(T.customProgramCacheKey),M.join()}function b(T,M){T.push(M.precision),T.push(M.outputColorSpace),T.push(M.envMapMode),T.push(M.envMapCubeUVHeight),T.push(M.mapUv),T.push(M.alphaMapUv),T.push(M.lightMapUv),T.push(M.aoMapUv),T.push(M.bumpMapUv),T.push(M.normalMapUv),T.push(M.displacementMapUv),T.push(M.emissiveMapUv),T.push(M.metalnessMapUv),T.push(M.roughnessMapUv),T.push(M.anisotropyMapUv),T.push(M.clearcoatMapUv),T.push(M.clearcoatNormalMapUv),T.push(M.clearcoatRoughnessMapUv),T.push(M.iridescenceMapUv),T.push(M.iridescenceThicknessMapUv),T.push(M.sheenColorMapUv),T.push(M.sheenRoughnessMapUv),T.push(M.specularMapUv),T.push(M.specularColorMapUv),T.push(M.specularIntensityMapUv),T.push(M.transmissionMapUv),T.push(M.thicknessMapUv),T.push(M.combine),T.push(M.fogExp2),T.push(M.sizeAttenuation),T.push(M.morphTargetsCount),T.push(M.morphAttributeCount),T.push(M.numDirLights),T.push(M.numPointLights),T.push(M.numSpotLights),T.push(M.numSpotLightMaps),T.push(M.numHemiLights),T.push(M.numRectAreaLights),T.push(M.numDirLightShadows),T.push(M.numPointLightShadows),T.push(M.numSpotLightShadows),T.push(M.numSpotLightShadowsWithMaps),T.push(M.numLightProbes),T.push(M.shadowMapType),T.push(M.toneMapping),T.push(M.numClippingPlanes),T.push(M.numClipIntersection),T.push(M.depthPacking)}function x(T,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),T.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),T.push(o.mask)}function v(T){let M=g[T.type],C;if(M){let L=Vn[M];C=$f.clone(L.uniforms)}else C=T.uniforms;return C}function E(T,M){let C;for(let L=0,I=h.length;L<I;L++){let B=h[L];if(B.cacheKey===M){C=B,++C.usedTimes;break}}return C===void 0&&(C=new S_(i,M,T,r),h.push(C)),C}function _(T){if(--T.usedTimes===0){let M=h.indexOf(T);h[M]=h[h.length-1],h.pop(),T.destroy()}}function w(T){l.remove(T)}function P(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:E,releaseProgram:_,releaseShaderCache:w,programs:h,dispose:P}}function T_(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function A_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function fp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function pp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(f,u,d,g,y,m){let p=i[t];return p===void 0?(p={id:f.id,object:f,geometry:u,material:d,groupOrder:g,renderOrder:f.renderOrder,z:y,group:m},i[t]=p):(p.id=f.id,p.object=f,p.geometry=u,p.material=d,p.groupOrder=g,p.renderOrder=f.renderOrder,p.z=y,p.group=m),t++,p}function o(f,u,d,g,y,m){let p=a(f,u,d,g,y,m);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function l(f,u,d,g,y,m){let p=a(f,u,d,g,y,m);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function c(f,u){e.length>1&&e.sort(f||A_),n.length>1&&n.sort(u||fp),s.length>1&&s.sort(u||fp)}function h(){for(let f=t,u=i.length;f<u;f++){let d=i[f];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function C_(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new pp,i.set(n,[a])):s>=r.length?(a=new pp,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function R_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new U,color:new Gt};break;case"SpotLight":e={position:new U,direction:new U,color:new Gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new Gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new Gt,groundColor:new Gt};break;case"RectAreaLight":e={color:new Gt,position:new U,halfWidth:new U,halfHeight:new U};break}return i[t.id]=e,e}}}function P_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var L_=0;function I_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function D_(i){let t=new R_,e=P_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let s=new U,r=new de,a=new de;function o(c){let h=0,f=0,u=0;for(let T=0;T<9;T++)n.probe[T].set(0,0,0);let d=0,g=0,y=0,m=0,p=0,b=0,x=0,v=0,E=0,_=0,w=0;c.sort(I_);for(let T=0,M=c.length;T<M;T++){let C=c[T],L=C.color,I=C.intensity,B=C.distance,W=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=L.r*I,f+=L.g*I,u+=L.b*I;else if(C.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(C.sh.coefficients[V],I);w++}else if(C.isDirectionalLight){let V=t.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let tt=C.shadow,G=e.get(C);G.shadowIntensity=tt.intensity,G.shadowBias=tt.bias,G.shadowNormalBias=tt.normalBias,G.shadowRadius=tt.radius,G.shadowMapSize=tt.mapSize,n.directionalShadow[d]=G,n.directionalShadowMap[d]=W,n.directionalShadowMatrix[d]=C.shadow.matrix,b++}n.directional[d]=V,d++}else if(C.isSpotLight){let V=t.get(C);V.position.setFromMatrixPosition(C.matrixWorld),V.color.copy(L).multiplyScalar(I),V.distance=B,V.coneCos=Math.cos(C.angle),V.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),V.decay=C.decay,n.spot[y]=V;let tt=C.shadow;if(C.map&&(n.spotLightMap[E]=C.map,E++,tt.updateMatrices(C),C.castShadow&&_++),n.spotLightMatrix[y]=tt.matrix,C.castShadow){let G=e.get(C);G.shadowIntensity=tt.intensity,G.shadowBias=tt.bias,G.shadowNormalBias=tt.normalBias,G.shadowRadius=tt.radius,G.shadowMapSize=tt.mapSize,n.spotShadow[y]=G,n.spotShadowMap[y]=W,v++}y++}else if(C.isRectAreaLight){let V=t.get(C);V.color.copy(L).multiplyScalar(I),V.halfWidth.set(C.width*.5,0,0),V.halfHeight.set(0,C.height*.5,0),n.rectArea[m]=V,m++}else if(C.isPointLight){let V=t.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),V.distance=C.distance,V.decay=C.decay,C.castShadow){let tt=C.shadow,G=e.get(C);G.shadowIntensity=tt.intensity,G.shadowBias=tt.bias,G.shadowNormalBias=tt.normalBias,G.shadowRadius=tt.radius,G.shadowMapSize=tt.mapSize,G.shadowCameraNear=tt.camera.near,G.shadowCameraFar=tt.camera.far,n.pointShadow[g]=G,n.pointShadowMap[g]=W,n.pointShadowMatrix[g]=C.shadow.matrix,x++}n.point[g]=V,g++}else if(C.isHemisphereLight){let V=t.get(C);V.skyColor.copy(C.color).multiplyScalar(I),V.groundColor.copy(C.groundColor).multiplyScalar(I),n.hemi[p]=V,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=rt.LTC_FLOAT_1,n.rectAreaLTC2=rt.LTC_FLOAT_2):(n.rectAreaLTC1=rt.LTC_HALF_1,n.rectAreaLTC2=rt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let P=n.hash;(P.directionalLength!==d||P.pointLength!==g||P.spotLength!==y||P.rectAreaLength!==m||P.hemiLength!==p||P.numDirectionalShadows!==b||P.numPointShadows!==x||P.numSpotShadows!==v||P.numSpotMaps!==E||P.numLightProbes!==w)&&(n.directional.length=d,n.spot.length=y,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=v+E-_,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=_,n.numLightProbes=w,P.directionalLength=d,P.pointLength=g,P.spotLength=y,P.rectAreaLength=m,P.hemiLength=p,P.numDirectionalShadows=b,P.numPointShadows=x,P.numSpotShadows=v,P.numSpotMaps=E,P.numLightProbes=w,n.version=L_++)}function l(c,h){let f=0,u=0,d=0,g=0,y=0,m=h.matrixWorldInverse;for(let p=0,b=c.length;p<b;p++){let x=c[p];if(x.isDirectionalLight){let v=n.directional[f];v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),f++}else if(x.isSpotLight){let v=n.spot[d];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),d++}else if(x.isRectAreaLight){let v=n.rectArea[g];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),v.halfWidth.set(x.width*.5,0,0),v.halfHeight.set(0,x.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(x.isPointLight){let v=n.point[u];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(m),u++}else if(x.isHemisphereLight){let v=n.hemi[y];v.direction.setFromMatrixPosition(x.matrixWorld),v.direction.transformDirection(m),y++}}}return{setup:o,setupView:l,state:n}}function mp(i){let t=new D_(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function U_(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new mp(i),t.set(s,[o])):r>=a.length?(o=new mp(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var N_=`void main() {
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
}`;function F_(i,t,e){let n=new ta,s=new Tt,r=new Tt,a=new ve,o=new Lo({depthPacking:Rf}),l=new Io,c={},h=e.maxTextureSize,f={[ai]:qe,[qe]:ai,[gn]:gn},u=new Pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Tt},radius:{value:4}},vertexShader:N_,fragmentShader:k_}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let g=new ge;g.setAttribute("position",new we(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Le(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vh;let p=this.type;this.render=function(_,w,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||_.length===0)return;let T=i.getRenderTarget(),M=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),L=i.state;L.setBlending(ci),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=p!==Bn&&this.type===Bn,B=p===Bn&&this.type!==Bn;for(let W=0,V=_.length;W<V;W++){let tt=_[W],G=tt.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",tt,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let ot=G.getFrameExtents();if(s.multiply(ot),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ot.x),s.x=r.x*ot.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ot.y),s.y=r.y*ot.y,G.mapSize.y=r.y)),G.map===null||I===!0||B===!0){let Et=this.type!==Bn?{minFilter:pn,magFilter:pn}:{};G.map!==null&&G.map.dispose(),G.map=new Nn(s.x,s.y,Et),G.map.texture.name=tt.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();let ut=G.getViewportCount();for(let Et=0;Et<ut;Et++){let $t=G.getViewport(Et);a.set(r.x*$t.x,r.y*$t.y,r.x*$t.z,r.y*$t.w),L.viewport(a),G.updateMatrices(tt,Et),n=G.getFrustum(),v(w,P,G.camera,tt,this.type)}G.isPointLightShadow!==!0&&this.type===Bn&&b(G,P),G.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(T,M,C)};function b(_,w){let P=t.update(y);u.defines.VSM_SAMPLES!==_.blurSamples&&(u.defines.VSM_SAMPLES=_.blurSamples,d.defines.VSM_SAMPLES=_.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),_.mapPass===null&&(_.mapPass=new Nn(s.x,s.y)),u.uniforms.shadow_pass.value=_.map.texture,u.uniforms.resolution.value=_.mapSize,u.uniforms.radius.value=_.radius,i.setRenderTarget(_.mapPass),i.clear(),i.renderBufferDirect(w,null,P,u,y,null),d.uniforms.shadow_pass.value=_.mapPass.texture,d.uniforms.resolution.value=_.mapSize,d.uniforms.radius.value=_.radius,i.setRenderTarget(_.map),i.clear(),i.renderBufferDirect(w,null,P,d,y,null)}function x(_,w,P,T){let M=null,C=P.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(C!==void 0)M=C;else if(M=P.isPointLight===!0?l:o,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){let L=M.uuid,I=w.uuid,B=c[L];B===void 0&&(B={},c[L]=B);let W=B[I];W===void 0&&(W=M.clone(),B[I]=W,w.addEventListener("dispose",E)),M=W}if(M.visible=w.visible,M.wireframe=w.wireframe,T===Bn?M.side=w.shadowSide!==null?w.shadowSide:w.side:M.side=w.shadowSide!==null?w.shadowSide:f[w.side],M.alphaMap=w.alphaMap,M.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,M.map=w.map,M.clipShadows=w.clipShadows,M.clippingPlanes=w.clippingPlanes,M.clipIntersection=w.clipIntersection,M.displacementMap=w.displacementMap,M.displacementScale=w.displacementScale,M.displacementBias=w.displacementBias,M.wireframeLinewidth=w.wireframeLinewidth,M.linewidth=w.linewidth,P.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let L=i.properties.get(M);L.light=P}return M}function v(_,w,P,T,M){if(_.visible===!1)return;if(_.layers.test(w.layers)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&M===Bn)&&(!_.frustumCulled||n.intersectsObject(_))){_.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,_.matrixWorld);let I=t.update(_),B=_.material;if(Array.isArray(B)){let W=I.groups;for(let V=0,tt=W.length;V<tt;V++){let G=W[V],ot=B[G.materialIndex];if(ot&&ot.visible){let ut=x(_,ot,T,M);_.onBeforeShadow(i,_,w,P,I,ut,G),i.renderBufferDirect(P,null,I,ut,_,G),_.onAfterShadow(i,_,w,P,I,ut,G)}}}else if(B.visible){let W=x(_,B,T,M);_.onBeforeShadow(i,_,w,P,I,W,null),i.renderBufferDirect(P,null,I,W,_,null),_.onAfterShadow(i,_,w,P,I,W,null)}}let L=_.children;for(let I=0,B=L.length;I<B;I++)v(L[I],w,P,T,M)}function E(_){_.target.removeEventListener("dispose",E);for(let P in c){let T=c[P],M=_.target.uuid;M in T&&(T[M].dispose(),delete T[M])}}}var O_={[Wo]:qo,[Xo]:jo,[Yo]:Jo,[ts]:Zo,[qo]:Wo,[jo]:Xo,[Jo]:Yo,[Zo]:ts};function B_(i,t){function e(){let N=!1,lt=new ve,J=null,pt=new ve(0,0,0,0);return{setMask:function(K){J!==K&&!N&&(i.colorMask(K,K,K,K),J=K)},setLocked:function(K){N=K},setClear:function(K,Y,mt,kt,le){le===!0&&(K*=kt,Y*=kt,mt*=kt),lt.set(K,Y,mt,kt),pt.equals(lt)===!1&&(i.clearColor(K,Y,mt,kt),pt.copy(lt))},reset:function(){N=!1,J=null,pt.set(-1,0,0,0)}}}function n(){let N=!1,lt=!1,J=null,pt=null,K=null;return{setReversed:function(Y){if(lt!==Y){let mt=t.get("EXT_clip_control");Y?mt.clipControlEXT(mt.LOWER_LEFT_EXT,mt.ZERO_TO_ONE_EXT):mt.clipControlEXT(mt.LOWER_LEFT_EXT,mt.NEGATIVE_ONE_TO_ONE_EXT),lt=Y;let kt=K;K=null,this.setClear(kt)}},getReversed:function(){return lt},setTest:function(Y){Y?ht(i.DEPTH_TEST):St(i.DEPTH_TEST)},setMask:function(Y){J!==Y&&!N&&(i.depthMask(Y),J=Y)},setFunc:function(Y){if(lt&&(Y=O_[Y]),pt!==Y){switch(Y){case Wo:i.depthFunc(i.NEVER);break;case qo:i.depthFunc(i.ALWAYS);break;case Xo:i.depthFunc(i.LESS);break;case ts:i.depthFunc(i.LEQUAL);break;case Yo:i.depthFunc(i.EQUAL);break;case Zo:i.depthFunc(i.GEQUAL);break;case jo:i.depthFunc(i.GREATER);break;case Jo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pt=Y}},setLocked:function(Y){N=Y},setClear:function(Y){K!==Y&&(lt&&(Y=1-Y),i.clearDepth(Y),K=Y)},reset:function(){N=!1,J=null,pt=null,K=null,lt=!1}}}function s(){let N=!1,lt=null,J=null,pt=null,K=null,Y=null,mt=null,kt=null,le=null;return{setTest:function(Qt){N||(Qt?ht(i.STENCIL_TEST):St(i.STENCIL_TEST))},setMask:function(Qt){lt!==Qt&&!N&&(i.stencilMask(Qt),lt=Qt)},setFunc:function(Qt,bn,Yn){(J!==Qt||pt!==bn||K!==Yn)&&(i.stencilFunc(Qt,bn,Yn),J=Qt,pt=bn,K=Yn)},setOp:function(Qt,bn,Yn){(Y!==Qt||mt!==bn||kt!==Yn)&&(i.stencilOp(Qt,bn,Yn),Y=Qt,mt=bn,kt=Yn)},setLocked:function(Qt){N=Qt},setClear:function(Qt){le!==Qt&&(i.clearStencil(Qt),le=Qt)},reset:function(){N=!1,lt=null,J=null,pt=null,K=null,Y=null,mt=null,kt=null,le=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},f={},u=new WeakMap,d=[],g=null,y=!1,m=null,p=null,b=null,x=null,v=null,E=null,_=null,w=new Gt(0,0,0),P=0,T=!1,M=null,C=null,L=null,I=null,B=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,tt=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec(G)[1]),V=tt>=1):G.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),V=tt>=2);let ot=null,ut={},Et=i.getParameter(i.SCISSOR_BOX),$t=i.getParameter(i.VIEWPORT),se=new ve().fromArray(Et),X=new ve().fromArray($t);function it(N,lt,J,pt){let K=new Uint8Array(4),Y=i.createTexture();i.bindTexture(N,Y),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let mt=0;mt<J;mt++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(lt,0,i.RGBA,1,1,pt,0,i.RGBA,i.UNSIGNED_BYTE,K):i.texImage2D(lt+mt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,K);return Y}let Mt={};Mt[i.TEXTURE_2D]=it(i.TEXTURE_2D,i.TEXTURE_2D,1),Mt[i.TEXTURE_CUBE_MAP]=it(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Mt[i.TEXTURE_2D_ARRAY]=it(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Mt[i.TEXTURE_3D]=it(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ht(i.DEPTH_TEST),a.setFunc(ts),Jt(!1),ae(yh),ht(i.CULL_FACE),D(ci);function ht(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function St(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function Zt(N,lt){return f[N]!==lt?(i.bindFramebuffer(N,lt),f[N]=lt,N===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=lt),N===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=lt),!0):!1}function Lt(N,lt){let J=d,pt=!1;if(N){J=u.get(lt),J===void 0&&(J=[],u.set(lt,J));let K=N.textures;if(J.length!==K.length||J[0]!==i.COLOR_ATTACHMENT0){for(let Y=0,mt=K.length;Y<mt;Y++)J[Y]=i.COLOR_ATTACHMENT0+Y;J.length=K.length,pt=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,pt=!0);pt&&i.drawBuffers(J)}function fe(N){return g!==N?(i.useProgram(N),g=N,!0):!1}let pe={[Ai]:i.FUNC_ADD,[tf]:i.FUNC_SUBTRACT,[ef]:i.FUNC_REVERSE_SUBTRACT};pe[nf]=i.MIN,pe[sf]=i.MAX;let jt={[rf]:i.ZERO,[af]:i.ONE,[of]:i.SRC_COLOR,[go]:i.SRC_ALPHA,[ff]:i.SRC_ALPHA_SATURATE,[uf]:i.DST_COLOR,[cf]:i.DST_ALPHA,[lf]:i.ONE_MINUS_SRC_COLOR,[yo]:i.ONE_MINUS_SRC_ALPHA,[df]:i.ONE_MINUS_DST_COLOR,[hf]:i.ONE_MINUS_DST_ALPHA,[pf]:i.CONSTANT_COLOR,[mf]:i.ONE_MINUS_CONSTANT_COLOR,[gf]:i.CONSTANT_ALPHA,[yf]:i.ONE_MINUS_CONSTANT_ALPHA};function D(N,lt,J,pt,K,Y,mt,kt,le,Qt){if(N===ci){y===!0&&(St(i.BLEND),y=!1);return}if(y===!1&&(ht(i.BLEND),y=!0),N!==Qd){if(N!==m||Qt!==T){if((p!==Ai||v!==Ai)&&(i.blendEquation(i.FUNC_ADD),p=Ai,v=Ai),Qt)switch(N){case Qi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ks:i.blendFunc(i.ONE,i.ONE);break;case xh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case _h:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Qi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ks:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case xh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case _h:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}b=null,x=null,E=null,_=null,w.set(0,0,0),P=0,m=N,T=Qt}return}K=K||lt,Y=Y||J,mt=mt||pt,(lt!==p||K!==v)&&(i.blendEquationSeparate(pe[lt],pe[K]),p=lt,v=K),(J!==b||pt!==x||Y!==E||mt!==_)&&(i.blendFuncSeparate(jt[J],jt[pt],jt[Y],jt[mt]),b=J,x=pt,E=Y,_=mt),(kt.equals(w)===!1||le!==P)&&(i.blendColor(kt.r,kt.g,kt.b,le),w.copy(kt),P=le),m=N,T=!1}function Ve(N,lt){N.side===gn?St(i.CULL_FACE):ht(i.CULL_FACE);let J=N.side===qe;lt&&(J=!J),Jt(J),N.blending===Qi&&N.transparent===!1?D(ci):D(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let pt=N.stencilWrite;o.setTest(pt),pt&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Xt(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ht(i.SAMPLE_ALPHA_TO_COVERAGE):St(i.SAMPLE_ALPHA_TO_COVERAGE)}function Jt(N){M!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),M=N)}function ae(N){N!==jd?(ht(i.CULL_FACE),N!==C&&(N===yh?i.cullFace(i.BACK):N===Jd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):St(i.CULL_FACE),C=N}function xt(N){N!==L&&(V&&i.lineWidth(N),L=N)}function Xt(N,lt,J){N?(ht(i.POLYGON_OFFSET_FILL),(I!==lt||B!==J)&&(i.polygonOffset(lt,J),I=lt,B=J)):St(i.POLYGON_OFFSET_FILL)}function At(N){N?ht(i.SCISSOR_TEST):St(i.SCISSOR_TEST)}function Bt(N){N===void 0&&(N=i.TEXTURE0+W-1),ot!==N&&(i.activeTexture(N),ot=N)}function Ee(N,lt,J){J===void 0&&(ot===null?J=i.TEXTURE0+W-1:J=ot);let pt=ut[J];pt===void 0&&(pt={type:void 0,texture:void 0},ut[J]=pt),(pt.type!==N||pt.texture!==lt)&&(ot!==J&&(i.activeTexture(J),ot=J),i.bindTexture(N,lt||Mt[N]),pt.type=N,pt.texture=lt)}function R(){let N=ut[ot];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function S(){try{i.compressedTexImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function O(){try{i.compressedTexImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function q(){try{i.texSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Z(){try{i.texSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function _t(){try{i.compressedTexSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function at(){try{i.texStorage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function vt(){try{i.texStorage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function bt(){try{i.texImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function j(){try{i.texImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function dt(N){se.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),se.copy(N))}function Pt(N){X.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),X.copy(N))}function Rt(N,lt){let J=c.get(lt);J===void 0&&(J=new WeakMap,c.set(lt,J));let pt=J.get(N);pt===void 0&&(pt=i.getUniformBlockIndex(lt,N.name),J.set(N,pt))}function st(N,lt){let pt=c.get(lt).get(N);l.get(lt)!==pt&&(i.uniformBlockBinding(lt,pt,N.__bindingPointIndex),l.set(lt,pt))}function Ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ot=null,ut={},f={},u=new WeakMap,d=[],g=null,y=!1,m=null,p=null,b=null,x=null,v=null,E=null,_=null,w=new Gt(0,0,0),P=0,T=!1,M=null,C=null,L=null,I=null,B=null,se.set(0,0,i.canvas.width,i.canvas.height),X.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ht,disable:St,bindFramebuffer:Zt,drawBuffers:Lt,useProgram:fe,setBlending:D,setMaterial:Ve,setFlipSided:Jt,setCullFace:ae,setLineWidth:xt,setPolygonOffset:Xt,setScissorTest:At,activeTexture:Bt,bindTexture:Ee,unbindTexture:R,compressedTexImage2D:S,compressedTexImage3D:O,texImage2D:bt,texImage3D:j,updateUBOMapping:Rt,uniformBlockBinding:st,texStorage2D:at,texStorage3D:vt,texSubImage2D:q,texSubImage3D:Z,compressedTexSubImage2D:$,compressedTexSubImage3D:_t,scissor:dt,viewport:Pt,reset:Ut}}function H_(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Tt,h=new WeakMap,f,u=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,S){return d?new OffscreenCanvas(R,S):Wr("canvas")}function y(R,S,O){let q=1,Z=Ee(R);if((Z.width>O||Z.height>O)&&(q=O/Math.max(Z.width,Z.height)),q<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let $=Math.floor(q*Z.width),_t=Math.floor(q*Z.height);f===void 0&&(f=g($,_t));let at=S?g($,_t):f;return at.width=$,at.height=_t,at.getContext("2d").drawImage(R,0,0,$,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+$+"x"+_t+")."),at}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),R;return R}function m(R){return R.generateMipmaps}function p(R){i.generateMipmap(R)}function b(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(R,S,O,q,Z=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let $=S;if(S===i.RED&&(O===i.FLOAT&&($=i.R32F),O===i.HALF_FLOAT&&($=i.R16F),O===i.UNSIGNED_BYTE&&($=i.R8)),S===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.R8UI),O===i.UNSIGNED_SHORT&&($=i.R16UI),O===i.UNSIGNED_INT&&($=i.R32UI),O===i.BYTE&&($=i.R8I),O===i.SHORT&&($=i.R16I),O===i.INT&&($=i.R32I)),S===i.RG&&(O===i.FLOAT&&($=i.RG32F),O===i.HALF_FLOAT&&($=i.RG16F),O===i.UNSIGNED_BYTE&&($=i.RG8)),S===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RG8UI),O===i.UNSIGNED_SHORT&&($=i.RG16UI),O===i.UNSIGNED_INT&&($=i.RG32UI),O===i.BYTE&&($=i.RG8I),O===i.SHORT&&($=i.RG16I),O===i.INT&&($=i.RG32I)),S===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RGB8UI),O===i.UNSIGNED_SHORT&&($=i.RGB16UI),O===i.UNSIGNED_INT&&($=i.RGB32UI),O===i.BYTE&&($=i.RGB8I),O===i.SHORT&&($=i.RGB16I),O===i.INT&&($=i.RGB32I)),S===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RGBA8UI),O===i.UNSIGNED_SHORT&&($=i.RGBA16UI),O===i.UNSIGNED_INT&&($=i.RGBA32UI),O===i.BYTE&&($=i.RGBA8I),O===i.SHORT&&($=i.RGBA16I),O===i.INT&&($=i.RGBA32I)),S===i.RGB&&O===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),S===i.RGBA){let _t=Z?Gr:qt.getTransfer(q);O===i.FLOAT&&($=i.RGBA32F),O===i.HALF_FLOAT&&($=i.RGBA16F),O===i.UNSIGNED_BYTE&&($=_t===ne?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function v(R,S){let O;return R?S===null||S===Fi||S===er?O=i.DEPTH24_STENCIL8:S===zn?O=i.DEPTH32F_STENCIL8:S===Qs&&(O=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Fi||S===er?O=i.DEPTH_COMPONENT24:S===zn?O=i.DEPTH_COMPONENT32F:S===Qs&&(O=i.DEPTH_COMPONENT16),O}function E(R,S){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==pn&&R.minFilter!==An?Math.log2(Math.max(S.width,S.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?S.mipmaps.length:1}function _(R){let S=R.target;S.removeEventListener("dispose",_),P(S),S.isVideoTexture&&h.delete(S)}function w(R){let S=R.target;S.removeEventListener("dispose",w),M(S)}function P(R){let S=n.get(R);if(S.__webglInit===void 0)return;let O=R.source,q=u.get(O);if(q){let Z=q[S.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&T(R),Object.keys(q).length===0&&u.delete(O)}n.remove(R)}function T(R){let S=n.get(R);i.deleteTexture(S.__webglTexture);let O=R.source,q=u.get(O);delete q[S.__cacheKey],a.memory.textures--}function M(R){let S=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(S.__webglFramebuffer[q]))for(let Z=0;Z<S.__webglFramebuffer[q].length;Z++)i.deleteFramebuffer(S.__webglFramebuffer[q][Z]);else i.deleteFramebuffer(S.__webglFramebuffer[q]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[q])}else{if(Array.isArray(S.__webglFramebuffer))for(let q=0;q<S.__webglFramebuffer.length;q++)i.deleteFramebuffer(S.__webglFramebuffer[q]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let q=0;q<S.__webglColorRenderbuffer.length;q++)S.__webglColorRenderbuffer[q]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[q]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let O=R.textures;for(let q=0,Z=O.length;q<Z;q++){let $=n.get(O[q]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(O[q])}n.remove(R)}let C=0;function L(){C=0}function I(){let R=C;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),C+=1,R}function B(R){let S=[];return S.push(R.wrapS),S.push(R.wrapT),S.push(R.wrapR||0),S.push(R.magFilter),S.push(R.minFilter),S.push(R.anisotropy),S.push(R.internalFormat),S.push(R.format),S.push(R.type),S.push(R.generateMipmaps),S.push(R.premultiplyAlpha),S.push(R.flipY),S.push(R.unpackAlignment),S.push(R.colorSpace),S.join()}function W(R,S){let O=n.get(R);if(R.isVideoTexture&&At(R),R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){let q=R.image;if(q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Mt(O,R,S);return}}e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+S)}function V(R,S){let O=n.get(R);if(R.version>0&&O.__version!==R.version){Mt(O,R,S);return}e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+S)}function tt(R,S){let O=n.get(R);if(R.version>0&&O.__version!==R.version){Mt(O,R,S);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+S)}function G(R,S){let O=n.get(R);if(R.version>0&&O.__version!==R.version){ht(O,R,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+S)}let ot={[vo]:i.REPEAT,[Ti]:i.CLAMP_TO_EDGE,[xo]:i.MIRRORED_REPEAT},ut={[pn]:i.NEAREST,[Af]:i.NEAREST_MIPMAP_NEAREST,[ha]:i.NEAREST_MIPMAP_LINEAR,[An]:i.LINEAR,[tl]:i.LINEAR_MIPMAP_NEAREST,[ki]:i.LINEAR_MIPMAP_LINEAR},Et={[If]:i.NEVER,[Of]:i.ALWAYS,[Df]:i.LESS,[Lh]:i.LEQUAL,[Uf]:i.EQUAL,[Ff]:i.GEQUAL,[Nf]:i.GREATER,[kf]:i.NOTEQUAL};function $t(R,S){if(S.type===zn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===An||S.magFilter===tl||S.magFilter===ha||S.magFilter===ki||S.minFilter===An||S.minFilter===tl||S.minFilter===ha||S.minFilter===ki)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,ot[S.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ot[S.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ot[S.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ut[S.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ut[S.minFilter]),S.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Et[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===pn||S.minFilter!==ha&&S.minFilter!==ki||S.type===zn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let O=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function se(R,S){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,S.addEventListener("dispose",_));let q=S.source,Z=u.get(q);Z===void 0&&(Z={},u.set(q,Z));let $=B(S);if($!==R.__cacheKey){Z[$]===void 0&&(Z[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Z[$].usedTimes++;let _t=Z[R.__cacheKey];_t!==void 0&&(Z[R.__cacheKey].usedTimes--,_t.usedTimes===0&&T(S)),R.__cacheKey=$,R.__webglTexture=Z[$].texture}return O}function X(R,S,O){return Math.floor(Math.floor(R/O)/S)}function it(R,S,O,q){let $=R.updateRanges;if($.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,O,q,S.data);else{$.sort((j,dt)=>j.start-dt.start);let _t=0;for(let j=1;j<$.length;j++){let dt=$[_t],Pt=$[j],Rt=dt.start+dt.count,st=X(Pt.start,S.width,4),Ut=X(dt.start,S.width,4);Pt.start<=Rt+1&&st===Ut&&X(Pt.start+Pt.count-1,S.width,4)===st?dt.count=Math.max(dt.count,Pt.start+Pt.count-dt.start):(++_t,$[_t]=Pt)}$.length=_t+1;let at=i.getParameter(i.UNPACK_ROW_LENGTH),vt=i.getParameter(i.UNPACK_SKIP_PIXELS),bt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let j=0,dt=$.length;j<dt;j++){let Pt=$[j],Rt=Math.floor(Pt.start/4),st=Math.ceil(Pt.count/4),Ut=Rt%S.width,N=Math.floor(Rt/S.width),lt=st,J=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ut),i.pixelStorei(i.UNPACK_SKIP_ROWS,N),e.texSubImage2D(i.TEXTURE_2D,0,Ut,N,lt,J,O,q,S.data)}R.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,at),i.pixelStorei(i.UNPACK_SKIP_PIXELS,vt),i.pixelStorei(i.UNPACK_SKIP_ROWS,bt)}}function Mt(R,S,O){let q=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(q=i.TEXTURE_3D);let Z=se(R,S),$=S.source;e.bindTexture(q,R.__webglTexture,i.TEXTURE0+O);let _t=n.get($);if($.version!==_t.__version||Z===!0){e.activeTexture(i.TEXTURE0+O);let at=qt.getPrimaries(qt.workingColorSpace),vt=S.colorSpace===ui?null:qt.getPrimaries(S.colorSpace),bt=S.colorSpace===ui||at===vt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);let j=y(S.image,!1,s.maxTextureSize);j=Bt(S,j);let dt=r.convert(S.format,S.colorSpace),Pt=r.convert(S.type),Rt=x(S.internalFormat,dt,Pt,S.colorSpace,S.isVideoTexture);$t(q,S);let st,Ut=S.mipmaps,N=S.isVideoTexture!==!0,lt=_t.__version===void 0||Z===!0,J=$.dataReady,pt=E(S,j);if(S.isDepthTexture)Rt=v(S.format===nr,S.type),lt&&(N?e.texStorage2D(i.TEXTURE_2D,1,Rt,j.width,j.height):e.texImage2D(i.TEXTURE_2D,0,Rt,j.width,j.height,0,dt,Pt,null));else if(S.isDataTexture)if(Ut.length>0){N&&lt&&e.texStorage2D(i.TEXTURE_2D,pt,Rt,Ut[0].width,Ut[0].height);for(let K=0,Y=Ut.length;K<Y;K++)st=Ut[K],N?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,dt,Pt,st.data):e.texImage2D(i.TEXTURE_2D,K,Rt,st.width,st.height,0,dt,Pt,st.data);S.generateMipmaps=!1}else N?(lt&&e.texStorage2D(i.TEXTURE_2D,pt,Rt,j.width,j.height),J&&it(S,j,dt,Pt)):e.texImage2D(i.TEXTURE_2D,0,Rt,j.width,j.height,0,dt,Pt,j.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){N&&lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,Rt,Ut[0].width,Ut[0].height,j.depth);for(let K=0,Y=Ut.length;K<Y;K++)if(st=Ut[K],S.format!==yn)if(dt!==null)if(N){if(J)if(S.layerUpdates.size>0){let mt=Hh(st.width,st.height,S.format,S.type);for(let kt of S.layerUpdates){let le=st.data.subarray(kt*mt/st.data.BYTES_PER_ELEMENT,(kt+1)*mt/st.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,kt,st.width,st.height,1,dt,le)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,st.width,st.height,j.depth,dt,st.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,K,Rt,st.width,st.height,j.depth,0,st.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else N?J&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,st.width,st.height,j.depth,dt,Pt,st.data):e.texImage3D(i.TEXTURE_2D_ARRAY,K,Rt,st.width,st.height,j.depth,0,dt,Pt,st.data)}else{N&&lt&&e.texStorage2D(i.TEXTURE_2D,pt,Rt,Ut[0].width,Ut[0].height);for(let K=0,Y=Ut.length;K<Y;K++)st=Ut[K],S.format!==yn?dt!==null?N?J&&e.compressedTexSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,dt,st.data):e.compressedTexImage2D(i.TEXTURE_2D,K,Rt,st.width,st.height,0,st.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):N?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,dt,Pt,st.data):e.texImage2D(i.TEXTURE_2D,K,Rt,st.width,st.height,0,dt,Pt,st.data)}else if(S.isDataArrayTexture)if(N){if(lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,Rt,j.width,j.height,j.depth),J)if(S.layerUpdates.size>0){let K=Hh(j.width,j.height,S.format,S.type);for(let Y of S.layerUpdates){let mt=j.data.subarray(Y*K/j.data.BYTES_PER_ELEMENT,(Y+1)*K/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Y,j.width,j.height,1,dt,Pt,mt)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,dt,Pt,j.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Rt,j.width,j.height,j.depth,0,dt,Pt,j.data);else if(S.isData3DTexture)N?(lt&&e.texStorage3D(i.TEXTURE_3D,pt,Rt,j.width,j.height,j.depth),J&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,dt,Pt,j.data)):e.texImage3D(i.TEXTURE_3D,0,Rt,j.width,j.height,j.depth,0,dt,Pt,j.data);else if(S.isFramebufferTexture){if(lt)if(N)e.texStorage2D(i.TEXTURE_2D,pt,Rt,j.width,j.height);else{let K=j.width,Y=j.height;for(let mt=0;mt<pt;mt++)e.texImage2D(i.TEXTURE_2D,mt,Rt,K,Y,0,dt,Pt,null),K>>=1,Y>>=1}}else if(Ut.length>0){if(N&&lt){let K=Ee(Ut[0]);e.texStorage2D(i.TEXTURE_2D,pt,Rt,K.width,K.height)}for(let K=0,Y=Ut.length;K<Y;K++)st=Ut[K],N?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,dt,Pt,st):e.texImage2D(i.TEXTURE_2D,K,Rt,dt,Pt,st);S.generateMipmaps=!1}else if(N){if(lt){let K=Ee(j);e.texStorage2D(i.TEXTURE_2D,pt,Rt,K.width,K.height)}J&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,dt,Pt,j)}else e.texImage2D(i.TEXTURE_2D,0,Rt,dt,Pt,j);m(S)&&p(q),_t.__version=$.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function ht(R,S,O){if(S.image.length!==6)return;let q=se(R,S),Z=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+O);let $=n.get(Z);if(Z.version!==$.__version||q===!0){e.activeTexture(i.TEXTURE0+O);let _t=qt.getPrimaries(qt.workingColorSpace),at=S.colorSpace===ui?null:qt.getPrimaries(S.colorSpace),vt=S.colorSpace===ui||_t===at?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);let bt=S.isCompressedTexture||S.image[0].isCompressedTexture,j=S.image[0]&&S.image[0].isDataTexture,dt=[];for(let Y=0;Y<6;Y++)!bt&&!j?dt[Y]=y(S.image[Y],!0,s.maxCubemapSize):dt[Y]=j?S.image[Y].image:S.image[Y],dt[Y]=Bt(S,dt[Y]);let Pt=dt[0],Rt=r.convert(S.format,S.colorSpace),st=r.convert(S.type),Ut=x(S.internalFormat,Rt,st,S.colorSpace),N=S.isVideoTexture!==!0,lt=$.__version===void 0||q===!0,J=Z.dataReady,pt=E(S,Pt);$t(i.TEXTURE_CUBE_MAP,S);let K;if(bt){N&&lt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,pt,Ut,Pt.width,Pt.height);for(let Y=0;Y<6;Y++){K=dt[Y].mipmaps;for(let mt=0;mt<K.length;mt++){let kt=K[mt];S.format!==yn?Rt!==null?N?J&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt,0,0,kt.width,kt.height,Rt,kt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt,Ut,kt.width,kt.height,0,kt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt,0,0,kt.width,kt.height,Rt,st,kt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt,Ut,kt.width,kt.height,0,Rt,st,kt.data)}}}else{if(K=S.mipmaps,N&&lt){K.length>0&&pt++;let Y=Ee(dt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,pt,Ut,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(j){N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,dt[Y].width,dt[Y].height,Rt,st,dt[Y].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ut,dt[Y].width,dt[Y].height,0,Rt,st,dt[Y].data);for(let mt=0;mt<K.length;mt++){let le=K[mt].image[Y].image;N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt+1,0,0,le.width,le.height,Rt,st,le.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt+1,Ut,le.width,le.height,0,Rt,st,le.data)}}else{N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,Rt,st,dt[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ut,Rt,st,dt[Y]);for(let mt=0;mt<K.length;mt++){let kt=K[mt];N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt+1,0,0,Rt,st,kt.image[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,mt+1,Ut,Rt,st,kt.image[Y])}}}m(S)&&p(i.TEXTURE_CUBE_MAP),$.__version=Z.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function St(R,S,O,q,Z,$){let _t=r.convert(O.format,O.colorSpace),at=r.convert(O.type),vt=x(O.internalFormat,_t,at,O.colorSpace),bt=n.get(S),j=n.get(O);if(j.__renderTarget=S,!bt.__hasExternalTextures){let dt=Math.max(1,S.width>>$),Pt=Math.max(1,S.height>>$);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?e.texImage3D(Z,$,vt,dt,Pt,S.depth,0,_t,at,null):e.texImage2D(Z,$,vt,dt,Pt,0,_t,at,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),Xt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,Z,j.__webglTexture,0,xt(S)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,Z,j.__webglTexture,$),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Zt(R,S,O){if(i.bindRenderbuffer(i.RENDERBUFFER,R),S.depthBuffer){let q=S.depthTexture,Z=q&&q.isDepthTexture?q.type:null,$=v(S.stencilBuffer,Z),_t=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=xt(S);Xt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at,$,S.width,S.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,at,$,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,$,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,R)}else{let q=S.textures;for(let Z=0;Z<q.length;Z++){let $=q[Z],_t=r.convert($.format,$.colorSpace),at=r.convert($.type),vt=x($.internalFormat,_t,at,$.colorSpace),bt=xt(S);O&&Xt(S)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,bt,vt,S.width,S.height):Xt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,bt,vt,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,vt,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Lt(R,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let q=n.get(S.depthTexture);q.__renderTarget=S,(!q.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),W(S.depthTexture,0);let Z=q.__webglTexture,$=xt(S);if(S.depthTexture.format===Gs)Xt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0);else if(S.depthTexture.format===nr)Xt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function fe(R){let S=n.get(R),O=R.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==R.depthTexture){let q=R.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),q){let Z=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,q.removeEventListener("dispose",Z)};q.addEventListener("dispose",Z),S.__depthDisposeCallback=Z}S.__boundDepthTexture=q}if(R.depthTexture&&!S.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");let q=R.texture.mipmaps;q&&q.length>0?Lt(S.__webglFramebuffer[0],R):Lt(S.__webglFramebuffer,R)}else if(O){S.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[q]),S.__webglDepthbuffer[q]===void 0)S.__webglDepthbuffer[q]=i.createRenderbuffer(),Zt(S.__webglDepthbuffer[q],R,!1);else{let Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,$)}}else{let q=R.texture.mipmaps;if(q&&q.length>0?e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),Zt(S.__webglDepthbuffer,R,!1);else{let Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,$)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function pe(R,S,O){let q=n.get(R);S!==void 0&&St(q.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&fe(R)}function jt(R){let S=R.texture,O=n.get(R),q=n.get(S);R.addEventListener("dispose",w);let Z=R.textures,$=R.isWebGLCubeRenderTarget===!0,_t=Z.length>1;if(_t||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=S.version,a.memory.textures++),$){O.__webglFramebuffer=[];for(let at=0;at<6;at++)if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer[at]=[];for(let vt=0;vt<S.mipmaps.length;vt++)O.__webglFramebuffer[at][vt]=i.createFramebuffer()}else O.__webglFramebuffer[at]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer=[];for(let at=0;at<S.mipmaps.length;at++)O.__webglFramebuffer[at]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(_t)for(let at=0,vt=Z.length;at<vt;at++){let bt=n.get(Z[at]);bt.__webglTexture===void 0&&(bt.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&Xt(R)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let at=0;at<Z.length;at++){let vt=Z[at];O.__webglColorRenderbuffer[at]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[at]);let bt=r.convert(vt.format,vt.colorSpace),j=r.convert(vt.type),dt=x(vt.internalFormat,bt,j,vt.colorSpace,R.isXRRenderTarget===!0),Pt=xt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pt,dt,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.RENDERBUFFER,O.__webglColorRenderbuffer[at])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),Zt(O.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),$t(i.TEXTURE_CUBE_MAP,S);for(let at=0;at<6;at++)if(S.mipmaps&&S.mipmaps.length>0)for(let vt=0;vt<S.mipmaps.length;vt++)St(O.__webglFramebuffer[at][vt],R,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+at,vt);else St(O.__webglFramebuffer[at],R,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+at,0);m(S)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let at=0,vt=Z.length;at<vt;at++){let bt=Z[at],j=n.get(bt);e.bindTexture(i.TEXTURE_2D,j.__webglTexture),$t(i.TEXTURE_2D,bt),St(O.__webglFramebuffer,R,bt,i.COLOR_ATTACHMENT0+at,i.TEXTURE_2D,0),m(bt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let at=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(at=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(at,q.__webglTexture),$t(at,S),S.mipmaps&&S.mipmaps.length>0)for(let vt=0;vt<S.mipmaps.length;vt++)St(O.__webglFramebuffer[vt],R,S,i.COLOR_ATTACHMENT0,at,vt);else St(O.__webglFramebuffer,R,S,i.COLOR_ATTACHMENT0,at,0);m(S)&&p(at),e.unbindTexture()}R.depthBuffer&&fe(R)}function D(R){let S=R.textures;for(let O=0,q=S.length;O<q;O++){let Z=S[O];if(m(Z)){let $=b(R),_t=n.get(Z).__webglTexture;e.bindTexture($,_t),p($),e.unbindTexture()}}}let Ve=[],Jt=[];function ae(R){if(R.samples>0){if(Xt(R)===!1){let S=R.textures,O=R.width,q=R.height,Z=i.COLOR_BUFFER_BIT,$=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(R),at=S.length>1;if(at)for(let bt=0;bt<S.length;bt++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer);let vt=R.texture.mipmaps;vt&&vt.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let bt=0;bt<S.length;bt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),at){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[bt]);let j=n.get(S[bt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,j,0)}i.blitFramebuffer(0,0,O,q,0,0,O,q,Z,i.NEAREST),l===!0&&(Ve.length=0,Jt.length=0,Ve.push(i.COLOR_ATTACHMENT0+bt),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Ve.push($),Jt.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Jt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ve))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),at)for(let bt=0;bt<S.length;bt++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,_t.__webglColorRenderbuffer[bt]);let j=n.get(S[bt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,j,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let S=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function xt(R){return Math.min(s.maxSamples,R.samples)}function Xt(R){let S=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function At(R){let S=a.render.frame;h.get(R)!==S&&(h.set(R,S),R.update())}function Bt(R,S){let O=R.colorSpace,q=R.format,Z=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||O!==es&&O!==ui&&(qt.getTransfer(O)===ne?(q!==yn||Z!==Hn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),S}function Ee(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=L,this.setTexture2D=W,this.setTexture2DArray=V,this.setTexture3D=tt,this.setTextureCube=G,this.rebindTextures=pe,this.setupRenderTarget=jt,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=ae,this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=St,this.useMultisampledRTT=Xt}function z_(i,t){function e(n,s=ui){let r,a=qt.getTransfer(s);if(n===Hn)return i.UNSIGNED_BYTE;if(n===nl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===il)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Eh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Sh)return i.BYTE;if(n===wh)return i.SHORT;if(n===Qs)return i.UNSIGNED_SHORT;if(n===el)return i.INT;if(n===Fi)return i.UNSIGNED_INT;if(n===zn)return i.FLOAT;if(n===tr)return i.HALF_FLOAT;if(n===Th)return i.ALPHA;if(n===Ah)return i.RGB;if(n===yn)return i.RGBA;if(n===Gs)return i.DEPTH_COMPONENT;if(n===nr)return i.DEPTH_STENCIL;if(n===Ch)return i.RED;if(n===sl)return i.RED_INTEGER;if(n===Rh)return i.RG;if(n===rl)return i.RG_INTEGER;if(n===al)return i.RGBA_INTEGER;if(n===ua||n===da||n===fa||n===pa)if(a===ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ua)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ua)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===da)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===pa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ol||n===ll||n===cl||n===hl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ol)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ll)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===cl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===hl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ul||n===dl||n===fl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ul||n===dl)return a===ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===fl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===pl||n===ml||n===gl||n===yl||n===vl||n===xl||n===_l||n===bl||n===Ml||n===Sl||n===wl||n===El||n===Tl||n===Al)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===pl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ml)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===gl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===yl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===vl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===xl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===_l)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===bl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ml)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Sl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===wl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===El)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Tl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Al)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ma||n===Cl||n===Rl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ma)return a===ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Cl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Rl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ph||n===Pl||n===Ll||n===Il)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ma)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Pl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ll)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Il)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===er?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var V_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,G_=`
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

}`,Qh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Ze,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Pn({vertexShader:V_,fragmentShader:G_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Le(new na(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},tu=class extends Un{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,g=null,y=new Qh,m=e.getContextAttributes(),p=null,b=null,x=[],v=[],E=new Tt,_=null,w=new Fe;w.viewport=new ve;let P=new Fe;P.viewport=new ve;let T=[w,P],M=new Go,C=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let it=x[X];return it===void 0&&(it=new Xs,x[X]=it),it.getTargetRaySpace()},this.getControllerGrip=function(X){let it=x[X];return it===void 0&&(it=new Xs,x[X]=it),it.getGripSpace()},this.getHand=function(X){let it=x[X];return it===void 0&&(it=new Xs,x[X]=it),it.getHandSpace()};function I(X){let it=v.indexOf(X.inputSource);if(it===-1)return;let Mt=x[it];Mt!==void 0&&(Mt.update(X.inputSource,X.frame,c||a),Mt.dispatchEvent({type:X.type,data:X.inputSource}))}function B(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",W);for(let X=0;X<x.length;X++){let it=v[X];it!==null&&(v[X]=null,x[X].disconnect(it))}C=null,L=null,y.reset(),t.setRenderTarget(p),d=null,u=null,f=null,s=null,b=null,se.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",B),s.addEventListener("inputsourceschange",W),m.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(E),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,ht=null,St=null;m.depth&&(St=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=m.stencil?nr:Gs,ht=m.stencil?er:Fi);let Zt={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:r};f=new XRWebGLBinding(s,e),u=f.createProjectionLayer(Zt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),b=new Nn(u.textureWidth,u.textureHeight,{format:yn,type:Hn,depthTexture:new ea(u.textureWidth,u.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{let Mt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Mt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new Nn(d.framebufferWidth,d.framebufferHeight,{format:yn,type:Hn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),se.setContext(s),se.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function W(X){for(let it=0;it<X.removed.length;it++){let Mt=X.removed[it],ht=v.indexOf(Mt);ht>=0&&(v[ht]=null,x[ht].disconnect(Mt))}for(let it=0;it<X.added.length;it++){let Mt=X.added[it],ht=v.indexOf(Mt);if(ht===-1){for(let Zt=0;Zt<x.length;Zt++)if(Zt>=v.length){v.push(Mt),ht=Zt;break}else if(v[Zt]===null){v[Zt]=Mt,ht=Zt;break}if(ht===-1)break}let St=x[ht];St&&St.connect(Mt)}}let V=new U,tt=new U;function G(X,it,Mt){V.setFromMatrixPosition(it.matrixWorld),tt.setFromMatrixPosition(Mt.matrixWorld);let ht=V.distanceTo(tt),St=it.projectionMatrix.elements,Zt=Mt.projectionMatrix.elements,Lt=St[14]/(St[10]-1),fe=St[14]/(St[10]+1),pe=(St[9]+1)/St[5],jt=(St[9]-1)/St[5],D=(St[8]-1)/St[0],Ve=(Zt[8]+1)/Zt[0],Jt=Lt*D,ae=Lt*Ve,xt=ht/(-D+Ve),Xt=xt*-D;if(it.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Xt),X.translateZ(xt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),St[10]===-1)X.projectionMatrix.copy(it.projectionMatrix),X.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let At=Lt+xt,Bt=fe+xt,Ee=Jt-Xt,R=ae+(ht-Xt),S=pe*fe/Bt*At,O=jt*fe/Bt*At;X.projectionMatrix.makePerspective(Ee,R,S,O,At,Bt),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function ot(X,it){it===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(it.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let it=X.near,Mt=X.far;y.texture!==null&&(y.depthNear>0&&(it=y.depthNear),y.depthFar>0&&(Mt=y.depthFar)),M.near=P.near=w.near=it,M.far=P.far=w.far=Mt,(C!==M.near||L!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),C=M.near,L=M.far),w.layers.mask=X.layers.mask|2,P.layers.mask=X.layers.mask|4,M.layers.mask=w.layers.mask|P.layers.mask;let ht=X.parent,St=M.cameras;ot(M,ht);for(let Zt=0;Zt<St.length;Zt++)ot(St[Zt],ht);St.length===2?G(M,w,P):M.projectionMatrix.copy(w.projectionMatrix),ut(X,M,ht)};function ut(X,it,Mt){Mt===null?X.matrix.copy(it.matrixWorld):(X.matrix.copy(Mt.matrixWorld),X.matrix.invert(),X.matrix.multiply(it.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(it.projectionMatrix),X.projectionMatrixInverse.copy(it.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=$s*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(X){l=X,u!==null&&(u.fixedFoveation=X),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=X)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(M)};let Et=null;function $t(X,it){if(h=it.getViewerPose(c||a),g=it,h!==null){let Mt=h.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let ht=!1;Mt.length!==M.cameras.length&&(M.cameras.length=0,ht=!0);for(let Lt=0;Lt<Mt.length;Lt++){let fe=Mt[Lt],pe=null;if(d!==null)pe=d.getViewport(fe);else{let D=f.getViewSubImage(u,fe);pe=D.viewport,Lt===0&&(t.setRenderTargetTextures(b,D.colorTexture,D.depthStencilTexture),t.setRenderTarget(b))}let jt=T[Lt];jt===void 0&&(jt=new Fe,jt.layers.enable(Lt),jt.viewport=new ve,T[Lt]=jt),jt.matrix.fromArray(fe.transform.matrix),jt.matrix.decompose(jt.position,jt.quaternion,jt.scale),jt.projectionMatrix.fromArray(fe.projectionMatrix),jt.projectionMatrixInverse.copy(jt.projectionMatrix).invert(),jt.viewport.set(pe.x,pe.y,pe.width,pe.height),Lt===0&&(M.matrix.copy(jt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ht===!0&&M.cameras.push(jt)}let St=s.enabledFeatures;if(St&&St.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&f){let Lt=f.getDepthInformation(Mt[0]);Lt&&Lt.isValid&&Lt.texture&&y.init(t,Lt,s.renderState)}}for(let Mt=0;Mt<x.length;Mt++){let ht=v[Mt],St=x[Mt];ht!==null&&St!==void 0&&St.update(ht,it,c||a)}Et&&Et(X,it),it.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:it}),g=null}let se=new gp;se.setAnimationLoop($t),this.setAnimationLoop=function(X){Et=X},this.dispose=function(){}}},hs=new kn,$_=new de;function W_(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Fh(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,b,x,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),f(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&d(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),y(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,b,x):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===qe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===qe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let b=t.get(p),x=b.envMap,v=b.envMapRotation;x&&(m.envMap.value=x,hs.copy(v),hs.x*=-1,hs.y*=-1,hs.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(hs.y*=-1,hs.z*=-1),m.envMapRotation.value.setFromMatrix4($_.makeRotationFromEuler(hs)),m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,b,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*b,m.scale.value=x*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function f(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,b){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===qe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function y(m,p){let b=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function q_(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,x){let v=x.program;n.uniformBlockBinding(b,v)}function c(b,x){let v=s[b.id];v===void 0&&(g(b),v=h(b),s[b.id]=v,b.addEventListener("dispose",m));let E=x.program;n.updateUBOMapping(b,E);let _=t.render.frame;r[b.id]!==_&&(u(b),r[b.id]=_)}function h(b){let x=f();b.__bindingPointIndex=x;let v=i.createBuffer(),E=b.__size,_=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,E,_),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,v),v}function f(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(b){let x=s[b.id],v=b.uniforms,E=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let _=0,w=v.length;_<w;_++){let P=Array.isArray(v[_])?v[_]:[v[_]];for(let T=0,M=P.length;T<M;T++){let C=P[T];if(d(C,_,T,E)===!0){let L=C.__offset,I=Array.isArray(C.value)?C.value:[C.value],B=0;for(let W=0;W<I.length;W++){let V=I[W],tt=y(V);typeof V=="number"||typeof V=="boolean"?(C.__data[0]=V,i.bufferSubData(i.UNIFORM_BUFFER,L+B,C.__data)):V.isMatrix3?(C.__data[0]=V.elements[0],C.__data[1]=V.elements[1],C.__data[2]=V.elements[2],C.__data[3]=0,C.__data[4]=V.elements[3],C.__data[5]=V.elements[4],C.__data[6]=V.elements[5],C.__data[7]=0,C.__data[8]=V.elements[6],C.__data[9]=V.elements[7],C.__data[10]=V.elements[8],C.__data[11]=0):(V.toArray(C.__data,B),B+=tt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(b,x,v,E){let _=b.value,w=x+"_"+v;if(E[w]===void 0)return typeof _=="number"||typeof _=="boolean"?E[w]=_:E[w]=_.clone(),!0;{let P=E[w];if(typeof _=="number"||typeof _=="boolean"){if(P!==_)return E[w]=_,!0}else if(P.equals(_)===!1)return P.copy(_),!0}return!1}function g(b){let x=b.uniforms,v=0,E=16;for(let w=0,P=x.length;w<P;w++){let T=Array.isArray(x[w])?x[w]:[x[w]];for(let M=0,C=T.length;M<C;M++){let L=T[M],I=Array.isArray(L.value)?L.value:[L.value];for(let B=0,W=I.length;B<W;B++){let V=I[B],tt=y(V),G=v%E,ot=G%tt.boundary,ut=G+ot;v+=ot,ut!==0&&E-ut<tt.storage&&(v+=E-ut),L.__data=new Float32Array(tt.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=tt.storage}}}let _=v%E;return _>0&&(v+=E-_),b.__size=v,b.__cache={},this}function y(b){let x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function m(b){let x=b.target;x.removeEventListener("dispose",m);let v=a.indexOf(x.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(let b in s)i.deleteBuffer(s[b]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}var Fl=class{constructor(t={}){let{canvas:e=Bf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;let g=new Uint32Array(4),y=new Int32Array(4),m=null,p=null,b=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=hi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,E=!1;this._outputColorSpace=We;let _=0,w=0,P=null,T=-1,M=null,C=new ve,L=new ve,I=null,B=new Gt(0),W=0,V=e.width,tt=e.height,G=1,ot=null,ut=null,Et=new ve(0,0,V,tt),$t=new ve(0,0,V,tt),se=!1,X=new ta,it=!1,Mt=!1,ht=new de,St=new de,Zt=new U,Lt=new ve,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},pe=!1;function jt(){return P===null?G:1}let D=n;function Ve(A,k){return e.getContext(A,k)}try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${$o}`),e.addEventListener("webglcontextlost",pt,!1),e.addEventListener("webglcontextrestored",K,!1),e.addEventListener("webglcontextcreationerror",Y,!1),D===null){let k="webgl2";if(D=Ve(k,A),D===null)throw Ve(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Jt,ae,xt,Xt,At,Bt,Ee,R,S,O,q,Z,$,_t,at,vt,bt,j,dt,Pt,Rt,st,Ut,N;function lt(){Jt=new hx(D),Jt.init(),st=new z_(D,Jt),ae=new ix(D,Jt,t,st),xt=new B_(D,Jt),ae.reverseDepthBuffer&&u&&xt.buffers.depth.setReversed(!0),Xt=new fx(D),At=new T_,Bt=new H_(D,Jt,xt,At,ae,st,Xt),Ee=new rx(v),R=new cx(v),S=new x0(D),Ut=new ex(D,S),O=new ux(D,S,Xt,Ut),q=new mx(D,O,S,Xt),dt=new px(D,ae,Bt),vt=new sx(At),Z=new E_(v,Ee,R,Jt,ae,Ut,vt),$=new W_(v,At),_t=new C_,at=new U_(Jt),j=new tx(v,Ee,R,xt,q,d,l),bt=new F_(v,q,ae),N=new q_(D,Xt,ae,xt),Pt=new nx(D,Jt,Xt),Rt=new dx(D,Jt,Xt),Xt.programs=Z.programs,v.capabilities=ae,v.extensions=Jt,v.properties=At,v.renderLists=_t,v.shadowMap=bt,v.state=xt,v.info=Xt}lt();let J=new tu(v,D);this.xr=J,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let A=Jt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Jt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(A){A!==void 0&&(G=A,this.setSize(V,tt,!1))},this.getSize=function(A){return A.set(V,tt)},this.setSize=function(A,k,H=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=A,tt=k,e.width=Math.floor(A*G),e.height=Math.floor(k*G),H===!0&&(e.style.width=A+"px",e.style.height=k+"px"),this.setViewport(0,0,A,k)},this.getDrawingBufferSize=function(A){return A.set(V*G,tt*G).floor()},this.setDrawingBufferSize=function(A,k,H){V=A,tt=k,G=H,e.width=Math.floor(A*H),e.height=Math.floor(k*H),this.setViewport(0,0,A,k)},this.getCurrentViewport=function(A){return A.copy(C)},this.getViewport=function(A){return A.copy(Et)},this.setViewport=function(A,k,H,z){A.isVector4?Et.set(A.x,A.y,A.z,A.w):Et.set(A,k,H,z),xt.viewport(C.copy(Et).multiplyScalar(G).round())},this.getScissor=function(A){return A.copy($t)},this.setScissor=function(A,k,H,z){A.isVector4?$t.set(A.x,A.y,A.z,A.w):$t.set(A,k,H,z),xt.scissor(L.copy($t).multiplyScalar(G).round())},this.getScissorTest=function(){return se},this.setScissorTest=function(A){xt.setScissorTest(se=A)},this.setOpaqueSort=function(A){ot=A},this.setTransparentSort=function(A){ut=A},this.getClearColor=function(A){return A.copy(j.getClearColor())},this.setClearColor=function(){j.setClearColor(...arguments)},this.getClearAlpha=function(){return j.getClearAlpha()},this.setClearAlpha=function(){j.setClearAlpha(...arguments)},this.clear=function(A=!0,k=!0,H=!0){let z=0;if(A){let F=!1;if(P!==null){let Q=P.texture.format;F=Q===al||Q===rl||Q===sl}if(F){let Q=P.texture.type,ct=Q===Hn||Q===Fi||Q===Qs||Q===er||Q===nl||Q===il,gt=j.getClearColor(),ft=j.getClearAlpha(),It=gt.r,Dt=gt.g,wt=gt.b;ct?(g[0]=It,g[1]=Dt,g[2]=wt,g[3]=ft,D.clearBufferuiv(D.COLOR,0,g)):(y[0]=It,y[1]=Dt,y[2]=wt,y[3]=ft,D.clearBufferiv(D.COLOR,0,y))}else z|=D.COLOR_BUFFER_BIT}k&&(z|=D.DEPTH_BUFFER_BIT),H&&(z|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",pt,!1),e.removeEventListener("webglcontextrestored",K,!1),e.removeEventListener("webglcontextcreationerror",Y,!1),j.dispose(),_t.dispose(),at.dispose(),At.dispose(),Ee.dispose(),R.dispose(),q.dispose(),Ut.dispose(),N.dispose(),Z.dispose(),J.dispose(),J.removeEventListener("sessionstart",Du),J.removeEventListener("sessionend",Uu),zi.stop()};function pt(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function K(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let A=Xt.autoReset,k=bt.enabled,H=bt.autoUpdate,z=bt.needsUpdate,F=bt.type;lt(),Xt.autoReset=A,bt.enabled=k,bt.autoUpdate=H,bt.needsUpdate=z,bt.type=F}function Y(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function mt(A){let k=A.target;k.removeEventListener("dispose",mt),kt(k)}function kt(A){le(A),At.remove(A)}function le(A){let k=At.get(A).programs;k!==void 0&&(k.forEach(function(H){Z.releaseProgram(H)}),A.isShaderMaterial&&Z.releaseShaderCache(A))}this.renderBufferDirect=function(A,k,H,z,F,Q){k===null&&(k=fe);let ct=F.isMesh&&F.matrixWorld.determinant()<0,gt=Zm(A,k,H,z,F);xt.setMaterial(z,ct);let ft=H.index,It=1;if(z.wireframe===!0){if(ft=O.getWireframeAttribute(H),ft===void 0)return;It=2}let Dt=H.drawRange,wt=H.attributes.position,Wt=Dt.start*It,te=(Dt.start+Dt.count)*It;Q!==null&&(Wt=Math.max(Wt,Q.start*It),te=Math.min(te,(Q.start+Q.count)*It)),ft!==null?(Wt=Math.max(Wt,0),te=Math.min(te,ft.count)):wt!=null&&(Wt=Math.max(Wt,0),te=Math.min(te,wt.count));let me=te-Wt;if(me<0||me===1/0)return;Ut.setup(F,z,gt,H,ft);let ye,Yt=Pt;if(ft!==null&&(ye=S.get(ft),Yt=Rt,Yt.setIndex(ye)),F.isMesh)z.wireframe===!0?(xt.setLineWidth(z.wireframeLinewidth*jt()),Yt.setMode(D.LINES)):Yt.setMode(D.TRIANGLES);else if(F.isLine){let Ct=z.linewidth;Ct===void 0&&(Ct=1),xt.setLineWidth(Ct*jt()),F.isLineSegments?Yt.setMode(D.LINES):F.isLineLoop?Yt.setMode(D.LINE_LOOP):Yt.setMode(D.LINE_STRIP)}else F.isPoints?Yt.setMode(D.POINTS):F.isSprite&&Yt.setMode(D.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)ns("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Yt.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(Jt.get("WEBGL_multi_draw"))Yt.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let Ct=F._multiDrawStarts,De=F._multiDrawCounts,Kt=F._multiDrawCount,Mn=ft?S.get(ft).bytesPerElement:1,xs=At.get(z).currentProgram.getUniforms();for(let Qe=0;Qe<Kt;Qe++)xs.setValue(D,"_gl_DrawID",Qe),Yt.render(Ct[Qe]/Mn,De[Qe])}else if(F.isInstancedMesh)Yt.renderInstances(Wt,me,F.count);else if(H.isInstancedBufferGeometry){let Ct=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,De=Math.min(H.instanceCount,Ct);Yt.renderInstances(Wt,me,De)}else Yt.render(Wt,me)};function Qt(A,k,H){A.transparent===!0&&A.side===gn&&A.forceSinglePass===!1?(A.side=qe,A.needsUpdate=!0,La(A,k,H),A.side=ai,A.needsUpdate=!0,La(A,k,H),A.side=gn):La(A,k,H)}this.compile=function(A,k,H=null){H===null&&(H=A),p=at.get(H),p.init(k),x.push(p),H.traverseVisible(function(F){F.isLight&&F.layers.test(k.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),A!==H&&A.traverseVisible(function(F){F.isLight&&F.layers.test(k.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),p.setupLights();let z=new Set;return A.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let Q=F.material;if(Q)if(Array.isArray(Q))for(let ct=0;ct<Q.length;ct++){let gt=Q[ct];Qt(gt,H,F),z.add(gt)}else Qt(Q,H,F),z.add(Q)}),p=x.pop(),z},this.compileAsync=function(A,k,H=null){let z=this.compile(A,k,H);return new Promise(F=>{function Q(){if(z.forEach(function(ct){At.get(ct).currentProgram.isReady()&&z.delete(ct)}),z.size===0){F(A);return}setTimeout(Q,10)}Jt.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let bn=null;function Yn(A){bn&&bn(A)}function Du(){zi.stop()}function Uu(){zi.start()}let zi=new gp;zi.setAnimationLoop(Yn),typeof self<"u"&&zi.setContext(self),this.setAnimationLoop=function(A){bn=A,J.setAnimationLoop(A),A===null?zi.stop():zi.start()},J.addEventListener("sessionstart",Du),J.addEventListener("sessionend",Uu),this.render=function(A,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(k),k=J.getCamera()),A.isScene===!0&&A.onBeforeRender(v,A,k,P),p=at.get(A,x.length),p.init(k),x.push(p),St.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),X.setFromProjectionMatrix(St),Mt=this.localClippingEnabled,it=vt.init(this.clippingPlanes,Mt),m=_t.get(A,b.length),m.init(),b.push(m),J.enabled===!0&&J.isPresenting===!0){let Q=v.xr.getDepthSensingMesh();Q!==null&&_c(Q,k,-1/0,v.sortObjects)}_c(A,k,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(ot,ut),pe=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,pe&&j.addToRenderList(m,A),this.info.render.frame++,it===!0&&vt.beginShadows();let H=p.state.shadowsArray;bt.render(H,A,k),it===!0&&vt.endShadows(),this.info.autoReset===!0&&this.info.reset();let z=m.opaque,F=m.transmissive;if(p.setupLights(),k.isArrayCamera){let Q=k.cameras;if(F.length>0)for(let ct=0,gt=Q.length;ct<gt;ct++){let ft=Q[ct];ku(z,F,A,ft)}pe&&j.render(A);for(let ct=0,gt=Q.length;ct<gt;ct++){let ft=Q[ct];Nu(m,A,ft,ft.viewport)}}else F.length>0&&ku(z,F,A,k),pe&&j.render(A),Nu(m,A,k);P!==null&&w===0&&(Bt.updateMultisampleRenderTarget(P),Bt.updateRenderTargetMipmap(P)),A.isScene===!0&&A.onAfterRender(v,A,k),Ut.resetDefaultState(),T=-1,M=null,x.pop(),x.length>0?(p=x[x.length-1],it===!0&&vt.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,b.pop(),b.length>0?m=b[b.length-1]:m=null};function _c(A,k,H,z){if(A.visible===!1)return;if(A.layers.test(k.layers)){if(A.isGroup)H=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(k);else if(A.isLight)p.pushLight(A),A.castShadow&&p.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||X.intersectsSprite(A)){z&&Lt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(St);let ct=q.update(A),gt=A.material;gt.visible&&m.push(A,ct,gt,H,Lt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||X.intersectsObject(A))){let ct=q.update(A),gt=A.material;if(z&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Lt.copy(A.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),Lt.copy(ct.boundingSphere.center)),Lt.applyMatrix4(A.matrixWorld).applyMatrix4(St)),Array.isArray(gt)){let ft=ct.groups;for(let It=0,Dt=ft.length;It<Dt;It++){let wt=ft[It],Wt=gt[wt.materialIndex];Wt&&Wt.visible&&m.push(A,ct,Wt,H,Lt.z,wt)}}else gt.visible&&m.push(A,ct,gt,H,Lt.z,null)}}let Q=A.children;for(let ct=0,gt=Q.length;ct<gt;ct++)_c(Q[ct],k,H,z)}function Nu(A,k,H,z){let F=A.opaque,Q=A.transmissive,ct=A.transparent;p.setupLightsView(H),it===!0&&vt.setGlobalState(v.clippingPlanes,H),z&&xt.viewport(C.copy(z)),F.length>0&&Pa(F,k,H),Q.length>0&&Pa(Q,k,H),ct.length>0&&Pa(ct,k,H),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function ku(A,k,H,z){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[z.id]===void 0&&(p.state.transmissionRenderTarget[z.id]=new Nn(1,1,{generateMipmaps:!0,type:Jt.has("EXT_color_buffer_half_float")||Jt.has("EXT_color_buffer_float")?tr:Hn,minFilter:ki,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qt.workingColorSpace}));let Q=p.state.transmissionRenderTarget[z.id],ct=z.viewport||C;Q.setSize(ct.z*v.transmissionResolutionScale,ct.w*v.transmissionResolutionScale);let gt=v.getRenderTarget();v.setRenderTarget(Q),v.getClearColor(B),W=v.getClearAlpha(),W<1&&v.setClearColor(16777215,.5),v.clear(),pe&&j.render(H);let ft=v.toneMapping;v.toneMapping=hi;let It=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),p.setupLightsView(z),it===!0&&vt.setGlobalState(v.clippingPlanes,z),Pa(A,H,z),Bt.updateMultisampleRenderTarget(Q),Bt.updateRenderTargetMipmap(Q),Jt.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let wt=0,Wt=k.length;wt<Wt;wt++){let te=k[wt],me=te.object,ye=te.geometry,Yt=te.material,Ct=te.group;if(Yt.side===gn&&me.layers.test(z.layers)){let De=Yt.side;Yt.side=qe,Yt.needsUpdate=!0,Fu(me,H,z,ye,Yt,Ct),Yt.side=De,Yt.needsUpdate=!0,Dt=!0}}Dt===!0&&(Bt.updateMultisampleRenderTarget(Q),Bt.updateRenderTargetMipmap(Q))}v.setRenderTarget(gt),v.setClearColor(B,W),It!==void 0&&(z.viewport=It),v.toneMapping=ft}function Pa(A,k,H){let z=k.isScene===!0?k.overrideMaterial:null;for(let F=0,Q=A.length;F<Q;F++){let ct=A[F],gt=ct.object,ft=ct.geometry,It=ct.group,Dt=ct.material;Dt.allowOverride===!0&&z!==null&&(Dt=z),gt.layers.test(H.layers)&&Fu(gt,k,H,ft,Dt,It)}}function Fu(A,k,H,z,F,Q){A.onBeforeRender(v,k,H,z,F,Q),A.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),F.onBeforeRender(v,k,H,z,A,Q),F.transparent===!0&&F.side===gn&&F.forceSinglePass===!1?(F.side=qe,F.needsUpdate=!0,v.renderBufferDirect(H,k,z,F,A,Q),F.side=ai,F.needsUpdate=!0,v.renderBufferDirect(H,k,z,F,A,Q),F.side=gn):v.renderBufferDirect(H,k,z,F,A,Q),A.onAfterRender(v,k,H,z,F,Q)}function La(A,k,H){k.isScene!==!0&&(k=fe);let z=At.get(A),F=p.state.lights,Q=p.state.shadowsArray,ct=F.state.version,gt=Z.getParameters(A,F.state,Q,k,H),ft=Z.getProgramCacheKey(gt),It=z.programs;z.environment=A.isMeshStandardMaterial?k.environment:null,z.fog=k.fog,z.envMap=(A.isMeshStandardMaterial?R:Ee).get(A.envMap||z.environment),z.envMapRotation=z.environment!==null&&A.envMap===null?k.environmentRotation:A.envMapRotation,It===void 0&&(A.addEventListener("dispose",mt),It=new Map,z.programs=It);let Dt=It.get(ft);if(Dt!==void 0){if(z.currentProgram===Dt&&z.lightsStateVersion===ct)return Bu(A,gt),Dt}else gt.uniforms=Z.getUniforms(A),A.onBeforeCompile(gt,v),Dt=Z.acquireProgram(gt,ft),It.set(ft,Dt),z.uniforms=gt.uniforms;let wt=z.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(wt.clippingPlanes=vt.uniform),Bu(A,gt),z.needsLights=Jm(A),z.lightsStateVersion=ct,z.needsLights&&(wt.ambientLightColor.value=F.state.ambient,wt.lightProbe.value=F.state.probe,wt.directionalLights.value=F.state.directional,wt.directionalLightShadows.value=F.state.directionalShadow,wt.spotLights.value=F.state.spot,wt.spotLightShadows.value=F.state.spotShadow,wt.rectAreaLights.value=F.state.rectArea,wt.ltc_1.value=F.state.rectAreaLTC1,wt.ltc_2.value=F.state.rectAreaLTC2,wt.pointLights.value=F.state.point,wt.pointLightShadows.value=F.state.pointShadow,wt.hemisphereLights.value=F.state.hemi,wt.directionalShadowMap.value=F.state.directionalShadowMap,wt.directionalShadowMatrix.value=F.state.directionalShadowMatrix,wt.spotShadowMap.value=F.state.spotShadowMap,wt.spotLightMatrix.value=F.state.spotLightMatrix,wt.spotLightMap.value=F.state.spotLightMap,wt.pointShadowMap.value=F.state.pointShadowMap,wt.pointShadowMatrix.value=F.state.pointShadowMatrix),z.currentProgram=Dt,z.uniformsList=null,Dt}function Ou(A){if(A.uniformsList===null){let k=A.currentProgram.getUniforms();A.uniformsList=rr.seqWithValue(k.seq,A.uniforms)}return A.uniformsList}function Bu(A,k){let H=At.get(A);H.outputColorSpace=k.outputColorSpace,H.batching=k.batching,H.batchingColor=k.batchingColor,H.instancing=k.instancing,H.instancingColor=k.instancingColor,H.instancingMorph=k.instancingMorph,H.skinning=k.skinning,H.morphTargets=k.morphTargets,H.morphNormals=k.morphNormals,H.morphColors=k.morphColors,H.morphTargetsCount=k.morphTargetsCount,H.numClippingPlanes=k.numClippingPlanes,H.numIntersection=k.numClipIntersection,H.vertexAlphas=k.vertexAlphas,H.vertexTangents=k.vertexTangents,H.toneMapping=k.toneMapping}function Zm(A,k,H,z,F){k.isScene!==!0&&(k=fe),Bt.resetTextureUnits();let Q=k.fog,ct=z.isMeshStandardMaterial?k.environment:null,gt=P===null?v.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:es,ft=(z.isMeshStandardMaterial?R:Ee).get(z.envMap||ct),It=z.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Dt=!!H.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),wt=!!H.morphAttributes.position,Wt=!!H.morphAttributes.normal,te=!!H.morphAttributes.color,me=hi;z.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(me=v.toneMapping);let ye=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Yt=ye!==void 0?ye.length:0,Ct=At.get(z),De=p.state.lights;if(it===!0&&(Mt===!0||A!==M)){let Ge=A===M&&z.id===T;vt.setState(z,A,Ge)}let Kt=!1;z.version===Ct.__version?(Ct.needsLights&&Ct.lightsStateVersion!==De.state.version||Ct.outputColorSpace!==gt||F.isBatchedMesh&&Ct.batching===!1||!F.isBatchedMesh&&Ct.batching===!0||F.isBatchedMesh&&Ct.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Ct.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Ct.instancing===!1||!F.isInstancedMesh&&Ct.instancing===!0||F.isSkinnedMesh&&Ct.skinning===!1||!F.isSkinnedMesh&&Ct.skinning===!0||F.isInstancedMesh&&Ct.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Ct.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Ct.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Ct.instancingMorph===!1&&F.morphTexture!==null||Ct.envMap!==ft||z.fog===!0&&Ct.fog!==Q||Ct.numClippingPlanes!==void 0&&(Ct.numClippingPlanes!==vt.numPlanes||Ct.numIntersection!==vt.numIntersection)||Ct.vertexAlphas!==It||Ct.vertexTangents!==Dt||Ct.morphTargets!==wt||Ct.morphNormals!==Wt||Ct.morphColors!==te||Ct.toneMapping!==me||Ct.morphTargetsCount!==Yt)&&(Kt=!0):(Kt=!0,Ct.__version=z.version);let Mn=Ct.currentProgram;Kt===!0&&(Mn=La(z,k,F));let xs=!1,Qe=!1,wr=!1,he=Mn.getUniforms(),ln=Ct.uniforms;if(xt.useProgram(Mn.program)&&(xs=!0,Qe=!0,wr=!0),z.id!==T&&(T=z.id,Qe=!0),xs||M!==A){xt.buffers.depth.getReversed()?(ht.copy(A.projectionMatrix),zf(ht),Vf(ht),he.setValue(D,"projectionMatrix",ht)):he.setValue(D,"projectionMatrix",A.projectionMatrix),he.setValue(D,"viewMatrix",A.matrixWorldInverse);let Xe=he.map.cameraPosition;Xe!==void 0&&Xe.setValue(D,Zt.setFromMatrixPosition(A.matrixWorld)),ae.logarithmicDepthBuffer&&he.setValue(D,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&he.setValue(D,"isOrthographic",A.isOrthographicCamera===!0),M!==A&&(M=A,Qe=!0,wr=!0)}if(F.isSkinnedMesh){he.setOptional(D,F,"bindMatrix"),he.setOptional(D,F,"bindMatrixInverse");let Ge=F.skeleton;Ge&&(Ge.boneTexture===null&&Ge.computeBoneTexture(),he.setValue(D,"boneTexture",Ge.boneTexture,Bt))}F.isBatchedMesh&&(he.setOptional(D,F,"batchingTexture"),he.setValue(D,"batchingTexture",F._matricesTexture,Bt),he.setOptional(D,F,"batchingIdTexture"),he.setValue(D,"batchingIdTexture",F._indirectTexture,Bt),he.setOptional(D,F,"batchingColorTexture"),F._colorsTexture!==null&&he.setValue(D,"batchingColorTexture",F._colorsTexture,Bt));let cn=H.morphAttributes;if((cn.position!==void 0||cn.normal!==void 0||cn.color!==void 0)&&dt.update(F,H,Mn),(Qe||Ct.receiveShadow!==F.receiveShadow)&&(Ct.receiveShadow=F.receiveShadow,he.setValue(D,"receiveShadow",F.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(ln.envMap.value=ft,ln.flipEnvMap.value=ft.isCubeTexture&&ft.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&k.environment!==null&&(ln.envMapIntensity.value=k.environmentIntensity),Qe&&(he.setValue(D,"toneMappingExposure",v.toneMappingExposure),Ct.needsLights&&jm(ln,wr),Q&&z.fog===!0&&$.refreshFogUniforms(ln,Q),$.refreshMaterialUniforms(ln,z,G,tt,p.state.transmissionRenderTarget[A.id]),rr.upload(D,Ou(Ct),ln,Bt)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(rr.upload(D,Ou(Ct),ln,Bt),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&he.setValue(D,"center",F.center),he.setValue(D,"modelViewMatrix",F.modelViewMatrix),he.setValue(D,"normalMatrix",F.normalMatrix),he.setValue(D,"modelMatrix",F.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){let Ge=z.uniformsGroups;for(let Xe=0,bc=Ge.length;Xe<bc;Xe++){let Vi=Ge[Xe];N.update(Vi,Mn),N.bind(Vi,Mn)}}return Mn}function jm(A,k){A.ambientLightColor.needsUpdate=k,A.lightProbe.needsUpdate=k,A.directionalLights.needsUpdate=k,A.directionalLightShadows.needsUpdate=k,A.pointLights.needsUpdate=k,A.pointLightShadows.needsUpdate=k,A.spotLights.needsUpdate=k,A.spotLightShadows.needsUpdate=k,A.rectAreaLights.needsUpdate=k,A.hemisphereLights.needsUpdate=k}function Jm(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return _},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(A,k,H){let z=At.get(A);z.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),At.get(A.texture).__webglTexture=k,At.get(A.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:H,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,k){let H=At.get(A);H.__webglFramebuffer=k,H.__useDefaultFramebuffer=k===void 0};let Km=D.createFramebuffer();this.setRenderTarget=function(A,k=0,H=0){P=A,_=k,w=H;let z=!0,F=null,Q=!1,ct=!1;if(A){let ft=At.get(A);if(ft.__useDefaultFramebuffer!==void 0)xt.bindFramebuffer(D.FRAMEBUFFER,null),z=!1;else if(ft.__webglFramebuffer===void 0)Bt.setupRenderTarget(A);else if(ft.__hasExternalTextures)Bt.rebindTextures(A,At.get(A.texture).__webglTexture,At.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let wt=A.depthTexture;if(ft.__boundDepthTexture!==wt){if(wt!==null&&At.has(wt)&&(A.width!==wt.image.width||A.height!==wt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Bt.setupDepthRenderbuffer(A)}}let It=A.texture;(It.isData3DTexture||It.isDataArrayTexture||It.isCompressedArrayTexture)&&(ct=!0);let Dt=At.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Dt[k])?F=Dt[k][H]:F=Dt[k],Q=!0):A.samples>0&&Bt.useMultisampledRTT(A)===!1?F=At.get(A).__webglMultisampledFramebuffer:Array.isArray(Dt)?F=Dt[H]:F=Dt,C.copy(A.viewport),L.copy(A.scissor),I=A.scissorTest}else C.copy(Et).multiplyScalar(G).floor(),L.copy($t).multiplyScalar(G).floor(),I=se;if(H!==0&&(F=Km),xt.bindFramebuffer(D.FRAMEBUFFER,F)&&z&&xt.drawBuffers(A,F),xt.viewport(C),xt.scissor(L),xt.setScissorTest(I),Q){let ft=At.get(A.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+k,ft.__webglTexture,H)}else if(ct){let ft=At.get(A.texture),It=k;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,ft.__webglTexture,H,It)}else if(A!==null&&H!==0){let ft=At.get(A.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,ft.__webglTexture,H)}T=-1},this.readRenderTargetPixels=function(A,k,H,z,F,Q,ct,gt=0){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ft=At.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(ft=ft[ct]),ft){xt.bindFramebuffer(D.FRAMEBUFFER,ft);try{let It=A.textures[gt],Dt=It.format,wt=It.type;if(!ae.textureFormatReadable(Dt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ae.textureTypeReadable(wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=A.width-z&&H>=0&&H<=A.height-F&&(A.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+gt),D.readPixels(k,H,z,F,st.convert(Dt),st.convert(wt),Q))}finally{let It=P!==null?At.get(P).__webglFramebuffer:null;xt.bindFramebuffer(D.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(A,k,H,z,F,Q,ct,gt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ft=At.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(ft=ft[ct]),ft)if(k>=0&&k<=A.width-z&&H>=0&&H<=A.height-F){xt.bindFramebuffer(D.FRAMEBUFFER,ft);let It=A.textures[gt],Dt=It.format,wt=It.type;if(!ae.textureFormatReadable(Dt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ae.textureTypeReadable(wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Wt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Wt),D.bufferData(D.PIXEL_PACK_BUFFER,Q.byteLength,D.STREAM_READ),A.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+gt),D.readPixels(k,H,z,F,st.convert(Dt),st.convert(wt),0);let te=P!==null?At.get(P).__webglFramebuffer:null;xt.bindFramebuffer(D.FRAMEBUFFER,te);let me=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Hf(D,me,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Wt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,Q),D.deleteBuffer(Wt),D.deleteSync(me),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,k=null,H=0){let z=Math.pow(2,-H),F=Math.floor(A.image.width*z),Q=Math.floor(A.image.height*z),ct=k!==null?k.x:0,gt=k!==null?k.y:0;Bt.setTexture2D(A,0),D.copyTexSubImage2D(D.TEXTURE_2D,H,0,0,ct,gt,F,Q),xt.unbindTexture()};let Qm=D.createFramebuffer(),tg=D.createFramebuffer();this.copyTextureToTexture=function(A,k,H=null,z=null,F=0,Q=null){Q===null&&(F!==0?(ns("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=F,F=0):Q=0);let ct,gt,ft,It,Dt,wt,Wt,te,me,ye=A.isCompressedTexture?A.mipmaps[Q]:A.image;if(H!==null)ct=H.max.x-H.min.x,gt=H.max.y-H.min.y,ft=H.isBox3?H.max.z-H.min.z:1,It=H.min.x,Dt=H.min.y,wt=H.isBox3?H.min.z:0;else{let cn=Math.pow(2,-F);ct=Math.floor(ye.width*cn),gt=Math.floor(ye.height*cn),A.isDataArrayTexture?ft=ye.depth:A.isData3DTexture?ft=Math.floor(ye.depth*cn):ft=1,It=0,Dt=0,wt=0}z!==null?(Wt=z.x,te=z.y,me=z.z):(Wt=0,te=0,me=0);let Yt=st.convert(k.format),Ct=st.convert(k.type),De;k.isData3DTexture?(Bt.setTexture3D(k,0),De=D.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Bt.setTexture2DArray(k,0),De=D.TEXTURE_2D_ARRAY):(Bt.setTexture2D(k,0),De=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,k.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,k.unpackAlignment);let Kt=D.getParameter(D.UNPACK_ROW_LENGTH),Mn=D.getParameter(D.UNPACK_IMAGE_HEIGHT),xs=D.getParameter(D.UNPACK_SKIP_PIXELS),Qe=D.getParameter(D.UNPACK_SKIP_ROWS),wr=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,ye.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ye.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,It),D.pixelStorei(D.UNPACK_SKIP_ROWS,Dt),D.pixelStorei(D.UNPACK_SKIP_IMAGES,wt);let he=A.isDataArrayTexture||A.isData3DTexture,ln=k.isDataArrayTexture||k.isData3DTexture;if(A.isDepthTexture){let cn=At.get(A),Ge=At.get(k),Xe=At.get(cn.__renderTarget),bc=At.get(Ge.__renderTarget);xt.bindFramebuffer(D.READ_FRAMEBUFFER,Xe.__webglFramebuffer),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,bc.__webglFramebuffer);for(let Vi=0;Vi<ft;Vi++)he&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,At.get(A).__webglTexture,F,wt+Vi),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,At.get(k).__webglTexture,Q,me+Vi)),D.blitFramebuffer(It,Dt,ct,gt,Wt,te,ct,gt,D.DEPTH_BUFFER_BIT,D.NEAREST);xt.bindFramebuffer(D.READ_FRAMEBUFFER,null),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(F!==0||A.isRenderTargetTexture||At.has(A)){let cn=At.get(A),Ge=At.get(k);xt.bindFramebuffer(D.READ_FRAMEBUFFER,Qm),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,tg);for(let Xe=0;Xe<ft;Xe++)he?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,cn.__webglTexture,F,wt+Xe):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,cn.__webglTexture,F),ln?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ge.__webglTexture,Q,me+Xe):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ge.__webglTexture,Q),F!==0?D.blitFramebuffer(It,Dt,ct,gt,Wt,te,ct,gt,D.COLOR_BUFFER_BIT,D.NEAREST):ln?D.copyTexSubImage3D(De,Q,Wt,te,me+Xe,It,Dt,ct,gt):D.copyTexSubImage2D(De,Q,Wt,te,It,Dt,ct,gt);xt.bindFramebuffer(D.READ_FRAMEBUFFER,null),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else ln?A.isDataTexture||A.isData3DTexture?D.texSubImage3D(De,Q,Wt,te,me,ct,gt,ft,Yt,Ct,ye.data):k.isCompressedArrayTexture?D.compressedTexSubImage3D(De,Q,Wt,te,me,ct,gt,ft,Yt,ye.data):D.texSubImage3D(De,Q,Wt,te,me,ct,gt,ft,Yt,Ct,ye):A.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,Q,Wt,te,ct,gt,Yt,Ct,ye.data):A.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,Q,Wt,te,ye.width,ye.height,Yt,ye.data):D.texSubImage2D(D.TEXTURE_2D,Q,Wt,te,ct,gt,Yt,Ct,ye);D.pixelStorei(D.UNPACK_ROW_LENGTH,Kt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Mn),D.pixelStorei(D.UNPACK_SKIP_PIXELS,xs),D.pixelStorei(D.UNPACK_SKIP_ROWS,Qe),D.pixelStorei(D.UNPACK_SKIP_IMAGES,wr),Q===0&&k.generateMipmaps&&D.generateMipmap(De),xt.unbindTexture()},this.copyTextureToTexture3D=function(A,k,H=null,z=null,F=0){return ns('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,k,H,z,F)},this.initRenderTarget=function(A){At.get(A).__webglFramebuffer===void 0&&Bt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Bt.setTextureCube(A,0):A.isData3DTexture?Bt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Bt.setTexture2DArray(A,0):Bt.setTexture2D(A,0),xt.unbindTexture()},this.resetState=function(){_=0,w=0,P=null,xt.reset(),Ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Dn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=qt._getUnpackColorSpace()}};var Mp={type:"change"},iu={type:"start"},wp={type:"end"},Bl=new oi,Sp=new Oe,X_=Math.cos(70*Nh.DEG2RAD),Ce=new U,je=2*Math.PI,ie={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},nu=1e-6,Hl=class extends la{constructor(t,e=null){super(t,e),this.state=ie.NONE,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ui.ROTATE,MIDDLE:Ui.DOLLY,RIGHT:Ui.PAN},this.touches={ONE:Ni.ROTATE,TWO:Ni.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new mn,this._lastTargetPosition=new U,this._quat=new mn().setFromUnitVectors(t.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Js,this._sphericalDelta=new Js,this._scale=1,this._panOffset=new U,this._rotateStart=new Tt,this._rotateEnd=new Tt,this._rotateDelta=new Tt,this._panStart=new Tt,this._panEnd=new Tt,this._panDelta=new Tt,this._dollyStart=new Tt,this._dollyEnd=new Tt,this._dollyDelta=new Tt,this._dollyDirection=new U,this._mouse=new Tt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Z_.bind(this),this._onPointerDown=Y_.bind(this),this._onPointerUp=j_.bind(this),this._onContextMenu=ib.bind(this),this._onMouseWheel=Q_.bind(this),this._onKeyDown=tb.bind(this),this._onTouchStart=eb.bind(this),this._onTouchMove=nb.bind(this),this._onMouseDown=J_.bind(this),this._onMouseMove=K_.bind(this),this._interceptControlDown=sb.bind(this),this._interceptControlUp=rb.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Mp),this.update(),this.state=ie.NONE}update(t=null){let e=this.object.position;Ce.copy(e).sub(this.target),Ce.applyQuaternion(this._quat),this._spherical.setFromVector3(Ce),this.autoRotate&&this.state===ie.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=je:n>Math.PI&&(n-=je),s<-Math.PI?s+=je:s>Math.PI&&(s-=je),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Ce.setFromSpherical(this._spherical),Ce.applyQuaternion(this._quatInverse),e.copy(this.target).add(Ce),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Ce.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new U(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new U(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Ce.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Bl.origin.copy(this.object.position),Bl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Bl.direction))<X_?this.object.lookAt(this.target):(Sp.setFromNormalAndCoplanarPoint(this.object.up,this.target),Bl.intersectPlane(Sp,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>nu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>nu||this._lastTargetPosition.distanceToSquared(this.target)>nu?(this.dispatchEvent(Mp),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?je/60*this.autoRotateSpeed*t:je/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Ce.setFromMatrixColumn(e,0),Ce.multiplyScalar(-t),this._panOffset.add(Ce)}_panUp(t,e){this.screenSpacePanning===!0?Ce.setFromMatrixColumn(e,1):(Ce.setFromMatrixColumn(e,0),Ce.crossVectors(this.object.up,Ce)),Ce.multiplyScalar(t),this._panOffset.add(Ce)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Ce.copy(s).sub(this.target);let r=Ce.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(je*this._rotateDelta.x/e.clientHeight),this._rotateUp(je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(je*this._rotateDelta.x/e.clientHeight),this._rotateUp(je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Tt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Y_(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function Z_(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function j_(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(wp),this.state=ie.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function J_(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Ui.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ie.DOLLY;break;case Ui.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ie.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ie.ROTATE}break;case Ui.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ie.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ie.PAN}break;default:this.state=ie.NONE}this.state!==ie.NONE&&this.dispatchEvent(iu)}function K_(i){switch(this.state){case ie.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ie.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ie.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Q_(i){this.enabled===!1||this.enableZoom===!1||this.state!==ie.NONE||(i.preventDefault(),this.dispatchEvent(iu),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(wp))}function tb(i){this.enabled!==!1&&this._handleKeyDown(i)}function eb(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ni.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=ie.TOUCH_ROTATE;break;case Ni.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=ie.TOUCH_PAN;break;default:this.state=ie.NONE}break;case 2:switch(this.touches.TWO){case Ni.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ie.TOUCH_DOLLY_PAN;break;case Ni.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ie.TOUCH_DOLLY_ROTATE;break;default:this.state=ie.NONE}break;default:this.state=ie.NONE}this.state!==ie.NONE&&this.dispatchEvent(iu)}function nb(i){switch(this._trackPointer(i),this.state){case ie.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ie.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ie.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ie.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ie.NONE}}function ib(i){this.enabled!==!1&&i.preventDefault()}function sb(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function rb(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Ep=[[.95,.3,.3],[1,.55,.15],[1,.85,.1],[.25,.9,.45]],zl=class i{constructor(t){this.host=t;this.renderer=new Fl({antialias:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),t.appendChild(this.renderer.domElement),this.scene.background=new Gt(329485),this.camera.position.set(0,3,8),this.controls=new Hl(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.target.set(0,1,0),this.controls.zoomToCursor=!0,this.controls.screenSpacePanning=!0,this.controls.keyPanSpeed=20;let e=this.renderer.domElement;e.tabIndex=0,e.style.outline="none",e.addEventListener("pointerdown",()=>e.focus({preventScroll:!0})),e.addEventListener("contextmenu",h=>h.preventDefault()),e.addEventListener("dblclick",h=>this.focusAt(h));let n=null;e.addEventListener("pointerdown",h=>{n=h.button===0?{x:h.clientX,y:h.clientY}:null}),e.addEventListener("pointerup",h=>{n&&Math.hypot(h.clientX-n.x,h.clientY-n.y)<5&&this.onClick?.(h.clientX,h.clientY),n=null}),this.controls.listenToKeyEvents(e);let s=new Map,r=!1;t.addEventListener("pointerdown",h=>{if(h.target===e){if(r)s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s);else{if(!this.onDragStart?.(h))return;r=!0,s.clear(),s.set(h.pointerId,{x:h.clientX,y:h.clientY})}try{e.setPointerCapture(h.pointerId)}catch{}e.focus({preventScroll:!0}),h.stopPropagation(),h.preventDefault()}},!0),e.addEventListener("pointermove",h=>{!r||!s.has(h.pointerId)||(s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s))});let a=h=>{!r||!s.has(h.pointerId)||(s.delete(h.pointerId),s.size||(r=!1,this.onDragEnd?.()))};e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a);let o=new aa(40,40,1844536,1120295);this.scene.add(o,this.rings);let l=new Le(new ss(.08,.25,12),new Rn({color:3900150}));l.rotation.x=Math.PI/2,l.position.set(0,.02,2);let c=new is(new ge().setFromPoints([new U(0,.02,.3),new U(0,.02,1.9)]),new sa({color:3900150,dashSize:.1,gapSize:.08}));c.computeLineDistances(),this.frontMarker.add(l,c),this.scene.add(this.frontMarker),new ResizeObserver(()=>this.resize()).observe(t),this.resize()}renderer;scene=new Jr;camera=new Fe(45,1,.05,500);controls;area;leds;halo;ledColors;scanLevel=.15;glow=1.6;unlitLevel=.012;maxPx={value:16};detailLevel=3;rings=new fn;framed=!1;front=0;frontMarker=new fn;ledPos;arrow;camMesh;ghosts;markers=[];points=[];focus=null;onClick;onDragStart;onDragMove;onDragEnd;resize(){let t=this.host.clientWidth,e=this.host.clientHeight;!t||!e||(this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}setArea(t,e){this.area&&(this.scene.remove(this.area),this.area.geometry.dispose());let n=new ge;n.setAttribute("position",new we(t,3)),n.setAttribute("color",new we(e,3,!0));let s=new li({size:.02,vertexColors:!0,color:9081504,transparent:!0,opacity:this.scanLevel,depthWrite:!1});this.area=new Li(n,s),this.area.visible=this.scanLevel>.001&&!this.focus,this.scene.add(this.area),!this.framed&&t.length&&this.frame(t)}setLEDs(t){this.leds&&(this.scene.remove(this.leds),this.leds.geometry.dispose()),this.halo&&this.scene.remove(this.halo);let e=new Float32Array(t.length*3);t.forEach((r,a)=>{e[a*3]=r.x,e[a*3+1]=r.y,e[a*3+2]=r.z});let n=new ge;n.setAttribute("position",new we(e,3)),this.ledColors=new we(new Float32Array(t.length*3),3),this.ledColors.setUsage(Ih),n.setAttribute("color",this.ledColors);let s=this.capped(new li({size:.1,map:Tp(),vertexColors:!0,transparent:!0,blending:Ks,depthWrite:!1}),1);this.leds=new Li(n,s),this.halo=new Li(n,this.capped(new li({size:.45,map:Tp(),vertexColors:!0,transparent:!0,opacity:.3,blending:Ks,depthWrite:!1}),1.5)),this.scene.add(this.halo,this.leds),this.ledPos=e,this.points=t,this.focus&&this.applyFocus(this.focus.plant),!this.framed&&t.length&&this.frame(e)}setFocus(t){t?this.applyFocus(t):this.focus&&(this.focus=null,this.leds&&(this.leds.material.size=.1),this.halo&&(this.halo.visible=!0),this.rings.visible=this.frontMarker.visible=!0,this.ghosts&&(this.ghosts.visible=!0),this.setScanLevel(this.scanLevel),this.camera.near=.05,this.camera.updateProjectionMatrix())}get focusedPlant(){return this.focus?.plant??null}applyFocus(t){let e=new Set;this.points.forEach((l,c)=>{l.plant===t&&e.add(c)});let n=[...e].map(l=>this.points[l]),s=Math.max(1,Math.floor(n.length/400)),r=[];for(let l=0;l<n.length;l+=s){let c=1/0;for(let h=0;h<n.length;h++){if(l===h)continue;let f=Math.hypot(n[l].x-n[h].x,n[l].y-n[h].y,n[l].z-n[h].z);f>1e-4&&f<c&&(c=f)}c<1/0&&r.push(c)}r.sort((l,c)=>l-c);let a=r.length?r[r.length>>1]:.05,o=Math.min(Math.max(a*.6,.003),.1);this.focus={plant:t,slots:e,size:o},this.leds&&(this.leds.material.size=o),this.halo&&(this.halo.visible=!1),this.rings.visible=this.frontMarker.visible=!1,this.ghosts&&(this.ghosts.visible=!1),this.area&&(this.area.visible=!1),this.camera.near=.005,this.camera.updateProjectionMatrix()}get detail(){return this.detailLevel}set detail(t){this.detailLevel=Math.min(10,Math.max(1,t)),this.maxPx.value=48/this.detailLevel*this.renderer.getPixelRatio()}capped(t,e){return t.onBeforeCompile=n=>{n.uniforms.maxPx=this.maxPx,n.uniforms.capK={value:e},n.vertexShader=`uniform float maxPx;
uniform float capK;
`+n.vertexShader.replace("#include <worldpos_vertex>",`gl_PointSize = min(gl_PointSize, maxPx * capK);
#include <worldpos_vertex>`)},t.customProgramCacheKey=()=>"capped"+e,t}setColors(t){if(!this.ledColors)return;let e=this.ledColors.array;if(this.focus){e.fill(0);for(let n of this.focus.slots)e.set(Ep[this.points[n].q??3]??Ep[3],n*3);this.ledColors.needsUpdate=!0;return}for(let n=0;n<e.length;n+=3){let s=t[n]/255,r=t[n+1]/255,a=t[n+2]/255,o=Math.max(s,r,a),l=o>0?Math.min(1,Math.pow(o,.6)*this.glow)/o:0;e[n]=this.unlitLevel+s*l,e[n+1]=this.unlitLevel+r*l,e[n+2]=this.unlitLevel+a*l}this.ledColors.needsUpdate=!0}setScanLevel(t){this.scanLevel=t,this.area&&(this.area.material.opacity=t,this.area.visible=t>.001&&!this.focus)}setPlantRings(t){this.rings.clear();for(let e of t){let n=new ia(Math.max(e.r,.05),Math.max(e.r,.05)+.02,48),s=new Le(n,new Rn({color:e.color,side:gn,transparent:!0,opacity:.6}));s.rotation.x=-Math.PI/2,s.position.set(e.x,e.y+.005,e.z),this.rings.add(s)}}frame(t){let e=Ap(t),n=e.getCenter(new U),s=e.getSize(new U),r=Math.max(s.x,s.y,s.z,2);this.controls.target.copy(n);let a=this.toYard([0,0,1]);this.camera.position.set(n.x+a.x*r*1.4,n.y+r*.45,n.z+a.z*r*1.4),this.frontMarker.position.set(n.x,0,n.z),this.framed=!0}setGhosts(t){if(this.ghosts&&(this.scene.remove(this.ghosts),this.ghosts.geometry.dispose(),this.ghosts=void 0),!t.length)return;let e=new ge;e.setAttribute("position",new we(t,3)),this.ghosts=new Li(e,new li({size:.05,color:6583435,transparent:!0,opacity:.7,depthWrite:!1})),this.ghosts.visible=!this.focus,this.scene.add(this.ghosts)}setFront(t){this.front=t,this.frontMarker.rotation.y=t*Math.PI/180}toYard(t){let e=this.front*Math.PI/180,n=Math.cos(e),s=Math.sin(e);return new U(t[0]*n+t[2]*s,t[1],-t[0]*s+t[2]*n)}resetView(){this.ledPos?.length?this.frame(this.ledPos):(this.controls.target.set(0,1,0),this.camera.position.set(0,3,8))}rayAt(t,e){let n=this.renderer.domElement.getBoundingClientRect(),s=new Tt((t-n.left)/n.width*2-1,-((e-n.top)/n.height)*2+1),r=new js;return r.setFromCamera(s,this.camera),r.ray}groundAt(t,e,n){let s=this.rayAt(t,e),r=new U;return s.intersectPlane(new Oe(new U(0,1,0),-n),r)?r.distanceTo(this.camera.position)>300?null:r:null}uprightAt(t,e,n){let s=n.clone().sub(this.camera.position),r=new U(s.x,0,s.z);r.lengthSq()<1e-8&&r.copy(s),r.normalize();let a=new U;return this.rayAt(t,e).intersectPlane(new Oe().setFromNormalAndCoplanarPoint(r,n),a)?a:null}focusAt(t){let e=this.renderer.domElement.getBoundingClientRect(),n=new Tt((t.clientX-e.left)/e.width*2-1,-((t.clientY-e.top)/e.height)*2+1),s=new js;s.setFromCamera(n,this.camera),s.params.Points={threshold:this.focus?this.focus.size:.06};let r=[this.leds,this.area].filter(l=>!!l&&l.visible),a=s.intersectObjects(r,!1)[0]?.point;if(!a){let l=new U;s.ray.intersectPlane(new Oe(new U(0,1,0),0),l)&&(a=l)}if(!a)return;let o=a.clone().sub(this.controls.target);this.controls.target.add(o),this.camera.position.add(o)}ledBounds(){let t=Ap(this.ledPos),e=t.getCenter(new U),n=t.getSize(new U);return{c:e,half:Math.max(n.x,n.y,n.z,1)/2}}static cameraAxes(t){let e=Math.abs(t.y)>.9521484375?new U(0,0,-1):new U(0,1,0),n=t.clone().cross(e).normalize(),s=n.clone().cross(t).normalize();return{right:n,up:s}}setDirArrow(t,e=!1){if(this.arrow&&(this.scene.remove(this.arrow),this.arrow.traverse(c=>{let h=c;h.geometry?.dispose(),h.material?.dispose()}),this.arrow=void 0),!t||!this.ledPos?.length)return;let n=new U(t[0],t[1],t[2]);if(n.lengthSq()<1e-6)return;n.normalize();let s=this.toYard([n.x,n.y,n.z]),{c:r,half:a}=this.ledBounds(),o=new fn,l=c=>(c.depthTest=!1,c.transparent=!0,c);if(e){let c=i.cameraAxes(n),h=this.toYard([c.right.x,c.right.y,c.right.z]),f=this.toYard([c.up.x,c.up.y,c.up.z]),u=r.clone().addScaledVector(s,-this.viewDistance(a)),d=(w,P)=>r.clone().addScaledVector(h,w*a).addScaledVector(f,P*a),g=[d(-1,-1),d(1,-1),d(1,1),d(-1,1)],y=[g[0],g[1],g[1],g[2],g[2],g[3],g[3],g[0]],m=l(new On({color:3718648,opacity:.9}));o.add(new Pi(new ge().setFromPoints(y),m));let p=g.flatMap(w=>[u,w]);o.add(new Pi(new ge().setFromPoints(p),l(new On({color:3718648,opacity:.35}))));let b=r.clone().addScaledVector(f,a);o.add(new Pi(new ge().setFromPoints([b,b.clone().addScaledVector(f,a*.15)]),m));let x=a*.07,v=new Le(new Ri(x*1.6,x,x),l(new Rn({color:3718648}))),E=new Le(new ss(x*.45,x*.8,16),l(new Rn({color:8246268})));E.position.set(0,0,-x*.8),E.rotation.x=-Math.PI/2;let _=new fn;_.add(v,E),_.position.copy(u),_.matrixAutoUpdate=!0,_.lookAt(r),_.rotateY(Math.PI),o.add(_),_.userData.size=x,this.camMesh=_}else{let c=a*1.2,h=new oa(s,r.clone().addScaledVector(s,-c/2),c,16436245,c*.2,c*.09);l(h.line.material),l(h.cone.material),o.add(h)}o.renderOrder=10,o.traverse(c=>{c.renderOrder=10}),this.arrow=o,this.scene.add(o)}lookAlong(t){if(!this.ledPos?.length)return;let e=this.toYard(t).normalize(),{c:n,half:s}=this.ledBounds();Math.abs(e.y)>.999&&e.add(this.toYard([0,0,e.y>0?.002:-.002])).normalize();let r=this.viewDistance(s);this.controls.target.copy(n),this.camera.position.copy(n).addScaledVector(e,-r),this.controls.update()}flight;frameOn(t,e){if(!t.length)return;t=Cp(t.flat());let n=new Cn;for(let d of t)n.expandByPoint(new U(d[0],d[1],d[2]));let s=n.getCenter(new U),r=new U(e[0],Math.tan(15*Math.PI/180),e[1]).normalize(),a=r.clone().negate(),o=new U().crossVectors(a,new U(0,1,0)).normalize(),l=new U().crossVectors(o,a),c=Math.tan(this.camera.fov*Math.PI/360),h=c*this.camera.aspect,f=.3,u=new U;for(let d of t){u.set(d[0],d[1],d[2]).sub(s);let g=u.dot(a);f=Math.max(f,Math.abs(u.dot(o))/h-g,Math.abs(u.dot(l))/c-g)}f*=1.12,this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:s.clone().addScaledVector(r,f),toTarget:s}}saveView(){return{pos:this.camera.position.clone(),target:this.controls.target.clone()}}flyTo(t){this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:t.pos.clone(),toTarget:t.target.clone()}}nearest(t,e,n,s=16){let r=this.renderer.domElement.getBoundingClientRect(),a=new U,o=-1,l=1/0;return t.forEach((c,h)=>{if(a.set(c[0],c[1],c[2]).project(this.camera),a.z>1)return;let f=r.left+(a.x+1)/2*r.width,u=r.top+(1-a.y)/2*r.height,d=Math.hypot(f-e,u-n);if(d>s)return;let g=d+a.z*4;g<l&&(l=g,o=h)}),o}setMarker(t,e=0){let n=this.markers[e];if(!n){let s=document.createElement("canvas");s.width=s.height=64;let r=s.getContext("2d");r.strokeStyle=e===0?"#ffd60a":"#22d3ee",r.lineWidth=6,r.beginPath(),r.arc(32,32,26,0,Math.PI*2),r.stroke();let a=new Ys({map:new Zs(s),depthTest:!1,sizeAttenuation:!1,transparent:!0});n=this.markers[e]=new Qr(a),n.scale.set(.045,.045,1),n.renderOrder=10}t?(n.position.set(t[0],t[1],t[2]),n.parent||this.scene.add(n)):this.scene.remove(n)}viewAxes(){let t=this.controls.target.clone().sub(this.camera.position),e=t.x,n=t.z;if(Math.hypot(e,n)<1e-6){let a=new U(0,1,0).applyQuaternion(this.camera.quaternion);e=a.x,n=a.z}let r=Math.hypot(e,n)||1;return e/=r,n/=r,{right:[-n,e],toward:[-e,-n]}}viewDistance(t){return t/Math.tan(this.camera.fov*Math.PI/360)*1.25}render(){if(this.flight){let t=this.flight,e=Math.min(1,(performance.now()-t.t0)/600),n=e*e*(3-2*e);this.camera.position.lerpVectors(t.fromPos,t.toPos,n),this.controls.target.lerpVectors(t.fromTarget,t.toTarget,n),e>=1&&(this.flight=void 0)}this.controls.update(),this.camMesh?.parent&&(this.camMesh.visible=this.camera.position.distanceTo(this.camMesh.position)>this.camMesh.userData.size*6),this.renderer.render(this.scene,this.camera)}};function Tp(){let i=document.createElement("canvas");i.width=i.height=64;let t=i.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.25,"rgba(255,255,255,0.8)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64);let n=new Zs(i);return n.colorSpace=We,n}function Cp(i){let t=Math.floor(i.length/3),e=Math.max(1,Math.floor(t/2e4)),n=[];for(let c=0;c<t;c+=e)n.push([i[c*3],i[c*3+1],i[c*3+2]]);if(n.length<8)return n;let s=c=>{let h=c.slice().sort((f,u)=>f-u);return h[h.length>>1]},r=[0,1,2].map(c=>s(n.map(h=>h[c]))),a=n.map(c=>Math.hypot(c[0]-r[0],c[1]-r[1],c[2]-r[2])),o=Math.max(s(a)*4,1),l=n.filter((c,h)=>a[h]<=o);return l.length>=n.length*.8?l:n}function Ap(i){let t=new Cn;for(let e of Cp(i))t.expandByPoint(new U(e[0],e[1],e[2]));return t}var ab=200,su=200,ob=201,or=202,ya=i=>i>=ab&&i<=209;function Rp(i,t,e,n,s,r){let a=Date.UTC(i,t-1,e,n,s),o=a;for(let l=0;l<2;l++){let c;try{c=new Intl.DateTimeFormat("en-US",{timeZone:r,year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(o)}catch{return a}let h=u=>Number(c.find(d=>d.type===u)?.value??0),f=Date.UTC(h("year"),h("month")-1,h("day"),h("hour")%24,h("minute"));o+=a-f}return o}function ru(i,t){let e=Number(new Intl.DateTimeFormat("en-US",{timeZone:t,year:"numeric"}).format(i)),n=Rp(e,12,25,0,0,t);return i>=n+864e5?Rp(e+1,12,25,0,0,t):n}function lb(i,t,e){let{during:n,after:s}=Pp(e),r=i-t;if(r<=0)return s||"MERRY CHRISTMAS";let a=Math.floor(r/1e3),o=Math.floor(a/86400),l=Math.floor((a+86399)/86400),c=/%[hms]/.test(n)?o:l,h=u=>String(u).padStart(2,"0"),f=`${h(Math.floor(a/3600)%24)}:${h(Math.floor(a/60)%60)}:${h(a%60)}`;return n?n.replace(/%(.)/g,(u,d)=>d==="d"?String(c):d==="D"?o?`${l} day${l===1?"":"s"}`:f:d==="h"?String(Math.floor(a/3600)%24):d==="m"?h(Math.floor(a/60)%60):d==="s"?h(a%60):d==="t"?f:d==="%"?"%":u):o?`${l} DAY${l===1?"":"S"}`:f}function Pp(i){let t=i??"",e=t.indexOf(`
`);return e>=0?{during:t.slice(0,e),after:t.slice(e+1)}:t.includes("%")?{during:t,after:""}:{during:"",after:t}}var Lp="";function Ip(i){let t=i??"";return t.startsWith(Lp)?{font:1,body:t.slice(1)}:{font:0,body:t}}var cb=(i,t)=>i===1?Lp+t:t;function lr(i,t){let{font:e,body:n}=Ip(i);return{font:e,...t?Pp(n):{during:"",after:n}}}var cr=(i,t,e,n)=>cb(i,n?hb(t,e):e),hb=(i,t)=>i?`${i}
${t}`:t,Dp={w:[4,3,4,6,6,6,6,4,4,4,5,6,4,6,3,5,6,7,6,6,7,6,6,6,6,6,3,4,5,5,5,6,7,7,6,6,6,6,6,6,7,5,6,7,6,6,7,6,6,6,7,6,6,7,7,7,7,7,6,4,5,4,6,7,4,7,6,6,7,6,6,7,6,7,5,7,7,6,6,6,6,7,7,7,7,7,6,7,7,7,6,5,2,5,6],c:[0,0,0,0,188,188,0,28,0,28,0,72,510,72,510,72,0,204,222,411,250,118,0,78,42,254,168,228,0,232,188,244,228,160,0,8,6,2,0,120,252,258,0,258,252,120,0,20,12,14,20,0,16,16,124,16,16,0,512,384,128,0,16,16,16,16,16,0,128,128,0,384,96,24,6,0,124,254,130,254,124,0,132,132,254,254,128,128,0,196,230,178,222,204,0,68,214,146,254,108,0,48,56,36,254,254,32,0,222,158,138,250,114,0,124,254,146,246,100,0,6,198,242,62,14,0,108,254,146,254,108,0,76,222,146,254,124,0,144,144,0,512,400,144,0,16,56,108,68,0,40,40,40,40,0,68,108,56,16,0,8,164,180,28,8,0,252,390,306,330,124,64,0,228,252,44,252,224,128,0,252,252,148,252,104,0,120,252,132,204,76,0,252,252,132,252,120,0,252,252,148,212,196,0,252,252,148,20,4,0,120,252,164,236,232,0,252,252,16,252,252,132,0,132,252,252,132,0,224,132,252,124,4,0,252,252,176,108,196,128,0,252,252,132,192,192,0,252,56,224,56,252,0,252,252,24,100,252,4,0,120,252,132,252,120,0,252,252,164,60,24,0,120,252,132,508,376,0,252,252,164,124,216,128,0,216,156,180,244,108,0,132,252,252,132,12,0,124,252,128,252,124,4,0,12,124,224,124,12,4,0,60,224,124,224,60,4,0,132,204,120,120,204,132,0,12,156,240,240,156,12,0,204,236,180,220,204,0,510,510,258,0,6,24,96,384,0,258,510,510,0,8,12,6,12,8,0,512,512,512,512,512,512,0,2,6,8,0,208,248,168,248,240,128,0,254,254,136,248,112,0,112,248,136,216,80,0,112,248,138,254,254,128,0,112,248,168,184,176,0,136,252,254,138,138,0,624,760,648,1008,504,8,0,254,254,8,248,240,0,136,136,250,250,128,128,0,520,520,1018,506,0,254,254,112,216,136,128,0,130,130,254,254,128,128,0,248,24,248,24,240,0,248,240,8,248,240,0,112,248,136,248,112,0,1016,1016,648,248,112,0,112,248,648,1008,1016,520,0,136,248,240,152,8,24,0,144,184,184,232,232,64,0,8,126,254,136,200,64,0,120,248,128,248,248,128,0,24,120,224,120,24,0,56,224,120,224,120,8,0,136,216,120,240,216,136,0,568,1016,384,248,56,8,0,216,232,184,216,200,0,16,252,494,258,0,508,0,258,494,252,16,0,16,8,24,16,8,0]},Up=[];{let i=0;for(let t of Dp.w)Up.push(i),i+=t}var Np={w:[3,2,4,6,6,6,6,3,4,4,6,6,3,6,3,6,6,4,6,6,6,6,6,6,6,6,3,3,5,6,5,6,6,6,6,6,6,6,6,6,6,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,6,4,6,6,4,6,6,6,6,6,6,6,6,4,5,5,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,2,4,6],c:[0,0,0,0,190,0,6,0,6,0,40,254,40,254,40,0,72,84,254,84,36,0,70,38,16,200,196,0,108,146,170,68,160,0,10,6,0,56,68,130,0,130,68,56,0,40,16,124,16,40,0,16,16,124,16,16,0,160,96,0,16,16,16,16,16,0,192,192,0,64,32,16,8,4,0,124,162,146,138,124,0,132,254,128,0,132,194,162,146,140,0,66,130,138,150,98,0,48,40,36,254,32,0,78,138,138,138,114,0,120,148,146,146,96,0,2,226,18,10,6,0,108,146,146,146,108,0,12,146,146,82,60,0,108,108,0,172,108,0,16,40,68,130,0,40,40,40,40,40,0,130,68,40,16,0,4,2,162,18,12,0,100,146,242,130,124,0,252,34,34,34,252,0,254,146,146,146,108,0,124,130,130,130,68,0,254,130,130,68,56,0,254,146,146,146,130,0,254,18,18,18,2,0,124,130,146,146,244,0,254,16,16,16,254,0,130,254,130,0,64,128,130,126,2,0,254,16,40,68,130,0,254,128,128,128,128,0,254,4,24,4,254,0,254,8,16,32,254,0,124,130,130,130,124,0,254,18,18,18,12,0,124,130,162,66,188,0,254,18,50,82,140,0,140,146,146,146,98,0,2,2,254,2,2,0,126,128,128,128,126,0,62,64,128,64,62,0,126,128,112,128,126,0,198,40,16,40,198,0,14,16,224,16,14,0,194,162,146,138,134,0,254,130,130,0,4,8,16,32,64,0,130,130,254,0,8,4,2,4,8,0,128,128,128,128,128,0,2,4,8,0,64,168,168,168,240,0,254,144,136,136,112,0,112,136,136,136,64,0,112,136,136,144,254,0,112,168,168,168,48,0,16,252,18,2,4,0,24,164,164,164,124,0,254,16,8,8,240,0,136,250,128,0,64,128,136,122,0,254,32,80,136,0,130,254,128,0,248,8,48,8,240,0,248,16,8,8,240,0,112,136,136,136,112,0,248,40,40,40,16,0,16,40,40,48,248,0,248,16,8,8,16,0,144,168,168,168,64,0,8,126,136,128,64,0,120,128,128,64,248,0,56,64,128,64,56,0,120,128,96,128,120,0,136,80,32,80,136,0,24,160,160,160,120,0,136,200,168,152,136,0,16,108,130,0,254,0,130,108,16,0,32,16,16,32,16]},kp=[];{let i=0;for(let t of Np.w)kp.push(i),i+=t}var ub=8,Vl=new Map;function db(i,t=0){let e=t+i,n=Vl.get(e);if(n)return n;let s=t?Np:Dp,r=t?kp:Up,a=[];for(let o of i){let l=o.charCodeAt(0),c=l>=32&&l<=126?l-32:31;for(let h=0;h<s.w[c];h++)a.push(s.c[r[c]+h])}for(let o=0;o<8;o++)a.push(0);return n=Uint16Array.from(a),Vl.size>50&&Vl.clear(),Vl.set(e,n),n}function fb(i,t,e,n){let s=i===0?[t,e]:un[i]?.colors??[16777215],r=(n&255)*s.length/256,a=Math.floor(r),o=r-a,l=s[a%s.length],c=s[(a+1)%s.length],h=f=>Math.round((l>>f&255)*(1-o)+(c>>f&255)*o);return h(16)<<16|h(8)<<8|h(0)}function Fp(i,t,e,n,s,r){if(s.fill(0,0,n*3),!n)return;let a=1/0,o=-1/0,l=1/0,c=-1/0;for(let d=0;d<n;d++){let g=e[d*2],y=e[d*2+1];g<a&&(a=g),g>o&&(o=g),y<l&&(l=y),y>c&&(c=y)}let h=.25+i.scl/255*1.5,f=i.rate*1e3/16777216,u=(d,g)=>{s[d*3]=g>>16&255,s[d*3+1]=g>>8&255,s[d*3+2]=g&255};if(i.fx===su||i.fx===or){let{font:d,body:g}=Ip(i.text),y=g.length?g:"Merry Christmas";if(i.fx===or){let C=i.now??Date.now();y=lb(i.target??ru(C,i.timeZone??"UTC"),C,g)}let m=db(y,d),p=0;for(let C of m)p|=C;let b=2;if(p&255)for(b=0;!(p>>b&1);)b++;let x=(b+7)/2,v=c-l;v<(o-a)/50&&(v=Math.max(o-a,.001)/6);let E=v/(ub-1)*h,_=(l+c)/2,w=t/1e3*f*24,P=m.length-8-1,T=i.fx===or&&P*E<=o-a+E,M=(a+o)/2;for(let C=0;C<n;C++){let L=Math.round(x-(e[C*2+1]-_)/E);if(L<0||L>9)continue;let I;if(T){if(I=Math.floor((e[C*2]-M)/E+P/2+.5),I<0||I>=P)continue}else I=Math.floor((e[C*2]-a)/E+.5+w)%m.length,I<0&&(I+=m.length);m[I]>>L&1&&u(C,i.pal===0?i.c1:fb(i.pal,i.c1,i.c2,I*5+t/40))}return}if(i.fx===ob){if(!r||!r.count)return;let g=Math.floor(t/1e3*r.fps)%r.count*r.w*r.h*3,y=Math.max(o-a,.001),m=Math.max(c-l,.001),p=Math.min(r.w/y,r.h/m)/h,b=(a+o)/2,x=(l+c)/2;for(let v=0;v<n;v++){let E=Math.floor(r.w/2+(e[v*2]-b)*p),_=Math.floor(r.h/2-(e[v*2+1]-x)*p);if(E<0||_<0||E>=r.w||_>=r.h)continue;let w=g+(_*r.w+E)*3;s[v*3]=r.data[w],s[v*3+1]=r.data[w+1],s[v*3+2]=r.data[w+2]}}}function Op(i){let t=new DataView(i);if(i.byteLength<20||t.getUint32(0,!0)!==827739220)return null;let e=t.getUint32(4,!0),n=t.getUint32(8,!0),s=t.getUint32(12,!0)/100,r=t.getUint32(16,!0);return i.byteLength<20+e*n*3*r?null:{w:e,h:n,fps:s,count:r,data:new Uint8Array(i,20,e*n*3*r)}}var Gl=8,$l=[{id:"easeIn",name:"Ease in",points:[[0,0],[.25,1],[1,1]]},{id:"easeOut",name:"Ease out",points:[[0,1],[.75,1],[1,0]]},{id:"easeInOut",name:"Ease in and out",points:[[0,0],[.2,1],[.8,1],[1,0]]},{id:"swell",name:"Swell",points:[[0,0],[.5,1],[1,0]]},{id:"rise",name:"Rise",points:[[0,0],[1,1]]},{id:"decay",name:"Decay",points:[[0,1],[1,0]]},{id:"dip",name:"Dip",points:[[0,1],[.5,.15],[1,1]]}];function ur(i,t){if(!i.length)return 1;if(t<=i[0][0])return i[0][1];for(let e=0;e+1<i.length;e++){let[n,s]=i[e],[r,a]=i[e+1];if(t>r)continue;if(r<=n)return a;let o=(t-n)/(r-n);return o=o*o*(3-2*o),s+(a-s)*o}return i[i.length-1][1]}function au(i){let t=n=>Math.min(1,Math.max(0,Number.isFinite(n)?n:0)),e=i.points.map(([n,s])=>[t(n),t(s)]).sort((n,s)=>n[0]-s[0]).slice(0,Gl);return{preset:i.preset??"custom",span:i.span==="cycle"?"cycle":"clip",points:e.length?e:[[0,1],[1,1]]}}var Re=()=>{let i=crypto.getRandomValues(new Uint8Array(16));i[6]=i[6]&15|64,i[8]=i[8]&63|128;let t=[...i].map(e=>e.toString(16).padStart(2,"0")).join("").toUpperCase();return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`},ou=()=>({id:Re(),targets:[],together:!1,muted:!1,clips:[]});var dr=(i,t,e)=>({fx:1,pal:2,bri:255,scl:128,c1:16711680,c2:40960,beats:4,seconds:2,dirYaw:null,dirPitch:null,text:null,media:null,target:null,curve:null,...e,id:Re(),start:i,duration:t});function Hp(i){return{id:i.id,name:i.name??"Show",audioFile:i.audioFile??null,audioName:i.audioName??null,duration:i.duration??60,bpm:i.bpm??null,beatOffset:i.beatOffset??0,latencyMs:i.latencyMs??0,stream:i.stream??!1,tracks:(i.tracks??[]).map(t=>({id:t.id??Re(),targets:t.targets??[],together:t.together??!1,muted:t.muted??!1,clips:(t.clips??[]).map(e=>({...dr(e.start??0,e.duration??1),...e}))}))}}var fr=(i,t)=>i.beats!=null&&t!=null&&t>0?i.beats*60/t:i.seconds,pb=i=>Math.min(Math.max(Math.round(16777216/(Math.max(i,.001)*1e3)),1),65535);function Wl(i,t){let e=i.curve;if(!e||e.span<=0)return i.bri;let n=Math.max(0,t-i.p0);return e.mode===2?n%=e.span:n=Math.min(n,e.span),Math.round(i.bri*ur(e.points,n/e.span))}function mb(i,t){if(!i.curve?.points?.length)return null;let e=i.curve.span==="cycle",n=e?Math.round(fr(i,t)*1e3):hr(i.duration);return n<=0?null:{points:au(i.curve).points,mode:e?2:1,span:n}}var Bp=[0,0,0,2048,-2048,4096,2048],gb=i=>i<0?-Math.round(-i):Math.round(i),hr=i=>Math.max(0,gb(i*1e3)),yb=i=>Ar(i.fx)&&i.dirYaw!=null&&i.dirPitch!=null?hn(i.dirYaw,i.dirPitch):null;function ql(i,t,e,n,s){let r=new Map;for(let c of i.tracks)c.together&&r.set(c.id,s(c.targets));let a=new Set,o=[...t.map((c,h)=>({zone:e(h),plant:c.id})),{zone:n,plant:null}].filter(c=>!a.has(c.zone)&&!!a.add(c.zone)).sort((c,h)=>c.zone-h.zone),l=[];for(let{zone:c,plant:h}of o){let f=[];if(i.tracks.forEach((d,g)=>{if(!(d.muted||!(d.targets.length===0||h!==null&&d.targets.includes(h))||h===null&&d.targets.length>0))for(let m of d.clips)m.duration>.001&&f.push({prio:g,clip:m,track:d})}),!f.length)continue;let u=[...new Set(f.flatMap(d=>[hr(d.clip.start),hr(d.clip.start+d.clip.duration)]))].sort((d,g)=>d-g);for(let d=0;d+1<u.length;d++){let g=u[d],y=u[d+1];if(y<=g)continue;let m;for(let v of f)hr(v.clip.start)<=g&&hr(v.clip.start+v.clip.duration)>=y&&(!m||v.prio>m.prio||v.prio===m.prio&&v.clip.start>m.clip.start)&&(m=v);if(!m)continue;let p=m.clip,b={zone:c,t0:g,t1:y,p0:hr(p.start),fx:p.fx,pal:p.pal,bri:p.bri,scl:p.scl,rate:pb(fr(p,i.bpm)),c1:p.c1,c2:p.c2,mode:m.track.together?2:1,group:m.track.together?r.get(m.track.id)??Bp:Bp,dir:yb(p),curve:mb(p,i.bpm),...ya(p.fx)?{text:p.text??null,media:p.media??null,target:p.target??null}:{}},x=l[l.length-1];x&&x.zone===c&&x.t1===g&&x.p0===b.p0&&x.fx===b.fx&&x.pal===b.pal&&x.bri===b.bri&&x.scl===b.scl&&x.rate===b.rate&&x.c1===b.c1&&x.c2===b.c2&&x.mode===b.mode&&x.group.join()===b.group.join()&&String(x.dir)===String(b.dir)&&JSON.stringify(x.curve)===JSON.stringify(b.curve)&&x.text===b.text&&x.media===b.media&&x.target===b.target?x.t1=y:l.push(b)}}return l}function pr(i,t){let e=new Map;if(t<0)return e;for(let n of i)n.t0<=t&&t<n.t1&&e.set(n.zone,n);return e}var Xl=i=>i.shows??[];function zp(i){let t=Math.max(1,Math.floor(i.sampleRate/100)),e=Math.floor(i.length/t),n=new Float32Array(e),s=Array.from({length:i.numberOfChannels},(o,l)=>i.getChannelData(l));for(let o=0;o<e;o++){let l=0;for(let c=o*t;c<(o+1)*t;c++){let h=0;for(let f of s)h+=f[c]*f[c];l+=h/s.length}n[o]=Math.sqrt(l/t)}let r=1e-6;for(let o of n)r=Math.max(r,o);for(let o=0;o<e;o++)n[o]=Math.min(1,n[o]/r);let a=vb(n);return{duration:i.duration,envelope:n,bpm:a?.bpm??null,beatOffset:a?.offset??0}}function vb(i){if(i.length<=100*8)return null;let e=new Float32Array(i.length);for(let b=1;b<i.length;b++)e[b]=Math.max(0,Math.log(1+100*i[b])-Math.log(1+100*i[b-1]));let n=100/2,s=new Float32Array(i.length),r=0;for(let b=0;b<e.length;b++)r+=e[b],b>=n&&(r-=e[b-n]),s[b]=Math.max(0,e[b]-r/Math.min(b+1,n));let a=Math.floor(100*60/180),o=Math.floor(100*60/70),l=new Float64Array(o+2);for(let b=a;b<=o+1;b++){let x=0;for(let E=b;E<s.length;E++)x+=s[E]*s[E-b];let v=100*60/b;l[b]=x*Math.exp(-.5*Math.pow(Math.log2(v/120)/.9,2))}let c=a;for(let b=a;b<=o;b++)l[b]>l[c]&&(c=b);if(l[c]<=0)return null;let h=c,f=l[c-1>=a?c-1:c],u=l[c],d=l[c+1],g=f-2*u+d;g<0&&(h+=.5*(f-d)/g);let y=h,m=0,p=-1;for(let b=-50;b<=50;b++){let x=h+b*.02;for(let v=0;v<Math.ceil(x);v++){let E=0,_=0;for(let w=v;Math.floor(w)<s.length;w+=x)E+=s[Math.floor(w)],_++;E/=Math.max(_,1),E>p&&(p=E,m=v,y=x)}}return{bpm:Math.round(100*60/y*10)/10,offset:m/100}}var Yl=class{ctx=new AudioContext;source;startedAt=0;buffer;playing=!1;async load(t){return this.buffer=await this.ctx.decodeAudioData(t),this.buffer}play(t){this.stop(),this.ctx.state==="suspended"&&this.ctx.resume();let e=this.ctx.currentTime+.05;if(this.startedAt=e-t,this.buffer&&t<this.buffer.duration){let n=this.ctx.createBufferSource();n.buffer=this.buffer,n.connect(this.ctx.destination),n.start(e,t),this.source=n}this.playing=!0}stop(){try{this.source?.stop()}catch{}this.source?.disconnect(),this.source=void 0,this.playing=!1}get position(){let t=this.ctx.outputLatency??0;return this.ctx.currentTime-this.startedAt-t-this.ctx.baseLatency}};var ze=26,an=56,Gn=54,xb=8,jl=class{constructor(t,e){this.host=t;this.holder=e;e.appendChild(this.canvas),new ResizeObserver(()=>this.draw()).observe(e),this.canvas.addEventListener("pointerdown",n=>this.down(n)),this.canvas.addEventListener("pointermove",n=>this.move(n)),this.canvas.addEventListener("pointerup",n=>this.up(n)),this.canvas.addEventListener("wheel",n=>this.wheel(n),{passive:!1})}canvas=document.createElement("canvas");ctx=this.canvas.getContext("2d");pps=60;scrollX=0;position=0;snap=!0;follow=!0;envelope;selection=null;template={};drag;get width(){return this.holder.clientWidth}get height(){return ze+an+this.host.show().tracks.length*Gn}x(t){return(t-this.scrollX)*this.pps}t(t){return this.scrollX+t/this.pps}beat(){let t=this.host.show().bpm;return t&&t>0?60/t:null}snapTime(t){let e=this.host.show(),n=this.beat();return this.snap?n?e.beatOffset+Math.round((t-e.beatOffset)/n)*n:Math.round(t*4)/4:Math.round(t*20)/20}setPosition(t){if(this.position=t,this.follow&&this.host.playing()){let e=this.width/this.pps;(t>this.scrollX+e*.9||t<this.scrollX)&&(this.scrollX=Math.max(0,t-e*.1))}this.draw()}zoom(t,e=this.width/2){let n=this.t(e);this.pps=Math.min(400,Math.max(8,this.pps*t)),this.scrollX=Math.max(0,n-e/this.pps),this.draw()}draw(){let t=this.host.show(),e=window.devicePixelRatio||1,n=this.width,s=this.height;(this.canvas.width!==Math.round(n*e)||this.canvas.height!==Math.round(s*e))&&(this.canvas.width=Math.round(n*e),this.canvas.height=Math.round(s*e),this.canvas.style.width=n+"px",this.canvas.style.height=s+"px");let r=this.ctx;r.setTransform(e,0,0,e,0,0),r.fillStyle="#0d1320",r.fillRect(0,0,n,s);let a=this.scrollX,o=this.t(n),l=this.beat();if(l&&l*this.pps>=4){let u=Math.floor((a-t.beatOffset)/l);for(let d=t.beatOffset+u*l;d<=o;d+=l,u++){let g=(u%4+4)%4===0;r.fillStyle=g?"rgba(148,163,184,0.35)":"rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(d)),ze,g?1:.5,s-ze)}}else for(let u=Math.floor(a);u<=o;u++)r.fillStyle="rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(u)),ze,.5,s-ze);r.fillStyle="#111827",r.fillRect(0,0,n,ze);let c=[.5,1,2,5,10,15,30,60,120].find(u=>u*this.pps>=64)??300;r.font="11px -apple-system, sans-serif",r.textBaseline="top";for(let u=Math.floor(a/c)*c;u<=o;u+=c){let d=Math.round(this.x(u));r.fillStyle="#64748b",r.fillRect(d,ze-8,1,8),r.fillText(Jl(u,!0),d+3,4)}t.duration&&(r.fillStyle="rgba(248,113,113,0.5)",r.fillRect(Math.round(this.x(t.duration)),0,1,s));let h=ze,f=h+an/2;if(r.fillStyle="rgba(30,41,59,0.6)",r.fillRect(0,h,n,an),this.envelope){r.fillStyle="rgba(34,197,94,0.75)";let u=this.envelope;for(let d=0;d<n;d+=2){let g=Math.floor(this.t(d)*100),y=Math.max(g+1,Math.floor(this.t(d+2)*100));if(g<0||g>=u.length)continue;let m=0;for(let b=g;b<Math.min(y,u.length);b++)m=Math.max(m,u[b]);let p=Math.max(1,m*(an-8)/2);r.fillRect(d,f-p,1.5,p*2)}}else r.fillStyle="#64748b",r.fillText(t.audioFile?"Loading music\u2026":"No music \u2013 choose some in the show settings",10,h+an/2-6);t.tracks.forEach((u,d)=>{let g=ze+an+d*Gn;r.fillStyle=d%2?"rgba(255,255,255,0.025)":"rgba(255,255,255,0.045)",r.fillRect(0,g,n,Gn),r.fillStyle="#1f2937",r.fillRect(0,g+Gn-1,n,1);for(let y of u.clips){let m=this.x(y.start),p=this.x(y.start+y.duration);p<0||m>n||this.drawClip(y,m,Math.max(p,m+6),g+5,Gn-10,u.muted,this.selection?.clip===y.id)}this.selection&&!this.selection.clip&&this.selection.track===u.id&&(r.strokeStyle="rgba(34,197,94,0.6)",r.strokeRect(.5,g+.5,n-1,Gn-2))}),r.fillStyle="#ef4444",r.fillRect(Math.round(this.x(this.position))-1,0,2,s)}drawClip(t,e,n,s,r,a,o){let l=this.ctx,c=_b(t),h=l.createLinearGradient(e,0,n,0);if(c.forEach((f,u)=>h.addColorStop(c.length>1?u/(c.length-1):0,f)),l.globalAlpha=a?.35:Math.max(.35,t.bri/255),l.fillStyle=h,Vp(l,e,s,n-e,r,6),l.fill(),l.globalAlpha=1,t.curve?.points?.length&&n-e>8){let f=t.curve.span==="cycle"?fr(t,this.host.show().bpm):t.duration,u=Math.max(2,Math.min(400,Math.round(n-e)));l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.beginPath();for(let d=0;d<=u;d++){let g=t.duration*d/u,y=f>0?t.curve.span==="cycle"?g%f/f:Math.min(1,g/f):1,m=e+(n-e)*d/u,p=s+r-3-(r-6)*ur(t.curve.points,y);d?l.lineTo(m,p):l.moveTo(m,p)}l.strokeStyle="rgba(255,255,255,0.85)",l.lineWidth=1.5,l.shadowColor="#000",l.shadowBlur=2,l.stroke(),l.restore()}l.lineWidth=o?2.5:1,l.strokeStyle=o?"#ffffff":"rgba(0,0,0,0.5)",Vp(l,e,s,n-e,r,6),l.stroke(),n-e>30&&(l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.fillStyle="#fff",l.shadowColor="#000",l.shadowBlur=3,l.font="600 11px -apple-system, sans-serif",l.fillText(ue(t.fx)?.name??"?",Math.max(e,0)+5,s+5),l.restore()),l.fillStyle="rgba(255,255,255,0.8)",l.fillRect(n-5,s+r/2-8,2,16)}hit(t){let e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top,r=this.host.show(),a=Math.floor((s-ze-an)/Gn),o=s>=ze+an?r.tracks[a]:void 0,l,c=!1;if(o)for(let h of o.clips){let f=this.x(h.start),u=Math.max(this.x(h.start+h.duration),f+6);n>=f&&n<=u&&(l=h,c=u-n<=xb)}return{x:n,y:s,track:o,clip:l,edge:c}}down(t){let e=this.hit(t);if(this.canvas.setPointerCapture(t.pointerId),e.y<ze+an){this.drag={mode:"seek",track:void 0,x0:e.x,y0:e.y,start:0,duration:0,moved:!1},this.host.seek(Math.max(0,this.t(e.x)));return}e.track&&(e.clip?(this.select({track:e.track.id,clip:e.clip.id}),this.drag={mode:e.edge?"resize":"move",track:e.track,clip:e.clip,x0:e.x,y0:e.y,start:e.clip.start,duration:e.clip.duration,moved:!1}):this.drag={mode:"add",track:e.track,x0:e.x,y0:e.y,start:this.t(e.x),duration:0,moved:!1})}move(t){let e=this.hit(t);if(!this.drag){this.canvas.style.cursor=e.clip?e.edge?"ew-resize":"grab":e.y<ze+an?"pointer":"copy";return}let n=this.drag;(Math.abs(e.x-n.x0)>3||Math.abs(e.y-n.y0)>3)&&(n.moved=!0);let s=(e.x-n.x0)/this.pps,r=this.beat();if(n.mode==="seek")this.host.seek(Math.max(0,this.t(e.x)));else if(n.mode==="move"&&n.clip&&n.moved){n.clip.start=Math.max(0,this.snapTime(n.start+s));let a=this.host.show(),o=Math.floor((e.y-ze-an)/Gn),l=a.tracks[o];l&&l!==n.track&&(n.track.clips=n.track.clips.filter(c=>c!==n.clip),l.clips.push(n.clip),n.track=l,this.selection={track:l.id,clip:n.clip.id}),this.host.changed(),this.draw()}else if(n.mode==="resize"&&n.clip){let a=this.snapTime(n.start+n.duration+s);n.clip.duration=Math.max((r??.4)/2,a-n.clip.start),this.host.changed(),this.draw()}}up(t){let e=this.drag;if(this.drag=void 0,this.canvas.releasePointerCapture(t.pointerId),!!e){if(e.mode==="add"&&!e.moved){let n=this.beat()??.5,s=Math.max(0,this.snap?this.snapTime(e.start-n/2):e.start),r=dr(s,n*4,this.template);e.track.clips.push(r),e.track.clips.sort((a,o)=>a.start-o.start),this.select({track:e.track.id,clip:r.id}),this.host.changed()}else e.mode==="add"?this.select({track:e.track.id}):e.clip&&e.track.clips.sort((n,s)=>n.start-s.start);this.draw()}}wheel(t){if(t.ctrlKey||t.metaKey){t.preventDefault();let n=this.canvas.getBoundingClientRect();this.zoom(Math.exp(-t.deltaY*.01),t.clientX-n.left);return}let e=t.shiftKey?t.deltaY:t.deltaX;Math.abs(e)>0&&(t.preventDefault(),this.scrollX=Math.max(0,this.scrollX+e/this.pps),this.draw())}select(t){this.selection=t,this.host.selected(t),this.draw()}};function _b(i){let t=ue(i.fx),e;return i.fx===11?e=un[4].colors:t?.usesPalette&&i.pal!==0?e=un[i.pal]?.colors??[i.c1]:t?.usesColor2||t?.usesPalette&&i.pal===0?e=[i.c1,i.c2]:e=[i.c1],e.map(n=>"#"+(n&16777215).toString(16).padStart(6,"0"))}function Jl(i,t=!1){i=Math.max(0,i);let e=Math.floor(i/60),n=i-e*60;return t?`${e}:${String(Math.floor(n)).padStart(2,"0")}`:`${e}:${n.toFixed(1).padStart(4,"0")}`}function Vp(i,t,e,n,s,r){i.beginPath(),i.roundRect(t,e,n,s,Math.min(r,n/2,s/2))}function Gp(i,t,e,n,s){let r=n&&n>0?60/n:.5,a=[];for(let L=Math.max(0,s%r);L<e;L+=r)a.push(fs(L));let o=4,l=[];for(let L=0;L<a.length;L+=o)l.push(a[L]);l.length||l.push(0),l[0]=0;let c=L=>Math.min(i.length-1,Math.max(0,Math.round(L*t))),h=(L,I)=>{let B=0,W=0;for(let V=c(L);V<c(I);V++)B+=i[V],W++;return W?B/W:0},f=L=>L+1<l.length?l[L+1]:e,u=l.map((L,I)=>h(L,f(I))),d=4,g=l.length,y=(L,I)=>{let B=0,W=0;for(let V=Math.max(0,L);V<Math.min(g,I);V++)B+=u[V],W++;return W?B/W:0},m=u.map((L,I)=>I<d||I>g-d?0:Math.abs(y(I,I+d)-y(I-d,I))),p=Math.max(1e-6,Math.max(...u)-Math.min(...u)),b=[0];for(let L=d;L<=g-d;L++){let I=m[L];if(!(I/p<.12)&&!(I<(m[L-1]??0)||I<(m[L+1]??0))){if(L-b[b.length-1]<4){b.length>1&&I>m[b[b.length-1]]&&(b[b.length-1]=L);continue}b.push(L)}}b.push(g);let x=[...u].sort((L,I)=>L-I),v=Math.max(1e-6,x[Math.floor(x.length*.9)]??0),E=[];for(let L=0;L+1<b.length;L++){let I=b[L],B=b[L+1];if(B<=I)continue;let W=l[I],V=B<g?l[B]:e,tt=Math.min(1,y(I,B)/v),G=y(I,I+Math.ceil((B-I)/2)),ut=(y(I+Math.ceil((B-I)/2),B)-G)/v;E.push({index:E.length,start:fs(W),end:fs(V),bars:[I,B],energy:fs(tt),level:tt<.45?"quiet":tt<.75?"medium":"loud",trend:ut>.12?"rising":ut<-.12?"falling":"steady",hits:[]})}let _=[];for(let L=1;L<i.length;L++)_.push(Math.max(0,i[L]-i[L-1]));let w=_.reduce((L,I)=>L+I,0)/Math.max(1,_.length),P=Math.sqrt(_.reduce((L,I)=>L+(I-w)*(I-w),0)/Math.max(1,_.length)),T=[];for(let L=1;L+1<_.length;L++){let I=_[L];I>w+2*P&&I>=_[L-1]&&I>=_[L+1]&&T.push({t:(L+1)/t,v:I})}let M=T.filter(L=>{let I=T.filter(W=>W!==L&&Math.abs(W.t-L.t)<4),B=I.length?I.reduce((W,V)=>W+V.v,0)/I.length:0;return L.v>w+4*P&&L.v>1.8*B});M.sort((L,I)=>I.v-L.v);let C=[];for(let L of M){if(C.length>=48)break;if(C.some(W=>Math.abs(W-L.t)<r*1.5))continue;let I=L.t,B=a.reduce((W,V)=>Math.abs(V-I)<Math.abs(W-I)?V:W,a[0]??I);Math.abs(B-I)<.08&&(I=B),C.push(fs(I))}C.sort((L,I)=>L-I);for(let L of C){let I=E.find(B=>L>=B.start&&L<B.end);I&&I.hits.length<8&&I.hits.push(L)}return{duration:fs(e),bpm:n&&n>0?n:null,beatOffset:fs(a[0]??0),beats:a,beatsPerBar:o,sections:E}}var fs=i=>Math.round(i*1e3)/1e3;var $p=()=>{},Wp=()=>{};function qp(i){$p=i}function $n(i,t=!1){$p(i,t)}function Xp(i){Wp=i}function va(i,t,e,n){let s=!!e.camera,r=e.defaultLabel??(s?"From the street":"default"),a=t.yaw==null||t.pitch==null,o=t.yaw??(s?90:0),l=t.pitch??0,c=s?Ju:Ku,h=()=>hn(t.yaw??o,t.pitch??l);i.innerHTML=`
    <h2>${s?"Camera":"Direction"}</h2>
    <div class="dir-presets">
      <button data-def class="${a?"active":""}" title="${s?"Looking from the street":"The effect's own movement"}">Default \xB7 ${r}</button>
      ${c.map(d=>`<button data-yaw="${d.yaw}" data-pitch="${d.pitch}" class="${!a&&d.yaw===o&&d.pitch===l?"active":""}">${d.name}</button>`).join("")}
    </div>
    <div class="dir-sliders" ${a?"hidden":""}>
      <label class="slider">Turn <span class="val">${Math.round(o)}\xB0</span><input data-k="yaw" type="range" min="0" max="359" value="${o}"></label>
      <label class="slider">Tilt <span class="val">${Math.round(l)}\xB0</span><input data-k="pitch" type="range" min="-90" max="90" value="${l}"></label>
    </div>
    ${s?`<button data-look class="secondary">Look through the camera</button>
    <p class="hint">The picture is drawn as seen from the camera (shown in the 3D view). Turn moves it round the yard; tilt looks down from above or up from below.</p>`:'<p class="hint">As seen from the street. The arrow in the 3D view shows the way it moves.</p>'}`;let f=d=>{n(d),va(i,d,e,n)},u=i.querySelector("[data-look]");u&&(u.onclick=()=>Wp(h())),i.querySelector("[data-def]").onclick=()=>f({yaw:null,pitch:null}),i.querySelectorAll("[data-yaw]").forEach(d=>d.onclick=()=>f({yaw:Number(d.dataset.yaw),pitch:Number(d.dataset.pitch)})),i.querySelectorAll("input[data-k]").forEach(d=>{d.oninput=()=>{d.dataset.k==="yaw"?t.yaw=Number(d.value):t.pitch=Number(d.value);let g={yaw:t.yaw??0,pitch:t.pitch??0};d.previousElementSibling.textContent=`${d.value}\xB0`,n(g),$n(hn(g.yaw,g.pitch),s),i.querySelectorAll("[data-yaw]").forEach(y=>y.classList.remove("active"))}}),$n(a&&!s?null:hn(o,l),s)}var Yp=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),xa=new Map;function Zp(i){let t=xa.get(i);return t===void 0?(xa.set(i,"loading"),fetch(`/api/media/${encodeURIComponent(i)}/frames`,{credentials:"same-origin"}).then(e=>e.ok?e.arrayBuffer():null).then(e=>{xa.set(i,e?Op(e):null)}).catch(()=>xa.set(i,null)),null):t==="loading"?null:t}function Kl(i,t,e){i.innerHTML=`<h2>Video</h2><div class="row media-row"><select data-media><option value="">Loading\u2026</option></select>
    <label class="button-like">Upload\u2026<input type="file" accept="video/*,image/gif" hidden></label></div>
    <p class="hint" data-mstatus>Videos are stored on the server and shrunk to LED size. Up to 2 minutes is used; it loops.</p>`;let n=i.querySelector("[data-media]"),s=i.querySelector("[data-mstatus]"),r=async a=>{try{let l=await(await fetch("/api/media",{credentials:"same-origin"})).json(),c=a??t??"";n.innerHTML=`<option value="">${l.length?"Choose a video\u2026":"No videos yet \u2013 upload one"}</option>`+l.map(h=>`<option value="${Yp(h.name)}" ${h.name===c?"selected":""}>${Yp(h.name)}${h.seconds?` (${Math.round(h.seconds)} s)`:h.error?" (can\u2019t read)":""}</option>`).join("")}catch{n.innerHTML='<option value="">Can\u2019t reach the server</option>'}};n.onchange=()=>e(n.value||null),i.querySelector("input[type=file]").onchange=async a=>{let o=a.target.files?.[0];if(!o)return;let l=o.name.replace(/[^\w .()-]/g,"_").slice(0,100);s.textContent=`Uploading ${l}\u2026`;try{let c=await fetch(`/api/media/${encodeURIComponent(l)}`,{method:"PUT",body:o,credentials:"same-origin"});if(!c.ok)throw new Error((await c.json().catch(()=>({}))).error??`HTTP ${c.status}`);s.textContent=`Uploaded ${l}. Preparing it for the LEDs\u2026`,xa.delete(l);let h=await fetch(`/api/media/${encodeURIComponent(l)}/frames`,{credentials:"same-origin"});s.textContent=h.ok?`${l} is ready.`:`The server couldn\u2019t read ${l}: ${(await h.json().catch(()=>({}))).error??""}`,await r(l),e(l)}catch(c){s.textContent=`Upload failed: ${c.message}`}},r()}var Ql=i=>String(i).padStart(2,"0");function mr(i){let t=new Date(i);return`${t.getFullYear()}-${Ql(t.getMonth()+1)}-${Ql(t.getDate())}T${Ql(t.getHours())}:${Ql(t.getMinutes())}`}function gr(i){if(!i)return null;let t=new Date(i).getTime();return Number.isFinite(t)?t:null}var lu=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),jp=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]);function tc(i,t,e){let n=e.edit,s=e.effects??Ua,r=ue(t.fx)??jn[0],a=e.bpm??null,o=r.usesPalette&&t.pal===0,l=lr(t.text,!!r.usesTarget);i.innerHTML=`
    <h2>Effect</h2><div class="effect-grid">${s.map(x=>`<button data-fx="${x.id}" class="${x.id===t.fx?"active":""}${x.online?" online":""}" title="${x.online?"Online: drawn by the server":""}">${x.name}</button>`).join("")}</div>
    ${r.usesPalette?`<h2>Palette</h2><div class="palettes">${un.map(x=>{let v=x.id===0?[t.c1,t.c2]:x.colors;return`<button data-pal="${x.id}" class="${x.id===t.pal?"active":""}"><div class="swatch" style="background:linear-gradient(90deg,${v.map(lu).join(",")})"></div><span class="name">${x.name}</span></button>`}).join("")}</div>`:""}
    <div class="row colors">
      ${r.usesColor1||o?`<label>Colour 1 <input id="c-c1" type="color" value="${lu(t.c1)}"></label>`:""}
      ${r.usesColor2||o?`<label>Colour 2 <input id="c-c2" type="color" value="${lu(t.c2)}"></label>`:""}
    </div>
    <label class="slider">Brightness <input id="c-bri" type="range" min="0" max="255" value="${t.bri}"></label>
    ${r.scaleLabel?`<label class="slider">${r.scaleLabel} <input id="c-scl" type="range" min="0" max="255" value="${t.scl}"></label>`:""}
    ${r.usesTarget?`<label class="field">While counting <input id="c-during" maxlength="64" value="${jp(l.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
      <p class="hint">%d days \xB7 %D \u201C24 days\u201D (the clock on the last day) \xB7 %h, %m, %s hours, minutes, seconds \xB7 %t 05:12:09</p>`:""}
    ${r.usesText?`<label class="field">${r.usesTarget?"When it gets there, show":"Text"} <input id="c-text" maxlength="64" value="${jp(l.after)}" placeholder="${r.usesTarget?"MERRY CHRISTMAS":"Merry Christmas"}"></label>
      <label class="field">Font <select id="c-font"><option value="0"${l.font?"":" selected"}>Bold</option><option value="1"${l.font?" selected":""}>Thin</option></select></label>`:""}
    ${r.usesTarget?`<label class="field">Count down to <input id="c-target" type="datetime-local" value="${t.target?mr(t.target):""}"></label><p class="hint">Empty: Christmas Day.</p>`:""}
    ${r.usesMedia?'<div id="c-media"></div>':""}
    ${r.online?'<p class="hint">Online effect: drawn by the server and streamed to the lights, so the server must be running.</p>':""}
    ${r.textFx?'<p class="hint">The controllers draw the text themselves (firmware 1.15 or later). Older firmware gets it streamed by the server while it is running.</p>':""}
    ${r.usesDirection||r.usesView?'<div id="c-dir"></div>':""}
    ${t.fx!==0?`<h2>Speed</h2>${a?`<label class="field">Cycle <select id="c-beats">
        ${[.5,1,2,4,8,16,32].filter(x=>x*60/a>=.26).map(x=>`<option value="${x}" ${t.beats===x?"selected":""}>${x===.5?"\xBD beat":x===1?"1 beat":`${x} beats`}</option>`).join("")}
        <option value="free" ${t.beats==null?"selected":""}>Free (seconds)</option></select></label>`:""}
      ${t.beats==null||!a?`<label class="field">Seconds per cycle <input id="c-secs" type="number" min="0.3" max="60" step="0.1" value="${t.seconds}"></label>`:""}`:""}`,i.querySelectorAll("[data-fx]").forEach(x=>x.onclick=()=>n(()=>{let v=Number(x.dataset.fx);!!ue(t.fx)?.usesView!=!!ue(v)?.usesView&&(t.dirYaw=null,t.dirPitch=null),t.fx=v},!0)),i.querySelectorAll("[data-pal]").forEach(x=>x.onclick=()=>n(()=>{t.pal=Number(x.dataset.pal)},!0));let c=(x,v,E=!1)=>{let _=i.querySelector(x);_&&(_.oninput=()=>n(()=>v(Number(_.value)),E))},h=(x,v)=>{let E=i.querySelector(x);E&&(E.oninput=()=>n(()=>v(parseInt(E.value.slice(1),16))))};h("#c-c1",x=>{t.c1=x}),h("#c-c2",x=>{t.c2=x}),c("#c-bri",x=>{t.bri=x}),c("#c-scl",x=>{t.scl=x}),c("#c-secs",x=>{x>0&&(t.seconds=x)});let f=i.querySelector("#c-beats");f&&(f.onchange=()=>n(()=>{t.beats=f.value==="free"?null:Number(f.value)},!0));let u=i.querySelector("#c-text"),d=i.querySelector("#c-during"),g=i.querySelector("#c-font"),y=()=>n(()=>{t.text=cr(Number(g?.value??0),d?.value??"",u?.value??"",!!d)});u&&(u.oninput=y),d&&(d.oninput=y),g&&(g.onchange=y);let m=i.querySelector("#c-target");m&&(m.onchange=()=>n(()=>{t.target=gr(m.value)}));let p=i.querySelector("#c-media");p&&Kl(p,t.media,x=>n(()=>{t.media=x}));let b=i.querySelector("#c-dir");b&&va(b,{yaw:t.dirYaw??null,pitch:t.dirPitch??null},{camera:r.usesView,defaultLabel:r.dirDefault},x=>n(()=>{t.dirYaw=x.yaw,t.dirPitch=x.pitch}))}var Jp=110,vn=8,bb=10;function Kp(i,t,e,n){let s=fr(t,e),r=t.beats!=null&&e?t.beats===1?"1 beat":t.beats===.5?"\xBD beat":`${t.beats} beats`:`${+s.toFixed(2)} s`,a=t.curve;i.innerHTML=`<h2>Brightness curve</h2>
    <div class="curve-presets">
      <button data-cp="" class="${a?"":"active"}">Steady</button>
      ${$l.map(v=>`<button data-cp="${v.id}" class="${a?.preset===v.id?"active":""}">${v.name}</button>`).join("")}
      ${a?`<button data-custom disabled class="${$l.some(v=>v.id===a.preset)?"":"active"}" title="Drag the points on the graph">Custom</button>`:""}
    </div>
    ${a?`<div class="curve-span">
        <label class="check"><input type="radio" name="cspan" value="clip" ${a.span==="cycle"?"":"checked"}> Over the whole effect</label>
        <label class="check"><input type="radio" name="cspan" value="cycle" ${a.span==="cycle"?"checked":""}> Every cycle (${r})</label>
      </div>
      <canvas class="curve-graph" height="${Jp}"></canvas>
      <p class="hint">Drag the points. Click to add one (up to ${Gl}), double-click one to remove it.
        Needs the updated controller firmware ("curves"); older firmware plays it steady.</p>`:""}`,i.querySelectorAll("[data-cp]").forEach(v=>v.onclick=()=>n(()=>{let E=$l.find(_=>_.id===v.dataset.cp);t.curve=E?{preset:E.id,span:t.curve?.span??"clip",points:E.points.map(_=>[..._])}:null},!0)),i.querySelectorAll("input[name=cspan]").forEach(v=>v.onchange=()=>n(()=>{t.curve&&(t.curve.span=v.value==="cycle"?"cycle":"clip")}));let o=i.querySelector("canvas");if(!o||!t.curve)return;let l=o.getContext("2d"),c=()=>t.curve.points,h=()=>o.clientHeight||Jp,f=()=>{let v=Math.max(120,o.clientWidth||260),E=h(),_=window.devicePixelRatio||1;return(o.width!==Math.round(v*_)||o.height!==Math.round(E*_))&&(o.width=Math.round(v*_),o.height=Math.round(E*_)),l.setTransform(_,0,0,_,0,0),v},u=(v,E)=>vn+v*(E-2*vn),d=v=>vn+(1-v)*(h()-2*vn),g=-1,y=()=>{let v=f(),E=h();l.clearRect(0,0,v,E),l.fillStyle="#0b1220",l.fillRect(0,0,v,E),l.strokeStyle="#1f2937",l.lineWidth=1;for(let w of[0,.25,.5,.75,1])l.beginPath(),l.moveTo(u(w,v),vn),l.lineTo(u(w,v),E-vn),l.stroke(),l.beginPath(),l.moveTo(vn,d(w)),l.lineTo(v-vn,d(w)),l.stroke();let _=c();l.beginPath(),l.moveTo(u(0,v),d(0));for(let w=0;w<=100;w++)l.lineTo(u(w/100,v),d(ur(_,w/100)));l.lineTo(u(1,v),d(0)),l.closePath(),l.fillStyle="rgba(34,197,94,0.18)",l.fill(),l.beginPath();for(let w=0;w<=100;w++){let P=u(w/100,v),T=d(ur(_,w/100));w?l.lineTo(P,T):l.moveTo(P,T)}l.strokeStyle="#22c55e",l.lineWidth=2,l.stroke(),_.forEach(([w,P],T)=>{l.beginPath(),l.arc(u(w,v),d(P),T===g?6:4.5,0,Math.PI*2),l.fillStyle=T===g?"#fff":"#22c55e",l.fill(),l.strokeStyle="#0b1220",l.lineWidth=1.5,l.stroke()})},m=v=>{let E=o.getBoundingClientRect(),_=o.clientWidth,w=v.clientX-E.left-o.clientLeft,P=v.clientY-E.top-o.clientTop,T=Math.min(1,Math.max(0,(w-vn)/(_-2*vn))),M=Math.min(1,Math.max(0,1-(P-vn)/(h()-2*vn))),C=c().findIndex(([L,I])=>Math.hypot(u(L,_)-w,d(I)-P)<=bb);return{u:T,l:M,near:C}},p=()=>{t.curve={...au(t.curve),preset:"custom"}},b=()=>{i.querySelectorAll("[data-cp]").forEach(v=>v.classList.remove("active")),i.querySelector("[data-custom]")?.classList.add("active")},x=-1;o.onpointerdown=v=>{let E=m(v);E.near>=0?x=E.near:c().length<Gl&&(n(()=>{let _=c(),w=_.findIndex(([P])=>P>E.u);_.splice(w<0?_.length:w,0,[E.u,E.l]),p(),x=c().findIndex(([P,T])=>P===E.u&&T===E.l)}),b()),x>=0&&o.setPointerCapture(v.pointerId),g=x,y()},o.onpointermove=v=>{let E=m(v);if(x<0){let _=g;g=E.near,o.style.cursor=E.near>=0?"grab":"crosshair",_!==g&&y();return}n(()=>{let _=c(),w=_.length-1,P=x===0?0:x===w?1:Math.min(_[x+1][0],Math.max(_[x-1][0],E.u));_[x]=[P,E.l],t.curve.preset="custom"}),b(),y()},o.onpointerup=o.onpointercancel=()=>{x=-1},o.ondblclick=v=>{let E=m(v),_=c();E.near<=0||E.near>=_.length-1||(n(()=>{_.splice(E.near,1),p()}),g=-1,b(),y())},requestAnimationFrame(y),window.addEventListener("resize",y,{once:!0})}var Mb=[0,0,0,2048,-2048,4096,2048];function Qp(i,t,e="UTC"){if(!i||i.on===!1||!ya(i.fx))return null;let n=ue(i.fx)?.usesView&&i.dirYaw!=null&&i.dirPitch!=null?hn(i.dirYaw,i.dirPitch):null;return{params:{fx:i.fx,pal:i.pal,c1:i.c1,c2:i.c2,scl:i.scl,rate:bs(i.spd),text:i.text,media:i.media,target:i.target,now:t,timeZone:e},mode:0,group:Mb,dir:n,ms:t,zones:null}}function tm(i,t,e=Date.now(),n="UTC"){let s=new Map;for(let[r,a]of pr(i,t)){if(!ya(a.fx))continue;let o=[a.p0,a.fx,a.pal,a.c1,a.c2,a.scl,a.rate,a.mode,a.mode===2?a.group.join():r,String(a.dir),a.text,a.media,a.target].join("|"),l=s.get(o);l||(l={params:{fx:a.fx,pal:a.pal,c1:a.c1,c2:a.c2,scl:a.scl,rate:a.rate,text:a.text,media:a.media,target:a.target,now:e,timeZone:n},mode:a.mode,group:a.group,dir:a.dir,ms:t-a.p0,zones:new Set,level:a.curve?Wl({...a,bri:255},t)/255:1},s.set(o,l)),l.zones.add(r)}return[...s.values()]}function Sb(i){let[t,e,n]=i??[0,0,-4096],s=Math.hypot(t,e,n)||1;t/=s,e/=s,n/=s;let[r,a,o]=Math.abs(e)>3900/4096?[0,0,-1]:[0,1,0],l=e*o-n*a,c=n*r-t*o,h=t*a-e*r,f=Math.hypot(l,c,h)||1;return l/=f,c/=f,h/=f,{right:[l,c,h],up:[c*n-h*e,h*t-l*n,l*e-c*t]}}var ec=class{coords=new Map;layout;pos=[];setLayout(t,e=0){this.layout=t,this.coords.clear();let n=e*Math.PI/180,s=Math.cos(n),r=Math.sin(n),a=new Map(t.controllers.map((o,l)=>[o.id,l]));this.pos=t.controllers.map(o=>new Float32Array(o.geo.length*3).fill(NaN));for(let o of t.placed){let l=a.get(o.controllerID);if(l===void 0||o.index>=t.controllers[l].geo.length)continue;let[c,h,f]=o.yard;this.pos[l].set([c*s-f*r,h,c*r+f*s],o.index*3)}}view(t,e){let n=`${t}|${e??""}`,s=this.coords.get(n);if(!s){let{right:r,up:a}=Sb(e),o=this.pos[t];s=new Float32Array(o.length/3*2);for(let l=0;l<o.length/3;l++){let c=o[l*3],h=o[l*3+1],f=o[l*3+2];s[l*2]=c*r[0]+h*r[1]+f*r[2],s[l*2+1]=c*a[0]+h*a[1]+f*a[2]}this.coords.size>200&&this.coords.clear(),this.coords.set(n,s)}return s}render(t,e){let n=this.layout,s=n?.controllers.length??0,r=new Array(s).fill(null),a=new Array(s).fill(null);if(!n)return{rgb:r,mask:a};for(let o of t){let l=[],c=[];n.controllers.forEach((u,d)=>{if(!u.geo.length||!this.pos[d])return;let g=null;for(let y=0;y<u.geo.length;y++)o.zones&&!o.zones.has(u.geo[y][7])||(g??=this.view(d,o.dir),!Number.isNaN(g[y*2])&&(l.push(d,y),c.push(g[y*2],g[y*2+1])))});let h=l.length/2;if(!h)continue;let f=new Uint8Array(h*3);if(Fp(o.params,o.ms,c,h,f,o.params.media?e(o.params.media):null),o.level!=null&&o.level<1)for(let u=0;u<f.length;u++)f[u]=Math.round(f[u]*o.level);for(let u=0;u<h;u++){let d=l[u*2],g=l[u*2+1],y=n.controllers[d].geo.length,m=r[d]??=new Uint8Array(y*3),p=a[d]??=new Uint8Array(y);m[g*3]=f[u*3],m[g*3+1]=f[u*3+1],m[g*3+2]=f[u*3+2],p[g]=1}}return{rgb:r,mask:a}}};var wb=31,Eb=64,di=i=>i===su||i===or;function Tb(i){i>>>=0;let t=0,e=1<<30;for(;e>i;)e=Math.floor(e/4);for(;e;)i>=t+e?(i-=t+e,t=(t>>>1)+e):t>>>=1,e=Math.floor(e/4);return t>>>0}var cu=(i,t)=>Math.trunc(i/t),em=i=>i>32767?32767:i<-32767?-32767:i;function Ab(i){let t=0,e=0,n=-4096;if(i&&(i[0]||i[1]||i[2])){let g=y=>Math.max(-4096,Math.min(4096,Math.trunc(y)));t=g(i[0]),e=g(i[1]),n=g(i[2])}let s=4096,r=0,a=0;(e>3900||e<-3900)&&(s=0,r=-4096);let o=e*r-n*s>>12,l=n*a-t*r>>12,c=t*s-e*a>>12,h=Tb(o*o+l*l+c*c);h<1&&(h=1),o=cu(o*4096,h),l=cu(l*4096,h),c=cu(c*4096,h);let f=l*n-c*e>>12,u=c*t-o*n>>12,d=o*e-l*t>>12;return{r:[o,l,c],q:[f,u,d]}}function Cb(i,t){let e=em(i[0]*t.r[0]+i[1]*t.r[1]+i[2]*t.r[2]>>12),n=em(i[0]*t.q[0]+i[1]*t.q[1]+i[2]*t.q[2]>>12);return[e,n]}function _a(i,t,e){let n=Ab(e),s=t?new Set(t):null,r=1/0,a=-1/0,o=1/0,l=-1/0;for(let c of i.controllers)for(let h of c.geo){if(h[7]===wb||s&&!s.has(h[7]))continue;let[f,u]=Cb(h,n);f<r&&(r=f),f>a&&(a=f),u<o&&(o=u),u>l&&(l=u)}return r<=a?[r,a,o,l]:null}function ba(i){let t="",e=0,n=!1;for(let s of i??""){let r=s.codePointAt(0);if(r===1&&!t){t="";continue}if(r===10&&!n){t+=`
`,e=0,n=!0;continue}e>=Eb||(t+=r>=32&&r<=126?s:"?",e++)}return t}function Ma(i,t,e){return Math.floor((i??ru(t,e))/1e3)}function nc(i,t,e,n){let s=[],r=new Map,a=new Map,o=h=>[h.p0,h.fx,h.pal,h.c1,h.c2,h.scl,h.rate,h.mode,h.mode===2?h.group.join():h.zone,String(h.dir),h.text,h.target].join("|");for(let h of i){if(!di(h.fx))continue;let f=o(h),u=a.get(f);u||a.set(f,u=new Set),u.add(h.zone)}let l=new Map,c=i.map(h=>{if(!di(h.fx))return null;let f=ba(h.text),u=r.get(f);u===void 0&&(u=s.length,s.push(f),r.set(f,u));let d=o(h);return l.has(d)||l.set(d,_a(t,a.get(d),h.dir)),{text:u+1,box:l.get(d),target:h.fx===or?Ma(h.target,e,n):0}});return{texts:s,seg:c}}var Rb=2*60*1e3,nm="Show this on the real lights: this computer draws every frame and the server sends it to the controllers. While it is on they show only this (no schedules). They go back to normal a few seconds after you turn it off, leave the Shows tab, or leave the editor paused for 2 minutes.",Pb=31,zt=(i,t=document)=>t.querySelector(i),xn=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),hu=new Set,im=new Map,ic=class{constructor(t,e,n,s){this.host=t;this.showId=e;this.pane=n;this.side=s;n.hidden=!1,n.innerHTML=`
      <div class="transport">
        <button id="t-play" title="Play / pause (space)">\u25B6</button>
        <button id="t-stop" title="Back to the start">\u23EE</button>
        <span id="t-time" class="time"></span>
        <button id="t-lights" class="lights" title="${nm}">\u{1F4A1} On the lights</button>
        <span class="spacer"></span>
        <label class="toggle"><input id="t-snap" type="checkbox" checked> Snap to beats</label>
        <label class="toggle"><input id="t-follow" type="checkbox" checked> Follow</label>
        <button id="t-zoomout" title="Zoom out">\u2212</button>
        <button id="t-zoomin" title="Zoom in">+</button>
      </div>
      <div class="tl-body">
        <div class="tl-labels"></div>
        <div class="tl-canvas"></div>
      </div>`,this.timeline=new jl({show:()=>this.show,changed:()=>this.changed(),selected:r=>this.renderInspector(r),seek:r=>this.seek(r),playing:()=>this.playing},zt(".tl-canvas",n)),zt("#t-play",n).onclick=()=>this.toggle(),zt("#t-stop",n).onclick=()=>{this.stop(),this.seek(0)},zt("#t-lights",n).onclick=()=>this.setProjecting(!this.projecting),zt("#t-snap",n).onchange=r=>{this.timeline.snap=r.target.checked},zt("#t-follow",n).onchange=r=>{this.timeline.follow=r.target.checked},zt("#t-zoomin",n).onclick=()=>this.timeline.zoom(1.5),zt("#t-zoomout",n).onclick=()=>this.timeline.zoom(1/1.5),document.addEventListener("keydown",this.keys),this.recompile(),this.renderLabels(),this.renderInspector(null),this.loadMusic(),this.timeline.draw()}timeline;music=new Yl;segments=[];loadedAudio=null;playing=!1;projecting=!1;analysedBpm=null;analysis=null;get show(){return this.host.data().shows.find(e=>e.id===this.showId)??{id:this.showId,name:"",duration:60,beatOffset:0,latencyMs:0,tracks:[]}}get exists(){return this.host.data().shows.some(t=>t.id===this.showId)}lastActive=Date.now();touch(){this.lastActive=Date.now()}setProjecting(t,e){this.projecting=t,this.touch();let n=this.pane.querySelector("#t-lights");n&&(n.classList.toggle("on",t),n.textContent=t?"\u{1F4A1} On the lights \u25CF":"\u{1F4A1} On the lights",t&&(n.title=nm),e&&(n.title=`Couldn't reach the server: ${e}`))}idleOff(){if(this.projecting&&!this.playing&&Date.now()-this.lastActive>Rb){this.setProjecting(!1);let t=this.pane.querySelector("#t-lights");t&&(t.title="Turned off after 2 minutes paused, so the lights went back to their schedule and look. Click to show the editor on the lights again.")}}close(){this.projecting=!1,this.stop(),document.removeEventListener("keydown",this.keys),this.pane.hidden=!0,this.pane.innerHTML="",this.music.ctx.close()}refresh(){if(!this.exists){this.host.closed();return}this.recompile(),this.renderLabels(),this.renderInspector(this.timeline.selection),this.loadMusic(),this.timeline.draw()}keys=t=>{let e=t.target.tagName;e==="INPUT"||e==="SELECT"||e==="TEXTAREA"||(t.code==="Space"&&(t.preventDefault(),this.toggle()),(t.key==="Delete"||t.key==="Backspace")&&this.timeline.selection?.clip&&(t.preventDefault(),this.deleteClip(this.timeline.selection.track,this.timeline.selection.clip)))};recompile(){let t=this.host.data(),e=this.host.layout();this.segments=ql(this.show,t.plants,vi,Pb,e.groupFrame);let n=nc(this.segments,e,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone);this.texts=new Map,this.segments.forEach((s,r)=>{let a=n.seg[r];a&&this.texts.set(s,{...a,str:n.texts[a.text-1]})})}texts=new Map;changed(){this.touch(),this.recompile(),this.host.save()}zonesNow(){let t=Math.round(this.timeline.position*1e3);return[...pr(this.segments,t).values()].map(e=>{let n=this.texts.get(e);return{zone:e.zone,fx:e.fx,pal:e.pal,bri:Wl(e,t),scl:e.scl,rate:e.rate,c1:e.c1,c2:e.c2,mode:e.mode,group:e.group,ms:t-e.p0,dir:e.dir,text:n?{text:n.str,box:n.box,target:n.target}:null}})}onlineNow(){return tm(this.segments,Math.round(this.timeline.position*1e3),Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone).filter(t=>!di(t.params.fx))}tick(){if(this.idleOff(),this.playing){let t=this.music.position;t>=this.show.duration?(this.stop(),this.timeline.setPosition(this.show.duration)):this.timeline.setPosition(Math.max(0,t))}zt("#t-time",this.pane).textContent=`${Jl(this.timeline.position)} / ${Jl(this.show.duration)}`}toggle(){this.touch(),this.playing?this.stop():this.play()}play(){this.music.play(this.timeline.position),this.playing=!0,zt("#t-play",this.pane).textContent="\u275A\u275A"}stop(){this.playing&&(this.timeline.position=Math.max(0,this.music.position)),this.music.stop(),this.playing=!1,this.touch();let t=this.pane.querySelector("#t-play");t&&(t.textContent="\u25B6")}seek(t){this.touch(),t=Math.min(Math.max(0,t),this.show.duration),this.playing&&this.music.play(t),this.timeline.setPosition(t)}async loadMusic(){let t=this.show.audioFile??null;if(t!==this.loadedAudio&&(this.loadedAudio=t,this.timeline.envelope=void 0,this.music.buffer=void 0,this.analysis=null,this.timeline.draw(),!!t)){try{let e=await fetch(`/api/audio/${encodeURIComponent(t)}`);if(!e.ok)throw new Error(`HTTP ${e.status}`);let n=await this.music.load(await e.arrayBuffer()),s=zp(n);this.analysis=s,this.timeline.envelope=s.envelope,this.analysedBpm={bpm:s.bpm,offset:s.beatOffset};let r=this.show,a=!1;Math.abs(r.duration-s.duration)>.01&&(r.duration=s.duration,a=!0),r.bpm==null&&s.bpm&&(r.bpm=s.bpm,r.beatOffset=s.beatOffset,a=!0),a&&this.changed(),this.renderInspector(this.timeline.selection)}catch(e){this.loadedAudio=null,alert(`Couldn't load the music: ${e.message}`)}this.timeline.draw()}}async uploadMusic(t){let e=(t.name.split(".").pop()??"mp3").replace(/[^A-Za-z0-9]/g,"")||"mp3",n=`${Re()}.${e}`,s=await fetch(`/api/audio/${n}`,{method:"PUT",body:t});if(!s.ok){alert(`Upload failed (HTTP ${s.status})`);return}let r=this.show;r.audioFile=n,r.audioName=t.name.replace(/\.[^.]+$/,""),r.bpm=null,r.beatOffset=0,this.changed(),await this.loadMusic()}renderLabels(){let t=zt(".tl-labels",this.pane),e=this.host.data();t.innerHTML=`<div class="tl-label head" style="height:${ze}px">Time</div>
      <div class="tl-label head" style="height:${an}px">${xn(this.show.audioName??"No music")}</div>`,this.show.tracks.forEach(s=>{let r=document.createElement("div");r.className="tl-label track"+(this.timeline.selection?.track===s.id&&!this.timeline.selection.clip?" sel":""),r.style.height=Gn+"px";let a=s.targets.map(h=>e.plants.findIndex(f=>f.id===h)).filter(h=>h>=0),o=s.targets.length===0?"All props":a.length===1?e.plants[a[0]].name:`${a.length} props`,l=a.length===1?this.host.plantColor(a[0]):"#e5e7eb",c=s.targets.length===0||a.length>1;r.innerHTML=`<span class="chip" style="background:${l}"></span>
        <span><b>${xn(o)}</b>${c?`<br><small>${s.together?"as one":"each own"}</small>`:""}</span>
        ${s.muted?'<span title="Muted">\u{1F507}</span>':""}`,r.onclick=()=>this.timeline.select({track:s.id}),t.appendChild(r)});let n=document.createElement("button");n.textContent="+ Track",n.className="add-track",n.onclick=()=>{this.show.tracks.push(ou()),this.changed(),this.renderLabels(),this.timeline.draw()},t.appendChild(n)}renderInspector(t){this.renderLabels(),$n(null);let e=this.show,n=t?e.tracks.find(o=>o.id===t.track):void 0,s=t?.clip?n?.clips.find(o=>o.id===t.clip):void 0;this.side.innerHTML=`
      <div class="show-head"><button id="i-back" class="secondary">\u2190 All shows</button></div>
      <div id="i-body"></div>
      <details id="i-show" ${s||n?"":"open"}><summary>Show settings</summary><div id="i-settings"></div></details>
      <details id="i-ai" ${hu.has(this.showId)?"open":""}><summary>Create with AI</summary><div id="i-ai-body"></div></details>`,zt("#i-back",this.side).onclick=()=>this.host.closed();let r=zt("#i-body",this.side);s&&n?this.clipInspector(r,n,s):n?this.trackInspector(r,n):r.innerHTML=`<p class="hint">Click an empty spot on a track to add a clip. Drag a clip to move it (up or down to another track), drag its right edge to change its length, Delete removes it. Click the ruler to move the playhead; space plays. Scroll sideways with the trackpad (or shift + wheel) and pinch or ctrl + wheel to zoom.</p>
      <p class="hint">Tracks lower in the list win where they overlap.</p>`,this.settingsInspector(zt("#i-settings",this.side));let a=zt("#i-ai",this.side);a.ontoggle=()=>{a.open?(hu.add(this.showId),this.aiInspector(zt("#i-ai-body",this.side))):hu.delete(this.showId)},a.open&&this.aiInspector(zt("#i-ai-body",this.side))}async aiInspector(t){let e=this.showId,n=im.get(e)??{direction:"",note:"",result:null,undo:null,busy:!1,error:""};im.set(e,n);let s={configured:!1,hasPlan:!1};try{s=await(await fetch(`/api/ai/status?show=${encodeURIComponent(e)}`,{credentials:"same-origin"})).json()}catch{t.innerHTML='<p class="hint">Create with AI needs the ESPectacle server.</p>';return}let r=!!this.show.audioFile;t.innerHTML=s.configured?r?`<p class="hint">Claude listens to the music's shape (tempo, sections, loud and quiet parts, big hits), looks at your
           props and plans the show. It replaces this show's tracks; Undo brings them back.</p>
         <label class="field">Direction (optional) <textarea id="ai-dir" rows="3" placeholder="e.g. warm and gentle, big finish; candy cane colours; keep the mega tree on Spiral">${xn(n.direction)}</textarea></label>
         <div class="row"><button id="ai-go" ${n.busy||!this.analysis?"disabled":""}>${n.busy?"Claude is planning\u2026":"Create show"}</button>
           ${n.undo?'<button id="ai-undo" class="secondary">Undo</button>':""}</div>
         ${this.analysis?"":'<p class="hint">Loading the music\u2026</p>'}
         ${n.busy?'<p class="hint">This usually takes under a minute.</p>':""}
         ${n.error?`<p class="hint warn">${xn(n.error)}</p>`:""}
         ${n.result?`<p class="hint"><b>Claude:</b> ${xn(n.result.notes||"Done.")}</p>
           ${n.result.warnings.length?`<p class="hint">Skipped: ${xn(n.result.warnings.slice(0,5).join("; "))}</p>`:""}`:""}
         ${s.hasPlan?`<label class="field">Change it <textarea id="ai-note" rows="2" placeholder="e.g. less flashing in the verses; more red in the last chorus">${xn(n.note)}</textarea></label>
           <div class="row"><button id="ai-change" ${n.busy||!this.analysis?"disabled":""}>Change the show</button></div>`:""}`:'<p class="hint">Choose the music first (Show settings \u2192 Choose music): Claude lights the show to it.</p>':'<p class="hint">Add an Anthropic API key in <b>Settings \u2192 AI</b> first.</p>';let a=t.querySelector("#ai-dir");a&&(a.oninput=()=>{n.direction=a.value});let o=t.querySelector("#ai-note");o&&(o.oninput=()=>{n.note=o.value});let l=async c=>{let h=this.analysis;if(!h)return;let f=this.show;if(!c&&f.tracks.some(y=>y.clips.length)&&!n.undo&&!confirm("Replace this show's tracks with Claude's? (Undo brings them back.)"))return;let u=f.bpm??h.bpm,d=f.bpm?f.beatOffset:h.beatOffset,g=Gp(h.envelope,100,h.duration,u,d);n.busy=!0,n.error="",this.aiInspector(t);try{let y=await fetch("/api/ai/show",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({showId:e,song:g,direction:n.direction,note:c?n.note:void 0})}),m=await y.json().catch(()=>({}));if(!y.ok)throw new Error(m.error??`HTTP ${y.status}`);let p=this.show;n.undo||(n.undo=structuredClone(p.tracks)),p.tracks=m.tracks,p.bpm==null&&g.bpm&&(p.bpm=g.bpm,p.beatOffset=g.beatOffset),n.result={notes:m.notes??"",warnings:m.warnings??[],model:m.model??""},c&&(n.note=""),this.changed(),this.timeline.draw()}catch(y){n.error=y.message}finally{n.busy=!1,this.exists&&this.renderInspector(this.timeline.selection)}};t.querySelector("#ai-go")?.addEventListener("click",()=>{l(!1)}),t.querySelector("#ai-change")?.addEventListener("click",()=>{l(!0)}),t.querySelector("#ai-undo")?.addEventListener("click",()=>{n.undo&&(this.show.tracks=n.undo,n.undo=null,n.result=null,this.changed(),this.timeline.draw(),this.renderInspector(null))})}clipInspector(t,e,n){t.innerHTML=`<div id="c-look"></div><div id="c-curve"></div>
      <h2>Timing</h2>
      <div class="row"><label class="field">Start (s) <input id="c-start" type="number" step="0.05" min="0" value="${n.start.toFixed(2)}"></label>
      <label class="field">Length (s) <input id="c-dur" type="number" step="0.05" min="0.1" value="${n.duration.toFixed(2)}"></label></div>
      <div class="row"><button id="c-dup">Duplicate</button><button id="c-play">Play from here</button><button id="c-del" class="danger">Delete</button></div>`;let s=(a,o=!1)=>{a(),this.timeline.template={fx:n.fx,pal:n.pal,bri:n.bri,scl:n.scl,c1:n.c1,c2:n.c2,beats:n.beats,seconds:n.seconds,dirYaw:n.dirYaw??null,dirPitch:n.dirPitch??null,text:n.text??null,media:n.media??null,target:n.target??null},this.changed(),this.timeline.draw(),o&&this.renderInspector(this.timeline.selection)};tc(zt("#c-look",t),n,{bpm:this.show.bpm,edit:s}),Kp(zt("#c-curve",t),n,this.show.bpm,s);let r=(a,o)=>{let l=t.querySelector(a);l&&(l.oninput=()=>s(()=>o(Number(l.value))))};r("#c-start",a=>{a>=0&&(n.start=a)}),r("#c-dur",a=>{a>0&&(n.duration=a)}),zt("#c-dup",t).onclick=()=>{let a={...n,id:Re(),start:n.start+n.duration,curve:n.curve?structuredClone(n.curve):null};e.clips.push(a),e.clips.sort((o,l)=>o.start-l.start),this.changed(),this.timeline.select({track:e.id,clip:a.id})},zt("#c-play",t).onclick=()=>{this.seek(n.start),this.playing||this.play()},zt("#c-del",t).onclick=()=>this.deleteClip(e.id,n.id)}deleteClip(t,e){let n=this.show.tracks.find(s=>s.id===t);n&&(n.clips=n.clips.filter(s=>s.id!==e),this.changed(),this.timeline.select({track:t}))}trackInspector(t,e){let n=this.host.data(),s=this.show.tracks.indexOf(e);t.innerHTML=`
      <h2>Plays on</h2>
      <label class="check"><input type="checkbox" data-all ${e.targets.length===0?"checked":""}> All props</label>
      ${n.plants.map((o,l)=>`<label class="check"><input type="checkbox" data-plant="${o.id}" ${e.targets.includes(o.id)?"checked":""}>
        <span class="chip" style="background:${this.host.plantColor(l)}"></span>${xn(o.name)}</label>`).join("")}
      <h2>Animate</h2>
      <label class="check"><input type="radio" name="tog" value="0" ${e.together?"":"checked"}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog" value="1" ${e.together?"checked":""}> All as one prop</label>
      <p class="hint">${e.together?"The props are treated as one big prop: spirals wind round the whole group, sweeps cross it.":"Every prop runs the effect by itself, fitted to its own size."}</p>
      <label class="check"><input type="checkbox" id="t-mute" ${e.muted?"checked":""}> Mute</label>
      <div class="row">
        <button id="t-up" ${s===0?"disabled":""}>Move up</button>
        <button id="t-down" ${s===this.show.tracks.length-1?"disabled":""}>Move down</button>
        <button id="t-del" class="danger">Delete track</button>
      </div>`;let r=o=>{o(),this.changed(),this.renderInspector(this.timeline.selection),this.timeline.draw()};zt("[data-all]",t).onchange=()=>r(()=>{e.targets=[]}),t.querySelectorAll("[data-plant]").forEach(o=>o.onchange=()=>r(()=>{let l=o.dataset.plant;e.targets=o.checked?[...e.targets,l]:e.targets.filter(c=>c!==l)})),t.querySelectorAll("[name=tog]").forEach(o=>o.onchange=()=>r(()=>{e.together=o.value==="1"})),zt("#t-mute",t).onchange=o=>r(()=>{e.muted=o.target.checked});let a=o=>r(()=>{let l=this.show.tracks;[l[s],l[s+o]]=[l[s+o],l[s]]});zt("#t-up",t).onclick=()=>a(-1),zt("#t-down",t).onclick=()=>a(1),zt("#t-del",t).onclick=()=>{e.clips.length&&!confirm(`Delete this track and its ${e.clips.length} clips?`)||(this.show.tracks.splice(s,1),this.changed(),this.timeline.select(null))}}settingsInspector(t){let e=this.show;t.innerHTML=`
      <label class="field">Name <input id="s-name" type="text" value="${xn(e.name)}"></label>
      <label class="field">Music <span class="hint">${xn(e.audioName??"None")}</span></label>
      <input id="s-file" type="file" accept="audio/*,.mp3,.m4a,.wav,.aiff" hidden>
      <div class="row"><button id="s-choose">${e.audioFile?"Replace music\u2026":"Choose music\u2026"}</button></div>
      ${e.audioFile?"":`<label class="field">Length (s) <input id="s-len" type="number" min="5" step="5" value="${Math.round(e.duration)}"></label>`}
      <h2>Beat grid</h2>
      <div class="row"><label class="field">Tempo (BPM) <input id="s-bpm" type="number" min="0" step="0.1" value="${e.bpm??""}"></label>
      <label class="field">First beat (s) <input id="s-off" type="number" step="0.01" value="${e.beatOffset.toFixed(2)}"></label></div>
      <div class="row"><button id="s-half">Half</button><button id="s-double">Double</button><button id="s-detect" ${this.analysedBpm?.bpm?"":"disabled"}>Detect</button><button id="s-here">Beat at playhead</button></div>
      <label class="slider">Lights delay: <span id="s-latv">${Math.round(e.latencyMs)}</span> ms <input id="s-lat" type="range" min="-500" max="500" step="10" value="${e.latencyMs}"></label>
      <p class="hint">Lights delay is used when the show plays on the real lights from the app.</p>
      <h2>Playing</h2>
      <label class="check"><input id="s-stream" type="checkbox" ${e.stream?"checked":""}> Stream every frame from the server</label>
      <p class="hint">When the server plays it (schedules, Home Assistant), it draws every frame itself and streams it to the
        controllers, like \u201COn the lights\u201D, instead of loading the show onto them. No limit on the show's size and the same
        on every controller's firmware, but it needs the server running and a steady WiFi for the whole show. Videos play
        either way.</p>`;let n=(o,l=!1)=>{o(),this.changed(),this.timeline.draw(),l&&this.renderInspector(this.timeline.selection)};zt("#s-name",t).onchange=o=>n(()=>{e.name=o.target.value||"Show"});let s=zt("#s-file",t);zt("#s-choose",t).onclick=()=>s.click(),s.onchange=()=>{s.files?.[0]&&this.uploadMusic(s.files[0])};let r=t.querySelector("#s-len");r&&(r.onchange=()=>n(()=>{e.duration=Math.max(5,Number(r.value))})),zt("#s-bpm",t).onchange=o=>n(()=>{let l=Number(o.target.value);e.bpm=l>0?l:null}),zt("#s-off",t).onchange=o=>n(()=>{e.beatOffset=Number(o.target.value)||0}),zt("#s-half",t).onclick=()=>n(()=>{e.bpm&&(e.bpm/=2)},!0),zt("#s-double",t).onclick=()=>n(()=>{e.bpm&&(e.bpm*=2)},!0),zt("#s-detect",t).onclick=()=>n(()=>{this.analysedBpm?.bpm&&(e.bpm=this.analysedBpm.bpm,e.beatOffset=this.analysedBpm.offset)},!0),zt("#s-here",t).onclick=()=>n(()=>{let o=this.timeline.position;e.beatOffset=e.bpm?o%(60/e.bpm):o},!0),zt("#s-stream",t).onchange=o=>n(()=>{e.stream=o.target.checked});let a=zt("#s-lat",t);a.oninput=()=>{zt("#s-latv",t).textContent=a.value},a.onchange=()=>n(()=>{e.latencyMs=Number(a.value)})}};function uu(i,t,e,n){let s=t.shows;i.innerHTML=`<div class="show-list">${s.map(r=>{let a=r.tracks.reduce((o,l)=>o+l.clips.length,0);return`<div class="show-item" data-id="${r.id}"><div><b>${xn(r.name)}</b><br><small>${xn(r.audioName??"No music")} \xB7 ${a} clip${a===1?"":"s"}${r.bpm?` \xB7 ${Math.round(r.bpm)} BPM`:""}</small></div>
      <button data-del="${r.id}" class="secondary" title="Delete show">\u2715</button></div>`}).join("")}</div><button id="new-show">+ New show</button>
  <p class="hint">Shows made here appear in the app (and the other way round). Play them on the real lights from the app.</p>`,i.querySelectorAll(".show-item").forEach(r=>r.onclick=a=>{a.target.dataset.del||e(r.dataset.id)}),i.querySelectorAll("[data-del]").forEach(r=>r.onclick=()=>{let a=s.find(o=>o.id===r.dataset.del);!a||!confirm(`Delete the show "${a.name}"?`)||(t.shows=s.filter(o=>o!==a),n(),uu(i,t,e,n))}),zt("#new-show",i).onclick=()=>{let r=Hp({id:Re(),name:`Show ${s.length+1}`,tracks:[ou()]});t.shows=[...s,r],n(),e(r.id)}}var Lb=[...jn,...Da.filter(i=>i.textFx)],sm=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),rm=i=>`#${(i&16777215).toString(16).padStart(6,"0")}`,ps=null,Sa=null,Ib=new Set;async function om(){try{let i=await fetch("/api/props/looks",{credentials:"same-origin"});ps=i.ok?await i.json():null}catch{ps=null}}function Db(){return ps?.looks??{}}async function wa(){await om();for(let i of Ib)i()}setInterval(()=>{document.hidden||wa()},15e3);wa();async function am(i,t){let e=await fetch("/api/props/look",{method:"PUT",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify({prop:i,look:t})});if(!e.ok)throw new Error((await e.json().catch(()=>({}))).error??`${e.status}`);await wa()}function sc(i,t){if(!ps&&!Sa&&(Sa=om().finally(()=>{Sa=null})),Sa){Sa.then(()=>sc(i,t));return}if(!ps){i.innerHTML="";return}if(!(t.id in ps.own)){i.innerHTML='<h3>Own look</h3><p class="hint">Only the first 30 props, once they have LEDs mapped, can have their own look.</p>';return}let e=ps.looks[t.id]??null,n=e?{...e}:{on:!0,fx:202,pal:1,bri:255,spd:96,scl:128,c1:16777215,c2:40960,fixed:!0,text:null,target:null},s=ue(n.fx)??jn[0],r=lr(n.text,!!s.usesTarget);i.innerHTML=`<h3>Own look</h3>
    <label class="check"><input type="checkbox" data-own ${e?"checked":""}> Always show its own look</label>
    <p class="hint">When no show is running, this prop shows the look below whatever the main look is. Shows still take
      over every prop; it comes back when they end. Marquee and Countdown need the updated controller firmware.</p>
    <div data-body ${e?"":"hidden"}>
      <div class="grid2">
        <label class="field">Effect <select data-k="fx">${Lb.map(u=>`<option value="${u.id}" ${u.id===n.fx?"selected":""}>${u.name}</option>`).join("")}</select></label>
        ${s.usesPalette?`<label class="field">Palette <select data-k="pal">${un.map(u=>`<option value="${u.id}" ${u.id===n.pal?"selected":""}>${u.name}</option>`).join("")}</select></label>`:""}
        ${s.usesColor1||s.usesPalette&&n.pal===0||s.textFx?`<label class="field">Colour 1 <input data-k="c1" type="color" value="${rm(n.c1)}"></label>`:""}
        ${s.usesColor2||s.usesPalette&&n.pal===0?`<label class="field">Colour 2 <input data-k="c2" type="color" value="${rm(n.c2)}"></label>`:""}
      </div>
      <label class="slider">Brightness <input data-k="bri" type="range" min="1" max="255" value="${n.bri}"></label>
      <label class="slider">Speed <input data-k="spd" type="range" min="0" max="255" value="${n.spd}"></label>
      <label class="slider">${s.scaleLabel??"Scale"} <input data-k="scl" type="range" min="0" max="255" value="${n.scl}"></label>
      ${s.usesTarget?`<label class="field">While counting <input data-t="during" maxlength="64" value="${sm(r.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
        <p class="hint">%d days \xB7 %D \u201C24 days\u201D (the clock on the last day) \xB7 %h, %m, %s hours, minutes, seconds \xB7 %t 05:12:09</p>`:""}
      ${s.usesText?`<label class="field">${s.usesTarget?"When it gets there, show":"Text"} <input data-t="after" maxlength="64" value="${sm(r.after)}" placeholder="${s.usesTarget?"MERRY CHRISTMAS":"Merry Christmas"}"></label>
        <label class="field">Font <select data-t="font"><option value="0">Bold</option><option value="1" ${r.font?"selected":""}>Thin</option></select></label>`:""}
      ${s.usesTarget?`<label class="field">Count down to <input data-target type="datetime-local" value="${n.target?mr(n.target):""}"></label><p class="hint">Empty: Christmas Day.</p>`:""}
      <p class="hint" data-status></p>
    </div>`;let a=u=>i.querySelector(u),o=a("[data-status]"),l,c=(u=!1)=>{clearTimeout(l),l=setTimeout(async()=>{try{await am(t.id,n),o&&(o.textContent=""),u&&sc(i,t)}catch(d){o&&(o.textContent=`Couldn't save: ${d.message}`)}},u?0:300)};a("[data-own]").onchange=async u=>{let d=u.target.checked;a("[data-body]").hidden=!d;try{await am(t.id,d?{...n,fixed:!0}:null)}catch(g){alert(`Couldn't save: ${g.message}`)}},i.querySelectorAll("[data-k]").forEach(u=>{u.oninput=u.onchange=()=>{let d=u.dataset.k;n[d]=u.type==="color"?parseInt(u.value.slice(1),16):Number(u.value),n.fixed=!0,c(d==="fx"||d==="pal")}});let h=()=>{n.text=cr(Number(a('[data-t="font"]')?.value??0),a('[data-t="during"]')?.value??"",a('[data-t="after"]')?.value??"",!!s.usesTarget)||null,c()};i.querySelectorAll("[data-t]").forEach(u=>{u.oninput=u.onchange=h});let f=a("[data-target]");f&&(f.onchange=()=>{n.target=gr(f.value),c()})}function lm(i,t,e,n){let s=Db(),r=[];return i.plants.forEach((a,o)=>{let l=s[a.id];if(!l||o>=30||!tn(i,a))return;let c=vi(o),h=l.on?Math.round(255*Math.pow(Math.min(Math.max(l.bri,0),255)/255,1/2.2)):0;r.push({zone:c,fx:l.fx,pal:l.pal,bri:h,scl:l.scl,rate:bs(l.spd),c1:l.c1,c2:l.c2,mode:0,group:[0,0,0,2048,-2048,4096,2048],ms:e,dir:null,text:di(l.fx)?{text:ba(l.text),box:_a(t,[c],null),target:l.fx===202?Ma(l.target,e,n):0}:null})}),r}var cm=i=>i===0?"straight ahead":`${Math.abs(i)}\xB0 ${i>0?"right":"left"}`,Je=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Oi=new Set;function du(i,t){let e=t.data(),n=()=>du(i,t);i.innerHTML=`
    <details class="plant yard" ${Oi.has("yard")?"open":""}>
      <summary class="title"><span class="name">Yard</span><span class="sub" data-front-sum>street ${cm(e.yard?.front??0)}</span></summary>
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
      ${["panel","grid","cone","polyline","circle","arch","rings"].map(c=>`<button data-add="${c}">${Ms[c]}</button>`).join("")}
      <button data-add="scan" title="A prop you'll scan with the iPhone or Android app">Prop to scan</button>
    </div>
    <p class="hint">Scan props with the iPhone app, or on Android with the
      <a href="https://github.com/spinbot/espectacle/blob/main/android/README.md" target="_blank" rel="noopener">ESPectacle scanner</a>
      (connect it to <code>${Je(location.host)}</code>). Add the prop and wire it here first.</p>
    <div id="plant-list"></div>`;let s=i.querySelector("details.yard");s.ontoggle=()=>{s.open?Oi.add("yard"):Oi.delete("yard")};let r=i.querySelector("[data-front]"),a=i.querySelector("[data-front-num]"),o=c=>{c=Math.round((c+540)%360-180),e.yard={...e.yard??{},front:c},r.value=a.value=String(c),i.querySelector("[data-front-sum]").textContent=`street ${cm(c)}`,t.changed()};r.oninput=()=>o(Number(r.value)),a.onchange=()=>{Number.isFinite(Number(a.value))&&o(Number(a.value))},i.querySelectorAll("[data-nudge]").forEach(c=>c.onclick=()=>o((e.yard?.front??0)+Number(c.dataset.nudge))),i.querySelector("[data-look-street]").onclick=()=>t.lookFromStreet(),i.querySelectorAll("[data-add]").forEach(c=>c.onclick=()=>{let h=c.dataset.add,f={id:Re(),name:h==="scan"?`Prop ${e.plants.length+1}`:`${Ms[h].split(" ")[0]} ${e.plants.length+1}`,x:0,y:0,z:0,rotation:0,map:null};h!=="scan"&&(f.shape=In(h),f.map=Wi(f.shape),f.parts=[]),e.plants.push(f),Oi.add(f.id),t.changed(),n()});let l=i.querySelector("#plant-list");e.plants.forEach((c,h)=>l.appendChild(Ub(c,h,t,n))),e.plants.length||(l.innerHTML='<p class="hint">No props yet. Add a prop to scan (then scan it with the iPhone or Android app), or a drawn shape above.</p>')}function Ub(i,t,e,n){let s=e.data(),r=document.createElement("details");r.className="plant",r.open=Oi.has(i.id),r.ontoggle=()=>{r.open?Oi.add(i.id):Oi.delete(i.id)};let a=()=>{let m=_s(s,i),p=i.map?.leds.length??0;return tn(s,i)?`${p} LEDs`:i.shape?m?`<span class="warn">wired ${m}, shape ${p}</span>`:'<span class="warn">not wired</span>':i.map?`<span class="warn">wired ${m}, scan ${p}</span>`:m?"not scanned":"no LEDs"};r.innerHTML=`<summary class="title"><span class="chip" style="background:${e.plantColor(t)}"></span>
      <span class="name">${Je(i.name)}</span><span class="sub" data-summary>${i.shape?Ms[i.shape.kind]+" \xB7 ":""}${a()}</span></summary>
    <label class="field">Name <input data-name value="${Je(i.name)}"></label>
    <div class="grid" data-pos></div>
    <div data-shape></div>
    <div data-wiring></div>
    <div data-ledit-wrap></div>
    <div data-ownlook></div>
    <div data-from-backup></div>
    <div class="row actions"><button data-clone>Clone</button>
      <label class="button-like" title="Put back this prop's scan or shape from a backup file, leaving everything else as it is">Restore 3D from a backup\u2026<input type="file" accept=".gz,.tgz,application/gzip" data-backup3d hidden></label>
      <button data-delete class="danger">Delete</button></div>`;let o=()=>{},l=()=>{e.changed();let m=r.querySelector("[data-summary]");m.innerHTML=`${i.shape?Ms[i.shape.kind]+" \xB7 ":""}${a()}`,o()},c=r.querySelector("[data-name]");c.oninput=()=>{i.name=c.value,r.querySelector(".name").textContent=i.name,e.changed()};let h=r.querySelector("[data-pos]");for(let[m,p,b]of[["x","X (m)",.05],["y","Y (m)",.05],["z","Z (m)",.05],["rotation","Turn (\xB0)",5]]){let x=document.createElement("label");x.textContent=p;let v=document.createElement("input");v.type="number",v.step=String(b),v.value=String(Math.round(i[m]*100)/100),v.oninput=()=>{let E=Number(v.value);Number.isFinite(E)&&(i[m]=E,e.changed())},x.appendChild(v),h.appendChild(x)}i.shape&&dm(r.querySelector("[data-shape]"),i,()=>{i.map=Wi(i.shape),l()});let f=r.querySelector("[data-wiring]"),u=()=>{let m=Zn(s,i),p=!!i.parts?.length||i.parts!=null&&!m.length||!!i.shape;if(f.innerHTML="<h3>Wiring</h3>",p){let b=i.parts??(i.parts=[]),x=b.map((v,E)=>{let _=s.controllers.find(w=>w.id===v.controller);return`<div class="part" data-k="${E}">
          <select data-f="controller">${s.controllers.map(w=>`<option value="${Je(w.id)}" ${w.id===v.controller?"selected":""}>${Je(w.name)}</option>`).join("")}</select>
          <select data-f="string">${(_?.strings??[]).map((w,P)=>`<option value="${P}" ${P===v.string?"selected":""}>String ${P+1} (${w.count})</option>`).join("")}</select>
          <label>From LED <input data-f="start" type="number" min="1" value="${v.start+1}"></label>
          <label>Count <input data-f="count" type="number" min="1" value="${v.count}"></label>
          <button data-remove title="Remove this range">\u2715</button></div>`}).join("");f.innerHTML+=`<div class="parts">${x}</div>
        <div class="row"><button data-add-part>+ LED range</button></div>
        <p class="hint" data-wstatus></p>
        <p class="hint">LEDs are numbered from 1 along each string. Ranges run one after another, in this order.${i.shape?"":" A scan follows its LEDs: rewire freely (other controllers, strings or ranges) as long as the same LEDs stay in the same order."}</p>`,f.querySelectorAll(".part").forEach(v=>{let E=b[Number(v.dataset.k)];v.querySelectorAll("[data-f]").forEach(_=>{_.onchange=_.oninput=()=>{let w=_.dataset.f;if(w==="controller"){E.controller=_.value,E.string=0,l(),u();return}let P=Math.max(0,Math.round(Number(_.value)));Number.isFinite(P)&&(w==="start"?E.start=Math.max(0,P-1):w==="string"?E.string=P:E.count=Math.max(1,P),l())}}),v.querySelector("[data-remove]").onclick=()=>{b.splice(b.indexOf(E),1),l(),u()}}),f.querySelector("[data-add-part]").onclick=()=>{b.push(hm(s,i)),l(),u()}}else{let b=new Map(s.plants.map(v=>[v.id,v.name])),x=s.controllers.flatMap(v=>v.strings.map((E,_)=>({c:v,s:E,si:_})));f.innerHTML+=`<p class="hint">Tick the strings on this prop. A string belongs to one prop; to share one between props, use LED ranges.</p>
        <div class="string-pick">${x.map(({c:v,s:E,si:_})=>{let w=E.plantID&&E.plantID!==i.id?b.get(E.plantID):null;return`<label class="check"><input type="checkbox" data-str="${Je(v.id)}#${_}" ${E.plantID===i.id?"checked":""}>
            <span>${Je(v.name)} \xB7 string ${_+1} \xB7 ${E.count} LEDs <span class="sub">GPIO ${E.pin}${w?` \xB7 on ${Je(w)}`:""}</span></span></label>`}).join("")||'<p class="hint">No controllers yet: add them on the Devices tab.</p>'}</div>
        <button data-to-parts>Use LED ranges</button>
        <p class="hint" data-wstatus></p>`,f.querySelectorAll("[data-str]").forEach(v=>v.onchange=()=>{let[E,_]=v.dataset.str.split("#"),w=s.controllers.find(P=>P.id===E)?.strings[Number(_)];if(w){if(v.checked&&w.plantID&&w.plantID!==i.id&&!confirm(`That string is on ${b.get(w.plantID)??"another prop"}. Move it to ${i.name}?`)){v.checked=!1;return}w.plantID=v.checked?i.id:null,e.changed(),n()}}),f.querySelector("[data-to-parts]").onclick=()=>{i.parts=m.map(v=>({controller:v.controller.id,string:v.stringIndex,start:0,count:v.count})),i.parts.length||i.parts.push(hm(s,i)),l(),u()}}o=()=>{let b=f.querySelector("[data-wstatus]");if(!b)return;let x=_s(s,i),v=i.map?.leds.length??0,E=Nb(s,i),_=[];i.map&&x!==v?_.push(`<span class="warn">It's wired to ${x} LEDs but the ${i.shape?"shape":i.map.portable?"copied shape":"scan"} has ${v}.</span>`):x&&_.push(`${x} LEDs.`),E.length&&_.push(`<span class="warn">Shares LEDs with ${E.map(Je).join(", ")}.</span>`),b.innerHTML=_.join(" ");let w=(T,M,C)=>{let L=document.createElement("button");L.textContent=T,L.title=M,L.onclick=()=>{C(),l(),u()},b.append(" ",L)};if(i.map&&!i.shape&&x>0&&x!==v){let T=Math.abs(x-v);x<v?(w(`Use the first ${x}`,`Keep the positions of scanned LEDs 1\u2013${x} (the strip was shortened at its far end)`,()=>{i.map=Tr(i.map,x,!0)}),w(`Use the last ${x}`,`Keep the positions of scanned LEDs ${v-x+1}\u2013${v} (the strip was shortened where the data comes in)`,()=>{i.map=Tr(i.map,x,!1)})):(w(`Add ${T} at the end`,`LEDs were added at the far end; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=Tr(i.map,x,!0)}),w(`Add ${T} at the start`,`LEDs were added where the data comes in; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=Tr(i.map,x,!1)}))}if(i.map&&!i.shape&&!i.map.portable&&x===v&&x>1&&w("Reverse LED order","The data now goes in at the other end of the same LEDs",()=>{i.map=Zu(i.map)}),i.map&&x!==v&&(i.parts?.length??0)>0){let T=document.createElement("button");T.textContent=`Make the last range fit (${v} LEDs)`,T.onclick=()=>{let M=i.parts[i.parts.length-1];M.count=Math.max(1,M.count+v-x),l(),u()},b.append(" ",T)}},o()};u();let d=r.querySelector("[data-ledit-wrap]");(()=>{if(i.shape||!tn(s,i)){d.innerHTML="";return}d.innerHTML=`<h3>LED positions</h3><div data-ledit></div>
      <button data-ledit-start>Fine-tune LED positions\u2026</button>`;let m=d.querySelector("[data-ledit-start]");m.onclick=()=>{m.hidden=!0,e.editLEDs(i,d.querySelector("[data-ledit]"),()=>{m.hidden=!1})}})(),sc(r.querySelector("[data-ownlook]"),i);let y=r.querySelector("[data-from-backup]");return r.querySelector("[data-backup3d]").onchange=async m=>{let p=m.target,b=p.files?.[0];if(p.value="",!b)return;y.innerHTML='<p class="hint">Reading the backup\u2026</p>';let x,v;try{let M=await fetch("/api/backup/props",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/gzip"},body:b}),C=await M.json().catch(()=>({}));if(!M.ok)throw new Error(C.error??`HTTP ${M.status}`);x=C.props.filter(L=>L.map?.leds?.length),v=C.updated??null}catch(M){y.innerHTML=`<p class="hint warn">Couldn't read it: ${Je(M.message)}</p>`;return}if(!x.length){y.innerHTML='<p class="hint warn">No prop in that backup has a scan or shape.</p>';return}let E=x.find(M=>M.id===i.id)??x.find(M=>M.name.trim().toLowerCase()===i.name.trim().toLowerCase())??x[0],_=M=>new Date((M.map.date+978307200)*1e3).toLocaleDateString(),w=M=>M.shape?Ms[M.shape.kind]:M.map.portable?"copied shape":"scan";y.innerHTML=`<h3>Restore 3D from a backup</h3>
      <p class="hint">From ${Je(b.name)}${v?` (saved ${Je(new Date(v).toLocaleString())})`:""}. Only this prop's LED positions change; its wiring and everything else stay as they are.</p>
      <label class="field">Take the 3D of <select data-bp>${x.map(M=>`<option value="${Je(M.id)}" ${M===E?"selected":""}>${Je(M.name)} \xB7 ${w(M)} \xB7 ${M.map.leds.length} LEDs \xB7 ${_(M)}</option>`).join("")}</select></label>
      <label class="check"><input type="checkbox" data-bp-pos> Also its place in the yard (X, Y, Z and turn)</label>
      <p class="hint" data-bp-note></p>
      <div class="row"><button data-bp-go>Restore</button><button data-bp-cancel>Cancel</button></div>`;let P=y.querySelector("[data-bp]"),T=()=>{let M=x.find(I=>I.id===P.value),C=_s(s,i),L=M.map.leds.length;y.querySelector("[data-bp-note]").innerHTML=C&&C!==L?`<span class="warn">This prop is wired to ${C} LEDs and that ${w(M)} has ${L}.</span> You can fix it afterwards under Wiring.`:""};P.onchange=T,T(),y.querySelector("[data-bp-cancel]").onclick=()=>{y.innerHTML=""},y.querySelector("[data-bp-go]").onclick=()=>{let M=x.find(C=>C.id===P.value);confirm(`Replace ${i.name}'s LED positions with the ${w(M)} of ${M.name} from the backup?`)&&(i.map=JSON.parse(JSON.stringify(M.map)),i.shape=M.shape?JSON.parse(JSON.stringify(M.shape)):null,y.querySelector("[data-bp-pos]").checked&&(i.x=M.x,i.y=M.y,i.z=M.z,i.rotation=M.rotation),e.changed(),n())}},r.querySelector("[data-clone]").onclick=()=>{let m=JSON.parse(JSON.stringify(i));m.id=Re(),m.name=`${i.name} copy`,m.x=i.x+.5,m.parts=[],m.map&&(m.map.portable=!0),s.plants.splice(t+1,0,m),Oi.add(m.id),e.changed(),n()},r.querySelector("[data-delete]").onclick=()=>{if(confirm(`Delete ${i.name}?`)){s.plants.splice(s.plants.indexOf(i),1);for(let m of s.controllers)for(let p of m.strings)p.plantID===i.id&&(p.plantID=null);e.changed(),n()}},r}function hm(i,t){let e=Rc(i),n=Math.max(1,(t.map?.leds.length??0)-_s(i,t))||50;for(let r of i.controllers){let a=e.get(r.id),o=0;for(let l=0;l<r.strings.length;l++){let c=r.strings[l],h=-1;for(let f=0;f<c.count;f++)a[o+f]&&a[o+f]!==t.id&&(h=f);if(h<c.count-1)return{controller:r.id,string:l,start:h+1,count:Math.min(n,c.count-h-1)};o+=c.count}}return{controller:i.controllers[0]?.id??"",string:0,start:0,count:n}}function Nb(i,t){let e=new Set;for(let s of Zn(i,t))for(let r=0;r<s.count;r++)e.add(`${s.controller.id}/${s.stringIndex}/${s.start+r}`);let n=[];for(let s of i.plants)s!==t&&Zn(i,s).some(r=>{for(let a=0;a<r.count;a++)if(e.has(`${r.controller.id}/${r.stringIndex}/${r.start+a}`))return!0;return!1})&&n.push(s.name);return n}function dm(i,t,e){let n=t.shape,s=(x,v,E=.05,_=0)=>`<label>${v} <input data-n="${x}" type="number" step="${E}" min="${_}" value="${n[x]}"></label>`,r=(x,v)=>`<label class="check"><input data-c="${x}" type="checkbox" ${n[x]?"checked":""}> ${v}</label>`,a=(x,v,E)=>`<label>${v} <select data-s="${x}">${E.map(([_,w])=>`<option value="${_}" ${String(n[x])===_?"selected":""}>${w}</option>`).join("")}</select></label>`,o=()=>`<label>LEDs by <select data-countmode><option value="n" ${n.perMetre?"":"selected"}>Number</option>
      <option value="m" ${n.perMetre?"selected":""}>Per metre</option></select></label>
    ${n.perMetre?s("perMetre","LEDs per metre",1,1):s("count",n.kind==="cone"&&!n.spiral?"LEDs (all strands)":"LEDs",1,1)}`,l="";switch(n.kind){case"grid":l=s("width","Width (m)")+s("height","Height (m)")+s("columns","Columns",1,1)+s("rows","Rows",1,1)+a("start","First LED",[["bottomLeft","Bottom left"],["bottomRight","Bottom right"],["topLeft","Top left"],["topRight","Top right"]])+a("vertical","Wired along",[["false","Rows"],["true","Columns"]])+r("zigzag","Zigzag (every other row runs back)");break;case"cone":l=s("height","Height (m)")+s("width","Bottom diameter (m)")+s("topWidth","Top diameter (m)")+a("spiral","Wired as",[["false","Strands, bottom to top"],["true","One spiral"]])+(n.spiral?s("turns","Turns",.5,.5):s("columns","Strands",1,1)+r("zigzag","Zigzag (every other strand runs back)"))+a("start","First LED",[["bottom","Bottom"],["top","Top"]])+o();break;case"circle":l=s("width","Diameter (m)")+s("startAngle","First LED at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("flat","Lying flat (else standing, facing the street)")+o();break;case"arch":l=s("width","Span (m)")+s("height","Height (m)")+a("start","First LED",[["left","Left foot"],["right","Right foot"]])+o();break;case"polyline":l=r("reverse","First LED at the last point")+o();break;case"panel":{let x=`${n.columns}x${n.rows}`,v=["8x8","16x16","32x8","8x32"];l=`<label>Panel <select data-preset>${v.map(E=>`<option value="${E}" ${E===x?"selected":""}>${E.replace("x"," \xD7 ")}</option>`).join("")}
          <option value="" ${v.includes(x)?"":"selected"}>Custom</option></select></label><label>Column spacing (mm, across) <input data-pitch type="number" step="0.5" min="1" value="${Math.round((n.pitch??.01)*1e4)/10}"></label><label>Row spacing (mm, down) <input data-rowpitch type="number" step="0.5" min="1" value="${Math.round((n.rowPitch??n.pitch??.01)*1e4)/10}"></label>`+s("columns","Columns (per panel)",1,1)+s("rows","Rows (per panel)",1,1)+s("tilesX","Panels across",1,1)+s("tilesY","Panels down",1,1)+a("start","First LED",[["topLeft","Top left"],["topRight","Top right"],["bottomLeft","Bottom left"],["bottomRight","Bottom right"]])+a("vertical","Wired along",[["true","Columns"],["false","Rows"]])+r("zigzag","Zigzag (serpentine)");break}case"rings":{let x=n.ringCounts?.length?n.ringCounts.join(", "):"",v=$i.findIndex(_=>_.shape.ringCounts.join(", ")===x),E=(_,w,P,T=0)=>`<label>${w} <input ${_} type="number" step="0.5" min="${T}" value="${Math.round(P*1e4)/10}"></label>`;l=`<label>Rings <select data-ringpreset>${$i.map((_,w)=>`<option value="${w}" ${w===v?"selected":""}>${_.name}</option>`).join("")}
          <option value="list" ${v<0&&x?"selected":""}>My own LEDs per ring</option>
          <option value="even" ${x?"":"selected"}>Even LED spacing</option></select></label>`+(x?`<label>LEDs per ring, innermost first <input data-ringlist value="${x}" placeholder="1, 8, 12, 16"></label>`:s("rows","Number of rings",1,1)+E("data-pitch","LED spacing (mm; 30/m = 33.3)",n.pitch??.0333,1))+E("data-gap","Ring spacing (mm)",n.ringGap??.05)+E("data-inner","Innermost ring diameter (mm; 0 = one LED in the middle)",n.width)+a("start","Data comes in on",[["outer","The outer ring"],["inner","The inner ring"]])+s("startAngle","Each ring starts at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("zigzag","Every other ring runs back")+r("flat","Lying flat (else standing, facing the street)");break}}let c=t.map?.leds.length??0;i.innerHTML=`<h3>Shape</h3><div class="grid shape">${l}</div>
    ${n.kind==="polyline"?`<div class="points">${n.points.map((x,v)=>`<div class="pt" data-k="${v}">
        <span class="sub">${v+1}</span>${["x","y","z"].map(E=>`<label>${E.toUpperCase()} <input data-a="${E}" type="number" step="0.05" value="${x[E]}"></label>`).join("")}
        <button data-del title="Remove point">\u2715</button></div>`).join("")}
      <button data-addpt>+ Point</button></div>`:""}
    <p class="hint" data-count>${c} LEDs. ${um(n)}</p>`;let h=(x=!1)=>{e();let v=i.querySelector("[data-count]");v&&(v.textContent=`${t.map?.leds.length??0} LEDs. ${um(n)}`),x&&dm(i,t,e)};i.querySelectorAll("[data-n]").forEach(x=>x.oninput=()=>{let v=Number(x.value);if(!Number.isFinite(v)||x.value==="")return;let E=x.dataset.n,_=["count","rows","columns","tilesX","tilesY"];n[E]=_.includes(E)?Math.max(1,Math.round(v)):v,h()}),i.querySelectorAll("[data-c]").forEach(x=>x.onchange=()=>{n[x.dataset.c]=x.checked,h()}),i.querySelectorAll("[data-s]").forEach(x=>x.onchange=()=>{let v=x.dataset.s,E=x.value==="true"?!0:x.value==="false"?!1:x.value;n[v]=E,h(!0)});let f=i.querySelector("[data-preset]");f&&(f.onchange=()=>{if(!f.value)return;let[x,v]=f.value.split("x").map(Number);n.columns=x,n.rows=v,h(!0)});let u=i.querySelector("[data-ringpreset]");u&&(u.onchange=()=>{if(u.value==="even"){let x=Ss(n),v=n.width/2+(x.length-1)*(n.ringGap??.05);n.pitch=v>0?Math.round(2*Math.PI*v/x[x.length-1]*1e4)/1e4:n.pitch,n.ringCounts=[]}else u.value==="list"?n.ringCounts=Ss(n):Object.assign(n,$i[Number(u.value)].shape,{ringCounts:[...$i[Number(u.value)].shape.ringCounts]});n.rows=Ss(n).length,h(!0)});let d=i.querySelector("[data-ringlist]");d&&(d.onchange=()=>{let x=d.value.split(/[^0-9]+/).map(Number).filter(v=>v>0);x.length&&(n.ringCounts=x,n.rows=x.length,h(!0))});let g=(x,v)=>{let E=i.querySelector(x);E&&(E.oninput=()=>{let _=Number(E.value);E.value!==""&&_>=0&&(v(_/1e3),h())})};g("[data-gap]",x=>{n.ringGap=x}),g("[data-inner]",x=>{n.width=x});let y=i.querySelector("[data-pitch]");y&&(y.oninput=()=>{let x=Number(y.value);x>0&&(n.pitch=x/1e3,h())});let m=i.querySelector("[data-rowpitch]");m&&(m.oninput=()=>{let x=Number(m.value);x>0&&(n.rowPitch=x/1e3,h())});let p=i.querySelector("[data-countmode]");p&&(p.onchange=()=>{n.perMetre=p.value==="m"?30:null,h(!0)}),i.querySelectorAll(".pt").forEach(x=>{let v=n.points[Number(x.dataset.k)];x.querySelectorAll("[data-a]").forEach(E=>E.oninput=()=>{let _=Number(E.value);!Number.isFinite(_)||E.value===""||(v[E.dataset.a]=_,h())}),x.querySelector("[data-del]").onclick=()=>{n.points.splice(n.points.indexOf(v),1),h(!0)}});let b=i.querySelector("[data-addpt]");b&&(b.onclick=()=>{let x=n.points[n.points.length-1]??{x:0,y:0,z:0};n.points.push({x:x.x+.5,y:x.y,z:x.z}),h(!0)})}function um(i){switch(i.kind){case"grid":return"Standing up, facing the street, bottom edge at the prop's height (Y).";case"cone":return"Strands start at the front and go round to the right (seen from above).";case"circle":return"0\xB0 is the right-hand side, 90\xB0 the top (away from the street when flat).";case"arch":return"Standing up, facing the street; turn the prop to angle it.";case"polyline":return"Points are in metres from the prop's position: X right, Y up, Z towards the street.";case"panel":return"Facing the street, bottom edge at the prop's height. Panels chain from the first-LED corner along each row of panels. Great for Marquee and Video.";case"rings":return`${Ss(i).join(" + ")}. Facing the street, bottom edge at the prop's height. 0\xB0 is the right-hand side, 90\xB0 the top; rings are wired one after another.`}}var Ea=86400,Bi=i=>Array.isArray(i.scenes)?i.scenes:[];function fm(i){let{id:t,start:e,duration:n,beats:s,...r}=dr(0,1,i);return r}var fu=i=>({id:Re(),targets:[],together:!1,muted:!1,look:fm(i)}),pm=i=>({id:Re(),name:i,tracks:[fu({fx:1,pal:2})]});function mm(i){return{id:i.id,name:i.name??"Scene",tracks:(i.tracks??[]).map(t=>({id:t.id??Re(),targets:t.targets??[],together:t.together??!1,muted:t.muted??!1,look:fm(t.look??{})}))}}function gm(i){return{id:i.id,name:i.name,audioFile:null,audioName:null,duration:Ea,bpm:null,beatOffset:0,latencyMs:0,tracks:i.tracks.map(t=>({id:t.id,targets:t.targets,together:t.together,muted:t.muted,clips:[{...dr(0,Ea),...t.look,id:t.id,start:0,duration:Ea,beats:null}]}))}}function rc(i,t){if(!t)return;let e=String(t).trim().toLowerCase(),n=Bi(i);return n.find(s=>s.id.toLowerCase()===e)??n.find(s=>s.name.toLowerCase()===e)}var kb=31,Aa=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),ms=null,Ta=new Set;function pu(i){return ms?Bi(i).find(t=>t.id===ms)??null:null}function vr(i,t){let e=t.data(),n=pu(e);if(!n){ms=null,Fb(i,t);return}Ob(i,t,n)}function vm(i){return Array.isArray(i.scenes)||(i.scenes=[]),i.scenes}function Fb(i,t){let e=t.data(),n=Bi(e);i.innerHTML=`
    <p class="hint">A scene says what each prop shows \u2013 one effect per prop or group of props, with no timeline or music.
      Make one the normal look on the Look tab, or play it in a schedule.</p>
    <div class="show-list">${n.map(s=>`<div class="show-item" data-id="${s.id}"><div><b>${Aa(s.name)}</b><br>
      <small>${s.tracks.length} track${s.tracks.length===1?"":"s"}${e.state.scene===s.id?' \xB7 <span class="ok">the normal look</span>':""}</small></div>
      <button data-del="${s.id}" class="secondary" title="Delete scene">\u2715</button></div>`).join("")}</div>
    <button id="new-scene">+ New scene</button>`,i.querySelectorAll(".show-item").forEach(s=>s.onclick=r=>{r.target.dataset.del||(ms=s.dataset.id,vr(i,t))}),i.querySelectorAll("[data-del]").forEach(s=>s.onclick=()=>{let r=n.find(o=>o.id===s.dataset.del);if(!r)return;let a=e.state.scene===r.id?" It is the normal look: the lights go back to one effect.":"";confirm(`Delete the scene "${r.name}"?${a}`)&&(e.scenes=n.filter(o=>o!==r),e.state.scene===r.id&&t.useScene(null),t.save(),vr(i,t))}),i.querySelector("#new-scene").onclick=()=>{let s=pm(`Scene ${n.length+1}`);vm(e).push(s),t.save(),ms=s.id,Ta.add(s.tracks[0].id),vr(i,t)}}function ym(i,t){let e=t.targets.length?t.targets.map(s=>i.plants.find(r=>r.id===s)?.name??"?").join(", "):"All props",n=ue(t.look.fx)?.name??`Effect ${t.look.fx}`;return`${Aa(e)}${t.together&&t.targets.length>1?" (as one)":""} \xB7 ${Aa(n)}${t.muted?" \xB7 muted":""}`}function Ob(i,t,e){let n=t.data(),s=n.state.scene===e.id;i.innerHTML=`
    <div class="show-head"><button id="sc-back" class="secondary">\u2190 All scenes</button></div>
    <label class="field">Name <input id="sc-name" value="${Aa(e.name)}"></label>
    <div class="row">${s?'<span class="ok">The normal look</span><button id="sc-stop" class="secondary">Use one effect instead</button>':'<button id="sc-use">Make it the normal look</button>'}</div>
    <p class="hint">The 3D view shows this scene while you edit it. Tracks lower in the list win where they share a
      prop; props in no track stay dark.</p>
    <div id="sc-tracks"></div>
    <div class="row"><button id="sc-add">+ Add track</button><button id="sc-dup" class="secondary">Duplicate scene</button></div>`;let r=()=>vr(i,t);i.querySelector("#sc-back").onclick=()=>{ms=null,r()};let a=i.querySelector("#sc-name");a.onchange=()=>{e.name=a.value.trim()||"Scene",t.save()},i.querySelector("#sc-use")?.addEventListener("click",async()=>{await t.useScene(e.id),r()}),i.querySelector("#sc-stop")?.addEventListener("click",async()=>{await t.useScene(null),r()}),i.querySelector("#sc-add").onclick=()=>{let l=e.tracks[e.tracks.length-1],c=fu(l?{...l.look}:void 0);e.tracks.push(c),Ta.add(c.id),t.save(),r()},i.querySelector("#sc-dup").onclick=()=>{let l=mm({...structuredClone(e),id:Re(),name:`${e.name} copy`});l.tracks.forEach(c=>{c.id=Re()}),vm(n).push(l),t.save(),ms=l.id,r()};let o=i.querySelector("#sc-tracks");e.tracks.forEach((l,c)=>{let h=document.createElement("details");h.className="plant scene-track",h.open=Ta.has(l.id),h.ontoggle=()=>{h.open?Ta.add(l.id):Ta.delete(l.id)},h.innerHTML=`<summary class="title"><span class="name">Track ${c+1}</span><span class="sub" data-sum>${ym(n,l)}</span></summary>
      <h3>Plays on</h3>
      <label class="check"><input type="checkbox" data-all ${l.targets.length===0?"checked":""}> All props</label>
      ${n.plants.map((g,y)=>`<label class="check"><input type="checkbox" data-plant="${g.id}" ${l.targets.includes(g.id)?"checked":""}>
        <span class="chip" style="background:${t.plantColor(y)}"></span>${Aa(g.name)}</label>`).join("")}
      <h3>Animate</h3>
      <label class="check"><input type="radio" name="tog-${l.id}" value="0" ${l.together?"":"checked"}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog-${l.id}" value="1" ${l.together?"checked":""}> All as one prop</label>
      <label class="check"><input type="checkbox" data-mute ${l.muted?"checked":""}> Mute</label>
      <div data-look></div>
      <div class="row">
        <button data-up ${c===0?"disabled":""}>Move up</button>
        <button data-down ${c===e.tracks.length-1?"disabled":""}>Move down</button>
        <button data-del class="danger">Delete track</button>
      </div>`;let f=()=>{h.querySelector("[data-sum]").innerHTML=ym(n,l)},u=(g,y=!1)=>{g(),t.save(),y?r():f()};h.querySelector("[data-all]").onchange=()=>u(()=>{l.targets=[]},!0),h.querySelectorAll("[data-plant]").forEach(g=>g.onchange=()=>u(()=>{let y=g.dataset.plant;l.targets=g.checked?[...l.targets,y]:l.targets.filter(m=>m!==y)},!0)),h.querySelectorAll(`[name="tog-${l.id}"]`).forEach(g=>g.onchange=()=>u(()=>{l.together=g.value==="1"})),h.querySelector("[data-mute]").onchange=g=>u(()=>{l.muted=g.target.checked}),tc(h.querySelector("[data-look]"),l.look,{edit:u});let d=g=>u(()=>{let y=e.tracks;[y[c],y[c+g]]=[y[c+g],y[c]]},!0);h.querySelector("[data-up]").onclick=()=>d(-1),h.querySelector("[data-down]").onclick=()=>d(1),h.querySelector("[data-del]").onclick=()=>{confirm(`Delete track ${c+1}?`)&&u(()=>{e.tracks.splice(c,1)},!0)},o.appendChild(h)}),e.tracks.length||(o.innerHTML='<p class="hint">No tracks: every prop stays dark. Add one.</p>')}var yr=null;function xm(i,t,e,n){let s=JSON.stringify(i)+t.plants.length;if(!yr||yr.key!==s||yr.layout!==e){let a=ql(gm(i),t.plants,vi,kb,e.groupFrame),o=nc(a,e,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone),l=new Map;a.forEach((c,h)=>{let f=o.seg[h];f&&l.set(c,{...f,str:o.texts[f.text-1]})}),yr={key:s,layout:e,segs:a,texts:l}}let r=n%(Ea*1e3);return[...pr(yr.segs,r).values()].map(a=>{let o=yr.texts.get(a);return{zone:a.zone,fx:a.fx,pal:a.pal,bri:a.bri,scl:a.scl,rate:a.rate,c1:a.c1,c2:a.c2,mode:a.mode,group:a.group,ms:n-a.p0,dir:a.dir,text:o?{text:o.str,box:o.box,target:o.target}:null}})}var Bb=["not found (guessed)","between neighbours","one view + LiDAR","scanned or set by hand"],Hb=[.005,.01,.02,.05,.1],ac=class{constructor(t,e,n,s){this.host=t;this.plant=e;this.box=n;this.ended=s;t.view.onClick=(a,o)=>this.pick(a,o),document.addEventListener("keydown",this.keys,!0),this.timer=window.setInterval(()=>this.light(),800),this.before=t.view.saveView(),t.view.setFocus(e.id),this.render();let r=e.rotation*Math.PI/180;t.view.frameOn(this.placed().map(a=>a.yard),[Math.sin(r),Math.cos(r)])}sel=-1;step=.02;undo=[];anchor=-1;timer=0;stopped=!1;alone=!0;before;stop(){this.stopped||(this.stopped=!0,this.host.view.onClick&&(this.host.view.onClick=void 0),this.host.view.setMarker(null),this.host.view.setMarker(null,1),this.host.view.setFocus(null),this.host.view.flyTo(this.before),document.removeEventListener("keydown",this.keys,!0),clearInterval(this.timer),this.box.innerHTML="",this.ended())}alive(){let t=this.box.isConnected&&this.box.offsetParent!==null&&this.host.data().plants.includes(this.plant)&&!!this.plant.map;return t||this.stop(),t}placed(){return this.host.layout().placed.filter(t=>t.plantID===this.plant.id)}pick(t,e){if(!this.alive())return;let n=this.placed(),s=this.host.view.nearest(n.map(r=>r.yard),t,e);s>=0&&this.select(n[s].ledIndex)}select(t){let e=this.plant.map.leds.length;this.sel=(t%e+e)%e,this.render(),this.mark(),this.light()}mark(){let t=this.placed(),e=t.find(s=>s.ledIndex===this.sel),n=t.find(s=>s.ledIndex===this.anchor);this.host.view.setMarker(e?e.yard:null),this.host.view.setMarker(n&&this.anchor!==this.sel?n.yard:null,1)}run(){return this.anchor<0||this.sel<0||Math.abs(this.sel-this.anchor)<2?null:{lo:Math.min(this.sel,this.anchor),hi:Math.max(this.sel,this.anchor)}}straighten(){let t=this.run(),e=this.plant.map?.leds;if(!t||!e)return;let n=e[t.lo],s=e[t.hi],r=[],a=o=>Math.round(o*1e4)/1e4;for(let o=t.lo+1;o<t.hi;o++){let l=(o-t.lo)/(t.hi-t.lo);r.push({i:o,led:{...e[o]}}),e[o]={...e[o],x:a(n.x+(s.x-n.x)*l),y:a(n.y+(s.y-n.y)*l),z:a(n.z+(s.z-n.z)*l),quality:3,rescan:null}}this.undo.push(r),this.host.changed(),this.render(),this.mark()}light(){if(!this.alive()||this.sel<0)return;let t=this.placed().find(r=>r.ledIndex===this.sel),e=t&&this.host.layout().controllers.find(r=>r.id===t.controllerID);if(!t||!e)return;let n=new Uint8Array(e.geo.length*3),s=this.run();if(s)for(let r of this.placed())r.controllerID!==e.id||r.ledIndex<s.lo||r.ledIndex>s.hi||(r.ledIndex===s.lo||r.ledIndex===s.hi?n.fill(255,r.index*3,r.index*3+3):n[r.index*3+2]=60);n.fill(255,t.index*3,t.index*3+3),fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:n,headers:{"Content-Type":"application/octet-stream","X-Controllers":`${e.id}:${e.geo.length}`}}).catch(()=>{})}move(t,e,n){let s=this.plant.map?.leds[this.sel];if(!s)return;let r=this.plant.rotation*Math.PI/180,a=Math.cos(r),o=Math.sin(r);this.set({x:s.x+t*a-n*o,y:s.y+e,z:s.z+t*o+n*a})}set(t){let e=this.plant.map?.leds,n=e?.[this.sel];if(!e||!n)return;this.undo.push([{i:this.sel,led:{...n}}]);let s=r=>Math.round(r*1e4)/1e4;e[this.sel]={...n,x:s(t.x??n.x),y:s(t.y??n.y),z:s(t.z??n.z),quality:3,rescan:null},this.host.changed(),this.mark(),this.refreshValues()}nudge(t){let{right:e,toward:n}=this.host.view.viewAxes(),s=this.step;if(t==="up")this.move(0,s,0);else if(t==="down")this.move(0,-s,0);else{let[r,a]=t==="left"||t==="right"?e:n,o=t==="right"||t==="closer"?s:-s;this.move(r*o,0,a*o)}}keys=t=>{if(this.stopped||!this.alive())return;let e=t.target.tagName;if(e==="INPUT"||e==="SELECT"||e==="TEXTAREA")return;let n=this.plant.map.leds.length,s=!0;t.key==="["?this.select(this.sel<0?n-1:this.sel-1):t.key==="]"?this.select(this.sel+1):t.altKey&&this.sel>=0&&t.key==="ArrowLeft"?this.nudge("left"):t.altKey&&this.sel>=0&&t.key==="ArrowRight"?this.nudge("right"):t.altKey&&this.sel>=0&&t.key==="ArrowUp"?this.nudge(t.shiftKey?"further":"up"):t.altKey&&this.sel>=0&&t.key==="ArrowDown"?this.nudge(t.shiftKey?"closer":"down"):(t.metaKey||t.ctrlKey)&&t.key==="z"?this.undoLast():s=!1,s&&(t.preventDefault(),t.stopPropagation())};undoLast(){let t=this.undo.pop(),e=this.plant.map?.leds;if(!t||!e)return;for(let s of t)s.i<e.length&&(e[s.i]=s.led);this.host.changed();let n=t[0]?.i??this.sel;t.length===1&&n!==this.sel?this.select(n):(this.render(),this.mark())}refreshValues(){let t=this.plant.map?.leds[this.sel];if(!t)return;for(let s of["x","y","z"]){let r=this.box.querySelector(`[data-v="${s}"]`);r&&document.activeElement!==r&&(r.value=t[s].toFixed(3))}let e=this.box.querySelector("[data-q]");e&&(e.textContent=Bb[t.quality]??"");let n=this.box.querySelector("[data-undo]");n&&(n.disabled=!this.undo.length)}render(){let t=this.plant.map,e=t.leds[this.sel],n=(r,a,o)=>`<button data-n="${r}" title="${o}">${a}</button>`;this.box.innerHTML=`<div class="ledit">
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
      <label class="field">Step <select data-step>${Hb.map(r=>`<option value="${r}" ${r===this.step?"selected":""}>${r*100} cm</option>`).join("")}</select></label>
      <div class="grid">${["x","y","z"].map(r=>`<label>${r.toUpperCase()} (m, prop) <input data-v="${r}" type="number" step="0.005"></label>`).join("")}</div>
      <h4>Straight run</h4>
      ${this.anchor<0?`<p class="hint">For a straight section: put each end in the right place, mark one end, select the other, then straighten.</p>
        <div class="row"><button data-anchor>Mark LED ${this.sel+1} as one end</button></div>`:`
        <p class="hint">One end: LED ${this.anchor+1} (cyan ring). ${this.run()?`Other end: LED ${this.sel+1}.`:"Now select the other end (click it, or use \u2039 \u203A)."}</p>
        <div class="row">${this.run()?`<button data-straighten>Straighten the ${this.run().hi-this.run().lo-1} LEDs between</button>`:""}
          <button data-anchor-clear>Clear the end</button></div>`}`:""}
      <div class="row"><button data-undo title="Undo (Ctrl/\u2318+Z)">Undo</button><button data-done>Done</button></div>
      <p class="hint">Keys: [ and ] previous / next LED; Alt+arrows move it; Alt+Shift+\u2191/\u2193 further / closer.
        Moved LEDs count as good (green), so a partial scan in the app leaves them alone.</p></div>`;let s=r=>this.box.querySelector(r);if(s("[data-done]").onclick=()=>this.stop(),s("[data-alone]").onchange=r=>{this.alone=r.target.checked,this.host.view.setFocus(this.alone?this.plant.id:null),this.render()},s("[data-undo]").onclick=()=>this.undoLast(),e){s("[data-prev]").onclick=()=>this.select(this.sel-1),s("[data-next]").onclick=()=>this.select(this.sel+1);let r=s("[data-goto]");r.onchange=()=>{let a=Math.round(Number(r.value));a>=1&&a<=t.leds.length&&this.select(a-1)},this.box.querySelectorAll("[data-n]").forEach(a=>a.onclick=()=>this.nudge(a.dataset.n)),s("[data-anchor]")?.addEventListener("click",()=>{this.anchor=this.sel,this.render(),this.mark()}),s("[data-anchor-clear]")?.addEventListener("click",()=>{this.anchor=-1,this.render(),this.mark(),this.light()}),s("[data-straighten]")?.addEventListener("click",()=>this.straighten()),s("[data-step]").onchange=a=>{this.step=Number(a.target.value)},this.box.querySelectorAll("[data-v]").forEach(a=>{a.addEventListener("wheel",o=>{document.activeElement===a&&o.preventDefault()},{passive:!1}),a.onchange=()=>{let o=Number(a.value),l=a.dataset.v,c=this.plant.map?.leds[this.sel];if(!(!Number.isFinite(o)||!c)){if(Math.abs(o-c[l])>.5&&!confirm(`Move LED ${this.sel+1} by ${(o-c[l]).toFixed(2)} m along ${l.toUpperCase()}?`)){a.value=c[l].toFixed(3);return}this.set({[l]:o})}}})}this.refreshValues()}};var Ca=(i,t)=>Number((Math.round(i/t)*t).toFixed(t<1?2:0)),_m=i=>{let t=((i+180)%360+360)%360-180;return t===-180&&(t=180),t},zb=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Vb=()=>matchMedia("(pointer: coarse)").matches,oc=class{constructor(t,e,n){this.host=t;this.button=e;this.hint=n;e.onclick=()=>this.set(!this.active);let s=t.view;s.onDragStart=a=>this.start(a),s.onDragMove=(a,o)=>this.move(a,o),s.onDragEnd=()=>this.end();let r=s.renderer.domElement;r.addEventListener("pointermove",a=>{!this.active||this.drag||a.buttons||(r.style.cursor=this.pick(a.clientX,a.clientY)?"grab":"")}),window.addEventListener("keydown",a=>{!this.active||!(a.metaKey||a.ctrlKey)||a.key.toLowerCase()!=="z"||a.shiftKey||a.target?.closest?.("input, textarea, select")||(a.preventDefault(),this.undoLast())})}active=!1;undo=[];drag=null;last=null;frame=0;reset(){this.drag=null,this.last=null,this.mark(),this.showHint()}set(t){t!==this.active&&(this.active=t,this.button.classList.toggle("active",t),this.button.setAttribute("aria-pressed",String(t)),t?this.host.started():(this.host.view.setMarker(null,1),this.host.view.renderer.domElement.style.cursor="",this.last=null),this.showHint())}pick(t,e){let n=this.host.data(),s=this.host.layout(),r=this.host.view,a=r.nearest(s.placed.map(c=>c.yard),t,e,18);if(a>=0)return n.plants.find(c=>c.id===s.placed[a].plantID)??null;let o=null,l=1/0;for(let c of n.plants){if(!c.map)continue;let h=r.groundAt(t,e,c.y);if(!h)continue;let f=Math.hypot(h.x-c.x,h.z-c.z);f<=Math.max(c.map.radius,.25)+.1&&f<l&&(o=c,l=f)}return o}start(t){if(!this.active||t.pointerType==="mouse"&&t.button!==0)return!1;let e=this.pick(t.clientX,t.clientY);return e?(this.drag={p:e,start:{id:e.id,x:e.x,y:e.y,z:e.z,rotation:e.rotation},mode:"ground",grab:new U,off:new U,x0:0,rot0:0,twist0:0},this.regrab(this.modeOf(t),t.clientX,t.clientY),this.host.view.renderer.domElement.style.cursor="grabbing",this.last=e,this.mark(),this.showHint(),!0):!1}modeOf(t){return t.altKey?"turn":t.shiftKey?"height":"ground"}regrab(t,e,n,s=0){let r=this.drag,a=r.p,o=this.host.view;r.mode=t,r.x0=e,r.rot0=a.rotation,r.twist0=s;let l=new U(a.x,a.y,a.z),c=t==="height"?o.uprightAt(e,n,l):o.groundAt(e,n,a.y);r.grab.copy(c??l),r.off.copy(l).sub(r.grab)}move(t,e){let n=this.drag;if(!n)return;let s=n.p,r=this.host.view,a=[...e.values()];if(a.length>=2){let o=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)*180/Math.PI;n.mode!=="twist"&&this.regrab("twist",t.clientX,t.clientY,o),s.rotation=_m(Ca(n.rot0-(o-n.twist0),1))}else{let o=this.modeOf(t);if(o!==n.mode&&this.regrab(o,t.clientX,t.clientY),o==="turn")s.rotation=_m(Ca(n.rot0-(t.clientX-n.x0)*.5,1));else if(o==="height"){let l=r.uprightAt(t.clientX,t.clientY,new U(s.x,s.y,s.z));l&&(s.y=Ca(Math.max(-2,l.y+n.off.y),.01))}else{let l=r.groundAt(t.clientX,t.clientY,s.y);l&&(s.x=Ca(l.x+n.off.x,.01),s.z=Ca(l.z+n.off.z,.01))}}this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.host.moved(),this.mark(),this.showHint()}))}end(){let t=this.drag;if(!t)return;this.drag=null,this.host.view.renderer.domElement.style.cursor="grab";let e=t.p,n=t.start;(e.x!==n.x||e.y!==n.y||e.z!==n.z||e.rotation!==n.rotation)&&(this.undo.push(n),this.undo.length>50&&this.undo.shift(),this.host.done()),this.mark(),this.showHint()}undoLast(){let t=this.undo.pop();if(!t)return;let e=this.host.data().plants.find(n=>n.id===t.id);e&&(e.x=t.x,e.y=t.y,e.z=t.z,e.rotation=t.rotation,this.last=e),this.host.moved(),this.host.done(),this.mark(),this.showHint()}mark(){let t=this.last;this.host.view.setMarker(t&&this.active?[t.x,t.y,t.z]:null,1)}showHint(){let t=this.hint;if(t.hidden=!this.active,!this.active)return;let e=this.drag?.p??this.last,n=e?`<b>${zb(e.name)}</b>: X ${e.x.toFixed(2)}, Y ${e.y.toFixed(2)}, Z ${e.z.toFixed(2)} m, turned ${e.rotation.toFixed(0)}\xB0`:"",s=Vb()?"Drag a prop by its lights or its ring; put a second finger down to turn it.":"Drag a prop by its lights or its ring. <b>Shift</b>-drag: up and down \xB7 <b>Alt</b>-drag: turn \xB7 <b>\u2318/Ctrl+Z</b>: undo. Drag empty space to look around.";t.innerHTML=`<div>${n||s}</div>${n?`<div class="sub">${s}</div>`:""}
      <div class="row"><button data-undo class="secondary" ${this.undo.length?"":"disabled"}>Undo</button><button data-done>Done</button></div>`,t.querySelector("[data-undo]").onclick=()=>this.undoLast(),t.querySelector("[data-done]").onclick=()=>this.set(!1)}};var Wn=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),mu=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",Gb=[1,2,3,4,5,6,0],$b=i=>new Date(i).toLocaleString(void 0,{weekday:"short",hour:"numeric",minute:"2-digit"}),gu=i=>{let t=Math.max(0,Math.round(i/1e3));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},cc=null;function lc(i){return i.schedule||(i.schedule=zu(mu())),i.schedule}function yu(i,t){let e=t.data(),n=e.schedule,s=Xl(e),r=Bi(e),a=()=>yu(i,t),o=()=>{let h=lc(e);h.timeZone=mu(),t.changed()};i.innerHTML=`
    <div class="sched-status" data-status></div>
    <label class="toggle"><input type="checkbox" data-master ${n?.enabled!==!1?"checked":""}> Run schedules</label>
    <p class="hint">During a schedule's times the server plays its shows and scenes on the real lights, one after
      another, looping until the end time. A scene on its own shows for the whole time. The music plays on a Home Assistant speaker if one is set up (Settings \u2192 Music on
      speakers); otherwise lights only. Times are in ${Wn(n?.timeZone??mu())}.
      If schedules overlap, the first one in the list wins.</p>
    <div data-list></div>
    <button data-add>+ Add schedule</button>`,i.querySelector("[data-master]").onchange=h=>{lc(e).enabled=h.target.checked,o()},i.querySelector("[data-add]").onclick=()=>{let h=lc(e);h.items.push({id:Re(),name:`Schedule ${h.items.length+1}`,enabled:!0,days:[0,1,2,3,4,5,6],start:"18:30",end:"22:00",shows:s.slice(0,1).map(f=>f.id),after:"off"}),o(),a()};let l=i.querySelector("[data-list]");for(let h of n?.items??[])l.appendChild(c(h));n?.items.length||(l.innerHTML='<p class="hint">No schedules yet.</p>'),hc(i);function c(h){let f=document.createElement("div");f.className="sched",f.innerHTML=`
      <div class="row head"><input data-name value="${Wn(h.name)}">
        <label class="check"><input type="checkbox" data-on ${h.enabled?"checked":""}> On</label></div>
      <div class="days">${Gb.map(y=>`<button data-day="${y}" class="${h.days.includes(y)?"active":""}">${Mc[y]}</button>`).join("")}</div>
      <div class="row times"><label>From <input data-start type="time" value="${h.start}"></label>
        <label>To <input data-end type="time" value="${h.end}"></label>
        <span class="sub" data-overnight>${h.end<=h.start?"ends the next morning":""}</span></div>
      <h3>Shows and scenes, in order</h3>
      <div class="sched-shows">${h.shows.map((y,m)=>{let p=s.find(v=>v.id===y),b=p?void 0:r.find(v=>v.id===y),x=p?gu(p.duration*1e3):b?h.shows.length===1?"scene \xB7 the whole time":`scene \xB7 ${h.sceneMinutes??10} min`:"";return`<div class="sched-show" data-k="${m}"><span>${m+1}. ${p?Wn(p.name):b?Wn(b.name):"<i>deleted</i>"}</span>
          <span class="sub">${x}</span>
          <button data-up title="Earlier" ${m===0?"disabled":""}>\u2191</button><button data-down title="Later" ${m===h.shows.length-1?"disabled":""}>\u2193</button>
          <button data-remove title="Remove">\u2715</button></div>`}).join("")||'<p class="hint">Nothing yet.</p>'}</div>
      <div class="row"><select data-addshow><option value="">+ Add a show or scene\u2026</option>
        ${s.length?`<optgroup label="Shows">${s.map(y=>`<option value="${y.id}">${Wn(y.name)}</option>`).join("")}</optgroup>`:""}
        ${r.length?`<optgroup label="Scenes">${r.map(y=>`<option value="${y.id}">${Wn(y.name)}</option>`).join("")}</optgroup>`:""}
      </select></div>
      ${h.shows.length>1&&h.shows.some(y=>r.some(m=>m.id===y))?`<label class="field">Each scene shows for (minutes)
        <input data-scenemin type="number" min="0.5" max="1440" step="0.5" value="${h.sceneMinutes??10}"></label>`:""}
      <label class="field">When it ends <select data-after>
        <option value="off" ${h.after==="off"?"selected":""}>All lights off</option>
        <option value="look" ${h.after==="look"?"selected":""}>Back to the normal look</option></select></label>
      <div class="row"><button data-delete class="danger">Delete schedule</button></div>`;let u=y=>f.querySelector(y);u("[data-name]").oninput=y=>{h.name=y.target.value,o()},u("[data-on]").onchange=y=>{h.enabled=y.target.checked,o()},f.querySelectorAll("[data-day]").forEach(y=>y.onclick=()=>{let m=Number(y.dataset.day);h.days=h.days.includes(m)?h.days.filter(p=>p!==m):[...h.days,m].sort(),y.classList.toggle("active",h.days.includes(m)),o()});let d=()=>{u("[data-overnight]").textContent=h.end<=h.start?"ends the next morning":"",o()};u("[data-start]").onchange=y=>{h.start=y.target.value||h.start,d()},u("[data-end]").onchange=y=>{h.end=y.target.value||h.end,d()},f.querySelectorAll(".sched-show").forEach(y=>{let m=Number(y.dataset.k),p=b=>{[h.shows[m],h.shows[b]]=[h.shows[b],h.shows[m]],o(),a()};y.querySelector("[data-up]").onclick=()=>p(m-1),y.querySelector("[data-down]").onclick=()=>p(m+1),y.querySelector("[data-remove]").onclick=()=>{h.shows.splice(m,1),o(),a()}}),u("[data-addshow]").onchange=y=>{let m=y.target.value;m&&(h.shows.push(m),o(),a())};let g=f.querySelector("[data-scenemin]");return g&&(g.onchange=()=>{let y=Number(g.value);y>0&&(h.sceneMinutes=y,o(),a())}),u("[data-after]").onchange=y=>{h.after=y.target.value,o()},u("[data-delete]").onclick=()=>{if(!confirm(`Delete ${h.name}?`))return;let y=lc(e);y.items=y.items.filter(m=>m!==h),o(),a()},f}}function hc(i){let t=i.querySelector("[data-status]");if(!t)return;let e=cc;if(!e){t.innerHTML="";return}let n;e.enabled?e.active&&e.show?n=`<b>Now: ${Wn(e.active.name)}</b> \u2013 playing \u201C${Wn(e.show.name)}\u201D (${gu(Date.now()-e.show.startedAt)} of ${gu(e.show.endsAt-e.show.startedAt)})
      <button data-pause class="secondary">Stop until this one ends</button>`:e.pausedUntilEnd?n='<b>Stopped</b> until the current schedule\u2019s end time. <button data-resume class="secondary">Start again</button>':n=e.next?`Nothing scheduled right now. Next: <b>${Wn(e.next.name)}</b>, ${$b(e.next.at)}.`:"Nothing scheduled in the next week.":n="<b>Schedules are off.</b>",e.message&&(n+=`<div class="warn">${Wn(e.message)}</div>`),t.innerHTML=n,t.querySelector("[data-pause]")?.addEventListener("click",async()=>{cc=await en.schedulePause(),hc(i)}),t.querySelector("[data-resume]")?.addEventListener("click",async()=>{cc=await en.scheduleResume(),hc(i)})}function bm(i){let t=async()=>{try{cc=await en.scheduleStatus(),hc(i)}catch{}setTimeout(t,3e3)};t()}var xe=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Wb=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),Ke=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",headers:{"Content-Type":"application/json"},...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},Mm=0;async function Sm(i,t){i.innerHTML='<p class="hint">Loading\u2026</p>';let e;try{e=await Ke("/api/settings")}catch(y){i.innerHTML=`<p class="hint">${xe(String(y))}</p>`;return}let n=t(),s=n.plants.filter(y=>y.shape?.kind==="panel").map(y=>y.id),r=e.messages.plants.length?e.messages.plants:[];i.innerHTML=`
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
      <label class="field">WiFi name <input data-b="wifiSsid" autocomplete="off" value="${xe(e.build.wifiSsid)}"></label>
      <label class="field">WiFi password <input data-b="wifiPassword" type="password" autocomplete="new-password" placeholder="${e.build.wifiPasswordSet?"(unchanged)":""}"></label>
    </div>
    <label class="field">This server's address, as the controllers reach it
      <input data-b="serverUrl" placeholder="http://192.168.1.20:8080" value="${xe(e.build.serverUrl||(/^(localhost|127\.)/.test(location.hostname)?"":location.origin))}"></label>
    <p class="hint">Your Mac's network address, not localhost (System Settings \u2192 Wi-Fi \u2192 Details). Leave empty to skip the hello.</p>
    <div class="row"><button data-save-build>Save</button> <span class="sub" data-build-status></span></div>

    <h2>Music on speakers</h2>
    <p class="hint">Shows the server plays \u2013 schedules, and shows started from Home Assistant \u2013 play their music on a
      Home Assistant speaker (Sonos, Google/Nest, AirPlay\u2026). The speaker fetches the song from this server's address
      (Firmware builds, above), and the lights follow where the speaker says the song is. Not for shows played from
      the app, which plays the music itself.</p>
    <label class="toggle"><input type="checkbox" data-u="enabled" ${e.music.enabled?"checked":""}> Play the music on a speaker</label>
    <div class="grid2" data-ha-login>
      <label class="field">Home Assistant address <input data-u="haUrl" placeholder="http://homeassistant.local:8123" value="${xe(e.music.haUrl)}"></label>
      <label class="field">Long-lived access token <input data-u="token" type="password" autocomplete="new-password" placeholder="${e.music.tokenSet?"(unchanged)":"Profile \u2192 Security \u2192 Create token"}"></label>
    </div>
    <div class="grid2">
      <label class="field">Speaker <select data-u="entity"><option value="${xe(e.music.entity)}">${xe(e.music.entity||"(loading\u2026)")}</option></select></label>
      <label class="field">Volume <select data-u="volume">${[-1,10,20,30,40,50,60,70,80,90,100].map(y=>`<option value="${y}" ${y===e.music.volume?"selected":""}>${y<0?"Leave as it is":y+"%"}</option>`).join("")}</select></label>
    </div>
    <label class="slider">Lights delay for this speaker: <span data-delayv>${e.music.delayMs}</span> ms
      <input data-u="delayMs" type="range" min="-1000" max="2000" step="10" value="${e.music.delayMs}"></label>
    <p class="hint">If the lights are ahead of the music, move it right; behind, left. Each show's own Lights delay
      adds to this.</p>
    <div class="row"><button data-save-music>Save</button> <span class="sub" data-music-status></span></div>
    <div class="grid2">
      <label class="field">Try it with <select data-test-show>${Xl(n).filter(y=>y.audioFile).map(y=>`<option value="${xe(y.id)}">${xe(y.name)}</option>`).join("")||'<option value="">(no shows with music)</option>'}</select></label>
      <div class="row" style="align-self:end"><button data-test-music class="secondary">Play</button><button data-stop-music class="secondary">Stop</button></div>
    </div>

    <h2>AI (Create with AI)</h2>
    <p class="hint">The show editor's <i>Create with AI</i> asks Claude to light a show to its music. It needs an Anthropic API
      key (console.anthropic.com \u2192 API keys); each show costs a few cents to some tens of cents of API use. The key
      stays on this server.</p>
    <div class="grid2">
      <label class="field">API key <input data-ai="key" type="password" autocomplete="new-password" placeholder="${e.ai?.keySet?"(unchanged)":"sk-ant-\u2026"}"></label>
      <label class="field">Model <input data-ai="model" placeholder="(automatic: the newest Sonnet)" value="${xe(e.ai?.model??"")}"></label>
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
      <label class="field">Broker <input data-k="host" placeholder="homeassistant.local" value="${xe(e.mqtt.host)}"></label>
      <label class="field">Port <input data-k="port" type="number" value="${e.mqtt.port}"></label>
      <label class="field">Username <input data-k="username" autocomplete="off" value="${xe(e.mqtt.username)}"></label>
      <label class="field">Password <input data-k="password" type="password" autocomplete="new-password" placeholder="${e.mqtt.passwordSet?"(unchanged)":""}"></label>
      <label class="field">Discovery prefix <input data-k="prefix" value="${xe(e.mqtt.prefix)}"></label>
    </div>
    <div class="row"><button data-save-mqtt>Save</button> <span class="sub" data-mqtt-status>${xe(e.mqttStatus??"")}</span></div>

    <h2>Messages</h2>
    <p class="hint">A message (from Home Assistant, or below) scrolls over everything on these props \u2013 even with the lights
      off \u2013 then they go back to what they were doing. None ticked: every prop. Needs firmware 1.9.</p>
    <div class="msg-plants">${n.plants.map(y=>`<label class="check"><input type="checkbox" data-plant="${y.id}" ${r.includes(y.id)?"checked":""}> ${xe(y.name)}${s.includes(y.id)?' <span class="sub">panel</span>':""}</label>`).join("")||'<p class="hint">No props yet.</p>'}</div>
    <div class="grid2">
      <label class="field">Show for (seconds) <input data-m="seconds" type="number" min="1" max="3600" value="${e.messages.seconds}"></label>
      <label class="field">Colour <input data-m="color" type="color" value="${Wb(e.messages.color)}"></label>
      <label class="field">Text size <input data-m="scale" type="range" min="0" max="255" value="${e.messages.scale}"></label>
      <label class="field">Font <select data-m="font"><option value="0">Bold</option><option value="1"${e.messages.font===1?" selected":""}>Thin</option></select></label>
    </div>
    <div class="row"><input data-test placeholder="Test message" value="Hello from ESPectacle"><button data-send>Send</button><button data-clear class="secondary">Clear</button></div>

    <h2>REST (rest_command)</h2>
    <p class="hint">Or call the server from Home Assistant scripts. Put the server password in secrets.yaml.</p>
    <pre class="code">rest_command:
  espectacle_message:
    url: "${xe(location.origin)}/api/ha/message"
    method: post
    headers: { Authorization: !secret espectacle_bearer }   # "Bearer &lt;password&gt;"
    content_type: application/json
    payload: '{"text": "{{ text }}", "seconds": {{ seconds | default(30) }}}'
  espectacle_look:
    url: "${xe(location.origin)}/api/ha/look"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"on": true, "effect": "{{ effect }}"}'
  espectacle_show:
    url: "${xe(location.origin)}/api/ha/show"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"show": "{{ show }}"}'</pre>
    <p class="hint">Also: <code>POST /api/ha/show/stop</code>, <code>POST /api/ha/schedules {"enabled": false}</code>,
      <code>DELETE /api/ha/message</code>, <code>GET /api/ha/state</code>. Look fields: on, bri (0\u2013255), effect (name),
      rgb [r,g,b], pal, spd, scl, text, target. One prop: <code>POST /api/ha/prop {"prop": "Wreath", "on": false}</code>
      (the same fields, bri as a share of the main brightness, no text or video effects; <code>"follow": true</code> puts it
      back on the main look); <code>POST /api/ha/props/follow</code> puts every prop back.</p>`;let a=y=>i.querySelector(y),o=a("[data-mqtt-status]");a("[data-restore]").onchange=y=>{let m=y.target,p=m.files?.[0];if(m.value="",!p||!confirm(`Restore ${p.name}?

This replaces the project and settings on this server with the ones in the backup. Download a backup of the current state first if you might want it back.`))return;let b=a("[data-restore-status]"),x=new XMLHttpRequest;x.open("POST","/api/restore"),x.withCredentials=!0,x.setRequestHeader("Content-Type","application/gzip"),x.upload.onprogress=v=>{v.lengthComputable&&(b.textContent=`Uploading\u2026 ${Math.round(v.loaded/v.total*100)}%`)},x.upload.onload=()=>{b.textContent="Restoring\u2026"},x.onload=()=>{let v={};try{v=JSON.parse(x.responseText)}catch{}b.textContent=x.status===200?`Restored ${v.restored?.join(", ")??"the backup"}.`:`Couldn't restore: ${v.error??x.status}`,x.status===200&&setTimeout(()=>location.reload(),1500)},x.onerror=()=>{b.textContent="Couldn't reach the server."},x.send(p)};let l=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",c=y=>a(`[data-u="${y}"]`),h=a("[data-music-status]"),f=async()=>{let y=c("entity"),m=y.value;try{let p=await Ke("/api/speakers");a("[data-ha-login]").hidden=p.addon,y.innerHTML='<option value="">(pick a speaker)</option>'+p.players.map(b=>`<option value="${xe(b.entity)}">${xe(b.name)} (${xe(b.state)})</option>`).join(""),m&&!p.players.some(b=>b.entity===m)&&y.insertAdjacentHTML("beforeend",`<option value="${xe(m)}">${xe(m)} (not found)</option>`),y.value=m,p.error&&(e.music.enabled||e.music.haUrl||p.addon)&&(h.textContent=p.error)}catch(p){h.textContent=String(p.message)}};f(),c("delayMs").oninput=()=>{a("[data-delayv]").textContent=c("delayMs").value};let u=async()=>{await Ke("/api/settings",{method:"PUT",body:JSON.stringify({music:{enabled:c("enabled").checked,haUrl:c("haUrl").value.trim(),token:c("token").value,entity:c("entity").value,volume:Number(c("volume").value),delayMs:Number(c("delayMs").value)}})}),c("token").value&&(c("token").value="",c("token").placeholder="(unchanged)")},d=a("[data-ai-status]");a("[data-save-ai]").onclick=async()=>{try{await Ke("/api/settings",{method:"PUT",body:JSON.stringify({ai:{key:a('[data-ai="key"]').value.trim(),model:a('[data-ai="model"]').value.trim()}})}),a('[data-ai="key"]').value="",d.textContent="Saved."}catch(y){d.textContent=String(y.message)}},i.querySelector("[data-clear-ai]")?.addEventListener("click",async()=>{try{await Ke("/api/settings",{method:"PUT",body:JSON.stringify({ai:{key:"",clearKey:!0,model:a('[data-ai="model"]').value.trim()}})}),d.textContent="Key removed."}catch(y){d.textContent=String(y.message)}}),a("[data-save-music]").onclick=async()=>{try{await u(),h.textContent="Saved.",await f()}catch(y){h.textContent=String(y.message)}},a("[data-test-music]").onclick=async()=>{let y=a("[data-test-show]").value;if(y)try{await u(),h.textContent="Starting\u2026",await Ke("/api/ha/show",{method:"POST",body:JSON.stringify({show:y})});let m=await Ke("/api/schedule/status");h.textContent=m.message??"Playing."}catch(m){h.textContent=String(m.message)}},a("[data-stop-music]").onclick=()=>{Ke("/api/ha/show/stop",{method:"POST"}),h.textContent=""},a("[data-save-build]").onclick=async()=>{let y=p=>a(`[data-b="${p}"]`).value,m=a("[data-build-status]");try{await Ke("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,build:{wifiSsid:y("wifiSsid").trim(),wifiPassword:y("wifiPassword"),serverUrl:y("serverUrl").trim()}})}),m.textContent="Saved.",a('[data-b="wifiPassword"]').value=""}catch(p){m.textContent=String(p.message)}},a("[data-save-mqtt]").onclick=async()=>{let y=m=>a(`[data-k="${m}"]`);try{let m=await Ke("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,mqtt:{enabled:y("enabled").checked,host:y("host").value.trim(),port:Number(y("port").value)||1883,username:y("username").value,password:y("password").value,prefix:y("prefix").value.trim()||"homeassistant"}})});o.textContent=`Saved. ${m.mqttStatus??""}`,y("password").value=""}catch(m){o.textContent=String(m.message)}};let g=async()=>{let y=[...i.querySelectorAll("[data-plant]")].filter(p=>p.checked).map(p=>p.dataset.plant),m=p=>a(`[data-m="${p}"]`);await Ke("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,messages:{plants:y,seconds:Math.max(1,Number(m("seconds").value)||30),color:parseInt(m("color").value.slice(1),16),scale:Number(m("scale").value),font:Number(m("font").value)}})}).catch(()=>{})};i.querySelectorAll("[data-plant], [data-m]").forEach(y=>y.onchange=g),a("[data-send]").onclick=async()=>{await g(),await Ke("/api/ha/message",{method:"POST",body:JSON.stringify({text:a("[data-test]").value})}).catch(y=>alert(y.message))},a("[data-clear]").onclick=()=>{Ke("/api/ha/message",{method:"DELETE"})},clearInterval(Mm),Mm=window.setInterval(async()=>{if(!(i.hidden||!document.body.contains(o)))try{let y=await Ke("/api/settings");o.textContent?.startsWith("Saved")||(o.textContent=y.mqttStatus??"")}catch{}},5e3)}var Ot=i=>String(i).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),on=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},qb=i=>`${Math.round(i/1024)} KB`,Xb=i=>{let t=Math.floor(i/6e4);return t<60?`${t} min`:t<1440?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/1440)} d ${Math.floor(t/60)%24} h`},uc=0,vu=new Map,Hi=null,xu=0,Ln=null,_n={board:"",name:"",pin:"16",leds:"50"},wm=i=>{let t=i?.speaker;return t?{on:!0,bclk:t.bclk,lrc:t.lrc,din:t.din,vol:t.vol}:{on:!1,bclk:5,lrc:6,din:7,vol:60}},Em=[[800,"800 kHz (normal)"],[700,"700 kHz"],[650,"650 kHz (some curtain lights)"],[400,"400 kHz (old WS2811)"]],qn=null,dc="",Yb=(()=>{let i=["GRB","RGB","BRG","RBG","GBR","BGR","GRBW","RGBW"],t=e=>e.length<=1?[e]:[...e].flatMap((n,s)=>t(e.slice(0,s)+e.slice(s+1)).map(r=>n+r));return i.concat(t("RGBW").filter(e=>!i.includes(e)))})(),_u=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)],Zb=null,jb=()=>Zb??=import(location.origin+"/espweb/install-button.js");function Tm(i){clearTimeout(uc);let t=async()=>{if(i.hidden)return;try{e=await on("/api/devices"),qn||s(e)}catch(d){i.querySelector("[data-error]").textContent=String(d.message)}let u=i.querySelector(".ota-progress");uc=window.setTimeout(t,u?1e3:5e3)},e=null,n=()=>{e&&s(e,!0)};i.innerHTML='<p class="hint" data-error>Loading\u2026</p>',on("/api/builds/boards").then(u=>{Ln=u,!_n.board&&u?.boards[0]&&(_n.board=u.boards[0].id)}).catch(()=>{}).finally(()=>t());function s({devices:u,firmware:d,found:g=[]},y=!1){let m=document.activeElement;if(!y&&i.contains(m)&&(m?.tagName==="SELECT"||m?.tagName==="INPUT"))return;let p=u.filter(_=>_.updateAvailable&&!f(_));i.innerHTML=`
      <p class="hint" data-error></p>
      ${g.length?`<div class="found"><h2>New controllers</h2>${g.map(_=>`<div class="row"><span><b>${Ot(_.name)}</b> <span class="sub">${Ot(_.ip)} \xB7 ${Ot(_.board)} \xB7 ${Ot(_.fw)}</span></span>
        <button data-add="${Ot(_.id)}">Add</button></div>`).join("")}</div>`:""}
      <p class="hint">Controllers you build below say hello and appear at the top of this tab, under New controllers. Add any other one by its address, then use
        <b>Set up</b> for its name, LED strings and current limit.</p>
      <div class="row add-host"><input data-add-host placeholder="192.168.1.40 or front-tree.local" value="${Ot(dc)}" aria-label="Controller address">
        <button data-add-by-host>Add controller</button></div>
      ${p.length>1?`<button data-all>Update ${p.length} controllers</button>`:""}
      <div class="devices">${u.map(v).join("")||'<p class="hint">No controllers yet: build firmware below, or add one by its address.</p>'}</div>
      ${r()}
      <h2>Firmware</h2>
      <p class="hint">Building in PlatformIO puts the firmware here automatically (it copies <code>firmware.bin</code> into the
        server's data folder). Or upload a <code>firmware.bin</code> from <code>firmware/.pio/build/&lt;board&gt;/</code>.
        Controllers need firmware 1.10 or later (flashed once over USB) to update over WiFi.</p>
      <table class="fw-table"><thead><tr><th>Version</th><th>Board</th><th>Size</th><th>Added</th><th></th></tr></thead><tbody>
        ${d.map(_=>`<tr><td>${Ot(_.version??"?")}</td><td>${Ot(_.board??_.chip??"?")}</td><td>${qb(_.bytes)}</td>
          <td>${new Date(_.date).toLocaleDateString(void 0,{day:"numeric",month:"short"})}</td>
          <td><button data-del="${Ot(_.name)}" class="secondary" title="Delete ${Ot(_.name)}">\u2715</button></td></tr>`).join("")||'<tr><td colspan="5" class="hint">No firmware files yet.</td></tr>'}
      </tbody></table>
      <label class="button-like">Upload firmware.bin\u2026<input type="file" accept=".bin" hidden data-upload></label>
      <span class="sub" data-upstatus></span>`,i.querySelectorAll("[data-update]").forEach(_=>_.onclick=()=>E(_.dataset.update));let b=i.querySelector("[data-add-host]");b.oninput=()=>{dc=b.value};let x=async()=>{let _=i.querySelector("[data-add-by-host]");_.disabled=!0,_.textContent="Adding\u2026";try{let w=await on("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({host:dc})});dc="",w.updated&&alert("That controller was already added; its address is updated."),t()}catch(w){alert(w.message),_.disabled=!1,_.textContent="Add controller"}};i.querySelector("[data-add-by-host]").onclick=x,b.onkeydown=_=>{_.key==="Enter"&&x()},i.querySelectorAll("[data-setup]").forEach(_=>_.onclick=()=>{let w=u.find(P=>P.id===_.dataset.setup);qn={id:w.id,saving:!1,message:"",draft:{name:w.name,strings:w.strings.map(P=>({...P,order:P.order??"GRB",off:P.off??[],offText:Yu(P.off),khz:P.khz??800})),amps:(w.maxMilliamps??0)/1e3,speaker:wm(w.info)}},n()}),h(u),i.querySelectorAll("[data-add]").forEach(_=>_.onclick=async()=>{try{await on("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:_.dataset.add})}),t()}catch(w){alert(w.message)}}),i.querySelectorAll("[data-rebuild]").forEach(_=>_.onclick=()=>{let w=u.find(P=>P.id===_.dataset.rebuild);confirm(`Build the firmware for ${w.name} (${w.info?.board}) with your WiFi, then send it over WiFi?`)&&o({board:w.info?.board,updateController:w.id})}),a(),i.querySelectorAll("[data-pick]").forEach(_=>_.onchange=()=>vu.set(_.dataset.pick,_.value)),i.querySelectorAll("[data-identify]").forEach(_=>_.onclick=()=>on(`/api/devices/${_.dataset.identify}/identify`,{method:"POST"}).catch(w=>alert(w.message))),i.querySelectorAll("[data-reboot]").forEach(_=>_.onclick=()=>{confirm("Restart this controller?")&&on(`/api/devices/${_.dataset.reboot}/reboot`,{method:"POST"}).catch(w=>alert(w.message))}),i.querySelector("[data-all]")?.addEventListener("click",async()=>{for(let _ of p)await E(_.id,!0)}),i.querySelectorAll("[data-del]").forEach(_=>_.onclick=async()=>{confirm(`Delete ${_.dataset.del}?`)&&(await on(`/api/firmware/${encodeURIComponent(_.dataset.del)}`,{method:"DELETE"}).catch(w=>alert(w.message)),t())}),i.querySelector("[data-upload]").onchange=async _=>{let w=_.target.files?.[0];if(!w)return;let P=i.querySelector("[data-upstatus]");P.textContent=`Uploading ${w.name}\u2026`;let T=w.name==="firmware.bin"?`upload-${new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")}.bin`:w.name.replace(/[^\w .()+-]/g,"_");try{await on(`/api/firmware/${encodeURIComponent(T)}`,{method:"PUT",body:w}),P.textContent="Uploaded.",t()}catch(M){P.textContent=String(M.message)}};function v(_){let w=_.info??{},P=_.update,T=vu.get(_.id)??_.best?.name??_.compatible[0]??"",M=_.compatible.map(C=>{let L=d.find(I=>I.name===C);return`<option value="${Ot(C)}" ${C===T?"selected":""}>${Ot(L.version??C)} \xB7 ${Ot(L.board??L.chip??"?")}</option>`}).join("");return qn?.id===_.id?c(_):`<div class="device ${_.online?"on":""}">
        <div class="title"><span class="dot ${_.online?"on":""}"></span><b>${Ot(_.name)}</b>
          <span class="sub">${Ot(_.host)}</span>${_.updateAvailable?`<span class="badge">update ${Ot(_.best?.version??"")}</span>`:""}</div>
        <div class="facts">
          <span>Firmware <b>${Ot(w.fw??"\u2013")}</b></span>
          <span>${Ot(w.board&&w.board!=="unknown"?w.board:w.chip??"\u2013")}${w.psram?` \xB7 ${Math.round(w.psram/1048576)} MB PSRAM`:""}</span>
          <span>${_.strings.length?`${_.leds} LEDs on ${_.strings.length} string${_.strings.length===1?"":"s"} (GPIO ${_.strings.map(C=>C.pin).join(", ")})`:"No LEDs (speaker only)"}</span>
          ${_.online?`<span>WiFi ${w.ap?"setup hotspot":`${Ot(w.ssid??"")} ${w.rssi??""} dBm`}</span><span>Up ${Xb(w.up??0)}</span>`:"<span>Not responding</span>"}
          ${w.playing?"<span>Playing a show</span>":""}
          ${w.speaker?`<span>Speaker on GPIO ${w.speaker.bclk}, ${w.speaker.lrc}, ${w.speaker.din}${w.speaker.playing?" \xB7 playing":""}</span>`:""}
          ${_.online&&w.ddp?`<span class="warn" title="Frames sent to it (the show editor's On the lights, or xLights) take it over completely; it goes back to its shows and look 2.5 s after they stop.">Taken over by streamed frames</span>`:""}
        </div>
        ${P&&(P.state==="uploading"||P.state==="restarting")?`<div class="ota-progress"><div style="width:${Math.round(P.progress*100)}%"></div></div>
             <div class="sub">${P.state==="uploading"?`Sending ${Ot(P.to??"")}\u2026 ${Math.round(P.progress*100)}%`:Ot(P.message??"Restarting\u2026")}</div>`:`${P?.state==="failed"?`<div class="warn">Update failed: ${Ot(P.message??"")}</div>`:P?.state==="done"?`<div class="sub">${Ot(P.message??"Updated")}</div>`:""}
             ${_.online?`<div class="row">
               ${M?`<select data-pick="${_.id}">${M}</select><button data-update="${_.id}">Update</button>`:'<span class="sub">No firmware for this board yet.</span>'}
               ${Ln?.ok&&w.board&&w.board!=="unknown"&&Ln.boards.some(C=>C.id===w.board)?`<button data-rebuild="${_.id}" class="secondary" title="Build its firmware here (with your WiFi) and send it">Build &amp; update</button>`:""}
               <button data-setup="${_.id}" class="secondary" title="Name, LED strings and current limit">Set up</button>
               <button data-identify="${_.id}" class="secondary" title="Flash its LEDs">Identify</button>
               <button data-reboot="${_.id}" class="secondary">Restart</button></div>`:""}
             ${_.online?"":`<div class="row"><button data-setup="${_.id}" class="secondary">Set up</button></div>`}
             ${_.online&&!w.ota?`<div class="sub">This firmware can't update over WiFi yet: flash 1.10 or later over USB once.</div>`:""}
             ${_.online&&(!w.board||w.board==="unknown")&&M?`<div class="sub">This firmware doesn't say which board it is: pick the file built for this board (e.g. N8R2 vs N16R8).</div>`:""}`}
      </div>`}async function E(_,w=!1){let P=u.find(M=>M.id===_),T=vu.get(_)??P?.best?.name??P?.compatible[0];if(T&&!(!w&&!confirm(`Update ${P?.name} to ${d.find(M=>M.name===T)?.version??T}? Its lights go dark for about a minute.`))){try{await on(`/api/devices/${_}/update`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({file:T})})}catch(M){alert(M.message)}clearTimeout(uc),uc=window.setTimeout(t,300)}}}function r(){if(!Ln)return"";let u=window.isSecureContext&&"serial"in navigator,d=Hi;return`<h2>Build firmware</h2>
      ${Ln.ok?`
      <p class="hint">Builds ESPectacle for a board with your WiFi${Ln.settings.wifiSsid?` (<b>${Ot(Ln.settings.wifiSsid)}</b>)`:" (none set: Settings \u2192 Firmware builds)"} baked in,
        so a new controller joins your network straight away. Then install it over USB from this browser.</p>
      <div class="grid2 build-form">
        <label class="field">Board <select data-f="board">${Ln.boards.map(g=>`<option value="${Ot(g.id)}" ${g.id===_n.board?"selected":""}>${Ot(g.id)}</option>`).join("")}</select></label>
        <label class="field">Name <input data-f="name" placeholder="Front tree" value="${Ot(_n.name)}"></label>
        <label class="field">LED data pin <input data-f="pin" type="number" min="0" max="48" value="${Ot(_n.pin)}"></label>
        <label class="field">LEDs on it <input data-f="leds" type="number" min="1" max="1500" value="${Ot(_n.leds)}"></label>
      </div>
      <p class="sub">${Ot(Ln.boards.find(g=>g.id===_n.board)?.label??"")}</p>
      <div class="row"><button data-build ${d&&(d.state==="building"||d.state==="queued")?"disabled":""}>Build</button>
        ${d?`<span class="sub">${d.state==="building"?"Building\u2026":d.state==="queued"?"Waiting\u2026":d.state==="done"?`Built ${Ot(d.version??"")}`:`Failed: ${Ot(d.error??"")}`}</span>`:""}</div>
      ${d?`<pre class="code build-log" data-log>${Ot(d.log.slice(-400).join(`
`))}</pre>`:""}
      ${d?.state==="done"&&!d.options?.updateController?`<div class="row install">
        ${u?`<esp-web-install-button manifest="/api/builds/${d.id}/manifest.json"><button slot="activate">Install over USB\u2026</button></esp-web-install-button>`:'<span class="hint">USB install works in Chrome or Edge at http://localhost:8080 on the computer the board is plugged into.</span>'}
        <a class="button-like" href="/api/builds/${d.id}/files/factory.bin" download="espectacle-${Ot(d.version??"")}-${Ot(d.options?.board??"")}-factory.bin">Download (flash at 0x0)</a>
      </div><p class="hint">Plug the board into this computer with USB first (S2 Mini: hold button 0 and tap RST to get into the bootloader). After installing it joins your WiFi and appears above under New controllers.</p>`:""}`:`<p class="warn">${Ot(Ln.reason??"Building isn't available.")}</p>`}`}function a(){i.querySelectorAll(".build-form [data-f]").forEach(d=>{d.oninput=d.onchange=()=>{if(_n[d.dataset.f]=d.value,d.dataset.f==="board"){let g=i.querySelector(".build-form + .sub");g&&(g.textContent=Ln?.boards.find(y=>y.id===d.value)?.label??"")}}}),i.querySelector("[data-build]")?.addEventListener("click",()=>void o({board:_n.board,name:_n.name,pin:_n.pin,leds:_n.leds}));let u=i.querySelector("[data-log]");u&&(u.scrollTop=u.scrollHeight),i.querySelector("esp-web-install-button")&&jb()}async function o(u){try{Hi=await on("/api/builds",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(u)}),l()}catch(d){alert(d.message)}}function l(){if(clearTimeout(xu),!Hi)return;let u=Hi.log.length;on(`/api/builds/${Hi.id}?from=${u}`).then(d=>{Hi={...d,log:Hi.log.concat(d.log)};let g=i.querySelector("[data-log]");if(g&&d.state==="building"){let y=g.scrollTop+g.clientHeight>=g.scrollHeight-20;g.textContent=Hi.log.slice(-400).join(`
`),y&&(g.scrollTop=g.scrollHeight)}else t();(d.state==="building"||d.state==="queued")&&(xu=window.setTimeout(l,1e3))}).catch(()=>{xu=window.setTimeout(l,3e3)})}function c(u){let d=qn,g=d.draft,y=u.info??{},m=[...new Set([...y.pins??_u,...g.strings.map(E=>E.pin)])].sort((E,_)=>E-_),p=g.strings.map((E,_)=>`<div class="srow" data-k="${_}">
        <label class="field">GPIO <select data-s="pin">${m.map(w=>`<option value="${w}" ${w===E.pin?"selected":""}>${w}</option>`).join("")}</select></label>
        <label class="field">LEDs <input data-s="count" type="number" min="1" max="1500" inputmode="numeric" value="${E.count}"></label>
        <label class="field">Colour order <select data-s="order">${Yb.map(w=>`<option ${w===E.order?"selected":""}>${w}</option>`).join("")}</select></label>
        <button data-s-del class="secondary" title="Remove string ${_+1}" aria-label="Remove string ${_+1}" ${g.strings.length<2&&!g.speaker.on?"disabled":""}>\u2715</button>
        <label class="field off">Bit speed <select data-s="khz">${[...new Set([...Em.map(w=>w[0]),E.khz])].map(w=>`<option value="${w}" ${w===E.khz?"selected":""}>${Ot(Em.find(P=>P[0]===w)?.[1]??`${w} kHz`)}</option>`).join("")}</select></label>
        <label class="field off">Always off <span class="sub">${E.off.length?`${qu(E)} LEDs`:""}</span>
          <input data-s="off" placeholder="none - e.g. 1-30, 100-120" value="${Ot(E.offText)}" autocomplete="off"></label>
      </div>`).join(""),x=g.strings.some(E=>E.off.length)&&u.info&&!u.info.offLeds?`<p class="hint warn-text">This controller's firmware doesn't know about LEDs that are always off yet: props and scans skip them already, but they only stay dark once it's updated (Update firmware).</p>`:"",v=g.strings.some(E=>E.khz!==800)&&u.info&&!u.info.khz?`<p class="hint warn-text">This controller's firmware always sends at 800 kHz; update it (Update firmware) to use another bit speed.</p>`:"";return`<div class="device setup on" data-setup-card="${u.id}">
      <div class="title"><span class="dot ${u.online?"on":""}"></span><b>Set up ${Ot(u.name)}</b><span class="sub">${Ot(u.host)}</span></div>
      <label class="field">Name <input data-s="name" maxlength="31" value="${Ot(g.name)}"></label>
      <div class="strings-head"><span>LED strings</span><span class="sub" data-s-total></span></div>
      <div class="srows">${p||'<p class="sub">None: this controller is only a speaker.</p>'}</div>
      ${x}${v}
      ${g.strings.length<4?'<button data-s-add class="secondary">+ String</button>':""}
      ${y.audio?`<div class="strings-head"><span>Speaker</span><span class="sub">${y.speaker?y.speaker.ready?y.speaker.playing?"playing":"ready":'<span class="warn">not starting: check the pins</span>':""}</span></div>
      <label class="check"><input type="checkbox" data-sp="on" ${g.speaker.on?"checked":""}> An I2S amplifier (MAX98357A) plays the shows' music</label>
      ${g.speaker.on?`<div class="srow">
        ${["bclk","lrc","din"].map(E=>`<label class="field">${{bclk:"BCLK",lrc:"LRC",din:"DIN"}[E]} <select data-sp="${E}">${m.map(_=>`<option value="${_}" ${_===g.speaker[E]?"selected":""}>${_}</option>`).join("")}</select></label>`).join("")}
        <label class="field">Volume <input data-sp="vol" type="range" min="0" max="100" value="${g.speaker.vol}"></label></div>
      <p class="sub">Wire the board's BCLK, LRC and DIN to these GPIOs, VIN to 5 V and GND to ground. It plays a show's music whenever the
        server plays the show (schedules, Home Assistant), in step with this controller's lights, alongside any Home Assistant speaker.
        The server's address (Settings \u2192 Firmware builds) must be set so it can fetch the music.</p>`:""}`:""}
      <label class="field">Current limit in amps (0 = off) <input data-s="amps" type="number" min="0" max="60" step="0.25" inputmode="decimal" value="${g.amps}"></label>
      <p class="sub">The controller dims everything to stay under this estimate. Set it a little below what its power supply gives.</p>
      <p class="hint warn-text" data-s-why></p>
      <div class="row">
        <button data-s-save>${d.saving?"Saving\u2026":"Save to controller"}</button>
        <button data-s-cancel class="secondary">Cancel</button>
        <button data-s-forget class="danger" title="Remove this controller from the project">Remove\u2026</button>
      </div>
      ${d.message?`<p class="hint">${Ot(d.message)}</p>`:""}
      <p class="sub">WS2812B strips are usually GRB, WS2811 bullet pixels RGB, and SK6812 RGBW GRBW. If the colours look wrong, try
        another order. Moving a string to another pin keeps its prop's scan; if you change its LED count, the prop asks which LEDs changed.
        <b>Always off</b> LEDs (a lead-in run, LEDs hidden behind something) never light and belong to no prop: props wired over
        them skip them. <b>Bit speed</b>: leave it at 800 kHz unless LEDs after the first group show wrong colours or flicker (some curtain lights
        with a small repeater board between groups need 650 kHz). No rescan needed: props keep their LEDs' positions (ones switched back on go between their neighbours) and drawn shapes are redrawn.</p>
    </div>`}function h(u){let d=i.querySelector("[data-setup-card]");if(!d||!qn)return;let g=qn,y=u.find(b=>b.id===g.id);if(!y){qn=null;return}let m=()=>{let b=g.draft,x=b.strings.reduce((C,L)=>C+(L.count||0),0),v=Number(y.info?.maxLeds)||1500,E=b.strings.map(C=>C.pin),_=C=>C.map(L=>({pin:L.pin,count:L.count,order:L.order??"GRB",off:L.off??[],khz:L.khz??800})),w=C=>C.on?[C.bclk,C.lrc,C.din,C.vol]:null,P=JSON.stringify({n:b.name,s:_(b.strings),a:b.amps,p:w(b.speaker)})===JSON.stringify({n:y.name,s:_(y.strings),a:(y.maxMilliamps??0)/1e3,p:w(wm(y.info))}),T=b.speaker,M=T.on?[T.bclk,T.lrc,T.din]:[];return d.querySelector("[data-s-total]").textContent=`${x} of ${v} LEDs`,b.name.trim()?new Set(E).size!==E.length?"Two strings use the same GPIO pin; each needs its own.":!b.strings.length&&!T.on?"Add an LED string, or set up a speaker.":new Set(M).size!==M.length?"The speaker needs three different GPIO pins.":M.some(C=>E.includes(C))?"A speaker pin is also an LED string's pin.":b.strings.some(C=>!(C.count>=1))?"Each string needs at least 1 LED.":b.strings.some(C=>C.offBad)?"Write the LEDs to keep off like 1-30, 100-120 (numbered from 1, within the string).":b.strings.some(C=>C.off.length>8)?"At most 8 runs of LEDs that are always off per string.":x>v?`${x} LEDs in total; a controller can drive at most ${v}.`:b.amps>=0&&b.amps<=60?y.online?P?"No changes to save.":"":"It isn't responding, so changes can't be sent to it right now.":"The current limit must be between 0 and 60 A.":"Give the controller a name."},p=()=>{let b=m();d.querySelector("[data-s-why]").textContent=b,d.querySelector("[data-s-save]").disabled=!!b||g.saving};d.querySelectorAll("[data-s]").forEach(b=>{b.oninput=b.onchange=()=>{let x=b.closest(".srow")?.dataset.k,v=b.dataset.s;if(v==="name")g.draft.name=b.value;else if(v==="amps")g.draft.amps=Number(b.value);else if(x!==void 0){let E=g.draft.strings[Number(x)];if(v==="pin"||v==="count"?E[v]=Math.round(Number(b.value)):v==="order"?E.order=b.value:v==="khz"&&(E.khz=Number(b.value)),v==="off"||v==="count"){v==="off"&&(E.offText=b.value);let _=Xu(E.offText,E.count);E.offBad=!_,_&&(E.off=_)}}p()}}),d.querySelectorAll("[data-sp]").forEach(b=>{b.oninput=b.onchange=()=>{let x=b.dataset.sp;if(x==="on"){let v=g.draft.speaker;v.on=b.checked;let E=(y.info?.pins??_u).filter(_=>!g.draft.strings.some(w=>w.pin===_));v.on&&![v.bclk,v.lrc,v.din].every(_=>E.includes(_))&&E.length>=3&&([v.bclk,v.lrc,v.din]=E.slice(0,3)),n();return}g.draft.speaker[x]=Math.round(Number(b.value)),p()}}),d.querySelectorAll("[data-s-del]").forEach(b=>b.onclick=()=>{g.draft.strings.splice(Number(b.closest(".srow").dataset.k),1),n()}),d.querySelector("[data-s-add]")?.addEventListener("click",()=>{let b=new Set(g.draft.strings.map(v=>v.pin)),x=y.info?.pins??_u;g.draft.strings.push({pin:x.find(v=>!b.has(v)&&v>=16)??x.find(v=>!b.has(v))??17,count:50,order:g.draft.strings[0]?.order??"GRB",off:[],offText:"",khz:800}),n()}),d.querySelector("[data-s-cancel]").onclick=()=>{qn=null,n()},d.querySelector("[data-s-forget]").onclick=async()=>{if(confirm(`Remove ${y.name} from the project? Its props keep their scans; add it again any time.`))try{await on(`/api/devices/${encodeURIComponent(y.id)}`,{method:"DELETE"}),qn=null,t()}catch(b){alert(b.message)}},d.querySelector("[data-s-save]").onclick=async()=>{g.saving=!0,g.message="",n();try{await on(`/api/devices/${encodeURIComponent(y.id)}/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:g.draft.name.trim(),maxMilliamps:Math.round(g.draft.amps*1e3),strings:g.draft.strings.map(b=>({pin:b.pin,count:b.count,order:b.order,off:b.off,khz:b.khz})),...y.info?.audio?{speaker:g.draft.speaker.on?{bclk:g.draft.speaker.bclk,lrc:g.draft.speaker.lrc,din:g.draft.speaker.din,vol:g.draft.speaker.vol}:!1}:{}})}),qn=null,t()}catch(b){g.saving=!1,g.message=`Couldn't save: ${b.message}`,n()}},p()}function f(u){return u.update?.state==="uploading"||u.update?.state==="restarting"}}var Um=!1,et=i=>document.getElementById(i),_r=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),Kb=i=>parseInt(i.slice(1),16),Am=[.33,0,.58,.12,.83,.48,.07,.7],xc=i=>pM(Am[i%Am.length],.85,1),Nt,gs=0,Ie,yt,Xn,_e,Nm=[],gc=0,Cm=0,Rm=0,br=!1,Mr=!1,Me=null,Ru;async function Qb(){try{await km()}catch(i){if(i instanceof Rr)return tM();throw i}}function tM(){et("login").hidden=!1,et("login-form").onsubmit=async i=>{i.preventDefault();try{await en.login(et("password").value),et("login").hidden=!0,await km()}catch{et("login-error").textContent="Wrong password"}}}async function km(){let i=await en.project();Nt=i.data,gs=i.revision,yt={...Nt.state},sM(),fM(),Xn||(Xn=await Lr.load(),Ru=new ec,_e=new zl(et("view")),qp((t,e)=>_e.setDirArrow(t,e)),Xp(t=>_e.lookAlong(t)),et("vc-reset").onclick=()=>_e.resetView(),Iu=new oc({view:_e,data:()=>Nt,layout:()=>Ie,moved:()=>{Sr(),mi()},done:()=>{mi(),yc()},started:()=>mc?.stop()},et("vc-move"),et("move-hint")),eM(),lM(),document.querySelectorAll(".tabs button").forEach(t=>t.onclick=()=>vc(t.dataset.tab)),requestAnimationFrame(Hm),dM(),$m(),bm(et("tab-schedule")),vc((()=>{try{return localStorage.getItem("tl-tab")??"look"}catch{return"look"}})())),Sr(),yc(),Lu(),Pu(),await Bm(),ys()}function eM(){let i=(()=>{try{return JSON.parse(localStorage.getItem("tl-view")??"{}")}catch{return{}}})(),t={scan:i.scan??_e.scanLevel,glow:i.glow??_e.glow,unlit:i.unlit??_e.unlitLevel,detail:i.detail??_e.detail},e=()=>{_e.setScanLevel(t.scan),_e.glow=t.glow,_e.unlitLevel=t.unlit,_e.detail=t.detail;try{localStorage.setItem("tl-view",JSON.stringify(t))}catch{}};for(let[n,s]of[["vc-scan","scan"],["vc-glow","glow"],["vc-unlit","unlit"],["vc-detail","detail"]]){let r=et(n);r.value=String(t[s]),r.oninput=()=>{t[s]=Number(r.value),e()}}e()}function Fm(){uu(et("tab-shows"),Nt,nM,mi)}function nM(i){Me?.close(),vc("shows"),Me=new ic({data:()=>Nt,layout:()=>Ie,save:mi,plantColor:t=>_r(xc(t)),closed:iM},i,et("editor-pane"),et("tab-shows"))}function iM(){Me?.close(),Me=null,Fm();let i=ue(yt.fx);$n(i?.usesView?vs()??hn(90,0):vs(),!!i?.usesView)}function Om(){let i=et("power");document.activeElement!==i&&(i.checked=Nt.state.on!==!1)}function sM(){let i=et("power");i.onchange=async()=>{let t=i.checked;try{let e=await fetch("/api/ha/look",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({on:t})});if(!e.ok)throw new Error((await e.json().catch(()=>({}))).error??`${e.status}`);Nt.state.on=t,yt.on=t}catch(e){i.checked=!t,alert(`Couldn't switch the lights ${t?"on":"off"}: ${e.message}`)}},Om()}function Pu(){Om(),Ra(),!et("tab-scenes").hidden&&!et("tab-scenes").contains(document.activeElement)&&Wm(),Iu?.reset(),Me?Me.refresh():Fm(),et("tab-schedule").hidden||Xm()}var Pm=null,bu=!1;async function Bm(){let i=Nt.area?.date??null;if(i===Pm&&bu||i===null&&bu)return;bu=!0;let t=await en.area(),e=t&&xd(t);e&&(_e.setArea(e.positions,e.colors),Pm=i)}function Sr(){Ie=ju(Nt),_e.setFront(Ia(Nt)),Xn.setZoneFrames(Ie.zoneFrames);let i=new Map;Ie.placed.forEach((n,s)=>i.set(`${n.controllerID}#${n.index}`,s)),Nm=Ie.controllers.map(n=>{let s=new Int32Array(n.geo.length).fill(-1);for(let r=0;r<n.geo.length;r++)s[r]=i.get(`${n.id}#${r}`)??-1;return{base:n.base,geo:Lr.packGeo(n.geo),ledSlots:s}}),gc=Ie.placed.length,Ru.setLayout(Ie,Ia(Nt));let t=[];for(let n of Nt.plants){if(!n.map?.portable||tn(Nt,n))continue;let s=n.rotation*Math.PI/180,r=Math.cos(s),a=Math.sin(s);for(let o of n.map.leds)t.push(o.x*r+o.z*a+n.x,o.y+n.y,-o.x*a+o.z*r+n.z)}_e.setGhosts(new Float32Array(t));let e=new Map(Nt.plants.map(n=>[n.id,n]));_e.setLEDs(Ie.placed.map(n=>({x:n.yard[0],y:n.yard[1],z:n.yard[2],plant:n.plantID,q:e.get(n.plantID)?.map?.leds[n.ledIndex]?.quality??3}))),_e.setPlantRings(Nt.plants.map((n,s)=>({p:n,i:s})).filter(({p:n})=>tn(Nt,n)).map(({p:n,i:s})=>({x:n.x,y:n.y,z:n.z,r:n.map.radius,color:xc(s)}))),et("empty").hidden=gc>0}var rM=Uint8Array.from({length:256},(i,t)=>Math.round(255*Math.pow(t/255,2.2))),Mu=!1;function aM(i){if(Mu||!i.length)return;let t=i.reduce((s,r)=>s+r.rgb.length,0),e=new Uint8Array(t),n=0;for(let s of i){for(let r=0;r<s.rgb.length;r++)e[n+r]=rM[s.rgb[r]];n+=s.rgb.length}Mu=!0,fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:e,headers:{"Content-Type":"application/octet-stream","X-Controllers":i.map(s=>`${s.id}:${s.rgb.length/3}`).join(",")}}).then(s=>{if(!s.ok&&s.status!==204)throw new Error(`${s.status}`)}).catch(s=>Me?.setProjecting(!1,String(s.message))).finally(()=>{Mu=!1})}var Lm=0,oM=Date.now();function Hm(i){if(requestAnimationFrame(Hm),i-Lm>=24&&gc){Lm=i;let t=new Float32Array(gc*3),e=yt.on&&Nt.state.on!==!1?yt.bri/255:0,n=Date.now(),s=Intl.DateTimeFormat().resolvedOptions().timeZone,r={fx:yt.fx,pal:yt.pal,bri:255,scl:yt.scl,rate:bs(yt.spd),c1:yt.c1,c2:yt.c2,dir:vs(),text:di(yt.fx)?{text:ba(yt.text),box:cM(),target:yt.fx===202?Ma(yt.target,n,s):0}:null};Xn.setWall(n),Me&&(Me.tick(),Xn.setZones(Me.zonesNow()));let a=(Nt.state.bri??255)/255,o=Me?null:(et("tab-scenes").hidden?null:pu(Nt))??(Nt.state.on!==!1?rc(Nt,Nt.state.scene)??null:null),l=o?xm(o,Nt,Ie,n-oM):null,c=Me||l?null:Qp(yt,n,s),h=c&&!di(c.params.fx)?c:null,f=Me?Me.onlineNow():h?[h]:[],u=f.length?Ru.render(f,Zp):null,d=Me?[]:lm(Nt,Ie,n,s),g=new Set(d.map(p=>p.zone)),y=!!Me?.projecting,m=[];for(let[p,b]of Nm.entries()){if(!b.geo.length)continue;l&&Xn.setZones(l);let x=Me||l?Xn.renderZones(b.geo,b.base):Xn.render(b.geo,r,n,b.base,0),v=null;if(d.length){x=x.slice(),Xn.setZones(d);let T=Xn.renderZones(b.geo,b.base);v=new Uint8Array(b.geo.length/16);for(let M=0;M<v.length;M++)g.has(b.geo[M*16+14])&&(v[M]=1,x[M*3]=T[M*3],x[M*3+1]=T[M*3+1],x[M*3+2]=T[M*3+2])}let E=u?.mask[p],_=u?.rgb[p];if(E&&_){x=x.slice();for(let T=0;T<E.length&&T*3<x.length;T++)E[T]&&!v?.[T]&&(x[T*3]=_[T*3],x[T*3+1]=_[T*3+1],x[T*3+2]=_[T*3+2])}y&&m.push({id:Ie.controllers[p].id,rgb:x.slice()});let w=Me||l?a:e,P=(yt.bri??255)/255;for(let T=0;T<b.ledSlots.length;T++){let M=b.ledSlots[T];if(M<0)continue;let C=v?.[T]?P:w;t[M*3]=x[T*3]*C,t[M*3+1]=x[T*3+1]*C,t[M*3+2]=x[T*3+2]*C}}_e.setColors(t),y&&aM(m)}_e.render()}function lM(){let i=et("effects");for(let n of Ua){let s=document.createElement("button");s.textContent=n.name,s.dataset.fx=String(n.id),n.online&&(s.classList.add("online"),s.title="Online: drawn by the server and streamed to the lights"),s.onclick=()=>{!!ue(yt.fx)?.usesView!=!!n.usesView&&(yt.dirYaw=null,yt.dirPitch=null),yt.fx=n.id,fi()},i.appendChild(s)}let t=et("palettes");for(let n of un){let s=document.createElement("button");s.dataset.pal=String(n.id),s.innerHTML=`<div class="swatch"></div><span class="name">${n.name}</span>`,s.onclick=()=>{yt.pal=n.id,fi()},t.appendChild(s)}for(let n of["bri","spd","scl"])et(n).oninput=s=>{yt[n]=Number(s.target.value),fi()};for(let n of["c1","c2"])et(n).oninput=s=>{yt[n]=Kb(s.target.value),fi()};et("look-target").onchange=n=>{yt.target=gr(n.target.value),fi(!0)},et("look-xmas").onclick=()=>{yt.target=null,fi()};let e=()=>{yt.text=cr(Number(et("look-font").value),et("look-during").value,et("look-text").value,Um),fi(!0)};et("look-text").oninput=et("look-during").oninput=e,et("look-font").onchange=e,et("live").onchange=()=>{et("live").checked&&zm()},et("load-look").onclick=()=>{yt={...Nt.state},Lu()}}var fc={layout:null,dir:"",box:null};function cM(){let i=vs(),t=String(i);return(fc.layout!==Ie||fc.dir!==t)&&(fc={layout:Ie,dir:t,box:_a(Ie,null,i)}),fc.box}function vs(){return Ar(yt.fx)&&yt.dirYaw!=null&&yt.dirPitch!=null?hn(yt.dirYaw,yt.dirPitch):null}var Su=-1;function Lu(i=!1){let t=ue(yt.fx)??jn[0],e=et("dir-row"),n=Ar(yt.fx);e.hidden=!n,n?(!i||Su!==yt.fx)&&(Su=yt.fx,va(e,{yaw:yt.dirYaw??null,pitch:yt.dirPitch??null},{camera:t.usesView,defaultLabel:t.dirDefault},o=>{yt.dirYaw=o.yaw,yt.dirPitch=o.pitch,fi(!0)})):(Su=-1,Me||$n(null)),document.querySelectorAll("#effects button").forEach(o=>o.classList.toggle("active",Number(o.dataset.fx)===yt.fx)),document.querySelectorAll("#palettes button").forEach(o=>{let l=un[Number(o.dataset.pal)],c=l.id===0?[yt.c1,yt.c2]:l.colors;o.querySelector(".swatch").style.background=`linear-gradient(90deg, ${c.map(_r).join(", ")})`,o.classList.toggle("active",l.id===yt.pal)}),et("palette-row").hidden=!t.usesPalette;let s=t.usesPalette&&yt.pal===0;et("c1-row").hidden=!(t.usesColor1||s),et("c2-row").hidden=!(t.usesColor2||s),et("c1").value=_r(yt.c1),et("c2").value=_r(yt.c2),et("bri").value=String(yt.bri),et("spd").value=String(yt.spd),et("scl").value=String(yt.scl),et("scl-label").textContent=t.scaleLabel??"Scale",et("text-row").hidden=!t.usesText,et("text-row").firstChild.textContent=t.usesTarget?"When it gets there, show ":"Text ",et("look-text").placeholder=t.usesTarget?"MERRY CHRISTMAS":"Merry Christmas",et("target-row").hidden=!t.usesTarget,document.activeElement!==et("look-target")&&(et("look-target").value=yt.target?mr(yt.target):""),Um=!!t.usesTarget,et("during-row").hidden=et("during-hint").hidden=!t.usesTarget,et("font-row").hidden=!t.usesText;let r=lr(yt.text,!!t.usesTarget);et("look-font").value=String(r.font),et("look-text").value!==r.after&&(et("look-text").value=r.after),et("look-during").value!==r.during&&(et("look-during").value=r.during),et("online-note").hidden=!t.online,et("text-note").hidden=!t.textFx;let a=et("media-row");t.usesMedia&&a.dataset.fx!==String(yt.fx)&&(a.dataset.fx=String(yt.fx),Kl(a,yt.media,o=>{yt.media=o,fi(!0)})),t.usesMedia||(a.dataset.fx=""),a.hidden=!t.usesMedia}function fi(i=!1){Lu(i),et("live").checked&&(clearTimeout(Rm),Rm=window.setTimeout(zm,120))}async function zm(){try{let i=await en.setLights({...yt,on:Nt.state.on!==!1,dir:vs()}),t=i.filter(e=>!e.ok).length;et("live-status").textContent=t?`${t} of ${i.length} controllers didn't respond`:`Sent to ${i.length} controller${i.length===1?"":"s"}`}catch(i){et("live-status").textContent=String(i.message)}}var mc=null,Iu=null;function yc(){du(et("plants"),{editLEDs:(i,t,e)=>{mc?.stop(),Iu?.set(!1),mc=new ac({view:_e,data:()=>Nt,layout:()=>Ie,changed:()=>{Sr(),mi()}},i,t,()=>{mc=null,e()})},data:()=>Nt,changed:()=>{Sr(),mi()},plantColor:i=>_r(xc(i)),lookFromStreet:()=>_e.lookAlong([0,0,-4096])})}function mi(){Mr=!0,ys(),clearTimeout(Cm),Cm=window.setTimeout(hM,800)}async function hM(){if(br){mi();return}br=!0;try{gs=(await en.saveProject(Nt,gs)).revision,Mr=!1}catch(i){i instanceof Pr?(Nt=i.current.data,gs=i.current.revision,Mr=!1,Sr(),yc(),Pu(),ys("The project changed elsewhere, so your last edit was replaced by the newer copy.")):ys(`Couldn't save: ${i.message}`)}finally{br=!1,ys(),uM()}}async function Vm(){let i=et("prop-looks");if(et("tab-look").offsetParent)try{let t=await fetch("/api/ha/state",{credentials:"same-origin"}),n=((t.ok?await t.json():{}).props??[]).filter(o=>o.own);if(i.hidden=!n.length,!n.length)return;let s=o=>`<b>${pi(o.name)}</b> (${o.on?pi(o.effect):"off"})`,r=n.filter(o=>o.fixed),a=n.filter(o=>!o.fixed);i.innerHTML=[r.length?`${r.map(s).join(", ")} always ${r.length===1?"shows its":"show their"} own look (Props tab), whatever the look below.`:"",a.length?`${a.map(s).join(", ")} ${a.length===1?"has its":"have their"} own look from Home Assistant until the look
        changes: the 3D view shows the look below on ${a.length===1?"it":"them"}, the real lights don't.`:""].filter(Boolean).join(" ")+' <button id="props-follow" class="secondary">Use this look on every prop now</button>',et("props-follow").onclick=async()=>{await fetch("/api/ha/props/follow",{method:"POST",credentials:"same-origin"}).catch(()=>{}),i.hidden=!0,wa()}}catch{}}setInterval(()=>{Vm()},8e3);var xr="",Im=0,Eu=0;async function Gm(){try{let i=await en.geometryStatus(),t=o=>Nt?.controllers.find(l=>l.id===o)?.name??o,e=Object.keys(i.controllers).filter(o=>i.controllers[o]!=="none"),n=o=>e.filter(l=>i.controllers[l]===o),s=n("offline"),r=n("old"),a=s.length?` (${s.length} offline: ${s.length===1?"it gets":"they get"} them when back)`:"";return e.length?i.sending?xr=' \xB7 <span class="geo">Updating the lights\u2026</span>':r.length?xr=` \xB7 <span class="geo warn" title="${pi(r.map(t).join(", "))}">${r.length===e.length-s.length?"Lights":`${r.length} controller${r.length===1?"":"s"}`} not updated</span>`:s.length===e.length?xr=' \xB7 <span class="geo">Lights offline: they get the positions when back</span>':xr=` \xB7 <span class="geo ok" title="${pi(n("current").map(t).join(", "))}">\u2713 Lights updated${a}</span>`:xr="",ys(),i.sending||r.length>0}catch{return!1}}function uM(){Eu=Date.now()+2e4,clearTimeout(Im);let i=async()=>{await Gm()&&Date.now()<Eu&&(Im=window.setTimeout(i,1e3))};i()}function dM(){let i=new EventSource("/api/events");i.onmessage=async t=>{let{revision:e}=JSON.parse(t.data);if(e>gs&&!Mr&&!br){let n=await en.project();Nt=n.data,gs=n.revision,Sr(),yc(),Pu(),await Bm(),ys()}}}async function $m(){try{let i=await en.status(),t=et("controllers");t.innerHTML="";for(let e of Nt.controllers){let n=document.createElement("span");n.className="dot"+(i[e.id]?" on":""),n.title=`${e.name} \u2013 ${i[e.id]?"online":"offline"}`,t.appendChild(n)}Date.now()>Eu&&await Gm()}catch{}setTimeout($m,5e3)}var wu="";function ys(i){i!==void 0&&(wu=i);let t=Nt?Ie?.placed.length??0:0;et("sync").innerHTML=(wu?`<span class="banner">${pi(wu)}</span><br>`:"")+`${Mr||br?"Saving\u2026":`Saved \xB7 revision ${gs}`} \xB7 ${t} mapped LEDs${Mr||br?"":xr}`}var pc={look:"Look",plants:"Props",shows:"Shows",scenes:"Scenes",schedule:"Schedule",devices:"Devices",settings:"Settings"},Dm="";function vc(i){pc[i]||(i="look"),document.querySelectorAll(".tabs button").forEach(t=>{t.classList.toggle("active",t.dataset.tab===i),t.setAttribute("aria-selected",String(t.dataset.tab===i))});for(let t of Object.keys(pc))et(`tab-${t}`).hidden=t!==i;if(i!=="shows"&&Me?.projecting&&Me.setProjecting(!1),et("tab-title").textContent=pc[i],document.title=`${pc[i]} \xB7 ESPectacle`,i==="schedule"&&Xm(),i==="scenes"&&Wm(),i==="look"){let t=ue(yt.fx);rc(Nt,Nt.state.scene)?$n(null):$n(t?.usesView?vs()??hn(90,0):vs(),!!t?.usesView)}else Dm==="scenes"&&$n(null);Dm=i,i==="settings"&&Sm(et("tab-settings"),()=>Nt),i==="look"&&Vm(),i==="devices"&&Tm(et("tab-devices"));try{localStorage.setItem("tl-tab",i)}catch{}}function Wm(){vr(et("tab-scenes"),{data:()=>Nt,layout:()=>Ie,save:mi,plantColor:i=>_r(xc(i)),useScene:qm})}async function qm(i){try{let t=await fetch("/api/ha/look",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({scene:i})});if(!t.ok)throw new Error((await t.json().catch(()=>({}))).error??`${t.status}`);Nt.state.scene=i}catch(t){alert(`Couldn't change the scene: ${t.message}`)}Ra(),et("tab-look").hidden||vc("look")}function Ra(){let i=et("look-scene"),t=Bi(Nt),e=rc(Nt,Nt.state.scene),n=Au,s=!!n?.active||!!n?.pausedUntilEnd;i.innerHTML=(s?`<option value="${Tu}">Scheduled${n?.active?` \u2013 ${pi(n.active.name)}`:""}</option>`:"")+`<option value="">None \u2013 one effect for everything</option>${t.map(a=>`<option value="${a.id}">${pi(a.name)}</option>`).join("")}`,document.activeElement!==i&&(i.value=n?.active?Tu:e?.id??""),et("look-effect").hidden=!!e;let r=et("scene-note");r.hidden=!e&&!s&&t.length>0,r.innerHTML=n?.active?`The schedule <b>${pi(n.active.name)}</b> is playing. Pick a scene (or None) to show that instead until the
       schedule's time is up; <i>Scheduled</i> goes back to it.`:e?`The lights show the scene <b>${pi(e.name)}</b> whenever no show or schedule is playing (your ESPectacle server
       plays it, so it needs to be running). Edit it on the Scenes tab; pick <i>None</i> to go back to one effect.`+(n?.pausedUntilEnd?" A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.":"")+(Nt.state.on===!1?" <b>Lights on is off</b>, so it isn't showing now.":""):n?.pausedUntilEnd?"A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.":"No scenes yet: make one on the Scenes tab to show different effects on different props."}var Tu="__scheduled",Au=null;async function Cu(){try{let i=await fetch("/api/schedule/status",{credentials:"same-origin"}),t=i.ok?await i.json():null;JSON.stringify(t)!==JSON.stringify(Au)&&(Au=t,Ra())}catch{}}setInterval(()=>{!et("tab-look").hidden&&!document.hidden&&Cu()},1e4);function fM(){let i=et("look-scene");i.onchange=async()=>{i.value===Tu?await fetch("/api/schedule/resume",{method:"POST",credentials:"same-origin"}).catch(()=>{}):await qm(i.value||null),await Cu(),i.blur(),Ra()},Ra(),Cu()}function Xm(){yu(et("tab-schedule"),{data:()=>Nt,changed:mi})}function pi(i){return i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t])}function pM(i,t,e){let n=Math.floor(i*6),s=i*6-n,r=e*(1-t),a=e*(1-s*t),o=e*(1-(1-s)*t),[l,c,h]=[[e,o,r],[a,e,r],[r,e,o],[r,a,e],[o,r,e],[e,r,a]][n%6];return Math.round(l*255)<<16|Math.round(c*255)<<8|Math.round(h*255)}Qb();var mM="https://github.com/spinbot/espectacle";function Ym(){let i=document.querySelector("#side header");if(!i||document.querySelector(".demo-banner"))return;let t=document.createElement("div");t.className="demo-banner",t.innerHTML=`<strong>Demo</strong> \u2013 runs in your browser, with pretend controllers. Changes stay on this device.
    <span class="demo-actions"><a href="${mM}" target="_blank" rel="noopener">Get ESPectacle</a> \xB7 <a href="#" data-reset>Start again</a></span>`,t.querySelector("[data-reset]").onclick=n=>{n.preventDefault(),confirm("Start the demo again? Your changes in this browser are cleared.")&&yd()},i.after(t);let e=document.createElement("style");e.textContent=`.demo-banner { margin: 6px 0 10px; padding: 8px 10px; border-radius: 10px; font-size: 13px; line-height: 1.4;
      background: rgba(255,181,74,.12); border: 1px solid rgba(255,181,74,.45); color: var(--text); }
    .demo-banner a { color: #ffb54a; } .demo-actions { white-space: nowrap; }`,document.head.appendChild(e)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ym):Ym();function gi(i,t=i){let e=()=>{let r=window.goatcounter;return r?.count?(r.count({path:i,title:t,event:!0}),!0):!1};if(e())return;let n=0,s=window.setInterval(()=>{(e()||++n>20)&&clearInterval(s)},500)}var gM=i=>i.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");document.addEventListener("click",i=>{let t=i.target?.closest?.("button, a");if(!t)return;let e=t.dataset;t.matches(".tabs button")&&e.tab?gi(`demo-tab-${e.tab}`):e.fx?gi(`demo-effect-${gM(ue(Number(e.fx))?.name??e.fx)}`):e.add?gi(`demo-add-${e.add}`):t.matches(".demo-banner [data-reset]")?gi("demo-start-again"):t.matches('.demo-banner a[href*="github"]')?gi("demo-get-espectacle"):t.matches("a[data-backup]")?gi("demo-backup"):t.matches("#t-play")&&gi("demo-show-play")},!0);document.addEventListener("change",i=>{i.target?.matches?.("input[data-restore]")&&gi("demo-restore"),i.target?.matches?.("#live")&&gi("demo-live-lights")},!0);
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
