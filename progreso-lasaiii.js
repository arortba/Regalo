(function () {
  'use strict';
  // Keep the original three-door threshold and stored discoveries.
  var thresholdDoors = ['16','17','18','20','21','33'];
  var active = ['16','17','18','19','20','33','35'];
  var known = ['16','17','18','19','20','21','33','35'];
  var key = 'lasaiii.descubiertas.v1';
  var memory = [];
  function clean(list) { return Array.isArray(list) ? known.filter(function(n){return list.indexOf(n) !== -1;}) : []; }
  function read() {
    var saved = [];
    try { saved = clean(JSON.parse(localStorage.getItem(key) || '[]')); } catch(e) {}
    try { saved = clean(saved.concat(clean(JSON.parse(sessionStorage.getItem(key) || '[]')))); } catch(e) {}
    return clean(saved.concat(memory));
  }
  function mark(n) {
    if (known.indexOf(n) === -1) return;
    memory = clean(read().concat(n));
    var payload = JSON.stringify(memory);
    try { localStorage.setItem(key,payload); } catch(e) {}
    try { sessionStorage.setItem(key,payload); } catch(e) {}
  }
  var self = document.currentScript;
  if (self && self.dataset.puerta) mark(self.dataset.puerta);
  function refresh() {
    var seen = read();
    var initialCount = thresholdDoors.filter(function(n){return seen.indexOf(n)!==-1;}).length;
    var ready = initialCount >= 3;
    // The reserved door does not leave an otherwise complete gift permanently unfinished.
    var available = seen.indexOf('21') !== -1 ? known : active;
    var count = available.filter(function(n){return seen.indexOf(n)!==-1;}).length;
    var progress = document.getElementById('lasaiii-progress');
    if (progress) {
      progress.hidden = false;
      var steps = document.getElementById('lasaiii-steps');
      steps.textContent = '';
      for (var i=0;i<(ready?available.length:3);i++) {
        var step = document.createElement('span');
        step.className = 'step' + (i<(ready?count:initialCount)?' done':'');
        steps.appendChild(step);
      }
      document.getElementById('lasaiii-progress-caption').textContent = ready ? count+' de '+available.length+' puertas descubiertas' : initialCount+' de 3 puertas para abrir tu espacio';
      document.getElementById('lasaiii-intro').textContent = ready ? 'Bienvenida a tu pequeño rincón. Aquí irán apareciendo las puertas que descubras, a tu ritmo.' : 'Hay cosas que es mejor descubrir poco a poco. Empieza por las cartas, Kris.';
      document.getElementById('lasaiii-gallery').hidden = !ready;
      document.querySelectorAll('[data-open-card]').forEach(function(el){el.hidden = seen.indexOf(el.dataset.openCard)===-1;});
      document.querySelectorAll('[data-locked-card]').forEach(function(el){el.hidden = seen.indexOf(el.dataset.lockedCard)!==-1;});
      document.querySelectorAll('[data-recover-card]').forEach(function(el){el.hidden = seen.indexOf(el.dataset.recoverCard)===-1;});
      var recovery = document.getElementById('recovery');
      if (recovery) recovery.hidden = seen.length===0;
    }
    document.querySelectorAll('a[href="../inicio-b51b4de755/"]').forEach(function(a){a.textContent = ready ? '← Tu espacio' : '← Las puertas';});
  }
  document.querySelectorAll('[data-external-door]').forEach(function(a){a.addEventListener('click',function(){mark(a.dataset.externalDoor);refresh();});});
  document.querySelectorAll('[data-mark-card]').forEach(function(b){b.addEventListener('click',function(){
    mark(b.dataset.markCard);
    refresh();
    var card = document.querySelector('[data-open-card="'+b.dataset.markCard+'"]');
    if(card && !card.hidden) card.focus({preventScroll:true});
  });});
  refresh();
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',function(e){if(e.key===key)refresh();});
})();
