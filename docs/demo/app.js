var Sc=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],Vu=i=>({enabled:!0,timeZone:i,items:[]}),zu=i=>{let t=/^(\d{1,2}):(\d{2})$/.exec(i??"");return t?Number(t[1])%24*60+Math.min(Number(t[2]),59):0};function ig(i,t){let e;try{e=new Intl.DateTimeFormat("en-US",{timeZone:t,weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}catch{e=new Intl.DateTimeFormat("en-US",{weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(i)}let n=s=>e.find(r=>r.type===s)?.value??"";return{day:Math.max(0,Sc.indexOf(n("weekday"))),minutes:Number(n("hour"))%24*60+Number(n("minute"))}}function sg(i,t,e){if(!i.days.length)return!1;let n=zu(i.start),s=zu(i.end);return n<s?i.days.includes(t)&&e>=n&&e<s:i.days.includes(t)&&e>=n||i.days.includes((t+6)%7)&&e<s}function Tr(i,t){if(!i?.enabled)return null;let{day:e,minutes:n}=ig(t,i.timeZone);return i.items.find(s=>s.enabled&&s.shows.length>0&&sg(s,e,n))??null}function Gu(i,t){if(!i?.enabled)return null;let e=Math.ceil(t.getTime()/6e4)*6e4,n=Tr(i,new Date(e-6e4));for(let s=0;s<7*24*60;s++){let r=new Date(e+s*6e4),a=Tr(i,r);if(a&&a!==n)return{schedule:a,at:r};n=a}return null}var nt=Math.fround,$u=32,Ac=31,Cc=[0,0,0,2048,-2048,4096,2048],Rc=i=>i<0?-Math.round(-i):Math.round(i),yi=(i,t,e)=>Math.min(Math.max(i,t),e),vi=i=>Math.min(i,Ac-1);function Gi(i){let t=(i.off??[]).map(([n,s])=>{let r=Math.trunc(n)||0,a=yi(r+(Math.trunc(s)||0),0,i.count),o=yi(r,0,i.count);return[o,a-o]}).filter(([,n])=>n>0).sort((n,s)=>n[0]-s[0]),e=[];for(let[n,s]of t){let r=e[e.length-1];r&&n<=r[0]+r[1]?r[1]=Math.max(r[1],n+s-r[0]):e.push([n,s])}return e}var Xu=i=>Gi(i).reduce((t,e)=>t+e[1],0);function Yu(i,t){let e=[];for(let n of i.split(/[,;\s]+/).filter(Boolean)){let s=/^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(n);if(!s)return null;let r=Number(s[1]),a=s[2]?Number(s[2]):r;if(r<1||a<r||r>t)return null;e.push([r-1,Math.min(a,t)-r+1])}return Gi({count:t,off:e})}var Zu=i=>(i??[]).map(([t,e])=>e===1?`${t+1}`:`${t+1}-${t+e}`).join(", ");function Wu(i,t,e,n){let s=i.strings[t],r=[],a=e,o=e+n;for(let[l,c]of Gi(s))if(!(l+c<=a)){if(l>=o)break;l>a&&r.push({controller:i,stringIndex:t,start:a,count:l-a}),a=Math.max(a,l+c)}return a<o&&r.push({controller:i,stringIndex:t,start:a,count:o-a}),r}function jn(i,t){let e=[];if(t.parts?.length){for(let n of t.parts){let s=i.controllers.find(l=>l.id===n.controller),r=s?.strings[n.string];if(!s||!r)continue;let a=yi(Math.trunc(n.start)||0,0,r.count),o=yi(Math.trunc(n.count)||0,0,r.count-a);o>0&&e.push(...Wu(s,n.string,a,o))}return e}for(let n of i.controllers)n.strings.forEach((s,r)=>{s.plantID===t.id&&e.push(...Wu(n,r,0,s.count))});return e}var bs=(i,t)=>jn(i,t).reduce((e,n)=>e+n.count,0);function en(i,t){if(!t.map)return!1;let e=bs(i,t);return e>0&&e===t.map.leds.length}function Ar(i,t,e){let n=i.leds.slice();if(t<=0)return i;if(n.length>t)n=e?n.slice(0,t):n.slice(n.length-t);else if(n.length<t){let s=e?n[n.length-1]:n[0],r=Array.from({length:t-n.length},()=>({x:s?.x??0,y:s?.y??0,z:s?.z??0,quality:0}));n=e?n.concat(r):r.concat(n)}return{...i,leds:n}}function ju(i){return{...i,leds:i.leds.slice().reverse()}}function Pc(i){let t=new Map,e=new Map;for(let n of i.controllers){let s=0;e.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a})),t.set(n.id,new Array(s).fill(null))}for(let n of i.plants)for(let s of jn(i,n)){let r=t.get(s.controller.id),a=e.get(s.controller.id)[s.stringIndex];for(let o=0;o<s.count;o++)r[a+s.start+o]=n.id}return t}function rg(i){let t=new Map;for(let n of i.controllers){let s=0;t.set(n.id,n.strings.map(r=>{let a=s;return s+=r.count,a}))}let e=[];for(let n of i.plants){if(!en(i,n))continue;let s=n.map,r=nt(nt(nt(n.rotation)*nt(Math.PI))/180),a=nt(Math.cos(r)),o=nt(Math.sin(r)),l=0;for(let c of jn(i,n)){let h=t.get(c.controller.id)?.[c.stringIndex]??0;for(let u=0;u<c.count&&!(l>=s.leds.length);u++){let d=s.leds[l++],f=nt(d.x),g=nt(d.y),y=nt(d.z),m=[nt(nt(f*a)+nt(y*o)),g,nt(nt(-f*o)+nt(y*a))];e.push({controllerID:c.controller.id,index:h+c.start+u,yard:[nt(m[0]+nt(n.x)),nt(m[1]+nt(n.y)),nt(m[2]+nt(n.z))],local:m,plantHeight:Math.max(nt(s.height),nt(.01)),plantRadius:Math.max(nt(s.radius),nt(.01)),quality:d.quality,plantID:n.id,ledIndex:l-1})}}}return e}var Da=i=>{let t=Number(i.yard?.front??0);return Number.isFinite(t)?t:0};function ag(i,t){if(!t)return i;let e=nt(nt(nt(t)*nt(Math.PI))/180),n=nt(Math.cos(e)),s=nt(Math.sin(e));return i.map(r=>{let[a,o,l]=r.yard;return{...r,yard:[nt(nt(a*n)-nt(l*s)),o,nt(nt(a*s)+nt(l*n))]}})}function og(i){if(!i.length)return null;let t=[...i[0].yard],e=[...i[0].yard];for(let r of i)for(let a=0;a<3;a++)t[a]=Math.min(t[a],r.yard[a]),e[a]=Math.max(e[a],r.yard[a]);let n=t.map((r,a)=>nt(nt(r+e[a])/2)),s=Math.max(...e.map((r,a)=>nt(r-t[a])));return{centre:n,half:Math.max(nt(s/2),nt(.05))}}var wc=(i,t)=>yi(Rc(nt(nt(t/i.half)*2048)),-32767,32767),Ec=(i,t)=>t.map((e,n)=>yi(nt(nt(nt(e-i.centre[n])/i.half)*2048),-32767,32767)),Tc=i=>yi(Rc(nt(i*65535)),0,65535);function qu(i,t){if(!i.length)return Cc.slice();let e=Ec(t,i[0].yard),n=[...e],s=[...e];for(let c of i){let h=Ec(t,c.yard);for(let u=0;u<3;u++)n[u]=Math.min(n[u],h[u]),s[u]=Math.max(s[u],h[u])}let r=n.map((c,h)=>nt(nt(c+s[h])/2)),a=nt(16);for(let c of i){let h=Ec(t,c.yard),u=nt(h[0]-r[0]),d=nt(h[2]-r[2]);a=Math.max(a,nt(Math.sqrt(nt(nt(u*u)+nt(d*d)))))}let o=c=>yi(Rc(c),-32767,32767),l=Math.max(...s.map((c,h)=>nt(c-n[h])));return[o(r[0]),o(r[1]),o(r[2]),o(Math.max(nt(l/2),64)),o(n[1]),o(Math.max(nt(s[1]-n[1]),16)),o(a)]}function Ju(i){let t=rg(i),e=ag(t,Da(i)),n=new Map(i.plants.map((h,u)=>[h.id,u])),s=og(e),r=new Map,a=Pc(i);for(let h of i.controllers){let u=[],d=a.get(h.id);h.strings.forEach(f=>{for(let g=0;g<f.count;g++){let y=d[u.length],m=y?n.get(y):void 0,p=m!==void 0?vi(m):Ac;u.push([0,0,0,f.count>1?Math.trunc(g*65535/(f.count-1)):0,g*2185&65535,32768,0,p])}}),r.set(h.id,u)}let o=[];if(s){let h=s.centre,u=f=>{let g=f.map((y,m)=>nt(y-h[m]));return nt(Math.sqrt(nt(nt(nt(g[0]*g[0])+nt(g[1]*g[1]))+nt(g[2]*g[2]))))},d=Math.max(e.reduce((f,g)=>Math.max(f,u(g.yard)),0),nt(.05));for(let f of e){let g=r.get(f.controllerID);if(!g||f.index>=g.length)continue;let y=f.yard.map((b,x)=>nt(b-h[x])),m=nt(nt(Math.atan2(f.local[2],f.local[0]))/nt(2*Math.PI));m<0&&(m=nt(m+1));let p=g[f.index][7];g[f.index]=[wc(s,y[0]),wc(s,y[1]),wc(s,y[2]),Tc(nt(f.local[1]/f.plantHeight)),Math.trunc(nt(m*65536))&65535,Tc(nt(nt(Math.sqrt(nt(nt(f.local[0]*f.local[0])+nt(f.local[2]*f.local[2]))))/f.plantRadius)),Tc(nt(u(f.yard)/d)),p]}for(let f=0;f<$u;f++){let g=new Set(i.plants.filter((y,m)=>vi(m)===f&&f!==Ac).map(y=>y.id));o=o.concat(qu(e.filter(y=>g.has(y.plantID)),s))}}else for(let h=0;h<$u;h++)o=o.concat(Cc);let l=0,c=i.controllers.map(h=>{let u={id:h.id,base:l,geo:r.get(h.id)};return l+=h.strings.reduce((d,f)=>d+f.count,0),u});return{placed:t,controllers:c,zoneFrames:o,groupFrame:h=>{if(!s)return Cc.slice();let u=new Set(h);return qu(h.length?e.filter(d=>u.has(d.plantID)):e,s)}}}var Cr=i=>!!(de(i)?.usesDirection||de(i)?.usesView),re=(i,t,e={})=>({id:i,name:t,usesPalette:!0,usesColor1:!1,usesColor2:!1,...e}),Jn=[re(0,"Solid",{usesPalette:!1,usesColor1:!0}),re(1,"Gradient",{scaleLabel:"Repeats",usesDirection:!0,dirDefault:"Up each prop"}),re(2,"Spiral",{scaleLabel:"Twists"}),re(3,"Stripes",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Twists"}),re(4,"Sweep",{scaleLabel:"Thickness",usesDirection:!0,dirDefault:"Random each pass"}),re(5,"Rings",{scaleLabel:"Rings",usesDirection:!0,dirDefault:"Up each prop"}),re(6,"Beam",{scaleLabel:"Beam width"}),re(7,"Pulse",{scaleLabel:"Rings"}),re(8,"Twinkle",{scaleLabel:"Density"}),re(9,"Glitter",{scaleLabel:"Sparkle"}),re(10,"Plasma",{scaleLabel:"Detail",usesDirection:!0,dirDefault:"Swirl in place"}),re(11,"Fire",{usesPalette:!1,scaleLabel:"Height"}),re(12,"Snow",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Flake size"}),re(13,"Chase",{scaleLabel:"Spacing"}),re(14,"Flash",{scaleLabel:"Decay"}),re(15,"Meteor",{scaleLabel:"Lane width",usesDirection:!0,dirDefault:"Falling"}),re(16,"Ripple",{scaleLabel:"Thickness"}),re(17,"Spin",{scaleLabel:"Twists",usesDirection:!0,dirDefault:"Around the vertical"}),re(18,"Clouds",{scaleLabel:"Cloud size",usesDirection:!0,dirDefault:"Drift right"}),re(19,"Bars",{scaleLabel:"Bars",usesView:!0}),re(20,"Wave",{scaleLabel:"Thickness",usesView:!0}),re(21,"Radar",{scaleLabel:"Trail",usesView:!0}),re(22,"Tunnel",{scaleLabel:"Rings",usesView:!0}),re(23,"Checker",{usesPalette:!1,usesColor1:!0,usesColor2:!0,scaleLabel:"Square size",usesView:!0})],Ua=[re(200,"Marquee",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0}),re(201,"Video",{usesPalette:!1,scaleLabel:"Zoom",usesView:!0,online:!0,usesMedia:!0}),re(202,"Countdown",{scaleLabel:"Text size",usesView:!0,textFx:!0,usesText:!0,usesTarget:!0})],Na=[...Jn,...Ua],de=i=>i>=200?Ua.find(t=>t.id===i):Jn[i];function hn(i,t){let e=i*Math.PI/180,n=t*Math.PI/180,s=r=>r<0?-Math.round(-r):Math.round(r);return[Math.cos(n)*Math.cos(e),Math.sin(n),-Math.cos(n)*Math.sin(e)].map(r=>s(r*4096))}var Ku=[{name:"Street",yaw:90,pitch:0},{name:"Behind",yaw:270,pitch:0},{name:"Left side",yaw:0,pitch:0},{name:"Right side",yaw:180,pitch:0},{name:"Above",yaw:90,pitch:-90},{name:"Below",yaw:90,pitch:90}],Qu=[{name:"Up",yaw:0,pitch:90},{name:"Down",yaw:0,pitch:-90},{name:"Right",yaw:0,pitch:0},{name:"Left",yaw:180,pitch:0},{name:"Away",yaw:90,pitch:0},{name:"Towards",yaw:270,pitch:0}],un=[{id:0,name:"Custom",colors:[]},{id:1,name:"Rainbow",colors:[16711680,16764928,65280,57599,255,16711872]},{id:2,name:"Christmas",colors:[14680064,35328,16777215,35328]},{id:3,name:"Ice",colors:[6224,24831,8446207,16777215]},{id:4,name:"Fire",colors:[4194304,16719872,16752640,16773248]},{id:5,name:"Candy cane",colors:[16711680,16711680,16777215,16777215]},{id:6,name:"Warm gold",colors:[16747032,16762960,16734720]},{id:7,name:"Aurora",colors:[65376,41215,7340287,65472,16544]}],Ms=i=>(i+1)*32;var Ss={grid:"Grid",cone:"Cone (mega tree)",polyline:"Polyline",circle:"Circle",arch:"Arch",panel:"Panel (matrix)",rings:"Rings (concentric)"};function In(i){let t={kind:i,count:50,perMetre:null,width:1,height:1,topWidth:0,rows:10,columns:10,start:"left",vertical:!1,zigzag:!0,spiral:!1,turns:6,flat:!1,startAngle:270,clockwise:!1,reverse:!1,points:[]};switch(i){case"grid":return{...t,width:1,height:.6,rows:12,columns:20,count:240,start:"bottomLeft"};case"cone":return{...t,width:1.2,height:2,columns:16,count:800,start:"bottom"};case"polyline":return{...t,count:60,perMetre:30,points:[{x:-1,y:0,z:0},{x:1,y:0,z:0}]};case"circle":return{...t,width:.6,count:60};case"arch":return{...t,width:1.5,height:.8,count:50,start:"left"};case"panel":return{...t,rows:8,columns:32,count:256,pitch:.01,tilesX:1,tilesY:1,start:"topLeft",vertical:!0,zigzag:!0};case"rings":return{...t,...$i[0].shape,ringCounts:[...$i[0].shape.ringCounts],count:241,pitch:.0125,start:"outer",startAngle:90,clockwise:!0,zigzag:!1}}}var $i=[{name:"241-LED disc (9 rings)",shape:{ringCounts:[1,8,12,16,24,32,40,48,60],rows:9,width:0,ringGap:.01}},{name:"93-LED disc (6 rings)",shape:{ringCounts:[1,8,12,16,24,32],rows:6,width:0,ringGap:.01}}];function ws(i){if(i.ringCounts?.length)return i.ringCounts.map(n=>Math.max(1,Math.round(n)));let t=Math.max(.001,i.pitch??.0333),e=Math.max(0,i.ringGap??.05);return Array.from({length:Math.max(1,Math.round(i.rows))},(n,s)=>{let r=Math.max(0,i.width)/2+s*e;return Math.max(1,Math.round(2*Math.PI*r/t))})}function lg(i){let t=ws(i),e=Math.max(0,i.ringGap??.05),n=t.map((l,c)=>Math.max(0,i.width)/2+c*e),s=n[n.length-1],r=t.map((l,c)=>c);i.start!=="inner"&&r.reverse();let a=i.startAngle*Math.PI/180,o=[];return r.forEach((l,c)=>{let h=t[l],u=n[l],d=(i.clockwise?-1:1)*(i.zigzag&&c%2===1?-1:1);for(let f=0;f<h;f++){let g=a+d*2*Math.PI*f/h,y=u*Math.cos(g),m=u*Math.sin(g);o.push(i.flat?[y,0,-m]:[y,s+m,0])}}),o}var ka=(i,t)=>Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]),ed=i=>i.reduce((t,e,n)=>n?t+ka(i[n-1],e):0,0);function cg(i,t,e=!1){if(!i.length||t<=0)return[];let n=e?[...i,i[0]]:i,s=ed(n);if(t===1||s<=0)return Array.from({length:t},()=>[...n[0]]);let r=s/(e?t:t-1),a=[],o=0,l=0;for(let c=0;c<t;c++){let h=Math.min(c*r,s);for(;o<n.length-2&&l+ka(n[o],n[o+1])<h;)l+=ka(n[o],n[o+1]),o++;let u=n[o],d=n[o+1]??u,f=ka(u,d),g=f>0?Math.min(Math.max((h-l)/f,0),1):0;a.push([u[0]+(d[0]-u[0])*g,u[1]+(d[1]-u[1])*g,u[2]+(d[2]-u[2])*g])}return a}var hg=(i,t)=>i.perMetre&&i.perMetre>0?Math.max(1,Math.round(t*i.perMetre)):Math.max(1,Math.round(i.count));function ug(i){switch(i.kind){case"circle":{let e=i.width/2,n=i.startAngle*Math.PI/180,s=i.clockwise?-1:1,r=[];for(let a=0;a<256;a++){let o=n+s*(2*Math.PI*a)/256;r.push(i.flat?[e*Math.cos(o),0,-e*Math.sin(o)]:[e*Math.cos(o),e+e*Math.sin(o),0])}return{pts:r,closed:!0}}case"arch":{let e=[];for(let n=0;n<=256;n++){let s=Math.PI-Math.PI*n/256;e.push([i.width/2*Math.cos(s),i.height*Math.sin(s),0])}return i.start==="right"&&e.reverse(),{pts:e,closed:!1}}case"cone":{let e=[],n=Math.max(16,Math.ceil(Math.abs(i.turns)*64));for(let s=0;s<=n;s++){let r=s/n,a=i.width/2*(1-r)+i.topWidth/2*r,o=2*Math.PI*i.turns*r;e.push([a*Math.sin(o),i.height*r,a*Math.cos(o)])}return i.start==="top"&&e.reverse(),{pts:e,closed:!1}}default:{let e=i.points.map(n=>[n.x,n.y,n.z]);return i.reverse&&e.reverse(),{pts:e.length?e:[[0,0,0]],closed:!1}}}}function dg(i){if(i.kind==="panel")return fg(i);if(i.kind==="rings")return lg(i);if(i.kind==="grid"){let n=Math.max(1,Math.round(i.rows)),s=Math.max(1,Math.round(i.columns)),r=d=>s>1?i.width*(d/(s-1)-.5):0,a=d=>n>1?i.height*d/(n-1):0,o=i.start.startsWith("top"),l=i.start.endsWith("Right"),c=[],h=i.vertical?s:n,u=i.vertical?n:s;for(let d=0;d<h;d++){let f=i.zigzag&&d%2===1;for(let g=0;g<u;g++){let y=f?u-1-g:g,m,p;i.vertical?(m=l?s-1-d:d,p=o?n-1-y:y):(p=o?n-1-d:d,m=l?s-1-y:y),c.push([r(m),a(p),0])}}return c}if(i.kind==="cone"&&!i.spiral){let n=Math.max(1,Math.round(i.columns)),s=i.width/2,r=i.topWidth/2,a=Math.hypot(i.height,s-r),o=i.perMetre&&i.perMetre>0?Math.max(1,Math.round(a*i.perMetre)):Math.max(1,Math.floor(i.count/n)),l=[];for(let c=0;c<n;c++){let h=2*Math.PI*c/n,u=i.start!=="top"!==(i.zigzag&&c%2===1);for(let d=0;d<o;d++){let f=o>1?d/(o-1):0,g=u?f:1-f,y=s*(1-g)+r*g;l.push([y*Math.sin(h),i.height*g,y*Math.cos(h)])}}return l}let{pts:t,closed:e}=ug(i);return cg(t,hg(i,ed(e?[...t,t[0]]:t)),e)}function td(i,t,e,n,s){let r=e.startsWith("top"),a=e.endsWith("Right"),o=[],l=n?t:i,c=n?i:t;for(let h=0;h<l;h++){let u=s&&h%2===1;for(let d=0;d<c;d++){let f=u?c-1-d:d;n?o.push([a?t-1-h:h,r?i-1-f:f]):o.push([a?t-1-f:f,r?i-1-h:h])}}return o}function fg(i){let t=Math.max(1,Math.round(i.rows)),e=Math.max(1,Math.round(i.columns)),n=Math.max(1,Math.round(i.tilesX??1)),s=Math.max(1,Math.round(i.tilesY??1)),r=Math.max(.001,i.pitch??.01),a=Math.max(.001,i.rowPitch??r),o=n*e*r,l=td(t,e,i.start,i.vertical,i.zigzag),c=td(s,n,i.start,!1,!1),h=[];for(let[u,d]of c)for(let[f,g]of l)h.push([(u*e+f+.5)*r-o/2,(d*t+g)*a,0]);return h}var pg=()=>Date.now()/1e3-978307200;function Wi(i){let t=dg(i),e=t.map(([r,a,o])=>({x:r,y:a,z:o,quality:3})),n=Math.max(.01,...t.map(r=>r[1])),s=Math.max(.01,...t.map(r=>Math.hypot(r[0],r[2])));return{date:pg(),height:n,radius:s,layout:[],leds:e,portable:!0}}var nd=(i,t)=>jn(i,t).flatMap(e=>Array.from({length:e.count},(n,s)=>`${e.controller.id}/${e.stringIndex}/${e.start+s}`));function id(i,t){let e=[],n=[];for(let s of t.plants){let r=i.plants.find(u=>u.id===s.id);if(!r?.map||!en(i,r))continue;let a=nd(i,r),o=nd(t,s);if(a.length===o.length&&a.every((u,d)=>u===o[d])||!o.length)continue;if(s.shape&&!s.shape.perMetre){let u={...s.shape,count:o.length},d=Wi(u);if(d.leds.length===o.length){s.shape=u,s.map={...d,portable:s.map?.portable??!0},e.push(s.name);continue}}let l=new Map(a.map((u,d)=>[u,d])),c=r.map.leds,h=mg(o.map(u=>{let d=l.get(u);return d===void 0?null:{...c[d]}}),c[0]);s.map={...s.map,leds:h},n.push(s.name)}return{redrawn:e,trimmed:n}}function mg(i,t){let e=i.map((n,s)=>n?s:-1).filter(n=>n>=0);return i.map((n,s)=>{if(n)return n;let r=e.filter(h=>h<s).pop(),a=e.find(h=>h>s),o=r!==void 0?i[r]:null,l=a!==void 0?i[a]:null;if(o&&l){let h=(s-r)/(a-r);return{x:o.x+(l.x-o.x)*h,y:o.y+(l.y-o.y)*h,z:o.z+(l.z-o.z)*h,quality:1}}let c=o??l??t;return{x:c.x,y:c.y,z:c.z,quality:1}})}var gg=()=>Date.now()/1e3-978307200,sd=0,yg=()=>`00000000-0000-4000-8000-${(++sd).toString(16).padStart(12,"0")}`,rd=[{id:"3c61059a1f20",name:"Front yard",host:"192.168.1.41"},{id:"3c61059a2b84",name:"House",host:"192.168.1.42"}],xi={id:"3c61059a7d21",name:"ESPectacle-7d21",ip:"192.168.1.57",fw:"1.14.0",board:"lolin_s2_mini"};function ad(){sd=0;let[i,t]=rd,e=[],n=(r,a,o,l,c,h,u=0)=>{e.push({id:yg(),name:r,x:a,y:o,z:l,rotation:u,shape:c,map:Wi(c),parts:h.map(([d,f,g,y])=>({controller:d,string:f,start:g,count:y}))})};return n("Mega tree",-3.8,0,-.6,{...In("cone"),height:2.5,width:1.4,topWidth:.08,columns:12,count:360},[[i.id,0,0,360]]),n("Arch 1",2.2,0,.6,{...In("arch"),width:1.6,height:1,count:50},[[i.id,1,0,50]]),n("Arch 2",2.2,0,2.2,{...In("arch"),width:1.6,height:1,count:50},[[i.id,1,50,50]]),n("Eaves",0,3.02,-3.9,{...In("polyline"),perMetre:null,count:150,points:[{x:-6,y:0,z:0},{x:0,y:2,z:0},{x:6,y:0,z:0}]},[[t.id,0,0,150]]),n("Ring disc",0,3.25,-3.9,{...In("rings"),ringGap:.06},[[t.id,1,0,241]]),n("Sign",3.6,1.1,-3.9,{...In("panel"),pitch:.04},[[t.id,2,0,256]]),n("Wreath",-1.4,1.2,-3.88,{...In("circle"),width:.6,count:60},[[t.id,3,0,60]]),{controllers:[{...i,maxMilliamps:8e3,strings:[{pin:16,count:360,order:"GRB",plantID:null},{pin:17,count:100,order:"GRB",plantID:null}]},{...t,maxMilliamps:1e4,strings:[{pin:16,count:150,order:"GRB",plantID:null},{pin:17,count:241,order:"GRB",plantID:null},{pin:18,count:256,order:"GRB",plantID:null},{pin:21,count:60,order:"GRB",plantID:null}]}],plants:e,shows:[],state:{on:!0,fx:10,pal:1,bri:160,spd:96,scl:128,c1:16711680,c2:40960},yard:{front:0},area:{date:gg(),pointCount:0},schedule:null}}function od(){let i=7,t=()=>(i=i*16807%2147483647)/2147483647,e=[],n=(o,l,c,h,u,d,f=18)=>{let g=(t()-.5)*f;e.push([o,l,c,h+g,u+g,d+g])};for(let o=0;o<42e3;o++){let l=-8+t()*16,c=-3.9+t()*11;l>1.5&&l<2.9?n(l,0,c,120,118,112,14):n(l,t()*.03,c,46,92+t()*30,40,22)}let s=(o,l)=>{let c=o>-5&&o<-3&&l>1&&l<2.2||o>2.6&&o<4.6&&l>1.7&&l<2.6;return o>-1.85&&o<-.95&&l<2.1?[92,52,32]:c?[40,52,70]:[196,184,160]};for(let o=0;o<26e3;o++){let l=-6+t()*12,c=t()*5;if(c>3&&c-3>2*(1-Math.abs(l)/6))continue;let h=c>3?[150,140,122]:s(l,c);n(l,c,-4+t()*.02,h[0],h[1],h[2])}for(let o=0;o<3e3;o++){let l=-6.3+t()*12.6;n(l,3+2*(1-Math.abs(l)/6)+.05,-4.05,70,66,64)}for(let o=0;o<4e3;o++){let l=t()<.5?-8:8;n(l,t()*.9,-3.9+t()*11,140,110,80)}let r=new ArrayBuffer(8+e.length*16),a=new DataView(r);return a.setUint32(0,826362964,!0),a.setUint32(4,e.length,!0),e.forEach(([o,l,c,h,u,d],f)=>{let g=8+f*16;a.setFloat32(g,o,!0),a.setFloat32(g+4,l,!0),a.setFloat32(g+8,c,!0);let y=m=>Math.max(0,Math.min(255,Math.round(m)));a.setUint8(g+12,y(h)),a.setUint8(g+13,y(u)),a.setUint8(g+14,y(d))}),r}var ld=new TextEncoder,Lc=new TextDecoder;function vg(i,t,e){let n=new Uint8Array(512),s=(l,c,h)=>n.set(ld.encode(l).slice(0,h),c),r=(l,c)=>l.toString(8).padStart(c-1,"0")+"\0",a="";if(ld.encode(i).length>100){let l=i.lastIndexOf("/",154);a=i.slice(0,l),i=i.slice(l+1)}s(i,0,100),s(r(420,8),100,8),s(r(0,8),108,8),s(r(0,8),116,8),s(r(t,12),124,12),s(r(Math.floor(e/1e3),12),136,12),s("        ",148,8),n[156]=48,s("ustar\0",257,6),s("00",263,2),s(a,345,155);let o=0;for(let l of n)o+=l;return s(o.toString(8).padStart(6,"0")+"\0 ",148,8),n}function cd(i){let t=[],e=Date.now();for(let r of i){t.push(vg(r.name,r.data.length,e),r.data);let a=(512-r.data.length%512)%512;a&&t.push(new Uint8Array(a))}t.push(new Uint8Array(1024));let n=new Uint8Array(t.reduce((r,a)=>r+a.length,0)),s=0;for(let r of t)n.set(r,s),s+=r.length;return n}function hd(i){let t=[],e=(r,a)=>{let o=i.subarray(r,r+a),l=o.indexOf(0);return Lc.decode(l<0?o:o.subarray(0,l))},n=0,s=null;for(;n+512<=i.length&&!i.subarray(n,n+512).every(h=>h===0);){let r=parseInt(e(n+124,12).trim()||"0",8),a=String.fromCharCode(i[n+156]||48),o=e(n+0,100),l=e(n+345,155);l&&(o=l+"/"+o);let c=i.subarray(n+512,n+512+r);if(a==="x"){let h=/\d+ path=([^\n]*)\n/.exec(Lc.decode(c));s=h?h[1]:null}else a==="L"?s=Lc.decode(c).replace(/\0.*$/s,""):((a==="0"||a==="\0")&&t.push({name:(s??o).replace(/^\.\//,""),data:c.slice()}),s=null);n+=512+Math.ceil(r/512)*512}return t}async function ud(i,t){return new Uint8Array(await new Response(new Blob([i]).stream().pipeThrough(t)).arrayBuffer())}var dd=i=>ud(i,new CompressionStream("gzip")),fd=i=>ud(i,new DecompressionStream("gzip"));var Ba="espectacle-demo:",Bc=new Map,Rr=i=>{try{return localStorage.getItem(Ba+i)}catch{return Bc.get(i)??null}},Xi=(i,t)=>{try{localStorage.setItem(Ba+i,t)}catch{Bc.set(i,t)}};try{localStorage.getItem("tl-view")||localStorage.setItem("tl-view",JSON.stringify({scan:.45}))}catch{}var Ha=new Promise(i=>{try{let t=indexedDB.open("espectacle-demo",1);t.onupgradeneeded=()=>t.result.createObjectStore("files"),t.onsuccess=()=>i(t.result),t.onerror=()=>i(null)}catch{i(null)}}),za=new Map;async function Uc(i){let t=await Ha;return t?new Promise(e=>{let n=t.transaction("files").objectStore("files").get(i);n.onsuccess=()=>e(n.result??null),n.onerror=()=>e(null)}):za.get(i)??null}async function Fa(i,t){let e=await Ha;if(!e){za.set(i,t);return}await new Promise(n=>{let s=e.transaction("files","readwrite");s.objectStore("files").put(t,i),s.oncomplete=s.onerror=()=>n(null)})}async function xg(){let i=await Ha;return i?new Promise(t=>{let e=i.transaction("files").objectStore("files").getAllKeys();e.onsuccess=()=>t(e.result),e.onerror=()=>t([])}):[...za.keys()]}async function gd(){za.clear();let i=await Ha;i&&await new Promise(t=>{let e=i.transaction("files","readwrite");e.objectStore("files").clear(),e.oncomplete=e.onerror=()=>t(null)})}function ke(){let i=Rr("project");if(i)try{return JSON.parse(i)}catch{}let t={revision:1,updated:new Date().toISOString(),data:ad()};return Xi("project",JSON.stringify(t)),t}function Ts(i,t=0){let e={revision:Math.max(ke().revision,t)+1,updated:new Date().toISOString(),data:i};return Xi("project",JSON.stringify(e)),e}var Nc=()=>({timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",mqtt:{enabled:!1,host:"",port:1883,username:"",password:"",prefix:"homeassistant"},messages:{plants:[],seconds:30,color:16777215,scale:128},build:{wifiSsid:"",wifiPassword:"",serverUrl:""},music:{enabled:!1,haUrl:"",token:"",entity:"",volume:-1,delayMs:0}});function Va(i,t){if(!t||typeof t!="object")return i;for(let[e,n]of Object.entries(t)){let s=i[e];i[e]=s&&typeof s=="object"&&!Array.isArray(s)&&n&&typeof n=="object"&&!Array.isArray(n)?Va(s,n):n}return i}var Oa=()=>{try{return Va(Nc(),JSON.parse(Rr("settings")??"{}"))}catch{return Nc()}},pd=()=>{let i=Oa();return{...i,mqtt:{...i.mqtt,password:"",passwordSet:!!i.mqtt.password},build:{...i.build,wifiPassword:"",wifiPasswordSet:!!i.build.wifiPassword},music:{...i.music,token:"",tokenSet:!!i.music.token},mqttStatus:i.mqtt.enabled?"Not connected: the demo has no server to connect from.":""}},_g=Date.now(),bg=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)];function Ic(i){return{id:i.id,name:i.name,ip:i.host,fw:"1.14.0",board:"lolin_s2_mini",chip:"ESP32-S2",offLeds:!0,khz:!0,strings:i.strings.map(t=>({pin:t.pin,count:t.count,order:t.order,off:Gi(t),khz:t.khz??800})),pins:bg,maxLeds:1500,maxStrings:4,maxMilliamps:i.maxMilliamps,ota:!0,ddp:!0,up:Date.now()-_g+3*36e5,ssid:"Demo WiFi",rssi:-52-i.id.charCodeAt(i.id.length-1)%9}}var qi=new Map,oe=(i={ok:!0})=>({json:i}),Ze=(i,t)=>({status:i,json:{error:t}}),Dc=i=>Ze(501,`${i} needs a real ESPectacle server \u2013 this is the demo, running only in your browser.`);async function Es(i){try{return typeof i?.body=="string"?JSON.parse(i.body):{}}catch{return{}}}async function md(i){let t=i?.body;return t instanceof Blob?t:t instanceof ArrayBuffer||ArrayBuffer.isView(t)?new Blob([t]):new Blob([typeof t=="string"?t:""])}async function yd(i,t,e){let s=new URL(t,"http://demo").pathname,r;if(s==="/api/login")return oe();if(s==="/api/project"&&i==="GET")return oe(ke());if(s==="/api/project"&&i==="PUT"){let{baseRevision:a,data:o,force:l}=await Es(e),c=ke();if(!l&&Number(a)!==c.revision)return{status:409,json:{error:"conflict",...c}};let h=Ts(o);return oe({revision:h.revision,updated:h.updated})}if(s==="/api/area"){let a=await Uc("area");return!a&&!Rr("noarea")&&(a=new Blob([od()]),await Fa("area",a)),a?{body:a,type:"application/octet-stream"}:Ze(404,"no yard scan")}if(s==="/api/status")return oe(Object.fromEntries(ke().data.controllers.map(a=>[a.id,Ic(a)])));if(s==="/api/geometry/status")return oe({sending:!1,controllers:Object.fromEntries(ke().data.controllers.map(a=>[a.id,"current"]))});if(s.startsWith("/api/schedule/")){s.endsWith("/pause")&&Xi("paused","1"),s.endsWith("/resume")&&Xi("paused","");let a=ke().data.schedule,o=new Date,l=Rr("paused")?null:Tr(a,o),c=Gu(a,o);return oe({enabled:!!a?.enabled,active:l?{id:l.id,name:l.name}:null,show:null,manual:!1,next:c?{id:c.schedule.id,name:c.schedule.name,at:c.at.getTime()}:null,pausedUntilEnd:!!Rr("paused")&&!!Tr(a,o),message:null})}if(s==="/api/lights/state")return oe(ke().data.controllers.map(a=>({id:a.id,ok:!0})));if(s==="/api/lights/frame"||s==="/api/lights/live"||s.startsWith("/api/online/"))return oe();if(s==="/api/devices"){let a=ke().data;return oe({firmware:[],devices:a.controllers.map(o=>({id:o.id,name:o.name,host:o.host,maxMilliamps:o.maxMilliamps,strings:o.strings.map(l=>({pin:l.pin,count:l.count,order:l.order,off:Gi(l),khz:l.khz??800})),leds:o.strings.reduce((l,c)=>l+c.count,0),online:!0,info:Ic(o),update:null,best:null,updateAvailable:!1,compatible:[]})),found:a.controllers.some(o=>o.id===xi.id)?[]:[{...xi}]})}if(s==="/api/devices/add"){let a=await Es(e),o=structuredClone(ke().data);if(a.id===xi.id||!a.id&&!a.host)o.controllers.some(l=>l.id===xi.id)||o.controllers.push({id:xi.id,name:xi.name,host:xi.ip,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]});else{let l=String(a.host??"").trim();if(!/^[\w.-]+(:\d+)?$/.test(l))return Ze(400,"give the controller's address, e.g. 192.168.1.50");let c="demo"+Array.from(l).reduce((h,u)=>h*31+u.charCodeAt(0)>>>0,7).toString(16).padStart(8,"0");o.controllers.some(h=>h.id===c)||o.controllers.push({id:c,name:`Controller at ${l}`,host:l,maxMilliamps:2e3,strings:[{pin:16,count:50,order:"GRB",plantID:null}]})}return Ts(o),oe({ok:!0,updated:!1})}if(r=/^\/api\/devices\/([^/]+)\/config$/.exec(s)){let{name:a,maxMilliamps:o,strings:l}=await Es(e),c=structuredClone(ke().data),h=c.controllers.find(u=>u.id===decodeURIComponent(r[1]));return h?String(a??"").trim()?!Array.isArray(l)||!l.length||l.length>4?Ze(400,"between 1 and 4 strings"):new Set(l.map(u=>u.pin)).size!==l.length?Ze(400,"GPIO pin used twice"):l.reduce((u,d)=>u+d.count,0)>1500?Ze(400,"too many LEDs (1500 at most)"):(h.name=String(a).trim(),h.maxMilliamps=Number(o)||h.maxMilliamps,h.strings=l.map((u,d)=>{let f=Gi({count:u.count,off:u.off??[]}),g=Math.max(400,Math.min(800,Math.round(Number(u.khz)||800)));return{pin:u.pin,count:u.count,order:u.order,plantID:h.strings[d]?.plantID??null,...f.length?{off:f}:{},...g!==800?{khz:g}:{}}}),id(ke().data,c),Ts(c),oe({ok:!0,info:Ic(h)})):Ze(400,"give it a name"):Ze(404,"no such controller")}if((r=/^\/api\/devices\/([^/]+)$/.exec(s))&&i==="DELETE"){let a=structuredClone(ke().data);return a.controllers=a.controllers.filter(o=>o.id!==decodeURIComponent(r[1])),Ts(a),oe()}if(/^\/api\/devices\/[^/]+\/(identify|reboot)$/.test(s))return oe();if(/^\/api\/devices\/[^/]+\/update$/.test(s)||s.startsWith("/api/firmware/"))return Dc("Updating firmware");if(s==="/api/builds/boards"){let a=Oa();return oe({ok:!1,reason:"Building firmware needs a real ESPectacle server (it runs PlatformIO) \u2013 this is the demo.",boards:[{id:"lolin_s2_mini",label:"Wemos/Lolin S2 Mini"},{id:"esp32-s3-n16r8",label:"ESP32-S3 N16R8"},{id:"esp32dev",label:"ESP32 (WROOM)"}],settings:{wifiSsid:a.build.wifiSsid,serverUrl:a.build.serverUrl}})}if(s.startsWith("/api/builds"))return Dc("Building firmware");if(s==="/api/settings"&&i==="GET")return oe(pd());if(s==="/api/settings"&&i==="PUT"){let a=await Es(e),o=Oa(),l=Va(structuredClone(o),a);return a.mqtt&&!a.mqtt.password&&(l.mqtt.password=o.mqtt.password),a.music&&!a.music.token&&(l.music.token=o.music.token),a.build&&!a.build.wifiPassword&&a.build.wifiSsid===o.build.wifiSsid&&(l.build.wifiPassword=o.build.wifiPassword),Xi("settings",JSON.stringify(l)),oe(pd())}if(s==="/api/props/looks"){let a=ke().data,o=a.plants.filter((l,c)=>c<30&&en(a,l));return oe({looks:Object.fromEntries(qi),own:Object.fromEntries(o.map(l=>[l.id,qi.get(l.id)??null]))})}if(s==="/api/props/look"&&i==="PUT"){let a=await Es(e);return a.look?qi.set(String(a.prop),{...a.look,fixed:!0}):qi.delete(String(a.prop)),oe({})}if(s==="/api/props/follow"||s==="/api/ha/props/follow")return qi.clear(),oe({});if(s==="/api/ha/state"){let a=ke().data;return oe({props:a.plants.filter(o=>qi.has(o.id)).map(o=>{let l=qi.get(o.id);return{id:o.id,name:o.name,own:!0,fixed:!0,on:l.on,effect:de(l.fx)?.name??String(l.fx)}})})}if(s==="/api/ha/look"&&i==="POST"){let a=await Es(e),o=ke();return typeof a.on=="boolean"&&(o.data.state.on=a.on),a.scene!==void 0&&(o.data.state.scene=a.scene||null),Ts(o.data),oe({})}if(s.startsWith("/api/ha/"))return oe();if(s==="/api/speakers")return oe({addon:!1,players:[],error:"Speakers need a real ESPectacle server \u2013 this is the demo."});if(r=/^\/api\/audio\/(.+)$/.exec(s)){let a=decodeURIComponent(r[1]);if(i==="PUT")return await Fa("audio/"+a,await md(e)),oe();let o=await Uc("audio/"+a);return o?{body:o,type:o.type||"audio/mpeg"}:Ze(404,"no such music file")}return s==="/api/media"?oe([]):s.startsWith("/api/media/")?i==="PUT"?Dc("Converting videos"):Ze(404,"no such video"):s==="/api/restore"?Sg(await md(e)):Ze(404,`the demo doesn't do ${i} ${s}`)}async function Mg(){let i=new TextEncoder,t=[{name:"project.json",data:i.encode(JSON.stringify(ke()))},{name:"settings.json",data:i.encode(JSON.stringify(Oa(),null,2))}];for(let e of await xg()){let n=await Uc(e);n&&t.push({name:e==="area"?"area.bin":e,data:new Uint8Array(await n.arrayBuffer())})}return new Blob([await dd(cd(t))],{type:"application/gzip"})}async function Sg(i){let t;try{t=hd(await fd(new Uint8Array(await i.arrayBuffer())))}catch{return Ze(400,"that file isn't an ESPectacle backup (.tar.gz), or it is damaged")}let e=h=>t.find(u=>u.name===h),n=e("project.json");if(!n)return Ze(400,"that isn't an ESPectacle backup (there is no project in it)");let s=JSON.parse(new TextDecoder().decode(n.data)),r=s?.data??s;if(!Array.isArray(r?.plants)||!Array.isArray(r?.controllers))return Ze(400,"the project in that backup is damaged");Ts(r,Number(s?.revision)||0);let a=[`the project (${r.plants.length} props, ${r.controllers.length} controllers)`],o=e("settings.json");o&&(Xi("settings",JSON.stringify(Va(Nc(),JSON.parse(new TextDecoder().decode(o.data))))),a.push("settings"));let l=e("area.bin");await gd(),l?(await Fa("area",new Blob([l.data])),a.push("the yard scan")):Xi("noarea","1");let c=t.filter(h=>h.name.startsWith("audio/")&&h.name.length>6);for(let h of c)await Fa(h.name,new Blob([h.data]));return c.length&&a.push(`${c.length} music file${c.length===1?"":"s"}`),oe({ok:!0,restored:a})}async function vd(){try{for(let i of Object.keys(localStorage))i.startsWith(Ba)&&localStorage.removeItem(i)}catch{Bc.clear()}await gd(),location.reload()}var Hc=i=>i.startsWith("/api/")||i.startsWith("/api?"),wg=window.fetch.bind(window);window.fetch=async(i,t)=>{let e=typeof i=="string"?i:i instanceof URL?i.pathname+i.search:i.url;if(!Hc(e))return wg(i,t);let n=(t?.method??(i instanceof Request?i.method:"GET")).toUpperCase();try{let s=await yd(n,e,t);return s.json!==void 0?new Response(JSON.stringify(s.json),{status:s.status??200,headers:{"Content-Type":"application/json"}}):new Response(s.body??null,{status:s.status??200,headers:s.type?{"Content-Type":s.type}:{}})}catch(s){return new Response(JSON.stringify({error:s.message}),{status:500,headers:{"Content-Type":"application/json"}})}};var kc=new Set,Fc=class extends EventTarget{onmessage=null;onerror=null;readyState=1;constructor(){super(),kc.add(this)}close(){kc.delete(this),this.readyState=2}};window.addEventListener("storage",i=>{if(!(i.key!==Ba+"project"||!i.newValue))try{let t=new MessageEvent("message",{data:JSON.stringify({revision:JSON.parse(i.newValue).revision})});for(let e of kc)e.onmessage?.(t),e.dispatchEvent(t)}catch{}});var Eg=window.EventSource;window.EventSource=function(i,t){return Hc(String(i))?new Fc:new Eg(i,t)};var Tg=window.XMLHttpRequest,Oc=class extends Tg{demoPath=null;demoStatus=0;demoText="";open(t,e,...n){let s=String(e);if(Hc(s)){this.demoPath=s;return}super.open(t,e,...n)}setRequestHeader(t,e){this.demoPath||super.setRequestHeader(t,e)}send(t){if(!this.demoPath){super.send(t);return}yd("POST",this.demoPath,{method:"POST",body:t}).then(e=>{this.demoStatus=e.status??200,this.demoText=JSON.stringify(e.json??{}),this.upload.onload?.(new ProgressEvent("load")),this.onload?.(new ProgressEvent("load"))})}get status(){return this.demoPath?this.demoStatus:super.status}get responseText(){return this.demoPath?this.demoText:super.responseText}};window.XMLHttpRequest=Oc;document.addEventListener("click",i=>{i.target?.closest?.('a[href="/api/backup"]')&&(i.preventDefault(),Mg().then(e=>{let n=a=>String(a).padStart(2,"0"),s=new Date,r=document.createElement("a");r.href=URL.createObjectURL(e),r.download=`espectacle-demo-backup-${s.getFullYear()}-${n(s.getMonth()+1)}-${n(s.getDate())}.tar.gz`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e4)}))},!0);var Pr=class extends Error{},Lr=class extends Error{constructor(e){super("The project was changed somewhere else.");this.current=e}};async function xd(i,t={}){let e=await fetch(i,{credentials:"same-origin",...t});if(e.status===401)throw new Pr("login required");return e}async function Kn(i,t){let e=await xd(i,t),n=await e.json().catch(()=>({}));if(e.status===409)throw new Lr(n);if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n}var nn={login:i=>Kn("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:i})}),project:()=>Kn("/api/project"),saveProject:(i,t)=>Kn("/api/project",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({baseRevision:t,data:i})}),area:async()=>{let i=await xd("/api/area");return i.ok?i.arrayBuffer():null},status:()=>Kn("/api/status"),scheduleStatus:()=>Kn("/api/schedule/status"),geometryStatus:()=>Kn("/api/geometry/status"),schedulePause:()=>Kn("/api/schedule/pause",{method:"POST"}),scheduleResume:()=>Kn("/api/schedule/resume",{method:"POST"}),setLights:i=>Kn("/api/lights/state",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)})};function _d(i){let t=new DataView(i);if(i.byteLength<8||t.getUint32(0,!0)!==826362964)return null;let e=t.getUint32(4,!0);if(i.byteLength<8+e*16)return null;let n=new Float32Array(e*3),s=new Uint8Array(e*3);for(let r=0;r<e;r++){let a=8+r*16;n[r*3]=t.getFloat32(a,!0),n[r*3+1]=t.getFloat32(a+4,!0),n[r*3+2]=t.getFloat32(a+8,!0),s[r*3]=t.getUint8(a+12),s[r*3+1]=t.getUint8(a+13),s[r*3+2]=t.getUint8(a+14)}return{positions:n,colors:s}}var bd=[1,0,1,0],Ag=new TextEncoder,Cg=()=>({env:{sinf:t=>Math.fround(Math.sin(t)),atanf:t=>Math.fround(Math.atan(t)),lroundf:t=>t<0?-Math.round(-t):Math.round(t)}}),Ir=class i{constructor(t){this.e=t}static async load(t="fx.wasm"){let{instance:e}=await WebAssembly.instantiateStreaming(fetch(t),Cg());return i.fromInstance(e)}static fromInstance(t){let e=t.exports;return e.fx_init(),new i(e)}get maxLEDs(){return this.e.max_leds()}setWall(t){this.e.set_wall(t)}writeTexts(t){let e=this.e.text_bytes(),n=this.e.texts_ptr(),s=new Uint8Array(this.e.memory.buffer);return t.slice(0,64).map((r,a)=>{let o=Ag.encode(r).subarray(0,e-1);return s.set(o,n+a*e),s[n+a*e+o.length]=0,a+1})}setZoneFrames(t){new Int16Array(this.e.memory.buffer,this.e.zone_frames_ptr(),t.length).set(t)}setGroupFrame(t){new Int16Array(this.e.memory.buffer,this.e.group_frame_ptr(),7).set(t)}static packGeo(t){let e=new ArrayBuffer(t.length*16),n=new DataView(e);return t.forEach((s,r)=>{let a=r*16;n.setInt16(a,s[0],!0),n.setInt16(a+2,s[1],!0),n.setInt16(a+4,s[2],!0),n.setUint16(a+6,s[3],!0),n.setUint16(a+8,s[4],!0),n.setUint16(a+10,s[5],!0),n.setUint16(a+12,s[6],!0),n.setUint8(a+14,s[7]),n.setUint8(a+15,0)}),new Uint8Array(e)}setZones(t){let e=[...new Set(t.filter(o=>o.text).map(o=>o.text.text))],n=this.writeTexts(e),s=new Map(e.map((o,l)=>[o,n[l]])),r=new Int32Array(this.e.memory.buffer,this.e.zone_in_ptr(),32*26),a=new Float64Array(this.e.memory.buffer,this.e.zone_ms_ptr(),32);r.fill(0);for(let o of t){if(o.zone<0||o.zone>=32)continue;let l=o.dir,c=o.text;r.set([1,o.fx,o.pal,o.bri,o.scl,o.rate,o.c1|0,o.c2|0,o.mode,...o.group.slice(0,7),l?1:0,l?l[0]:0,l?l[1]:0,l?l[2]:0,c?s.get(c.text)??0:0,...c?.box??bd,c?.target??0],o.zone*26),a[o.zone]=o.ms}}renderZones(t,e){let n=Math.min(t.length/16,this.maxLEDs);return new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),n*16).set(t.subarray(0,n*16)),this.e.render_zones(n,e),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),n*3)}render(t,e,n,s,r=0){let a=Math.min(t.length/16,this.maxLEDs);new Uint8Array(this.e.memory.buffer,this.e.geo_ptr(),a*16).set(t.subarray(0,a*16));let o=e.text,l=o?.box??bd,c=o?this.writeTexts([o.text])[0]:0;return this.e.render(a,e.fx,e.pal,e.bri,e.scl,e.rate,e.c1>>>0,e.c2>>>0,n,s,r,e.dir?1:0,e.dir?e.dir[0]:0,e.dir?e.dir[1]:0,e.dir?e.dir[2]:0,c,o?.target??0,l[0],l[1],l[2],l[3]),new Uint8Array(this.e.memory.buffer,this.e.out_ptr(),a*3)}};var Wo="177",Ui={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Ni={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Jd=0,vh=1,Kd=2;var xh=1,Qd=2,Bn=3,oi=0,Xe=1,gn=2,hi=0,Qi=1,Qs=2,_h=3,bh=4,tf=5,Ai=100,ef=101,nf=102,sf=103,rf=104,af=200,of=201,lf=202,cf=203,yo=204,vo=205,hf=206,uf=207,df=208,ff=209,pf=210,mf=211,gf=212,yf=213,vf=214,qo=0,Xo=1,Yo=2,ts=3,Zo=4,jo=5,Jo=6,Ko=7,Mh=0,xf=1,_f=2,ui=0,bf=1,Mf=2,Sf=3,wf=4,Ef=5,Tf=6,Af=7;var Sh=300,as=301,os=302,Qo=303,tl=304,ha=306,xo=1e3,Ti=1001,_o=1002,pn=1003,Cf=1004;var ua=1005;var An=1006,el=1007;var ki=1008;var Hn=1009,wh=1010,Eh=1011,tr=1012,nl=1013,Fi=1014,zn=1015,er=1016,il=1017,sl=1018,nr=1020,Th=35902,Ah=1021,Ch=1022,yn=1023,$s=1026,ir=1027,Rh=1028,rl=1029,Ph=1030,al=1031;var ol=1033,da=33776,fa=33777,pa=33778,ma=33779,ll=35840,cl=35841,hl=35842,ul=35843,dl=36196,fl=37492,pl=37496,ml=37808,gl=37809,yl=37810,vl=37811,xl=37812,_l=37813,bl=37814,Ml=37815,Sl=37816,wl=37817,El=37818,Tl=37819,Al=37820,Cl=37821,ga=36492,Rl=36494,Pl=36495,Lh=36283,Ll=36284,Il=36285,Dl=36286;var Gr=2300,bo=2301,go=2302,uh=2400,dh=2401,fh=2402;var Rf=3200,Pf=3201;var Lf=0,If=1,di="",qe="srgb",es="srgb-linear",$r="linear",ne="srgb";var Ki=7680;var ph=519,Df=512,Uf=513,Nf=514,Ih=515,kf=516,Ff=517,Of=518,Bf=519,Mo=35044,Dh=35048;var Uh="300 es",Dn=2e3,Wr=2001;var Un=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Fe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Md=1234567,zr=Math.PI/180,Ws=180/Math.PI;function ri(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Fe[i&255]+Fe[i>>8&255]+Fe[i>>16&255]+Fe[i>>24&255]+"-"+Fe[t&255]+Fe[t>>8&255]+"-"+Fe[t>>16&15|64]+Fe[t>>24&255]+"-"+Fe[e&63|128]+Fe[e>>8&255]+"-"+Fe[e>>16&255]+Fe[e>>24&255]+Fe[n&255]+Fe[n>>8&255]+Fe[n>>16&255]+Fe[n>>24&255]).toLowerCase()}function Vt(i,t,e){return Math.max(t,Math.min(e,i))}function Nh(i,t){return(i%t+t)%t}function Rg(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Pg(i,t,e){return i!==t?(e-i)/(t-i):0}function Vr(i,t,e){return(1-e)*i+e*t}function Lg(i,t,e,n){return Vr(i,t,1-Math.exp(-e*n))}function Ig(i,t=1){return t-Math.abs(Nh(i,t*2)-t)}function Dg(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Ug(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Ng(i,t){return i+Math.floor(Math.random()*(t-i+1))}function kg(i,t){return i+Math.random()*(t-i)}function Fg(i){return i*(.5-Math.random())}function Og(i){i!==void 0&&(Md=i);let t=Md+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Bg(i){return i*zr}function Hg(i){return i*Ws}function zg(i){return(i&i-1)===0&&i!==0}function Vg(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Gg(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function $g(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),g=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Tn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ee(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var kh={DEG2RAD:zr,RAD2DEG:Ws,generateUUID:ri,clamp:Vt,euclideanModulo:Nh,mapLinear:Rg,inverseLerp:Pg,lerp:Vr,damp:Lg,pingpong:Ig,smoothstep:Dg,smootherstep:Ug,randInt:Ng,randFloat:kg,randFloatSpread:Fg,seededRandom:Og,degToRad:Bg,radToDeg:Hg,isPowerOfTwo:zg,ceilPowerOfTwo:Vg,floorPowerOfTwo:Gg,setQuaternionFromProperEuler:$g,normalize:ee,denormalize:Tn},Tt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},mn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],g=r[a+2],y=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=y;return}if(u!==y||l!==d||c!==f||h!==g){let m=1-o,p=l*d+c*f+h*g+u*y,b=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){let T=Math.sqrt(x),_=Math.atan2(T,p*b);m=Math.sin(m*_)/T,o=Math.sin(o*_)/T}let v=o*b;if(l=l*m+d*v,c=c*m+f*v,h=h*m+g*v,u=u*m+y*v,m===1-o){let T=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=T,c*=T,h*=T,u*=T}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Vt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Sd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Sd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return zc.copy(this).projectOnVector(t),this.sub(zc)}reflect(t){return this.sub(zc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},zc=new U,Sd=new mn,Ot=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],y=s[0],m=s[3],p=s[6],b=s[1],x=s[4],v=s[7],T=s[2],_=s[5],w=s[8];return r[0]=a*y+o*b+l*T,r[3]=a*m+o*x+l*_,r[6]=a*p+o*v+l*w,r[1]=c*y+h*b+u*T,r[4]=c*m+h*x+u*_,r[7]=c*p+h*v+u*w,r[2]=d*y+f*b+g*T,r[5]=d*m+f*x+g*_,r[8]=d*p+f*v+g*w,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=e*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=u*y,t[1]=(s*c-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=d*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=f*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Vc.makeScale(t,e)),this}rotate(t){return this.premultiply(Vc.makeRotation(-t)),this}translate(t,e){return this.premultiply(Vc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Vc=new Ot;function Fh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function qr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Hf(){let i=qr("canvas");return i.style.display="block",i}var wd={};function ns(i){i in wd||(wd[i]=!0,console.warn(i))}function zf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Vf(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Gf(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var Ed=new Ot().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Td=new Ot().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Wg(){let i={enabled:!0,workingColorSpace:es,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ne&&(s.r=ai(s.r),s.g=ai(s.g),s.b=ai(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ne&&(s.r=Gs(s.r),s.g=Gs(s.g),s.b=Gs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===di?$r:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ns("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ns("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[es]:{primaries:t,whitePoint:n,transfer:$r,toXYZ:Ed,fromXYZ:Td,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:qe},outputColorSpaceConfig:{drawingBufferColorSpace:qe}},[qe]:{primaries:t,whitePoint:n,transfer:ne,toXYZ:Ed,fromXYZ:Td,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:qe}}}),i}var qt=Wg();function ai(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Gs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var As,So=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{As===void 0&&(As=qr("canvas")),As.width=t.width,As.height=t.height;let s=As.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=As}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=qr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ai(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ai(e[n]/255)*255):e[n]=ai(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},qg=0,qs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:qg++}),this.uuid=ri(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Gc(s[a].image)):r.push(Gc(s[a]))}else r=Gc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Gc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?So.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Xg=0,$c=new U,je=class i extends Un{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ti,s=Ti,r=An,a=ki,o=yn,l=Hn,c=i.DEFAULT_ANISOTROPY,h=di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Xg++}),this.uuid=ri(),this.name="",this.source=new qs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Tt(0,0),this.repeat=new Tt(1,1),this.center=new Tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ot,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize($c).x}get height(){return this.source.getSize($c).y}get depth(){return this.source.getSize($c).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Sh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case xo:t.x=t.x-Math.floor(t.x);break;case Ti:t.x=t.x<0?0:1;break;case _o:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case xo:t.y=t.y-Math.floor(t.y);break;case Ti:t.y=t.y<0?0:1;break;case _o:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};je.DEFAULT_IMAGE=null;je.DEFAULT_MAPPING=Sh;je.DEFAULT_ANISOTROPY=1;var xe=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],y=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,v=(f+1)/2,T=(p+1)/2,_=(h+d)/4,w=(u+y)/4,R=(g+m)/4;return x>v&&x>T?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=_/n,r=w/n):v>T?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=_/s,r=R/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=w/r,s=R/r),this.set(n,s,r,e),this}let b=Math.sqrt((m-g)*(m-g)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(m-g)/b,this.y=(u-y)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this.w=Vt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this.w=Vt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wo=class extends Un{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new je(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:An,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new qs(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nn=class extends wo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Xr=class extends je{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Eo=class extends je{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Cn=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Sn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Sn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Sn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Sn):Sn.fromBufferAttribute(r,a),Sn.applyMatrix4(t.matrixWorld),this.expandByPoint(Sn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ga.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ga.copy(n.boundingBox)),Ga.applyMatrix4(t.matrixWorld),this.union(Ga)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Sn),Sn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Dr),$a.subVectors(this.max,Dr),Cs.subVectors(t.a,Dr),Rs.subVectors(t.b,Dr),Ps.subVectors(t.c,Dr),_i.subVectors(Rs,Cs),bi.subVectors(Ps,Rs),Yi.subVectors(Cs,Ps);let e=[0,-_i.z,_i.y,0,-bi.z,bi.y,0,-Yi.z,Yi.y,_i.z,0,-_i.x,bi.z,0,-bi.x,Yi.z,0,-Yi.x,-_i.y,_i.x,0,-bi.y,bi.x,0,-Yi.y,Yi.x,0];return!Wc(e,Cs,Rs,Ps,$a)||(e=[1,0,0,0,1,0,0,0,1],!Wc(e,Cs,Rs,Ps,$a))?!1:(Wa.crossVectors(_i,bi),e=[Wa.x,Wa.y,Wa.z],Wc(e,Cs,Rs,Ps,$a))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Sn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Sn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Qn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Qn=[new U,new U,new U,new U,new U,new U,new U,new U],Sn=new U,Ga=new Cn,Cs=new U,Rs=new U,Ps=new U,_i=new U,bi=new U,Yi=new U,Dr=new U,$a=new U,Wa=new U,Zi=new U;function Wc(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Zi.fromArray(i,r);let o=s.x*Math.abs(Zi.x)+s.y*Math.abs(Zi.y)+s.z*Math.abs(Zi.z),l=t.dot(Zi),c=e.dot(Zi),h=n.dot(Zi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Yg=new Cn,Ur=new U,qc=new U,Ci=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Yg.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ur.subVectors(t,this.center);let e=Ur.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ur,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(qc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ur.copy(t.center).add(qc)),this.expandByPoint(Ur.copy(t.center).sub(qc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ti=new U,Xc=new U,qa=new U,Mi=new U,Yc=new U,Xa=new U,Zc=new U,li=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ti)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ti.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ti.copy(this.origin).addScaledVector(this.direction,e),ti.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Xc.copy(t).add(e).multiplyScalar(.5),qa.copy(e).sub(t).normalize(),Mi.copy(this.origin).sub(Xc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(qa),o=Mi.dot(this.direction),l=-Mi.dot(qa),c=Mi.lengthSq(),h=Math.abs(1-a*a),u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Xc).addScaledVector(qa,d),f}intersectSphere(t,e){ti.subVectors(t.center,this.origin);let n=ti.dot(this.direction),s=ti.dot(ti)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ti)!==null}intersectTriangle(t,e,n,s,r){Yc.subVectors(e,t),Xa.subVectors(n,t),Zc.crossVectors(Yc,Xa);let a=this.direction.dot(Zc),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Mi.subVectors(this.origin,t);let l=o*this.direction.dot(Xa.crossVectors(Mi,Xa));if(l<0)return null;let c=o*this.direction.dot(Yc.cross(Mi));if(c<0||l+c>a)return null;let h=-o*Mi.dot(Zc);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},fe=class i{constructor(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,m)}set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=y,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Ls.setFromMatrixColumn(t,0).length(),r=1/Ls.setFromMatrixColumn(t,1).length(),a=1/Ls.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-y*c,e[9]=-o*l,e[2]=y-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,g=c*h,y=c*u;e[0]=d+y*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=y+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,g=c*h,y=c*u;e[0]=d-y*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=y-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+y,e[1]=l*u,e[5]=y*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=y-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-y*u}else if(t.order==="XZY"){let d=a*l,f=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+y,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=y*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Zg,t,jg)}lookAt(t,e,n){let s=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),Si.crossVectors(n,sn),Si.lengthSq()===0&&(Math.abs(n.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),Si.crossVectors(n,sn)),Si.normalize(),Ya.crossVectors(sn,Si),s[0]=Si.x,s[4]=Ya.x,s[8]=sn.x,s[1]=Si.y,s[5]=Ya.y,s[9]=sn.y,s[2]=Si.z,s[6]=Ya.z,s[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],y=n[6],m=n[10],p=n[14],b=n[3],x=n[7],v=n[11],T=n[15],_=s[0],w=s[4],R=s[8],E=s[12],M=s[1],C=s[5],L=s[9],I=s[13],B=s[2],W=s[6],V=s[10],tt=s[14],G=s[3],ot=s[7],ut=s[11],Et=s[15];return r[0]=a*_+o*M+l*B+c*G,r[4]=a*w+o*C+l*W+c*ot,r[8]=a*R+o*L+l*V+c*ut,r[12]=a*E+o*I+l*tt+c*Et,r[1]=h*_+u*M+d*B+f*G,r[5]=h*w+u*C+d*W+f*ot,r[9]=h*R+u*L+d*V+f*ut,r[13]=h*E+u*I+d*tt+f*Et,r[2]=g*_+y*M+m*B+p*G,r[6]=g*w+y*C+m*W+p*ot,r[10]=g*R+y*L+m*V+p*ut,r[14]=g*E+y*I+m*tt+p*Et,r[3]=b*_+x*M+v*B+T*G,r[7]=b*w+x*C+v*W+T*ot,r[11]=b*R+x*L+v*V+T*ut,r[15]=b*E+x*I+v*tt+T*Et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],y=t[7],m=t[11],p=t[15];return g*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*f-n*l*f)+y*(+e*l*f-e*c*d+r*a*d-s*a*f+s*c*h-r*l*h)+m*(+e*c*u-e*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+p*(-s*o*h-e*l*u+e*o*d+s*a*u-n*a*d+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],y=t[13],m=t[14],p=t[15],b=u*m*c-y*d*c+y*l*f-o*m*f-u*l*p+o*d*p,x=g*d*c-h*m*c-g*l*f+a*m*f+h*l*p-a*d*p,v=h*y*c-g*u*c+g*o*f-a*y*f-h*o*p+a*u*p,T=g*u*l-h*y*l-g*o*d+a*y*d+h*o*m-a*u*m,_=e*b+n*x+s*v+r*T;if(_===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/_;return t[0]=b*w,t[1]=(y*d*r-u*m*r-y*s*f+n*m*f+u*s*p-n*d*p)*w,t[2]=(o*m*r-y*l*r+y*s*c-n*m*c-o*s*p+n*l*p)*w,t[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*f-n*l*f)*w,t[4]=x*w,t[5]=(h*m*r-g*d*r+g*s*f-e*m*f-h*s*p+e*d*p)*w,t[6]=(g*l*r-a*m*r-g*s*c+e*m*c+a*s*p-e*l*p)*w,t[7]=(a*d*r-h*l*r+h*s*c-e*d*c-a*s*f+e*l*f)*w,t[8]=v*w,t[9]=(g*u*r-h*y*r-g*n*f+e*y*f+h*n*p-e*u*p)*w,t[10]=(a*y*r-g*o*r+g*n*c-e*y*c-a*n*p+e*o*p)*w,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*w,t[12]=T*w,t[13]=(h*y*s-g*u*s+g*n*d-e*y*d-h*n*m+e*u*m)*w,t[14]=(g*o*s-a*y*s-g*n*l+e*y*l+a*n*m-e*o*m)*w,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*d+e*o*d)*w,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,y=a*h,m=a*u,p=o*u,b=l*c,x=l*h,v=l*u,T=n.x,_=n.y,w=n.z;return s[0]=(1-(y+p))*T,s[1]=(f+v)*T,s[2]=(g-x)*T,s[3]=0,s[4]=(f-v)*_,s[5]=(1-(d+p))*_,s[6]=(m+b)*_,s[7]=0,s[8]=(g+x)*w,s[9]=(m-b)*w,s[10]=(1-(d+y))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Ls.set(s[0],s[1],s[2]).length(),a=Ls.set(s[4],s[5],s[6]).length(),o=Ls.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],wn.copy(this);let c=1/r,h=1/a,u=1/o;return wn.elements[0]*=c,wn.elements[1]*=c,wn.elements[2]*=c,wn.elements[4]*=h,wn.elements[5]*=h,wn.elements[6]*=h,wn.elements[8]*=u,wn.elements[9]*=u,wn.elements[10]*=u,e.setFromRotationMatrix(wn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Dn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),f,g;if(o===Dn)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Wr)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Dn){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),d=(e+t)*c,f=(n+s)*h,g,y;if(o===Dn)g=(a+r)*u,y=-2*u;else if(o===Wr)g=r*u,y=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ls=new U,wn=new fe,Zg=new U(0,0,0),jg=new U(1,1,1),Si=new U,Ya=new U,sn=new U,Ad=new fe,Cd=new mn,kn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Vt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Vt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Vt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Ad.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ad,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Cd.setFromEuler(this),this.setFromQuaternion(Cd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var Xs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Jg=0,Rd=new U,Is=new mn,ei=new fe,Za=new U,Nr=new U,Kg=new U,Qg=new mn,Pd=new U(1,0,0),Ld=new U(0,1,0),Id=new U(0,0,1),Dd={type:"added"},t0={type:"removed"},Ds={type:"childadded",child:null},jc={type:"childremoved",child:null},ze=class i extends Un{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jg++}),this.uuid=ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new U,e=new kn,n=new mn,s=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new fe},normalMatrix:{value:new Ot}}),this.matrix=new fe,this.matrixWorld=new fe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Xs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Is.setFromAxisAngle(t,e),this.quaternion.multiply(Is),this}rotateOnWorldAxis(t,e){return Is.setFromAxisAngle(t,e),this.quaternion.premultiply(Is),this}rotateX(t){return this.rotateOnAxis(Pd,t)}rotateY(t){return this.rotateOnAxis(Ld,t)}rotateZ(t){return this.rotateOnAxis(Id,t)}translateOnAxis(t,e){return Rd.copy(t).applyQuaternion(this.quaternion),this.position.add(Rd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Pd,t)}translateY(t){return this.translateOnAxis(Ld,t)}translateZ(t){return this.translateOnAxis(Id,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ei.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Za.copy(t):Za.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Nr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ei.lookAt(Nr,Za,this.up):ei.lookAt(Za,Nr,this.up),this.quaternion.setFromRotationMatrix(ei),s&&(ei.extractRotation(s.matrixWorld),Is.setFromRotationMatrix(ei),this.quaternion.premultiply(Is.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Dd),Ds.child=t,this.dispatchEvent(Ds),Ds.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(t0),jc.child=t,this.dispatchEvent(jc),jc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ei.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ei.multiply(t.parent.matrixWorld)),t.applyMatrix4(ei),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Dd),Ds.child=t,this.dispatchEvent(Ds),Ds.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Nr,t,Kg),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Nr,Qg,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};ze.DEFAULT_UP=new U(0,1,0);ze.DEFAULT_MATRIX_AUTO_UPDATE=!0;ze.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var En=new U,ni=new U,Jc=new U,ii=new U,Us=new U,Ns=new U,Ud=new U,Kc=new U,Qc=new U,th=new U,eh=new xe,nh=new xe,ih=new xe,si=class i{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),En.subVectors(t,e),s.cross(En);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){En.subVectors(s,e),ni.subVectors(n,e),Jc.subVectors(t,e);let a=En.dot(En),o=En.dot(ni),l=En.dot(Jc),c=ni.dot(ni),h=ni.dot(Jc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ii)===null?!1:ii.x>=0&&ii.y>=0&&ii.x+ii.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,ii)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ii.x),l.addScaledVector(a,ii.y),l.addScaledVector(o,ii.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return eh.setScalar(0),nh.setScalar(0),ih.setScalar(0),eh.fromBufferAttribute(t,e),nh.fromBufferAttribute(t,n),ih.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(eh,r.x),a.addScaledVector(nh,r.y),a.addScaledVector(ih,r.z),a}static isFrontFacing(t,e,n,s){return En.subVectors(n,e),ni.subVectors(t,e),En.cross(ni).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return En.subVectors(this.c,this.b),ni.subVectors(this.a,this.b),En.cross(ni).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Us.subVectors(s,n),Ns.subVectors(r,n),Kc.subVectors(t,n);let l=Us.dot(Kc),c=Ns.dot(Kc);if(l<=0&&c<=0)return e.copy(n);Qc.subVectors(t,s);let h=Us.dot(Qc),u=Ns.dot(Qc);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Us,a);th.subVectors(t,r);let f=Us.dot(th),g=Ns.dot(th);if(g>=0&&f<=g)return e.copy(r);let y=f*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(Ns,o);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return Ud.subVectors(r,s),o=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(Ud,o);let p=1/(m+y+d);return a=y*p,o=d*p,e.copy(n).addScaledVector(Us,a).addScaledVector(Ns,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},$f={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},wi={h:0,s:0,l:0},ja={h:0,s:0,l:0};function sh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Gt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=qe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,qt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,qt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=qt.workingColorSpace){if(t=Nh(t,1),e=Vt(e,0,1),n=Vt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=sh(a,r,t+1/3),this.g=sh(a,r,t),this.b=sh(a,r,t-1/3)}return qt.colorSpaceToWorking(this,s),this}setStyle(t,e=qe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=qe){let n=$f[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ai(t.r),this.g=ai(t.g),this.b=ai(t.b),this}copyLinearToSRGB(t){return this.r=Gs(t.r),this.g=Gs(t.g),this.b=Gs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=qe){return qt.workingToColorSpace(Oe.copy(this),t),Math.round(Vt(Oe.r*255,0,255))*65536+Math.round(Vt(Oe.g*255,0,255))*256+Math.round(Vt(Oe.b*255,0,255))}getHexString(t=qe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=qt.workingColorSpace){qt.workingToColorSpace(Oe.copy(this),e);let n=Oe.r,s=Oe.g,r=Oe.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=qt.workingColorSpace){return qt.workingToColorSpace(Oe.copy(this),e),t.r=Oe.r,t.g=Oe.g,t.b=Oe.b,t}getStyle(t=qe){qt.workingToColorSpace(Oe.copy(this),t);let e=Oe.r,n=Oe.g,s=Oe.b;return t!==qe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(wi),this.setHSL(wi.h+t,wi.s+e,wi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(wi),t.getHSL(ja);let n=Vr(wi.h,ja.h,e),s=Vr(wi.s,ja.s,e),r=Vr(wi.l,ja.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Oe=new Gt;Gt.NAMES=$f;var e0=0,Fn=class extends Un{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:e0++}),this.uuid=ri(),this.name="",this.type="Material",this.blending=Qi,this.side=oi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=yo,this.blendDst=vo,this.blendEquation=Ai,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Gt(0,0,0),this.blendAlpha=0,this.depthFunc=ts,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ph,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ki,this.stencilZFail=Ki,this.stencilZPass=Ki,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Qi&&(n.blending=this.blending),this.side!==oi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==yo&&(n.blendSrc=this.blendSrc),this.blendDst!==vo&&(n.blendDst=this.blendDst),this.blendEquation!==Ai&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ts&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ph&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ki&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ki&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ki&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Rn=class extends Fn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Mh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var we=new U,Ja=new Tt,n0=0,Ee=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:n0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Mo,this.updateRanges=[],this.gpuType=zn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ja.fromBufferAttribute(this,e),Ja.applyMatrix3(t),this.setXY(e,Ja.x,Ja.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Tn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ee(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Tn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Tn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Tn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Tn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array),r=ee(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Mo&&(t.usage=this.usage),t}};var Yr=class extends Ee{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Zr=class extends Ee{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Me=class extends Ee{constructor(t,e,n){super(new Float32Array(t),e,n)}},i0=0,dn=new fe,rh=new ze,ks=new U,rn=new Cn,kr=new Cn,Ie=new U,ye=class i extends Un{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:i0++}),this.uuid=ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Fh(t)?Zr:Yr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ot().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return dn.makeRotationFromQuaternion(t),this.applyMatrix4(dn),this}rotateX(t){return dn.makeRotationX(t),this.applyMatrix4(dn),this}rotateY(t){return dn.makeRotationY(t),this.applyMatrix4(dn),this}rotateZ(t){return dn.makeRotationZ(t),this.applyMatrix4(dn),this}translate(t,e,n){return dn.makeTranslation(t,e,n),this.applyMatrix4(dn),this}scale(t,e,n){return dn.makeScale(t,e,n),this.applyMatrix4(dn),this}lookAt(t){return rh.lookAt(t),rh.updateMatrix(),this.applyMatrix4(rh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ks).negate(),this.translate(ks.x,ks.y,ks.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Me(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Cn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ie.addVectors(this.boundingBox.min,rn.min),this.boundingBox.expandByPoint(Ie),Ie.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Ie)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];kr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ie.addVectors(rn.min,kr.min),rn.expandByPoint(Ie),Ie.addVectors(rn.max,kr.max),rn.expandByPoint(Ie)):(rn.expandByPoint(kr.min),rn.expandByPoint(kr.max))}rn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ie.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ie));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ie.fromBufferAttribute(o,c),l&&(ks.fromBufferAttribute(t,c),Ie.add(ks)),s=Math.max(s,n.distanceToSquared(Ie))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ee(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let R=0;R<n.count;R++)o[R]=new U,l[R]=new U;let c=new U,h=new U,u=new U,d=new Tt,f=new Tt,g=new Tt,y=new U,m=new U;function p(R,E,M){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,M),d.fromBufferAttribute(r,R),f.fromBufferAttribute(r,E),g.fromBufferAttribute(r,M),h.sub(c),u.sub(c),f.sub(d),g.sub(d);let C=1/(f.x*g.y-g.x*f.y);isFinite(C)&&(y.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(C),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(C),o[R].add(y),o[E].add(y),o[M].add(y),l[R].add(m),l[E].add(m),l[M].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let R=0,E=b.length;R<E;++R){let M=b[R],C=M.start,L=M.count;for(let I=C,B=C+L;I<B;I+=3)p(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let x=new U,v=new U,T=new U,_=new U;function w(R){T.fromBufferAttribute(s,R),_.copy(T);let E=o[R];x.copy(E),x.sub(T.multiplyScalar(T.dot(E))).normalize(),v.crossVectors(_,E);let C=v.dot(l[R])<0?-1:1;a.setXYZW(R,x.x,x.y,x.z,C)}for(let R=0,E=b.length;R<E;++R){let M=b[R],C=M.start,L=M.count;for(let I=C,B=C+L;I<B;I+=3)w(t.getX(I+0)),w(t.getX(I+1)),w(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ee(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,u=new U;if(t)for(let d=0,f=t.count;d<f;d+=3){let g=t.getX(d+0),y=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ie.fromBufferAttribute(t,e),Ie.normalize(),t.setXYZ(e,Ie.x,Ie.y,Ie.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let y=0,m=l.length;y<m;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new Ee(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nd=new fe,ji=new li,Ka=new Ci,kd=new U,Qa=new U,to=new U,eo=new U,ah=new U,no=new U,Fd=new U,io=new U,De=class extends ze{constructor(t=new ye,e=new Rn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){no.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(ah.fromBufferAttribute(u,t),a?no.addScaledVector(ah,h):no.addScaledVector(ah.sub(e),h))}e.add(no)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ka.copy(n.boundingSphere),Ka.applyMatrix4(r),ji.copy(t.ray).recast(t.near),!(Ka.containsPoint(ji.origin)===!1&&(ji.intersectSphere(Ka,kd)===null||ji.origin.distanceToSquared(kd)>(t.far-t.near)**2))&&(Nd.copy(r).invert(),ji.copy(t.ray).applyMatrix4(Nd),!(n.boundingBox!==null&&ji.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ji)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],p=a[m.materialIndex],b=Math.max(m.start,f.start),x=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let v=b,T=x;v<T;v+=3){let _=o.getX(v),w=o.getX(v+1),R=o.getX(v+2);s=so(this,p,t,n,c,h,u,_,w,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let m=g,p=y;m<p;m+=3){let b=o.getX(m),x=o.getX(m+1),v=o.getX(m+2);s=so(this,a,t,n,c,h,u,b,x,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],p=a[m.materialIndex],b=Math.max(m.start,f.start),x=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let v=b,T=x;v<T;v+=3){let _=v,w=v+1,R=v+2;s=so(this,p,t,n,c,h,u,_,w,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let m=g,p=y;m<p;m+=3){let b=m,x=m+1,v=m+2;s=so(this,a,t,n,c,h,u,b,x,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function s0(i,t,e,n,s,r,a,o){let l;if(t.side===Xe?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===oi,o),l===null)return null;io.copy(o),io.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(io);return c<e.near||c>e.far?null:{distance:c,point:io.clone(),object:i}}function so(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Qa),i.getVertexPosition(l,to),i.getVertexPosition(c,eo);let h=s0(i,t,e,n,Qa,to,eo,Fd);if(h){let u=new U;si.getBarycoord(Fd,Qa,to,eo,u),s&&(h.uv=si.getInterpolatedAttribute(s,o,l,c,u,new Tt)),r&&(h.uv1=si.getInterpolatedAttribute(r,o,l,c,u,new Tt)),a&&(h.normal=si.getInterpolatedAttribute(a,o,l,c,u,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new U,materialIndex:0};si.getNormal(Qa,to,eo,d.normal),h.face=d,h.barycoord=u}return h}var Ri=class i extends ye{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Me(c,3)),this.setAttribute("normal",new Me(h,3)),this.setAttribute("uv",new Me(u,2));function g(y,m,p,b,x,v,T,_,w,R,E){let M=v/w,C=T/R,L=v/2,I=T/2,B=_/2,W=w+1,V=R+1,tt=0,G=0,ot=new U;for(let ut=0;ut<V;ut++){let Et=ut*C-I;for(let $t=0;$t<W;$t++){let se=$t*M-L;ot[y]=se*b,ot[m]=Et*x,ot[p]=B,c.push(ot.x,ot.y,ot.z),ot[y]=0,ot[m]=0,ot[p]=_>0?1:-1,h.push(ot.x,ot.y,ot.z),u.push($t/w),u.push(1-ut/R),tt+=1}}for(let ut=0;ut<R;ut++)for(let Et=0;Et<w;Et++){let $t=d+Et+W*ut,se=d+Et+W*(ut+1),X=d+(Et+1)+W*(ut+1),it=d+(Et+1)+W*ut;l.push($t,se,it),l.push(se,X,it),G+=6}o.addGroup(f,G,E),f+=G,d+=tt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ls(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ve(i){let t={};for(let e=0;e<i.length;e++){let n=ls(i[e]);for(let s in n)t[s]=n[s]}return t}function r0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Oh(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:qt.workingColorSpace}var Wf={clone:ls,merge:Ve},a0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,o0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Pn=class extends Fn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=a0,this.fragmentShader=o0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ls(t.uniforms),this.uniformsGroups=r0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},jr=class extends ze{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new fe,this.projectionMatrix=new fe,this.projectionMatrixInverse=new fe,this.coordinateSystem=Dn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ei=new U,Od=new Tt,Bd=new Tt,Be=class extends jr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ws*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(zr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ws*2*Math.atan(Math.tan(zr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ei.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ei.x,Ei.y).multiplyScalar(-t/Ei.z),Ei.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ei.x,Ei.y).multiplyScalar(-t/Ei.z)}getViewSize(t,e){return this.getViewBounds(t,Od,Bd),e.subVectors(Bd,Od)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(zr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Fs=-90,Os=1,To=class extends ze{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Be(Fs,Os,t,e);s.layers=this.layers,this.add(s);let r=new Be(Fs,Os,t,e);r.layers=this.layers,this.add(r);let a=new Be(Fs,Os,t,e);a.layers=this.layers,this.add(a);let o=new Be(Fs,Os,t,e);o.layers=this.layers,this.add(o);let l=new Be(Fs,Os,t,e);l.layers=this.layers,this.add(l);let c=new Be(Fs,Os,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Dn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Wr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=y,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Jr=class extends je{constructor(t=[],e=as,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ao=class extends Nn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Jr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ri(5,5,5),r=new Pn({name:"CubemapFromEquirect",uniforms:ls(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Xe,blending:hi});r.uniforms.tEquirect.value=e;let a=new De(s,r),o=e.minFilter;return e.minFilter===ki&&(e.minFilter=An),new To(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},fn=class extends ze{constructor(){super(),this.isGroup=!0,this.type="Group"}},l0={type:"move"},Ys=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,n),p=this._getHandJoint(c,y);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(l0)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new fn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}};var Kr=class extends ze{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Co=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Mo,this.updateRanges=[],this.version=0,this.uuid=ri()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ri()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ri()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},We=new U,Qr=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyMatrix4(t),this.setXYZ(e,We.x,We.y,We.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyNormalMatrix(t),this.setXYZ(e,We.x,We.y,We.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.transformDirection(t),this.setXYZ(e,We.x,We.y,We.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Tn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ee(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Tn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Tn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Tn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Tn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array),r=ee(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Ee(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Zs=class extends Fn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Gt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Bs,Fr=new U,Hs=new U,zs=new U,Vs=new Tt,Or=new Tt,qf=new fe,ro=new U,Br=new U,ao=new U,Hd=new Tt,oh=new Tt,zd=new Tt,ta=class extends ze{constructor(t=new Zs){if(super(),this.isSprite=!0,this.type="Sprite",Bs===void 0){Bs=new ye;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Co(e,5);Bs.setIndex([0,1,2,0,2,3]),Bs.setAttribute("position",new Qr(n,3,0,!1)),Bs.setAttribute("uv",new Qr(n,2,3,!1))}this.geometry=Bs,this.material=t,this.center=new Tt(.5,.5),this.count=1}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Hs.setFromMatrixScale(this.matrixWorld),qf.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),zs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Hs.multiplyScalar(-zs.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;oo(ro.set(-.5,-.5,0),zs,a,Hs,s,r),oo(Br.set(.5,-.5,0),zs,a,Hs,s,r),oo(ao.set(.5,.5,0),zs,a,Hs,s,r),Hd.set(0,0),oh.set(1,0),zd.set(1,1);let o=t.ray.intersectTriangle(ro,Br,ao,!1,Fr);if(o===null&&(oo(Br.set(-.5,.5,0),zs,a,Hs,s,r),oh.set(0,1),o=t.ray.intersectTriangle(ro,ao,Br,!1,Fr),o===null))return;let l=t.ray.origin.distanceTo(Fr);l<t.near||l>t.far||e.push({distance:l,point:Fr.clone(),uv:si.getInterpolation(Fr,ro,Br,ao,Hd,oh,zd,new Tt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function oo(i,t,e,n,s,r){Vs.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Or.x=r*Vs.x-s*Vs.y,Or.y=s*Vs.x+r*Vs.y):Or.copy(Vs),i.copy(t),i.x+=Or.x,i.y+=Or.y,i.applyMatrix4(qf)}var lh=new U,c0=new U,h0=new Ot,He=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=lh.subVectors(n,e).cross(c0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(lh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||h0.getNormalMatrix(t),s=this.coplanarPoint(lh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ji=new Ci,lo=new U,ea=class{constructor(t=new He,e=new He,n=new He,s=new He,r=new He,a=new He){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Dn){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],y=s[10],m=s[11],p=s[12],b=s[13],x=s[14],v=s[15];if(n[0].setComponents(l-r,d-c,m-f,v-p).normalize(),n[1].setComponents(l+r,d+c,m+f,v+p).normalize(),n[2].setComponents(l+a,d+h,m+g,v+b).normalize(),n[3].setComponents(l-a,d-h,m-g,v-b).normalize(),n[4].setComponents(l-o,d-u,m-y,v-x).normalize(),e===Dn)n[5].setComponents(l+o,d+u,m+y,v+x).normalize();else if(e===Wr)n[5].setComponents(o,u,y,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ji.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ji.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ji)}intersectsSprite(t){return Ji.center.set(0,0,0),Ji.radius=.7071067811865476,Ji.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ji)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(lo.x=s.normal.x>0?t.max.x:t.min.x,lo.y=s.normal.y>0?t.max.y:t.min.y,lo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(lo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var On=class extends Fn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Gt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Ro=new U,Po=new U,Vd=new fe,Hr=new li,co=new Ci,ch=new U,Gd=new U,is=class extends ze{constructor(t=new ye,e=new On){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Ro.fromBufferAttribute(e,s-1),Po.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Ro.distanceTo(Po);t.setAttribute("lineDistance",new Me(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),co.copy(n.boundingSphere),co.applyMatrix4(s),co.radius+=r,t.ray.intersectsSphere(co)===!1)return;Vd.copy(s).invert(),Hr.copy(t.ray).applyMatrix4(Vd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let y=f,m=g-1;y<m;y+=c){let p=h.getX(y),b=h.getX(y+1),x=ho(this,t,Hr,l,p,b,y);x&&e.push(x)}if(this.isLineLoop){let y=h.getX(g-1),m=h.getX(f),p=ho(this,t,Hr,l,y,m,g-1);p&&e.push(p)}}else{let f=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let y=f,m=g-1;y<m;y+=c){let p=ho(this,t,Hr,l,y,y+1,y);p&&e.push(p)}if(this.isLineLoop){let y=ho(this,t,Hr,l,g-1,f,g-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ho(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(Ro.fromBufferAttribute(o,s),Po.fromBufferAttribute(o,r),e.distanceSqToSegment(Ro,Po,ch,Gd)>n)return;ch.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(ch);if(!(c<t.near||c>t.far))return{distance:c,point:Gd.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var $d=new U,Wd=new U,Pi=class extends is{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)$d.fromBufferAttribute(e,s),Wd.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+$d.distanceTo(Wd);t.setAttribute("lineDistance",new Me(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ci=class extends Fn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Gt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},qd=new fe,mh=new li,uo=new Ci,fo=new U,Li=class extends ze{constructor(t=new ye,e=new ci){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),uo.copy(n.boundingSphere),uo.applyMatrix4(s),uo.radius+=r,t.ray.intersectsSphere(uo)===!1)return;qd.copy(s).invert(),mh.copy(t.ray).applyMatrix4(qd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let g=d,y=f;g<y;g++){let m=c.getX(g);fo.fromBufferAttribute(u,m),Xd(fo,m,l,s,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=d,y=f;g<y;g++)fo.fromBufferAttribute(u,g),Xd(fo,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Xd(i,t,e,n,s,r,a){let o=mh.distanceSqToPoint(i);if(o<e){let l=new U;mh.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var js=class extends je{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},na=class extends je{constructor(t,e,n=Fi,s,r,a,o=pn,l=pn,c,h=$s,u=1){if(h!==$s&&h!==ir)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new qs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}};var Lo=class i extends ye{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],g=0,y=[],m=n/2,p=0;b(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new Me(u,3)),this.setAttribute("normal",new Me(d,3)),this.setAttribute("uv",new Me(f,2));function b(){let v=new U,T=new U,_=0,w=(e-t)/n;for(let R=0;R<=r;R++){let E=[],M=R/r,C=M*(e-t)+t;for(let L=0;L<=s;L++){let I=L/s,B=I*l+o,W=Math.sin(B),V=Math.cos(B);T.x=C*W,T.y=-M*n+m,T.z=C*V,u.push(T.x,T.y,T.z),v.set(W,w,V).normalize(),d.push(v.x,v.y,v.z),f.push(I,1-M),E.push(g++)}y.push(E)}for(let R=0;R<s;R++)for(let E=0;E<r;E++){let M=y[E][R],C=y[E+1][R],L=y[E+1][R+1],I=y[E][R+1];(t>0||E!==0)&&(h.push(M,C,I),_+=3),(e>0||E!==r-1)&&(h.push(C,L,I),_+=3)}c.addGroup(p,_,0),p+=_}function x(v){let T=g,_=new Tt,w=new U,R=0,E=v===!0?t:e,M=v===!0?1:-1;for(let L=1;L<=s;L++)u.push(0,m*M,0),d.push(0,M,0),f.push(.5,.5),g++;let C=g;for(let L=0;L<=s;L++){let B=L/s*l+o,W=Math.cos(B),V=Math.sin(B);w.x=E*V,w.y=m*M,w.z=E*W,u.push(w.x,w.y,w.z),d.push(0,M,0),_.x=W*.5+.5,_.y=V*.5*M+.5,f.push(_.x,_.y),g++}for(let L=0;L<s;L++){let I=T+L,B=C+L;v===!0?h.push(B,B+1,I):h.push(B+1,B,I),R+=3}c.addGroup(p,R,v===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ss=class i extends Lo{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var ia=class i extends ye{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],y=[],m=[];for(let p=0;p<h;p++){let b=p*d-a;for(let x=0;x<c;x++){let v=x*u-r;g.push(v,-b,0),y.push(0,0,1),m.push(x/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){let x=b+c*p,v=b+c*(p+1),T=b+1+c*(p+1),_=b+1+c*p;f.push(x,v,_),f.push(v,T,_)}this.setIndex(f),this.setAttribute("position",new Me(g,3)),this.setAttribute("normal",new Me(y,3)),this.setAttribute("uv",new Me(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},sa=class i extends ye{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=t,d=(e-t)/s,f=new U,g=new Tt;for(let y=0;y<=s;y++){for(let m=0;m<=n;m++){let p=r+m/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let y=0;y<s;y++){let m=y*(n+1);for(let p=0;p<n;p++){let b=p+m,x=b,v=b+n+1,T=b+n+2,_=b+1;o.push(x,v,_),o.push(v,T,_)}}this.setIndex(o),this.setAttribute("position",new Me(l,3)),this.setAttribute("normal",new Me(c,3)),this.setAttribute("uv",new Me(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Io=class extends Fn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Rf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Do=class extends Fn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};var ra=class extends On{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function po(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function u0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var rs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Uo=class extends rs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:uh,endingEnd:uh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case dh:r=t,o=2*e-n;break;case fh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case dh:a=t,l=2*n-e;break;case fh:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-e)/(s-e),y=g*g,m=y*g,p=-d*m+2*d*y-d*g,b=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*g+1,x=(-1-f)*m+(1.5+f)*y+.5*g,v=f*m-f*y;for(let T=0;T!==o;++T)r[T]=p*a[h+T]+b*a[c+T]+x*a[l+T]+v*a[u+T];return r}},No=class extends rs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},ko=class extends rs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},an=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=po(e,this.TimeBufferType),this.values=po(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:po(t.times,Array),values:po(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ko(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new No(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Uo(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Gr:e=this.InterpolantFactoryMethodDiscrete;break;case bo:e=this.InterpolantFactoryMethodLinear;break;case go:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Gr;case this.InterpolantFactoryMethodLinear:return bo;case this.InterpolantFactoryMethodSmooth:return go}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&u0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===go,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let y=e[u+g];if(y!==e[d+g]||y!==e[f+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};an.prototype.ValueTypeName="";an.prototype.TimeBufferType=Float32Array;an.prototype.ValueBufferType=Float32Array;an.prototype.DefaultInterpolation=bo;var Ii=class extends an{constructor(t,e,n){super(t,e,n)}};Ii.prototype.ValueTypeName="bool";Ii.prototype.ValueBufferType=Array;Ii.prototype.DefaultInterpolation=Gr;Ii.prototype.InterpolantFactoryMethodLinear=void 0;Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var Fo=class extends an{constructor(t,e,n,s){super(t,e,n,s)}};Fo.prototype.ValueTypeName="color";var Oo=class extends an{constructor(t,e,n,s){super(t,e,n,s)}};Oo.prototype.ValueTypeName="number";var Bo=class extends rs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)mn.slerpFlat(r,0,a,c-o,a,c,l);return r}},aa=class extends an{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Bo(this.times,this.values,this.getValueSize(),t)}};aa.prototype.ValueTypeName="quaternion";aa.prototype.InterpolantFactoryMethodSmooth=void 0;var Di=class extends an{constructor(t,e,n){super(t,e,n)}};Di.prototype.ValueTypeName="string";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=Gr;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Ho=class extends an{constructor(t,e,n,s){super(t,e,n,s)}};Ho.prototype.ValueTypeName="vector";var zo=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}},Xf=new zo,Vo=class{constructor(t){this.manager=t!==void 0?t:Xf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Vo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Go=class extends jr{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var $o=class extends Be{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Bh="\\[\\]\\.:\\/",d0=new RegExp("["+Bh+"]","g"),Hh="[^"+Bh+"]",f0="[^"+Bh.replace("\\.","")+"]",p0=/((?:WC+[\/:])*)/.source.replace("WC",Hh),m0=/(WCOD+)?/.source.replace("WCOD",f0),g0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Hh),y0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Hh),v0=new RegExp("^"+p0+m0+g0+y0+"$"),x0=["material","materials","bones","map"],gh=class{constructor(t,e,n){let s=n||ce.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ce=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(d0,"")}static parseTrackName(t){let e=v0.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);x0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ce.Composite=gh;ce.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ce.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ce.prototype.GetterByBindingType=[ce.prototype._getValue_direct,ce.prototype._getValue_array,ce.prototype._getValue_arrayElement,ce.prototype._getValue_toArray];ce.prototype.SetterByBindingTypeAndVersioning=[[ce.prototype._setValue_direct,ce.prototype._setValue_direct_setNeedsUpdate,ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_array,ce.prototype._setValue_array_setNeedsUpdate,ce.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_arrayElement,ce.prototype._setValue_arrayElement_setNeedsUpdate,ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_fromArray,ce.prototype._setValue_fromArray_setNeedsUpdate,ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var OM=new Float32Array(1);var Yd=new fe,Js=class{constructor(t,e,n=0,s=1/0){this.ray=new li(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Xs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Yd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Yd),this}intersectObject(t,e=!0,n=[]){return yh(t,this,n,e),n.sort(Zd),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)yh(t[s],this,n,e);return n.sort(Zd),n}};function Zd(i,t){return i.distance-t.distance}function yh(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)yh(r[a],t,e,!0)}}var Ks=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Vt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Vt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var oa=class extends Pi{constructor(t=10,e=10,n=4473924,s=8947848){n=new Gt(n),s=new Gt(s);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let d=0,f=0,g=-o;d<=e;d++,g+=a){l.push(-o,0,g,o,0,g),l.push(g,0,-o,g,0,o);let y=d===r?n:s;y.toArray(c,f),f+=3,y.toArray(c,f),f+=3,y.toArray(c,f),f+=3,y.toArray(c,f),f+=3}let h=new ye;h.setAttribute("position",new Me(l,3)),h.setAttribute("color",new Me(c,3));let u=new On({vertexColors:!0,toneMapped:!1});super(h,u),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}};var jd=new U,mo,hh,la=class extends ze{constructor(t=new U(0,0,1),e=new U(0,0,0),n=1,s=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",mo===void 0&&(mo=new ye,mo.setAttribute("position",new Me([0,0,0,0,1,0],3)),hh=new ss(.5,1,5,1),hh.translate(0,-.5,0)),this.position.copy(e),this.line=new is(mo,new On({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new De(hh,new Rn({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{jd.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(jd,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};var ca=class extends Un{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function zh(i,t,e,n){let s=_0(n);switch(e){case Ah:return i*t;case Rh:return i*t/s.components*s.byteLength;case rl:return i*t/s.components*s.byteLength;case Ph:return i*t*2/s.components*s.byteLength;case al:return i*t*2/s.components*s.byteLength;case Ch:return i*t*3/s.components*s.byteLength;case yn:return i*t*4/s.components*s.byteLength;case ol:return i*t*4/s.components*s.byteLength;case da:case fa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case pa:case ma:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case cl:case ul:return Math.max(i,16)*Math.max(t,8)/4;case ll:case hl:return Math.max(i,8)*Math.max(t,8)/2;case dl:case fl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case pl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ml:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case gl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case yl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case vl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case xl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case _l:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case bl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ml:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case wl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case El:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Tl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Al:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Cl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ga:case Rl:case Pl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Lh:case Ll:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Il:case Dl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function _0(i){switch(i){case Hn:case wh:return{byteLength:1,components:1};case tr:case Eh:case er:return{byteLength:2,components:1};case il:case sl:return{byteLength:2,components:4};case Fi:case nl:case zn:return{byteLength:4,components:1};case Th:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wo);function yp(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function b0(i){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){let g=u[d],y=u[f];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){let y=u[f];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var M0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,S0=`#ifdef USE_ALPHAHASH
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
#endif`,w0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,E0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,T0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,A0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,C0=`#ifdef USE_AOMAP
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
#endif`,R0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,P0=`#ifdef USE_BATCHING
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
#endif`,L0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,I0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,D0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,U0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,N0=`#ifdef USE_IRIDESCENCE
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
#endif`,k0=`#ifdef USE_BUMPMAP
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
#endif`,F0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,O0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,B0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,H0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,z0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,V0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,G0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,$0=`#if defined( USE_COLOR_ALPHA )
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
#endif`,W0=`#define PI 3.141592653589793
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
} // validated`,q0=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,X0=`vec3 transformedNormal = objectNormal;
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
#endif`,Y0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Z0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,j0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,J0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,K0="gl_FragColor = linearToOutputTexel( gl_FragColor );",Q0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ty=`#ifdef USE_ENVMAP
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
#endif`,ey=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ny=`#ifdef USE_ENVMAP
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
#endif`,iy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,sy=`#ifdef USE_ENVMAP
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
#endif`,ry=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ay=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,oy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ly=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,cy=`#ifdef USE_GRADIENTMAP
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
}`,hy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,uy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,dy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,fy=`uniform bool receiveShadow;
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
#endif`,py=`#ifdef USE_ENVMAP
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
#endif`,my=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,gy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,yy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,vy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,xy=`PhysicalMaterial material;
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
#endif`,_y=`struct PhysicalMaterial {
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
}`,by=`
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
#endif`,My=`#if defined( RE_IndirectDiffuse )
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
#endif`,Sy=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,wy=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ey=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ty=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ay=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Cy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ry=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Py=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ly=`#if defined( USE_POINTS_UV )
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
#endif`,Iy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Dy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Uy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ny=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ky=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fy=`#ifdef USE_MORPHTARGETS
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
#endif`,Oy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,By=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Hy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,zy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,$y=`#ifdef USE_NORMALMAP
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
#endif`,Wy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,qy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Xy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Zy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,jy=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Jy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ky=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Qy=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,tv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ev=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,nv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,iv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,sv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,rv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,av=`float getShadowMask() {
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
}`,ov=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lv=`#ifdef USE_SKINNING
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
#endif`,cv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hv=`#ifdef USE_SKINNING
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
#endif`,uv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,dv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,fv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,pv=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,mv=`#ifdef USE_TRANSMISSION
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
#endif`,gv=`#ifdef USE_TRANSMISSION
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
#endif`,yv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_v=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,bv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Mv=`uniform sampler2D t2D;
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
}`,Sv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wv=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Ev=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Av=`#include <common>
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
}`,Cv=`#if DEPTH_PACKING == 3200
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
}`,Rv=`#define DISTANCE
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
}`,Pv=`#define DISTANCE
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
}`,Lv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Iv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dv=`uniform float scale;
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
}`,Uv=`uniform vec3 diffuse;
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
}`,Nv=`#include <common>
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
}`,kv=`uniform vec3 diffuse;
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
}`,Fv=`#define LAMBERT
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
}`,Ov=`#define LAMBERT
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
}`,Bv=`#define MATCAP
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
}`,Hv=`#define MATCAP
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
}`,zv=`#define NORMAL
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
}`,Vv=`#define NORMAL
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
}`,Gv=`#define PHONG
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
}`,$v=`#define PHONG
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
}`,Wv=`#define STANDARD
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
}`,qv=`#define STANDARD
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
}`,Xv=`#define TOON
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
}`,Yv=`#define TOON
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
}`,Zv=`uniform float size;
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
}`,jv=`uniform vec3 diffuse;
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
}`,Jv=`#include <common>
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
}`,Kv=`uniform vec3 color;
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
}`,Qv=`uniform float rotation;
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
}`,zt={alphahash_fragment:M0,alphahash_pars_fragment:S0,alphamap_fragment:w0,alphamap_pars_fragment:E0,alphatest_fragment:T0,alphatest_pars_fragment:A0,aomap_fragment:C0,aomap_pars_fragment:R0,batching_pars_vertex:P0,batching_vertex:L0,begin_vertex:I0,beginnormal_vertex:D0,bsdfs:U0,iridescence_fragment:N0,bumpmap_pars_fragment:k0,clipping_planes_fragment:F0,clipping_planes_pars_fragment:O0,clipping_planes_pars_vertex:B0,clipping_planes_vertex:H0,color_fragment:z0,color_pars_fragment:V0,color_pars_vertex:G0,color_vertex:$0,common:W0,cube_uv_reflection_fragment:q0,defaultnormal_vertex:X0,displacementmap_pars_vertex:Y0,displacementmap_vertex:Z0,emissivemap_fragment:j0,emissivemap_pars_fragment:J0,colorspace_fragment:K0,colorspace_pars_fragment:Q0,envmap_fragment:ty,envmap_common_pars_fragment:ey,envmap_pars_fragment:ny,envmap_pars_vertex:iy,envmap_physical_pars_fragment:py,envmap_vertex:sy,fog_vertex:ry,fog_pars_vertex:ay,fog_fragment:oy,fog_pars_fragment:ly,gradientmap_pars_fragment:cy,lightmap_pars_fragment:hy,lights_lambert_fragment:uy,lights_lambert_pars_fragment:dy,lights_pars_begin:fy,lights_toon_fragment:my,lights_toon_pars_fragment:gy,lights_phong_fragment:yy,lights_phong_pars_fragment:vy,lights_physical_fragment:xy,lights_physical_pars_fragment:_y,lights_fragment_begin:by,lights_fragment_maps:My,lights_fragment_end:Sy,logdepthbuf_fragment:wy,logdepthbuf_pars_fragment:Ey,logdepthbuf_pars_vertex:Ty,logdepthbuf_vertex:Ay,map_fragment:Cy,map_pars_fragment:Ry,map_particle_fragment:Py,map_particle_pars_fragment:Ly,metalnessmap_fragment:Iy,metalnessmap_pars_fragment:Dy,morphinstance_vertex:Uy,morphcolor_vertex:Ny,morphnormal_vertex:ky,morphtarget_pars_vertex:Fy,morphtarget_vertex:Oy,normal_fragment_begin:By,normal_fragment_maps:Hy,normal_pars_fragment:zy,normal_pars_vertex:Vy,normal_vertex:Gy,normalmap_pars_fragment:$y,clearcoat_normal_fragment_begin:Wy,clearcoat_normal_fragment_maps:qy,clearcoat_pars_fragment:Xy,iridescence_pars_fragment:Yy,opaque_fragment:Zy,packing:jy,premultiplied_alpha_fragment:Jy,project_vertex:Ky,dithering_fragment:Qy,dithering_pars_fragment:tv,roughnessmap_fragment:ev,roughnessmap_pars_fragment:nv,shadowmap_pars_fragment:iv,shadowmap_pars_vertex:sv,shadowmap_vertex:rv,shadowmask_pars_fragment:av,skinbase_vertex:ov,skinning_pars_vertex:lv,skinning_vertex:cv,skinnormal_vertex:hv,specularmap_fragment:uv,specularmap_pars_fragment:dv,tonemapping_fragment:fv,tonemapping_pars_fragment:pv,transmission_fragment:mv,transmission_pars_fragment:gv,uv_pars_fragment:yv,uv_pars_vertex:vv,uv_vertex:xv,worldpos_vertex:_v,background_vert:bv,background_frag:Mv,backgroundCube_vert:Sv,backgroundCube_frag:wv,cube_vert:Ev,cube_frag:Tv,depth_vert:Av,depth_frag:Cv,distanceRGBA_vert:Rv,distanceRGBA_frag:Pv,equirect_vert:Lv,equirect_frag:Iv,linedashed_vert:Dv,linedashed_frag:Uv,meshbasic_vert:Nv,meshbasic_frag:kv,meshlambert_vert:Fv,meshlambert_frag:Ov,meshmatcap_vert:Bv,meshmatcap_frag:Hv,meshnormal_vert:zv,meshnormal_frag:Vv,meshphong_vert:Gv,meshphong_frag:$v,meshphysical_vert:Wv,meshphysical_frag:qv,meshtoon_vert:Xv,meshtoon_frag:Yv,points_vert:Zv,points_frag:jv,shadow_vert:Jv,shadow_frag:Kv,sprite_vert:Qv,sprite_frag:tx},rt={common:{diffuse:{value:new Gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ot}},envmap:{envMap:{value:null},envMapRotation:{value:new Ot},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ot},normalScale:{value:new Tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Gt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0},uvTransform:{value:new Ot}},sprite:{diffuse:{value:new Gt(16777215)},opacity:{value:1},center:{value:new Tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}}},Vn={basic:{uniforms:Ve([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:Ve([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:Ve([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)},specular:{value:new Gt(1118481)},shininess:{value:30}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:Ve([rt.common,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.roughnessmap,rt.metalnessmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:Ve([rt.common,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.gradientmap,rt.fog,rt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:Ve([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:Ve([rt.points,rt.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:Ve([rt.common,rt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:Ve([rt.common,rt.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:Ve([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:Ve([rt.sprite,rt.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ot}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distanceRGBA:{uniforms:Ve([rt.common,rt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distanceRGBA_vert,fragmentShader:zt.distanceRGBA_frag},shadow:{uniforms:Ve([rt.lights,rt.fog,{color:{value:new Gt(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};Vn.physical={uniforms:Ve([Vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ot},clearcoatNormalScale:{value:new Tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ot},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ot},sheen:{value:0},sheenColor:{value:new Gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ot},transmissionSamplerSize:{value:new Tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ot},attenuationDistance:{value:0},attenuationColor:{value:new Gt(0)},specularColor:{value:new Gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ot},anisotropyVector:{value:new Tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ot}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};var Ul={r:0,b:0,g:0},cs=new kn,ex=new fe;function nx(i,t,e,n,s,r,a){let o=new Gt(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(x){let v=x.isScene===!0?x.background:null;return v&&v.isTexture&&(v=(x.backgroundBlurriness>0?e:t).get(v)),v}function y(x){let v=!1,T=g(x);T===null?p(o,l):T&&T.isColor&&(p(T,1),v=!0);let _=i.xr.getEnvironmentBlendMode();_==="additive"?n.buffers.color.setClear(0,0,0,1,a):_==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(x,v){let T=g(v);T&&(T.isCubeTexture||T.mapping===ha)?(h===void 0&&(h=new De(new Ri(1,1,1),new Pn({name:"BackgroundCubeMaterial",uniforms:ls(Vn.backgroundCube.uniforms),vertexShader:Vn.backgroundCube.vertexShader,fragmentShader:Vn.backgroundCube.fragmentShader,side:Xe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(_,w,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),cs.copy(v.backgroundRotation),cs.x*=-1,cs.y*=-1,cs.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(cs.y*=-1,cs.z*=-1),h.material.uniforms.envMap.value=T,h.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(ex.makeRotationFromEuler(cs)),h.material.toneMapped=qt.getTransfer(T.colorSpace)!==ne,(u!==T||d!==T.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=T,d=T.version,f=i.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):T&&T.isTexture&&(c===void 0&&(c=new De(new ia(2,2),new Pn({name:"BackgroundMaterial",uniforms:ls(Vn.background.uniforms),vertexShader:Vn.background.vertexShader,fragmentShader:Vn.background.fragmentShader,side:oi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=T,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=qt.getTransfer(T.colorSpace)!==ne,T.matrixAutoUpdate===!0&&T.updateMatrix(),c.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||d!==T.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=T,d=T.version,f=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function p(x,v){x.getRGB(Ul,Oh(i)),n.buffers.color.setClear(Ul.r,Ul.g,Ul.b,v,a)}function b(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,v=1){o.set(x),l=v,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,p(o,l)},render:y,addToRenderList:m,dispose:b}}function ix(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(M,C,L,I,B){let W=!1,V=u(I,L,C);r!==V&&(r=V,c(r.object)),W=f(M,I,L,B),W&&g(M,I,L,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,v(M,C,L,I),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,C,L){let I=L.wireframe===!0,B=n[M.id];B===void 0&&(B={},n[M.id]=B);let W=B[C.id];W===void 0&&(W={},B[C.id]=W);let V=W[I];return V===void 0&&(V=d(l()),W[I]=V),V}function d(M){let C=[],L=[],I=[];for(let B=0;B<e;B++)C[B]=0,L[B]=0,I[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:L,attributeDivisors:I,object:M,attributes:{},index:null}}function f(M,C,L,I){let B=r.attributes,W=C.attributes,V=0,tt=L.getAttributes();for(let G in tt)if(tt[G].location>=0){let ut=B[G],Et=W[G];if(Et===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(Et=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(Et=M.instanceColor)),ut===void 0||ut.attribute!==Et||Et&&ut.data!==Et.data)return!0;V++}return r.attributesNum!==V||r.index!==I}function g(M,C,L,I){let B={},W=C.attributes,V=0,tt=L.getAttributes();for(let G in tt)if(tt[G].location>=0){let ut=W[G];ut===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(ut=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(ut=M.instanceColor));let Et={};Et.attribute=ut,ut&&ut.data&&(Et.data=ut.data),B[G]=Et,V++}r.attributes=B,r.attributesNum=V,r.index=I}function y(){let M=r.newAttributes;for(let C=0,L=M.length;C<L;C++)M[C]=0}function m(M){p(M,0)}function p(M,C){let L=r.newAttributes,I=r.enabledAttributes,B=r.attributeDivisors;L[M]=1,I[M]===0&&(i.enableVertexAttribArray(M),I[M]=1),B[M]!==C&&(i.vertexAttribDivisor(M,C),B[M]=C)}function b(){let M=r.newAttributes,C=r.enabledAttributes;for(let L=0,I=C.length;L<I;L++)C[L]!==M[L]&&(i.disableVertexAttribArray(L),C[L]=0)}function x(M,C,L,I,B,W,V){V===!0?i.vertexAttribIPointer(M,C,L,B,W):i.vertexAttribPointer(M,C,L,I,B,W)}function v(M,C,L,I){y();let B=I.attributes,W=L.getAttributes(),V=C.defaultAttributeValues;for(let tt in W){let G=W[tt];if(G.location>=0){let ot=B[tt];if(ot===void 0&&(tt==="instanceMatrix"&&M.instanceMatrix&&(ot=M.instanceMatrix),tt==="instanceColor"&&M.instanceColor&&(ot=M.instanceColor)),ot!==void 0){let ut=ot.normalized,Et=ot.itemSize,$t=t.get(ot);if($t===void 0)continue;let se=$t.buffer,X=$t.type,it=$t.bytesPerElement,Mt=X===i.INT||X===i.UNSIGNED_INT||ot.gpuType===nl;if(ot.isInterleavedBufferAttribute){let ht=ot.data,St=ht.stride,Zt=ot.offset;if(ht.isInstancedInterleavedBuffer){for(let Lt=0;Lt<G.locationSize;Lt++)p(G.location+Lt,ht.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let Lt=0;Lt<G.locationSize;Lt++)m(G.location+Lt);i.bindBuffer(i.ARRAY_BUFFER,se);for(let Lt=0;Lt<G.locationSize;Lt++)x(G.location+Lt,Et/G.locationSize,X,ut,St*it,(Zt+Et/G.locationSize*Lt)*it,Mt)}else{if(ot.isInstancedBufferAttribute){for(let ht=0;ht<G.locationSize;ht++)p(G.location+ht,ot.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let ht=0;ht<G.locationSize;ht++)m(G.location+ht);i.bindBuffer(i.ARRAY_BUFFER,se);for(let ht=0;ht<G.locationSize;ht++)x(G.location+ht,Et/G.locationSize,X,ut,Et*it,Et/G.locationSize*ht*it,Mt)}}else if(V!==void 0){let ut=V[tt];if(ut!==void 0)switch(ut.length){case 2:i.vertexAttrib2fv(G.location,ut);break;case 3:i.vertexAttrib3fv(G.location,ut);break;case 4:i.vertexAttrib4fv(G.location,ut);break;default:i.vertexAttrib1fv(G.location,ut)}}}}b()}function T(){R();for(let M in n){let C=n[M];for(let L in C){let I=C[L];for(let B in I)h(I[B].object),delete I[B];delete C[L]}delete n[M]}}function _(M){if(n[M.id]===void 0)return;let C=n[M.id];for(let L in C){let I=C[L];for(let B in I)h(I[B].object),delete I[B];delete C[L]}delete n[M.id]}function w(M){for(let C in n){let L=n[C];if(L[M.id]===void 0)continue;let I=L[M.id];for(let B in I)h(I[B].object),delete I[B];delete L[M.id]}}function R(){E(),a=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:E,dispose:T,releaseStatesOfGeometry:_,releaseStatesOfProgram:w,initAttributes:y,enableAttribute:m,disableUnusedAttributes:b}}function sx(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let y=0;y<u;y++)g+=h[y]*d[y];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function rx(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let w=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(w){return!(w!==yn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){let R=w===er&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==Hn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==zn&&!R)}function l(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,_=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:b,maxVaryings:x,maxFragmentUniforms:v,vertexTextures:T,maxSamples:_}}function ax(i){let t=this,e=null,n=0,s=!1,r=!1,a=new He,o=new Ot,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let b=r?0:n,x=b*4,v=p.clippingState||null;l.value=v,v=h(g,d,x,f);for(let T=0;T!==x;++T)v[T]=e[T];p.clippingState=v,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=l.value,g!==!0||m===null){let p=f+y*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,v=f;x!==y;++x,v+=4)a.copy(u[x]).applyMatrix4(b,o),a.normal.toArray(m,v),m[v+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}function ox(i){let t=new WeakMap;function e(a,o){return o===Qo?a.mapping=as:o===tl&&(a.mapping=os),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Qo||o===tl)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Ao(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var rr=4,Yf=[.125,.215,.35,.446,.526,.582],ds=20,Vh=new Go,Zf=new Gt,Gh=null,$h=0,Wh=0,qh=!1,us=(1+Math.sqrt(5))/2,sr=1/us,jf=[new U(-us,sr,0),new U(us,sr,0),new U(-sr,0,us),new U(sr,0,us),new U(0,us,-sr),new U(0,us,sr),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)],lx=new U,Fl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=lx}=r;Gh=this._renderer.getRenderTarget(),$h=this._renderer.getActiveCubeFace(),Wh=this._renderer.getActiveMipmapLevel(),qh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Qf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Kf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Gh,$h,Wh),this._renderer.xr.enabled=qh,t.scissorTest=!1,Nl(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===as||t.mapping===os?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Gh=this._renderer.getRenderTarget(),$h=this._renderer.getActiveCubeFace(),Wh=this._renderer.getActiveMipmapLevel(),qh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:An,minFilter:An,generateMipmaps:!1,type:er,format:yn,colorSpace:es,depthBuffer:!1},s=Jf(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Jf(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=cx(r)),this._blurMaterial=hx(r,t,e)}return s}_compileMaterial(t){let e=new De(this._lodPlanes[0],t);this._renderer.compile(e,Vh)}_sceneToCubeUV(t,e,n,s,r){let l=new Be(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(Zf),u.toneMapping=ui,u.autoClear=!1;let g=new Rn({name:"PMREM.Background",side:Xe,depthWrite:!1,depthTest:!1}),y=new De(new Ri,g),m=!1,p=t.background;p?p.isColor&&(g.color.copy(p),t.background=null,m=!0):(g.color.copy(Zf),m=!0);for(let b=0;b<6;b++){let x=b%3;x===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[b],r.y,r.z)):x===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[b]));let v=this._cubeSize;Nl(s,x*v,b>2?v:0,v,v),u.setRenderTarget(s),m&&u.render(y,l),u.render(t,l)}y.geometry.dispose(),y.material.dispose(),u.toneMapping=f,u.autoClear=d,t.background=p}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===as||t.mapping===os;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Qf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Kf());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new De(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Nl(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Vh)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=jf[(s-r-1)%jf.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new De(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ds-1),y=r/g,m=isFinite(r)?1+Math.floor(h*y):ds;m>ds&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ds}`);let p=[],b=0;for(let w=0;w<ds;++w){let R=w/y,E=Math.exp(-R*R/2);p.push(E),w===0?b+=E:w<m&&(b+=2*E)}for(let w=0;w<p.length;w++)p[w]=p[w]/b;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:x}=this;d.dTheta.value=g,d.mipInt.value=x-n;let v=this._sizeLods[s],T=3*v*(s>x-rr?s-x+rr:0),_=4*(this._cubeSize-v);Nl(e,T,_,3*v,2*v),l.setRenderTarget(e),l.render(u,Vh)}};function cx(i){let t=[],e=[],n=[],s=i,r=i-rr+1+Yf.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-rr?l=Yf[a-i+rr-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,y=3,m=2,p=1,b=new Float32Array(y*g*f),x=new Float32Array(m*g*f),v=new Float32Array(p*g*f);for(let _=0;_<f;_++){let w=_%3*2/3-1,R=_>2?0:-1,E=[w,R,0,w+2/3,R,0,w+2/3,R+1,0,w,R,0,w+2/3,R+1,0,w,R+1,0];b.set(E,y*g*_),x.set(d,m*g*_);let M=[_,_,_,_,_,_];v.set(M,p*g*_)}let T=new ye;T.setAttribute("position",new Ee(b,y)),T.setAttribute("uv",new Ee(x,m)),T.setAttribute("faceIndex",new Ee(v,p)),t.push(T),s>rr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Jf(i,t,e){let n=new Nn(i,t,e);return n.texture.mapping=ha,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Nl(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function hx(i,t,e){let n=new Float32Array(ds),s=new U(0,1,0);return new Pn({name:"SphericalGaussianBlur",defines:{n:ds,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:nu(),fragmentShader:`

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
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Kf(){return new Pn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:nu(),fragmentShader:`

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
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Qf(){return new Pn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:nu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:hi,depthTest:!1,depthWrite:!1})}function nu(){return`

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
	`}function ux(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Qo||l===tl,h=l===as||l===os;if(c||h){let u=t.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new Fl(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{let f=o.image;return c&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new Fl(i)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function dx(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ns("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function fx(i,t,e,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let g in d.attributes)t.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let f in d)t.update(d[f],i.ARRAY_BUFFER)}function c(u){let d=[],f=u.index,g=u.attributes.position,y=0;if(f!==null){let b=f.array;y=f.version;for(let x=0,v=b.length;x<v;x+=3){let T=b[x+0],_=b[x+1],w=b[x+2];d.push(T,_,_,w,w,T)}}else if(g!==void 0){let b=g.array;y=g.version;for(let x=0,v=b.length/3-1;x<v;x+=3){let T=x+0,_=x+1,w=x+2;d.push(T,_,_,w,w,T)}}else return;let m=new(Fh(d)?Zr:Yr)(d,1);m.version=y;let p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function px(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*a,g),e.update(f,n,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function u(d,f,g,y){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],y[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,y,0,g);let p=0;for(let b=0;b<g;b++)p+=f[b]*y[b];e.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function mx(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function gx(i,t,e){let n=new WeakMap,s=new xe;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let E=function(){w.dispose(),n.delete(o),o.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],x=0;f===!0&&(x=1),g===!0&&(x=2),y===!0&&(x=3);let v=o.attributes.position.count*x,T=1;v>t.maxTextureSize&&(T=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let _=new Float32Array(v*T*4*u),w=new Xr(_,v,T,u);w.type=zn,w.needsUpdate=!0;let R=x*4;for(let M=0;M<u;M++){let C=m[M],L=p[M],I=b[M],B=v*T*4*M;for(let W=0;W<C.count;W++){let V=W*R;f===!0&&(s.fromBufferAttribute(C,W),_[B+V+0]=s.x,_[B+V+1]=s.y,_[B+V+2]=s.z,_[B+V+3]=0),g===!0&&(s.fromBufferAttribute(L,W),_[B+V+4]=s.x,_[B+V+5]=s.y,_[B+V+6]=s.z,_[B+V+7]=0),y===!0&&(s.fromBufferAttribute(I,W),_[B+V+8]=s.x,_[B+V+9]=s.y,_[B+V+10]=s.z,_[B+V+11]=I.itemSize===4?s.w:1)}}d={count:u,texture:w,size:new Tt(v,T)},n.set(o,d),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let g=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function yx(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var vp=new je,tp=new na(1,1),xp=new Xr,_p=new Eo,bp=new Jr,ep=[],np=[],ip=new Float32Array(16),sp=new Float32Array(9),rp=new Float32Array(4);function or(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=ep[s];if(r===void 0&&(r=new Float32Array(s),ep[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Ae(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ce(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Bl(i,t){let e=np[t];e===void 0&&(e=new Int32Array(t),np[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function vx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function xx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2fv(this.addr,t),Ce(e,t)}}function _x(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ae(e,t))return;i.uniform3fv(this.addr,t),Ce(e,t)}}function bx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4fv(this.addr,t),Ce(e,t)}}function Mx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;rp.set(n),i.uniformMatrix2fv(this.addr,!1,rp),Ce(e,n)}}function Sx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;sp.set(n),i.uniformMatrix3fv(this.addr,!1,sp),Ce(e,n)}}function wx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;ip.set(n),i.uniformMatrix4fv(this.addr,!1,ip),Ce(e,n)}}function Ex(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2iv(this.addr,t),Ce(e,t)}}function Ax(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;i.uniform3iv(this.addr,t),Ce(e,t)}}function Cx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4iv(this.addr,t),Ce(e,t)}}function Rx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Px(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2uiv(this.addr,t),Ce(e,t)}}function Lx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;i.uniform3uiv(this.addr,t),Ce(e,t)}}function Ix(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4uiv(this.addr,t),Ce(e,t)}}function Dx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(tp.compareFunction=Ih,r=tp):r=vp,e.setTexture2D(t||r,s)}function Ux(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||_p,s)}function Nx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||bp,s)}function kx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||xp,s)}function Fx(i){switch(i){case 5126:return vx;case 35664:return xx;case 35665:return _x;case 35666:return bx;case 35674:return Mx;case 35675:return Sx;case 35676:return wx;case 5124:case 35670:return Ex;case 35667:case 35671:return Tx;case 35668:case 35672:return Ax;case 35669:case 35673:return Cx;case 5125:return Rx;case 36294:return Px;case 36295:return Lx;case 36296:return Ix;case 35678:case 36198:case 36298:case 36306:case 35682:return Dx;case 35679:case 36299:case 36307:return Ux;case 35680:case 36300:case 36308:case 36293:return Nx;case 36289:case 36303:case 36311:case 36292:return kx}}function Ox(i,t){i.uniform1fv(this.addr,t)}function Bx(i,t){let e=or(t,this.size,2);i.uniform2fv(this.addr,e)}function Hx(i,t){let e=or(t,this.size,3);i.uniform3fv(this.addr,e)}function zx(i,t){let e=or(t,this.size,4);i.uniform4fv(this.addr,e)}function Vx(i,t){let e=or(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Gx(i,t){let e=or(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function $x(i,t){let e=or(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Wx(i,t){i.uniform1iv(this.addr,t)}function qx(i,t){i.uniform2iv(this.addr,t)}function Xx(i,t){i.uniform3iv(this.addr,t)}function Yx(i,t){i.uniform4iv(this.addr,t)}function Zx(i,t){i.uniform1uiv(this.addr,t)}function jx(i,t){i.uniform2uiv(this.addr,t)}function Jx(i,t){i.uniform3uiv(this.addr,t)}function Kx(i,t){i.uniform4uiv(this.addr,t)}function Qx(i,t,e){let n=this.cache,s=t.length,r=Bl(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||vp,r[a])}function t_(i,t,e){let n=this.cache,s=t.length,r=Bl(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||_p,r[a])}function e_(i,t,e){let n=this.cache,s=t.length,r=Bl(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||bp,r[a])}function n_(i,t,e){let n=this.cache,s=t.length,r=Bl(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||xp,r[a])}function i_(i){switch(i){case 5126:return Ox;case 35664:return Bx;case 35665:return Hx;case 35666:return zx;case 35674:return Vx;case 35675:return Gx;case 35676:return $x;case 5124:case 35670:return Wx;case 35667:case 35671:return qx;case 35668:case 35672:return Xx;case 35669:case 35673:return Yx;case 5125:return Zx;case 36294:return jx;case 36295:return Jx;case 36296:return Kx;case 35678:case 36198:case 36298:case 36306:case 35682:return Qx;case 35679:case 36299:case 36307:return t_;case 35680:case 36300:case 36308:case 36293:return e_;case 36289:case 36303:case 36311:case 36292:return n_}}var Yh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Fx(e.type)}},Zh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=i_(e.type)}},jh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Xh=/(\w+)(\])?(\[|\.)?/g;function ap(i,t){i.seq.push(t),i.map[t.id]=t}function s_(i,t,e){let n=i.name,s=n.length;for(Xh.lastIndex=0;;){let r=Xh.exec(n),a=Xh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){ap(e,c===void 0?new Yh(o,i,t):new Zh(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new jh(o),ap(e,u)),e=u}}}var ar=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);s_(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function op(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var r_=37297,a_=0;function o_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var lp=new Ot;function l_(i){qt._getMatrix(lp,qt.workingColorSpace,i);let t=`mat3( ${lp.elements.map(e=>e.toFixed(4))} )`;switch(qt.getTransfer(i)){case $r:return[t,"LinearTransferOETF"];case ne:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function cp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+o_(i.getShaderSource(t),a)}else return s}function c_(i,t){let e=l_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function h_(i,t){let e;switch(t){case bf:e="Linear";break;case Mf:e="Reinhard";break;case Sf:e="Cineon";break;case wf:e="ACESFilmic";break;case Tf:e="AgX";break;case Af:e="Neutral";break;case Ef:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var kl=new U;function u_(){qt.getLuminanceCoefficients(kl);let i=kl.x.toFixed(4),t=kl.y.toFixed(4),e=kl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function d_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ya).join(`
`)}function f_(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function p_(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function ya(i){return i!==""}function hp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function up(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var m_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Jh(i){return i.replace(m_,y_)}var g_=new Map;function y_(i,t){let e=zt[t];if(e===void 0){let n=g_.get(t);if(n!==void 0)e=zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Jh(e)}var v_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function dp(i){return i.replace(v_,x_)}function x_(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function fp(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function __(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===xh?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Qd?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Bn&&(t="SHADOWMAP_TYPE_VSM"),t}function b_(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case as:case os:t="ENVMAP_TYPE_CUBE";break;case ha:t="ENVMAP_TYPE_CUBE_UV";break}return t}function M_(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case os:t="ENVMAP_MODE_REFRACTION";break}return t}function S_(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Mh:t="ENVMAP_BLENDING_MULTIPLY";break;case xf:t="ENVMAP_BLENDING_MIX";break;case _f:t="ENVMAP_BLENDING_ADD";break}return t}function w_(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function E_(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=__(e),c=b_(e),h=M_(e),u=S_(e),d=w_(e),f=d_(e),g=f_(r),y=s.createProgram(),m,p,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ya).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ya).join(`
`),p.length>0&&(p+=`
`)):(m=[fp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ya).join(`
`),p=[fp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ui?"#define TONE_MAPPING":"",e.toneMapping!==ui?zt.tonemapping_pars_fragment:"",e.toneMapping!==ui?h_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,c_("linearToOutputTexel",e.outputColorSpace),u_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ya).join(`
`)),a=Jh(a),a=hp(a,e),a=up(a,e),o=Jh(o),o=hp(o,e),o=up(o,e),a=dp(a),o=dp(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Uh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Uh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let x=b+m+a,v=b+p+o,T=op(s,s.VERTEX_SHADER,x),_=op(s,s.FRAGMENT_SHADER,v);s.attachShader(y,T),s.attachShader(y,_),e.index0AttributeName!==void 0?s.bindAttribLocation(y,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function w(C){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(y).trim(),I=s.getShaderInfoLog(T).trim(),B=s.getShaderInfoLog(_).trim(),W=!0,V=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,T,_);else{let tt=cp(s,T,"vertex"),G=cp(s,_,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+L+`
`+tt+`
`+G)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(I===""||B==="")&&(V=!1);V&&(C.diagnostics={runnable:W,programLog:L,vertexShader:{log:I,prefix:m},fragmentShader:{log:B,prefix:p}})}s.deleteShader(T),s.deleteShader(_),R=new ar(s,y),E=p_(s,y)}let R;this.getUniforms=function(){return R===void 0&&w(this),R};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(y,r_)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=a_++,this.cacheKey=t,this.usedTimes=1,this.program=y,this.vertexShader=T,this.fragmentShader=_,this}var T_=0,Kh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Qh(t),e.set(t,n)),n}},Qh=class{constructor(t){this.id=T_++,this.code=t,this.usedTimes=0}};function A_(i,t,e,n,s,r,a){let o=new Xs,l=new Kh,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(E){return c.add(E),E===0?"uv":`uv${E}`}function m(E,M,C,L,I){let B=L.fog,W=I.geometry,V=E.isMeshStandardMaterial?L.environment:null,tt=(E.isMeshStandardMaterial?e:t).get(E.envMap||V),G=tt&&tt.mapping===ha?tt.image.height:null,ot=g[E.type];E.precision!==null&&(f=s.getMaxPrecision(E.precision),f!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",f,"instead."));let ut=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Et=ut!==void 0?ut.length:0,$t=0;W.morphAttributes.position!==void 0&&($t=1),W.morphAttributes.normal!==void 0&&($t=2),W.morphAttributes.color!==void 0&&($t=3);let se,X,it,Mt;if(ot){let Qt=Vn[ot];se=Qt.vertexShader,X=Qt.fragmentShader}else se=E.vertexShader,X=E.fragmentShader,l.update(E),it=l.getVertexShaderID(E),Mt=l.getFragmentShaderID(E);let ht=i.getRenderTarget(),St=i.state.buffers.depth.getReversed(),Zt=I.isInstancedMesh===!0,Lt=I.isBatchedMesh===!0,pe=!!E.map,me=!!E.matcap,jt=!!tt,D=!!E.aoMap,Ge=!!E.lightMap,Jt=!!E.bumpMap,ae=!!E.normalMap,xt=!!E.displacementMap,Xt=!!E.emissiveMap,At=!!E.metalnessMap,Ht=!!E.roughnessMap,Te=E.anisotropy>0,P=E.clearcoat>0,S=E.dispersion>0,O=E.iridescence>0,q=E.sheen>0,Z=E.transmission>0,$=Te&&!!E.anisotropyMap,_t=P&&!!E.clearcoatMap,at=P&&!!E.clearcoatNormalMap,vt=P&&!!E.clearcoatRoughnessMap,bt=O&&!!E.iridescenceMap,j=O&&!!E.iridescenceThicknessMap,dt=q&&!!E.sheenColorMap,Pt=q&&!!E.sheenRoughnessMap,Rt=!!E.specularMap,st=!!E.specularColorMap,Nt=!!E.specularIntensityMap,N=Z&&!!E.transmissionMap,lt=Z&&!!E.thicknessMap,J=!!E.gradientMap,mt=!!E.alphaMap,K=E.alphaTest>0,Y=!!E.alphaHash,gt=!!E.extensions,Ft=ui;E.toneMapped&&(ht===null||ht.isXRRenderTarget===!0)&&(Ft=i.toneMapping);let le={shaderID:ot,shaderType:E.type,shaderName:E.name,vertexShader:se,fragmentShader:X,defines:E.defines,customVertexShaderID:it,customFragmentShaderID:Mt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:f,batching:Lt,batchingColor:Lt&&I._colorsTexture!==null,instancing:Zt,instancingColor:Zt&&I.instanceColor!==null,instancingMorph:Zt&&I.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ht===null?i.outputColorSpace:ht.isXRRenderTarget===!0?ht.texture.colorSpace:es,alphaToCoverage:!!E.alphaToCoverage,map:pe,matcap:me,envMap:jt,envMapMode:jt&&tt.mapping,envMapCubeUVHeight:G,aoMap:D,lightMap:Ge,bumpMap:Jt,normalMap:ae,displacementMap:d&&xt,emissiveMap:Xt,normalMapObjectSpace:ae&&E.normalMapType===If,normalMapTangentSpace:ae&&E.normalMapType===Lf,metalnessMap:At,roughnessMap:Ht,anisotropy:Te,anisotropyMap:$,clearcoat:P,clearcoatMap:_t,clearcoatNormalMap:at,clearcoatRoughnessMap:vt,dispersion:S,iridescence:O,iridescenceMap:bt,iridescenceThicknessMap:j,sheen:q,sheenColorMap:dt,sheenRoughnessMap:Pt,specularMap:Rt,specularColorMap:st,specularIntensityMap:Nt,transmission:Z,transmissionMap:N,thicknessMap:lt,gradientMap:J,opaque:E.transparent===!1&&E.blending===Qi&&E.alphaToCoverage===!1,alphaMap:mt,alphaTest:K,alphaHash:Y,combine:E.combine,mapUv:pe&&y(E.map.channel),aoMapUv:D&&y(E.aoMap.channel),lightMapUv:Ge&&y(E.lightMap.channel),bumpMapUv:Jt&&y(E.bumpMap.channel),normalMapUv:ae&&y(E.normalMap.channel),displacementMapUv:xt&&y(E.displacementMap.channel),emissiveMapUv:Xt&&y(E.emissiveMap.channel),metalnessMapUv:At&&y(E.metalnessMap.channel),roughnessMapUv:Ht&&y(E.roughnessMap.channel),anisotropyMapUv:$&&y(E.anisotropyMap.channel),clearcoatMapUv:_t&&y(E.clearcoatMap.channel),clearcoatNormalMapUv:at&&y(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:vt&&y(E.clearcoatRoughnessMap.channel),iridescenceMapUv:bt&&y(E.iridescenceMap.channel),iridescenceThicknessMapUv:j&&y(E.iridescenceThicknessMap.channel),sheenColorMapUv:dt&&y(E.sheenColorMap.channel),sheenRoughnessMapUv:Pt&&y(E.sheenRoughnessMap.channel),specularMapUv:Rt&&y(E.specularMap.channel),specularColorMapUv:st&&y(E.specularColorMap.channel),specularIntensityMapUv:Nt&&y(E.specularIntensityMap.channel),transmissionMapUv:N&&y(E.transmissionMap.channel),thicknessMapUv:lt&&y(E.thicknessMap.channel),alphaMapUv:mt&&y(E.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(ae||Te),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!W.attributes.uv&&(pe||mt),fog:!!B,useFog:E.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:St,skinning:I.isSkinnedMesh===!0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:$t,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ft,decodeVideoTexture:pe&&E.map.isVideoTexture===!0&&qt.getTransfer(E.map.colorSpace)===ne,decodeVideoTextureEmissive:Xt&&E.emissiveMap.isVideoTexture===!0&&qt.getTransfer(E.emissiveMap.colorSpace)===ne,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===gn,flipSided:E.side===Xe,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:gt&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(gt&&E.extensions.multiDraw===!0||Lt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return le.vertexUv1s=c.has(1),le.vertexUv2s=c.has(2),le.vertexUv3s=c.has(3),c.clear(),le}function p(E){let M=[];if(E.shaderID?M.push(E.shaderID):(M.push(E.customVertexShaderID),M.push(E.customFragmentShaderID)),E.defines!==void 0)for(let C in E.defines)M.push(C),M.push(E.defines[C]);return E.isRawShaderMaterial===!1&&(b(M,E),x(M,E),M.push(i.outputColorSpace)),M.push(E.customProgramCacheKey),M.join()}function b(E,M){E.push(M.precision),E.push(M.outputColorSpace),E.push(M.envMapMode),E.push(M.envMapCubeUVHeight),E.push(M.mapUv),E.push(M.alphaMapUv),E.push(M.lightMapUv),E.push(M.aoMapUv),E.push(M.bumpMapUv),E.push(M.normalMapUv),E.push(M.displacementMapUv),E.push(M.emissiveMapUv),E.push(M.metalnessMapUv),E.push(M.roughnessMapUv),E.push(M.anisotropyMapUv),E.push(M.clearcoatMapUv),E.push(M.clearcoatNormalMapUv),E.push(M.clearcoatRoughnessMapUv),E.push(M.iridescenceMapUv),E.push(M.iridescenceThicknessMapUv),E.push(M.sheenColorMapUv),E.push(M.sheenRoughnessMapUv),E.push(M.specularMapUv),E.push(M.specularColorMapUv),E.push(M.specularIntensityMapUv),E.push(M.transmissionMapUv),E.push(M.thicknessMapUv),E.push(M.combine),E.push(M.fogExp2),E.push(M.sizeAttenuation),E.push(M.morphTargetsCount),E.push(M.morphAttributeCount),E.push(M.numDirLights),E.push(M.numPointLights),E.push(M.numSpotLights),E.push(M.numSpotLightMaps),E.push(M.numHemiLights),E.push(M.numRectAreaLights),E.push(M.numDirLightShadows),E.push(M.numPointLightShadows),E.push(M.numSpotLightShadows),E.push(M.numSpotLightShadowsWithMaps),E.push(M.numLightProbes),E.push(M.shadowMapType),E.push(M.toneMapping),E.push(M.numClippingPlanes),E.push(M.numClipIntersection),E.push(M.depthPacking)}function x(E,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),E.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),E.push(o.mask)}function v(E){let M=g[E.type],C;if(M){let L=Vn[M];C=Wf.clone(L.uniforms)}else C=E.uniforms;return C}function T(E,M){let C;for(let L=0,I=h.length;L<I;L++){let B=h[L];if(B.cacheKey===M){C=B,++C.usedTimes;break}}return C===void 0&&(C=new E_(i,M,E,r),h.push(C)),C}function _(E){if(--E.usedTimes===0){let M=h.indexOf(E);h[M]=h[h.length-1],h.pop(),E.destroy()}}function w(E){l.remove(E)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:T,releaseProgram:_,releaseShaderCache:w,programs:h,dispose:R}}function C_(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function R_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function pp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function mp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,d,f,g,y,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:y,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=y,p.group=m),t++,p}function o(u,d,f,g,y,m){let p=a(u,d,f,g,y,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function l(u,d,f,g,y,m){let p=a(u,d,f,g,y,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||R_),n.length>1&&n.sort(d||pp),s.length>1&&s.sort(d||pp)}function h(){for(let u=t,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function P_(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new mp,i.set(n,[a])):s>=r.length?(a=new mp,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function L_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new U,color:new Gt};break;case"SpotLight":e={position:new U,direction:new U,color:new Gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new Gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new Gt,groundColor:new Gt};break;case"RectAreaLight":e={color:new Gt,position:new U,halfWidth:new U,halfHeight:new U};break}return i[t.id]=e,e}}}function I_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var D_=0;function U_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function N_(i){let t=new L_,e=I_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let s=new U,r=new fe,a=new fe;function o(c){let h=0,u=0,d=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let f=0,g=0,y=0,m=0,p=0,b=0,x=0,v=0,T=0,_=0,w=0;c.sort(U_);for(let E=0,M=c.length;E<M;E++){let C=c[E],L=C.color,I=C.intensity,B=C.distance,W=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=L.r*I,u+=L.g*I,d+=L.b*I;else if(C.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(C.sh.coefficients[V],I);w++}else if(C.isDirectionalLight){let V=t.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let tt=C.shadow,G=e.get(C);G.shadowIntensity=tt.intensity,G.shadowBias=tt.bias,G.shadowNormalBias=tt.normalBias,G.shadowRadius=tt.radius,G.shadowMapSize=tt.mapSize,n.directionalShadow[f]=G,n.directionalShadowMap[f]=W,n.directionalShadowMatrix[f]=C.shadow.matrix,b++}n.directional[f]=V,f++}else if(C.isSpotLight){let V=t.get(C);V.position.setFromMatrixPosition(C.matrixWorld),V.color.copy(L).multiplyScalar(I),V.distance=B,V.coneCos=Math.cos(C.angle),V.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),V.decay=C.decay,n.spot[y]=V;let tt=C.shadow;if(C.map&&(n.spotLightMap[T]=C.map,T++,tt.updateMatrices(C),C.castShadow&&_++),n.spotLightMatrix[y]=tt.matrix,C.castShadow){let G=e.get(C);G.shadowIntensity=tt.intensity,G.shadowBias=tt.bias,G.shadowNormalBias=tt.normalBias,G.shadowRadius=tt.radius,G.shadowMapSize=tt.mapSize,n.spotShadow[y]=G,n.spotShadowMap[y]=W,v++}y++}else if(C.isRectAreaLight){let V=t.get(C);V.color.copy(L).multiplyScalar(I),V.halfWidth.set(C.width*.5,0,0),V.halfHeight.set(0,C.height*.5,0),n.rectArea[m]=V,m++}else if(C.isPointLight){let V=t.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),V.distance=C.distance,V.decay=C.decay,C.castShadow){let tt=C.shadow,G=e.get(C);G.shadowIntensity=tt.intensity,G.shadowBias=tt.bias,G.shadowNormalBias=tt.normalBias,G.shadowRadius=tt.radius,G.shadowMapSize=tt.mapSize,G.shadowCameraNear=tt.camera.near,G.shadowCameraFar=tt.camera.far,n.pointShadow[g]=G,n.pointShadowMap[g]=W,n.pointShadowMatrix[g]=C.shadow.matrix,x++}n.point[g]=V,g++}else if(C.isHemisphereLight){let V=t.get(C);V.skyColor.copy(C.color).multiplyScalar(I),V.groundColor.copy(C.groundColor).multiplyScalar(I),n.hemi[p]=V,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=rt.LTC_FLOAT_1,n.rectAreaLTC2=rt.LTC_FLOAT_2):(n.rectAreaLTC1=rt.LTC_HALF_1,n.rectAreaLTC2=rt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let R=n.hash;(R.directionalLength!==f||R.pointLength!==g||R.spotLength!==y||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==b||R.numPointShadows!==x||R.numSpotShadows!==v||R.numSpotMaps!==T||R.numLightProbes!==w)&&(n.directional.length=f,n.spot.length=y,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=v+T-_,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=_,n.numLightProbes=w,R.directionalLength=f,R.pointLength=g,R.spotLength=y,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=b,R.numPointShadows=x,R.numSpotShadows=v,R.numSpotMaps=T,R.numLightProbes=w,n.version=D_++)}function l(c,h){let u=0,d=0,f=0,g=0,y=0,m=h.matrixWorldInverse;for(let p=0,b=c.length;p<b;p++){let x=c[p];if(x.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(x.isSpotLight){let v=n.spot[f];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),f++}else if(x.isRectAreaLight){let v=n.rectArea[g];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),v.halfWidth.set(x.width*.5,0,0),v.halfHeight.set(0,x.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(x.isPointLight){let v=n.point[d];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(m),d++}else if(x.isHemisphereLight){let v=n.hemi[y];v.direction.setFromMatrixPosition(x.matrixWorld),v.direction.transformDirection(m),y++}}}return{setup:o,setupView:l,state:n}}function gp(i){let t=new N_(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function k_(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new gp(i),t.set(s,[o])):r>=a.length?(o=new gp(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var F_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,O_=`uniform sampler2D shadow_pass;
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
}`;function B_(i,t,e){let n=new ea,s=new Tt,r=new Tt,a=new xe,o=new Io({depthPacking:Pf}),l=new Do,c={},h=e.maxTextureSize,u={[oi]:Xe,[Xe]:oi,[gn]:gn},d=new Pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Tt},radius:{value:4}},vertexShader:F_,fragmentShader:O_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new ye;g.setAttribute("position",new Ee(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new De(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=xh;let p=this.type;this.render=function(_,w,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||_.length===0)return;let E=i.getRenderTarget(),M=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),L=i.state;L.setBlending(hi),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=p!==Bn&&this.type===Bn,B=p===Bn&&this.type!==Bn;for(let W=0,V=_.length;W<V;W++){let tt=_[W],G=tt.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",tt,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let ot=G.getFrameExtents();if(s.multiply(ot),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ot.x),s.x=r.x*ot.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ot.y),s.y=r.y*ot.y,G.mapSize.y=r.y)),G.map===null||I===!0||B===!0){let Et=this.type!==Bn?{minFilter:pn,magFilter:pn}:{};G.map!==null&&G.map.dispose(),G.map=new Nn(s.x,s.y,Et),G.map.texture.name=tt.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();let ut=G.getViewportCount();for(let Et=0;Et<ut;Et++){let $t=G.getViewport(Et);a.set(r.x*$t.x,r.y*$t.y,r.x*$t.z,r.y*$t.w),L.viewport(a),G.updateMatrices(tt,Et),n=G.getFrustum(),v(w,R,G.camera,tt,this.type)}G.isPointLightShadow!==!0&&this.type===Bn&&b(G,R),G.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(E,M,C)};function b(_,w){let R=t.update(y);d.defines.VSM_SAMPLES!==_.blurSamples&&(d.defines.VSM_SAMPLES=_.blurSamples,f.defines.VSM_SAMPLES=_.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),_.mapPass===null&&(_.mapPass=new Nn(s.x,s.y)),d.uniforms.shadow_pass.value=_.map.texture,d.uniforms.resolution.value=_.mapSize,d.uniforms.radius.value=_.radius,i.setRenderTarget(_.mapPass),i.clear(),i.renderBufferDirect(w,null,R,d,y,null),f.uniforms.shadow_pass.value=_.mapPass.texture,f.uniforms.resolution.value=_.mapSize,f.uniforms.radius.value=_.radius,i.setRenderTarget(_.map),i.clear(),i.renderBufferDirect(w,null,R,f,y,null)}function x(_,w,R,E){let M=null,C=R.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(C!==void 0)M=C;else if(M=R.isPointLight===!0?l:o,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){let L=M.uuid,I=w.uuid,B=c[L];B===void 0&&(B={},c[L]=B);let W=B[I];W===void 0&&(W=M.clone(),B[I]=W,w.addEventListener("dispose",T)),M=W}if(M.visible=w.visible,M.wireframe=w.wireframe,E===Bn?M.side=w.shadowSide!==null?w.shadowSide:w.side:M.side=w.shadowSide!==null?w.shadowSide:u[w.side],M.alphaMap=w.alphaMap,M.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,M.map=w.map,M.clipShadows=w.clipShadows,M.clippingPlanes=w.clippingPlanes,M.clipIntersection=w.clipIntersection,M.displacementMap=w.displacementMap,M.displacementScale=w.displacementScale,M.displacementBias=w.displacementBias,M.wireframeLinewidth=w.wireframeLinewidth,M.linewidth=w.linewidth,R.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let L=i.properties.get(M);L.light=R}return M}function v(_,w,R,E,M){if(_.visible===!1)return;if(_.layers.test(w.layers)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&M===Bn)&&(!_.frustumCulled||n.intersectsObject(_))){_.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,_.matrixWorld);let I=t.update(_),B=_.material;if(Array.isArray(B)){let W=I.groups;for(let V=0,tt=W.length;V<tt;V++){let G=W[V],ot=B[G.materialIndex];if(ot&&ot.visible){let ut=x(_,ot,E,M);_.onBeforeShadow(i,_,w,R,I,ut,G),i.renderBufferDirect(R,null,I,ut,_,G),_.onAfterShadow(i,_,w,R,I,ut,G)}}}else if(B.visible){let W=x(_,B,E,M);_.onBeforeShadow(i,_,w,R,I,W,null),i.renderBufferDirect(R,null,I,W,_,null),_.onAfterShadow(i,_,w,R,I,W,null)}}let L=_.children;for(let I=0,B=L.length;I<B;I++)v(L[I],w,R,E,M)}function T(_){_.target.removeEventListener("dispose",T);for(let R in c){let E=c[R],M=_.target.uuid;M in E&&(E[M].dispose(),delete E[M])}}}var H_={[qo]:Xo,[Yo]:Jo,[Zo]:Ko,[ts]:jo,[Xo]:qo,[Jo]:Yo,[Ko]:Zo,[jo]:ts};function z_(i,t){function e(){let N=!1,lt=new xe,J=null,mt=new xe(0,0,0,0);return{setMask:function(K){J!==K&&!N&&(i.colorMask(K,K,K,K),J=K)},setLocked:function(K){N=K},setClear:function(K,Y,gt,Ft,le){le===!0&&(K*=Ft,Y*=Ft,gt*=Ft),lt.set(K,Y,gt,Ft),mt.equals(lt)===!1&&(i.clearColor(K,Y,gt,Ft),mt.copy(lt))},reset:function(){N=!1,J=null,mt.set(-1,0,0,0)}}}function n(){let N=!1,lt=!1,J=null,mt=null,K=null;return{setReversed:function(Y){if(lt!==Y){let gt=t.get("EXT_clip_control");Y?gt.clipControlEXT(gt.LOWER_LEFT_EXT,gt.ZERO_TO_ONE_EXT):gt.clipControlEXT(gt.LOWER_LEFT_EXT,gt.NEGATIVE_ONE_TO_ONE_EXT),lt=Y;let Ft=K;K=null,this.setClear(Ft)}},getReversed:function(){return lt},setTest:function(Y){Y?ht(i.DEPTH_TEST):St(i.DEPTH_TEST)},setMask:function(Y){J!==Y&&!N&&(i.depthMask(Y),J=Y)},setFunc:function(Y){if(lt&&(Y=H_[Y]),mt!==Y){switch(Y){case qo:i.depthFunc(i.NEVER);break;case Xo:i.depthFunc(i.ALWAYS);break;case Yo:i.depthFunc(i.LESS);break;case ts:i.depthFunc(i.LEQUAL);break;case Zo:i.depthFunc(i.EQUAL);break;case jo:i.depthFunc(i.GEQUAL);break;case Jo:i.depthFunc(i.GREATER);break;case Ko:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}mt=Y}},setLocked:function(Y){N=Y},setClear:function(Y){K!==Y&&(lt&&(Y=1-Y),i.clearDepth(Y),K=Y)},reset:function(){N=!1,J=null,mt=null,K=null,lt=!1}}}function s(){let N=!1,lt=null,J=null,mt=null,K=null,Y=null,gt=null,Ft=null,le=null;return{setTest:function(Qt){N||(Qt?ht(i.STENCIL_TEST):St(i.STENCIL_TEST))},setMask:function(Qt){lt!==Qt&&!N&&(i.stencilMask(Qt),lt=Qt)},setFunc:function(Qt,bn,Zn){(J!==Qt||mt!==bn||K!==Zn)&&(i.stencilFunc(Qt,bn,Zn),J=Qt,mt=bn,K=Zn)},setOp:function(Qt,bn,Zn){(Y!==Qt||gt!==bn||Ft!==Zn)&&(i.stencilOp(Qt,bn,Zn),Y=Qt,gt=bn,Ft=Zn)},setLocked:function(Qt){N=Qt},setClear:function(Qt){le!==Qt&&(i.clearStencil(Qt),le=Qt)},reset:function(){N=!1,lt=null,J=null,mt=null,K=null,Y=null,gt=null,Ft=null,le=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,f=[],g=null,y=!1,m=null,p=null,b=null,x=null,v=null,T=null,_=null,w=new Gt(0,0,0),R=0,E=!1,M=null,C=null,L=null,I=null,B=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,tt=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec(G)[1]),V=tt>=1):G.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),V=tt>=2);let ot=null,ut={},Et=i.getParameter(i.SCISSOR_BOX),$t=i.getParameter(i.VIEWPORT),se=new xe().fromArray(Et),X=new xe().fromArray($t);function it(N,lt,J,mt){let K=new Uint8Array(4),Y=i.createTexture();i.bindTexture(N,Y),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let gt=0;gt<J;gt++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(lt,0,i.RGBA,1,1,mt,0,i.RGBA,i.UNSIGNED_BYTE,K):i.texImage2D(lt+gt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,K);return Y}let Mt={};Mt[i.TEXTURE_2D]=it(i.TEXTURE_2D,i.TEXTURE_2D,1),Mt[i.TEXTURE_CUBE_MAP]=it(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Mt[i.TEXTURE_2D_ARRAY]=it(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Mt[i.TEXTURE_3D]=it(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ht(i.DEPTH_TEST),a.setFunc(ts),Jt(!1),ae(vh),ht(i.CULL_FACE),D(hi);function ht(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function St(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function Zt(N,lt){return u[N]!==lt?(i.bindFramebuffer(N,lt),u[N]=lt,N===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=lt),N===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=lt),!0):!1}function Lt(N,lt){let J=f,mt=!1;if(N){J=d.get(lt),J===void 0&&(J=[],d.set(lt,J));let K=N.textures;if(J.length!==K.length||J[0]!==i.COLOR_ATTACHMENT0){for(let Y=0,gt=K.length;Y<gt;Y++)J[Y]=i.COLOR_ATTACHMENT0+Y;J.length=K.length,mt=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,mt=!0);mt&&i.drawBuffers(J)}function pe(N){return g!==N?(i.useProgram(N),g=N,!0):!1}let me={[Ai]:i.FUNC_ADD,[ef]:i.FUNC_SUBTRACT,[nf]:i.FUNC_REVERSE_SUBTRACT};me[sf]=i.MIN,me[rf]=i.MAX;let jt={[af]:i.ZERO,[of]:i.ONE,[lf]:i.SRC_COLOR,[yo]:i.SRC_ALPHA,[pf]:i.SRC_ALPHA_SATURATE,[df]:i.DST_COLOR,[hf]:i.DST_ALPHA,[cf]:i.ONE_MINUS_SRC_COLOR,[vo]:i.ONE_MINUS_SRC_ALPHA,[ff]:i.ONE_MINUS_DST_COLOR,[uf]:i.ONE_MINUS_DST_ALPHA,[mf]:i.CONSTANT_COLOR,[gf]:i.ONE_MINUS_CONSTANT_COLOR,[yf]:i.CONSTANT_ALPHA,[vf]:i.ONE_MINUS_CONSTANT_ALPHA};function D(N,lt,J,mt,K,Y,gt,Ft,le,Qt){if(N===hi){y===!0&&(St(i.BLEND),y=!1);return}if(y===!1&&(ht(i.BLEND),y=!0),N!==tf){if(N!==m||Qt!==E){if((p!==Ai||v!==Ai)&&(i.blendEquation(i.FUNC_ADD),p=Ai,v=Ai),Qt)switch(N){case Qi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qs:i.blendFunc(i.ONE,i.ONE);break;case _h:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case bh:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Qi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qs:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case _h:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case bh:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}b=null,x=null,T=null,_=null,w.set(0,0,0),R=0,m=N,E=Qt}return}K=K||lt,Y=Y||J,gt=gt||mt,(lt!==p||K!==v)&&(i.blendEquationSeparate(me[lt],me[K]),p=lt,v=K),(J!==b||mt!==x||Y!==T||gt!==_)&&(i.blendFuncSeparate(jt[J],jt[mt],jt[Y],jt[gt]),b=J,x=mt,T=Y,_=gt),(Ft.equals(w)===!1||le!==R)&&(i.blendColor(Ft.r,Ft.g,Ft.b,le),w.copy(Ft),R=le),m=N,E=!1}function Ge(N,lt){N.side===gn?St(i.CULL_FACE):ht(i.CULL_FACE);let J=N.side===Xe;lt&&(J=!J),Jt(J),N.blending===Qi&&N.transparent===!1?D(hi):D(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let mt=N.stencilWrite;o.setTest(mt),mt&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Xt(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ht(i.SAMPLE_ALPHA_TO_COVERAGE):St(i.SAMPLE_ALPHA_TO_COVERAGE)}function Jt(N){M!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),M=N)}function ae(N){N!==Jd?(ht(i.CULL_FACE),N!==C&&(N===vh?i.cullFace(i.BACK):N===Kd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):St(i.CULL_FACE),C=N}function xt(N){N!==L&&(V&&i.lineWidth(N),L=N)}function Xt(N,lt,J){N?(ht(i.POLYGON_OFFSET_FILL),(I!==lt||B!==J)&&(i.polygonOffset(lt,J),I=lt,B=J)):St(i.POLYGON_OFFSET_FILL)}function At(N){N?ht(i.SCISSOR_TEST):St(i.SCISSOR_TEST)}function Ht(N){N===void 0&&(N=i.TEXTURE0+W-1),ot!==N&&(i.activeTexture(N),ot=N)}function Te(N,lt,J){J===void 0&&(ot===null?J=i.TEXTURE0+W-1:J=ot);let mt=ut[J];mt===void 0&&(mt={type:void 0,texture:void 0},ut[J]=mt),(mt.type!==N||mt.texture!==lt)&&(ot!==J&&(i.activeTexture(J),ot=J),i.bindTexture(N,lt||Mt[N]),mt.type=N,mt.texture=lt)}function P(){let N=ut[ot];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function S(){try{i.compressedTexImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function O(){try{i.compressedTexImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function q(){try{i.texSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Z(){try{i.texSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function _t(){try{i.compressedTexSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function at(){try{i.texStorage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function vt(){try{i.texStorage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function bt(){try{i.texImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function j(){try{i.texImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function dt(N){se.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),se.copy(N))}function Pt(N){X.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),X.copy(N))}function Rt(N,lt){let J=c.get(lt);J===void 0&&(J=new WeakMap,c.set(lt,J));let mt=J.get(N);mt===void 0&&(mt=i.getUniformBlockIndex(lt,N.name),J.set(N,mt))}function st(N,lt){let mt=c.get(lt).get(N);l.get(lt)!==mt&&(i.uniformBlockBinding(lt,mt,N.__bindingPointIndex),l.set(lt,mt))}function Nt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ot=null,ut={},u={},d=new WeakMap,f=[],g=null,y=!1,m=null,p=null,b=null,x=null,v=null,T=null,_=null,w=new Gt(0,0,0),R=0,E=!1,M=null,C=null,L=null,I=null,B=null,se.set(0,0,i.canvas.width,i.canvas.height),X.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ht,disable:St,bindFramebuffer:Zt,drawBuffers:Lt,useProgram:pe,setBlending:D,setMaterial:Ge,setFlipSided:Jt,setCullFace:ae,setLineWidth:xt,setPolygonOffset:Xt,setScissorTest:At,activeTexture:Ht,bindTexture:Te,unbindTexture:P,compressedTexImage2D:S,compressedTexImage3D:O,texImage2D:bt,texImage3D:j,updateUBOMapping:Rt,uniformBlockBinding:st,texStorage2D:at,texStorage3D:vt,texSubImage2D:q,texSubImage3D:Z,compressedTexSubImage2D:$,compressedTexSubImage3D:_t,scissor:dt,viewport:Pt,reset:Nt}}function V_(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Tt,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,S){return f?new OffscreenCanvas(P,S):qr("canvas")}function y(P,S,O){let q=1,Z=Te(P);if((Z.width>O||Z.height>O)&&(q=O/Math.max(Z.width,Z.height)),q<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let $=Math.floor(q*Z.width),_t=Math.floor(q*Z.height);u===void 0&&(u=g($,_t));let at=S?g($,_t):u;return at.width=$,at.height=_t,at.getContext("2d").drawImage(P,0,0,$,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+$+"x"+_t+")."),at}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),P;return P}function m(P){return P.generateMipmaps}function p(P){i.generateMipmap(P)}function b(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(P,S,O,q,Z=!1){if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let $=S;if(S===i.RED&&(O===i.FLOAT&&($=i.R32F),O===i.HALF_FLOAT&&($=i.R16F),O===i.UNSIGNED_BYTE&&($=i.R8)),S===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.R8UI),O===i.UNSIGNED_SHORT&&($=i.R16UI),O===i.UNSIGNED_INT&&($=i.R32UI),O===i.BYTE&&($=i.R8I),O===i.SHORT&&($=i.R16I),O===i.INT&&($=i.R32I)),S===i.RG&&(O===i.FLOAT&&($=i.RG32F),O===i.HALF_FLOAT&&($=i.RG16F),O===i.UNSIGNED_BYTE&&($=i.RG8)),S===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RG8UI),O===i.UNSIGNED_SHORT&&($=i.RG16UI),O===i.UNSIGNED_INT&&($=i.RG32UI),O===i.BYTE&&($=i.RG8I),O===i.SHORT&&($=i.RG16I),O===i.INT&&($=i.RG32I)),S===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RGB8UI),O===i.UNSIGNED_SHORT&&($=i.RGB16UI),O===i.UNSIGNED_INT&&($=i.RGB32UI),O===i.BYTE&&($=i.RGB8I),O===i.SHORT&&($=i.RGB16I),O===i.INT&&($=i.RGB32I)),S===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RGBA8UI),O===i.UNSIGNED_SHORT&&($=i.RGBA16UI),O===i.UNSIGNED_INT&&($=i.RGBA32UI),O===i.BYTE&&($=i.RGBA8I),O===i.SHORT&&($=i.RGBA16I),O===i.INT&&($=i.RGBA32I)),S===i.RGB&&O===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),S===i.RGBA){let _t=Z?$r:qt.getTransfer(q);O===i.FLOAT&&($=i.RGBA32F),O===i.HALF_FLOAT&&($=i.RGBA16F),O===i.UNSIGNED_BYTE&&($=_t===ne?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function v(P,S){let O;return P?S===null||S===Fi||S===nr?O=i.DEPTH24_STENCIL8:S===zn?O=i.DEPTH32F_STENCIL8:S===tr&&(O=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Fi||S===nr?O=i.DEPTH_COMPONENT24:S===zn?O=i.DEPTH_COMPONENT32F:S===tr&&(O=i.DEPTH_COMPONENT16),O}function T(P,S){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==pn&&P.minFilter!==An?Math.log2(Math.max(S.width,S.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?S.mipmaps.length:1}function _(P){let S=P.target;S.removeEventListener("dispose",_),R(S),S.isVideoTexture&&h.delete(S)}function w(P){let S=P.target;S.removeEventListener("dispose",w),M(S)}function R(P){let S=n.get(P);if(S.__webglInit===void 0)return;let O=P.source,q=d.get(O);if(q){let Z=q[S.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&E(P),Object.keys(q).length===0&&d.delete(O)}n.remove(P)}function E(P){let S=n.get(P);i.deleteTexture(S.__webglTexture);let O=P.source,q=d.get(O);delete q[S.__cacheKey],a.memory.textures--}function M(P){let S=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(S.__webglFramebuffer[q]))for(let Z=0;Z<S.__webglFramebuffer[q].length;Z++)i.deleteFramebuffer(S.__webglFramebuffer[q][Z]);else i.deleteFramebuffer(S.__webglFramebuffer[q]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[q])}else{if(Array.isArray(S.__webglFramebuffer))for(let q=0;q<S.__webglFramebuffer.length;q++)i.deleteFramebuffer(S.__webglFramebuffer[q]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let q=0;q<S.__webglColorRenderbuffer.length;q++)S.__webglColorRenderbuffer[q]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[q]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let O=P.textures;for(let q=0,Z=O.length;q<Z;q++){let $=n.get(O[q]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(O[q])}n.remove(P)}let C=0;function L(){C=0}function I(){let P=C;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),C+=1,P}function B(P){let S=[];return S.push(P.wrapS),S.push(P.wrapT),S.push(P.wrapR||0),S.push(P.magFilter),S.push(P.minFilter),S.push(P.anisotropy),S.push(P.internalFormat),S.push(P.format),S.push(P.type),S.push(P.generateMipmaps),S.push(P.premultiplyAlpha),S.push(P.flipY),S.push(P.unpackAlignment),S.push(P.colorSpace),S.join()}function W(P,S){let O=n.get(P);if(P.isVideoTexture&&At(P),P.isRenderTargetTexture===!1&&P.version>0&&O.__version!==P.version){let q=P.image;if(q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Mt(O,P,S);return}}e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+S)}function V(P,S){let O=n.get(P);if(P.version>0&&O.__version!==P.version){Mt(O,P,S);return}e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+S)}function tt(P,S){let O=n.get(P);if(P.version>0&&O.__version!==P.version){Mt(O,P,S);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+S)}function G(P,S){let O=n.get(P);if(P.version>0&&O.__version!==P.version){ht(O,P,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+S)}let ot={[xo]:i.REPEAT,[Ti]:i.CLAMP_TO_EDGE,[_o]:i.MIRRORED_REPEAT},ut={[pn]:i.NEAREST,[Cf]:i.NEAREST_MIPMAP_NEAREST,[ua]:i.NEAREST_MIPMAP_LINEAR,[An]:i.LINEAR,[el]:i.LINEAR_MIPMAP_NEAREST,[ki]:i.LINEAR_MIPMAP_LINEAR},Et={[Df]:i.NEVER,[Bf]:i.ALWAYS,[Uf]:i.LESS,[Ih]:i.LEQUAL,[Nf]:i.EQUAL,[Of]:i.GEQUAL,[kf]:i.GREATER,[Ff]:i.NOTEQUAL};function $t(P,S){if(S.type===zn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===An||S.magFilter===el||S.magFilter===ua||S.magFilter===ki||S.minFilter===An||S.minFilter===el||S.minFilter===ua||S.minFilter===ki)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,ot[S.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,ot[S.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,ot[S.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,ut[S.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,ut[S.minFilter]),S.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,Et[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===pn||S.minFilter!==ua&&S.minFilter!==ki||S.type===zn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let O=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function se(P,S){let O=!1;P.__webglInit===void 0&&(P.__webglInit=!0,S.addEventListener("dispose",_));let q=S.source,Z=d.get(q);Z===void 0&&(Z={},d.set(q,Z));let $=B(S);if($!==P.__cacheKey){Z[$]===void 0&&(Z[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Z[$].usedTimes++;let _t=Z[P.__cacheKey];_t!==void 0&&(Z[P.__cacheKey].usedTimes--,_t.usedTimes===0&&E(S)),P.__cacheKey=$,P.__webglTexture=Z[$].texture}return O}function X(P,S,O){return Math.floor(Math.floor(P/O)/S)}function it(P,S,O,q){let $=P.updateRanges;if($.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,O,q,S.data);else{$.sort((j,dt)=>j.start-dt.start);let _t=0;for(let j=1;j<$.length;j++){let dt=$[_t],Pt=$[j],Rt=dt.start+dt.count,st=X(Pt.start,S.width,4),Nt=X(dt.start,S.width,4);Pt.start<=Rt+1&&st===Nt&&X(Pt.start+Pt.count-1,S.width,4)===st?dt.count=Math.max(dt.count,Pt.start+Pt.count-dt.start):(++_t,$[_t]=Pt)}$.length=_t+1;let at=i.getParameter(i.UNPACK_ROW_LENGTH),vt=i.getParameter(i.UNPACK_SKIP_PIXELS),bt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let j=0,dt=$.length;j<dt;j++){let Pt=$[j],Rt=Math.floor(Pt.start/4),st=Math.ceil(Pt.count/4),Nt=Rt%S.width,N=Math.floor(Rt/S.width),lt=st,J=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Nt),i.pixelStorei(i.UNPACK_SKIP_ROWS,N),e.texSubImage2D(i.TEXTURE_2D,0,Nt,N,lt,J,O,q,S.data)}P.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,at),i.pixelStorei(i.UNPACK_SKIP_PIXELS,vt),i.pixelStorei(i.UNPACK_SKIP_ROWS,bt)}}function Mt(P,S,O){let q=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(q=i.TEXTURE_3D);let Z=se(P,S),$=S.source;e.bindTexture(q,P.__webglTexture,i.TEXTURE0+O);let _t=n.get($);if($.version!==_t.__version||Z===!0){e.activeTexture(i.TEXTURE0+O);let at=qt.getPrimaries(qt.workingColorSpace),vt=S.colorSpace===di?null:qt.getPrimaries(S.colorSpace),bt=S.colorSpace===di||at===vt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);let j=y(S.image,!1,s.maxTextureSize);j=Ht(S,j);let dt=r.convert(S.format,S.colorSpace),Pt=r.convert(S.type),Rt=x(S.internalFormat,dt,Pt,S.colorSpace,S.isVideoTexture);$t(q,S);let st,Nt=S.mipmaps,N=S.isVideoTexture!==!0,lt=_t.__version===void 0||Z===!0,J=$.dataReady,mt=T(S,j);if(S.isDepthTexture)Rt=v(S.format===ir,S.type),lt&&(N?e.texStorage2D(i.TEXTURE_2D,1,Rt,j.width,j.height):e.texImage2D(i.TEXTURE_2D,0,Rt,j.width,j.height,0,dt,Pt,null));else if(S.isDataTexture)if(Nt.length>0){N&&lt&&e.texStorage2D(i.TEXTURE_2D,mt,Rt,Nt[0].width,Nt[0].height);for(let K=0,Y=Nt.length;K<Y;K++)st=Nt[K],N?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,dt,Pt,st.data):e.texImage2D(i.TEXTURE_2D,K,Rt,st.width,st.height,0,dt,Pt,st.data);S.generateMipmaps=!1}else N?(lt&&e.texStorage2D(i.TEXTURE_2D,mt,Rt,j.width,j.height),J&&it(S,j,dt,Pt)):e.texImage2D(i.TEXTURE_2D,0,Rt,j.width,j.height,0,dt,Pt,j.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){N&&lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,Rt,Nt[0].width,Nt[0].height,j.depth);for(let K=0,Y=Nt.length;K<Y;K++)if(st=Nt[K],S.format!==yn)if(dt!==null)if(N){if(J)if(S.layerUpdates.size>0){let gt=zh(st.width,st.height,S.format,S.type);for(let Ft of S.layerUpdates){let le=st.data.subarray(Ft*gt/st.data.BYTES_PER_ELEMENT,(Ft+1)*gt/st.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,Ft,st.width,st.height,1,dt,le)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,st.width,st.height,j.depth,dt,st.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,K,Rt,st.width,st.height,j.depth,0,st.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else N?J&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,st.width,st.height,j.depth,dt,Pt,st.data):e.texImage3D(i.TEXTURE_2D_ARRAY,K,Rt,st.width,st.height,j.depth,0,dt,Pt,st.data)}else{N&&lt&&e.texStorage2D(i.TEXTURE_2D,mt,Rt,Nt[0].width,Nt[0].height);for(let K=0,Y=Nt.length;K<Y;K++)st=Nt[K],S.format!==yn?dt!==null?N?J&&e.compressedTexSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,dt,st.data):e.compressedTexImage2D(i.TEXTURE_2D,K,Rt,st.width,st.height,0,st.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):N?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,st.width,st.height,dt,Pt,st.data):e.texImage2D(i.TEXTURE_2D,K,Rt,st.width,st.height,0,dt,Pt,st.data)}else if(S.isDataArrayTexture)if(N){if(lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,Rt,j.width,j.height,j.depth),J)if(S.layerUpdates.size>0){let K=zh(j.width,j.height,S.format,S.type);for(let Y of S.layerUpdates){let gt=j.data.subarray(Y*K/j.data.BYTES_PER_ELEMENT,(Y+1)*K/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Y,j.width,j.height,1,dt,Pt,gt)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,dt,Pt,j.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Rt,j.width,j.height,j.depth,0,dt,Pt,j.data);else if(S.isData3DTexture)N?(lt&&e.texStorage3D(i.TEXTURE_3D,mt,Rt,j.width,j.height,j.depth),J&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,dt,Pt,j.data)):e.texImage3D(i.TEXTURE_3D,0,Rt,j.width,j.height,j.depth,0,dt,Pt,j.data);else if(S.isFramebufferTexture){if(lt)if(N)e.texStorage2D(i.TEXTURE_2D,mt,Rt,j.width,j.height);else{let K=j.width,Y=j.height;for(let gt=0;gt<mt;gt++)e.texImage2D(i.TEXTURE_2D,gt,Rt,K,Y,0,dt,Pt,null),K>>=1,Y>>=1}}else if(Nt.length>0){if(N&&lt){let K=Te(Nt[0]);e.texStorage2D(i.TEXTURE_2D,mt,Rt,K.width,K.height)}for(let K=0,Y=Nt.length;K<Y;K++)st=Nt[K],N?J&&e.texSubImage2D(i.TEXTURE_2D,K,0,0,dt,Pt,st):e.texImage2D(i.TEXTURE_2D,K,Rt,dt,Pt,st);S.generateMipmaps=!1}else if(N){if(lt){let K=Te(j);e.texStorage2D(i.TEXTURE_2D,mt,Rt,K.width,K.height)}J&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,dt,Pt,j)}else e.texImage2D(i.TEXTURE_2D,0,Rt,dt,Pt,j);m(S)&&p(q),_t.__version=$.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function ht(P,S,O){if(S.image.length!==6)return;let q=se(P,S),Z=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+O);let $=n.get(Z);if(Z.version!==$.__version||q===!0){e.activeTexture(i.TEXTURE0+O);let _t=qt.getPrimaries(qt.workingColorSpace),at=S.colorSpace===di?null:qt.getPrimaries(S.colorSpace),vt=S.colorSpace===di||_t===at?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);let bt=S.isCompressedTexture||S.image[0].isCompressedTexture,j=S.image[0]&&S.image[0].isDataTexture,dt=[];for(let Y=0;Y<6;Y++)!bt&&!j?dt[Y]=y(S.image[Y],!0,s.maxCubemapSize):dt[Y]=j?S.image[Y].image:S.image[Y],dt[Y]=Ht(S,dt[Y]);let Pt=dt[0],Rt=r.convert(S.format,S.colorSpace),st=r.convert(S.type),Nt=x(S.internalFormat,Rt,st,S.colorSpace),N=S.isVideoTexture!==!0,lt=$.__version===void 0||q===!0,J=Z.dataReady,mt=T(S,Pt);$t(i.TEXTURE_CUBE_MAP,S);let K;if(bt){N&&lt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,Nt,Pt.width,Pt.height);for(let Y=0;Y<6;Y++){K=dt[Y].mipmaps;for(let gt=0;gt<K.length;gt++){let Ft=K[gt];S.format!==yn?Rt!==null?N?J&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,0,0,Ft.width,Ft.height,Rt,Ft.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,Nt,Ft.width,Ft.height,0,Ft.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,0,0,Ft.width,Ft.height,Rt,st,Ft.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt,Nt,Ft.width,Ft.height,0,Rt,st,Ft.data)}}}else{if(K=S.mipmaps,N&&lt){K.length>0&&mt++;let Y=Te(dt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,Nt,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(j){N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,dt[Y].width,dt[Y].height,Rt,st,dt[Y].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Nt,dt[Y].width,dt[Y].height,0,Rt,st,dt[Y].data);for(let gt=0;gt<K.length;gt++){let le=K[gt].image[Y].image;N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,0,0,le.width,le.height,Rt,st,le.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,Nt,le.width,le.height,0,Rt,st,le.data)}}else{N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,Rt,st,dt[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Nt,Rt,st,dt[Y]);for(let gt=0;gt<K.length;gt++){let Ft=K[gt];N?J&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,0,0,Rt,st,Ft.image[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,gt+1,Nt,Rt,st,Ft.image[Y])}}}m(S)&&p(i.TEXTURE_CUBE_MAP),$.__version=Z.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function St(P,S,O,q,Z,$){let _t=r.convert(O.format,O.colorSpace),at=r.convert(O.type),vt=x(O.internalFormat,_t,at,O.colorSpace),bt=n.get(S),j=n.get(O);if(j.__renderTarget=S,!bt.__hasExternalTextures){let dt=Math.max(1,S.width>>$),Pt=Math.max(1,S.height>>$);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?e.texImage3D(Z,$,vt,dt,Pt,S.depth,0,_t,at,null):e.texImage2D(Z,$,vt,dt,Pt,0,_t,at,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),Xt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,Z,j.__webglTexture,0,xt(S)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,Z,j.__webglTexture,$),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Zt(P,S,O){if(i.bindRenderbuffer(i.RENDERBUFFER,P),S.depthBuffer){let q=S.depthTexture,Z=q&&q.isDepthTexture?q.type:null,$=v(S.stencilBuffer,Z),_t=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=xt(S);Xt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at,$,S.width,S.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,at,$,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,$,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,P)}else{let q=S.textures;for(let Z=0;Z<q.length;Z++){let $=q[Z],_t=r.convert($.format,$.colorSpace),at=r.convert($.type),vt=x($.internalFormat,_t,at,$.colorSpace),bt=xt(S);O&&Xt(S)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,bt,vt,S.width,S.height):Xt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,bt,vt,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,vt,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Lt(P,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let q=n.get(S.depthTexture);q.__renderTarget=S,(!q.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),W(S.depthTexture,0);let Z=q.__webglTexture,$=xt(S);if(S.depthTexture.format===$s)Xt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0);else if(S.depthTexture.format===ir)Xt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function pe(P){let S=n.get(P),O=P.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==P.depthTexture){let q=P.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),q){let Z=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,q.removeEventListener("dispose",Z)};q.addEventListener("dispose",Z),S.__depthDisposeCallback=Z}S.__boundDepthTexture=q}if(P.depthTexture&&!S.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");let q=P.texture.mipmaps;q&&q.length>0?Lt(S.__webglFramebuffer[0],P):Lt(S.__webglFramebuffer,P)}else if(O){S.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[q]),S.__webglDepthbuffer[q]===void 0)S.__webglDepthbuffer[q]=i.createRenderbuffer(),Zt(S.__webglDepthbuffer[q],P,!1);else{let Z=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,$)}}else{let q=P.texture.mipmaps;if(q&&q.length>0?e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),Zt(S.__webglDepthbuffer,P,!1);else{let Z=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,$)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function me(P,S,O){let q=n.get(P);S!==void 0&&St(q.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&pe(P)}function jt(P){let S=P.texture,O=n.get(P),q=n.get(S);P.addEventListener("dispose",w);let Z=P.textures,$=P.isWebGLCubeRenderTarget===!0,_t=Z.length>1;if(_t||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=S.version,a.memory.textures++),$){O.__webglFramebuffer=[];for(let at=0;at<6;at++)if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer[at]=[];for(let vt=0;vt<S.mipmaps.length;vt++)O.__webglFramebuffer[at][vt]=i.createFramebuffer()}else O.__webglFramebuffer[at]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer=[];for(let at=0;at<S.mipmaps.length;at++)O.__webglFramebuffer[at]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(_t)for(let at=0,vt=Z.length;at<vt;at++){let bt=n.get(Z[at]);bt.__webglTexture===void 0&&(bt.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&Xt(P)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let at=0;at<Z.length;at++){let vt=Z[at];O.__webglColorRenderbuffer[at]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[at]);let bt=r.convert(vt.format,vt.colorSpace),j=r.convert(vt.type),dt=x(vt.internalFormat,bt,j,vt.colorSpace,P.isXRRenderTarget===!0),Pt=xt(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pt,dt,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.RENDERBUFFER,O.__webglColorRenderbuffer[at])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),Zt(O.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),$t(i.TEXTURE_CUBE_MAP,S);for(let at=0;at<6;at++)if(S.mipmaps&&S.mipmaps.length>0)for(let vt=0;vt<S.mipmaps.length;vt++)St(O.__webglFramebuffer[at][vt],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+at,vt);else St(O.__webglFramebuffer[at],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+at,0);m(S)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let at=0,vt=Z.length;at<vt;at++){let bt=Z[at],j=n.get(bt);e.bindTexture(i.TEXTURE_2D,j.__webglTexture),$t(i.TEXTURE_2D,bt),St(O.__webglFramebuffer,P,bt,i.COLOR_ATTACHMENT0+at,i.TEXTURE_2D,0),m(bt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let at=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(at=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(at,q.__webglTexture),$t(at,S),S.mipmaps&&S.mipmaps.length>0)for(let vt=0;vt<S.mipmaps.length;vt++)St(O.__webglFramebuffer[vt],P,S,i.COLOR_ATTACHMENT0,at,vt);else St(O.__webglFramebuffer,P,S,i.COLOR_ATTACHMENT0,at,0);m(S)&&p(at),e.unbindTexture()}P.depthBuffer&&pe(P)}function D(P){let S=P.textures;for(let O=0,q=S.length;O<q;O++){let Z=S[O];if(m(Z)){let $=b(P),_t=n.get(Z).__webglTexture;e.bindTexture($,_t),p($),e.unbindTexture()}}}let Ge=[],Jt=[];function ae(P){if(P.samples>0){if(Xt(P)===!1){let S=P.textures,O=P.width,q=P.height,Z=i.COLOR_BUFFER_BIT,$=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(P),at=S.length>1;if(at)for(let bt=0;bt<S.length;bt++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer);let vt=P.texture.mipmaps;vt&&vt.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let bt=0;bt<S.length;bt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),at){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[bt]);let j=n.get(S[bt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,j,0)}i.blitFramebuffer(0,0,O,q,0,0,O,q,Z,i.NEAREST),l===!0&&(Ge.length=0,Jt.length=0,Ge.push(i.COLOR_ATTACHMENT0+bt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Ge.push($),Jt.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Jt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ge))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),at)for(let bt=0;bt<S.length;bt++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,_t.__webglColorRenderbuffer[bt]);let j=n.get(S[bt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,j,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){let S=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function xt(P){return Math.min(s.maxSamples,P.samples)}function Xt(P){let S=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function At(P){let S=a.render.frame;h.get(P)!==S&&(h.set(P,S),P.update())}function Ht(P,S){let O=P.colorSpace,q=P.format,Z=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||O!==es&&O!==di&&(qt.getTransfer(O)===ne?(q!==yn||Z!==Hn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),S}function Te(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=L,this.setTexture2D=W,this.setTexture2DArray=V,this.setTexture3D=tt,this.setTextureCube=G,this.rebindTextures=me,this.setupRenderTarget=jt,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=ae,this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=St,this.useMultisampledRTT=Xt}function G_(i,t){function e(n,s=di){let r,a=qt.getTransfer(s);if(n===Hn)return i.UNSIGNED_BYTE;if(n===il)return i.UNSIGNED_SHORT_4_4_4_4;if(n===sl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Th)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===wh)return i.BYTE;if(n===Eh)return i.SHORT;if(n===tr)return i.UNSIGNED_SHORT;if(n===nl)return i.INT;if(n===Fi)return i.UNSIGNED_INT;if(n===zn)return i.FLOAT;if(n===er)return i.HALF_FLOAT;if(n===Ah)return i.ALPHA;if(n===Ch)return i.RGB;if(n===yn)return i.RGBA;if(n===$s)return i.DEPTH_COMPONENT;if(n===ir)return i.DEPTH_STENCIL;if(n===Rh)return i.RED;if(n===rl)return i.RED_INTEGER;if(n===Ph)return i.RG;if(n===al)return i.RG_INTEGER;if(n===ol)return i.RGBA_INTEGER;if(n===da||n===fa||n===pa||n===ma)if(a===ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===da)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===da)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ma)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ll||n===cl||n===hl||n===ul)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ll)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===cl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===hl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ul)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===dl||n===fl||n===pl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===dl||n===fl)return a===ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===pl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ml||n===gl||n===yl||n===vl||n===xl||n===_l||n===bl||n===Ml||n===Sl||n===wl||n===El||n===Tl||n===Al||n===Cl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ml)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===gl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===yl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===vl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===xl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===_l)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===bl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ml)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Sl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===wl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===El)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Tl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Al)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Cl)return a===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ga||n===Rl||n===Pl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ga)return a===ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Rl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Lh||n===Ll||n===Il||n===Dl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ga)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ll)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Il)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Dl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===nr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var $_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,W_=`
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

}`,tu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new je,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Pn({vertexShader:$_,fragmentShader:W_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new De(new ia(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},eu=class extends Un{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,y=new tu,m=e.getContextAttributes(),p=null,b=null,x=[],v=[],T=new Tt,_=null,w=new Be;w.viewport=new xe;let R=new Be;R.viewport=new xe;let E=[w,R],M=new $o,C=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let it=x[X];return it===void 0&&(it=new Ys,x[X]=it),it.getTargetRaySpace()},this.getControllerGrip=function(X){let it=x[X];return it===void 0&&(it=new Ys,x[X]=it),it.getGripSpace()},this.getHand=function(X){let it=x[X];return it===void 0&&(it=new Ys,x[X]=it),it.getHandSpace()};function I(X){let it=v.indexOf(X.inputSource);if(it===-1)return;let Mt=x[it];Mt!==void 0&&(Mt.update(X.inputSource,X.frame,c||a),Mt.dispatchEvent({type:X.type,data:X.inputSource}))}function B(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",W);for(let X=0;X<x.length;X++){let it=v[X];it!==null&&(v[X]=null,x[X].disconnect(it))}C=null,L=null,y.reset(),t.setRenderTarget(p),f=null,d=null,u=null,s=null,b=null,se.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",B),s.addEventListener("inputsourceschange",W),m.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(T),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,ht=null,St=null;m.depth&&(St=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=m.stencil?ir:$s,ht=m.stencil?nr:Fi);let Zt={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(Zt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new Nn(d.textureWidth,d.textureHeight,{format:yn,type:Hn,depthTexture:new na(d.textureWidth,d.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let Mt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Mt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Nn(f.framebufferWidth,f.framebufferHeight,{format:yn,type:Hn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),se.setContext(s),se.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function W(X){for(let it=0;it<X.removed.length;it++){let Mt=X.removed[it],ht=v.indexOf(Mt);ht>=0&&(v[ht]=null,x[ht].disconnect(Mt))}for(let it=0;it<X.added.length;it++){let Mt=X.added[it],ht=v.indexOf(Mt);if(ht===-1){for(let Zt=0;Zt<x.length;Zt++)if(Zt>=v.length){v.push(Mt),ht=Zt;break}else if(v[Zt]===null){v[Zt]=Mt,ht=Zt;break}if(ht===-1)break}let St=x[ht];St&&St.connect(Mt)}}let V=new U,tt=new U;function G(X,it,Mt){V.setFromMatrixPosition(it.matrixWorld),tt.setFromMatrixPosition(Mt.matrixWorld);let ht=V.distanceTo(tt),St=it.projectionMatrix.elements,Zt=Mt.projectionMatrix.elements,Lt=St[14]/(St[10]-1),pe=St[14]/(St[10]+1),me=(St[9]+1)/St[5],jt=(St[9]-1)/St[5],D=(St[8]-1)/St[0],Ge=(Zt[8]+1)/Zt[0],Jt=Lt*D,ae=Lt*Ge,xt=ht/(-D+Ge),Xt=xt*-D;if(it.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Xt),X.translateZ(xt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),St[10]===-1)X.projectionMatrix.copy(it.projectionMatrix),X.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let At=Lt+xt,Ht=pe+xt,Te=Jt-Xt,P=ae+(ht-Xt),S=me*pe/Ht*At,O=jt*pe/Ht*At;X.projectionMatrix.makePerspective(Te,P,S,O,At,Ht),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function ot(X,it){it===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(it.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let it=X.near,Mt=X.far;y.texture!==null&&(y.depthNear>0&&(it=y.depthNear),y.depthFar>0&&(Mt=y.depthFar)),M.near=R.near=w.near=it,M.far=R.far=w.far=Mt,(C!==M.near||L!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),C=M.near,L=M.far),w.layers.mask=X.layers.mask|2,R.layers.mask=X.layers.mask|4,M.layers.mask=w.layers.mask|R.layers.mask;let ht=X.parent,St=M.cameras;ot(M,ht);for(let Zt=0;Zt<St.length;Zt++)ot(St[Zt],ht);St.length===2?G(M,w,R):M.projectionMatrix.copy(w.projectionMatrix),ut(X,M,ht)};function ut(X,it,Mt){Mt===null?X.matrix.copy(it.matrixWorld):(X.matrix.copy(Mt.matrixWorld),X.matrix.invert(),X.matrix.multiply(it.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(it.projectionMatrix),X.projectionMatrixInverse.copy(it.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Ws*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(X){l=X,d!==null&&(d.fixedFoveation=X),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=X)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(M)};let Et=null;function $t(X,it){if(h=it.getViewerPose(c||a),g=it,h!==null){let Mt=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let ht=!1;Mt.length!==M.cameras.length&&(M.cameras.length=0,ht=!0);for(let Lt=0;Lt<Mt.length;Lt++){let pe=Mt[Lt],me=null;if(f!==null)me=f.getViewport(pe);else{let D=u.getViewSubImage(d,pe);me=D.viewport,Lt===0&&(t.setRenderTargetTextures(b,D.colorTexture,D.depthStencilTexture),t.setRenderTarget(b))}let jt=E[Lt];jt===void 0&&(jt=new Be,jt.layers.enable(Lt),jt.viewport=new xe,E[Lt]=jt),jt.matrix.fromArray(pe.transform.matrix),jt.matrix.decompose(jt.position,jt.quaternion,jt.scale),jt.projectionMatrix.fromArray(pe.projectionMatrix),jt.projectionMatrixInverse.copy(jt.projectionMatrix).invert(),jt.viewport.set(me.x,me.y,me.width,me.height),Lt===0&&(M.matrix.copy(jt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ht===!0&&M.cameras.push(jt)}let St=s.enabledFeatures;if(St&&St.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){let Lt=u.getDepthInformation(Mt[0]);Lt&&Lt.isValid&&Lt.texture&&y.init(t,Lt,s.renderState)}}for(let Mt=0;Mt<x.length;Mt++){let ht=v[Mt],St=x[Mt];ht!==null&&St!==void 0&&St.update(ht,it,c||a)}Et&&Et(X,it),it.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:it}),g=null}let se=new yp;se.setAnimationLoop($t),this.setAnimationLoop=function(X){Et=X},this.dispose=function(){}}},hs=new kn,q_=new fe;function X_(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Oh(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,b,x,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),y(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,b,x):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Xe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Xe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let b=t.get(p),x=b.envMap,v=b.envMapRotation;x&&(m.envMap.value=x,hs.copy(v),hs.x*=-1,hs.y*=-1,hs.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(hs.y*=-1,hs.z*=-1),m.envMapRotation.value.setFromMatrix4(q_.makeRotationFromEuler(hs)),m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,b,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*b,m.scale.value=x*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,b){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Xe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function y(m,p){let b=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Y_(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,x){let v=x.program;n.uniformBlockBinding(b,v)}function c(b,x){let v=s[b.id];v===void 0&&(g(b),v=h(b),s[b.id]=v,b.addEventListener("dispose",m));let T=x.program;n.updateUBOMapping(b,T);let _=t.render.frame;r[b.id]!==_&&(d(b),r[b.id]=_)}function h(b){let x=u();b.__bindingPointIndex=x;let v=i.createBuffer(),T=b.__size,_=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,T,_),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,v),v}function u(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){let x=s[b.id],v=b.uniforms,T=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let _=0,w=v.length;_<w;_++){let R=Array.isArray(v[_])?v[_]:[v[_]];for(let E=0,M=R.length;E<M;E++){let C=R[E];if(f(C,_,E,T)===!0){let L=C.__offset,I=Array.isArray(C.value)?C.value:[C.value],B=0;for(let W=0;W<I.length;W++){let V=I[W],tt=y(V);typeof V=="number"||typeof V=="boolean"?(C.__data[0]=V,i.bufferSubData(i.UNIFORM_BUFFER,L+B,C.__data)):V.isMatrix3?(C.__data[0]=V.elements[0],C.__data[1]=V.elements[1],C.__data[2]=V.elements[2],C.__data[3]=0,C.__data[4]=V.elements[3],C.__data[5]=V.elements[4],C.__data[6]=V.elements[5],C.__data[7]=0,C.__data[8]=V.elements[6],C.__data[9]=V.elements[7],C.__data[10]=V.elements[8],C.__data[11]=0):(V.toArray(C.__data,B),B+=tt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(b,x,v,T){let _=b.value,w=x+"_"+v;if(T[w]===void 0)return typeof _=="number"||typeof _=="boolean"?T[w]=_:T[w]=_.clone(),!0;{let R=T[w];if(typeof _=="number"||typeof _=="boolean"){if(R!==_)return T[w]=_,!0}else if(R.equals(_)===!1)return R.copy(_),!0}return!1}function g(b){let x=b.uniforms,v=0,T=16;for(let w=0,R=x.length;w<R;w++){let E=Array.isArray(x[w])?x[w]:[x[w]];for(let M=0,C=E.length;M<C;M++){let L=E[M],I=Array.isArray(L.value)?L.value:[L.value];for(let B=0,W=I.length;B<W;B++){let V=I[B],tt=y(V),G=v%T,ot=G%tt.boundary,ut=G+ot;v+=ot,ut!==0&&T-ut<tt.storage&&(v+=T-ut),L.__data=new Float32Array(tt.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=tt.storage}}}let _=v%T;return _>0&&(v+=T-_),b.__size=v,b.__cache={},this}function y(b){let x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function m(b){let x=b.target;x.removeEventListener("dispose",m);let v=a.indexOf(x.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(let b in s)i.deleteBuffer(s[b]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}var Ol=class{constructor(t={}){let{canvas:e=Hf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let g=new Uint32Array(4),y=new Int32Array(4),m=null,p=null,b=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ui,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,T=!1;this._outputColorSpace=qe;let _=0,w=0,R=null,E=-1,M=null,C=new xe,L=new xe,I=null,B=new Gt(0),W=0,V=e.width,tt=e.height,G=1,ot=null,ut=null,Et=new xe(0,0,V,tt),$t=new xe(0,0,V,tt),se=!1,X=new ea,it=!1,Mt=!1,ht=new fe,St=new fe,Zt=new U,Lt=new xe,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},me=!1;function jt(){return R===null?G:1}let D=n;function Ge(A,k){return e.getContext(A,k)}try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wo}`),e.addEventListener("webglcontextlost",mt,!1),e.addEventListener("webglcontextrestored",K,!1),e.addEventListener("webglcontextcreationerror",Y,!1),D===null){let k="webgl2";if(D=Ge(k,A),D===null)throw Ge(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Jt,ae,xt,Xt,At,Ht,Te,P,S,O,q,Z,$,_t,at,vt,bt,j,dt,Pt,Rt,st,Nt,N;function lt(){Jt=new dx(D),Jt.init(),st=new G_(D,Jt),ae=new rx(D,Jt,t,st),xt=new z_(D,Jt),ae.reverseDepthBuffer&&d&&xt.buffers.depth.setReversed(!0),Xt=new mx(D),At=new C_,Ht=new V_(D,Jt,xt,At,ae,st,Xt),Te=new ox(v),P=new ux(v),S=new b0(D),Nt=new ix(D,S),O=new fx(D,S,Xt,Nt),q=new yx(D,O,S,Xt),dt=new gx(D,ae,Ht),vt=new ax(At),Z=new A_(v,Te,P,Jt,ae,Nt,vt),$=new X_(v,At),_t=new P_,at=new k_(Jt),j=new nx(v,Te,P,xt,q,f,l),bt=new B_(v,q,ae),N=new Y_(D,Xt,ae,xt),Pt=new sx(D,Jt,Xt),Rt=new px(D,Jt,Xt),Xt.programs=Z.programs,v.capabilities=ae,v.extensions=Jt,v.properties=At,v.renderLists=_t,v.shadowMap=bt,v.state=xt,v.info=Xt}lt();let J=new eu(v,D);this.xr=J,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let A=Jt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Jt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(A){A!==void 0&&(G=A,this.setSize(V,tt,!1))},this.getSize=function(A){return A.set(V,tt)},this.setSize=function(A,k,H=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=A,tt=k,e.width=Math.floor(A*G),e.height=Math.floor(k*G),H===!0&&(e.style.width=A+"px",e.style.height=k+"px"),this.setViewport(0,0,A,k)},this.getDrawingBufferSize=function(A){return A.set(V*G,tt*G).floor()},this.setDrawingBufferSize=function(A,k,H){V=A,tt=k,G=H,e.width=Math.floor(A*H),e.height=Math.floor(k*H),this.setViewport(0,0,A,k)},this.getCurrentViewport=function(A){return A.copy(C)},this.getViewport=function(A){return A.copy(Et)},this.setViewport=function(A,k,H,z){A.isVector4?Et.set(A.x,A.y,A.z,A.w):Et.set(A,k,H,z),xt.viewport(C.copy(Et).multiplyScalar(G).round())},this.getScissor=function(A){return A.copy($t)},this.setScissor=function(A,k,H,z){A.isVector4?$t.set(A.x,A.y,A.z,A.w):$t.set(A,k,H,z),xt.scissor(L.copy($t).multiplyScalar(G).round())},this.getScissorTest=function(){return se},this.setScissorTest=function(A){xt.setScissorTest(se=A)},this.setOpaqueSort=function(A){ot=A},this.setTransparentSort=function(A){ut=A},this.getClearColor=function(A){return A.copy(j.getClearColor())},this.setClearColor=function(){j.setClearColor(...arguments)},this.getClearAlpha=function(){return j.getClearAlpha()},this.setClearAlpha=function(){j.setClearAlpha(...arguments)},this.clear=function(A=!0,k=!0,H=!0){let z=0;if(A){let F=!1;if(R!==null){let Q=R.texture.format;F=Q===ol||Q===al||Q===rl}if(F){let Q=R.texture.type,ct=Q===Hn||Q===Fi||Q===tr||Q===nr||Q===il||Q===sl,yt=j.getClearColor(),ft=j.getClearAlpha(),It=yt.r,Ut=yt.g,wt=yt.b;ct?(g[0]=It,g[1]=Ut,g[2]=wt,g[3]=ft,D.clearBufferuiv(D.COLOR,0,g)):(y[0]=It,y[1]=Ut,y[2]=wt,y[3]=ft,D.clearBufferiv(D.COLOR,0,y))}else z|=D.COLOR_BUFFER_BIT}k&&(z|=D.DEPTH_BUFFER_BIT),H&&(z|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",mt,!1),e.removeEventListener("webglcontextrestored",K,!1),e.removeEventListener("webglcontextcreationerror",Y,!1),j.dispose(),_t.dispose(),at.dispose(),At.dispose(),Te.dispose(),P.dispose(),q.dispose(),Nt.dispose(),N.dispose(),Z.dispose(),J.dispose(),J.removeEventListener("sessionstart",Uu),J.removeEventListener("sessionend",Nu),zi.stop()};function mt(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function K(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let A=Xt.autoReset,k=bt.enabled,H=bt.autoUpdate,z=bt.needsUpdate,F=bt.type;lt(),Xt.autoReset=A,bt.enabled=k,bt.autoUpdate=H,bt.needsUpdate=z,bt.type=F}function Y(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function gt(A){let k=A.target;k.removeEventListener("dispose",gt),Ft(k)}function Ft(A){le(A),At.remove(A)}function le(A){let k=At.get(A).programs;k!==void 0&&(k.forEach(function(H){Z.releaseProgram(H)}),A.isShaderMaterial&&Z.releaseShaderCache(A))}this.renderBufferDirect=function(A,k,H,z,F,Q){k===null&&(k=pe);let ct=F.isMesh&&F.matrixWorld.determinant()<0,yt=Jm(A,k,H,z,F);xt.setMaterial(z,ct);let ft=H.index,It=1;if(z.wireframe===!0){if(ft=O.getWireframeAttribute(H),ft===void 0)return;It=2}let Ut=H.drawRange,wt=H.attributes.position,Wt=Ut.start*It,te=(Ut.start+Ut.count)*It;Q!==null&&(Wt=Math.max(Wt,Q.start*It),te=Math.min(te,(Q.start+Q.count)*It)),ft!==null?(Wt=Math.max(Wt,0),te=Math.min(te,ft.count)):wt!=null&&(Wt=Math.max(Wt,0),te=Math.min(te,wt.count));let ge=te-Wt;if(ge<0||ge===1/0)return;Nt.setup(F,z,yt,H,ft);let ve,Yt=Pt;if(ft!==null&&(ve=S.get(ft),Yt=Rt,Yt.setIndex(ve)),F.isMesh)z.wireframe===!0?(xt.setLineWidth(z.wireframeLinewidth*jt()),Yt.setMode(D.LINES)):Yt.setMode(D.TRIANGLES);else if(F.isLine){let Ct=z.linewidth;Ct===void 0&&(Ct=1),xt.setLineWidth(Ct*jt()),F.isLineSegments?Yt.setMode(D.LINES):F.isLineLoop?Yt.setMode(D.LINE_LOOP):Yt.setMode(D.LINE_STRIP)}else F.isPoints?Yt.setMode(D.POINTS):F.isSprite&&Yt.setMode(D.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)ns("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Yt.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(Jt.get("WEBGL_multi_draw"))Yt.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let Ct=F._multiDrawStarts,Ne=F._multiDrawCounts,Kt=F._multiDrawCount,Mn=ft?S.get(ft).bytesPerElement:1,_s=At.get(z).currentProgram.getUniforms();for(let tn=0;tn<Kt;tn++)_s.setValue(D,"_gl_DrawID",tn),Yt.render(Ct[tn]/Mn,Ne[tn])}else if(F.isInstancedMesh)Yt.renderInstances(Wt,ge,F.count);else if(H.isInstancedBufferGeometry){let Ct=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,Ne=Math.min(H.instanceCount,Ct);Yt.renderInstances(Wt,ge,Ne)}else Yt.render(Wt,ge)};function Qt(A,k,H){A.transparent===!0&&A.side===gn&&A.forceSinglePass===!1?(A.side=Xe,A.needsUpdate=!0,Ia(A,k,H),A.side=oi,A.needsUpdate=!0,Ia(A,k,H),A.side=gn):Ia(A,k,H)}this.compile=function(A,k,H=null){H===null&&(H=A),p=at.get(H),p.init(k),x.push(p),H.traverseVisible(function(F){F.isLight&&F.layers.test(k.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),A!==H&&A.traverseVisible(function(F){F.isLight&&F.layers.test(k.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),p.setupLights();let z=new Set;return A.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let Q=F.material;if(Q)if(Array.isArray(Q))for(let ct=0;ct<Q.length;ct++){let yt=Q[ct];Qt(yt,H,F),z.add(yt)}else Qt(Q,H,F),z.add(Q)}),p=x.pop(),z},this.compileAsync=function(A,k,H=null){let z=this.compile(A,k,H);return new Promise(F=>{function Q(){if(z.forEach(function(ct){At.get(ct).currentProgram.isReady()&&z.delete(ct)}),z.size===0){F(A);return}setTimeout(Q,10)}Jt.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let bn=null;function Zn(A){bn&&bn(A)}function Uu(){zi.stop()}function Nu(){zi.start()}let zi=new yp;zi.setAnimationLoop(Zn),typeof self<"u"&&zi.setContext(self),this.setAnimationLoop=function(A){bn=A,J.setAnimationLoop(A),A===null?zi.stop():zi.start()},J.addEventListener("sessionstart",Uu),J.addEventListener("sessionend",Nu),this.render=function(A,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(k),k=J.getCamera()),A.isScene===!0&&A.onBeforeRender(v,A,k,R),p=at.get(A,x.length),p.init(k),x.push(p),St.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),X.setFromProjectionMatrix(St),Mt=this.localClippingEnabled,it=vt.init(this.clippingPlanes,Mt),m=_t.get(A,b.length),m.init(),b.push(m),J.enabled===!0&&J.isPresenting===!0){let Q=v.xr.getDepthSensingMesh();Q!==null&&bc(Q,k,-1/0,v.sortObjects)}bc(A,k,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(ot,ut),me=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,me&&j.addToRenderList(m,A),this.info.render.frame++,it===!0&&vt.beginShadows();let H=p.state.shadowsArray;bt.render(H,A,k),it===!0&&vt.endShadows(),this.info.autoReset===!0&&this.info.reset();let z=m.opaque,F=m.transmissive;if(p.setupLights(),k.isArrayCamera){let Q=k.cameras;if(F.length>0)for(let ct=0,yt=Q.length;ct<yt;ct++){let ft=Q[ct];Fu(z,F,A,ft)}me&&j.render(A);for(let ct=0,yt=Q.length;ct<yt;ct++){let ft=Q[ct];ku(m,A,ft,ft.viewport)}}else F.length>0&&Fu(z,F,A,k),me&&j.render(A),ku(m,A,k);R!==null&&w===0&&(Ht.updateMultisampleRenderTarget(R),Ht.updateRenderTargetMipmap(R)),A.isScene===!0&&A.onAfterRender(v,A,k),Nt.resetDefaultState(),E=-1,M=null,x.pop(),x.length>0?(p=x[x.length-1],it===!0&&vt.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,b.pop(),b.length>0?m=b[b.length-1]:m=null};function bc(A,k,H,z){if(A.visible===!1)return;if(A.layers.test(k.layers)){if(A.isGroup)H=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(k);else if(A.isLight)p.pushLight(A),A.castShadow&&p.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||X.intersectsSprite(A)){z&&Lt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(St);let ct=q.update(A),yt=A.material;yt.visible&&m.push(A,ct,yt,H,Lt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||X.intersectsObject(A))){let ct=q.update(A),yt=A.material;if(z&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Lt.copy(A.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),Lt.copy(ct.boundingSphere.center)),Lt.applyMatrix4(A.matrixWorld).applyMatrix4(St)),Array.isArray(yt)){let ft=ct.groups;for(let It=0,Ut=ft.length;It<Ut;It++){let wt=ft[It],Wt=yt[wt.materialIndex];Wt&&Wt.visible&&m.push(A,ct,Wt,H,Lt.z,wt)}}else yt.visible&&m.push(A,ct,yt,H,Lt.z,null)}}let Q=A.children;for(let ct=0,yt=Q.length;ct<yt;ct++)bc(Q[ct],k,H,z)}function ku(A,k,H,z){let F=A.opaque,Q=A.transmissive,ct=A.transparent;p.setupLightsView(H),it===!0&&vt.setGlobalState(v.clippingPlanes,H),z&&xt.viewport(C.copy(z)),F.length>0&&La(F,k,H),Q.length>0&&La(Q,k,H),ct.length>0&&La(ct,k,H),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function Fu(A,k,H,z){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[z.id]===void 0&&(p.state.transmissionRenderTarget[z.id]=new Nn(1,1,{generateMipmaps:!0,type:Jt.has("EXT_color_buffer_half_float")||Jt.has("EXT_color_buffer_float")?er:Hn,minFilter:ki,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qt.workingColorSpace}));let Q=p.state.transmissionRenderTarget[z.id],ct=z.viewport||C;Q.setSize(ct.z*v.transmissionResolutionScale,ct.w*v.transmissionResolutionScale);let yt=v.getRenderTarget();v.setRenderTarget(Q),v.getClearColor(B),W=v.getClearAlpha(),W<1&&v.setClearColor(16777215,.5),v.clear(),me&&j.render(H);let ft=v.toneMapping;v.toneMapping=ui;let It=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),p.setupLightsView(z),it===!0&&vt.setGlobalState(v.clippingPlanes,z),La(A,H,z),Ht.updateMultisampleRenderTarget(Q),Ht.updateRenderTargetMipmap(Q),Jt.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let wt=0,Wt=k.length;wt<Wt;wt++){let te=k[wt],ge=te.object,ve=te.geometry,Yt=te.material,Ct=te.group;if(Yt.side===gn&&ge.layers.test(z.layers)){let Ne=Yt.side;Yt.side=Xe,Yt.needsUpdate=!0,Ou(ge,H,z,ve,Yt,Ct),Yt.side=Ne,Yt.needsUpdate=!0,Ut=!0}}Ut===!0&&(Ht.updateMultisampleRenderTarget(Q),Ht.updateRenderTargetMipmap(Q))}v.setRenderTarget(yt),v.setClearColor(B,W),It!==void 0&&(z.viewport=It),v.toneMapping=ft}function La(A,k,H){let z=k.isScene===!0?k.overrideMaterial:null;for(let F=0,Q=A.length;F<Q;F++){let ct=A[F],yt=ct.object,ft=ct.geometry,It=ct.group,Ut=ct.material;Ut.allowOverride===!0&&z!==null&&(Ut=z),yt.layers.test(H.layers)&&Ou(yt,k,H,ft,Ut,It)}}function Ou(A,k,H,z,F,Q){A.onBeforeRender(v,k,H,z,F,Q),A.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),F.onBeforeRender(v,k,H,z,A,Q),F.transparent===!0&&F.side===gn&&F.forceSinglePass===!1?(F.side=Xe,F.needsUpdate=!0,v.renderBufferDirect(H,k,z,F,A,Q),F.side=oi,F.needsUpdate=!0,v.renderBufferDirect(H,k,z,F,A,Q),F.side=gn):v.renderBufferDirect(H,k,z,F,A,Q),A.onAfterRender(v,k,H,z,F,Q)}function Ia(A,k,H){k.isScene!==!0&&(k=pe);let z=At.get(A),F=p.state.lights,Q=p.state.shadowsArray,ct=F.state.version,yt=Z.getParameters(A,F.state,Q,k,H),ft=Z.getProgramCacheKey(yt),It=z.programs;z.environment=A.isMeshStandardMaterial?k.environment:null,z.fog=k.fog,z.envMap=(A.isMeshStandardMaterial?P:Te).get(A.envMap||z.environment),z.envMapRotation=z.environment!==null&&A.envMap===null?k.environmentRotation:A.envMapRotation,It===void 0&&(A.addEventListener("dispose",gt),It=new Map,z.programs=It);let Ut=It.get(ft);if(Ut!==void 0){if(z.currentProgram===Ut&&z.lightsStateVersion===ct)return Hu(A,yt),Ut}else yt.uniforms=Z.getUniforms(A),A.onBeforeCompile(yt,v),Ut=Z.acquireProgram(yt,ft),It.set(ft,Ut),z.uniforms=yt.uniforms;let wt=z.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(wt.clippingPlanes=vt.uniform),Hu(A,yt),z.needsLights=Qm(A),z.lightsStateVersion=ct,z.needsLights&&(wt.ambientLightColor.value=F.state.ambient,wt.lightProbe.value=F.state.probe,wt.directionalLights.value=F.state.directional,wt.directionalLightShadows.value=F.state.directionalShadow,wt.spotLights.value=F.state.spot,wt.spotLightShadows.value=F.state.spotShadow,wt.rectAreaLights.value=F.state.rectArea,wt.ltc_1.value=F.state.rectAreaLTC1,wt.ltc_2.value=F.state.rectAreaLTC2,wt.pointLights.value=F.state.point,wt.pointLightShadows.value=F.state.pointShadow,wt.hemisphereLights.value=F.state.hemi,wt.directionalShadowMap.value=F.state.directionalShadowMap,wt.directionalShadowMatrix.value=F.state.directionalShadowMatrix,wt.spotShadowMap.value=F.state.spotShadowMap,wt.spotLightMatrix.value=F.state.spotLightMatrix,wt.spotLightMap.value=F.state.spotLightMap,wt.pointShadowMap.value=F.state.pointShadowMap,wt.pointShadowMatrix.value=F.state.pointShadowMatrix),z.currentProgram=Ut,z.uniformsList=null,Ut}function Bu(A){if(A.uniformsList===null){let k=A.currentProgram.getUniforms();A.uniformsList=ar.seqWithValue(k.seq,A.uniforms)}return A.uniformsList}function Hu(A,k){let H=At.get(A);H.outputColorSpace=k.outputColorSpace,H.batching=k.batching,H.batchingColor=k.batchingColor,H.instancing=k.instancing,H.instancingColor=k.instancingColor,H.instancingMorph=k.instancingMorph,H.skinning=k.skinning,H.morphTargets=k.morphTargets,H.morphNormals=k.morphNormals,H.morphColors=k.morphColors,H.morphTargetsCount=k.morphTargetsCount,H.numClippingPlanes=k.numClippingPlanes,H.numIntersection=k.numClipIntersection,H.vertexAlphas=k.vertexAlphas,H.vertexTangents=k.vertexTangents,H.toneMapping=k.toneMapping}function Jm(A,k,H,z,F){k.isScene!==!0&&(k=pe),Ht.resetTextureUnits();let Q=k.fog,ct=z.isMeshStandardMaterial?k.environment:null,yt=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:es,ft=(z.isMeshStandardMaterial?P:Te).get(z.envMap||ct),It=z.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Ut=!!H.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),wt=!!H.morphAttributes.position,Wt=!!H.morphAttributes.normal,te=!!H.morphAttributes.color,ge=ui;z.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(ge=v.toneMapping);let ve=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Yt=ve!==void 0?ve.length:0,Ct=At.get(z),Ne=p.state.lights;if(it===!0&&(Mt===!0||A!==M)){let $e=A===M&&z.id===E;vt.setState(z,A,$e)}let Kt=!1;z.version===Ct.__version?(Ct.needsLights&&Ct.lightsStateVersion!==Ne.state.version||Ct.outputColorSpace!==yt||F.isBatchedMesh&&Ct.batching===!1||!F.isBatchedMesh&&Ct.batching===!0||F.isBatchedMesh&&Ct.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Ct.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Ct.instancing===!1||!F.isInstancedMesh&&Ct.instancing===!0||F.isSkinnedMesh&&Ct.skinning===!1||!F.isSkinnedMesh&&Ct.skinning===!0||F.isInstancedMesh&&Ct.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Ct.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Ct.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Ct.instancingMorph===!1&&F.morphTexture!==null||Ct.envMap!==ft||z.fog===!0&&Ct.fog!==Q||Ct.numClippingPlanes!==void 0&&(Ct.numClippingPlanes!==vt.numPlanes||Ct.numIntersection!==vt.numIntersection)||Ct.vertexAlphas!==It||Ct.vertexTangents!==Ut||Ct.morphTargets!==wt||Ct.morphNormals!==Wt||Ct.morphColors!==te||Ct.toneMapping!==ge||Ct.morphTargetsCount!==Yt)&&(Kt=!0):(Kt=!0,Ct.__version=z.version);let Mn=Ct.currentProgram;Kt===!0&&(Mn=Ia(z,k,F));let _s=!1,tn=!1,Er=!1,ue=Mn.getUniforms(),ln=Ct.uniforms;if(xt.useProgram(Mn.program)&&(_s=!0,tn=!0,Er=!0),z.id!==E&&(E=z.id,tn=!0),_s||M!==A){xt.buffers.depth.getReversed()?(ht.copy(A.projectionMatrix),Vf(ht),Gf(ht),ue.setValue(D,"projectionMatrix",ht)):ue.setValue(D,"projectionMatrix",A.projectionMatrix),ue.setValue(D,"viewMatrix",A.matrixWorldInverse);let Ye=ue.map.cameraPosition;Ye!==void 0&&Ye.setValue(D,Zt.setFromMatrixPosition(A.matrixWorld)),ae.logarithmicDepthBuffer&&ue.setValue(D,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&ue.setValue(D,"isOrthographic",A.isOrthographicCamera===!0),M!==A&&(M=A,tn=!0,Er=!0)}if(F.isSkinnedMesh){ue.setOptional(D,F,"bindMatrix"),ue.setOptional(D,F,"bindMatrixInverse");let $e=F.skeleton;$e&&($e.boneTexture===null&&$e.computeBoneTexture(),ue.setValue(D,"boneTexture",$e.boneTexture,Ht))}F.isBatchedMesh&&(ue.setOptional(D,F,"batchingTexture"),ue.setValue(D,"batchingTexture",F._matricesTexture,Ht),ue.setOptional(D,F,"batchingIdTexture"),ue.setValue(D,"batchingIdTexture",F._indirectTexture,Ht),ue.setOptional(D,F,"batchingColorTexture"),F._colorsTexture!==null&&ue.setValue(D,"batchingColorTexture",F._colorsTexture,Ht));let cn=H.morphAttributes;if((cn.position!==void 0||cn.normal!==void 0||cn.color!==void 0)&&dt.update(F,H,Mn),(tn||Ct.receiveShadow!==F.receiveShadow)&&(Ct.receiveShadow=F.receiveShadow,ue.setValue(D,"receiveShadow",F.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(ln.envMap.value=ft,ln.flipEnvMap.value=ft.isCubeTexture&&ft.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&k.environment!==null&&(ln.envMapIntensity.value=k.environmentIntensity),tn&&(ue.setValue(D,"toneMappingExposure",v.toneMappingExposure),Ct.needsLights&&Km(ln,Er),Q&&z.fog===!0&&$.refreshFogUniforms(ln,Q),$.refreshMaterialUniforms(ln,z,G,tt,p.state.transmissionRenderTarget[A.id]),ar.upload(D,Bu(Ct),ln,Ht)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(ar.upload(D,Bu(Ct),ln,Ht),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&ue.setValue(D,"center",F.center),ue.setValue(D,"modelViewMatrix",F.modelViewMatrix),ue.setValue(D,"normalMatrix",F.normalMatrix),ue.setValue(D,"modelMatrix",F.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){let $e=z.uniformsGroups;for(let Ye=0,Mc=$e.length;Ye<Mc;Ye++){let Vi=$e[Ye];N.update(Vi,Mn),N.bind(Vi,Mn)}}return Mn}function Km(A,k){A.ambientLightColor.needsUpdate=k,A.lightProbe.needsUpdate=k,A.directionalLights.needsUpdate=k,A.directionalLightShadows.needsUpdate=k,A.pointLights.needsUpdate=k,A.pointLightShadows.needsUpdate=k,A.spotLights.needsUpdate=k,A.spotLightShadows.needsUpdate=k,A.rectAreaLights.needsUpdate=k,A.hemisphereLights.needsUpdate=k}function Qm(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return _},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(A,k,H){let z=At.get(A);z.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),At.get(A.texture).__webglTexture=k,At.get(A.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:H,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,k){let H=At.get(A);H.__webglFramebuffer=k,H.__useDefaultFramebuffer=k===void 0};let tg=D.createFramebuffer();this.setRenderTarget=function(A,k=0,H=0){R=A,_=k,w=H;let z=!0,F=null,Q=!1,ct=!1;if(A){let ft=At.get(A);if(ft.__useDefaultFramebuffer!==void 0)xt.bindFramebuffer(D.FRAMEBUFFER,null),z=!1;else if(ft.__webglFramebuffer===void 0)Ht.setupRenderTarget(A);else if(ft.__hasExternalTextures)Ht.rebindTextures(A,At.get(A.texture).__webglTexture,At.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let wt=A.depthTexture;if(ft.__boundDepthTexture!==wt){if(wt!==null&&At.has(wt)&&(A.width!==wt.image.width||A.height!==wt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(A)}}let It=A.texture;(It.isData3DTexture||It.isDataArrayTexture||It.isCompressedArrayTexture)&&(ct=!0);let Ut=At.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ut[k])?F=Ut[k][H]:F=Ut[k],Q=!0):A.samples>0&&Ht.useMultisampledRTT(A)===!1?F=At.get(A).__webglMultisampledFramebuffer:Array.isArray(Ut)?F=Ut[H]:F=Ut,C.copy(A.viewport),L.copy(A.scissor),I=A.scissorTest}else C.copy(Et).multiplyScalar(G).floor(),L.copy($t).multiplyScalar(G).floor(),I=se;if(H!==0&&(F=tg),xt.bindFramebuffer(D.FRAMEBUFFER,F)&&z&&xt.drawBuffers(A,F),xt.viewport(C),xt.scissor(L),xt.setScissorTest(I),Q){let ft=At.get(A.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+k,ft.__webglTexture,H)}else if(ct){let ft=At.get(A.texture),It=k;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,ft.__webglTexture,H,It)}else if(A!==null&&H!==0){let ft=At.get(A.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,ft.__webglTexture,H)}E=-1},this.readRenderTargetPixels=function(A,k,H,z,F,Q,ct,yt=0){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ft=At.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(ft=ft[ct]),ft){xt.bindFramebuffer(D.FRAMEBUFFER,ft);try{let It=A.textures[yt],Ut=It.format,wt=It.type;if(!ae.textureFormatReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ae.textureTypeReadable(wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=A.width-z&&H>=0&&H<=A.height-F&&(A.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+yt),D.readPixels(k,H,z,F,st.convert(Ut),st.convert(wt),Q))}finally{let It=R!==null?At.get(R).__webglFramebuffer:null;xt.bindFramebuffer(D.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(A,k,H,z,F,Q,ct,yt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ft=At.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(ft=ft[ct]),ft)if(k>=0&&k<=A.width-z&&H>=0&&H<=A.height-F){xt.bindFramebuffer(D.FRAMEBUFFER,ft);let It=A.textures[yt],Ut=It.format,wt=It.type;if(!ae.textureFormatReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ae.textureTypeReadable(wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Wt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Wt),D.bufferData(D.PIXEL_PACK_BUFFER,Q.byteLength,D.STREAM_READ),A.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+yt),D.readPixels(k,H,z,F,st.convert(Ut),st.convert(wt),0);let te=R!==null?At.get(R).__webglFramebuffer:null;xt.bindFramebuffer(D.FRAMEBUFFER,te);let ge=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await zf(D,ge,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Wt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,Q),D.deleteBuffer(Wt),D.deleteSync(ge),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,k=null,H=0){let z=Math.pow(2,-H),F=Math.floor(A.image.width*z),Q=Math.floor(A.image.height*z),ct=k!==null?k.x:0,yt=k!==null?k.y:0;Ht.setTexture2D(A,0),D.copyTexSubImage2D(D.TEXTURE_2D,H,0,0,ct,yt,F,Q),xt.unbindTexture()};let eg=D.createFramebuffer(),ng=D.createFramebuffer();this.copyTextureToTexture=function(A,k,H=null,z=null,F=0,Q=null){Q===null&&(F!==0?(ns("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=F,F=0):Q=0);let ct,yt,ft,It,Ut,wt,Wt,te,ge,ve=A.isCompressedTexture?A.mipmaps[Q]:A.image;if(H!==null)ct=H.max.x-H.min.x,yt=H.max.y-H.min.y,ft=H.isBox3?H.max.z-H.min.z:1,It=H.min.x,Ut=H.min.y,wt=H.isBox3?H.min.z:0;else{let cn=Math.pow(2,-F);ct=Math.floor(ve.width*cn),yt=Math.floor(ve.height*cn),A.isDataArrayTexture?ft=ve.depth:A.isData3DTexture?ft=Math.floor(ve.depth*cn):ft=1,It=0,Ut=0,wt=0}z!==null?(Wt=z.x,te=z.y,ge=z.z):(Wt=0,te=0,ge=0);let Yt=st.convert(k.format),Ct=st.convert(k.type),Ne;k.isData3DTexture?(Ht.setTexture3D(k,0),Ne=D.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Ht.setTexture2DArray(k,0),Ne=D.TEXTURE_2D_ARRAY):(Ht.setTexture2D(k,0),Ne=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,k.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,k.unpackAlignment);let Kt=D.getParameter(D.UNPACK_ROW_LENGTH),Mn=D.getParameter(D.UNPACK_IMAGE_HEIGHT),_s=D.getParameter(D.UNPACK_SKIP_PIXELS),tn=D.getParameter(D.UNPACK_SKIP_ROWS),Er=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,ve.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ve.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,It),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ut),D.pixelStorei(D.UNPACK_SKIP_IMAGES,wt);let ue=A.isDataArrayTexture||A.isData3DTexture,ln=k.isDataArrayTexture||k.isData3DTexture;if(A.isDepthTexture){let cn=At.get(A),$e=At.get(k),Ye=At.get(cn.__renderTarget),Mc=At.get($e.__renderTarget);xt.bindFramebuffer(D.READ_FRAMEBUFFER,Ye.__webglFramebuffer),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,Mc.__webglFramebuffer);for(let Vi=0;Vi<ft;Vi++)ue&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,At.get(A).__webglTexture,F,wt+Vi),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,At.get(k).__webglTexture,Q,ge+Vi)),D.blitFramebuffer(It,Ut,ct,yt,Wt,te,ct,yt,D.DEPTH_BUFFER_BIT,D.NEAREST);xt.bindFramebuffer(D.READ_FRAMEBUFFER,null),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(F!==0||A.isRenderTargetTexture||At.has(A)){let cn=At.get(A),$e=At.get(k);xt.bindFramebuffer(D.READ_FRAMEBUFFER,eg),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,ng);for(let Ye=0;Ye<ft;Ye++)ue?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,cn.__webglTexture,F,wt+Ye):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,cn.__webglTexture,F),ln?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,$e.__webglTexture,Q,ge+Ye):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,$e.__webglTexture,Q),F!==0?D.blitFramebuffer(It,Ut,ct,yt,Wt,te,ct,yt,D.COLOR_BUFFER_BIT,D.NEAREST):ln?D.copyTexSubImage3D(Ne,Q,Wt,te,ge+Ye,It,Ut,ct,yt):D.copyTexSubImage2D(Ne,Q,Wt,te,It,Ut,ct,yt);xt.bindFramebuffer(D.READ_FRAMEBUFFER,null),xt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else ln?A.isDataTexture||A.isData3DTexture?D.texSubImage3D(Ne,Q,Wt,te,ge,ct,yt,ft,Yt,Ct,ve.data):k.isCompressedArrayTexture?D.compressedTexSubImage3D(Ne,Q,Wt,te,ge,ct,yt,ft,Yt,ve.data):D.texSubImage3D(Ne,Q,Wt,te,ge,ct,yt,ft,Yt,Ct,ve):A.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,Q,Wt,te,ct,yt,Yt,Ct,ve.data):A.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,Q,Wt,te,ve.width,ve.height,Yt,ve.data):D.texSubImage2D(D.TEXTURE_2D,Q,Wt,te,ct,yt,Yt,Ct,ve);D.pixelStorei(D.UNPACK_ROW_LENGTH,Kt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Mn),D.pixelStorei(D.UNPACK_SKIP_PIXELS,_s),D.pixelStorei(D.UNPACK_SKIP_ROWS,tn),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Er),Q===0&&k.generateMipmaps&&D.generateMipmap(Ne),xt.unbindTexture()},this.copyTextureToTexture3D=function(A,k,H=null,z=null,F=0){return ns('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,k,H,z,F)},this.initRenderTarget=function(A){At.get(A).__webglFramebuffer===void 0&&Ht.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Ht.setTextureCube(A,0):A.isData3DTexture?Ht.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Ht.setTexture2DArray(A,0):Ht.setTexture2D(A,0),xt.unbindTexture()},this.resetState=function(){_=0,w=0,R=null,xt.reset(),Nt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Dn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=qt._getUnpackColorSpace()}};var Sp={type:"change"},su={type:"start"},Ep={type:"end"},Hl=new li,wp=new He,Z_=Math.cos(70*kh.DEG2RAD),Re=new U,Je=2*Math.PI,ie={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},iu=1e-6,zl=class extends ca{constructor(t,e=null){super(t,e),this.state=ie.NONE,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ui.ROTATE,MIDDLE:Ui.DOLLY,RIGHT:Ui.PAN},this.touches={ONE:Ni.ROTATE,TWO:Ni.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new mn,this._lastTargetPosition=new U,this._quat=new mn().setFromUnitVectors(t.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Ks,this._sphericalDelta=new Ks,this._scale=1,this._panOffset=new U,this._rotateStart=new Tt,this._rotateEnd=new Tt,this._rotateDelta=new Tt,this._panStart=new Tt,this._panEnd=new Tt,this._panDelta=new Tt,this._dollyStart=new Tt,this._dollyEnd=new Tt,this._dollyDelta=new Tt,this._dollyDirection=new U,this._mouse=new Tt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=J_.bind(this),this._onPointerDown=j_.bind(this),this._onPointerUp=K_.bind(this),this._onContextMenu=rb.bind(this),this._onMouseWheel=eb.bind(this),this._onKeyDown=nb.bind(this),this._onTouchStart=ib.bind(this),this._onTouchMove=sb.bind(this),this._onMouseDown=Q_.bind(this),this._onMouseMove=tb.bind(this),this._interceptControlDown=ab.bind(this),this._interceptControlUp=ob.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Sp),this.update(),this.state=ie.NONE}update(t=null){let e=this.object.position;Re.copy(e).sub(this.target),Re.applyQuaternion(this._quat),this._spherical.setFromVector3(Re),this.autoRotate&&this.state===ie.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Je:n>Math.PI&&(n-=Je),s<-Math.PI?s+=Je:s>Math.PI&&(s-=Je),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Re.setFromSpherical(this._spherical),Re.applyQuaternion(this._quatInverse),e.copy(this.target).add(Re),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Re.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new U(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new U(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Re.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Hl.origin.copy(this.object.position),Hl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Hl.direction))<Z_?this.object.lookAt(this.target):(wp.setFromNormalAndCoplanarPoint(this.object.up,this.target),Hl.intersectPlane(wp,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>iu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>iu||this._lastTargetPosition.distanceToSquared(this.target)>iu?(this.dispatchEvent(Sp),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Je/60*this.autoRotateSpeed*t:Je/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Re.setFromMatrixColumn(e,0),Re.multiplyScalar(-t),this._panOffset.add(Re)}_panUp(t,e){this.screenSpacePanning===!0?Re.setFromMatrixColumn(e,1):(Re.setFromMatrixColumn(e,0),Re.crossVectors(this.object.up,Re)),Re.multiplyScalar(t),this._panOffset.add(Re)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Re.copy(s).sub(this.target);let r=Re.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Je*this._rotateDelta.x/e.clientHeight),this._rotateUp(Je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Je*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Je*this._rotateDelta.x/e.clientHeight),this._rotateUp(Je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Tt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function j_(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function J_(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function K_(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Ep),this.state=ie.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Q_(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Ui.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ie.DOLLY;break;case Ui.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ie.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ie.ROTATE}break;case Ui.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ie.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ie.PAN}break;default:this.state=ie.NONE}this.state!==ie.NONE&&this.dispatchEvent(su)}function tb(i){switch(this.state){case ie.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ie.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ie.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function eb(i){this.enabled===!1||this.enableZoom===!1||this.state!==ie.NONE||(i.preventDefault(),this.dispatchEvent(su),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Ep))}function nb(i){this.enabled!==!1&&this._handleKeyDown(i)}function ib(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ni.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=ie.TOUCH_ROTATE;break;case Ni.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=ie.TOUCH_PAN;break;default:this.state=ie.NONE}break;case 2:switch(this.touches.TWO){case Ni.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ie.TOUCH_DOLLY_PAN;break;case Ni.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ie.TOUCH_DOLLY_ROTATE;break;default:this.state=ie.NONE}break;default:this.state=ie.NONE}this.state!==ie.NONE&&this.dispatchEvent(su)}function sb(i){switch(this._trackPointer(i),this.state){case ie.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ie.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ie.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ie.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ie.NONE}}function rb(i){this.enabled!==!1&&i.preventDefault()}function ab(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function ob(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Tp=[[.95,.3,.3],[1,.55,.15],[1,.85,.1],[.25,.9,.45]],Vl=class i{constructor(t){this.host=t;this.renderer=new Ol({antialias:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),t.appendChild(this.renderer.domElement),this.scene.background=new Gt(329485),this.camera.position.set(0,3,8),this.controls=new zl(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.target.set(0,1,0),this.controls.zoomToCursor=!0,this.controls.screenSpacePanning=!0,this.controls.keyPanSpeed=20;let e=this.renderer.domElement;e.tabIndex=0,e.style.outline="none",e.addEventListener("pointerdown",()=>e.focus({preventScroll:!0})),e.addEventListener("contextmenu",h=>h.preventDefault()),e.addEventListener("dblclick",h=>this.focusAt(h));let n=null;e.addEventListener("pointerdown",h=>{n=h.button===0?{x:h.clientX,y:h.clientY}:null}),e.addEventListener("pointerup",h=>{n&&Math.hypot(h.clientX-n.x,h.clientY-n.y)<5&&this.onClick?.(h.clientX,h.clientY),n=null}),this.controls.listenToKeyEvents(e);let s=new Map,r=!1;t.addEventListener("pointerdown",h=>{if(h.target===e){if(r)s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s);else{if(!this.onDragStart?.(h))return;r=!0,s.clear(),s.set(h.pointerId,{x:h.clientX,y:h.clientY})}try{e.setPointerCapture(h.pointerId)}catch{}e.focus({preventScroll:!0}),h.stopPropagation(),h.preventDefault()}},!0),e.addEventListener("pointermove",h=>{!r||!s.has(h.pointerId)||(s.set(h.pointerId,{x:h.clientX,y:h.clientY}),this.onDragMove?.(h,s))});let a=h=>{!r||!s.has(h.pointerId)||(s.delete(h.pointerId),s.size||(r=!1,this.onDragEnd?.()))};e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a);let o=new oa(40,40,1844536,1120295);this.scene.add(o,this.rings);let l=new De(new ss(.08,.25,12),new Rn({color:3900150}));l.rotation.x=Math.PI/2,l.position.set(0,.02,2);let c=new is(new ye().setFromPoints([new U(0,.02,.3),new U(0,.02,1.9)]),new ra({color:3900150,dashSize:.1,gapSize:.08}));c.computeLineDistances(),this.frontMarker.add(l,c),this.scene.add(this.frontMarker),new ResizeObserver(()=>this.resize()).observe(t),this.resize()}renderer;scene=new Kr;camera=new Be(45,1,.05,500);controls;area;leds;halo;ledColors;scanLevel=.15;glow=1.6;unlitLevel=.012;maxPx={value:16};detailLevel=3;rings=new fn;framed=!1;front=0;frontMarker=new fn;ledPos;arrow;camMesh;ghosts;markers=[];points=[];focus=null;onClick;onDragStart;onDragMove;onDragEnd;resize(){let t=this.host.clientWidth,e=this.host.clientHeight;!t||!e||(this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}setArea(t,e){this.area&&(this.scene.remove(this.area),this.area.geometry.dispose());let n=new ye;n.setAttribute("position",new Ee(t,3)),n.setAttribute("color",new Ee(e,3,!0));let s=new ci({size:.02,vertexColors:!0,color:9081504,transparent:!0,opacity:this.scanLevel,depthWrite:!1});this.area=new Li(n,s),this.area.visible=this.scanLevel>.001&&!this.focus,this.scene.add(this.area),!this.framed&&t.length&&this.frame(t)}setLEDs(t){this.leds&&(this.scene.remove(this.leds),this.leds.geometry.dispose()),this.halo&&this.scene.remove(this.halo);let e=new Float32Array(t.length*3);t.forEach((r,a)=>{e[a*3]=r.x,e[a*3+1]=r.y,e[a*3+2]=r.z});let n=new ye;n.setAttribute("position",new Ee(e,3)),this.ledColors=new Ee(new Float32Array(t.length*3),3),this.ledColors.setUsage(Dh),n.setAttribute("color",this.ledColors);let s=this.capped(new ci({size:.1,map:Ap(),vertexColors:!0,transparent:!0,blending:Qs,depthWrite:!1}),1);this.leds=new Li(n,s),this.halo=new Li(n,this.capped(new ci({size:.45,map:Ap(),vertexColors:!0,transparent:!0,opacity:.3,blending:Qs,depthWrite:!1}),1.5)),this.scene.add(this.halo,this.leds),this.ledPos=e,this.points=t,this.focus&&this.applyFocus(this.focus.plant),!this.framed&&t.length&&this.frame(e)}setFocus(t){t?this.applyFocus(t):this.focus&&(this.focus=null,this.leds&&(this.leds.material.size=.1),this.halo&&(this.halo.visible=!0),this.rings.visible=this.frontMarker.visible=!0,this.ghosts&&(this.ghosts.visible=!0),this.setScanLevel(this.scanLevel),this.camera.near=.05,this.camera.updateProjectionMatrix())}get focusedPlant(){return this.focus?.plant??null}applyFocus(t){let e=new Set;this.points.forEach((l,c)=>{l.plant===t&&e.add(c)});let n=[...e].map(l=>this.points[l]),s=Math.max(1,Math.floor(n.length/400)),r=[];for(let l=0;l<n.length;l+=s){let c=1/0;for(let h=0;h<n.length;h++){if(l===h)continue;let u=Math.hypot(n[l].x-n[h].x,n[l].y-n[h].y,n[l].z-n[h].z);u>1e-4&&u<c&&(c=u)}c<1/0&&r.push(c)}r.sort((l,c)=>l-c);let a=r.length?r[r.length>>1]:.05,o=Math.min(Math.max(a*.6,.003),.1);this.focus={plant:t,slots:e,size:o},this.leds&&(this.leds.material.size=o),this.halo&&(this.halo.visible=!1),this.rings.visible=this.frontMarker.visible=!1,this.ghosts&&(this.ghosts.visible=!1),this.area&&(this.area.visible=!1),this.camera.near=.005,this.camera.updateProjectionMatrix()}get detail(){return this.detailLevel}set detail(t){this.detailLevel=Math.min(10,Math.max(1,t)),this.maxPx.value=48/this.detailLevel*this.renderer.getPixelRatio()}capped(t,e){return t.onBeforeCompile=n=>{n.uniforms.maxPx=this.maxPx,n.uniforms.capK={value:e},n.vertexShader=`uniform float maxPx;
uniform float capK;
`+n.vertexShader.replace("#include <worldpos_vertex>",`gl_PointSize = min(gl_PointSize, maxPx * capK);
#include <worldpos_vertex>`)},t.customProgramCacheKey=()=>"capped"+e,t}setColors(t){if(!this.ledColors)return;let e=this.ledColors.array;if(this.focus){e.fill(0);for(let n of this.focus.slots)e.set(Tp[this.points[n].q??3]??Tp[3],n*3);this.ledColors.needsUpdate=!0;return}for(let n=0;n<e.length;n+=3){let s=t[n]/255,r=t[n+1]/255,a=t[n+2]/255,o=Math.max(s,r,a),l=o>0?Math.min(1,Math.pow(o,.6)*this.glow)/o:0;e[n]=this.unlitLevel+s*l,e[n+1]=this.unlitLevel+r*l,e[n+2]=this.unlitLevel+a*l}this.ledColors.needsUpdate=!0}setScanLevel(t){this.scanLevel=t,this.area&&(this.area.material.opacity=t,this.area.visible=t>.001&&!this.focus)}setPlantRings(t){this.rings.clear();for(let e of t){let n=new sa(Math.max(e.r,.05),Math.max(e.r,.05)+.02,48),s=new De(n,new Rn({color:e.color,side:gn,transparent:!0,opacity:.6}));s.rotation.x=-Math.PI/2,s.position.set(e.x,e.y+.005,e.z),this.rings.add(s)}}frame(t){let e=Cp(t),n=e.getCenter(new U),s=e.getSize(new U),r=Math.max(s.x,s.y,s.z,2);this.controls.target.copy(n);let a=this.toYard([0,0,1]);this.camera.position.set(n.x+a.x*r*1.4,n.y+r*.45,n.z+a.z*r*1.4),this.frontMarker.position.set(n.x,0,n.z),this.framed=!0}setGhosts(t){if(this.ghosts&&(this.scene.remove(this.ghosts),this.ghosts.geometry.dispose(),this.ghosts=void 0),!t.length)return;let e=new ye;e.setAttribute("position",new Ee(t,3)),this.ghosts=new Li(e,new ci({size:.05,color:6583435,transparent:!0,opacity:.7,depthWrite:!1})),this.ghosts.visible=!this.focus,this.scene.add(this.ghosts)}setFront(t){this.front=t,this.frontMarker.rotation.y=t*Math.PI/180}toYard(t){let e=this.front*Math.PI/180,n=Math.cos(e),s=Math.sin(e);return new U(t[0]*n+t[2]*s,t[1],-t[0]*s+t[2]*n)}resetView(){this.ledPos?.length?this.frame(this.ledPos):(this.controls.target.set(0,1,0),this.camera.position.set(0,3,8))}rayAt(t,e){let n=this.renderer.domElement.getBoundingClientRect(),s=new Tt((t-n.left)/n.width*2-1,-((e-n.top)/n.height)*2+1),r=new Js;return r.setFromCamera(s,this.camera),r.ray}groundAt(t,e,n){let s=this.rayAt(t,e),r=new U;return s.intersectPlane(new He(new U(0,1,0),-n),r)?r.distanceTo(this.camera.position)>300?null:r:null}uprightAt(t,e,n){let s=n.clone().sub(this.camera.position),r=new U(s.x,0,s.z);r.lengthSq()<1e-8&&r.copy(s),r.normalize();let a=new U;return this.rayAt(t,e).intersectPlane(new He().setFromNormalAndCoplanarPoint(r,n),a)?a:null}focusAt(t){let e=this.renderer.domElement.getBoundingClientRect(),n=new Tt((t.clientX-e.left)/e.width*2-1,-((t.clientY-e.top)/e.height)*2+1),s=new Js;s.setFromCamera(n,this.camera),s.params.Points={threshold:this.focus?this.focus.size:.06};let r=[this.leds,this.area].filter(l=>!!l&&l.visible),a=s.intersectObjects(r,!1)[0]?.point;if(!a){let l=new U;s.ray.intersectPlane(new He(new U(0,1,0),0),l)&&(a=l)}if(!a)return;let o=a.clone().sub(this.controls.target);this.controls.target.add(o),this.camera.position.add(o)}ledBounds(){let t=Cp(this.ledPos),e=t.getCenter(new U),n=t.getSize(new U);return{c:e,half:Math.max(n.x,n.y,n.z,1)/2}}static cameraAxes(t){let e=Math.abs(t.y)>.9521484375?new U(0,0,-1):new U(0,1,0),n=t.clone().cross(e).normalize(),s=n.clone().cross(t).normalize();return{right:n,up:s}}setDirArrow(t,e=!1){if(this.arrow&&(this.scene.remove(this.arrow),this.arrow.traverse(c=>{let h=c;h.geometry?.dispose(),h.material?.dispose()}),this.arrow=void 0),!t||!this.ledPos?.length)return;let n=new U(t[0],t[1],t[2]);if(n.lengthSq()<1e-6)return;n.normalize();let s=this.toYard([n.x,n.y,n.z]),{c:r,half:a}=this.ledBounds(),o=new fn,l=c=>(c.depthTest=!1,c.transparent=!0,c);if(e){let c=i.cameraAxes(n),h=this.toYard([c.right.x,c.right.y,c.right.z]),u=this.toYard([c.up.x,c.up.y,c.up.z]),d=r.clone().addScaledVector(s,-this.viewDistance(a)),f=(w,R)=>r.clone().addScaledVector(h,w*a).addScaledVector(u,R*a),g=[f(-1,-1),f(1,-1),f(1,1),f(-1,1)],y=[g[0],g[1],g[1],g[2],g[2],g[3],g[3],g[0]],m=l(new On({color:3718648,opacity:.9}));o.add(new Pi(new ye().setFromPoints(y),m));let p=g.flatMap(w=>[d,w]);o.add(new Pi(new ye().setFromPoints(p),l(new On({color:3718648,opacity:.35}))));let b=r.clone().addScaledVector(u,a);o.add(new Pi(new ye().setFromPoints([b,b.clone().addScaledVector(u,a*.15)]),m));let x=a*.07,v=new De(new Ri(x*1.6,x,x),l(new Rn({color:3718648}))),T=new De(new ss(x*.45,x*.8,16),l(new Rn({color:8246268})));T.position.set(0,0,-x*.8),T.rotation.x=-Math.PI/2;let _=new fn;_.add(v,T),_.position.copy(d),_.matrixAutoUpdate=!0,_.lookAt(r),_.rotateY(Math.PI),o.add(_),_.userData.size=x,this.camMesh=_}else{let c=a*1.2,h=new la(s,r.clone().addScaledVector(s,-c/2),c,16436245,c*.2,c*.09);l(h.line.material),l(h.cone.material),o.add(h)}o.renderOrder=10,o.traverse(c=>{c.renderOrder=10}),this.arrow=o,this.scene.add(o)}lookAlong(t){if(!this.ledPos?.length)return;let e=this.toYard(t).normalize(),{c:n,half:s}=this.ledBounds();Math.abs(e.y)>.999&&e.add(this.toYard([0,0,e.y>0?.002:-.002])).normalize();let r=this.viewDistance(s);this.controls.target.copy(n),this.camera.position.copy(n).addScaledVector(e,-r),this.controls.update()}flight;frameOn(t,e){if(!t.length)return;t=Rp(t.flat());let n=new Cn;for(let f of t)n.expandByPoint(new U(f[0],f[1],f[2]));let s=n.getCenter(new U),r=new U(e[0],Math.tan(15*Math.PI/180),e[1]).normalize(),a=r.clone().negate(),o=new U().crossVectors(a,new U(0,1,0)).normalize(),l=new U().crossVectors(o,a),c=Math.tan(this.camera.fov*Math.PI/360),h=c*this.camera.aspect,u=.3,d=new U;for(let f of t){d.set(f[0],f[1],f[2]).sub(s);let g=d.dot(a);u=Math.max(u,Math.abs(d.dot(o))/h-g,Math.abs(d.dot(l))/c-g)}u*=1.12,this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:s.clone().addScaledVector(r,u),toTarget:s}}saveView(){return{pos:this.camera.position.clone(),target:this.controls.target.clone()}}flyTo(t){this.flight={t0:performance.now(),fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone(),toPos:t.pos.clone(),toTarget:t.target.clone()}}nearest(t,e,n,s=16){let r=this.renderer.domElement.getBoundingClientRect(),a=new U,o=-1,l=1/0;return t.forEach((c,h)=>{if(a.set(c[0],c[1],c[2]).project(this.camera),a.z>1)return;let u=r.left+(a.x+1)/2*r.width,d=r.top+(1-a.y)/2*r.height,f=Math.hypot(u-e,d-n);if(f>s)return;let g=f+a.z*4;g<l&&(l=g,o=h)}),o}setMarker(t,e=0){let n=this.markers[e];if(!n){let s=document.createElement("canvas");s.width=s.height=64;let r=s.getContext("2d");r.strokeStyle=e===0?"#ffd60a":"#22d3ee",r.lineWidth=6,r.beginPath(),r.arc(32,32,26,0,Math.PI*2),r.stroke();let a=new Zs({map:new js(s),depthTest:!1,sizeAttenuation:!1,transparent:!0});n=this.markers[e]=new ta(a),n.scale.set(.045,.045,1),n.renderOrder=10}t?(n.position.set(t[0],t[1],t[2]),n.parent||this.scene.add(n)):this.scene.remove(n)}viewAxes(){let t=this.controls.target.clone().sub(this.camera.position),e=t.x,n=t.z;if(Math.hypot(e,n)<1e-6){let a=new U(0,1,0).applyQuaternion(this.camera.quaternion);e=a.x,n=a.z}let r=Math.hypot(e,n)||1;return e/=r,n/=r,{right:[-n,e],toward:[-e,-n]}}viewDistance(t){return t/Math.tan(this.camera.fov*Math.PI/360)*1.25}render(){if(this.flight){let t=this.flight,e=Math.min(1,(performance.now()-t.t0)/600),n=e*e*(3-2*e);this.camera.position.lerpVectors(t.fromPos,t.toPos,n),this.controls.target.lerpVectors(t.fromTarget,t.toTarget,n),e>=1&&(this.flight=void 0)}this.controls.update(),this.camMesh?.parent&&(this.camMesh.visible=this.camera.position.distanceTo(this.camMesh.position)>this.camMesh.userData.size*6),this.renderer.render(this.scene,this.camera)}};function Ap(){let i=document.createElement("canvas");i.width=i.height=64;let t=i.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.25,"rgba(255,255,255,0.8)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64);let n=new js(i);return n.colorSpace=qe,n}function Rp(i){let t=Math.floor(i.length/3),e=Math.max(1,Math.floor(t/2e4)),n=[];for(let c=0;c<t;c+=e)n.push([i[c*3],i[c*3+1],i[c*3+2]]);if(n.length<8)return n;let s=c=>{let h=c.slice().sort((u,d)=>u-d);return h[h.length>>1]},r=[0,1,2].map(c=>s(n.map(h=>h[c]))),a=n.map(c=>Math.hypot(c[0]-r[0],c[1]-r[1],c[2]-r[2])),o=Math.max(s(a)*4,1),l=n.filter((c,h)=>a[h]<=o);return l.length>=n.length*.8?l:n}function Cp(i){let t=new Cn;for(let e of Rp(i))t.expandByPoint(new U(e[0],e[1],e[2]));return t}var lb=200,ru=200,cb=201,lr=202,va=i=>i>=lb&&i<=209;function Pp(i,t,e,n,s,r){let a=Date.UTC(i,t-1,e,n,s),o=a;for(let l=0;l<2;l++){let c;try{c=new Intl.DateTimeFormat("en-US",{timeZone:r,year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(o)}catch{return a}let h=d=>Number(c.find(f=>f.type===d)?.value??0),u=Date.UTC(h("year"),h("month")-1,h("day"),h("hour")%24,h("minute"));o+=a-u}return o}function au(i,t){let e=Number(new Intl.DateTimeFormat("en-US",{timeZone:t,year:"numeric"}).format(i)),n=Pp(e,12,25,0,0,t);return i>=n+864e5?Pp(e+1,12,25,0,0,t):n}function hb(i,t,e){let{during:n,after:s}=Lp(e),r=i-t;if(r<=0)return s||"MERRY CHRISTMAS";let a=Math.floor(r/1e3),o=Math.floor(a/86400),l=Math.floor((a+86399)/86400),c=/%[hms]/.test(n)?o:l,h=d=>String(d).padStart(2,"0"),u=`${h(Math.floor(a/3600)%24)}:${h(Math.floor(a/60)%60)}:${h(a%60)}`;return n?n.replace(/%(.)/g,(d,f)=>f==="d"?String(c):f==="D"?o?`${l} day${l===1?"":"s"}`:u:f==="h"?String(Math.floor(a/3600)%24):f==="m"?h(Math.floor(a/60)%60):f==="s"?h(a%60):f==="t"?u:f==="%"?"%":d):o?`${l} DAY${l===1?"":"S"}`:u}function Lp(i){let t=i??"",e=t.indexOf(`
`);return e>=0?{during:t.slice(0,e),after:t.slice(e+1)}:t.includes("%")?{during:t,after:""}:{during:"",after:t}}var Ip="";function Dp(i){let t=i??"";return t.startsWith(Ip)?{font:1,body:t.slice(1)}:{font:0,body:t}}var ub=(i,t)=>i===1?Ip+t:t;function cr(i,t){let{font:e,body:n}=Dp(i);return{font:e,...t?Lp(n):{during:"",after:n}}}var hr=(i,t,e,n)=>ub(i,n?db(t,e):e),db=(i,t)=>i?`${i}
${t}`:t,Up={w:[4,3,4,6,6,6,6,4,4,4,5,6,4,6,3,5,6,7,6,6,7,6,6,6,6,6,3,4,5,5,5,6,7,7,6,6,6,6,6,6,7,5,6,7,6,6,7,6,6,6,7,6,6,7,7,7,7,7,6,4,5,4,6,7,4,7,6,6,7,6,6,7,6,7,5,7,7,6,6,6,6,7,7,7,7,7,6,7,7,7,6,5,2,5,6],c:[0,0,0,0,188,188,0,28,0,28,0,72,510,72,510,72,0,204,222,411,250,118,0,78,42,254,168,228,0,232,188,244,228,160,0,8,6,2,0,120,252,258,0,258,252,120,0,20,12,14,20,0,16,16,124,16,16,0,512,384,128,0,16,16,16,16,16,0,128,128,0,384,96,24,6,0,124,254,130,254,124,0,132,132,254,254,128,128,0,196,230,178,222,204,0,68,214,146,254,108,0,48,56,36,254,254,32,0,222,158,138,250,114,0,124,254,146,246,100,0,6,198,242,62,14,0,108,254,146,254,108,0,76,222,146,254,124,0,144,144,0,512,400,144,0,16,56,108,68,0,40,40,40,40,0,68,108,56,16,0,8,164,180,28,8,0,252,390,306,330,124,64,0,228,252,44,252,224,128,0,252,252,148,252,104,0,120,252,132,204,76,0,252,252,132,252,120,0,252,252,148,212,196,0,252,252,148,20,4,0,120,252,164,236,232,0,252,252,16,252,252,132,0,132,252,252,132,0,224,132,252,124,4,0,252,252,176,108,196,128,0,252,252,132,192,192,0,252,56,224,56,252,0,252,252,24,100,252,4,0,120,252,132,252,120,0,252,252,164,60,24,0,120,252,132,508,376,0,252,252,164,124,216,128,0,216,156,180,244,108,0,132,252,252,132,12,0,124,252,128,252,124,4,0,12,124,224,124,12,4,0,60,224,124,224,60,4,0,132,204,120,120,204,132,0,12,156,240,240,156,12,0,204,236,180,220,204,0,510,510,258,0,6,24,96,384,0,258,510,510,0,8,12,6,12,8,0,512,512,512,512,512,512,0,2,6,8,0,208,248,168,248,240,128,0,254,254,136,248,112,0,112,248,136,216,80,0,112,248,138,254,254,128,0,112,248,168,184,176,0,136,252,254,138,138,0,624,760,648,1008,504,8,0,254,254,8,248,240,0,136,136,250,250,128,128,0,520,520,1018,506,0,254,254,112,216,136,128,0,130,130,254,254,128,128,0,248,24,248,24,240,0,248,240,8,248,240,0,112,248,136,248,112,0,1016,1016,648,248,112,0,112,248,648,1008,1016,520,0,136,248,240,152,8,24,0,144,184,184,232,232,64,0,8,126,254,136,200,64,0,120,248,128,248,248,128,0,24,120,224,120,24,0,56,224,120,224,120,8,0,136,216,120,240,216,136,0,568,1016,384,248,56,8,0,216,232,184,216,200,0,16,252,494,258,0,508,0,258,494,252,16,0,16,8,24,16,8,0]},Np=[];{let i=0;for(let t of Up.w)Np.push(i),i+=t}var kp={w:[3,2,4,6,6,6,6,3,4,4,6,6,3,6,3,6,6,4,6,6,6,6,6,6,6,6,3,3,5,6,5,6,6,6,6,6,6,6,6,6,6,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,6,4,6,6,4,6,6,6,6,6,6,6,6,4,5,5,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,2,4,6],c:[0,0,0,0,190,0,6,0,6,0,40,254,40,254,40,0,72,84,254,84,36,0,70,38,16,200,196,0,108,146,170,68,160,0,10,6,0,56,68,130,0,130,68,56,0,40,16,124,16,40,0,16,16,124,16,16,0,160,96,0,16,16,16,16,16,0,192,192,0,64,32,16,8,4,0,124,162,146,138,124,0,132,254,128,0,132,194,162,146,140,0,66,130,138,150,98,0,48,40,36,254,32,0,78,138,138,138,114,0,120,148,146,146,96,0,2,226,18,10,6,0,108,146,146,146,108,0,12,146,146,82,60,0,108,108,0,172,108,0,16,40,68,130,0,40,40,40,40,40,0,130,68,40,16,0,4,2,162,18,12,0,100,146,242,130,124,0,252,34,34,34,252,0,254,146,146,146,108,0,124,130,130,130,68,0,254,130,130,68,56,0,254,146,146,146,130,0,254,18,18,18,2,0,124,130,146,146,244,0,254,16,16,16,254,0,130,254,130,0,64,128,130,126,2,0,254,16,40,68,130,0,254,128,128,128,128,0,254,4,24,4,254,0,254,8,16,32,254,0,124,130,130,130,124,0,254,18,18,18,12,0,124,130,162,66,188,0,254,18,50,82,140,0,140,146,146,146,98,0,2,2,254,2,2,0,126,128,128,128,126,0,62,64,128,64,62,0,126,128,112,128,126,0,198,40,16,40,198,0,14,16,224,16,14,0,194,162,146,138,134,0,254,130,130,0,4,8,16,32,64,0,130,130,254,0,8,4,2,4,8,0,128,128,128,128,128,0,2,4,8,0,64,168,168,168,240,0,254,144,136,136,112,0,112,136,136,136,64,0,112,136,136,144,254,0,112,168,168,168,48,0,16,252,18,2,4,0,24,164,164,164,124,0,254,16,8,8,240,0,136,250,128,0,64,128,136,122,0,254,32,80,136,0,130,254,128,0,248,8,48,8,240,0,248,16,8,8,240,0,112,136,136,136,112,0,248,40,40,40,16,0,16,40,40,48,248,0,248,16,8,8,16,0,144,168,168,168,64,0,8,126,136,128,64,0,120,128,128,64,248,0,56,64,128,64,56,0,120,128,96,128,120,0,136,80,32,80,136,0,24,160,160,160,120,0,136,200,168,152,136,0,16,108,130,0,254,0,130,108,16,0,32,16,16,32,16]},Fp=[];{let i=0;for(let t of kp.w)Fp.push(i),i+=t}var fb=8,Gl=new Map;function pb(i,t=0){let e=t+i,n=Gl.get(e);if(n)return n;let s=t?kp:Up,r=t?Fp:Np,a=[];for(let o of i){let l=o.charCodeAt(0),c=l>=32&&l<=126?l-32:31;for(let h=0;h<s.w[c];h++)a.push(s.c[r[c]+h])}for(let o=0;o<8;o++)a.push(0);return n=Uint16Array.from(a),Gl.size>50&&Gl.clear(),Gl.set(e,n),n}function mb(i,t,e,n){let s=i===0?[t,e]:un[i]?.colors??[16777215],r=(n&255)*s.length/256,a=Math.floor(r),o=r-a,l=s[a%s.length],c=s[(a+1)%s.length],h=u=>Math.round((l>>u&255)*(1-o)+(c>>u&255)*o);return h(16)<<16|h(8)<<8|h(0)}function Op(i,t,e,n,s,r){if(s.fill(0,0,n*3),!n)return;let a=1/0,o=-1/0,l=1/0,c=-1/0;for(let f=0;f<n;f++){let g=e[f*2],y=e[f*2+1];g<a&&(a=g),g>o&&(o=g),y<l&&(l=y),y>c&&(c=y)}let h=.25+i.scl/255*1.5,u=i.rate*1e3/16777216,d=(f,g)=>{s[f*3]=g>>16&255,s[f*3+1]=g>>8&255,s[f*3+2]=g&255};if(i.fx===ru||i.fx===lr){let{font:f,body:g}=Dp(i.text),y=g.length?g:"Merry Christmas";if(i.fx===lr){let C=i.now??Date.now();y=hb(i.target??au(C,i.timeZone??"UTC"),C,g)}let m=pb(y,f),p=0;for(let C of m)p|=C;let b=2;if(p&255)for(b=0;!(p>>b&1);)b++;let x=(b+7)/2,v=c-l;v<(o-a)/50&&(v=Math.max(o-a,.001)/6);let T=v/(fb-1)*h,_=(l+c)/2,w=t/1e3*u*24,R=m.length-8-1,E=i.fx===lr&&R*T<=o-a+T,M=(a+o)/2;for(let C=0;C<n;C++){let L=Math.round(x-(e[C*2+1]-_)/T);if(L<0||L>9)continue;let I;if(E){if(I=Math.floor((e[C*2]-M)/T+R/2+.5),I<0||I>=R)continue}else I=Math.floor((e[C*2]-a)/T+.5+w)%m.length,I<0&&(I+=m.length);m[I]>>L&1&&d(C,i.pal===0?i.c1:mb(i.pal,i.c1,i.c2,I*5+t/40))}return}if(i.fx===cb){if(!r||!r.count)return;let f=Math.min(r.count-1,Math.max(0,Math.floor((i.mediaFrom??0)*r.fps))),g=Math.max(f+1,Math.min(r.count,i.mediaTo!=null?Math.ceil(i.mediaTo*r.fps):r.count)),m=(f+Math.floor(Math.max(0,t)/1e3*r.fps)%(g-f))*r.w*r.h*3,p=Math.max(o-a,.001),b=Math.max(c-l,.001),x=Math.min(r.w/p,r.h/b)/h,v=(a+o)/2,T=(l+c)/2;for(let _=0;_<n;_++){let w=Math.floor(r.w/2+(e[_*2]-v)*x),R=Math.floor(r.h/2-(e[_*2+1]-T)*x);if(w<0||R<0||w>=r.w||R>=r.h)continue;let E=m+(R*r.w+w)*3;s[_*3]=r.data[E],s[_*3+1]=r.data[E+1],s[_*3+2]=r.data[E+2]}}}function Bp(i){let t=new DataView(i);if(i.byteLength<20||t.getUint32(0,!0)!==827739220)return null;let e=t.getUint32(4,!0),n=t.getUint32(8,!0),s=t.getUint32(12,!0)/100,r=t.getUint32(16,!0);return i.byteLength<20+e*n*3*r?null:{w:e,h:n,fps:s,count:r,data:new Uint8Array(i,20,e*n*3*r)}}var $l=8,Wl=[{id:"easeIn",name:"Ease in",points:[[0,0],[.25,1],[1,1]]},{id:"easeOut",name:"Ease out",points:[[0,1],[.75,1],[1,0]]},{id:"easeInOut",name:"Ease in and out",points:[[0,0],[.2,1],[.8,1],[1,0]]},{id:"swell",name:"Swell",points:[[0,0],[.5,1],[1,0]]},{id:"rise",name:"Rise",points:[[0,0],[1,1]]},{id:"decay",name:"Decay",points:[[0,1],[1,0]]},{id:"dip",name:"Dip",points:[[0,1],[.5,.15],[1,1]]}];function dr(i,t){if(!i.length)return 1;if(t<=i[0][0])return i[0][1];for(let e=0;e+1<i.length;e++){let[n,s]=i[e],[r,a]=i[e+1];if(t>r)continue;if(r<=n)return a;let o=(t-n)/(r-n);return o=o*o*(3-2*o),s+(a-s)*o}return i[i.length-1][1]}function ou(i){let t=n=>Math.min(1,Math.max(0,Number.isFinite(n)?n:0)),e=i.points.map(([n,s])=>[t(n),t(s)]).sort((n,s)=>n[0]-s[0]).slice(0,$l);return{preset:i.preset??"custom",span:i.span==="cycle"?"cycle":"clip",points:e.length?e:[[0,1],[1,1]]}}var zp=i=>Math.min(200,Math.max(0,i.volume??100))/100;function fs(i){let t=Math.min(Math.max(0,i.trimStart??0),Math.max(0,i.duration-.5)),e=Math.max(t+.5,Math.min(i.duration,i.trimEnd??i.duration));return{start:t,end:e,length:e-t}}var Pe=()=>{let i=crypto.getRandomValues(new Uint8Array(16));i[6]=i[6]&15|64,i[8]=i[8]&63|128;let t=[...i].map(e=>e.toString(16).padStart(2,"0")).join("").toUpperCase();return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`},lu=()=>({id:Pe(),targets:[],together:!1,muted:!1,clips:[]});var fr=(i,t,e)=>({fx:1,pal:2,bri:255,scl:128,c1:16711680,c2:40960,beats:4,seconds:2,dirYaw:null,dirPitch:null,text:null,media:null,target:null,curve:null,...e,id:Pe(),start:i,duration:t});function Vp(i){return{id:i.id,name:i.name??"Show",audioFile:i.audioFile??null,audioName:i.audioName??null,duration:i.duration??60,bpm:i.bpm??null,beatOffset:i.beatOffset??0,latencyMs:i.latencyMs??0,stream:i.stream??!1,trimStart:i.trimStart??null,trimEnd:i.trimEnd??null,volume:i.volume??null,tracks:(i.tracks??[]).map(t=>({id:t.id??Pe(),targets:t.targets??[],together:t.together??!1,muted:t.muted??!1,clips:(t.clips??[]).map(e=>({...fr(e.start??0,e.duration??1),...e}))}))}}var pr=(i,t)=>i.beats!=null&&t!=null&&t>0?i.beats*60/t:i.seconds,gb=i=>Math.min(Math.max(Math.round(16777216/(Math.max(i,.001)*1e3)),1),65535);function ql(i,t){let e=i.curve;if(!e||e.span<=0)return i.bri;let n=Math.max(0,t-i.p0);return e.mode===2?n%=e.span:n=Math.min(n,e.span),Math.round(i.bri*dr(e.points,n/e.span))}function yb(i,t){if(!i.curve?.points?.length)return null;let e=i.curve.span==="cycle",n=e?Math.round(pr(i,t)*1e3):ur(i.duration);return n<=0?null:{points:ou(i.curve).points,mode:e?2:1,span:n}}var Hp=[0,0,0,2048,-2048,4096,2048],vb=i=>i<0?-Math.round(-i):Math.round(i),ur=i=>Math.max(0,vb(i*1e3)),xb=i=>Cr(i.fx)&&i.dirYaw!=null&&i.dirPitch!=null?hn(i.dirYaw,i.dirPitch):null;function Xl(i,t,e,n,s){let r=new Map;for(let c of i.tracks)c.together&&r.set(c.id,s(c.targets));let a=new Set,o=[...t.map((c,h)=>({zone:e(h),plant:c.id})),{zone:n,plant:null}].filter(c=>!a.has(c.zone)&&!!a.add(c.zone)).sort((c,h)=>c.zone-h.zone),l=[];for(let{zone:c,plant:h}of o){let u=[];if(i.tracks.forEach((f,g)=>{if(!(f.muted||!(f.targets.length===0||h!==null&&f.targets.includes(h))||h===null&&f.targets.length>0))for(let m of f.clips)m.duration>.001&&u.push({prio:g,clip:m,track:f})}),!u.length)continue;let d=[...new Set(u.flatMap(f=>[ur(f.clip.start),ur(f.clip.start+f.clip.duration)]))].sort((f,g)=>f-g);for(let f=0;f+1<d.length;f++){let g=d[f],y=d[f+1];if(y<=g)continue;let m;for(let v of u)ur(v.clip.start)<=g&&ur(v.clip.start+v.clip.duration)>=y&&(!m||v.prio>m.prio||v.prio===m.prio&&v.clip.start>m.clip.start)&&(m=v);if(!m)continue;let p=m.clip,b={zone:c,t0:g,t1:y,p0:ur(p.start),fx:p.fx,pal:p.pal,bri:p.bri,scl:p.scl,rate:gb(pr(p,i.bpm)),c1:p.c1,c2:p.c2,mode:m.track.together?2:1,group:m.track.together?r.get(m.track.id)??Hp:Hp,dir:xb(p),curve:yb(p,i.bpm),...va(p.fx)?{text:p.text??null,media:p.media??null,target:p.target??null,...p.media&&(p.mediaFrom!=null||p.mediaTo!=null)?{mediaFrom:p.mediaFrom??null,mediaTo:p.mediaTo??null}:{}}:{}},x=l[l.length-1];x&&x.zone===c&&x.t1===g&&x.p0===b.p0&&x.fx===b.fx&&x.pal===b.pal&&x.bri===b.bri&&x.scl===b.scl&&x.rate===b.rate&&x.c1===b.c1&&x.c2===b.c2&&x.mode===b.mode&&x.group.join()===b.group.join()&&String(x.dir)===String(b.dir)&&JSON.stringify(x.curve)===JSON.stringify(b.curve)&&x.text===b.text&&x.media===b.media&&x.target===b.target&&x.mediaFrom===b.mediaFrom&&x.mediaTo===b.mediaTo?x.t1=y:l.push(b)}}return l}function mr(i,t){let e=new Map;if(t<0)return e;for(let n of i)n.t0<=t&&t<n.t1&&e.set(n.zone,n);return e}var Yl=i=>i.shows??[];function Gp(i){let t=Math.max(1,Math.floor(i.sampleRate/100)),e=Math.floor(i.length/t),n=new Float32Array(e),s=Array.from({length:i.numberOfChannels},(o,l)=>i.getChannelData(l));for(let o=0;o<e;o++){let l=0;for(let c=o*t;c<(o+1)*t;c++){let h=0;for(let u of s)h+=u[c]*u[c];l+=h/s.length}n[o]=Math.sqrt(l/t)}let r=1e-6;for(let o of n)r=Math.max(r,o);for(let o=0;o<e;o++)n[o]=Math.min(1,n[o]/r);let a=_b(n);return{duration:i.duration,envelope:n,bpm:a?.bpm??null,beatOffset:a?.offset??0}}function _b(i){if(i.length<=100*8)return null;let e=new Float32Array(i.length);for(let b=1;b<i.length;b++)e[b]=Math.max(0,Math.log(1+100*i[b])-Math.log(1+100*i[b-1]));let n=100/2,s=new Float32Array(i.length),r=0;for(let b=0;b<e.length;b++)r+=e[b],b>=n&&(r-=e[b-n]),s[b]=Math.max(0,e[b]-r/Math.min(b+1,n));let a=Math.floor(100*60/180),o=Math.floor(100*60/70),l=new Float64Array(o+2);for(let b=a;b<=o+1;b++){let x=0;for(let T=b;T<s.length;T++)x+=s[T]*s[T-b];let v=100*60/b;l[b]=x*Math.exp(-.5*Math.pow(Math.log2(v/120)/.9,2))}let c=a;for(let b=a;b<=o;b++)l[b]>l[c]&&(c=b);if(l[c]<=0)return null;let h=c,u=l[c-1>=a?c-1:c],d=l[c],f=l[c+1],g=u-2*d+f;g<0&&(h+=.5*(u-f)/g);let y=h,m=0,p=-1;for(let b=-50;b<=50;b++){let x=h+b*.02;for(let v=0;v<Math.ceil(x);v++){let T=0,_=0;for(let w=v;Math.floor(w)<s.length;w+=x)T+=s[Math.floor(w)],_++;T/=Math.max(_,1),T>p&&(p=T,m=v,y=x)}}return{bpm:Math.round(100*60/y*10)/10,offset:m/100}}var Zl=class{ctx=new AudioContext;source;startedAt=0;gain=this.ctx.createGain();buffer;constructor(){let t=this.ctx.createDynamicsCompressor();t.threshold.value=-1,t.knee.value=0,t.ratio.value=20,t.attack.value=.003,t.release.value=.1,this.gain.connect(t).connect(this.ctx.destination)}set volume(t){this.gain.gain.value=t}playing=!1;async load(t){return this.buffer=await this.ctx.decodeAudioData(t),this.buffer}play(t){this.stop(),this.ctx.state==="suspended"&&this.ctx.resume();let e=this.ctx.currentTime+.05;if(this.startedAt=e-t,this.buffer&&t<this.buffer.duration){let n=this.ctx.createBufferSource();n.buffer=this.buffer,n.connect(this.gain),n.start(e,t),this.source=n}this.playing=!0}stop(){try{this.source?.stop()}catch{}this.source?.disconnect(),this.source=void 0,this.playing=!1}get position(){let t=this.ctx.outputLatency??0;return this.ctx.currentTime-this.startedAt-t-this.ctx.baseLatency}};var he=26,Le=56,Gn=54,bb=8,Jl=class{constructor(t,e){this.host=t;this.holder=e;e.appendChild(this.canvas),new ResizeObserver(()=>this.draw()).observe(e),this.canvas.addEventListener("pointerdown",n=>this.down(n)),this.canvas.addEventListener("pointermove",n=>this.move(n)),this.canvas.addEventListener("pointerup",n=>this.up(n)),this.canvas.addEventListener("wheel",n=>this.wheel(n),{passive:!1}),queueMicrotask(()=>this.scroller?.addEventListener("scroll",()=>this.draw(),{passive:!0}))}canvas=document.createElement("canvas");ctx=this.canvas.getContext("2d");pps=60;scrollX=0;position=0;snap=!0;follow=!0;envelope;selection=null;template={};drag;get scroller(){return this.holder.parentElement}get top(){return Math.max(0,Math.min(this.scroller?.scrollTop??0,this.height-he-Le))}get width(){return this.holder.clientWidth}get height(){return he+Le+this.host.show().tracks.length*Gn}x(t){return(t-this.scrollX)*this.pps}t(t){return this.scrollX+t/this.pps}beat(){let t=this.host.show().bpm;return t&&t>0?60/t:null}snapTime(t){let e=this.host.show(),n=this.beat();return this.snap?n?e.beatOffset+Math.round((t-e.beatOffset)/n)*n:Math.round(t*4)/4:Math.round(t*20)/20}setPosition(t){if(this.position=t,this.follow&&this.host.playing()){let e=this.width/this.pps;(t>this.scrollX+e*.9||t<this.scrollX)&&(this.scrollX=Math.max(0,t-e*.1))}this.draw()}zoom(t,e=this.width/2){let n=this.t(e);this.pps=Math.min(400,Math.max(8,this.pps*t)),this.scrollX=Math.max(0,n-e/this.pps),this.draw()}draw(){let t=this.host.show(),e=window.devicePixelRatio||1,n=this.width,s=this.height;(this.canvas.width!==Math.round(n*e)||this.canvas.height!==Math.round(s*e))&&(this.canvas.width=Math.round(n*e),this.canvas.height=Math.round(s*e),this.canvas.style.width=n+"px",this.canvas.style.height=s+"px");let r=this.ctx;r.setTransform(e,0,0,e,0,0),r.fillStyle="#0d1320",r.fillRect(0,0,n,s);let a=this.scrollX,o=this.t(n),l=this.beat();if(l&&l*this.pps>=4){let h=Math.floor((a-t.beatOffset)/l);for(let u=t.beatOffset+h*l;u<=o;u+=l,h++){let d=(h%4+4)%4===0;r.fillStyle=d?"rgba(148,163,184,0.35)":"rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(u)),he,d?1:.5,s-he)}}else for(let h=Math.floor(a);h<=o;h++)r.fillStyle="rgba(148,163,184,0.14)",r.fillRect(Math.round(this.x(h)),he,.5,s-he);t.tracks.forEach((h,u)=>{let d=he+Le+u*Gn;r.fillStyle=u%2?"rgba(255,255,255,0.025)":"rgba(255,255,255,0.045)",r.fillRect(0,d,n,Gn),r.fillStyle="#1f2937",r.fillRect(0,d+Gn-1,n,1);for(let f of h.clips){let g=this.x(f.start),y=this.x(f.start+f.duration);y<0||g>n||this.drawClip(f,g,Math.max(y,g+6),d+5,Gn-10,h.muted,this.selection?.clip===f.id)}this.selection&&!this.selection.clip&&this.selection.track===h.id&&(r.strokeStyle="rgba(34,197,94,0.6)",r.strokeRect(.5,d+.5,n-1,Gn-2))}),this.drawTrim(t,n,0,s);let c=this.top;r.save(),r.translate(0,c),this.drawHeader(t,n,a,o),this.drawTrim(t,n,0,he+Le),r.restore(),r.fillStyle="rgba(0,0,0,0.35)",c>0&&r.fillRect(0,c+he+Le,n,2),r.fillStyle="#ef4444",r.fillRect(Math.round(this.x(this.position))-1,0,2,s)}drawHeader(t,e,n,s){let r=this.ctx;r.fillStyle="#0d1320",r.fillRect(0,0,e,he+Le);let a=he+Le;r.fillStyle="#111827",r.fillRect(0,0,e,he);let o=[.5,1,2,5,10,15,30,60,120].find(h=>h*this.pps>=64)??300;r.font="11px -apple-system, sans-serif",r.textBaseline="top";for(let h=Math.floor(n/o)*o;h<=s;h+=o){let u=Math.round(this.x(h));r.fillStyle="#64748b",r.fillRect(u,he-8,1,8),r.fillText(Kl(h,!0),u+3,4)}t.duration&&(r.fillStyle="rgba(248,113,113,0.5)",r.fillRect(Math.round(this.x(t.duration)),0,1,a));let l=he,c=l+Le/2;if(r.fillStyle="rgba(30,41,59,0.6)",r.fillRect(0,l,e,Le),this.envelope){r.fillStyle="rgba(34,197,94,0.75)";let h=this.envelope;for(let u=0;u<e;u+=2){let d=Math.floor(this.t(u)*100),f=Math.max(d+1,Math.floor(this.t(u+2)*100));if(d<0||d>=h.length)continue;let g=0;for(let m=d;m<Math.min(f,h.length);m++)g=Math.max(g,h[m]);let y=Math.max(1,g*(Le-8)/2);r.fillRect(u,c-y,1.5,y*2)}}else r.fillStyle="#64748b",r.fillText(t.audioFile?"Loading music\u2026":"No music \u2013 choose some in the show settings",10,l+Le/2-6)}drawTrim(t,e,n,s){if(!t.duration)return;let r=this.ctx,a=fs(t),o=Math.round(this.x(a.start)),l=Math.round(this.x(a.end)),c=Math.max(n,he);r.fillStyle="rgba(2,6,23,0.55)",o>0&&r.fillRect(0,c,Math.min(o,e),s-c),l<e&&r.fillRect(Math.max(l,0),c,e-Math.max(l,0),s-c);let h=(u,d,f)=>{r.fillStyle=d,r.fillRect(u-1,n,2,s-n),r.beginPath(),r.moveTo(u,0),r.lineTo(u+(f?-10:10),0),r.lineTo(u,14),r.closePath(),r.fill()};t.trimStart||this.drag?.mode==="trimStart"?h(o,"#22c55e",!1):h(o,"rgba(34,197,94,0.6)",!1),h(l,"#ef4444",!0)}trimAt(t,e){let n=this.host.show();if(e>=he||!n.duration)return null;let s=fs(n);return Math.abs(t-this.x(s.end))<=7?"trimEnd":Math.abs(t-this.x(s.start))<=7?"trimStart":null}drawClip(t,e,n,s,r,a,o){let l=this.ctx,c=Mb(t),h=l.createLinearGradient(e,0,n,0);if(c.forEach((u,d)=>h.addColorStop(c.length>1?d/(c.length-1):0,u)),l.globalAlpha=a?.35:Math.max(.35,t.bri/255),l.fillStyle=h,$p(l,e,s,n-e,r,6),l.fill(),l.globalAlpha=1,t.curve?.points?.length&&n-e>8){let u=t.curve.span==="cycle"?pr(t,this.host.show().bpm):t.duration,d=Math.max(2,Math.min(400,Math.round(n-e)));l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.beginPath();for(let f=0;f<=d;f++){let g=t.duration*f/d,y=u>0?t.curve.span==="cycle"?g%u/u:Math.min(1,g/u):1,m=e+(n-e)*f/d,p=s+r-3-(r-6)*dr(t.curve.points,y);f?l.lineTo(m,p):l.moveTo(m,p)}l.strokeStyle="rgba(255,255,255,0.85)",l.lineWidth=1.5,l.shadowColor="#000",l.shadowBlur=2,l.stroke(),l.restore()}l.lineWidth=o?2.5:1,l.strokeStyle=o?"#ffffff":"rgba(0,0,0,0.5)",$p(l,e,s,n-e,r,6),l.stroke(),n-e>30&&(l.save(),l.beginPath(),l.rect(e,s,n-e,r),l.clip(),l.fillStyle="#fff",l.shadowColor="#000",l.shadowBlur=3,l.font="600 11px -apple-system, sans-serif",l.fillText(de(t.fx)?.name??"?",Math.max(e,0)+5,s+5),l.restore()),l.fillStyle="rgba(255,255,255,0.8)",l.fillRect(n-5,s+r/2-8,2,16)}hit(t){let e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top,r=this.host.show(),a=s-this.top<he+Le?s-this.top:1/0,o=Math.floor((s-he-Le)/Gn),l=a===1/0&&s>=he+Le?r.tracks[o]:void 0,c,h=!1;if(l)for(let u of l.clips){let d=this.x(u.start),f=Math.max(this.x(u.start+u.duration),d+6);n>=d&&n<=f&&(c=u,h=f-n<=bb)}return{x:n,y:s,hy:a,track:l,clip:c,edge:h}}down(t){let e=this.hit(t);this.canvas.setPointerCapture(t.pointerId);let n=this.trimAt(e.x,e.hy);if(n){this.drag={mode:n,track:void 0,x0:e.x,y0:e.y,start:0,duration:0,moved:!1};return}if(e.hy<he+Le){this.drag={mode:"seek",track:void 0,x0:e.x,y0:e.y,start:0,duration:0,moved:!1},this.host.seek(Math.max(0,this.t(e.x)));return}e.track&&(e.clip?(this.select({track:e.track.id,clip:e.clip.id}),this.drag={mode:e.edge?"resize":"move",track:e.track,clip:e.clip,x0:e.x,y0:e.y,start:e.clip.start,duration:e.clip.duration,moved:!1}):this.drag={mode:"add",track:e.track,x0:e.x,y0:e.y,start:this.t(e.x),duration:0,moved:!1})}move(t){let e=this.hit(t);if(!this.drag){this.canvas.style.cursor=this.trimAt(e.x,e.hy)?"ew-resize":e.clip?e.edge?"ew-resize":"grab":e.hy<he+Le?"pointer":"copy";return}let n=this.drag;(Math.abs(e.x-n.x0)>3||Math.abs(e.y-n.y0)>3)&&(n.moved=!0);let s=(e.x-n.x0)/this.pps,r=this.beat();if(n.mode==="seek")this.host.seek(Math.max(0,this.t(e.x)));else if(n.mode==="trimStart"||n.mode==="trimEnd"){let a=this.host.show(),o=fs(a),l=Math.min(Math.max(0,this.snapTime(this.t(e.x))),a.duration);n.mode==="trimStart"?a.trimStart=l<=.05?null:Math.min(l,o.end-.5):a.trimEnd=l>=a.duration-.05?null:Math.max(l,o.start+.5),this.host.changed(),this.draw()}else if(n.mode==="move"&&n.clip&&n.moved){n.clip.start=Math.max(0,this.snapTime(n.start+s));let a=this.host.show(),o=Math.floor((e.y-he-Le)/Gn),l=a.tracks[o];l&&l!==n.track&&(n.track.clips=n.track.clips.filter(c=>c!==n.clip),l.clips.push(n.clip),n.track=l,this.selection={track:l.id,clip:n.clip.id}),this.host.changed(),this.draw()}else if(n.mode==="resize"&&n.clip){let a=this.snapTime(n.start+n.duration+s);n.clip.duration=Math.max((r??.4)/2,a-n.clip.start),this.host.changed(),this.draw()}}up(t){let e=this.drag;if(this.drag=void 0,this.canvas.releasePointerCapture(t.pointerId),!!e){if(e.mode==="trimStart"||e.mode==="trimEnd"){this.host.selected(this.selection),this.draw();return}if(e.mode==="add"&&!e.moved){let n=this.beat()??.5,s=Math.max(0,this.snap?this.snapTime(e.start-n/2):e.start),r=fr(s,n*4,this.template);e.track.clips.push(r),e.track.clips.sort((a,o)=>a.start-o.start),this.select({track:e.track.id,clip:r.id}),this.host.changed()}else e.mode==="add"?this.select({track:e.track.id}):e.clip&&e.track.clips.sort((n,s)=>n.start-s.start);this.draw()}}wheel(t){if(t.ctrlKey||t.metaKey){t.preventDefault();let n=this.canvas.getBoundingClientRect();this.zoom(Math.exp(-t.deltaY*.01),t.clientX-n.left);return}let e=t.shiftKey?t.deltaY:t.deltaX;Math.abs(e)>0&&(t.preventDefault(),this.scrollX=Math.max(0,this.scrollX+e/this.pps),this.draw())}select(t){this.selection=t,this.host.selected(t),this.draw()}};function Mb(i){let t=de(i.fx),e;return i.fx===11?e=un[4].colors:t?.usesPalette&&i.pal!==0?e=un[i.pal]?.colors??[i.c1]:t?.usesColor2||t?.usesPalette&&i.pal===0?e=[i.c1,i.c2]:e=[i.c1],e.map(n=>"#"+(n&16777215).toString(16).padStart(6,"0"))}function Kl(i,t=!1){i=Math.max(0,i);let e=Math.floor(i/60),n=i-e*60;return t?`${e}:${String(Math.floor(n)).padStart(2,"0")}`:`${e}:${n.toFixed(1).padStart(4,"0")}`}function $p(i,t,e,n,s,r){i.beginPath(),i.roundRect(t,e,n,s,Math.min(r,n/2,s/2))}function Wp(i,t,e,n,s){let r=n&&n>0?60/n:.5,a=[];for(let L=Math.max(0,s%r);L<e;L+=r)a.push(ps(L));let o=4,l=[];for(let L=0;L<a.length;L+=o)l.push(a[L]);l.length||l.push(0),l[0]=0;let c=L=>Math.min(i.length-1,Math.max(0,Math.round(L*t))),h=(L,I)=>{let B=0,W=0;for(let V=c(L);V<c(I);V++)B+=i[V],W++;return W?B/W:0},u=L=>L+1<l.length?l[L+1]:e,d=l.map((L,I)=>h(L,u(I))),f=4,g=l.length,y=(L,I)=>{let B=0,W=0;for(let V=Math.max(0,L);V<Math.min(g,I);V++)B+=d[V],W++;return W?B/W:0},m=d.map((L,I)=>I<f||I>g-f?0:Math.abs(y(I,I+f)-y(I-f,I))),p=Math.max(1e-6,Math.max(...d)-Math.min(...d)),b=[0];for(let L=f;L<=g-f;L++){let I=m[L];if(!(I/p<.12)&&!(I<(m[L-1]??0)||I<(m[L+1]??0))){if(L-b[b.length-1]<4){b.length>1&&I>m[b[b.length-1]]&&(b[b.length-1]=L);continue}b.push(L)}}b.push(g);let x=[...d].sort((L,I)=>L-I),v=Math.max(1e-6,x[Math.floor(x.length*.9)]??0),T=[];for(let L=0;L+1<b.length;L++){let I=b[L],B=b[L+1];if(B<=I)continue;let W=l[I],V=B<g?l[B]:e,tt=Math.min(1,y(I,B)/v),G=y(I,I+Math.ceil((B-I)/2)),ut=(y(I+Math.ceil((B-I)/2),B)-G)/v;T.push({index:T.length,start:ps(W),end:ps(V),bars:[I,B],energy:ps(tt),level:tt<.45?"quiet":tt<.75?"medium":"loud",trend:ut>.12?"rising":ut<-.12?"falling":"steady",hits:[]})}let _=[];for(let L=1;L<i.length;L++)_.push(Math.max(0,i[L]-i[L-1]));let w=_.reduce((L,I)=>L+I,0)/Math.max(1,_.length),R=Math.sqrt(_.reduce((L,I)=>L+(I-w)*(I-w),0)/Math.max(1,_.length)),E=[];for(let L=1;L+1<_.length;L++){let I=_[L];I>w+2*R&&I>=_[L-1]&&I>=_[L+1]&&E.push({t:(L+1)/t,v:I})}let M=E.filter(L=>{let I=E.filter(W=>W!==L&&Math.abs(W.t-L.t)<4),B=I.length?I.reduce((W,V)=>W+V.v,0)/I.length:0;return L.v>w+4*R&&L.v>1.8*B});M.sort((L,I)=>I.v-L.v);let C=[];for(let L of M){if(C.length>=48)break;if(C.some(W=>Math.abs(W-L.t)<r*1.5))continue;let I=L.t,B=a.reduce((W,V)=>Math.abs(V-I)<Math.abs(W-I)?V:W,a[0]??I);Math.abs(B-I)<.08&&(I=B),C.push(ps(I))}C.sort((L,I)=>L-I);for(let L of C){let I=T.find(B=>L>=B.start&&L<B.end);I&&I.hits.length<8&&I.hits.push(L)}return{duration:ps(e),bpm:n&&n>0?n:null,beatOffset:ps(a[0]??0),beats:a,beatsPerBar:o,sections:T}}var ps=i=>Math.round(i*1e3)/1e3;var qp=()=>{},Xp=()=>{};function Yp(i){qp=i}function $n(i,t=!1){qp(i,t)}function Zp(i){Xp=i}function xa(i,t,e,n){let s=!!e.camera,r=e.defaultLabel??(s?"From the street":"default"),a=t.yaw==null||t.pitch==null,o=t.yaw??(s?90:0),l=t.pitch??0,c=s?Ku:Qu,h=()=>hn(t.yaw??o,t.pitch??l);i.innerHTML=`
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
    <p class="hint">The picture is drawn as seen from the camera (shown in the 3D view). Turn moves it round the yard; tilt looks down from above or up from below.</p>`:'<p class="hint">As seen from the street. The arrow in the 3D view shows the way it moves.</p>'}`;let u=f=>{n(f),xa(i,f,e,n)},d=i.querySelector("[data-look]");d&&(d.onclick=()=>Xp(h())),i.querySelector("[data-def]").onclick=()=>u({yaw:null,pitch:null}),i.querySelectorAll("[data-yaw]").forEach(f=>f.onclick=()=>u({yaw:Number(f.dataset.yaw),pitch:Number(f.dataset.pitch)})),i.querySelectorAll("input[data-k]").forEach(f=>{f.oninput=()=>{f.dataset.k==="yaw"?t.yaw=Number(f.value):t.pitch=Number(f.value);let g={yaw:t.yaw??0,pitch:t.pitch??0};f.previousElementSibling.textContent=`${f.value}\xB0`,n(g),$n(hn(g.yaw,g.pitch),s),i.querySelectorAll("[data-yaw]").forEach(y=>y.classList.remove("active"))}}),$n(a&&!s?null:hn(o,l),s)}var jp=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),_a=new Map;function Jp(i){let t=_a.get(i);return t===void 0?(_a.set(i,"loading"),fetch(`/api/media/${encodeURIComponent(i)}/frames`,{credentials:"same-origin"}).then(e=>e.ok?e.arrayBuffer():null).then(e=>{_a.set(i,e?Bp(e):null)}).catch(()=>_a.set(i,null)),null):t==="loading"?null:t}function Ql(i,t,e,n){let s=l=>l!=null?String(Math.round(l*10)/10):"";if(i.innerHTML=`<h2>Video</h2><div class="row media-row"><select data-media><option value="">Loading\u2026</option></select>
    <label class="button-like">Upload\u2026<input type="file" accept="video/*,image/gif" hidden></label></div>
    ${n?`<div class="row"><label class="field">Start at (s) <input data-mfrom type="number" min="0" step="0.1" placeholder="0" value="${s(n.from)}"></label>
      <label class="field">End at (s) <input data-mto type="number" min="0" step="0.1" placeholder="the end" value="${s(n.to)}"></label></div>`:""}
    <p class="hint" data-mstatus>Videos are stored on the server and shrunk to LED size. Up to 2 minutes is used; it loops${n?" (just the part between Start at and End at, when set)":""}.</p>`,n){let l=i.querySelector("[data-mfrom]"),c=i.querySelector("[data-mto]"),h=u=>u.value.trim()===""||!(Number(u.value)>=0)?null:Math.round(Number(u.value)*10)/10;l.onchange=c.onchange=()=>{let u=h(l),d=h(c);u===0&&(u=null),u!=null&&d!=null&&d<=u&&(d=null,c.value=""),n.set(u,d)}}let r=i.querySelector("[data-media]"),a=i.querySelector("[data-mstatus]"),o=async l=>{try{let h=await(await fetch("/api/media",{credentials:"same-origin"})).json(),u=l??t??"";r.innerHTML=`<option value="">${h.length?"Choose a video\u2026":"No videos yet \u2013 upload one"}</option>`+h.map(d=>`<option value="${jp(d.name)}" ${d.name===u?"selected":""}>${jp(d.name)}${d.seconds?` (${Math.round(d.seconds)} s)`:d.error?" (can\u2019t read)":""}</option>`).join("")}catch{r.innerHTML='<option value="">Can\u2019t reach the server</option>'}};r.onchange=()=>e(r.value||null),i.querySelector("input[type=file]").onchange=async l=>{let c=l.target.files?.[0];if(!c)return;let h=c.name.replace(/[^\w .()-]/g,"_").slice(0,100);a.textContent=`Uploading ${h}\u2026`;try{let u=await fetch(`/api/media/${encodeURIComponent(h)}`,{method:"PUT",body:c,credentials:"same-origin"});if(!u.ok)throw new Error((await u.json().catch(()=>({}))).error??`HTTP ${u.status}`);a.textContent=`Uploaded ${h}. Preparing it for the LEDs\u2026`,_a.delete(h);let d=await fetch(`/api/media/${encodeURIComponent(h)}/frames`,{credentials:"same-origin"});a.textContent=d.ok?`${h} is ready.`:`The server couldn\u2019t read ${h}: ${(await d.json().catch(()=>({}))).error??""}`,await o(h),e(h)}catch(u){a.textContent=`Upload failed: ${u.message}`}},o()}var tc=i=>String(i).padStart(2,"0");function gr(i){let t=new Date(i);return`${t.getFullYear()}-${tc(t.getMonth()+1)}-${tc(t.getDate())}T${tc(t.getHours())}:${tc(t.getMinutes())}`}function yr(i){if(!i)return null;let t=new Date(i).getTime();return Number.isFinite(t)?t:null}var cu=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),Kp=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]);function ec(i,t,e){let n=e.edit,s=e.effects??Na,r=de(t.fx)??Jn[0],a=e.bpm??null,o=r.usesPalette&&t.pal===0,l=cr(t.text,!!r.usesTarget);i.innerHTML=`
    <h2>Effect</h2><div class="effect-grid">${s.map(x=>`<button data-fx="${x.id}" class="${x.id===t.fx?"active":""}${x.online?" online":""}" title="${x.online?"Online: drawn by the server":""}">${x.name}</button>`).join("")}</div>
    ${r.usesPalette?`<h2>Palette</h2><div class="palettes">${un.map(x=>{let v=x.id===0?[t.c1,t.c2]:x.colors;return`<button data-pal="${x.id}" class="${x.id===t.pal?"active":""}"><div class="swatch" style="background:linear-gradient(90deg,${v.map(cu).join(",")})"></div><span class="name">${x.name}</span></button>`}).join("")}</div>`:""}
    <div class="row colors">
      ${r.usesColor1||o?`<label>Colour 1 <input id="c-c1" type="color" value="${cu(t.c1)}"></label>`:""}
      ${r.usesColor2||o?`<label>Colour 2 <input id="c-c2" type="color" value="${cu(t.c2)}"></label>`:""}
    </div>
    <label class="slider">Brightness <input id="c-bri" type="range" min="0" max="255" value="${t.bri}"></label>
    ${r.scaleLabel?`<label class="slider">${r.scaleLabel} <input id="c-scl" type="range" min="0" max="255" value="${t.scl}"></label>`:""}
    ${r.usesTarget?`<label class="field">While counting <input id="c-during" maxlength="64" value="${Kp(l.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
      <p class="hint">%d days \xB7 %D \u201C24 days\u201D (the clock on the last day) \xB7 %h, %m, %s hours, minutes, seconds \xB7 %t 05:12:09</p>`:""}
    ${r.usesText?`<label class="field">${r.usesTarget?"When it gets there, show":"Text"} <input id="c-text" maxlength="64" value="${Kp(l.after)}" placeholder="${r.usesTarget?"MERRY CHRISTMAS":"Merry Christmas"}"></label>
      <label class="field">Font <select id="c-font"><option value="0"${l.font?"":" selected"}>Bold</option><option value="1"${l.font?" selected":""}>Thin</option></select></label>`:""}
    ${r.usesTarget?`<label class="field">Count down to <input id="c-target" type="datetime-local" value="${t.target?gr(t.target):""}"></label><p class="hint">Empty: Christmas Day.</p>`:""}
    ${r.usesMedia?'<div id="c-media"></div>':""}
    ${r.online?'<p class="hint">Online effect: drawn by the server and streamed to the lights, so the server must be running.</p>':""}
    ${r.textFx?'<p class="hint">The controllers draw the text themselves (firmware 1.15 or later). Older firmware gets it streamed by the server while it is running.</p>':""}
    ${r.usesDirection||r.usesView?'<div id="c-dir"></div>':""}
    ${t.fx!==0?`<h2>Speed</h2>${a?`<label class="field">Cycle <select id="c-beats">
        ${[.5,1,2,4,8,16,32].filter(x=>x*60/a>=.26).map(x=>`<option value="${x}" ${t.beats===x?"selected":""}>${x===.5?"\xBD beat":x===1?"1 beat":`${x} beats`}</option>`).join("")}
        <option value="free" ${t.beats==null?"selected":""}>Free (seconds)</option></select></label>`:""}
      ${t.beats==null||!a?`<label class="field">Seconds per cycle <input id="c-secs" type="number" min="0.3" max="60" step="0.1" value="${t.seconds}"></label>`:""}`:""}`,i.querySelectorAll("[data-fx]").forEach(x=>x.onclick=()=>n(()=>{let v=Number(x.dataset.fx);!!de(t.fx)?.usesView!=!!de(v)?.usesView&&(t.dirYaw=null,t.dirPitch=null),t.fx=v},!0)),i.querySelectorAll("[data-pal]").forEach(x=>x.onclick=()=>n(()=>{t.pal=Number(x.dataset.pal)},!0));let c=(x,v,T=!1)=>{let _=i.querySelector(x);_&&(_.oninput=()=>n(()=>v(Number(_.value)),T))},h=(x,v)=>{let T=i.querySelector(x);T&&(T.oninput=()=>n(()=>v(parseInt(T.value.slice(1),16))))};h("#c-c1",x=>{t.c1=x}),h("#c-c2",x=>{t.c2=x}),c("#c-bri",x=>{t.bri=x}),c("#c-scl",x=>{t.scl=x}),c("#c-secs",x=>{x>0&&(t.seconds=x)});let u=i.querySelector("#c-beats");u&&(u.onchange=()=>n(()=>{t.beats=u.value==="free"?null:Number(u.value)},!0));let d=i.querySelector("#c-text"),f=i.querySelector("#c-during"),g=i.querySelector("#c-font"),y=()=>n(()=>{t.text=hr(Number(g?.value??0),f?.value??"",d?.value??"",!!f)});d&&(d.oninput=y),f&&(f.oninput=y),g&&(g.onchange=y);let m=i.querySelector("#c-target");m&&(m.onchange=()=>n(()=>{t.target=yr(m.value)}));let p=i.querySelector("#c-media");p&&Ql(p,t.media,x=>n(()=>{t.media=x}),{from:t.mediaFrom??null,to:t.mediaTo??null,set:(x,v)=>n(()=>{t.mediaFrom=x,t.mediaTo=v})});let b=i.querySelector("#c-dir");b&&xa(b,{yaw:t.dirYaw??null,pitch:t.dirPitch??null},{camera:r.usesView,defaultLabel:r.dirDefault},x=>n(()=>{t.dirYaw=x.yaw,t.dirPitch=x.pitch}))}var Qp=110,vn=8,Sb=10;function tm(i,t,e,n){let s=pr(t,e),r=t.beats!=null&&e?t.beats===1?"1 beat":t.beats===.5?"\xBD beat":`${t.beats} beats`:`${+s.toFixed(2)} s`,a=t.curve;i.innerHTML=`<h2>Brightness curve</h2>
    <div class="curve-presets">
      <button data-cp="" class="${a?"":"active"}">Steady</button>
      ${Wl.map(v=>`<button data-cp="${v.id}" class="${a?.preset===v.id?"active":""}">${v.name}</button>`).join("")}
      ${a?`<button data-custom disabled class="${Wl.some(v=>v.id===a.preset)?"":"active"}" title="Drag the points on the graph">Custom</button>`:""}
    </div>
    ${a?`<div class="curve-span">
        <label class="check"><input type="radio" name="cspan" value="clip" ${a.span==="cycle"?"":"checked"}> Over the whole effect</label>
        <label class="check"><input type="radio" name="cspan" value="cycle" ${a.span==="cycle"?"checked":""}> Every cycle (${r})</label>
      </div>
      <canvas class="curve-graph" height="${Qp}"></canvas>
      <p class="hint">Drag the points. Click to add one (up to ${$l}), double-click one to remove it.
        Needs the updated controller firmware ("curves"); older firmware plays it steady.</p>`:""}`,i.querySelectorAll("[data-cp]").forEach(v=>v.onclick=()=>n(()=>{let T=Wl.find(_=>_.id===v.dataset.cp);t.curve=T?{preset:T.id,span:t.curve?.span??"clip",points:T.points.map(_=>[..._])}:null},!0)),i.querySelectorAll("input[name=cspan]").forEach(v=>v.onchange=()=>n(()=>{t.curve&&(t.curve.span=v.value==="cycle"?"cycle":"clip")}));let o=i.querySelector("canvas");if(!o||!t.curve)return;let l=o.getContext("2d"),c=()=>t.curve.points,h=()=>o.clientHeight||Qp,u=()=>{let v=Math.max(120,o.clientWidth||260),T=h(),_=window.devicePixelRatio||1;return(o.width!==Math.round(v*_)||o.height!==Math.round(T*_))&&(o.width=Math.round(v*_),o.height=Math.round(T*_)),l.setTransform(_,0,0,_,0,0),v},d=(v,T)=>vn+v*(T-2*vn),f=v=>vn+(1-v)*(h()-2*vn),g=-1,y=()=>{let v=u(),T=h();l.clearRect(0,0,v,T),l.fillStyle="#0b1220",l.fillRect(0,0,v,T),l.strokeStyle="#1f2937",l.lineWidth=1;for(let w of[0,.25,.5,.75,1])l.beginPath(),l.moveTo(d(w,v),vn),l.lineTo(d(w,v),T-vn),l.stroke(),l.beginPath(),l.moveTo(vn,f(w)),l.lineTo(v-vn,f(w)),l.stroke();let _=c();l.beginPath(),l.moveTo(d(0,v),f(0));for(let w=0;w<=100;w++)l.lineTo(d(w/100,v),f(dr(_,w/100)));l.lineTo(d(1,v),f(0)),l.closePath(),l.fillStyle="rgba(34,197,94,0.18)",l.fill(),l.beginPath();for(let w=0;w<=100;w++){let R=d(w/100,v),E=f(dr(_,w/100));w?l.lineTo(R,E):l.moveTo(R,E)}l.strokeStyle="#22c55e",l.lineWidth=2,l.stroke(),_.forEach(([w,R],E)=>{l.beginPath(),l.arc(d(w,v),f(R),E===g?6:4.5,0,Math.PI*2),l.fillStyle=E===g?"#fff":"#22c55e",l.fill(),l.strokeStyle="#0b1220",l.lineWidth=1.5,l.stroke()})},m=v=>{let T=o.getBoundingClientRect(),_=o.clientWidth,w=v.clientX-T.left-o.clientLeft,R=v.clientY-T.top-o.clientTop,E=Math.min(1,Math.max(0,(w-vn)/(_-2*vn))),M=Math.min(1,Math.max(0,1-(R-vn)/(h()-2*vn))),C=c().findIndex(([L,I])=>Math.hypot(d(L,_)-w,f(I)-R)<=Sb);return{u:E,l:M,near:C}},p=()=>{t.curve={...ou(t.curve),preset:"custom"}},b=()=>{i.querySelectorAll("[data-cp]").forEach(v=>v.classList.remove("active")),i.querySelector("[data-custom]")?.classList.add("active")},x=-1;o.onpointerdown=v=>{let T=m(v);T.near>=0?x=T.near:c().length<$l&&(n(()=>{let _=c(),w=_.findIndex(([R])=>R>T.u);_.splice(w<0?_.length:w,0,[T.u,T.l]),p(),x=c().findIndex(([R,E])=>R===T.u&&E===T.l)}),b()),x>=0&&o.setPointerCapture(v.pointerId),g=x,y()},o.onpointermove=v=>{let T=m(v);if(x<0){let _=g;g=T.near,o.style.cursor=T.near>=0?"grab":"crosshair",_!==g&&y();return}n(()=>{let _=c(),w=_.length-1,R=x===0?0:x===w?1:Math.min(_[x+1][0],Math.max(_[x-1][0],T.u));_[x]=[R,T.l],t.curve.preset="custom"}),b(),y()},o.onpointerup=o.onpointercancel=()=>{x=-1},o.ondblclick=v=>{let T=m(v),_=c();T.near<=0||T.near>=_.length-1||(n(()=>{_.splice(T.near,1),p()}),g=-1,b(),y())},requestAnimationFrame(y),window.addEventListener("resize",y,{once:!0})}var wb=[0,0,0,2048,-2048,4096,2048];function em(i,t,e="UTC"){if(!i||i.on===!1||!va(i.fx))return null;let n=de(i.fx)?.usesView&&i.dirYaw!=null&&i.dirPitch!=null?hn(i.dirYaw,i.dirPitch):null;return{params:{fx:i.fx,pal:i.pal,c1:i.c1,c2:i.c2,scl:i.scl,rate:Ms(i.spd),text:i.text,media:i.media,mediaFrom:i.mediaFrom,mediaTo:i.mediaTo,target:i.target,now:t,timeZone:e},mode:0,group:wb,dir:n,ms:t,zones:null}}function nm(i,t,e=Date.now(),n="UTC"){let s=new Map;for(let[r,a]of mr(i,t)){if(!va(a.fx))continue;let o=[a.p0,a.fx,a.pal,a.c1,a.c2,a.scl,a.rate,a.mode,a.mode===2?a.group.join():r,String(a.dir),a.text,a.media,a.mediaFrom,a.mediaTo,a.target].join("|"),l=s.get(o);l||(l={params:{fx:a.fx,pal:a.pal,c1:a.c1,c2:a.c2,scl:a.scl,rate:a.rate,text:a.text,media:a.media,mediaFrom:a.mediaFrom,mediaTo:a.mediaTo,target:a.target,now:e,timeZone:n},mode:a.mode,group:a.group,dir:a.dir,ms:t-a.p0,zones:new Set,level:a.curve?ql({...a,bri:255},t)/255:1},s.set(o,l)),l.zones.add(r)}return[...s.values()]}function Eb(i){let[t,e,n]=i??[0,0,-4096],s=Math.hypot(t,e,n)||1;t/=s,e/=s,n/=s;let[r,a,o]=Math.abs(e)>3900/4096?[0,0,-1]:[0,1,0],l=e*o-n*a,c=n*r-t*o,h=t*a-e*r,u=Math.hypot(l,c,h)||1;return l/=u,c/=u,h/=u,{right:[l,c,h],up:[c*n-h*e,h*t-l*n,l*e-c*t]}}var nc=class{coords=new Map;layout;pos=[];setLayout(t,e=0){this.layout=t,this.coords.clear();let n=e*Math.PI/180,s=Math.cos(n),r=Math.sin(n),a=new Map(t.controllers.map((o,l)=>[o.id,l]));this.pos=t.controllers.map(o=>new Float32Array(o.geo.length*3).fill(NaN));for(let o of t.placed){let l=a.get(o.controllerID);if(l===void 0||o.index>=t.controllers[l].geo.length)continue;let[c,h,u]=o.yard;this.pos[l].set([c*s-u*r,h,c*r+u*s],o.index*3)}}view(t,e){let n=`${t}|${e??""}`,s=this.coords.get(n);if(!s){let{right:r,up:a}=Eb(e),o=this.pos[t];s=new Float32Array(o.length/3*2);for(let l=0;l<o.length/3;l++){let c=o[l*3],h=o[l*3+1],u=o[l*3+2];s[l*2]=c*r[0]+h*r[1]+u*r[2],s[l*2+1]=c*a[0]+h*a[1]+u*a[2]}this.coords.size>200&&this.coords.clear(),this.coords.set(n,s)}return s}render(t,e){let n=this.layout,s=n?.controllers.length??0,r=new Array(s).fill(null),a=new Array(s).fill(null);if(!n)return{rgb:r,mask:a};for(let o of t){let l=[],c=[];n.controllers.forEach((d,f)=>{if(!d.geo.length||!this.pos[f])return;let g=null;for(let y=0;y<d.geo.length;y++)o.zones&&!o.zones.has(d.geo[y][7])||(g??=this.view(f,o.dir),!Number.isNaN(g[y*2])&&(l.push(f,y),c.push(g[y*2],g[y*2+1])))});let h=l.length/2;if(!h)continue;let u=new Uint8Array(h*3);if(Op(o.params,o.ms,c,h,u,o.params.media?e(o.params.media):null),o.level!=null&&o.level<1)for(let d=0;d<u.length;d++)u[d]=Math.round(u[d]*o.level);for(let d=0;d<h;d++){let f=l[d*2],g=l[d*2+1],y=n.controllers[f].geo.length,m=r[f]??=new Uint8Array(y*3),p=a[f]??=new Uint8Array(y);m[g*3]=u[d*3],m[g*3+1]=u[d*3+1],m[g*3+2]=u[d*3+2],p[g]=1}}return{rgb:r,mask:a}}};var Tb=31,Ab=64,fi=i=>i===ru||i===lr;function Cb(i){i>>>=0;let t=0,e=1<<30;for(;e>i;)e=Math.floor(e/4);for(;e;)i>=t+e?(i-=t+e,t=(t>>>1)+e):t>>>=1,e=Math.floor(e/4);return t>>>0}var hu=(i,t)=>Math.trunc(i/t),im=i=>i>32767?32767:i<-32767?-32767:i;function Rb(i){let t=0,e=0,n=-4096;if(i&&(i[0]||i[1]||i[2])){let g=y=>Math.max(-4096,Math.min(4096,Math.trunc(y)));t=g(i[0]),e=g(i[1]),n=g(i[2])}let s=4096,r=0,a=0;(e>3900||e<-3900)&&(s=0,r=-4096);let o=e*r-n*s>>12,l=n*a-t*r>>12,c=t*s-e*a>>12,h=Cb(o*o+l*l+c*c);h<1&&(h=1),o=hu(o*4096,h),l=hu(l*4096,h),c=hu(c*4096,h);let u=l*n-c*e>>12,d=c*t-o*n>>12,f=o*e-l*t>>12;return{r:[o,l,c],q:[u,d,f]}}function Pb(i,t){let e=im(i[0]*t.r[0]+i[1]*t.r[1]+i[2]*t.r[2]>>12),n=im(i[0]*t.q[0]+i[1]*t.q[1]+i[2]*t.q[2]>>12);return[e,n]}function ba(i,t,e){let n=Rb(e),s=t?new Set(t):null,r=1/0,a=-1/0,o=1/0,l=-1/0;for(let c of i.controllers)for(let h of c.geo){if(h[7]===Tb||s&&!s.has(h[7]))continue;let[u,d]=Pb(h,n);u<r&&(r=u),u>a&&(a=u),d<o&&(o=d),d>l&&(l=d)}return r<=a?[r,a,o,l]:null}function Ma(i){let t="",e=0,n=!1;for(let s of i??""){let r=s.codePointAt(0);if(r===1&&!t){t="";continue}if(r===10&&!n){t+=`
`,e=0,n=!0;continue}e>=Ab||(t+=r>=32&&r<=126?s:"?",e++)}return t}function Sa(i,t,e){return Math.floor((i??au(t,e))/1e3)}function ic(i,t,e,n){let s=[],r=new Map,a=new Map,o=h=>[h.p0,h.fx,h.pal,h.c1,h.c2,h.scl,h.rate,h.mode,h.mode===2?h.group.join():h.zone,String(h.dir),h.text,h.target].join("|");for(let h of i){if(!fi(h.fx))continue;let u=o(h),d=a.get(u);d||a.set(u,d=new Set),d.add(h.zone)}let l=new Map,c=i.map(h=>{if(!fi(h.fx))return null;let u=Ma(h.text),d=r.get(u);d===void 0&&(d=s.length,s.push(u),r.set(u,d));let f=o(h);return l.has(f)||l.set(f,ba(t,a.get(f),h.dir)),{text:d+1,box:l.get(f),target:h.fx===lr?Sa(h.target,e,n):0}});return{texts:s,seg:c}}var Lb=2*60*1e3,sm="Show this on the real lights: this computer draws every frame and the server sends it to the controllers. While it is on they show only this (no schedules). They go back to normal a few seconds after you turn it off, leave the Shows tab, or leave the editor paused for 2 minutes.",Ib=31,Dt=(i,t=document)=>t.querySelector(i),xn=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),uu=new Set,rm=new Map,sc=class{constructor(t,e,n,s){this.host=t;this.showId=e;this.pane=n;this.side=s;n.hidden=!1,n.innerHTML=`
      <div class="transport">
        <button id="t-play" title="Play / pause (space)">\u25B6</button>
        <button id="t-stop" title="Back to the start">\u23EE</button>
        <span id="t-time" class="time"></span>
        <button id="t-lights" class="lights" title="${sm}">\u{1F4A1} On the lights</button>
        <span class="spacer"></span>
        <label class="toggle"><input id="t-snap" type="checkbox" checked> Snap to beats</label>
        <label class="toggle"><input id="t-follow" type="checkbox" checked> Follow</label>
        <button id="t-zoomout" title="Zoom out">\u2212</button>
        <button id="t-zoomin" title="Zoom in">+</button>
      </div>
      <div class="tl-body">
        <div class="tl-labels"></div>
        <div class="tl-canvas"></div>
      </div>`,this.timeline=new Jl({show:()=>this.show,changed:()=>this.changed(),selected:r=>this.renderInspector(r),seek:r=>this.seek(r),playing:()=>this.playing},Dt(".tl-canvas",n)),Dt("#t-play",n).onclick=()=>this.toggle(),Dt("#t-stop",n).onclick=()=>{this.stop(),this.seek(0)},Dt("#t-lights",n).onclick=()=>this.setProjecting(!this.projecting),Dt("#t-snap",n).onchange=r=>{this.timeline.snap=r.target.checked},Dt("#t-follow",n).onchange=r=>{this.timeline.follow=r.target.checked},Dt("#t-zoomin",n).onclick=()=>this.timeline.zoom(1.5),Dt("#t-zoomout",n).onclick=()=>this.timeline.zoom(1/1.5),document.addEventListener("keydown",this.keys),this.recompile(),this.renderLabels(),this.renderInspector(null),this.loadMusic(),this.timeline.draw()}timeline;music=new Zl;segments=[];loadedAudio=null;playing=!1;projecting=!1;analysedBpm=null;analysis=null;get show(){return this.host.data().shows.find(e=>e.id===this.showId)??{id:this.showId,name:"",duration:60,beatOffset:0,latencyMs:0,tracks:[]}}get exists(){return this.host.data().shows.some(t=>t.id===this.showId)}lastActive=Date.now();touch(){this.lastActive=Date.now()}setProjecting(t,e){this.projecting=t,this.touch();let n=this.pane.querySelector("#t-lights");n&&(n.classList.toggle("on",t),n.textContent=t?"\u{1F4A1} On the lights \u25CF":"\u{1F4A1} On the lights",t&&(n.title=sm),e&&(n.title=`Couldn't reach the server: ${e}`))}idleOff(){if(this.projecting&&!this.playing&&Date.now()-this.lastActive>Lb){this.setProjecting(!1);let t=this.pane.querySelector("#t-lights");t&&(t.title="Turned off after 2 minutes paused, so the lights went back to their schedule and look. Click to show the editor on the lights again.")}}close(){this.projecting=!1,this.stop(),document.removeEventListener("keydown",this.keys),this.pane.hidden=!0,this.pane.innerHTML="",this.music.ctx.close()}refresh(){if(!this.exists){this.host.closed();return}this.recompile(),this.renderLabels(),this.renderInspector(this.timeline.selection),this.loadMusic(),this.timeline.draw()}keys=t=>{let e=t.target.tagName;e==="INPUT"||e==="SELECT"||e==="TEXTAREA"||(t.code==="Space"&&(t.preventDefault(),this.toggle()),(t.key==="Delete"||t.key==="Backspace")&&this.timeline.selection?.clip&&(t.preventDefault(),this.deleteClip(this.timeline.selection.track,this.timeline.selection.clip)))};recompile(){let t=this.host.data(),e=this.host.layout();this.segments=Xl(this.show,t.plants,vi,Ib,e.groupFrame);let n=ic(this.segments,e,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone);this.texts=new Map,this.segments.forEach((s,r)=>{let a=n.seg[r];a&&this.texts.set(s,{...a,str:n.texts[a.text-1]})})}texts=new Map;changed(){this.touch(),this.recompile(),this.host.save()}zonesNow(){let t=Math.round(this.timeline.position*1e3);return[...mr(this.segments,t).values()].map(e=>{let n=this.texts.get(e);return{zone:e.zone,fx:e.fx,pal:e.pal,bri:ql(e,t),scl:e.scl,rate:e.rate,c1:e.c1,c2:e.c2,mode:e.mode,group:e.group,ms:t-e.p0,dir:e.dir,text:n?{text:n.str,box:n.box,target:n.target}:null}})}onlineNow(){return nm(this.segments,Math.round(this.timeline.position*1e3),Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone).filter(t=>!fi(t.params.fx))}tick(){if(this.idleOff(),this.playing){let t=this.music.position,e=fs(this.show).end;t>=e?(this.stop(),this.timeline.setPosition(e)):this.timeline.setPosition(Math.max(0,t))}Dt("#t-time",this.pane).textContent=`${Kl(this.timeline.position)} / ${Kl(this.show.duration)}`}toggle(){this.touch(),this.playing?this.stop():this.play()}play(){let t=fs(this.show);(this.timeline.position<t.start-.01||this.timeline.position>=t.end-.05)&&this.timeline.setPosition(t.start),this.music.volume=zp(this.show),this.music.play(this.timeline.position),this.playing=!0,Dt("#t-play",this.pane).textContent="\u275A\u275A"}stop(){this.playing&&(this.timeline.position=Math.max(0,this.music.position)),this.music.stop(),this.playing=!1,this.touch();let t=this.pane.querySelector("#t-play");t&&(t.textContent="\u25B6")}seek(t){this.touch(),t=Math.min(Math.max(0,t),this.show.duration),this.playing&&this.music.play(t),this.timeline.setPosition(t)}async loadMusic(){let t=this.show.audioFile??null;if(t!==this.loadedAudio&&(this.loadedAudio=t,this.timeline.envelope=void 0,this.music.buffer=void 0,this.analysis=null,this.timeline.draw(),!!t)){try{let e=await fetch(`/api/audio/${encodeURIComponent(t)}`);if(!e.ok)throw new Error(`HTTP ${e.status}`);let n=await this.music.load(await e.arrayBuffer()),s=Gp(n);this.analysis=s,this.timeline.envelope=s.envelope,this.analysedBpm={bpm:s.bpm,offset:s.beatOffset};let r=this.show,a=!1;Math.abs(r.duration-s.duration)>.01&&(r.duration=s.duration,a=!0),r.bpm==null&&s.bpm&&(r.bpm=s.bpm,r.beatOffset=s.beatOffset,a=!0),a&&this.changed(),this.renderInspector(this.timeline.selection)}catch(e){this.loadedAudio=null,alert(`Couldn't load the music: ${e.message}`)}this.timeline.draw()}}async uploadMusic(t){let e=(t.name.split(".").pop()??"mp3").replace(/[^A-Za-z0-9]/g,"")||"mp3",n=`${Pe()}.${e}`,s=await fetch(`/api/audio/${n}`,{method:"PUT",body:t});if(!s.ok){alert(`Upload failed (HTTP ${s.status})`);return}let r=this.show;r.audioFile=n,r.audioName=t.name.replace(/\.[^.]+$/,""),r.bpm=null,r.beatOffset=0,this.changed(),await this.loadMusic()}renderLabels(){let t=Dt(".tl-labels",this.pane),e=this.host.data();t.innerHTML=`<div class="tl-label head stick" style="height:${he}px;top:0">Time</div>
      <div class="tl-label head stick" style="height:${Le}px;top:${he}px">${xn(this.show.audioName??"No music")}</div>`,this.show.tracks.forEach(s=>{let r=document.createElement("div");r.className="tl-label track"+(this.timeline.selection?.track===s.id&&!this.timeline.selection.clip?" sel":""),r.style.height=Gn+"px";let a=s.targets.map(h=>e.plants.findIndex(u=>u.id===h)).filter(h=>h>=0),o=s.targets.length===0?"All props":a.length===1?e.plants[a[0]].name:`${a.length} props`,l=a.length===1?this.host.plantColor(a[0]):"#e5e7eb",c=s.targets.length===0||a.length>1;r.innerHTML=`<span class="chip" style="background:${l}"></span>
        <span><b>${xn(o)}</b>${c?`<br><small>${s.together?"as one":"each own"}</small>`:""}</span>
        ${s.muted?'<span title="Muted">\u{1F507}</span>':""}`,r.onclick=()=>this.timeline.select({track:s.id}),t.appendChild(r)});let n=document.createElement("button");n.textContent="+ Track",n.className="add-track",n.onclick=()=>{this.show.tracks.push(lu()),this.changed(),this.renderLabels(),this.timeline.draw()},t.appendChild(n)}renderInspector(t){this.renderLabels(),$n(null);let e=this.show,n=t?e.tracks.find(o=>o.id===t.track):void 0,s=t?.clip?n?.clips.find(o=>o.id===t.clip):void 0;this.side.innerHTML=`
      <div class="show-head"><button id="i-back" class="secondary">\u2190 All shows</button></div>
      <div id="i-body"></div>
      <details id="i-show" ${s||n?"":"open"}><summary>Show settings</summary><div id="i-settings"></div></details>
      <details id="i-ai" ${uu.has(this.showId)?"open":""}><summary>Create with AI</summary><div id="i-ai-body"></div></details>`,Dt("#i-back",this.side).onclick=()=>this.host.closed();let r=Dt("#i-body",this.side);s&&n?this.clipInspector(r,n,s):n?this.trackInspector(r,n):r.innerHTML=`<p class="hint">Click an empty spot on a track to add a clip. Drag a clip to move it (up or down to another track), drag its right edge to change its length, Delete removes it. Click the ruler to move the playhead; space plays. Scroll sideways with the trackpad (or shift + wheel) and pinch or ctrl + wheel to zoom.</p>
      <p class="hint">Tracks lower in the list win where they overlap.</p>`,this.settingsInspector(Dt("#i-settings",this.side));let a=Dt("#i-ai",this.side);a.ontoggle=()=>{a.open?(uu.add(this.showId),this.aiInspector(Dt("#i-ai-body",this.side))):uu.delete(this.showId)},a.open&&this.aiInspector(Dt("#i-ai-body",this.side))}async aiInspector(t){let e=this.showId,n=rm.get(e)??{direction:"",note:"",result:null,undo:null,busy:!1,error:""};rm.set(e,n);let s={configured:!1,hasPlan:!1};try{s=await(await fetch(`/api/ai/status?show=${encodeURIComponent(e)}`,{credentials:"same-origin"})).json()}catch{t.innerHTML='<p class="hint">Create with AI needs the ESPectacle server.</p>';return}let r=!!this.show.audioFile;t.innerHTML=s.configured?r?`<p class="hint">Claude listens to the music's shape (tempo, sections, loud and quiet parts, big hits), looks at your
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
           <div class="row"><button id="ai-change" ${n.busy||!this.analysis?"disabled":""}>Change the show</button></div>`:""}`:'<p class="hint">Choose the music first (Show settings \u2192 Choose music): Claude lights the show to it.</p>':'<p class="hint">Add an Anthropic API key in <b>Settings \u2192 AI</b> first.</p>';let a=t.querySelector("#ai-dir");a&&(a.oninput=()=>{n.direction=a.value});let o=t.querySelector("#ai-note");o&&(o.oninput=()=>{n.note=o.value});let l=async c=>{let h=this.analysis;if(!h)return;let u=this.show;if(!c&&u.tracks.some(y=>y.clips.length)&&!n.undo&&!confirm("Replace this show's tracks with Claude's? (Undo brings them back.)"))return;let d=u.bpm??h.bpm,f=u.bpm?u.beatOffset:h.beatOffset,g=Wp(h.envelope,100,h.duration,d,f);n.busy=!0,n.error="",this.aiInspector(t);try{let y=await fetch("/api/ai/show",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({showId:e,song:g,direction:n.direction,note:c?n.note:void 0})}),m=await y.json().catch(()=>({}));if(!y.ok)throw new Error(m.error??`HTTP ${y.status}`);let p=this.show;n.undo||(n.undo=structuredClone(p.tracks)),p.tracks=m.tracks,p.bpm==null&&g.bpm&&(p.bpm=g.bpm,p.beatOffset=g.beatOffset),n.result={notes:m.notes??"",warnings:m.warnings??[],model:m.model??""},c&&(n.note=""),this.changed(),this.timeline.draw()}catch(y){n.error=y.message}finally{n.busy=!1,this.exists&&this.renderInspector(this.timeline.selection)}};t.querySelector("#ai-go")?.addEventListener("click",()=>{l(!1)}),t.querySelector("#ai-change")?.addEventListener("click",()=>{l(!0)}),t.querySelector("#ai-undo")?.addEventListener("click",()=>{n.undo&&(this.show.tracks=n.undo,n.undo=null,n.result=null,this.changed(),this.timeline.draw(),this.renderInspector(null))})}clipInspector(t,e,n){t.innerHTML=`<div id="c-look"></div><div id="c-curve"></div>
      <h2>Timing</h2>
      <div class="row"><label class="field">Start (s) <input id="c-start" type="number" step="0.05" min="0" value="${n.start.toFixed(2)}"></label>
      <label class="field">Length (s) <input id="c-dur" type="number" step="0.05" min="0.1" value="${n.duration.toFixed(2)}"></label></div>
      <div class="row"><button id="c-dup">Duplicate</button><button id="c-play">Play from here</button><button id="c-del" class="danger">Delete</button></div>`;let s=(a,o=!1)=>{a(),this.timeline.template={fx:n.fx,pal:n.pal,bri:n.bri,scl:n.scl,c1:n.c1,c2:n.c2,beats:n.beats,seconds:n.seconds,dirYaw:n.dirYaw??null,dirPitch:n.dirPitch??null,text:n.text??null,media:n.media??null,target:n.target??null,mediaFrom:n.mediaFrom??null,mediaTo:n.mediaTo??null},this.changed(),this.timeline.draw(),o&&this.renderInspector(this.timeline.selection)};ec(Dt("#c-look",t),n,{bpm:this.show.bpm,edit:s}),tm(Dt("#c-curve",t),n,this.show.bpm,s);let r=(a,o)=>{let l=t.querySelector(a);l&&(l.oninput=()=>s(()=>o(Number(l.value))))};r("#c-start",a=>{a>=0&&(n.start=a)}),r("#c-dur",a=>{a>0&&(n.duration=a)}),Dt("#c-dup",t).onclick=()=>{let a={...n,id:Pe(),start:n.start+n.duration,curve:n.curve?structuredClone(n.curve):null};e.clips.push(a),e.clips.sort((o,l)=>o.start-l.start),this.changed(),this.timeline.select({track:e.id,clip:a.id})},Dt("#c-play",t).onclick=()=>{this.seek(n.start),this.playing||this.play()},Dt("#c-del",t).onclick=()=>this.deleteClip(e.id,n.id)}deleteClip(t,e){let n=this.show.tracks.find(s=>s.id===t);n&&(n.clips=n.clips.filter(s=>s.id!==e),this.changed(),this.timeline.select({track:t}))}trackInspector(t,e){let n=this.host.data(),s=this.show.tracks.indexOf(e);t.innerHTML=`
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
      </div>`;let r=o=>{o(),this.changed(),this.renderInspector(this.timeline.selection),this.timeline.draw()};Dt("[data-all]",t).onchange=()=>r(()=>{e.targets=[]}),t.querySelectorAll("[data-plant]").forEach(o=>o.onchange=()=>r(()=>{let l=o.dataset.plant;e.targets=o.checked?[...e.targets,l]:e.targets.filter(c=>c!==l)})),t.querySelectorAll("[name=tog]").forEach(o=>o.onchange=()=>r(()=>{e.together=o.value==="1"})),Dt("#t-mute",t).onchange=o=>r(()=>{e.muted=o.target.checked});let a=o=>r(()=>{let l=this.show.tracks;[l[s],l[s+o]]=[l[s+o],l[s]]});Dt("#t-up",t).onclick=()=>a(-1),Dt("#t-down",t).onclick=()=>a(1),Dt("#t-del",t).onclick=()=>{e.clips.length&&!confirm(`Delete this track and its ${e.clips.length} clips?`)||(this.show.tracks.splice(s,1),this.changed(),this.timeline.select(null))}}settingsInspector(t){let e=this.show;t.innerHTML=`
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
      <label class="slider">Music volume: <span id="s-volv">${Math.round(e.volume??100)}</span>% <input id="s-vol" type="range" min="0" max="200" step="5" value="${Math.round(e.volume??100)}"></label>
      <p class="hint">For this show's song on every speaker (Home Assistant and the controllers'), and here. Over 100% boosts a quiet song
        (a limiter keeps it from distorting).</p>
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
        either way.</p>`;let n=(c,h=!1)=>{c(),this.changed(),this.timeline.draw(),h&&this.renderInspector(this.timeline.selection)};Dt("#s-name",t).onchange=c=>n(()=>{e.name=c.target.value||"Show"});let s=Dt("#s-file",t);Dt("#s-choose",t).onclick=()=>s.click(),s.onchange=()=>{s.files?.[0]&&this.uploadMusic(s.files[0])};let r=t.querySelector("#s-len");r&&(r.onchange=()=>n(()=>{e.duration=Math.max(5,Number(r.value))})),Dt("#s-bpm",t).onchange=c=>n(()=>{let h=Number(c.target.value);e.bpm=h>0?h:null}),Dt("#s-off",t).onchange=c=>n(()=>{e.beatOffset=Number(c.target.value)||0}),Dt("#s-half",t).onclick=()=>n(()=>{e.bpm&&(e.bpm/=2)},!0),Dt("#s-double",t).onclick=()=>n(()=>{e.bpm&&(e.bpm*=2)},!0),Dt("#s-detect",t).onclick=()=>n(()=>{this.analysedBpm?.bpm&&(e.bpm=this.analysedBpm.bpm,e.beatOffset=this.analysedBpm.offset)},!0),Dt("#s-here",t).onclick=()=>n(()=>{let c=this.timeline.position;e.beatOffset=e.bpm?c%(60/e.bpm):c},!0);let a=Dt("#s-vol",t);a.oninput=()=>{Dt("#s-volv",t).textContent=a.value,this.music.volume=Number(a.value)/100},a.onchange=()=>n(()=>{let c=Number(a.value);e.volume=c===100?null:c});let o=(c,h)=>n(()=>{e[c]=h==null||!Number.isFinite(h)?null:Math.min(Math.max(0,Math.round(h*20)/20),e.duration),e.trimStart!=null&&e.trimEnd!=null&&e.trimEnd-e.trimStart<.5&&(e[c==="trimStart"?"trimEnd":"trimStart"]=null),e.trimStart===0&&(e.trimStart=null),e.trimEnd!=null&&e.trimEnd>=e.duration&&(e.trimEnd=null)},!0);Dt("#s-tstart",t).onchange=c=>{let h=c.target.value;o("trimStart",h===""?null:Number(h))},Dt("#s-tend",t).onchange=c=>{let h=c.target.value;o("trimEnd",h===""?null:Number(h))},Dt("#s-tstart-here",t).onclick=()=>o("trimStart",this.timeline.position),Dt("#s-tend-here",t).onclick=()=>o("trimEnd",this.timeline.position),Dt("#s-tclear",t).onclick=()=>n(()=>{e.trimStart=null,e.trimEnd=null},!0),Dt("#s-stream",t).onchange=c=>n(()=>{e.stream=c.target.checked});let l=Dt("#s-lat",t);l.oninput=()=>{Dt("#s-latv",t).textContent=l.value},l.onchange=()=>n(()=>{e.latencyMs=Number(l.value)})}};function du(i,t,e,n){let s=t.shows;i.innerHTML=`<div class="show-list">${s.map(r=>{let a=r.tracks.reduce((o,l)=>o+l.clips.length,0);return`<div class="show-item" data-id="${r.id}"><div><b>${xn(r.name)}</b><br><small>${xn(r.audioName??"No music")} \xB7 ${a} clip${a===1?"":"s"}${r.bpm?` \xB7 ${Math.round(r.bpm)} BPM`:""}</small></div>
      <button data-del="${r.id}" class="secondary" title="Delete show">\u2715</button></div>`}).join("")}</div><button id="new-show">+ New show</button>
  <p class="hint">Shows made here appear in the app (and the other way round). Play them on the real lights from the app.</p>`,i.querySelectorAll(".show-item").forEach(r=>r.onclick=a=>{a.target.dataset.del||e(r.dataset.id)}),i.querySelectorAll("[data-del]").forEach(r=>r.onclick=()=>{let a=s.find(o=>o.id===r.dataset.del);!a||!confirm(`Delete the show "${a.name}"?`)||(t.shows=s.filter(o=>o!==a),n(),du(i,t,e,n))}),Dt("#new-show",i).onclick=()=>{let r=Vp({id:Pe(),name:`Show ${s.length+1}`,tracks:[lu()]});t.shows=[...s,r],n(),e(r.id)}}var Db=[...Jn,...Ua.filter(i=>i.textFx)],am=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),om=i=>`#${(i&16777215).toString(16).padStart(6,"0")}`,ms=null,wa=null,Ub=new Set;async function cm(){try{let i=await fetch("/api/props/looks",{credentials:"same-origin"});ms=i.ok?await i.json():null}catch{ms=null}}function Nb(){return ms?.looks??{}}async function Ea(){await cm();for(let i of Ub)i()}setInterval(()=>{document.hidden||Ea()},15e3);Ea();async function lm(i,t){let e=await fetch("/api/props/look",{method:"PUT",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify({prop:i,look:t})});if(!e.ok)throw new Error((await e.json().catch(()=>({}))).error??`${e.status}`);await Ea()}function rc(i,t){if(!ms&&!wa&&(wa=cm().finally(()=>{wa=null})),wa){wa.then(()=>rc(i,t));return}if(!ms){i.innerHTML="";return}if(!(t.id in ms.own)){i.innerHTML='<h3>Own look</h3><p class="hint">Only the first 30 props, once they have LEDs mapped, can have their own look.</p>';return}let e=ms.looks[t.id]??null,n=e?{...e}:{on:!0,fx:202,pal:1,bri:255,spd:96,scl:128,c1:16777215,c2:40960,fixed:!0,text:null,target:null},s=de(n.fx)??Jn[0],r=cr(n.text,!!s.usesTarget);i.innerHTML=`<h3>Own look</h3>
    <label class="check"><input type="checkbox" data-own ${e?"checked":""}> Always show its own look</label>
    <p class="hint">When no show is running, this prop shows the look below whatever the main look is. Shows still take
      over every prop; it comes back when they end. Marquee and Countdown need the updated controller firmware.</p>
    <div data-body ${e?"":"hidden"}>
      <div class="grid2">
        <label class="field">Effect <select data-k="fx">${Db.map(d=>`<option value="${d.id}" ${d.id===n.fx?"selected":""}>${d.name}</option>`).join("")}</select></label>
        ${s.usesPalette?`<label class="field">Palette <select data-k="pal">${un.map(d=>`<option value="${d.id}" ${d.id===n.pal?"selected":""}>${d.name}</option>`).join("")}</select></label>`:""}
        ${s.usesColor1||s.usesPalette&&n.pal===0||s.textFx?`<label class="field">Colour 1 <input data-k="c1" type="color" value="${om(n.c1)}"></label>`:""}
        ${s.usesColor2||s.usesPalette&&n.pal===0?`<label class="field">Colour 2 <input data-k="c2" type="color" value="${om(n.c2)}"></label>`:""}
      </div>
      <label class="slider">Brightness <input data-k="bri" type="range" min="1" max="255" value="${n.bri}"></label>
      <label class="slider">Speed <input data-k="spd" type="range" min="0" max="255" value="${n.spd}"></label>
      <label class="slider">${s.scaleLabel??"Scale"} <input data-k="scl" type="range" min="0" max="255" value="${n.scl}"></label>
      ${s.usesTarget?`<label class="field">While counting <input data-t="during" maxlength="64" value="${am(r.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
        <p class="hint">%d days \xB7 %D \u201C24 days\u201D (the clock on the last day) \xB7 %h, %m, %s hours, minutes, seconds \xB7 %t 05:12:09</p>`:""}
      ${s.usesText?`<label class="field">${s.usesTarget?"When it gets there, show":"Text"} <input data-t="after" maxlength="64" value="${am(r.after)}" placeholder="${s.usesTarget?"MERRY CHRISTMAS":"Merry Christmas"}"></label>
        <label class="field">Font <select data-t="font"><option value="0">Bold</option><option value="1" ${r.font?"selected":""}>Thin</option></select></label>`:""}
      ${s.usesTarget?`<label class="field">Count down to <input data-target type="datetime-local" value="${n.target?gr(n.target):""}"></label><p class="hint">Empty: Christmas Day.</p>`:""}
      <p class="hint" data-status></p>
    </div>`;let a=d=>i.querySelector(d),o=a("[data-status]"),l,c=(d=!1)=>{clearTimeout(l),l=setTimeout(async()=>{try{await lm(t.id,n),o&&(o.textContent=""),d&&rc(i,t)}catch(f){o&&(o.textContent=`Couldn't save: ${f.message}`)}},d?0:300)};a("[data-own]").onchange=async d=>{let f=d.target.checked;a("[data-body]").hidden=!f;try{await lm(t.id,f?{...n,fixed:!0}:null)}catch(g){alert(`Couldn't save: ${g.message}`)}},i.querySelectorAll("[data-k]").forEach(d=>{d.oninput=d.onchange=()=>{let f=d.dataset.k;n[f]=d.type==="color"?parseInt(d.value.slice(1),16):Number(d.value),n.fixed=!0,c(f==="fx"||f==="pal")}});let h=()=>{n.text=hr(Number(a('[data-t="font"]')?.value??0),a('[data-t="during"]')?.value??"",a('[data-t="after"]')?.value??"",!!s.usesTarget)||null,c()};i.querySelectorAll("[data-t]").forEach(d=>{d.oninput=d.onchange=h});let u=a("[data-target]");u&&(u.onchange=()=>{n.target=yr(u.value),c()})}function hm(i,t,e,n){let s=Nb(),r=[];return i.plants.forEach((a,o)=>{let l=s[a.id];if(!l||o>=30||!en(i,a))return;let c=vi(o),h=l.on?Math.round(255*Math.pow(Math.min(Math.max(l.bri,0),255)/255,1/2.2)):0;r.push({zone:c,fx:l.fx,pal:l.pal,bri:h,scl:l.scl,rate:Ms(l.spd),c1:l.c1,c2:l.c2,mode:0,group:[0,0,0,2048,-2048,4096,2048],ms:e,dir:null,text:fi(l.fx)?{text:Ma(l.text),box:ba(t,[c],null),target:l.fx===202?Sa(l.target,e,n):0}:null})}),r}var um=i=>i===0?"straight ahead":`${Math.abs(i)}\xB0 ${i>0?"right":"left"}`,Ke=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Oi=new Set;function fu(i,t){let e=t.data(),n=()=>fu(i,t);i.innerHTML=`
    <details class="plant yard" ${Oi.has("yard")?"open":""}>
      <summary class="title"><span class="name">Yard</span><span class="sub" data-front-sum>street ${um(e.yard?.front??0)}</span></summary>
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
      ${["panel","grid","cone","polyline","circle","arch","rings"].map(c=>`<button data-add="${c}">${Ss[c]}</button>`).join("")}
      <button data-add="scan" title="A prop you'll scan with the iPhone or Android app">Prop to scan</button>
    </div>
    <p class="hint">Scan props with the iPhone app, or on Android with the
      <a href="https://github.com/spinbot/espectacle/blob/main/android/README.md" target="_blank" rel="noopener">ESPectacle scanner</a>
      (connect it to <code>${Ke(location.host)}</code>). Add the prop and wire it here first.</p>
    <div id="plant-list"></div>`;let s=i.querySelector("details.yard");s.ontoggle=()=>{s.open?Oi.add("yard"):Oi.delete("yard")};let r=i.querySelector("[data-front]"),a=i.querySelector("[data-front-num]"),o=c=>{c=Math.round((c+540)%360-180),e.yard={...e.yard??{},front:c},r.value=a.value=String(c),i.querySelector("[data-front-sum]").textContent=`street ${um(c)}`,t.changed()};r.oninput=()=>o(Number(r.value)),a.onchange=()=>{Number.isFinite(Number(a.value))&&o(Number(a.value))},i.querySelectorAll("[data-nudge]").forEach(c=>c.onclick=()=>o((e.yard?.front??0)+Number(c.dataset.nudge))),i.querySelector("[data-look-street]").onclick=()=>t.lookFromStreet(),i.querySelectorAll("[data-add]").forEach(c=>c.onclick=()=>{let h=c.dataset.add,u={id:Pe(),name:h==="scan"?`Prop ${e.plants.length+1}`:`${Ss[h].split(" ")[0]} ${e.plants.length+1}`,x:0,y:0,z:0,rotation:0,map:null};h!=="scan"&&(u.shape=In(h),u.map=Wi(u.shape),u.parts=[]),e.plants.push(u),Oi.add(u.id),t.changed(),n()});let l=i.querySelector("#plant-list");e.plants.forEach((c,h)=>l.appendChild(kb(c,h,t,n))),e.plants.length||(l.innerHTML='<p class="hint">No props yet. Add a prop to scan (then scan it with the iPhone or Android app), or a drawn shape above.</p>')}function kb(i,t,e,n){let s=e.data(),r=document.createElement("details");r.className="plant",r.open=Oi.has(i.id),r.ontoggle=()=>{r.open?Oi.add(i.id):Oi.delete(i.id)};let a=()=>{let m=bs(s,i),p=i.map?.leds.length??0;return en(s,i)?`${p} LEDs`:i.shape?m?`<span class="warn">wired ${m}, shape ${p}</span>`:'<span class="warn">not wired</span>':i.map?`<span class="warn">wired ${m}, scan ${p}</span>`:m?"not scanned":"no LEDs"};r.innerHTML=`<summary class="title"><span class="chip" style="background:${e.plantColor(t)}"></span>
      <span class="name">${Ke(i.name)}</span><span class="sub" data-summary>${i.shape?Ss[i.shape.kind]+" \xB7 ":""}${a()}</span></summary>
    <label class="field">Name <input data-name value="${Ke(i.name)}"></label>
    <div class="grid" data-pos></div>
    <div data-shape></div>
    <div data-wiring></div>
    <div data-ledit-wrap></div>
    <div data-ownlook></div>
    <div data-from-backup></div>
    <div class="row actions"><button data-clone>Clone</button>
      <label class="button-like" title="Put back this prop's scan or shape from a backup file, leaving everything else as it is">Restore 3D from a backup\u2026<input type="file" accept=".gz,.tgz,application/gzip" data-backup3d hidden></label>
      <button data-delete class="danger">Delete</button></div>`;let o=()=>{},l=()=>{e.changed();let m=r.querySelector("[data-summary]");m.innerHTML=`${i.shape?Ss[i.shape.kind]+" \xB7 ":""}${a()}`,o()},c=r.querySelector("[data-name]");c.oninput=()=>{i.name=c.value,r.querySelector(".name").textContent=i.name,e.changed()};let h=r.querySelector("[data-pos]");for(let[m,p,b]of[["x","X (m)",.05],["y","Y (m)",.05],["z","Z (m)",.05],["rotation","Turn (\xB0)",5]]){let x=document.createElement("label");x.textContent=p;let v=document.createElement("input");v.type="number",v.step=String(b),v.value=String(Math.round(i[m]*100)/100),v.oninput=()=>{let T=Number(v.value);Number.isFinite(T)&&(i[m]=T,e.changed())},x.appendChild(v),h.appendChild(x)}i.shape&&pm(r.querySelector("[data-shape]"),i,()=>{i.map=Wi(i.shape),l()});let u=r.querySelector("[data-wiring]"),d=()=>{let m=jn(s,i),p=!!i.parts?.length||i.parts!=null&&!m.length||!!i.shape;if(u.innerHTML="<h3>Wiring</h3>",p){let b=i.parts??(i.parts=[]),x=b.map((v,T)=>{let _=s.controllers.find(w=>w.id===v.controller);return`<div class="part" data-k="${T}">
          <select data-f="controller">${s.controllers.map(w=>`<option value="${Ke(w.id)}" ${w.id===v.controller?"selected":""}>${Ke(w.name)}</option>`).join("")}</select>
          <select data-f="string">${(_?.strings??[]).map((w,R)=>`<option value="${R}" ${R===v.string?"selected":""}>String ${R+1} (${w.count})</option>`).join("")}</select>
          <label>From LED <input data-f="start" type="number" min="1" value="${v.start+1}"></label>
          <label>Count <input data-f="count" type="number" min="1" value="${v.count}"></label>
          <button data-remove title="Remove this range">\u2715</button></div>`}).join("");u.innerHTML+=`<div class="parts">${x}</div>
        <div class="row"><button data-add-part>+ LED range</button></div>
        <p class="hint" data-wstatus></p>
        <p class="hint">LEDs are numbered from 1 along each string. Ranges run one after another, in this order.${i.shape?"":" A scan follows its LEDs: rewire freely (other controllers, strings or ranges) as long as the same LEDs stay in the same order."}</p>`,u.querySelectorAll(".part").forEach(v=>{let T=b[Number(v.dataset.k)];v.querySelectorAll("[data-f]").forEach(_=>{_.onchange=_.oninput=()=>{let w=_.dataset.f;if(w==="controller"){T.controller=_.value,T.string=0,l(),d();return}let R=Math.max(0,Math.round(Number(_.value)));Number.isFinite(R)&&(w==="start"?T.start=Math.max(0,R-1):w==="string"?T.string=R:T.count=Math.max(1,R),l())}}),v.querySelector("[data-remove]").onclick=()=>{b.splice(b.indexOf(T),1),l(),d()}}),u.querySelector("[data-add-part]").onclick=()=>{b.push(dm(s,i)),l(),d()}}else{let b=new Map(s.plants.map(v=>[v.id,v.name])),x=s.controllers.flatMap(v=>v.strings.map((T,_)=>({c:v,s:T,si:_})));u.innerHTML+=`<p class="hint">Tick the strings on this prop. A string belongs to one prop; to share one between props, use LED ranges.</p>
        <div class="string-pick">${x.map(({c:v,s:T,si:_})=>{let w=T.plantID&&T.plantID!==i.id?b.get(T.plantID):null;return`<label class="check"><input type="checkbox" data-str="${Ke(v.id)}#${_}" ${T.plantID===i.id?"checked":""}>
            <span>${Ke(v.name)} \xB7 string ${_+1} \xB7 ${T.count} LEDs <span class="sub">GPIO ${T.pin}${w?` \xB7 on ${Ke(w)}`:""}</span></span></label>`}).join("")||'<p class="hint">No controllers yet: add them on the Devices tab.</p>'}</div>
        <button data-to-parts>Use LED ranges</button>
        <p class="hint" data-wstatus></p>`,u.querySelectorAll("[data-str]").forEach(v=>v.onchange=()=>{let[T,_]=v.dataset.str.split("#"),w=s.controllers.find(R=>R.id===T)?.strings[Number(_)];if(w){if(v.checked&&w.plantID&&w.plantID!==i.id&&!confirm(`That string is on ${b.get(w.plantID)??"another prop"}. Move it to ${i.name}?`)){v.checked=!1;return}w.plantID=v.checked?i.id:null,e.changed(),n()}}),u.querySelector("[data-to-parts]").onclick=()=>{i.parts=m.map(v=>({controller:v.controller.id,string:v.stringIndex,start:0,count:v.count})),i.parts.length||i.parts.push(dm(s,i)),l(),d()}}o=()=>{let b=u.querySelector("[data-wstatus]");if(!b)return;let x=bs(s,i),v=i.map?.leds.length??0,T=Fb(s,i),_=[];i.map&&x!==v?_.push(`<span class="warn">It's wired to ${x} LEDs but the ${i.shape?"shape":i.map.portable?"copied shape":"scan"} has ${v}.</span>`):x&&_.push(`${x} LEDs.`),T.length&&_.push(`<span class="warn">Shares LEDs with ${T.map(Ke).join(", ")}.</span>`),b.innerHTML=_.join(" ");let w=(E,M,C)=>{let L=document.createElement("button");L.textContent=E,L.title=M,L.onclick=()=>{C(),l(),d()},b.append(" ",L)};if(i.map&&!i.shape&&x>0&&x!==v){let E=Math.abs(x-v);x<v?(w(`Use the first ${x}`,`Keep the positions of scanned LEDs 1\u2013${x} (the strip was shortened at its far end)`,()=>{i.map=Ar(i.map,x,!0)}),w(`Use the last ${x}`,`Keep the positions of scanned LEDs ${v-x+1}\u2013${v} (the strip was shortened where the data comes in)`,()=>{i.map=Ar(i.map,x,!1)})):(w(`Add ${E} at the end`,`LEDs were added at the far end; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=Ar(i.map,x,!0)}),w(`Add ${E} at the start`,`LEDs were added where the data comes in; find them with a top-up scan ("Scan the LEDs that aren't green" on iPhone, "Scan the rest" on Android)`,()=>{i.map=Ar(i.map,x,!1)}))}if(i.map&&!i.shape&&!i.map.portable&&x===v&&x>1&&w("Reverse LED order","The data now goes in at the other end of the same LEDs",()=>{i.map=ju(i.map)}),i.map&&x!==v&&(i.parts?.length??0)>0){let E=document.createElement("button");E.textContent=`Make the last range fit (${v} LEDs)`,E.onclick=()=>{let M=i.parts[i.parts.length-1];M.count=Math.max(1,M.count+v-x),l(),d()},b.append(" ",E)}},o()};d();let f=r.querySelector("[data-ledit-wrap]");(()=>{if(i.shape||!en(s,i)){f.innerHTML="";return}f.innerHTML=`<h3>LED positions</h3><div data-ledit></div>
      <button data-ledit-start>Fine-tune LED positions\u2026</button>`;let m=f.querySelector("[data-ledit-start]");m.onclick=()=>{m.hidden=!0,e.editLEDs(i,f.querySelector("[data-ledit]"),()=>{m.hidden=!1})}})(),rc(r.querySelector("[data-ownlook]"),i);let y=r.querySelector("[data-from-backup]");return r.querySelector("[data-backup3d]").onchange=async m=>{let p=m.target,b=p.files?.[0];if(p.value="",!b)return;y.innerHTML='<p class="hint">Reading the backup\u2026</p>';let x,v;try{let M=await fetch("/api/backup/props",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/gzip"},body:b}),C=await M.json().catch(()=>({}));if(!M.ok)throw new Error(C.error??`HTTP ${M.status}`);x=C.props.filter(L=>L.map?.leds?.length),v=C.updated??null}catch(M){y.innerHTML=`<p class="hint warn">Couldn't read it: ${Ke(M.message)}</p>`;return}if(!x.length){y.innerHTML='<p class="hint warn">No prop in that backup has a scan or shape.</p>';return}let T=x.find(M=>M.id===i.id)??x.find(M=>M.name.trim().toLowerCase()===i.name.trim().toLowerCase())??x[0],_=M=>new Date((M.map.date+978307200)*1e3).toLocaleDateString(),w=M=>M.shape?Ss[M.shape.kind]:M.map.portable?"copied shape":"scan";y.innerHTML=`<h3>Restore 3D from a backup</h3>
      <p class="hint">From ${Ke(b.name)}${v?` (saved ${Ke(new Date(v).toLocaleString())})`:""}. Only this prop's LED positions change; its wiring and everything else stay as they are.</p>
      <label class="field">Take the 3D of <select data-bp>${x.map(M=>`<option value="${Ke(M.id)}" ${M===T?"selected":""}>${Ke(M.name)} \xB7 ${w(M)} \xB7 ${M.map.leds.length} LEDs \xB7 ${_(M)}</option>`).join("")}</select></label>
      <label class="check"><input type="checkbox" data-bp-pos> Also its place in the yard (X, Y, Z and turn)</label>
      <p class="hint" data-bp-note></p>
      <div class="row"><button data-bp-go>Restore</button><button data-bp-cancel>Cancel</button></div>`;let R=y.querySelector("[data-bp]"),E=()=>{let M=x.find(I=>I.id===R.value),C=bs(s,i),L=M.map.leds.length;y.querySelector("[data-bp-note]").innerHTML=C&&C!==L?`<span class="warn">This prop is wired to ${C} LEDs and that ${w(M)} has ${L}.</span> You can fix it afterwards under Wiring.`:""};R.onchange=E,E(),y.querySelector("[data-bp-cancel]").onclick=()=>{y.innerHTML=""},y.querySelector("[data-bp-go]").onclick=()=>{let M=x.find(C=>C.id===R.value);confirm(`Replace ${i.name}'s LED positions with the ${w(M)} of ${M.name} from the backup?`)&&(i.map=JSON.parse(JSON.stringify(M.map)),i.shape=M.shape?JSON.parse(JSON.stringify(M.shape)):null,y.querySelector("[data-bp-pos]").checked&&(i.x=M.x,i.y=M.y,i.z=M.z,i.rotation=M.rotation),e.changed(),n())}},r.querySelector("[data-clone]").onclick=()=>{let m=JSON.parse(JSON.stringify(i));m.id=Pe(),m.name=`${i.name} copy`,m.x=i.x+.5,m.parts=[],m.map&&(m.map.portable=!0),s.plants.splice(t+1,0,m),Oi.add(m.id),e.changed(),n()},r.querySelector("[data-delete]").onclick=()=>{if(confirm(`Delete ${i.name}?`)){s.plants.splice(s.plants.indexOf(i),1);for(let m of s.controllers)for(let p of m.strings)p.plantID===i.id&&(p.plantID=null);e.changed(),n()}},r}function dm(i,t){let e=Pc(i),n=Math.max(1,(t.map?.leds.length??0)-bs(i,t))||50;for(let r of i.controllers){let a=e.get(r.id),o=0;for(let l=0;l<r.strings.length;l++){let c=r.strings[l],h=-1;for(let u=0;u<c.count;u++)a[o+u]&&a[o+u]!==t.id&&(h=u);if(h<c.count-1)return{controller:r.id,string:l,start:h+1,count:Math.min(n,c.count-h-1)};o+=c.count}}return{controller:i.controllers[0]?.id??"",string:0,start:0,count:n}}function Fb(i,t){let e=new Set;for(let s of jn(i,t))for(let r=0;r<s.count;r++)e.add(`${s.controller.id}/${s.stringIndex}/${s.start+r}`);let n=[];for(let s of i.plants)s!==t&&jn(i,s).some(r=>{for(let a=0;a<r.count;a++)if(e.has(`${r.controller.id}/${r.stringIndex}/${r.start+a}`))return!0;return!1})&&n.push(s.name);return n}function pm(i,t,e){let n=t.shape,s=(x,v,T=.05,_=0)=>`<label>${v} <input data-n="${x}" type="number" step="${T}" min="${_}" value="${n[x]}"></label>`,r=(x,v)=>`<label class="check"><input data-c="${x}" type="checkbox" ${n[x]?"checked":""}> ${v}</label>`,a=(x,v,T)=>`<label>${v} <select data-s="${x}">${T.map(([_,w])=>`<option value="${_}" ${String(n[x])===_?"selected":""}>${w}</option>`).join("")}</select></label>`,o=()=>`<label>LEDs by <select data-countmode><option value="n" ${n.perMetre?"":"selected"}>Number</option>
      <option value="m" ${n.perMetre?"selected":""}>Per metre</option></select></label>
    ${n.perMetre?s("perMetre","LEDs per metre",1,1):s("count",n.kind==="cone"&&!n.spiral?"LEDs (all strands)":"LEDs",1,1)}`,l="";switch(n.kind){case"grid":l=s("width","Width (m)")+s("height","Height (m)")+s("columns","Columns",1,1)+s("rows","Rows",1,1)+a("start","First LED",[["bottomLeft","Bottom left"],["bottomRight","Bottom right"],["topLeft","Top left"],["topRight","Top right"]])+a("vertical","Wired along",[["false","Rows"],["true","Columns"]])+r("zigzag","Zigzag (every other row runs back)");break;case"cone":l=s("height","Height (m)")+s("width","Bottom diameter (m)")+s("topWidth","Top diameter (m)")+a("spiral","Wired as",[["false","Strands, bottom to top"],["true","One spiral"]])+(n.spiral?s("turns","Turns",.5,.5):s("columns","Strands",1,1)+r("zigzag","Zigzag (every other strand runs back)"))+a("start","First LED",[["bottom","Bottom"],["top","Top"]])+o();break;case"circle":l=s("width","Diameter (m)")+s("startAngle","First LED at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("flat","Lying flat (else standing, facing the street)")+o();break;case"arch":l=s("width","Span (m)")+s("height","Height (m)")+a("start","First LED",[["left","Left foot"],["right","Right foot"]])+o();break;case"polyline":l=r("reverse","First LED at the last point")+o();break;case"panel":{let x=`${n.columns}x${n.rows}`,v=["8x8","16x16","32x8","8x32"];l=`<label>Panel <select data-preset>${v.map(T=>`<option value="${T}" ${T===x?"selected":""}>${T.replace("x"," \xD7 ")}</option>`).join("")}
          <option value="" ${v.includes(x)?"":"selected"}>Custom</option></select></label><label>Column spacing (mm, across) <input data-pitch type="number" step="0.5" min="1" value="${Math.round((n.pitch??.01)*1e4)/10}"></label><label>Row spacing (mm, down) <input data-rowpitch type="number" step="0.5" min="1" value="${Math.round((n.rowPitch??n.pitch??.01)*1e4)/10}"></label>`+s("columns","Columns (per panel)",1,1)+s("rows","Rows (per panel)",1,1)+s("tilesX","Panels across",1,1)+s("tilesY","Panels down",1,1)+a("start","First LED",[["topLeft","Top left"],["topRight","Top right"],["bottomLeft","Bottom left"],["bottomRight","Bottom right"]])+a("vertical","Wired along",[["true","Columns"],["false","Rows"]])+r("zigzag","Zigzag (serpentine)");break}case"rings":{let x=n.ringCounts?.length?n.ringCounts.join(", "):"",v=$i.findIndex(_=>_.shape.ringCounts.join(", ")===x),T=(_,w,R,E=0)=>`<label>${w} <input ${_} type="number" step="0.5" min="${E}" value="${Math.round(R*1e4)/10}"></label>`;l=`<label>Rings <select data-ringpreset>${$i.map((_,w)=>`<option value="${w}" ${w===v?"selected":""}>${_.name}</option>`).join("")}
          <option value="list" ${v<0&&x?"selected":""}>My own LEDs per ring</option>
          <option value="even" ${x?"":"selected"}>Even LED spacing</option></select></label>`+(x?`<label>LEDs per ring, innermost first <input data-ringlist value="${x}" placeholder="1, 8, 12, 16"></label>`:s("rows","Number of rings",1,1)+T("data-pitch","LED spacing (mm; 30/m = 33.3)",n.pitch??.0333,1))+T("data-gap","Ring spacing (mm)",n.ringGap??.05)+T("data-inner","Innermost ring diameter (mm; 0 = one LED in the middle)",n.width)+a("start","Data comes in on",[["outer","The outer ring"],["inner","The inner ring"]])+s("startAngle","Each ring starts at (\xB0)",15,-360)+r("clockwise","Clockwise")+r("zigzag","Every other ring runs back")+r("flat","Lying flat (else standing, facing the street)");break}}let c=t.map?.leds.length??0;i.innerHTML=`<h3>Shape</h3><div class="grid shape">${l}</div>
    ${n.kind==="polyline"?`<div class="points">${n.points.map((x,v)=>`<div class="pt" data-k="${v}">
        <span class="sub">${v+1}</span>${["x","y","z"].map(T=>`<label>${T.toUpperCase()} <input data-a="${T}" type="number" step="0.05" value="${x[T]}"></label>`).join("")}
        <button data-del title="Remove point">\u2715</button></div>`).join("")}
      <button data-addpt>+ Point</button></div>`:""}
    <p class="hint" data-count>${c} LEDs. ${fm(n)}</p>`;let h=(x=!1)=>{e();let v=i.querySelector("[data-count]");v&&(v.textContent=`${t.map?.leds.length??0} LEDs. ${fm(n)}`),x&&pm(i,t,e)};i.querySelectorAll("[data-n]").forEach(x=>x.oninput=()=>{let v=Number(x.value);if(!Number.isFinite(v)||x.value==="")return;let T=x.dataset.n,_=["count","rows","columns","tilesX","tilesY"];n[T]=_.includes(T)?Math.max(1,Math.round(v)):v,h()}),i.querySelectorAll("[data-c]").forEach(x=>x.onchange=()=>{n[x.dataset.c]=x.checked,h()}),i.querySelectorAll("[data-s]").forEach(x=>x.onchange=()=>{let v=x.dataset.s,T=x.value==="true"?!0:x.value==="false"?!1:x.value;n[v]=T,h(!0)});let u=i.querySelector("[data-preset]");u&&(u.onchange=()=>{if(!u.value)return;let[x,v]=u.value.split("x").map(Number);n.columns=x,n.rows=v,h(!0)});let d=i.querySelector("[data-ringpreset]");d&&(d.onchange=()=>{if(d.value==="even"){let x=ws(n),v=n.width/2+(x.length-1)*(n.ringGap??.05);n.pitch=v>0?Math.round(2*Math.PI*v/x[x.length-1]*1e4)/1e4:n.pitch,n.ringCounts=[]}else d.value==="list"?n.ringCounts=ws(n):Object.assign(n,$i[Number(d.value)].shape,{ringCounts:[...$i[Number(d.value)].shape.ringCounts]});n.rows=ws(n).length,h(!0)});let f=i.querySelector("[data-ringlist]");f&&(f.onchange=()=>{let x=f.value.split(/[^0-9]+/).map(Number).filter(v=>v>0);x.length&&(n.ringCounts=x,n.rows=x.length,h(!0))});let g=(x,v)=>{let T=i.querySelector(x);T&&(T.oninput=()=>{let _=Number(T.value);T.value!==""&&_>=0&&(v(_/1e3),h())})};g("[data-gap]",x=>{n.ringGap=x}),g("[data-inner]",x=>{n.width=x});let y=i.querySelector("[data-pitch]");y&&(y.oninput=()=>{let x=Number(y.value);x>0&&(n.pitch=x/1e3,h())});let m=i.querySelector("[data-rowpitch]");m&&(m.oninput=()=>{let x=Number(m.value);x>0&&(n.rowPitch=x/1e3,h())});let p=i.querySelector("[data-countmode]");p&&(p.onchange=()=>{n.perMetre=p.value==="m"?30:null,h(!0)}),i.querySelectorAll(".pt").forEach(x=>{let v=n.points[Number(x.dataset.k)];x.querySelectorAll("[data-a]").forEach(T=>T.oninput=()=>{let _=Number(T.value);!Number.isFinite(_)||T.value===""||(v[T.dataset.a]=_,h())}),x.querySelector("[data-del]").onclick=()=>{n.points.splice(n.points.indexOf(v),1),h(!0)}});let b=i.querySelector("[data-addpt]");b&&(b.onclick=()=>{let x=n.points[n.points.length-1]??{x:0,y:0,z:0};n.points.push({x:x.x+.5,y:x.y,z:x.z}),h(!0)})}function fm(i){switch(i.kind){case"grid":return"Standing up, facing the street, bottom edge at the prop's height (Y).";case"cone":return"Strands start at the front and go round to the right (seen from above).";case"circle":return"0\xB0 is the right-hand side, 90\xB0 the top (away from the street when flat).";case"arch":return"Standing up, facing the street; turn the prop to angle it.";case"polyline":return"Points are in metres from the prop's position: X right, Y up, Z towards the street.";case"panel":return"Facing the street, bottom edge at the prop's height. Panels chain from the first-LED corner along each row of panels. Great for Marquee and Video.";case"rings":return`${ws(i).join(" + ")}. Facing the street, bottom edge at the prop's height. 0\xB0 is the right-hand side, 90\xB0 the top; rings are wired one after another.`}}var Ta=86400,Bi=i=>Array.isArray(i.scenes)?i.scenes:[];function mm(i){let{id:t,start:e,duration:n,beats:s,...r}=fr(0,1,i);return r}var pu=i=>({id:Pe(),targets:[],together:!1,muted:!1,look:mm(i)}),gm=i=>({id:Pe(),name:i,tracks:[pu({fx:1,pal:2})]});function ym(i){return{id:i.id,name:i.name??"Scene",tracks:(i.tracks??[]).map(t=>({id:t.id??Pe(),targets:t.targets??[],together:t.together??!1,muted:t.muted??!1,look:mm(t.look??{})}))}}function vm(i){return{id:i.id,name:i.name,audioFile:null,audioName:null,duration:Ta,bpm:null,beatOffset:0,latencyMs:0,tracks:i.tracks.map(t=>({id:t.id,targets:t.targets,together:t.together,muted:t.muted,clips:[{...fr(0,Ta),...t.look,id:t.id,start:0,duration:Ta,beats:null}]}))}}function ac(i,t){if(!t)return;let e=String(t).trim().toLowerCase(),n=Bi(i);return n.find(s=>s.id.toLowerCase()===e)??n.find(s=>s.name.toLowerCase()===e)}var Ob=31,Ca=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),gs=null,Aa=new Set;function mu(i){return gs?Bi(i).find(t=>t.id===gs)??null:null}function xr(i,t){let e=t.data(),n=mu(e);if(!n){gs=null,Bb(i,t);return}Hb(i,t,n)}function _m(i){return Array.isArray(i.scenes)||(i.scenes=[]),i.scenes}function Bb(i,t){let e=t.data(),n=Bi(e);i.innerHTML=`
    <p class="hint">A scene says what each prop shows \u2013 one effect per prop or group of props, with no timeline or music.
      Make one the normal look on the Look tab, or play it in a schedule.</p>
    <div class="show-list">${n.map(s=>`<div class="show-item" data-id="${s.id}"><div><b>${Ca(s.name)}</b><br>
      <small>${s.tracks.length} track${s.tracks.length===1?"":"s"}${e.state.scene===s.id?' \xB7 <span class="ok">the normal look</span>':""}</small></div>
      <button data-del="${s.id}" class="secondary" title="Delete scene">\u2715</button></div>`).join("")}</div>
    <button id="new-scene">+ New scene</button>`,i.querySelectorAll(".show-item").forEach(s=>s.onclick=r=>{r.target.dataset.del||(gs=s.dataset.id,xr(i,t))}),i.querySelectorAll("[data-del]").forEach(s=>s.onclick=()=>{let r=n.find(o=>o.id===s.dataset.del);if(!r)return;let a=e.state.scene===r.id?" It is the normal look: the lights go back to one effect.":"";confirm(`Delete the scene "${r.name}"?${a}`)&&(e.scenes=n.filter(o=>o!==r),e.state.scene===r.id&&t.useScene(null),t.save(),xr(i,t))}),i.querySelector("#new-scene").onclick=()=>{let s=gm(`Scene ${n.length+1}`);_m(e).push(s),t.save(),gs=s.id,Aa.add(s.tracks[0].id),xr(i,t)}}function xm(i,t){let e=t.targets.length?t.targets.map(s=>i.plants.find(r=>r.id===s)?.name??"?").join(", "):"All props",n=de(t.look.fx)?.name??`Effect ${t.look.fx}`;return`${Ca(e)}${t.together&&t.targets.length>1?" (as one)":""} \xB7 ${Ca(n)}${t.muted?" \xB7 muted":""}`}function Hb(i,t,e){let n=t.data(),s=n.state.scene===e.id;i.innerHTML=`
    <div class="show-head"><button id="sc-back" class="secondary">\u2190 All scenes</button></div>
    <label class="field">Name <input id="sc-name" value="${Ca(e.name)}"></label>
    <div class="row">${s?'<span class="ok">The normal look</span><button id="sc-stop" class="secondary">Use one effect instead</button>':'<button id="sc-use">Make it the normal look</button>'}</div>
    <p class="hint">The 3D view shows this scene while you edit it. Tracks lower in the list win where they share a
      prop; props in no track stay dark.</p>
    <div id="sc-tracks"></div>
    <div class="row"><button id="sc-add">+ Add track</button><button id="sc-dup" class="secondary">Duplicate scene</button></div>`;let r=()=>xr(i,t);i.querySelector("#sc-back").onclick=()=>{gs=null,r()};let a=i.querySelector("#sc-name");a.onchange=()=>{e.name=a.value.trim()||"Scene",t.save()},i.querySelector("#sc-use")?.addEventListener("click",async()=>{await t.useScene(e.id),r()}),i.querySelector("#sc-stop")?.addEventListener("click",async()=>{await t.useScene(null),r()}),i.querySelector("#sc-add").onclick=()=>{let l=e.tracks[e.tracks.length-1],c=pu(l?{...l.look}:void 0);e.tracks.push(c),Aa.add(c.id),t.save(),r()},i.querySelector("#sc-dup").onclick=()=>{let l=ym({...structuredClone(e),id:Pe(),name:`${e.name} copy`});l.tracks.forEach(c=>{c.id=Pe()}),_m(n).push(l),t.save(),gs=l.id,r()};let o=i.querySelector("#sc-tracks");e.tracks.forEach((l,c)=>{let h=document.createElement("details");h.className="plant scene-track",h.open=Aa.has(l.id),h.ontoggle=()=>{h.open?Aa.add(l.id):Aa.delete(l.id)},h.innerHTML=`<summary class="title"><span class="name">Track ${c+1}</span><span class="sub" data-sum>${xm(n,l)}</span></summary>
      <h3>Plays on</h3>
      <label class="check"><input type="checkbox" data-all ${l.targets.length===0?"checked":""}> All props</label>
      ${n.plants.map((g,y)=>`<label class="check"><input type="checkbox" data-plant="${g.id}" ${l.targets.includes(g.id)?"checked":""}>
        <span class="chip" style="background:${t.plantColor(y)}"></span>${Ca(g.name)}</label>`).join("")}
      <h3>Animate</h3>
      <label class="check"><input type="radio" name="tog-${l.id}" value="0" ${l.together?"":"checked"}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog-${l.id}" value="1" ${l.together?"checked":""}> All as one prop</label>
      <label class="check"><input type="checkbox" data-mute ${l.muted?"checked":""}> Mute</label>
      <div data-look></div>
      <div class="row">
        <button data-up ${c===0?"disabled":""}>Move up</button>
        <button data-down ${c===e.tracks.length-1?"disabled":""}>Move down</button>
        <button data-del class="danger">Delete track</button>
      </div>`;let u=()=>{h.querySelector("[data-sum]").innerHTML=xm(n,l)},d=(g,y=!1)=>{g(),t.save(),y?r():u()};h.querySelector("[data-all]").onchange=()=>d(()=>{l.targets=[]},!0),h.querySelectorAll("[data-plant]").forEach(g=>g.onchange=()=>d(()=>{let y=g.dataset.plant;l.targets=g.checked?[...l.targets,y]:l.targets.filter(m=>m!==y)},!0)),h.querySelectorAll(`[name="tog-${l.id}"]`).forEach(g=>g.onchange=()=>d(()=>{l.together=g.value==="1"})),h.querySelector("[data-mute]").onchange=g=>d(()=>{l.muted=g.target.checked}),ec(h.querySelector("[data-look]"),l.look,{edit:d});let f=g=>d(()=>{let y=e.tracks;[y[c],y[c+g]]=[y[c+g],y[c]]},!0);h.querySelector("[data-up]").onclick=()=>f(-1),h.querySelector("[data-down]").onclick=()=>f(1),h.querySelector("[data-del]").onclick=()=>{confirm(`Delete track ${c+1}?`)&&d(()=>{e.tracks.splice(c,1)},!0)},o.appendChild(h)}),e.tracks.length||(o.innerHTML='<p class="hint">No tracks: every prop stays dark. Add one.</p>')}var vr=null;function bm(i,t,e,n){let s=JSON.stringify(i)+t.plants.length;if(!vr||vr.key!==s||vr.layout!==e){let a=Xl(vm(i),t.plants,vi,Ob,e.groupFrame),o=ic(a,e,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone),l=new Map;a.forEach((c,h)=>{let u=o.seg[h];u&&l.set(c,{...u,str:o.texts[u.text-1]})}),vr={key:s,layout:e,segs:a,texts:l}}let r=n%(Ta*1e3);return[...mr(vr.segs,r).values()].map(a=>{let o=vr.texts.get(a);return{zone:a.zone,fx:a.fx,pal:a.pal,bri:a.bri,scl:a.scl,rate:a.rate,c1:a.c1,c2:a.c2,mode:a.mode,group:a.group,ms:n-a.p0,dir:a.dir,text:o?{text:o.str,box:o.box,target:o.target}:null}})}var zb=["not found (guessed)","between neighbours","one view + LiDAR","scanned or set by hand"],Vb=[.005,.01,.02,.05,.1],oc=class{constructor(t,e,n,s){this.host=t;this.plant=e;this.box=n;this.ended=s;t.view.onClick=(a,o)=>this.pick(a,o),document.addEventListener("keydown",this.keys,!0),this.timer=window.setInterval(()=>this.light(),800),this.before=t.view.saveView(),t.view.setFocus(e.id),this.render();let r=e.rotation*Math.PI/180;t.view.frameOn(this.placed().map(a=>a.yard),[Math.sin(r),Math.cos(r)])}sel=-1;step=.02;undo=[];anchor=-1;timer=0;stopped=!1;alone=!0;before;stop(){this.stopped||(this.stopped=!0,this.host.view.onClick&&(this.host.view.onClick=void 0),this.host.view.setMarker(null),this.host.view.setMarker(null,1),this.host.view.setFocus(null),this.host.view.flyTo(this.before),document.removeEventListener("keydown",this.keys,!0),clearInterval(this.timer),this.box.innerHTML="",this.ended())}alive(){let t=this.box.isConnected&&this.box.offsetParent!==null&&this.host.data().plants.includes(this.plant)&&!!this.plant.map;return t||this.stop(),t}placed(){return this.host.layout().placed.filter(t=>t.plantID===this.plant.id)}pick(t,e){if(!this.alive())return;let n=this.placed(),s=this.host.view.nearest(n.map(r=>r.yard),t,e);s>=0&&this.select(n[s].ledIndex)}select(t){let e=this.plant.map.leds.length;this.sel=(t%e+e)%e,this.render(),this.mark(),this.light()}mark(){let t=this.placed(),e=t.find(s=>s.ledIndex===this.sel),n=t.find(s=>s.ledIndex===this.anchor);this.host.view.setMarker(e?e.yard:null),this.host.view.setMarker(n&&this.anchor!==this.sel?n.yard:null,1)}run(){return this.anchor<0||this.sel<0||Math.abs(this.sel-this.anchor)<2?null:{lo:Math.min(this.sel,this.anchor),hi:Math.max(this.sel,this.anchor)}}straighten(){let t=this.run(),e=this.plant.map?.leds;if(!t||!e)return;let n=e[t.lo],s=e[t.hi],r=[],a=o=>Math.round(o*1e4)/1e4;for(let o=t.lo+1;o<t.hi;o++){let l=(o-t.lo)/(t.hi-t.lo);r.push({i:o,led:{...e[o]}}),e[o]={...e[o],x:a(n.x+(s.x-n.x)*l),y:a(n.y+(s.y-n.y)*l),z:a(n.z+(s.z-n.z)*l),quality:3,rescan:null}}this.undo.push(r),this.host.changed(),this.render(),this.mark()}light(){if(!this.alive()||this.sel<0)return;let t=this.placed().find(r=>r.ledIndex===this.sel),e=t&&this.host.layout().controllers.find(r=>r.id===t.controllerID);if(!t||!e)return;let n=new Uint8Array(e.geo.length*3),s=this.run();if(s)for(let r of this.placed())r.controllerID!==e.id||r.ledIndex<s.lo||r.ledIndex>s.hi||(r.ledIndex===s.lo||r.ledIndex===s.hi?n.fill(255,r.index*3,r.index*3+3):n[r.index*3+2]=60);n.fill(255,t.index*3,t.index*3+3),fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:n,headers:{"Content-Type":"application/octet-stream","X-Controllers":`${e.id}:${e.geo.length}`}}).catch(()=>{})}move(t,e,n){let s=this.plant.map?.leds[this.sel];if(!s)return;let r=this.plant.rotation*Math.PI/180,a=Math.cos(r),o=Math.sin(r);this.set({x:s.x+t*a-n*o,y:s.y+e,z:s.z+t*o+n*a})}set(t){let e=this.plant.map?.leds,n=e?.[this.sel];if(!e||!n)return;this.undo.push([{i:this.sel,led:{...n}}]);let s=r=>Math.round(r*1e4)/1e4;e[this.sel]={...n,x:s(t.x??n.x),y:s(t.y??n.y),z:s(t.z??n.z),quality:3,rescan:null},this.host.changed(),this.mark(),this.refreshValues()}nudge(t){let{right:e,toward:n}=this.host.view.viewAxes(),s=this.step;if(t==="up")this.move(0,s,0);else if(t==="down")this.move(0,-s,0);else{let[r,a]=t==="left"||t==="right"?e:n,o=t==="right"||t==="closer"?s:-s;this.move(r*o,0,a*o)}}keys=t=>{if(this.stopped||!this.alive())return;let e=t.target.tagName;if(e==="INPUT"||e==="SELECT"||e==="TEXTAREA")return;let n=this.plant.map.leds.length,s=!0;t.key==="["?this.select(this.sel<0?n-1:this.sel-1):t.key==="]"?this.select(this.sel+1):t.altKey&&this.sel>=0&&t.key==="ArrowLeft"?this.nudge("left"):t.altKey&&this.sel>=0&&t.key==="ArrowRight"?this.nudge("right"):t.altKey&&this.sel>=0&&t.key==="ArrowUp"?this.nudge(t.shiftKey?"further":"up"):t.altKey&&this.sel>=0&&t.key==="ArrowDown"?this.nudge(t.shiftKey?"closer":"down"):(t.metaKey||t.ctrlKey)&&t.key==="z"?this.undoLast():s=!1,s&&(t.preventDefault(),t.stopPropagation())};undoLast(){let t=this.undo.pop(),e=this.plant.map?.leds;if(!t||!e)return;for(let s of t)s.i<e.length&&(e[s.i]=s.led);this.host.changed();let n=t[0]?.i??this.sel;t.length===1&&n!==this.sel?this.select(n):(this.render(),this.mark())}refreshValues(){let t=this.plant.map?.leds[this.sel];if(!t)return;for(let s of["x","y","z"]){let r=this.box.querySelector(`[data-v="${s}"]`);r&&document.activeElement!==r&&(r.value=t[s].toFixed(3))}let e=this.box.querySelector("[data-q]");e&&(e.textContent=zb[t.quality]??"");let n=this.box.querySelector("[data-undo]");n&&(n.disabled=!this.undo.length)}render(){let t=this.plant.map,e=t.leds[this.sel],n=(r,a,o)=>`<button data-n="${r}" title="${o}">${a}</button>`;this.box.innerHTML=`<div class="ledit">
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
      <label class="field">Step <select data-step>${Vb.map(r=>`<option value="${r}" ${r===this.step?"selected":""}>${r*100} cm</option>`).join("")}</select></label>
      <div class="grid">${["x","y","z"].map(r=>`<label>${r.toUpperCase()} (m, prop) <input data-v="${r}" type="number" step="0.005"></label>`).join("")}</div>
      <h4>Straight run</h4>
      ${this.anchor<0?`<p class="hint">For a straight section: put each end in the right place, mark one end, select the other, then straighten.</p>
        <div class="row"><button data-anchor>Mark LED ${this.sel+1} as one end</button></div>`:`
        <p class="hint">One end: LED ${this.anchor+1} (cyan ring). ${this.run()?`Other end: LED ${this.sel+1}.`:"Now select the other end (click it, or use \u2039 \u203A)."}</p>
        <div class="row">${this.run()?`<button data-straighten>Straighten the ${this.run().hi-this.run().lo-1} LEDs between</button>`:""}
          <button data-anchor-clear>Clear the end</button></div>`}`:""}
      <div class="row"><button data-undo title="Undo (Ctrl/\u2318+Z)">Undo</button><button data-done>Done</button></div>
      <p class="hint">Keys: [ and ] previous / next LED; Alt+arrows move it; Alt+Shift+\u2191/\u2193 further / closer.
        Moved LEDs count as good (green), so a partial scan in the app leaves them alone.</p></div>`;let s=r=>this.box.querySelector(r);if(s("[data-done]").onclick=()=>this.stop(),s("[data-alone]").onchange=r=>{this.alone=r.target.checked,this.host.view.setFocus(this.alone?this.plant.id:null),this.render()},s("[data-undo]").onclick=()=>this.undoLast(),e){s("[data-prev]").onclick=()=>this.select(this.sel-1),s("[data-next]").onclick=()=>this.select(this.sel+1);let r=s("[data-goto]");r.onchange=()=>{let a=Math.round(Number(r.value));a>=1&&a<=t.leds.length&&this.select(a-1)},this.box.querySelectorAll("[data-n]").forEach(a=>a.onclick=()=>this.nudge(a.dataset.n)),s("[data-anchor]")?.addEventListener("click",()=>{this.anchor=this.sel,this.render(),this.mark()}),s("[data-anchor-clear]")?.addEventListener("click",()=>{this.anchor=-1,this.render(),this.mark(),this.light()}),s("[data-straighten]")?.addEventListener("click",()=>this.straighten()),s("[data-step]").onchange=a=>{this.step=Number(a.target.value)},this.box.querySelectorAll("[data-v]").forEach(a=>{a.addEventListener("wheel",o=>{document.activeElement===a&&o.preventDefault()},{passive:!1}),a.onchange=()=>{let o=Number(a.value),l=a.dataset.v,c=this.plant.map?.leds[this.sel];if(!(!Number.isFinite(o)||!c)){if(Math.abs(o-c[l])>.5&&!confirm(`Move LED ${this.sel+1} by ${(o-c[l]).toFixed(2)} m along ${l.toUpperCase()}?`)){a.value=c[l].toFixed(3);return}this.set({[l]:o})}}})}this.refreshValues()}};var Ra=(i,t)=>Number((Math.round(i/t)*t).toFixed(t<1?2:0)),Mm=i=>{let t=((i+180)%360+360)%360-180;return t===-180&&(t=180),t},Gb=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),$b=()=>matchMedia("(pointer: coarse)").matches,lc=class{constructor(t,e,n){this.host=t;this.button=e;this.hint=n;e.onclick=()=>this.set(!this.active);let s=t.view;s.onDragStart=a=>this.start(a),s.onDragMove=(a,o)=>this.move(a,o),s.onDragEnd=()=>this.end();let r=s.renderer.domElement;r.addEventListener("pointermove",a=>{!this.active||this.drag||a.buttons||(r.style.cursor=this.pick(a.clientX,a.clientY)?"grab":"")}),window.addEventListener("keydown",a=>{!this.active||!(a.metaKey||a.ctrlKey)||a.key.toLowerCase()!=="z"||a.shiftKey||a.target?.closest?.("input, textarea, select")||(a.preventDefault(),this.undoLast())})}active=!1;undo=[];drag=null;last=null;frame=0;reset(){this.drag=null,this.last=null,this.mark(),this.showHint()}set(t){t!==this.active&&(this.active=t,this.button.classList.toggle("active",t),this.button.setAttribute("aria-pressed",String(t)),t?this.host.started():(this.host.view.setMarker(null,1),this.host.view.renderer.domElement.style.cursor="",this.last=null),this.showHint())}pick(t,e){let n=this.host.data(),s=this.host.layout(),r=this.host.view,a=r.nearest(s.placed.map(c=>c.yard),t,e,18);if(a>=0)return n.plants.find(c=>c.id===s.placed[a].plantID)??null;let o=null,l=1/0;for(let c of n.plants){if(!c.map)continue;let h=r.groundAt(t,e,c.y);if(!h)continue;let u=Math.hypot(h.x-c.x,h.z-c.z);u<=Math.max(c.map.radius,.25)+.1&&u<l&&(o=c,l=u)}return o}start(t){if(!this.active||t.pointerType==="mouse"&&t.button!==0)return!1;let e=this.pick(t.clientX,t.clientY);return e?(this.drag={p:e,start:{id:e.id,x:e.x,y:e.y,z:e.z,rotation:e.rotation},mode:"ground",grab:new U,off:new U,x0:0,rot0:0,twist0:0},this.regrab(this.modeOf(t),t.clientX,t.clientY),this.host.view.renderer.domElement.style.cursor="grabbing",this.last=e,this.mark(),this.showHint(),!0):!1}modeOf(t){return t.altKey?"turn":t.shiftKey?"height":"ground"}regrab(t,e,n,s=0){let r=this.drag,a=r.p,o=this.host.view;r.mode=t,r.x0=e,r.rot0=a.rotation,r.twist0=s;let l=new U(a.x,a.y,a.z),c=t==="height"?o.uprightAt(e,n,l):o.groundAt(e,n,a.y);r.grab.copy(c??l),r.off.copy(l).sub(r.grab)}move(t,e){let n=this.drag;if(!n)return;let s=n.p,r=this.host.view,a=[...e.values()];if(a.length>=2){let o=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)*180/Math.PI;n.mode!=="twist"&&this.regrab("twist",t.clientX,t.clientY,o),s.rotation=Mm(Ra(n.rot0-(o-n.twist0),1))}else{let o=this.modeOf(t);if(o!==n.mode&&this.regrab(o,t.clientX,t.clientY),o==="turn")s.rotation=Mm(Ra(n.rot0-(t.clientX-n.x0)*.5,1));else if(o==="height"){let l=r.uprightAt(t.clientX,t.clientY,new U(s.x,s.y,s.z));l&&(s.y=Ra(Math.max(-2,l.y+n.off.y),.01))}else{let l=r.groundAt(t.clientX,t.clientY,s.y);l&&(s.x=Ra(l.x+n.off.x,.01),s.z=Ra(l.z+n.off.z,.01))}}this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.host.moved(),this.mark(),this.showHint()}))}end(){let t=this.drag;if(!t)return;this.drag=null,this.host.view.renderer.domElement.style.cursor="grab";let e=t.p,n=t.start;(e.x!==n.x||e.y!==n.y||e.z!==n.z||e.rotation!==n.rotation)&&(this.undo.push(n),this.undo.length>50&&this.undo.shift(),this.host.done()),this.mark(),this.showHint()}undoLast(){let t=this.undo.pop();if(!t)return;let e=this.host.data().plants.find(n=>n.id===t.id);e&&(e.x=t.x,e.y=t.y,e.z=t.z,e.rotation=t.rotation,this.last=e),this.host.moved(),this.host.done(),this.mark(),this.showHint()}mark(){let t=this.last;this.host.view.setMarker(t&&this.active?[t.x,t.y,t.z]:null,1)}showHint(){let t=this.hint;if(t.hidden=!this.active,!this.active)return;let e=this.drag?.p??this.last,n=e?`<b>${Gb(e.name)}</b>: X ${e.x.toFixed(2)}, Y ${e.y.toFixed(2)}, Z ${e.z.toFixed(2)} m, turned ${e.rotation.toFixed(0)}\xB0`:"",s=$b()?"Drag a prop by its lights or its ring; put a second finger down to turn it.":"Drag a prop by its lights or its ring. <b>Shift</b>-drag: up and down \xB7 <b>Alt</b>-drag: turn \xB7 <b>\u2318/Ctrl+Z</b>: undo. Drag empty space to look around.";t.innerHTML=`<div>${n||s}</div>${n?`<div class="sub">${s}</div>`:""}
      <div class="row"><button data-undo class="secondary" ${this.undo.length?"":"disabled"}>Undo</button><button data-done>Done</button></div>`,t.querySelector("[data-undo]").onclick=()=>this.undoLast(),t.querySelector("[data-done]").onclick=()=>this.set(!1)}};var Wn=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),gu=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",Wb=[1,2,3,4,5,6,0],qb=i=>new Date(i).toLocaleString(void 0,{weekday:"short",hour:"numeric",minute:"2-digit"}),yu=i=>{let t=Math.max(0,Math.round(i/1e3));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},hc=null;function cc(i){return i.schedule||(i.schedule=Vu(gu())),i.schedule}function vu(i,t){let e=t.data(),n=e.schedule,s=Yl(e),r=Bi(e),a=()=>vu(i,t),o=()=>{let h=cc(e);h.timeZone=gu(),t.changed()};i.innerHTML=`
    <div class="sched-status" data-status></div>
    <label class="toggle"><input type="checkbox" data-master ${n?.enabled!==!1?"checked":""}> Run schedules</label>
    <p class="hint">During a schedule's times the server plays its shows and scenes on the real lights, one after
      another, looping until the end time. A scene on its own shows for the whole time. The music plays on a Home Assistant speaker if one is set up (Settings \u2192 Music on
      speakers); otherwise lights only. Times are in ${Wn(n?.timeZone??gu())}.
      If schedules overlap, the first one in the list wins.</p>
    <div data-list></div>
    <button data-add>+ Add schedule</button>`,i.querySelector("[data-master]").onchange=h=>{cc(e).enabled=h.target.checked,o()},i.querySelector("[data-add]").onclick=()=>{let h=cc(e);h.items.push({id:Pe(),name:`Schedule ${h.items.length+1}`,enabled:!0,days:[0,1,2,3,4,5,6],start:"18:30",end:"22:00",shows:s.slice(0,1).map(u=>u.id),after:"off"}),o(),a()};let l=i.querySelector("[data-list]");for(let h of n?.items??[])l.appendChild(c(h));n?.items.length||(l.innerHTML='<p class="hint">No schedules yet.</p>'),uc(i);function c(h){let u=document.createElement("div");u.className="sched",u.innerHTML=`
      <div class="row head"><input data-name value="${Wn(h.name)}">
        <label class="check"><input type="checkbox" data-on ${h.enabled?"checked":""}> On</label></div>
      <div class="days">${Wb.map(y=>`<button data-day="${y}" class="${h.days.includes(y)?"active":""}">${Sc[y]}</button>`).join("")}</div>
      <div class="row times"><label>From <input data-start type="time" value="${h.start}"></label>
        <label>To <input data-end type="time" value="${h.end}"></label>
        <span class="sub" data-overnight>${h.end<=h.start?"ends the next morning":""}</span></div>
      <h3>Shows and scenes, in order</h3>
      <div class="sched-shows">${h.shows.map((y,m)=>{let p=s.find(v=>v.id===y),b=p?void 0:r.find(v=>v.id===y),x=p?yu(p.duration*1e3):b?h.shows.length===1?"scene \xB7 the whole time":`scene \xB7 ${h.sceneMinutes??10} min`:"";return`<div class="sched-show" data-k="${m}"><span>${m+1}. ${p?Wn(p.name):b?Wn(b.name):"<i>deleted</i>"}</span>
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
      <div class="row"><button data-delete class="danger">Delete schedule</button></div>`;let d=y=>u.querySelector(y);d("[data-name]").oninput=y=>{h.name=y.target.value,o()},d("[data-on]").onchange=y=>{h.enabled=y.target.checked,o()},u.querySelectorAll("[data-day]").forEach(y=>y.onclick=()=>{let m=Number(y.dataset.day);h.days=h.days.includes(m)?h.days.filter(p=>p!==m):[...h.days,m].sort(),y.classList.toggle("active",h.days.includes(m)),o()});let f=()=>{d("[data-overnight]").textContent=h.end<=h.start?"ends the next morning":"",o()};d("[data-start]").onchange=y=>{h.start=y.target.value||h.start,f()},d("[data-end]").onchange=y=>{h.end=y.target.value||h.end,f()},u.querySelectorAll(".sched-show").forEach(y=>{let m=Number(y.dataset.k),p=b=>{[h.shows[m],h.shows[b]]=[h.shows[b],h.shows[m]],o(),a()};y.querySelector("[data-up]").onclick=()=>p(m-1),y.querySelector("[data-down]").onclick=()=>p(m+1),y.querySelector("[data-remove]").onclick=()=>{h.shows.splice(m,1),o(),a()}}),d("[data-addshow]").onchange=y=>{let m=y.target.value;m&&(h.shows.push(m),o(),a())};let g=u.querySelector("[data-scenemin]");return g&&(g.onchange=()=>{let y=Number(g.value);y>0&&(h.sceneMinutes=y,o(),a())}),d("[data-after]").onchange=y=>{h.after=y.target.value,o()},d("[data-delete]").onclick=()=>{if(!confirm(`Delete ${h.name}?`))return;let y=cc(e);y.items=y.items.filter(m=>m!==h),o(),a()},u}}function uc(i){let t=i.querySelector("[data-status]");if(!t)return;let e=hc;if(!e){t.innerHTML="";return}let n;e.enabled?e.active&&e.show?n=`<b>Now: ${Wn(e.active.name)}</b> \u2013 playing \u201C${Wn(e.show.name)}\u201D (${yu(Date.now()-e.show.startedAt)} of ${yu(e.show.endsAt-e.show.startedAt)})
      <button data-pause class="secondary">Stop until this one ends</button>`:e.pausedUntilEnd?n='<b>Stopped</b> until the current schedule\u2019s end time. <button data-resume class="secondary">Start again</button>':n=e.next?`Nothing scheduled right now. Next: <b>${Wn(e.next.name)}</b>, ${qb(e.next.at)}.`:"Nothing scheduled in the next week.":n="<b>Schedules are off.</b>",e.message&&(n+=`<div class="warn">${Wn(e.message)}</div>`),t.innerHTML=n,t.querySelector("[data-pause]")?.addEventListener("click",async()=>{hc=await nn.schedulePause(),uc(i)}),t.querySelector("[data-resume]")?.addEventListener("click",async()=>{hc=await nn.scheduleResume(),uc(i)})}function Sm(i){let t=async()=>{try{hc=await nn.scheduleStatus(),uc(i)}catch{}setTimeout(t,3e3)};t()}var _e=i=>i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Xb=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),Qe=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",headers:{"Content-Type":"application/json"},...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},wm=0;async function Em(i,t){i.innerHTML='<p class="hint">Loading\u2026</p>';let e;try{e=await Qe("/api/settings")}catch(y){i.innerHTML=`<p class="hint">${_e(String(y))}</p>`;return}let n=t(),s=n.plants.filter(y=>y.shape?.kind==="panel").map(y=>y.id),r=e.messages.plants.length?e.messages.plants:[];i.innerHTML=`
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
      <label class="field">WiFi name <input data-b="wifiSsid" autocomplete="off" value="${_e(e.build.wifiSsid)}"></label>
      <label class="field">WiFi password <input data-b="wifiPassword" type="password" autocomplete="new-password" placeholder="${e.build.wifiPasswordSet?"(unchanged)":""}"></label>
    </div>
    <label class="field">This server's address, as the controllers reach it
      <input data-b="serverUrl" placeholder="http://192.168.1.20:8080" value="${_e(e.build.serverUrl||(/^(localhost|127\.)/.test(location.hostname)?"":location.origin))}"></label>
    <p class="hint">Your Mac's network address, not localhost (System Settings \u2192 Wi-Fi \u2192 Details). Leave empty to skip the hello.</p>
    <div class="row"><button data-save-build>Save</button> <span class="sub" data-build-status></span></div>

    <h2>Music on speakers</h2>
    <p class="hint">Shows the server plays \u2013 schedules, and shows started from Home Assistant \u2013 play their music on a
      Home Assistant speaker (Sonos, Google/Nest, AirPlay\u2026). The speaker fetches the song from this server's address
      (Firmware builds, above), and the lights follow where the speaker says the song is. Not for shows played from
      the app, which plays the music itself.</p>
    <label class="toggle"><input type="checkbox" data-u="enabled" ${e.music.enabled?"checked":""}> Play the music on a speaker</label>
    <div class="grid2" data-ha-login>
      <label class="field">Home Assistant address <input data-u="haUrl" placeholder="http://homeassistant.local:8123" value="${_e(e.music.haUrl)}"></label>
      <label class="field">Long-lived access token <input data-u="token" type="password" autocomplete="new-password" placeholder="${e.music.tokenSet?"(unchanged)":"Profile \u2192 Security \u2192 Create token"}"></label>
    </div>
    <div class="grid2">
      <label class="field">Speaker <select data-u="entity"><option value="${_e(e.music.entity)}">${_e(e.music.entity||"(loading\u2026)")}</option></select></label>
      <label class="field">Volume <select data-u="volume">${[-1,10,20,30,40,50,60,70,80,90,100].map(y=>`<option value="${y}" ${y===e.music.volume?"selected":""}>${y<0?"Leave as it is":y+"%"}</option>`).join("")}</select></label>
    </div>
    <label class="slider">Lights delay for this speaker: <span data-delayv>${e.music.delayMs}</span> ms
      <input data-u="delayMs" type="range" min="-1000" max="2000" step="10" value="${e.music.delayMs}"></label>
    <p class="hint">If the lights are ahead of the music, move it right; behind, left. Each show's own Lights delay
      adds to this.</p>
    <div class="row"><button data-save-music>Save</button> <span class="sub" data-music-status></span></div>
    <div class="grid2">
      <label class="field">Try it with <select data-test-show>${Yl(n).filter(y=>y.audioFile).map(y=>`<option value="${_e(y.id)}">${_e(y.name)}</option>`).join("")||'<option value="">(no shows with music)</option>'}</select></label>
      <div class="row" style="align-self:end"><button data-test-music class="secondary">Play</button><button data-stop-music class="secondary">Stop</button></div>
    </div>

    <h2>AI (Create with AI)</h2>
    <p class="hint">The show editor's <i>Create with AI</i> asks Claude to light a show to its music. It needs an Anthropic API
      key (console.anthropic.com \u2192 API keys); each show costs a few cents to some tens of cents of API use. The key
      stays on this server.</p>
    <div class="grid2">
      <label class="field">API key <input data-ai="key" type="password" autocomplete="new-password" placeholder="${e.ai?.keySet?"(unchanged)":"sk-ant-\u2026"}"></label>
      <label class="field">Model <input data-ai="model" placeholder="(automatic: the newest Sonnet)" value="${_e(e.ai?.model??"")}"></label>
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
      <label class="field">Broker <input data-k="host" placeholder="homeassistant.local" value="${_e(e.mqtt.host)}"></label>
      <label class="field">Port <input data-k="port" type="number" value="${e.mqtt.port}"></label>
      <label class="field">Username <input data-k="username" autocomplete="off" value="${_e(e.mqtt.username)}"></label>
      <label class="field">Password <input data-k="password" type="password" autocomplete="new-password" placeholder="${e.mqtt.passwordSet?"(unchanged)":""}"></label>
      <label class="field">Discovery prefix <input data-k="prefix" value="${_e(e.mqtt.prefix)}"></label>
    </div>
    <div class="row"><button data-save-mqtt>Save</button> <span class="sub" data-mqtt-status>${_e(e.mqttStatus??"")}</span></div>

    <h2>Messages</h2>
    <p class="hint">A message (from Home Assistant, or below) scrolls over everything on these props \u2013 even with the lights
      off \u2013 then they go back to what they were doing. None ticked: every prop. Needs firmware 1.9.</p>
    <div class="msg-plants">${n.plants.map(y=>`<label class="check"><input type="checkbox" data-plant="${y.id}" ${r.includes(y.id)?"checked":""}> ${_e(y.name)}${s.includes(y.id)?' <span class="sub">panel</span>':""}</label>`).join("")||'<p class="hint">No props yet.</p>'}</div>
    <div class="grid2">
      <label class="field">Show for (seconds) <input data-m="seconds" type="number" min="1" max="3600" value="${e.messages.seconds}"></label>
      <label class="field">Colour <input data-m="color" type="color" value="${Xb(e.messages.color)}"></label>
      <label class="field">Text size <input data-m="scale" type="range" min="0" max="255" value="${e.messages.scale}"></label>
      <label class="field">Font <select data-m="font"><option value="0">Bold</option><option value="1"${e.messages.font===1?" selected":""}>Thin</option></select></label>
    </div>
    <div class="row"><input data-test placeholder="Test message" value="Hello from ESPectacle"><button data-send>Send</button><button data-clear class="secondary">Clear</button></div>

    <h2>REST (rest_command)</h2>
    <p class="hint">Or call the server from Home Assistant scripts. Put the server password in secrets.yaml.</p>
    <pre class="code">rest_command:
  espectacle_message:
    url: "${_e(location.origin)}/api/ha/message"
    method: post
    headers: { Authorization: !secret espectacle_bearer }   # "Bearer &lt;password&gt;"
    content_type: application/json
    payload: '{"text": "{{ text }}", "seconds": {{ seconds | default(30) }}}'
  espectacle_look:
    url: "${_e(location.origin)}/api/ha/look"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"on": true, "effect": "{{ effect }}"}'
  espectacle_show:
    url: "${_e(location.origin)}/api/ha/show"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"show": "{{ show }}"}'</pre>
    <p class="hint">Also: <code>POST /api/ha/show/stop</code>, <code>POST /api/ha/schedules {"enabled": false}</code>,
      <code>DELETE /api/ha/message</code>, <code>GET /api/ha/state</code>. Look fields: on, bri (0\u2013255), effect (name),
      rgb [r,g,b], pal, spd, scl, text, target. One prop: <code>POST /api/ha/prop {"prop": "Wreath", "on": false}</code>
      (the same fields, bri as a share of the main brightness, no text or video effects; <code>"follow": true</code> puts it
      back on the main look); <code>POST /api/ha/props/follow</code> puts every prop back.</p>`;let a=y=>i.querySelector(y),o=a("[data-mqtt-status]");a("[data-restore]").onchange=y=>{let m=y.target,p=m.files?.[0];if(m.value="",!p||!confirm(`Restore ${p.name}?

This replaces the project and settings on this server with the ones in the backup. Download a backup of the current state first if you might want it back.`))return;let b=a("[data-restore-status]"),x=new XMLHttpRequest;x.open("POST","/api/restore"),x.withCredentials=!0,x.setRequestHeader("Content-Type","application/gzip"),x.upload.onprogress=v=>{v.lengthComputable&&(b.textContent=`Uploading\u2026 ${Math.round(v.loaded/v.total*100)}%`)},x.upload.onload=()=>{b.textContent="Restoring\u2026"},x.onload=()=>{let v={};try{v=JSON.parse(x.responseText)}catch{}b.textContent=x.status===200?`Restored ${v.restored?.join(", ")??"the backup"}.`:`Couldn't restore: ${v.error??x.status}`,x.status===200&&setTimeout(()=>location.reload(),1500)},x.onerror=()=>{b.textContent="Couldn't reach the server."},x.send(p)};let l=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",c=y=>a(`[data-u="${y}"]`),h=a("[data-music-status]"),u=async()=>{let y=c("entity"),m=y.value;try{let p=await Qe("/api/speakers");a("[data-ha-login]").hidden=p.addon,y.innerHTML='<option value="">(pick a speaker)</option>'+p.players.map(b=>`<option value="${_e(b.entity)}">${_e(b.name)} (${_e(b.state)})</option>`).join(""),m&&!p.players.some(b=>b.entity===m)&&y.insertAdjacentHTML("beforeend",`<option value="${_e(m)}">${_e(m)} (not found)</option>`),y.value=m,p.error&&(e.music.enabled||e.music.haUrl||p.addon)&&(h.textContent=p.error)}catch(p){h.textContent=String(p.message)}};u(),c("delayMs").oninput=()=>{a("[data-delayv]").textContent=c("delayMs").value};let d=async()=>{await Qe("/api/settings",{method:"PUT",body:JSON.stringify({music:{enabled:c("enabled").checked,haUrl:c("haUrl").value.trim(),token:c("token").value,entity:c("entity").value,volume:Number(c("volume").value),delayMs:Number(c("delayMs").value)}})}),c("token").value&&(c("token").value="",c("token").placeholder="(unchanged)")},f=a("[data-ai-status]");a("[data-save-ai]").onclick=async()=>{try{await Qe("/api/settings",{method:"PUT",body:JSON.stringify({ai:{key:a('[data-ai="key"]').value.trim(),model:a('[data-ai="model"]').value.trim()}})}),a('[data-ai="key"]').value="",f.textContent="Saved."}catch(y){f.textContent=String(y.message)}},i.querySelector("[data-clear-ai]")?.addEventListener("click",async()=>{try{await Qe("/api/settings",{method:"PUT",body:JSON.stringify({ai:{key:"",clearKey:!0,model:a('[data-ai="model"]').value.trim()}})}),f.textContent="Key removed."}catch(y){f.textContent=String(y.message)}}),a("[data-save-music]").onclick=async()=>{try{await d(),h.textContent="Saved.",await u()}catch(y){h.textContent=String(y.message)}},a("[data-test-music]").onclick=async()=>{let y=a("[data-test-show]").value;if(y)try{await d(),h.textContent="Starting\u2026",await Qe("/api/ha/show",{method:"POST",body:JSON.stringify({show:y})});let m=await Qe("/api/schedule/status");h.textContent=m.message??"Playing."}catch(m){h.textContent=String(m.message)}},a("[data-stop-music]").onclick=()=>{Qe("/api/ha/show/stop",{method:"POST"}),h.textContent=""},a("[data-save-build]").onclick=async()=>{let y=p=>a(`[data-b="${p}"]`).value,m=a("[data-build-status]");try{await Qe("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,build:{wifiSsid:y("wifiSsid").trim(),wifiPassword:y("wifiPassword"),serverUrl:y("serverUrl").trim()}})}),m.textContent="Saved.",a('[data-b="wifiPassword"]').value=""}catch(p){m.textContent=String(p.message)}},a("[data-save-mqtt]").onclick=async()=>{let y=m=>a(`[data-k="${m}"]`);try{let m=await Qe("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,mqtt:{enabled:y("enabled").checked,host:y("host").value.trim(),port:Number(y("port").value)||1883,username:y("username").value,password:y("password").value,prefix:y("prefix").value.trim()||"homeassistant"}})});o.textContent=`Saved. ${m.mqttStatus??""}`,y("password").value=""}catch(m){o.textContent=String(m.message)}};let g=async()=>{let y=[...i.querySelectorAll("[data-plant]")].filter(p=>p.checked).map(p=>p.dataset.plant),m=p=>a(`[data-m="${p}"]`);await Qe("/api/settings",{method:"PUT",body:JSON.stringify({timeZone:l,messages:{plants:y,seconds:Math.max(1,Number(m("seconds").value)||30),color:parseInt(m("color").value.slice(1),16),scale:Number(m("scale").value),font:Number(m("font").value)}})}).catch(()=>{})};i.querySelectorAll("[data-plant], [data-m]").forEach(y=>y.onchange=g),a("[data-send]").onclick=async()=>{await g(),await Qe("/api/ha/message",{method:"POST",body:JSON.stringify({text:a("[data-test]").value})}).catch(y=>alert(y.message))},a("[data-clear]").onclick=()=>{Qe("/api/ha/message",{method:"DELETE"})},clearInterval(wm),wm=window.setInterval(async()=>{if(!(i.hidden||!document.body.contains(o)))try{let y=await Qe("/api/settings");o.textContent?.startsWith("Saved")||(o.textContent=y.mqttStatus??"")}catch{}},5e3)}var Bt=i=>String(i).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),on=async(i,t)=>{let e=await fetch(i,{credentials:"same-origin",...t}),n=await e.json().catch(()=>({}));if(!e.ok)throw new Error(n.error??`HTTP ${e.status}`);return n},Yb=i=>`${Math.round(i/1024)} KB`,Zb=i=>{let t=Math.floor(i/6e4);return t<60?`${t} min`:t<1440?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/1440)} d ${Math.floor(t/60)%24} h`},dc=0,xu=new Map,Hi=null,_u=0,Ln=null,_n={board:"",name:"",pin:"16",leds:"50"},Tm=i=>{let t=i?.speaker;return t?{on:!0,bclk:t.bclk,lrc:t.lrc,din:t.din,vol:t.vol}:{on:!1,bclk:5,lrc:6,din:7,vol:60}},Am=[[800,"800 kHz (normal)"],[700,"700 kHz"],[650,"650 kHz (some curtain lights)"],[400,"400 kHz (old WS2811)"]],qn=null,fc="",jb=(()=>{let i=["GRB","RGB","BRG","RBG","GBR","BGR","GRBW","RGBW"],t=e=>e.length<=1?[e]:[...e].flatMap((n,s)=>t(e.slice(0,s)+e.slice(s+1)).map(r=>n+r));return i.concat(t("RGBW").filter(e=>!i.includes(e)))})(),bu=[...Array.from({length:18},(i,t)=>t+1),21,...Array.from({length:13},(i,t)=>t+33)],Jb=null,Kb=()=>Jb??=import(location.origin+"/espweb/install-button.js");function Cm(i){clearTimeout(dc);let t=async()=>{if(i.hidden)return;try{e=await on("/api/devices"),qn||s(e)}catch(f){i.querySelector("[data-error]").textContent=String(f.message)}let d=i.querySelector(".ota-progress");dc=window.setTimeout(t,d?1e3:5e3)},e=null,n=()=>{e&&s(e,!0)};i.innerHTML='<p class="hint" data-error>Loading\u2026</p>',on("/api/builds/boards").then(d=>{Ln=d,!_n.board&&d?.boards[0]&&(_n.board=d.boards[0].id)}).catch(()=>{}).finally(()=>t());function s({devices:d,firmware:f,found:g=[]},y=!1){let m=document.activeElement;if(!y&&i.contains(m)&&(m?.tagName==="SELECT"||m?.tagName==="INPUT"))return;let p=d.filter(_=>_.updateAvailable&&!u(_));i.innerHTML=`
      <p class="hint" data-error></p>
      ${g.length?`<div class="found"><h2>New controllers</h2>${g.map(_=>`<div class="row"><span><b>${Bt(_.name)}</b> <span class="sub">${Bt(_.ip)} \xB7 ${Bt(_.board)} \xB7 ${Bt(_.fw)}</span></span>
        <button data-add="${Bt(_.id)}">Add</button></div>`).join("")}</div>`:""}
      <p class="hint">Controllers you build below say hello and appear at the top of this tab, under New controllers. Add any other one by its address, then use
        <b>Set up</b> for its name, LED strings and current limit.</p>
      <div class="row add-host"><input data-add-host placeholder="192.168.1.40 or front-tree.local" value="${Bt(fc)}" aria-label="Controller address">
        <button data-add-by-host>Add controller</button></div>
      ${p.length>1?`<button data-all>Update ${p.length} controllers</button>`:""}
      <div class="devices">${d.map(v).join("")||'<p class="hint">No controllers yet: build firmware below, or add one by its address.</p>'}</div>
      ${r()}
      <h2>Firmware</h2>
      <p class="hint">Building in PlatformIO puts the firmware here automatically (it copies <code>firmware.bin</code> into the
        server's data folder). Or upload a <code>firmware.bin</code> from <code>firmware/.pio/build/&lt;board&gt;/</code>.
        Controllers need firmware 1.10 or later (flashed once over USB) to update over WiFi.</p>
      <table class="fw-table"><thead><tr><th>Version</th><th>Board</th><th>Size</th><th>Added</th><th></th></tr></thead><tbody>
        ${f.map(_=>`<tr><td>${Bt(_.version??"?")}</td><td>${Bt(_.board??_.chip??"?")}</td><td>${Yb(_.bytes)}</td>
          <td>${new Date(_.date).toLocaleDateString(void 0,{day:"numeric",month:"short"})}</td>
          <td><button data-del="${Bt(_.name)}" class="secondary" title="Delete ${Bt(_.name)}">\u2715</button></td></tr>`).join("")||'<tr><td colspan="5" class="hint">No firmware files yet.</td></tr>'}
      </tbody></table>
      <label class="button-like">Upload firmware.bin\u2026<input type="file" accept=".bin" hidden data-upload></label>
      <span class="sub" data-upstatus></span>`,i.querySelectorAll("[data-update]").forEach(_=>_.onclick=()=>T(_.dataset.update));let b=i.querySelector("[data-add-host]");b.oninput=()=>{fc=b.value};let x=async()=>{let _=i.querySelector("[data-add-by-host]");_.disabled=!0,_.textContent="Adding\u2026";try{let w=await on("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({host:fc})});fc="",w.updated&&alert("That controller was already added; its address is updated."),t()}catch(w){alert(w.message),_.disabled=!1,_.textContent="Add controller"}};i.querySelector("[data-add-by-host]").onclick=x,b.onkeydown=_=>{_.key==="Enter"&&x()},i.querySelectorAll("[data-setup]").forEach(_=>_.onclick=()=>{let w=d.find(R=>R.id===_.dataset.setup);qn={id:w.id,saving:!1,message:"",draft:{name:w.name,strings:w.strings.map(R=>({...R,order:R.order??"GRB",off:R.off??[],offText:Zu(R.off),khz:R.khz??800})),amps:(w.maxMilliamps??0)/1e3,speaker:Tm(w.info)}},n()}),h(d),i.querySelectorAll("[data-add]").forEach(_=>_.onclick=async()=>{try{await on("/api/devices/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:_.dataset.add})}),t()}catch(w){alert(w.message)}}),i.querySelectorAll("[data-rebuild]").forEach(_=>_.onclick=()=>{let w=d.find(R=>R.id===_.dataset.rebuild);confirm(`Build the firmware for ${w.name} (${w.info?.board}) with your WiFi, then send it over WiFi?`)&&o({board:w.info?.board,updateController:w.id})}),a(),i.querySelectorAll("[data-pick]").forEach(_=>_.onchange=()=>xu.set(_.dataset.pick,_.value)),i.querySelectorAll("[data-identify]").forEach(_=>_.onclick=()=>on(`/api/devices/${_.dataset.identify}/identify`,{method:"POST"}).catch(w=>alert(w.message))),i.querySelectorAll("[data-reboot]").forEach(_=>_.onclick=()=>{confirm("Restart this controller?")&&on(`/api/devices/${_.dataset.reboot}/reboot`,{method:"POST"}).catch(w=>alert(w.message))}),i.querySelector("[data-all]")?.addEventListener("click",async()=>{for(let _ of p)await T(_.id,!0)}),i.querySelectorAll("[data-del]").forEach(_=>_.onclick=async()=>{confirm(`Delete ${_.dataset.del}?`)&&(await on(`/api/firmware/${encodeURIComponent(_.dataset.del)}`,{method:"DELETE"}).catch(w=>alert(w.message)),t())}),i.querySelector("[data-upload]").onchange=async _=>{let w=_.target.files?.[0];if(!w)return;let R=i.querySelector("[data-upstatus]");R.textContent=`Uploading ${w.name}\u2026`;let E=w.name==="firmware.bin"?`upload-${new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")}.bin`:w.name.replace(/[^\w .()+-]/g,"_");try{await on(`/api/firmware/${encodeURIComponent(E)}`,{method:"PUT",body:w}),R.textContent="Uploaded.",t()}catch(M){R.textContent=String(M.message)}};function v(_){let w=_.info??{},R=_.update,E=xu.get(_.id)??_.best?.name??_.compatible[0]??"",M=_.compatible.map(C=>{let L=f.find(I=>I.name===C);return`<option value="${Bt(C)}" ${C===E?"selected":""}>${Bt(L.version??C)} \xB7 ${Bt(L.board??L.chip??"?")}</option>`}).join("");return qn?.id===_.id?c(_):`<div class="device ${_.online?"on":""}">
        <div class="title"><span class="dot ${_.online?"on":""}"></span><b>${Bt(_.name)}</b>
          <span class="sub">${Bt(_.host)}</span>${_.updateAvailable?`<span class="badge">update ${Bt(_.best?.version??"")}</span>`:""}</div>
        <div class="facts">
          <span>Firmware <b>${Bt(w.fw??"\u2013")}</b></span>
          <span>${Bt(w.board&&w.board!=="unknown"?w.board:w.chip??"\u2013")}${w.psram?` \xB7 ${Math.round(w.psram/1048576)} MB PSRAM`:""}</span>
          <span>${_.strings.length?`${_.leds} LEDs on ${_.strings.length} string${_.strings.length===1?"":"s"} (GPIO ${_.strings.map(C=>C.pin).join(", ")})`:"No LEDs (speaker only)"}</span>
          ${_.online?`<span>WiFi ${w.ap?"setup hotspot":`${Bt(w.ssid??"")} ${w.rssi??""} dBm`}</span><span>Up ${Zb(w.up??0)}</span>`:"<span>Not responding</span>"}
          ${w.playing?"<span>Playing a show</span>":""}
          ${w.speaker?`<span>Speaker on GPIO ${w.speaker.bclk}, ${w.speaker.lrc}, ${w.speaker.din}${w.speaker.playing?" \xB7 playing":""}</span>`:""}
          ${_.online&&w.ddp?`<span class="warn" title="Frames sent to it (the show editor's On the lights, or xLights) take it over completely; it goes back to its shows and look 2.5 s after they stop.">Taken over by streamed frames</span>`:""}
        </div>
        ${R&&(R.state==="uploading"||R.state==="restarting")?`<div class="ota-progress"><div style="width:${Math.round(R.progress*100)}%"></div></div>
             <div class="sub">${R.state==="uploading"?`Sending ${Bt(R.to??"")}\u2026 ${Math.round(R.progress*100)}%`:Bt(R.message??"Restarting\u2026")}</div>`:`${R?.state==="failed"?`<div class="warn">Update failed: ${Bt(R.message??"")}</div>`:R?.state==="done"?`<div class="sub">${Bt(R.message??"Updated")}</div>`:""}
             ${_.online?`<div class="row">
               ${M?`<select data-pick="${_.id}">${M}</select><button data-update="${_.id}">Update</button>`:'<span class="sub">No firmware for this board yet.</span>'}
               ${Ln?.ok&&w.board&&w.board!=="unknown"&&Ln.boards.some(C=>C.id===w.board)?`<button data-rebuild="${_.id}" class="secondary" title="Build its firmware here (with your WiFi) and send it">Build &amp; update</button>`:""}
               <button data-setup="${_.id}" class="secondary" title="Name, LED strings and current limit">Set up</button>
               <button data-identify="${_.id}" class="secondary" title="Flash its LEDs">Identify</button>
               <button data-reboot="${_.id}" class="secondary">Restart</button></div>`:""}
             ${_.online?"":`<div class="row"><button data-setup="${_.id}" class="secondary">Set up</button></div>`}
             ${_.online&&!w.ota?`<div class="sub">This firmware can't update over WiFi yet: flash 1.10 or later over USB once.</div>`:""}
             ${_.online&&(!w.board||w.board==="unknown")&&M?`<div class="sub">This firmware doesn't say which board it is: pick the file built for this board (e.g. N8R2 vs N16R8).</div>`:""}`}
      </div>`}async function T(_,w=!1){let R=d.find(M=>M.id===_),E=xu.get(_)??R?.best?.name??R?.compatible[0];if(E&&!(!w&&!confirm(`Update ${R?.name} to ${f.find(M=>M.name===E)?.version??E}? Its lights go dark for about a minute.`))){try{await on(`/api/devices/${_}/update`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({file:E})})}catch(M){alert(M.message)}clearTimeout(dc),dc=window.setTimeout(t,300)}}}function r(){if(!Ln)return"";let d=window.isSecureContext&&"serial"in navigator,f=Hi;return`<h2>Build firmware</h2>
      ${Ln.ok?`
      <p class="hint">Builds ESPectacle for a board with your WiFi${Ln.settings.wifiSsid?` (<b>${Bt(Ln.settings.wifiSsid)}</b>)`:" (none set: Settings \u2192 Firmware builds)"} baked in,
        so a new controller joins your network straight away. Then install it over USB from this browser.</p>
      <div class="grid2 build-form">
        <label class="field">Board <select data-f="board">${Ln.boards.map(g=>`<option value="${Bt(g.id)}" ${g.id===_n.board?"selected":""}>${Bt(g.id)}</option>`).join("")}</select></label>
        <label class="field">Name <input data-f="name" placeholder="Front tree" value="${Bt(_n.name)}"></label>
        <label class="field">LED data pin <input data-f="pin" type="number" min="0" max="48" value="${Bt(_n.pin)}"></label>
        <label class="field">LEDs on it <input data-f="leds" type="number" min="1" max="1500" value="${Bt(_n.leds)}"></label>
      </div>
      <p class="sub">${Bt(Ln.boards.find(g=>g.id===_n.board)?.label??"")}</p>
      <div class="row"><button data-build ${f&&(f.state==="building"||f.state==="queued")?"disabled":""}>Build</button>
        ${f?`<span class="sub">${f.state==="building"?"Building\u2026":f.state==="queued"?"Waiting\u2026":f.state==="done"?`Built ${Bt(f.version??"")}`:`Failed: ${Bt(f.error??"")}`}</span>`:""}</div>
      ${f?`<pre class="code build-log" data-log>${Bt(f.log.slice(-400).join(`
`))}</pre>`:""}
      ${f?.state==="done"&&!f.options?.updateController?`<div class="row install">
        ${d?`<esp-web-install-button manifest="/api/builds/${f.id}/manifest.json"><button slot="activate">Install over USB\u2026</button></esp-web-install-button>`:'<span class="hint">USB install works in Chrome or Edge at http://localhost:8080 on the computer the board is plugged into.</span>'}
        <a class="button-like" href="/api/builds/${f.id}/files/factory.bin" download="espectacle-${Bt(f.version??"")}-${Bt(f.options?.board??"")}-factory.bin">Download (flash at 0x0)</a>
      </div><p class="hint">Plug the board into this computer with USB first (S2 Mini: hold button 0 and tap RST to get into the bootloader). After installing it joins your WiFi and appears above under New controllers.</p>`:""}`:`<p class="warn">${Bt(Ln.reason??"Building isn't available.")}</p>`}`}function a(){i.querySelectorAll(".build-form [data-f]").forEach(f=>{f.oninput=f.onchange=()=>{if(_n[f.dataset.f]=f.value,f.dataset.f==="board"){let g=i.querySelector(".build-form + .sub");g&&(g.textContent=Ln?.boards.find(y=>y.id===f.value)?.label??"")}}}),i.querySelector("[data-build]")?.addEventListener("click",()=>void o({board:_n.board,name:_n.name,pin:_n.pin,leds:_n.leds}));let d=i.querySelector("[data-log]");d&&(d.scrollTop=d.scrollHeight),i.querySelector("esp-web-install-button")&&Kb()}async function o(d){try{Hi=await on("/api/builds",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}),l()}catch(f){alert(f.message)}}function l(){if(clearTimeout(_u),!Hi)return;let d=Hi.log.length;on(`/api/builds/${Hi.id}?from=${d}`).then(f=>{Hi={...f,log:Hi.log.concat(f.log)};let g=i.querySelector("[data-log]");if(g&&f.state==="building"){let y=g.scrollTop+g.clientHeight>=g.scrollHeight-20;g.textContent=Hi.log.slice(-400).join(`
`),y&&(g.scrollTop=g.scrollHeight)}else t();(f.state==="building"||f.state==="queued")&&(_u=window.setTimeout(l,1e3))}).catch(()=>{_u=window.setTimeout(l,3e3)})}function c(d){let f=qn,g=f.draft,y=d.info??{},m=[...new Set([...y.pins??bu,...g.strings.map(T=>T.pin)])].sort((T,_)=>T-_),p=g.strings.map((T,_)=>`<div class="srow" data-k="${_}">
        <label class="field">GPIO <select data-s="pin">${m.map(w=>`<option value="${w}" ${w===T.pin?"selected":""}>${w}</option>`).join("")}</select></label>
        <label class="field">LEDs <input data-s="count" type="number" min="1" max="1500" inputmode="numeric" value="${T.count}"></label>
        <label class="field">Colour order <select data-s="order">${jb.map(w=>`<option ${w===T.order?"selected":""}>${w}</option>`).join("")}</select></label>
        <button data-s-del class="secondary" title="Remove string ${_+1}" aria-label="Remove string ${_+1}" ${g.strings.length<2&&!g.speaker.on?"disabled":""}>\u2715</button>
        <label class="field off">Bit speed <select data-s="khz">${[...new Set([...Am.map(w=>w[0]),T.khz])].map(w=>`<option value="${w}" ${w===T.khz?"selected":""}>${Bt(Am.find(R=>R[0]===w)?.[1]??`${w} kHz`)}</option>`).join("")}</select></label>
        <label class="field off">Always off <span class="sub">${T.off.length?`${Xu(T)} LEDs`:""}</span>
          <input data-s="off" placeholder="none - e.g. 1-30, 100-120" value="${Bt(T.offText)}" autocomplete="off"></label>
      </div>`).join(""),x=g.strings.some(T=>T.off.length)&&d.info&&!d.info.offLeds?`<p class="hint warn-text">This controller's firmware doesn't know about LEDs that are always off yet: props and scans skip them already, but they only stay dark once it's updated (Update firmware).</p>`:"",v=g.strings.some(T=>T.khz!==800)&&d.info&&!d.info.khz?`<p class="hint warn-text">This controller's firmware always sends at 800 kHz; update it (Update firmware) to use another bit speed.</p>`:"";return`<div class="device setup on" data-setup-card="${d.id}">
      <div class="title"><span class="dot ${d.online?"on":""}"></span><b>Set up ${Bt(d.name)}</b><span class="sub">${Bt(d.host)}</span></div>
      <label class="field">Name <input data-s="name" maxlength="31" value="${Bt(g.name)}"></label>
      <div class="strings-head"><span>LED strings</span><span class="sub" data-s-total></span></div>
      <div class="srows">${p||'<p class="sub">None: this controller is only a speaker.</p>'}</div>
      ${x}${v}
      ${g.strings.length<4?'<button data-s-add class="secondary">+ String</button>':""}
      ${y.audio?`<div class="strings-head"><span>Speaker</span><span class="sub">${y.speaker?y.speaker.ready?y.speaker.playing?"playing":"ready":'<span class="warn">not starting: check the pins</span>':""}</span></div>
      <label class="check"><input type="checkbox" data-sp="on" ${g.speaker.on?"checked":""}> An I2S amplifier (MAX98357A) plays the shows' music</label>
      ${g.speaker.on?`<div class="srow">
        ${["bclk","lrc","din"].map(T=>`<label class="field">${{bclk:"BCLK",lrc:"LRC",din:"DIN"}[T]} <select data-sp="${T}">${m.map(_=>`<option value="${_}" ${_===g.speaker[T]?"selected":""}>${_}</option>`).join("")}</select></label>`).join("")}
        <label class="field">Volume <input data-sp="vol" type="range" min="0" max="100" value="${g.speaker.vol}"></label></div>
      <p class="sub">Wire the board's BCLK, LRC and DIN to these GPIOs, VIN to 5 V and GND to ground. It plays a show's music whenever the
        server plays the show (schedules, Home Assistant), in step with this controller's lights, alongside any Home Assistant speaker.
        The server's address (Settings \u2192 Firmware builds) must be set so it can fetch the music.</p>`:""}`:""}
      <label class="field">Current limit in amps (0 = off) <input data-s="amps" type="number" min="0" max="60" step="0.25" inputmode="decimal" value="${g.amps}"></label>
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
    </div>`}function h(d){let f=i.querySelector("[data-setup-card]");if(!f||!qn)return;let g=qn,y=d.find(b=>b.id===g.id);if(!y){qn=null;return}let m=()=>{let b=g.draft,x=b.strings.reduce((C,L)=>C+(L.count||0),0),v=Number(y.info?.maxLeds)||1500,T=b.strings.map(C=>C.pin),_=C=>C.map(L=>({pin:L.pin,count:L.count,order:L.order??"GRB",off:L.off??[],khz:L.khz??800})),w=C=>C.on?[C.bclk,C.lrc,C.din,C.vol]:null,R=JSON.stringify({n:b.name,s:_(b.strings),a:b.amps,p:w(b.speaker)})===JSON.stringify({n:y.name,s:_(y.strings),a:(y.maxMilliamps??0)/1e3,p:w(Tm(y.info))}),E=b.speaker,M=E.on?[E.bclk,E.lrc,E.din]:[];return f.querySelector("[data-s-total]").textContent=`${x} of ${v} LEDs`,b.name.trim()?new Set(T).size!==T.length?"Two strings use the same GPIO pin; each needs its own.":!b.strings.length&&!E.on?"Add an LED string, or set up a speaker.":new Set(M).size!==M.length?"The speaker needs three different GPIO pins.":M.some(C=>T.includes(C))?"A speaker pin is also an LED string's pin.":b.strings.some(C=>!(C.count>=1))?"Each string needs at least 1 LED.":b.strings.some(C=>C.offBad)?"Write the LEDs to keep off like 1-30, 100-120 (numbered from 1, within the string).":b.strings.some(C=>C.off.length>8)?"At most 8 runs of LEDs that are always off per string.":x>v?`${x} LEDs in total; a controller can drive at most ${v}.`:b.amps>=0&&b.amps<=60?y.online?R?"No changes to save.":"":"It isn't responding, so changes can't be sent to it right now.":"The current limit must be between 0 and 60 A.":"Give the controller a name."},p=()=>{let b=m();f.querySelector("[data-s-why]").textContent=b,f.querySelector("[data-s-save]").disabled=!!b||g.saving};f.querySelectorAll("[data-s]").forEach(b=>{b.oninput=b.onchange=()=>{let x=b.closest(".srow")?.dataset.k,v=b.dataset.s;if(v==="name")g.draft.name=b.value;else if(v==="amps")g.draft.amps=Number(b.value);else if(x!==void 0){let T=g.draft.strings[Number(x)];if(v==="pin"||v==="count"?T[v]=Math.round(Number(b.value)):v==="order"?T.order=b.value:v==="khz"&&(T.khz=Number(b.value)),v==="off"||v==="count"){v==="off"&&(T.offText=b.value);let _=Yu(T.offText,T.count);T.offBad=!_,_&&(T.off=_)}}p()}}),f.querySelectorAll("[data-sp]").forEach(b=>{b.oninput=b.onchange=()=>{let x=b.dataset.sp;if(x==="on"){let v=g.draft.speaker;v.on=b.checked;let T=(y.info?.pins??bu).filter(_=>!g.draft.strings.some(w=>w.pin===_));v.on&&![v.bclk,v.lrc,v.din].every(_=>T.includes(_))&&T.length>=3&&([v.bclk,v.lrc,v.din]=T.slice(0,3)),n();return}g.draft.speaker[x]=Math.round(Number(b.value)),p()}}),f.querySelectorAll("[data-s-del]").forEach(b=>b.onclick=()=>{g.draft.strings.splice(Number(b.closest(".srow").dataset.k),1),n()}),f.querySelector("[data-s-add]")?.addEventListener("click",()=>{let b=new Set(g.draft.strings.map(v=>v.pin)),x=y.info?.pins??bu;g.draft.strings.push({pin:x.find(v=>!b.has(v)&&v>=16)??x.find(v=>!b.has(v))??17,count:50,order:g.draft.strings[0]?.order??"GRB",off:[],offText:"",khz:800}),n()}),f.querySelector("[data-s-cancel]").onclick=()=>{qn=null,n()},f.querySelector("[data-s-forget]").onclick=async()=>{if(confirm(`Remove ${y.name} from the project? Its props keep their scans; add it again any time.`))try{await on(`/api/devices/${encodeURIComponent(y.id)}`,{method:"DELETE"}),qn=null,t()}catch(b){alert(b.message)}},f.querySelector("[data-s-save]").onclick=async()=>{g.saving=!0,g.message="",n();try{await on(`/api/devices/${encodeURIComponent(y.id)}/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:g.draft.name.trim(),maxMilliamps:Math.round(g.draft.amps*1e3),strings:g.draft.strings.map(b=>({pin:b.pin,count:b.count,order:b.order,off:b.off,khz:b.khz})),...y.info?.audio?{speaker:g.draft.speaker.on?{bclk:g.draft.speaker.bclk,lrc:g.draft.speaker.lrc,din:g.draft.speaker.din,vol:g.draft.speaker.vol}:!1}:{}})}),qn=null,t()}catch(b){g.saving=!1,g.message=`Couldn't save: ${b.message}`,n()}},p()}function u(d){return d.update?.state==="uploading"||d.update?.state==="restarting"}}var km=!1,et=i=>document.getElementById(i),br=i=>"#"+(i&16777215).toString(16).padStart(6,"0"),tM=i=>parseInt(i.slice(1),16),Rm=[.33,0,.58,.12,.83,.48,.07,.7],_c=i=>gM(Rm[i%Rm.length],.85,1),kt,ys=0,Ue,pt,Xn,be,Fm=[],yc=0,Pm=0,Lm=0,Mr=!1,Sr=!1,Se=null,Pu;async function eM(){try{await Om()}catch(i){if(i instanceof Pr)return nM();throw i}}function nM(){et("login").hidden=!1,et("login-form").onsubmit=async i=>{i.preventDefault();try{await nn.login(et("password").value),et("login").hidden=!0,await Om()}catch{et("login-error").textContent="Wrong password"}}}async function Om(){let i=await nn.project();kt=i.data,ys=i.revision,pt={...kt.state},aM(),mM(),Xn||(Xn=await Ir.load(),Pu=new nc,be=new Vl(et("view")),Yp((t,e)=>be.setDirArrow(t,e)),Zp(t=>be.lookAlong(t)),et("vc-reset").onclick=()=>be.resetView(),Du=new lc({view:be,data:()=>kt,layout:()=>Ue,moved:()=>{wr(),mi()},done:()=>{mi(),vc()},started:()=>gc?.stop()},et("vc-move"),et("move-hint")),iM(),hM(),document.querySelectorAll(".tabs button").forEach(t=>t.onclick=()=>xc(t.dataset.tab)),requestAnimationFrame(Vm),pM(),qm(),Sm(et("tab-schedule")),xc((()=>{try{return localStorage.getItem("tl-tab")??"look"}catch{return"look"}})())),wr(),vc(),Iu(),Lu(),await zm(),vs()}function iM(){let i=(()=>{try{return JSON.parse(localStorage.getItem("tl-view")??"{}")}catch{return{}}})(),t={scan:i.scan??be.scanLevel,glow:i.glow??be.glow,unlit:i.unlit??be.unlitLevel,detail:i.detail??be.detail},e=()=>{be.setScanLevel(t.scan),be.glow=t.glow,be.unlitLevel=t.unlit,be.detail=t.detail;try{localStorage.setItem("tl-view",JSON.stringify(t))}catch{}};for(let[n,s]of[["vc-scan","scan"],["vc-glow","glow"],["vc-unlit","unlit"],["vc-detail","detail"]]){let r=et(n);r.value=String(t[s]),r.oninput=()=>{t[s]=Number(r.value),e()}}e()}function Bm(){du(et("tab-shows"),kt,sM,mi)}function sM(i){Se?.close(),xc("shows"),Se=new sc({data:()=>kt,layout:()=>Ue,save:mi,plantColor:t=>br(_c(t)),closed:rM},i,et("editor-pane"),et("tab-shows"))}function rM(){Se?.close(),Se=null,Bm();let i=de(pt.fx);$n(i?.usesView?xs()??hn(90,0):xs(),!!i?.usesView)}function Hm(){let i=et("power");document.activeElement!==i&&(i.checked=kt.state.on!==!1)}function aM(){let i=et("power");i.onchange=async()=>{let t=i.checked;try{let e=await fetch("/api/ha/look",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({on:t})});if(!e.ok)throw new Error((await e.json().catch(()=>({}))).error??`${e.status}`);kt.state.on=t,pt.on=t}catch(e){i.checked=!t,alert(`Couldn't switch the lights ${t?"on":"off"}: ${e.message}`)}},Hm()}function Lu(){Hm(),Pa(),!et("tab-scenes").hidden&&!et("tab-scenes").contains(document.activeElement)&&Xm(),Du?.reset(),Se?Se.refresh():Bm(),et("tab-schedule").hidden||Zm()}var Im=null,Mu=!1;async function zm(){let i=kt.area?.date??null;if(i===Im&&Mu||i===null&&Mu)return;Mu=!0;let t=await nn.area(),e=t&&_d(t);e&&(be.setArea(e.positions,e.colors),Im=i)}function wr(){Ue=Ju(kt),be.setFront(Da(kt)),Xn.setZoneFrames(Ue.zoneFrames);let i=new Map;Ue.placed.forEach((n,s)=>i.set(`${n.controllerID}#${n.index}`,s)),Fm=Ue.controllers.map(n=>{let s=new Int32Array(n.geo.length).fill(-1);for(let r=0;r<n.geo.length;r++)s[r]=i.get(`${n.id}#${r}`)??-1;return{base:n.base,geo:Ir.packGeo(n.geo),ledSlots:s}}),yc=Ue.placed.length,Pu.setLayout(Ue,Da(kt));let t=[];for(let n of kt.plants){if(!n.map?.portable||en(kt,n))continue;let s=n.rotation*Math.PI/180,r=Math.cos(s),a=Math.sin(s);for(let o of n.map.leds)t.push(o.x*r+o.z*a+n.x,o.y+n.y,-o.x*a+o.z*r+n.z)}be.setGhosts(new Float32Array(t));let e=new Map(kt.plants.map(n=>[n.id,n]));be.setLEDs(Ue.placed.map(n=>({x:n.yard[0],y:n.yard[1],z:n.yard[2],plant:n.plantID,q:e.get(n.plantID)?.map?.leds[n.ledIndex]?.quality??3}))),be.setPlantRings(kt.plants.map((n,s)=>({p:n,i:s})).filter(({p:n})=>en(kt,n)).map(({p:n,i:s})=>({x:n.x,y:n.y,z:n.z,r:n.map.radius,color:_c(s)}))),et("empty").hidden=yc>0}var oM=Uint8Array.from({length:256},(i,t)=>Math.round(255*Math.pow(t/255,2.2))),Su=!1;function lM(i){if(Su||!i.length)return;let t=i.reduce((s,r)=>s+r.rgb.length,0),e=new Uint8Array(t),n=0;for(let s of i){for(let r=0;r<s.rgb.length;r++)e[n+r]=oM[s.rgb[r]];n+=s.rgb.length}Su=!0,fetch("/api/lights/frame",{method:"POST",credentials:"same-origin",body:e,headers:{"Content-Type":"application/octet-stream","X-Controllers":i.map(s=>`${s.id}:${s.rgb.length/3}`).join(",")}}).then(s=>{if(!s.ok&&s.status!==204)throw new Error(`${s.status}`)}).catch(s=>Se?.setProjecting(!1,String(s.message))).finally(()=>{Su=!1})}var Dm=0,cM=Date.now();function Vm(i){if(requestAnimationFrame(Vm),i-Dm>=24&&yc){Dm=i;let t=new Float32Array(yc*3),e=pt.on&&kt.state.on!==!1?pt.bri/255:0,n=Date.now(),s=Intl.DateTimeFormat().resolvedOptions().timeZone,r={fx:pt.fx,pal:pt.pal,bri:255,scl:pt.scl,rate:Ms(pt.spd),c1:pt.c1,c2:pt.c2,dir:xs(),text:fi(pt.fx)?{text:Ma(pt.text),box:uM(),target:pt.fx===202?Sa(pt.target,n,s):0}:null};Xn.setWall(n),Se&&(Se.tick(),Xn.setZones(Se.zonesNow()));let a=(kt.state.bri??255)/255,o=Se?null:(et("tab-scenes").hidden?null:mu(kt))??(kt.state.on!==!1?ac(kt,kt.state.scene)??null:null),l=o?bm(o,kt,Ue,n-cM):null,c=Se||l?null:em(pt,n,s),h=c&&!fi(c.params.fx)?c:null,u=Se?Se.onlineNow():h?[h]:[],d=u.length?Pu.render(u,Jp):null,f=Se?[]:hm(kt,Ue,n,s),g=new Set(f.map(p=>p.zone)),y=!!Se?.projecting,m=[];for(let[p,b]of Fm.entries()){if(!b.geo.length)continue;l&&Xn.setZones(l);let x=Se||l?Xn.renderZones(b.geo,b.base):Xn.render(b.geo,r,n,b.base,0),v=null;if(f.length){x=x.slice(),Xn.setZones(f);let E=Xn.renderZones(b.geo,b.base);v=new Uint8Array(b.geo.length/16);for(let M=0;M<v.length;M++)g.has(b.geo[M*16+14])&&(v[M]=1,x[M*3]=E[M*3],x[M*3+1]=E[M*3+1],x[M*3+2]=E[M*3+2])}let T=d?.mask[p],_=d?.rgb[p];if(T&&_){x=x.slice();for(let E=0;E<T.length&&E*3<x.length;E++)T[E]&&!v?.[E]&&(x[E*3]=_[E*3],x[E*3+1]=_[E*3+1],x[E*3+2]=_[E*3+2])}y&&m.push({id:Ue.controllers[p].id,rgb:x.slice()});let w=Se||l?a:e,R=(pt.bri??255)/255;for(let E=0;E<b.ledSlots.length;E++){let M=b.ledSlots[E];if(M<0)continue;let C=v?.[E]?R:w;t[M*3]=x[E*3]*C,t[M*3+1]=x[E*3+1]*C,t[M*3+2]=x[E*3+2]*C}}be.setColors(t),y&&lM(m)}be.render()}function hM(){let i=et("effects");for(let n of Na){let s=document.createElement("button");s.textContent=n.name,s.dataset.fx=String(n.id),n.online&&(s.classList.add("online"),s.title="Online: drawn by the server and streamed to the lights"),s.onclick=()=>{!!de(pt.fx)?.usesView!=!!n.usesView&&(pt.dirYaw=null,pt.dirPitch=null),pt.fx=n.id,Yn()},i.appendChild(s)}let t=et("palettes");for(let n of un){let s=document.createElement("button");s.dataset.pal=String(n.id),s.innerHTML=`<div class="swatch"></div><span class="name">${n.name}</span>`,s.onclick=()=>{pt.pal=n.id,Yn()},t.appendChild(s)}for(let n of["bri","spd","scl"])et(n).oninput=s=>{pt[n]=Number(s.target.value),Yn()};for(let n of["c1","c2"])et(n).oninput=s=>{pt[n]=tM(s.target.value),Yn()};et("look-target").onchange=n=>{pt.target=yr(n.target.value),Yn(!0)},et("look-xmas").onclick=()=>{pt.target=null,Yn()};let e=()=>{pt.text=hr(Number(et("look-font").value),et("look-during").value,et("look-text").value,km),Yn(!0)};et("look-text").oninput=et("look-during").oninput=e,et("look-font").onchange=e,et("live").onchange=()=>{et("live").checked&&Gm()},et("load-look").onclick=()=>{pt={...kt.state},Iu()}}var pc={layout:null,dir:"",box:null};function uM(){let i=xs(),t=String(i);return(pc.layout!==Ue||pc.dir!==t)&&(pc={layout:Ue,dir:t,box:ba(Ue,null,i)}),pc.box}function xs(){return Cr(pt.fx)&&pt.dirYaw!=null&&pt.dirPitch!=null?hn(pt.dirYaw,pt.dirPitch):null}var wu=-1;function Iu(i=!1){let t=de(pt.fx)??Jn[0],e=et("dir-row"),n=Cr(pt.fx);e.hidden=!n,n?(!i||wu!==pt.fx)&&(wu=pt.fx,xa(e,{yaw:pt.dirYaw??null,pitch:pt.dirPitch??null},{camera:t.usesView,defaultLabel:t.dirDefault},o=>{pt.dirYaw=o.yaw,pt.dirPitch=o.pitch,Yn(!0)})):(wu=-1,Se||$n(null)),document.querySelectorAll("#effects button").forEach(o=>o.classList.toggle("active",Number(o.dataset.fx)===pt.fx)),document.querySelectorAll("#palettes button").forEach(o=>{let l=un[Number(o.dataset.pal)],c=l.id===0?[pt.c1,pt.c2]:l.colors;o.querySelector(".swatch").style.background=`linear-gradient(90deg, ${c.map(br).join(", ")})`,o.classList.toggle("active",l.id===pt.pal)}),et("palette-row").hidden=!t.usesPalette;let s=t.usesPalette&&pt.pal===0;et("c1-row").hidden=!(t.usesColor1||s),et("c2-row").hidden=!(t.usesColor2||s),et("c1").value=br(pt.c1),et("c2").value=br(pt.c2),et("bri").value=String(pt.bri),et("spd").value=String(pt.spd),et("scl").value=String(pt.scl),et("scl-label").textContent=t.scaleLabel??"Scale",et("text-row").hidden=!t.usesText,et("text-row").firstChild.textContent=t.usesTarget?"When it gets there, show ":"Text ",et("look-text").placeholder=t.usesTarget?"MERRY CHRISTMAS":"Merry Christmas",et("target-row").hidden=!t.usesTarget,document.activeElement!==et("look-target")&&(et("look-target").value=pt.target?gr(pt.target):""),km=!!t.usesTarget,et("during-row").hidden=et("during-hint").hidden=!t.usesTarget,et("font-row").hidden=!t.usesText;let r=cr(pt.text,!!t.usesTarget);et("look-font").value=String(r.font),et("look-text").value!==r.after&&(et("look-text").value=r.after),et("look-during").value!==r.during&&(et("look-during").value=r.during),et("online-note").hidden=!t.online,et("text-note").hidden=!t.textFx;let a=et("media-row");t.usesMedia&&a.dataset.fx!==String(pt.fx)&&(a.dataset.fx=String(pt.fx),Ql(a,pt.media,o=>{pt.media=o,Yn(!0)},{from:pt.mediaFrom??null,to:pt.mediaTo??null,set:(o,l)=>{pt.mediaFrom=o,pt.mediaTo=l,Yn(!0)}})),t.usesMedia||(a.dataset.fx=""),a.hidden=!t.usesMedia}function Yn(i=!1){Iu(i),et("live").checked&&(clearTimeout(Lm),Lm=window.setTimeout(Gm,120))}async function Gm(){try{let i=await nn.setLights({...pt,on:kt.state.on!==!1,dir:xs()}),t=i.filter(e=>!e.ok).length;et("live-status").textContent=t?`${t} of ${i.length} controllers didn't respond`:`Sent to ${i.length} controller${i.length===1?"":"s"}`}catch(i){et("live-status").textContent=String(i.message)}}var gc=null,Du=null;function vc(){fu(et("plants"),{editLEDs:(i,t,e)=>{gc?.stop(),Du?.set(!1),gc=new oc({view:be,data:()=>kt,layout:()=>Ue,changed:()=>{wr(),mi()}},i,t,()=>{gc=null,e()})},data:()=>kt,changed:()=>{wr(),mi()},plantColor:i=>br(_c(i)),lookFromStreet:()=>be.lookAlong([0,0,-4096])})}function mi(){Sr=!0,vs(),clearTimeout(Pm),Pm=window.setTimeout(dM,800)}async function dM(){if(Mr){mi();return}Mr=!0;try{ys=(await nn.saveProject(kt,ys)).revision,Sr=!1}catch(i){i instanceof Lr?(kt=i.current.data,ys=i.current.revision,Sr=!1,wr(),vc(),Lu(),vs("The project changed elsewhere, so your last edit was replaced by the newer copy.")):vs(`Couldn't save: ${i.message}`)}finally{Mr=!1,vs(),fM()}}async function $m(){let i=et("prop-looks");if(et("tab-look").offsetParent)try{let t=await fetch("/api/ha/state",{credentials:"same-origin"}),n=((t.ok?await t.json():{}).props??[]).filter(o=>o.own);if(i.hidden=!n.length,!n.length)return;let s=o=>`<b>${pi(o.name)}</b> (${o.on?pi(o.effect):"off"})`,r=n.filter(o=>o.fixed),a=n.filter(o=>!o.fixed);i.innerHTML=[r.length?`${r.map(s).join(", ")} always ${r.length===1?"shows its":"show their"} own look (Props tab), whatever the look below.`:"",a.length?`${a.map(s).join(", ")} ${a.length===1?"has its":"have their"} own look from Home Assistant until the look
        changes: the 3D view shows the look below on ${a.length===1?"it":"them"}, the real lights don't.`:""].filter(Boolean).join(" ")+' <button id="props-follow" class="secondary">Use this look on every prop now</button>',et("props-follow").onclick=async()=>{await fetch("/api/ha/props/follow",{method:"POST",credentials:"same-origin"}).catch(()=>{}),i.hidden=!0,Ea()}}catch{}}setInterval(()=>{$m()},8e3);var _r="",Um=0,Tu=0;async function Wm(){try{let i=await nn.geometryStatus(),t=o=>kt?.controllers.find(l=>l.id===o)?.name??o,e=Object.keys(i.controllers).filter(o=>i.controllers[o]!=="none"),n=o=>e.filter(l=>i.controllers[l]===o),s=n("offline"),r=n("old"),a=s.length?` (${s.length} offline: ${s.length===1?"it gets":"they get"} them when back)`:"";return e.length?i.sending?_r=' \xB7 <span class="geo">Updating the lights\u2026</span>':r.length?_r=` \xB7 <span class="geo warn" title="${pi(r.map(t).join(", "))}">${r.length===e.length-s.length?"Lights":`${r.length} controller${r.length===1?"":"s"}`} not updated</span>`:s.length===e.length?_r=' \xB7 <span class="geo">Lights offline: they get the positions when back</span>':_r=` \xB7 <span class="geo ok" title="${pi(n("current").map(t).join(", "))}">\u2713 Lights updated${a}</span>`:_r="",vs(),i.sending||r.length>0}catch{return!1}}function fM(){Tu=Date.now()+2e4,clearTimeout(Um);let i=async()=>{await Wm()&&Date.now()<Tu&&(Um=window.setTimeout(i,1e3))};i()}function pM(){let i=new EventSource("/api/events");i.onmessage=async t=>{let{revision:e}=JSON.parse(t.data);if(e>ys&&!Sr&&!Mr){let n=await nn.project();kt=n.data,ys=n.revision,wr(),vc(),Lu(),await zm(),vs()}}}async function qm(){try{let i=await nn.status(),t=et("controllers");t.innerHTML="";for(let e of kt.controllers){let n=document.createElement("span");n.className="dot"+(i[e.id]?" on":""),n.title=`${e.name} \u2013 ${i[e.id]?"online":"offline"}`,t.appendChild(n)}Date.now()>Tu&&await Wm()}catch{}setTimeout(qm,5e3)}var Eu="";function vs(i){i!==void 0&&(Eu=i);let t=kt?Ue?.placed.length??0:0;et("sync").innerHTML=(Eu?`<span class="banner">${pi(Eu)}</span><br>`:"")+`${Sr||Mr?"Saving\u2026":`Saved \xB7 revision ${ys}`} \xB7 ${t} mapped LEDs${Sr||Mr?"":_r}`}var mc={look:"Look",plants:"Props",shows:"Shows",scenes:"Scenes",schedule:"Schedule",devices:"Devices",settings:"Settings"},Nm="";function xc(i){mc[i]||(i="look"),document.querySelectorAll(".tabs button").forEach(t=>{t.classList.toggle("active",t.dataset.tab===i),t.setAttribute("aria-selected",String(t.dataset.tab===i))});for(let t of Object.keys(mc))et(`tab-${t}`).hidden=t!==i;if(i!=="shows"&&Se?.projecting&&Se.setProjecting(!1),et("tab-title").textContent=mc[i],document.title=`${mc[i]} \xB7 ESPectacle`,i==="schedule"&&Zm(),i==="scenes"&&Xm(),i==="look"){let t=de(pt.fx);ac(kt,kt.state.scene)?$n(null):$n(t?.usesView?xs()??hn(90,0):xs(),!!t?.usesView)}else Nm==="scenes"&&$n(null);Nm=i,i==="settings"&&Em(et("tab-settings"),()=>kt),i==="look"&&$m(),i==="devices"&&Cm(et("tab-devices"));try{localStorage.setItem("tl-tab",i)}catch{}}function Xm(){xr(et("tab-scenes"),{data:()=>kt,layout:()=>Ue,save:mi,plantColor:i=>br(_c(i)),useScene:Ym})}async function Ym(i){try{let t=await fetch("/api/ha/look",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({scene:i})});if(!t.ok)throw new Error((await t.json().catch(()=>({}))).error??`${t.status}`);kt.state.scene=i}catch(t){alert(`Couldn't change the scene: ${t.message}`)}Pa(),et("tab-look").hidden||xc("look")}function Pa(){let i=et("look-scene"),t=Bi(kt),e=ac(kt,kt.state.scene),n=Cu,s=!!n?.active||!!n?.pausedUntilEnd;i.innerHTML=(s?`<option value="${Au}">Scheduled${n?.active?` \u2013 ${pi(n.active.name)}`:""}</option>`:"")+`<option value="">None \u2013 one effect for everything</option>${t.map(a=>`<option value="${a.id}">${pi(a.name)}</option>`).join("")}`,document.activeElement!==i&&(i.value=n?.active?Au:e?.id??""),et("look-effect").hidden=!!e;let r=et("scene-note");r.hidden=!e&&!s&&t.length>0,r.innerHTML=n?.active?`The schedule <b>${pi(n.active.name)}</b> is playing. Pick a scene (or None) to show that instead until the
       schedule's time is up; <i>Scheduled</i> goes back to it.`:e?`The lights show the scene <b>${pi(e.name)}</b> whenever no show or schedule is playing (your ESPectacle server
       plays it, so it needs to be running). Edit it on the Scenes tab; pick <i>None</i> to go back to one effect.`+(n?.pausedUntilEnd?" A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.":"")+(kt.state.on===!1?" <b>Lights on is off</b>, so it isn't showing now.":""):n?.pausedUntilEnd?"A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.":"No scenes yet: make one on the Scenes tab to show different effects on different props."}var Au="__scheduled",Cu=null;async function Ru(){try{let i=await fetch("/api/schedule/status",{credentials:"same-origin"}),t=i.ok?await i.json():null;JSON.stringify(t)!==JSON.stringify(Cu)&&(Cu=t,Pa())}catch{}}setInterval(()=>{!et("tab-look").hidden&&!document.hidden&&Ru()},1e4);function mM(){let i=et("look-scene");i.onchange=async()=>{i.value===Au?await fetch("/api/schedule/resume",{method:"POST",credentials:"same-origin"}).catch(()=>{}):await Ym(i.value||null),await Ru(),i.blur(),Pa()},Pa(),Ru()}function Zm(){vu(et("tab-schedule"),{data:()=>kt,changed:mi})}function pi(i){return i.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t])}function gM(i,t,e){let n=Math.floor(i*6),s=i*6-n,r=e*(1-t),a=e*(1-s*t),o=e*(1-(1-s)*t),[l,c,h]=[[e,o,r],[a,e,r],[r,e,o],[r,a,e],[o,r,e],[e,r,a]][n%6];return Math.round(l*255)<<16|Math.round(c*255)<<8|Math.round(h*255)}eM();var yM="https://github.com/spinbot/espectacle";function jm(){let i=document.querySelector("#side header");if(!i||document.querySelector(".demo-banner"))return;let t=document.createElement("div");t.className="demo-banner",t.innerHTML=`<strong>Demo</strong> \u2013 runs in your browser, with pretend controllers. Changes stay on this device.
    <span class="demo-actions"><a href="${yM}" target="_blank" rel="noopener">Get ESPectacle</a> \xB7 <a href="#" data-reset>Start again</a></span>`,t.querySelector("[data-reset]").onclick=n=>{n.preventDefault(),confirm("Start the demo again? Your changes in this browser are cleared.")&&vd()},i.after(t);let e=document.createElement("style");e.textContent=`.demo-banner { margin: 6px 0 10px; padding: 8px 10px; border-radius: 10px; font-size: 13px; line-height: 1.4;
      background: rgba(255,181,74,.12); border: 1px solid rgba(255,181,74,.45); color: var(--text); }
    .demo-banner a { color: #ffb54a; } .demo-actions { white-space: nowrap; }`,document.head.appendChild(e)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",jm):jm();function gi(i,t=i){let e=()=>{let r=window.goatcounter;return r?.count?(r.count({path:i,title:t,event:!0}),!0):!1};if(e())return;let n=0,s=window.setInterval(()=>{(e()||++n>20)&&clearInterval(s)},500)}var vM=i=>i.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");document.addEventListener("click",i=>{let t=i.target?.closest?.("button, a");if(!t)return;let e=t.dataset;t.matches(".tabs button")&&e.tab?gi(`demo-tab-${e.tab}`):e.fx?gi(`demo-effect-${vM(de(Number(e.fx))?.name??e.fx)}`):e.add?gi(`demo-add-${e.add}`):t.matches(".demo-banner [data-reset]")?gi("demo-start-again"):t.matches('.demo-banner a[href*="github"]')?gi("demo-get-espectacle"):t.matches("a[data-backup]")?gi("demo-backup"):t.matches("#t-play")&&gi("demo-show-play")},!0);document.addEventListener("change",i=>{i.target?.matches?.("input[data-restore]")&&gi("demo-restore"),i.target?.matches?.("#live")&&gi("demo-live-lights")},!0);
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
