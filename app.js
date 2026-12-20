const $=s=>document.querySelector(s)
const icons={
 tree:'<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 7v5M5 16v-4h14v4"/>',
 play:'<path d="M5 3Q5 1 7 2L22 11Q23 12 22 13L7 22Q5 23 5 21Z"/>',
 pause:'<rect x="5" y="3" width="5" height="18" rx="1"/><rect x="14" y="3" width="5" height="18" rx="1"/>',
 skip:'<path d="M3 4q0-2 2-1l12 8V4q0-1 1-1h2q1 0 1 1v16q0 1-1 1h-2q-1 0-1-1v-7L5 21q-2 1-2-1Z"/>',
 cross:'<path d="M6 6l12 12M6 18L18 6"/>',
 chevron:'<path d="M9 5l7 7-7 7"/>',
 sample:'<circle cx="9" cy="12" r="7.5"/><circle cx="9" cy="12" r="2"/><path d="M15 4.5a7.5 7.5 0 010 15"/>'
}
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[i]+'</svg>'
const labels=chapters.map(c=>c[0]).concat('Family Tree')
const slugs=labels.map(s=>s.toLowerCase().replace(' ','-'))
const dialog=$('dialog')
let idx=0,active=-1,sound=null
function reset(){
 if(sound){sound.pause();sound=null}
 active=-1
 refresh()
}
function refresh(){
 const live=sound&&!sound.paused
 document.body.classList.toggle('playing',!!live)
 document.querySelectorAll('.player').forEach(el=>{
 const current=Number(el.dataset.track)===active
 const t=current&&sound?sound.currentTime:0
 const btn=el.querySelector('.play'),playing=live&&current
 btn.innerHTML=icon(playing?'pause':'play')
 btn.setAttribute('aria-label',(playing?'Pause ':'Play ')+el.querySelector('strong').textContent)
 el.querySelector('time').textContent='0:'+String(Math.ceil(30-t)).padStart(2,'0')
 el.querySelector('input').value=t
 const bars=el.querySelectorAll('i')
 bars.forEach((b,i)=>b.style.background=i/bars.length<t/30?'var(--red)':'')
 })
}
function toggle(i,seek){
 if(i!==active){
 reset()
 active=i
 const a=sound=new Audio(tracks[i][0])
 a.ontimeupdate=()=>{if(a!==sound)return;if(a.currentTime>=30)reset();else refresh()}
 a.onended=()=>{if(a===sound)reset()}
 a.onplaying=a.onpause=()=>{if(a===sound)refresh()}
 }
 const a=sound
 if(seek!==undefined)a.currentTime=+seek
 if(!a.paused&&seek===undefined)a.pause()
 else a.play().catch(e=>{
 if(sound!==a||e.name==='AbortError')return
 reset()
 document.querySelectorAll('[data-track="'+i+'"]').forEach(p=>{
 if(!p.nextElementSibling?.classList.contains('link'))p.insertAdjacentHTML('afterend',musicLink(i,'Preview unavailable · Open in Apple Music'))
 })
 })
 refresh()
}
function player(i){
 let c=chapters[i%6],j=i<6?4:7
 const bars=Array.from({length:39},(_,k)=>'<i style="height:'+Math.round(5+Math.abs(Math.sin(k*4+i)*Math.cos(.27*k+i))*28)+'px"></i>').join('')
 return '<div class="player" data-track="'+i+'"><button class="play" onclick="toggle('+i+')"></button><div class="label"><strong>'+c[j]+'</strong><small>'+c[j+1]+' · '+c[j+2]+'</small></div><div class="wave">'+bars+'<input type="range" aria-label="Seek in '+c[j]+'" min="0" max="29.9" step=".1" value="0" oninput="toggle('+i+',this.value)"></div><time>0:30</time></div>'
}
function musicLink(i,label='Listen on Apple Music'){return '<a class="link" href="'+tracks[i][1]+'" target="_blank" rel="noopener">'+label+'</a>'}
function openDialog(content){
 reset()
 $('#inside').innerHTML='<button class="close" aria-label="Close" onclick="dialog.close()">'+icon('cross')+'</button>'+content
 dialog.showModal()
 dialog.scrollTop=0
 refresh()
}
dialog.onclose=()=>{reset();$('#inside').innerHTML=''}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function compare(){
 const c=chapters[idx]
 openDialog('<div class="over">Sampled here</div><h2>'+c[4]+' &amp; '+c[7]+'</h2><h3>Original record</h3>'+player(idx)+musicLink(idx)+'<h3>Hip-hop connection</h3>'+player(idx+6)+musicLink(idx+6)+'<p>These 30-second previews may start after the sampled passage.</p>')
}
function sources(){
 openDialog('<div class="over">Deep Cuts</div><h2>Sources & liner notes</h2><p>Older Black music stays in the present because artists keep finding new uses for it. Follow a voice, a riff or a drum break across these records to hear how.</p><h3>Africana Studies</h3><p><i>What is Africana?</i> asks whose perspective shapes a history. These chapters center Black musicians as decision makers. Dates mark periods of emergence, which often overlap. Recording dates can be much later.</p>'+chapters.map(c=>'<h3>'+c[0]+'</h3><p>'+c[11]+'</p>'+musicLink(chapters.indexOf(c),c[5]+' · '+c[4])+musicLink(chapters.indexOf(c)+6,c[8]+' · '+c[7])).join('')+'<h3>Further reading</h3><a class="link" href="https://timeline.carnegiehall.org/" target="_blank" rel="noopener">Carnegie Hall · Timeline of African American Music</a><a class="link" href="https://www.poetryfoundation.org/poems/47347/the-weary-blues" target="_blank" rel="noopener">Langston Hughes · The Weary Blues</a><a class="link" href="https://hiphop.library.cornell.edu/" target="_blank" rel="noopener">Cornell University · Hip Hop Collection</a><h3>Record credits</h3><p>Audio previews courtesy of Apple Music. These illustrated genre sleeves are original AI-generated artwork for the exhibit. They do not depict the featured performers or their actual albums.</p>')
}
function go(n){
 if(n<0||n>6)return
 if(location.hash.slice(1)!==slugs[n])history.pushState(null,'','#'+slugs[n])
 render(n)
}
function render(n){
 reset();idx=n
 document.title=labels[n]+' · Deep Cuts'
 const c=chapters[n]
 for(const area of ['nav','#crate']){
 $(area).innerHTML=labels.map((l,i)=>'<button onclick="go('+i+')" aria-label="'+l+'" title="'+l+'" '+(n===i?'class="current" aria-current="page"':'')+(area==='#crate'&&i<6?' style="background-image:url(cover'+i+'.webp)"':'')+'>'+(i===6?icon('tree'):'')+(area==='nav'?l:'')+'</button>').join('')
 }
 const nav=$('nav'),tab=$('nav .current')
 nav.scrollLeft+=tab.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-tab.clientWidth)/2
 $('#position').innerHTML='<small>Chapter 0'+(n+1)+' of 07</small>The Roots of Hip-Hop'
 $('#controls').innerHTML=(n?'<button class="back" aria-label="Previous chapter" onclick="go('+(n-1)+')"><span style="display:flex;transform:rotate(180deg)">'+icon('skip')+'</span></button>':'')+'<button class="next" onclick="go('+((n+1)%7)+')">'+(n===6?'Start over':'Next: '+labels[n+1])+icon('skip')+'</button>'
 $('main').innerHTML=n===6?tree():'<div class="spread album"><figure class="art" title="Play or pause preview" onclick="toggle(idx)"><div class="disc"><span>Deep Cuts</span></div><img class="sleeve" src="cover'+n+'.webp" alt="'+c[0]+' illustrated record sleeve"><div class="shelf"></div></figure><article><div class="tag">'+c[1]+'</div><h1>'+c[0]+'</h1><p>'+c[2]+'</p><p>'+c[3]+'</p>'+player(n)+'<button class="sample" onclick="compare()">'+icon('sample')+'<strong>Sampled here</strong><span>'+c[8]+' · '+c[7]+'</span>'+icon('chevron')+'</button></article></div>'
 refresh()
 if(n===6)draw()
 window.scrollTo(0,0)
}
const rows=[[0],[1,2],[3,4,5],[6,7],[9,8,10],[11],[12,13],[14],[15,16,17],[18]]
function tree(){
 return '<section class="tree album"><div class="over">The family tree</div><h1>Hip-Hop’s Roots</h1><p>Older Black music lives on in the way artists reuse it. Choose a branch to follow a sound, a story or a technique across generations.</p><div id="map"><svg aria-hidden="true"></svg>'+rows.map(row=>'<div class="row">'+row.map(i=>'<button id="n'+i+'" onclick="details('+i+')" class="node '+([0,11,18].includes(i)?'primary':'')+'"><small>'+branches[i][1]+'</small>'+branches[i][0]+'</button>').join('')+'</div>').join('')+'</div></section>'
}
function draw(){
 if(!$('#map'))return
 const box=$('#map').getBoundingClientRect()
 const node=i=>$('#n'+i).getBoundingClientRect()
 const edges=[[0,1],[0,2],[1,3],[2,5],[2,4],[3,4],[3,6],[4,6],[5,7],[6,7],[6,9],[6,8],[7,8],[9,11],[8,11],[10,11],[11,12],[11,13],[12,14],[13,14],[14,15],[14,16],[14,17],[15,18],[16,18],[17,18]]
 $('#map svg').innerHTML=edges.map(([a,b])=>{
 let A=node(a),B=node(b),x=A.left-box.left+A.width/2,y=A.bottom-box.top,u=B.left-box.left+B.width/2,v=B.top-box.top,m=(y+v)/2
 return '<path d="'+(A.top===B.top?'M'+(A.right-box.left)+' '+(y-A.height/2)+'H'+(B.left-box.left):'M'+x+' '+y+'C'+x+' '+m+' '+u+' '+m+' '+u+' '+v)+'"/>'
 }).join('')
}
function details(i){
 const b=branches[i]
 const jump=({3:0,4:1,5:2,7:3,8:4,11:5})[i]
 openDialog('<div class="over">'+b[1]+'</div><h2>'+b[0]+'</h2><p>'+b[2]+'</p>'+(jump===undefined?'':'<button class="next" style="margin-top:20px" onclick="dialog.close();go('+jump+')">Visit '+labels[jump]+'</button>'))
}
addEventListener('keydown',e=>{
 if(dialog.open||e.target.tagName==='INPUT'||e.metaKey||e.altKey||e.ctrlKey)return
 if(e.key==='ArrowRight')go(idx+1)
 if(e.key==='ArrowLeft')go(idx-1)
})
addEventListener('resize',draw)
function init(){render(Math.max(0,slugs.indexOf(location.hash.slice(1))))}
addEventListener('popstate',init)
init()
