const $ = selector => document.querySelector(selector);
const make = (tag, text = '', cls = '') => {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  return el;
};
const src = item => item.image.startsWith('data:image/') ? item.image : 'images/' + encodeURIComponent(item.image);

const dialog = $('dialog');
let selection = projects, current = 0;
$('#layout').onclick = () => {
  const list = $('.grid').classList.toggle('list');
  $('#layout').setAttribute('aria-pressed',list);
  $('#layout').textContent = list ? '⊞　Grid view' : '☷　List view';
};
function openProject(list, index) {
  selection = list;
  current = (index + list.length) % list.length;
  const item = list[current];
  $('dialog img').src = src(item);
  const full = $('dialog a');
  full.href = src(item);
  if (item.image.startsWith('data:')) {
    full.download = item.title;
    full.textContent = 'Download ↓';
  } else {
    full.removeAttribute('download');
    full.textContent = 'Full image ↗';
  }
  const link = $('.project-link');
  link.hidden = !item.url || !/^https:\/\//i.test(item.url);
  if (!link.hidden) link.href = item.url;
  $('dialog img').alt = item.title;
  $('dialog small').textContent = item.tools + ' / ' + item.year;
  $('dialog h3').textContent = item.title;
  $('dialog p').textContent = item.description;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$('.close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
$('.info button').onclick = () => openProject(selection,current-1);
$('.info button:nth-child(2)').onclick = () => openProject(selection,current+1);
dialog.onkeydown = e => {
  if (e.key === 'ArrowLeft') openProject(selection,current-1);
  if (e.key === 'ArrowRight') openProject(selection,current+1);
};
function render(category) {
  document.querySelectorAll('#filters button').forEach(b => b.setAttribute('aria-pressed',b.textContent === category));
  const list = projects.filter(p => category === 'All' || p.category === category);
  $('.grid').replaceChildren();
  $('sup').textContent = '(' + String(list.length).padStart(2,'0') + ')';
  list.forEach((item,index) => {
    const card = make('button','','card'), frame = make('span','','frame'), img = make('img'), label = make('span');
    if (!item.image.startsWith("data:")) card.dataset.image = item.image;
    img.alt = ''; img.loading = 'lazy'; img.src = src(item);
    frame.append(img);
    label.append(make('small',item.tools + ' / ' + item.year),make('strong',item.title));
    if (item.cover) card.classList.add('wide');
    card.append(frame,label);
    card.onclick = () => openProject(list,index);
    $('.grid').append(card);
  });
}
for (const category of new Set(['All', ...projects.map(p => p.category)])) {
  const button = make('button',category);
  button.onclick = () => render(category);
  $('#filters').append(button);
}
render('All');
const updated = () => { if(location.hash === '#essay') $('#essay').open = true; };
window.addEventListener('hashchange',updated);
if (location.hash === '#essay') $('#essay').open = true;

const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches) {
  for(let i=0;i<40;i++){
    const mote = make('i');
    mote.style.cssText = 'left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+ Math.random()*14+'s;animation-duration:'+(8+Math.random()*6)+'s';
    $('.motes').append(mote);
  }
}
const reel = $('#reel');
let slide = 0, timer;
function stop(){
  clearInterval(timer);
  timer = null;
  $('#pause').textContent = 'Play';
}
function start(){
  stop();
  $('#pause').textContent = 'Pause';
  timer = setInterval(()=>{
    if(slide === projects.length-1) stop();
    else show(slide+1);
  },4500);
}
function show(n){
  slide = (n + projects.length) % projects.length;
  const item = projects[slide];
  const img = $('#reel img');
  img.src = src(item);
  img.alt = item.title;
  $('#reel small').textContent = (slide+1)+' / '+projects.length+'　·　'+item.category;
  $('#reel h3').textContent = item.title;
  if(!motion.matches && img.animate) img.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],500);
}
$('#play').onclick = () => {reel.showModal();show(0);start()};
$('#pause').onclick = () => timer ? stop() : start();
$('.exit').onclick = () => reel.close();
reel.onclose = stop;
function step(n){stop();show(slide+n)}
$('.transport button:first-child').onclick = () => step(-1);
$('.transport button:last-child').onclick = () => step(1);
reel.onkeydown = e => {
  if(e.key==='ArrowRight') step(1);
  if(e.key==='ArrowLeft') step(-1);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
