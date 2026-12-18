const $=s=>document.querySelector(s),dlg=$('dialog'),body=$('#body')
const icons={menu:'M2 5H22M2 12H22M2 19H22',search:'M17 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l6 6',heart:'M12 21C9 18 2 14 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8C22 14 15 18 12 21Z',bag:'M4 7H20L21 22H3ZM8 9V6a4 4 0 0 1 8 0V9',close:'M5 5L19 19M19 5L5 19',0:'M9 2V5Q12 8 15 5V2M9 5L10 10L4 21Q12 23 20 21L14 10L15 5M10 10H14',1:'M8 2L4 4L3 12H8L9 5M8 2L11 7L14 2L18 4L20 12H15L14 5M8 14H16L18 22H13L12 17L11 22H6Z',2:'M8 3Q12 10 16 3L22 7L20 12L17 10V21H7V10L4 12L2 7Z',3:'M7 2H17L20 22H14L12 8L10 22H4ZM7 5H17'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const cats=['Vestidos','Conjuntos','Blusas','Calças'],names=['Vestido Midi Floral','Conjunto Alfaiataria','Blusa Cetim','Calça Wide Leg'],prices=[18990,24990,11990,17990],ids=[0,1,2,3],money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
let fav=[],cart={},active=-1
try{({fav,cart}=JSON.parse(localStorage.erika))}catch{}
function save(){try{localStorage.erika=JSON.stringify({fav,cart})}catch{}$('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)}
function photo(i){return '<span class="photo" style="--pos:'+i%2*100+'% '+Math.floor(i/2)*100+'%"></span>'}
function filterBy(i){active=i;$('#catalogo').innerHTML=cats.map((c,j)=>`<button class="${i===j?'on':''}" aria-pressed="${i===j}" onclick="filterBy(${i===j?-1:j})">${icon(j)}${c}</button>`).join('')
$('#status').innerHTML=i<0?'':'<button onclick="filterBy(-1)">Ver todas as peças '+icon('close')+'</button>'
$('#grid').innerHTML=(i<0?ids:[i]).map(j=>`<article><button class="product" onclick="product(${j})">${photo(j)}${names[j]}<span class="price">${money(prices[j])}</span></button><button class="like ${fav.includes(j)?'liked':''}" aria-label="Favoritar ${names[j]}" aria-pressed="${fav.includes(j)}" onclick="like(${j})">${icon('heart')}</button></article>`).join('')}
function like(i){fav=fav.includes(i)?fav.filter(j=>i!==j):[...fav,i];save();filterBy(active)}
function show(title,html){$('h2').textContent=title;body.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function menu(){show('Menu',['Todas as peças',...cats].map((c,i)=>`<button class="item" onclick="filterBy(${i-1});dlg.close();$('#catalogo').scrollIntoView()">${c}</button>`).join('')+'<button class="item" onclick="dlg.close();document.getElementById(&quot;localizacao&quot;).scrollIntoView()">Localização</button><button class="item" onclick="chat()">WhatsApp</button><button class="item" onclick="favorites()">Favoritos</button><button class="item" onclick="bag()">Sacola</button>')}
function list(arr){return arr.map(i=>`<button class="item" onclick="product(${i})">${photo(i)}<span>${names[i]}<br>${money(prices[i])}</span></button>`).join('')}
function favorites(){show('Favoritos',list(fav)||'Toque no coração de uma peça para guardá-la aqui.')}
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function search(){show('Buscar','<input type="search" aria-label="Buscar peças" placeholder="Nome ou categoria"><div id="results">'+list(ids)+'</div>');let q=$('input');q.focus();q.oninput=()=>$('#results').innerHTML=list(ids.filter(i=>clean(names[i]+' '+cats[i]).includes(clean(q.value.trim()))))||'Nenhuma peça encontrada.'}
function product(i){show(names[i],photo(i)+money(prices[i])+'<hr>Selecione o tamanho<br>'+['P','M','G','GG'].map(s=>`<button class="opt" aria-pressed="false" onclick="choose(this)">${s}</button>`).join('')+`<button class="solid" onclick="add(${i})">Adicionar à sacola</button><div role="status"></div>`)}
function choose(el){body.querySelectorAll('.opt').forEach(b=>b.setAttribute('aria-pressed',b===el));body.lastElementChild.textContent=''}
function add(i){let s=body.querySelector('[aria-pressed=true]');if(!s){body.lastElementChild.textContent='Escolha um tamanho para continuar.';return}change(i+s.textContent,1)}
function change(k,n){cart[k]=(cart[k]||0)+n;if(!cart[k])delete cart[k];save();bag()}
function bag(){let keys=Object.keys(cart),total=money(keys.reduce((n,k)=>n+prices[k[0]]*cart[k],0))
let message='Olá! Gostaria de confirmar a disponibilidade destas peças da Erika Amaral e o valor do frete.\n'+keys.map(k=>cart[k]+' × '+names[k[0]]+' ('+k.slice(1)+') — '+money(cart[k]*prices[k[0]])).join('\n')+'\nSubtotal '+total
show('Minha sacola',keys.length?keys.map(k=>`<div class="item">${photo(k[0])}<span>${names[k[0]]} · ${k.slice(1)}<br>${money(prices[k[0]]*cart[k])}<br><button aria-label="Diminuir" onclick="change('${k}',-1)">−</button>${cart[k]}<button aria-label="Aumentar" onclick="change('${k}',1)">+</button></span></div>`).join('')+`<p>Subtotal · ${total}</p><button id="pedido" class="solid">Simular pedido no WhatsApp</button><button class="item" id="copy">Copiar pedido</button>`:'Sua sacola está vazia.<button class="solid" onclick="dlg.close();filterBy(-1);$(\'#catalogo\').scrollIntoView()">Ver catálogo</button>')
if(keys.length)$('#pedido').onclick=()=>chat('pedido',message)
if(keys.length)$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(message);$('#copy').textContent='Pedido copiado'}catch{show('Resumo do pedido','<textarea style="width:100%" rows="9"></textarea>');$('textarea').value=message;$('textarea').select()}}}
dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close()}
save();filterBy(-1)

function chat(topic,summary){
  const options={
    visita:['Onde fica a loja?',document.querySelector('address').innerText+'\nEste endereço é fictício.'],
    tamanho:['Como escolher o tamanho?', 'Escolha uma peça no catálogo e selecione P, M, G ou GG antes de adicionar à sacola.'],
    pedido:[summary,'Aqui você receberia a confirmação de estoque e frete. Nenhum pedido foi enviado.']
  }
  show('WhatsApp','<p class="demo">Conversa de exemplo · Nenhuma mensagem será enviada.</p><p class="bubble">Oi! Aqui é a equipe Erika Amaral. Como posso ajudar?</p>')
  if(topic){
    options[topic].forEach((text,index)=>{
      const p=document.createElement('p')
      p.className=index?'bubble':'bubble mine'
      p.textContent=text
      body.append(p)
    })
  }
  for(const [label,action] of [['Localização',()=>chat('visita')],['Tamanhos',()=>chat('tamanho')],['Minha sacola',bag]]){
    const b=document.createElement('button')
    b.className='item'
    b.textContent=label
    b.onclick=action
    body.append(b)
  }
}
