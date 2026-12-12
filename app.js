const LOTERIAS_BR=[
 {nome:'Quina',preco:1,nums:'— — — — —'},
 {nome:'Mega-Sena',preco:2,nums:'— — — — — —'},
 {nome:'Dia de Sorte',preco:3,nums:'— — — — — — —'},
 {nome:'+Milionária',preco:6,nums:'— — — — — —'}
];
const LOTERIAS_US=[
 {nome:'Powerball',preco:5,nums:'— — — — — + —'},
 {nome:'Mega Millions',preco:10,nums:'— — — — — + —'},
 {nome:'Lotto America',preco:2,nums:'— — — — — + —'},
 {nome:'2by2',preco:1,nums:'— — + — —'}
];
let valor=5; const carrinho=[];
function renderGrade(id,lista){
 document.getElementById(id).innerHTML=lista.map(l=>
  `<div class="card"><h3>${l.nome}</h3><div class="nums">${l.nums}</div>
   <p>Último resultado oficial · a partir de R$ ${l.preco}</p>
   <button data-jogo="${l.nome}">Apostar</button></div>`).join('');
}
renderGrade('loterias-br',LOTERIAS_BR);
renderGrade('loterias-us',LOTERIAS_US);
function renderCarrinho(){
 const ul=document.getElementById('carrinho');
 ul.innerHTML=carrinho.length?carrinho.map((c,i)=>
  `<li><span>${c.jogo}</span><strong>R$ ${c.valor}</strong></li>`).join('')
  :'<li class="vazio">Nenhuma aposta ainda. Toque num jogo acima.</li>';
 document.getElementById('total').textContent='R$ '+carrinho.reduce((s,c)=>s+c.valor,0);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-jogo]');
 if(b){carrinho.push({jogo:b.dataset.jogo,valor});renderCarrinho();
  document.querySelector('.apostar').scrollIntoView({behavior:'smooth'});}
 const v=e.target.closest('.valor');
 if(v){valor=+v.dataset.valor;
  document.querySelectorAll('.valor').forEach(x=>x.classList.toggle('ativo',x===v));}
});
document.getElementById('finalizar').addEventListener('click',()=>{
 const nota=document.getElementById('nota');
 if(!carrinho.length){nota.textContent='Escolha pelo menos um jogo para apostar.';return;}
 const promo=document.getElementById('promo').value.trim().toUpperCase();
 nota.textContent='Carrinho pronto'+(promo?' com código '+promo:'')+
  '. Pagamento Lightning em breve — conceito em estudo.';
});
// Contador DC-4: 13:50, 19:50, 23:30 ET
function proximoDC(){
 const agora=new Date();
 const et=new Date(agora.toLocaleString('en-US',{timeZone:'America/New_York'}));
 const horarios=[[13,50],[19,50],[23,30]];
 for(const [h,m] of horarios){
  const alvo=new Date(et);alvo.setHours(h,m,0,0);
  if(alvo>et)return alvo-et;
 }
 const alvo=new Date(et);alvo.setDate(alvo.getDate()+1);alvo.setHours(13,50,0,0);
 return alvo-et;
}
setInterval(()=>{
 let ms=proximoDC();
 const h=Math.floor(ms/3.6e6),m=Math.floor(ms%3.6e6/6e4),s=Math.floor(ms%6e4/1e3);
 document.getElementById('dc-contador').textContent=
  [h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
},1000);
renderCarrinho();
