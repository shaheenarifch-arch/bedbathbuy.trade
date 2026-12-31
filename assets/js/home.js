/* Home and More for Home: menu, sheet colors, tabs, bath filter, product rows, sale codes. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var menu=$('.menu'),nav=$('.navlinks');
  if(menu)menu.addEventListener('click',function(){menu.setAttribute('aria-expanded',nav.classList.toggle('open'))});

  /* Sheet colors: swap the photo, panel color, name, price and link */
  var room=$('.room');
  if(room){
    var photo=$('.room-photo'),opts=$$('.swatches button'),turn=0;
    opts.forEach(function(b){
      function load(){var i=new Image();i.sizes='(max-width:760px) 100vw, 60vw';i.srcset=b.dataset.set;i.src=b.dataset.img;return i}
      b.addEventListener('pointerenter',load,{once:true});
      b.addEventListener('click',function(){
        var my=++turn;
        opts.forEach(function(o){o.setAttribute('aria-pressed',o===b)});
        room.style.setProperty('--sheet',b.dataset.sheet);room.style.setProperty('--on',b.dataset.on);
        $('#set-name').textContent=b.dataset.name;$('#set-price').textContent=b.dataset.price;$('#set-link').href=b.dataset.link;
        var img=load();img.alt=b.dataset.alt;img.className='next';img.style.setProperty('--pos',b.dataset.pos);
        img.onload=function(){if(my!==turn)return;photo.appendChild(img);setTimeout(function(){$$('img',photo).forEach(function(o){if(o!==img&&my===turn)o.remove()})},550)};
      });
    });
  }

  /* Product rows with arrows. The arrows act on the row that is showing. */
  $$('[data-rows]').forEach(function(sec){
    var btn=$$('.arrows button',sec);
    function row(){return $$('.rail',sec).filter(function(r){return r.offsetParent})[0]}
    function upd(){var r=row();if(!r||!btn.length)return;btn[0].disabled=r.scrollLeft<8;btn[1].disabled=r.scrollLeft>r.scrollWidth-r.clientWidth-8}
    btn.forEach(function(b,i){b.addEventListener('click',function(){var r=row();r.scrollBy({left:(i?1:-1)*r.clientWidth*.85,behavior:'smooth'})})});
    $$('.rail',sec).forEach(function(r){r.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true})});
    window.addEventListener('resize',upd);sec.addEventListener('rowchange',upd);upd();
  });

  /* Bedding tabs. Without JavaScript every row simply shows. */
  var tabs=$$('[role=tab]');
  function pick(t,focus){
    tabs.forEach(function(o){var on=o===t;o.setAttribute('aria-selected',on);o.tabIndex=on?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!on});
    if(focus)t.focus();t.closest('[data-rows]').dispatchEvent(new Event('rowchange'));
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){pick(t)});
    t.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],true)}});
  });
  function fromHash(){
    var id=location.hash.slice(1);if(id==='bamboo-sheet-sets')id='cotton-sheets';
    var t=tabs.filter(function(o){return o.getAttribute('aria-controls')===id})[0];
    if(t){pick(t);document.getElementById('shop-bedding').scrollIntoView()}
  }
  if(tabs.length){$('.tabs[role=tablist]').hidden=false;pick(tabs[0]);fromHash();window.addEventListener('hashchange',fromHash);
    $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){if(a.hash===location.hash)setTimeout(fromHash)})})}

  /* Bath filter */
  var chips=$$('[data-kind]');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(o){o.setAttribute('aria-pressed',o===c)});
    var sec=c.closest('[data-rows]');
    $$('.card',sec).forEach(function(p){p.hidden=c.dataset.kind!=='all'&&p.dataset.type!==c.dataset.kind});
    $('.rail',sec).scrollLeft=0;sec.dispatchEvent(new Event('rowchange'));
  })});

  /* Dated sale codes hide themselves after their last checked day */
  $$('[data-until]').forEach(function(e){if(new Date(e.dataset.until+'T23:59:59')<new Date())e.remove()});
})();
