const clubs = [
  {name:'Science Explorers',category:'STEM',description:'Try small experiments, ask big questions, and learn by doing.',symbol:'✦',color:'#254d83'},
  {name:'Creative Studio',category:'Arts',description:'A space to draw, design, photograph, and share new ideas.',symbol:'◌',color:'#916e71'},
  {name:'Community Action',category:'Service',description:'Work together on thoughtful projects for the people around you.',symbol:'✳',color:'#4d7b79'},
  {name:'Debate & Dialogue',category:'Ideas',description:'Practice listening, speaking, and seeing questions from many sides.',symbol:'“',color:'#777194'},
  {name:'Coding Circle',category:'STEM',description:'Build playful projects and solve problems with code.',symbol:'〈〉',color:'#567c91'},
  {name:'Music Collective',category:'Arts',description:'Make music with others, whether you perform or just want to begin.',symbol:'♫',color:'#9b7e59'}
];
const cards=document.querySelector('#cards');
const search=document.querySelector('#search');
const count=document.querySelector('#count');
const empty=document.querySelector('#empty');
let selected='All';
function render(){
 const query=search.value.trim().toLowerCase();
 const visible=clubs.filter(club=>(selected==='All'||club.category===selected)&&(`${club.name} ${club.category} ${club.description}`).toLowerCase().includes(query));
 cards.innerHTML=visible.map(club=>`<article class="card"><div class="card-art" style="background:${club.color}" aria-hidden="true"><span>${club.symbol}</span></div><div class="card-body"><div class="card-tag">${club.category} · Sample club</div><h3>${club.name}</h3><p>${club.description}</p></div><div class="card-footer">Profile details coming later</div></article>`).join('');
 count.textContent=`${visible.length} sample ${visible.length===1?'club':'clubs'} shown`;
 empty.hidden=visible.length!==0;
}
search.addEventListener('input',render);
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 selected=button.dataset.filter;
 document.querySelectorAll('[data-filter]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
 render();
}));
render();
