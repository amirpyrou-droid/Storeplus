(function(){
"use strict";
var DATA = window.APP_DATA || [];
var app = document.getElementById("app");
var KEY = "amir_academy_v1";

function load(){
  try{ var s = JSON.parse(localStorage.getItem(KEY)); if(s && s.done) return s; }catch(e){}
  return {done:{}, quiz:{}};
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} }
var state = load();

function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function mod(id){ for(var i=0;i<DATA.length;i++) if(DATA[i].id===id) return DATA[i]; return null; }
function total(){ return DATA.reduce(function(a,m){ return a+m.lessons.length; },0); }
function doneCount(m){ var c=0; for(var i=0;i<m.lessons.length;i++) if(state.done[m.id+":"+i]) c++; return c; }
function doneAll(){ return DATA.reduce(function(a,m){ return a+doneCount(m); },0); }
function pct(){ var t=total(); return t? Math.round(doneAll()/t*100):0; }

function setNav(n){ for(var i=1;i<=4;i++){ var b=document.getElementById("n"+i); if(b) b.classList.toggle("on", i===n); } }
function setTitle(t){ document.getElementById("ttl").textContent = t || "STOREPLUS"; }

function home(){
  setNav(1); setTitle();
  var p = pct();
  var h = '<div class="hello"><h2>مرحباً بك 👋</h2><p>تعلّم التجارة والبيع خطوة بخطوة. تقدمك: '+p+'%</p><div class="bar"><i style="width:'+p+'%"></i></div></div>';
  DATA.forEach(function(m){
    h += '<button class="card mod" data-go="#/m/'+m.id+'"><div class="ic">'+m.icon+'</div><div><h3>'+esc(m.title)+'</h3><p>'+esc(m.desc)+'</p><div class="meta">'+doneCount(m)+' / '+m.lessons.length+' دروس</div></div></button>';
  });
  h += '<footer>STOREPLUS · GO BEYOND RETAIL</footer>';
  app.innerHTML = h;
}

function modulePage(id){
  var m = mod(id); if(!m) return location.hash="#/";
  setNav(1); setTitle(m.title);
  var h = '<button class="back" data-go="#/">‹ كل الأقسام</button><h2 class="t">'+m.icon+' '+esc(m.title)+'</h2>';
  m.lessons.forEach(function(l,i){
    var d = state.done[m.id+":"+i];
    h += '<button class="card lesson'+(d?' done':'')+'" data-go="#/m/'+m.id+'/l/'+i+'"><div class="n">'+(d?'✓':(i+1))+'</div><span>'+esc(l.title)+'</span></button>';
  });
  var best = state.quiz[m.id];
  h += '<button class="btn" data-go="#/m/'+m.id+'/quiz">📝 اختبر نفسك'+(best!=null?' (أفضل نتيجة: '+best+'/'+m.quiz.length+')':'')+'</button>';
  app.innerHTML = h; window.scrollTo(0,0);
}

function lessonPage(id, i){
  var m = mod(id); i = +i;
  if(!m || !m.lessons[i]) return location.hash="#/";
  var l = m.lessons[i];
  setNav(1); setTitle(m.title);
  var h = '<button class="back" data-go="#/m/'+m.id+'">‹ '+esc(m.title)+'</button>';
  h += '<div class="card body"><span class="pill">درس '+(i+1)+' من '+m.lessons.length+'</span><h2 class="t">'+esc(l.title)+'</h2>';
  l.body.forEach(function(p){ h += '<p>'+esc(p)+'</p>'; });
  h += '<ul class="pts">'+l.points.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul>';
  if(l.tip) h += '<div class="tip">💡 '+esc(l.tip)+'</div>';
  if(l.example) h += '<div class="tip ex">📌 '+esc(l.example)+'</div>';
  h += '</div>';
  var d = state.done[m.id+":"+i];
  h += '<button class="btn'+(d?' alt':'')+'" id="markBtn">'+(d?'✓ تم إكمال الدرس':'تم، أكملت هذا الدرس')+'</button>';
  h += '<div class="row">';
  if(i>0) h += '<button class="btn alt" data-go="#/m/'+m.id+'/l/'+(i-1)+'">السابق</button>';
  if(i<m.lessons.length-1) h += '<button class="btn alt" data-go="#/m/'+m.id+'/l/'+(i+1)+'">التالي</button>';
  else h += '<button class="btn alt" data-go="#/m/'+m.id+'/quiz">اختبار القسم</button>';
  h += '</div>';
  app.innerHTML = h; window.scrollTo(0,0);
  document.getElementById("markBtn").onclick = function(){
    state.done[m.id+":"+i] = 1; save();
    if(i<m.lessons.length-1) location.hash = "#/m/"+m.id+"/l/"+(i+1);
    else location.hash = "#/m/"+m.id+"/quiz";
  };
}

var quizState = null;
function quizPage(id){
  var m = mod(id); if(!m) return location.hash="#/";
  setNav(1); setTitle("اختبار: "+m.title);
  quizState = {id:id, i:0, score:0, answered:false};
  renderQ();
}
function renderQ(){
  var m = mod(quizState.id), q = m.quiz[quizState.i];
  var h = '<button class="back" data-go="#/m/'+m.id+'">‹ '+esc(m.title)+'</button>';
  h += '<div class="card"><span class="pill">سؤال '+(quizState.i+1)+' من '+m.quiz.length+'</span><h2 class="t">'+esc(q.q)+'</h2><div id="opts">';
  q.options.forEach(function(o,k){ h += '<button class="opt" data-k="'+k+'">'+esc(o)+'</button>'; });
  h += '</div><div id="fb"></div></div>';
  app.innerHTML = h; window.scrollTo(0,0);
  var btns = app.querySelectorAll(".opt");
  Array.prototype.forEach.call(btns, function(b){
    b.onclick = function(){
      if(quizState.answered) return;
      quizState.answered = true;
      var k = +b.getAttribute("data-k");
      if(k===q.answer){ quizState.score++; b.classList.add("ok"); }
      else { b.classList.add("bad"); btns[q.answer].classList.add("ok"); }
      var last = quizState.i === m.quiz.length-1;
      document.getElementById("fb").innerHTML = '<p class="exp">'+esc(q.explain)+'</p><button class="btn" id="nextQ">'+(last?'عرض النتيجة':'السؤال التالي')+'</button>';
      document.getElementById("nextQ").onclick = function(){
        quizState.answered = false;
        if(last) return result();
        quizState.i++; renderQ();
      };
    };
  });
}
function result(){
  var m = mod(quizState.id), s = quizState.score, t = m.quiz.length;
  if(state.quiz[m.id]==null || s>state.quiz[m.id]){ state.quiz[m.id]=s; save(); }
  var msg = s===t ? "ممتاز! 🎉" : (s>=t/2 ? "جيد، واصل التقدم 👍" : "راجع الدروس وأعد المحاولة 📖");
  app.innerHTML = '<div class="card center"><div class="score">'+s+' / '+t+'</div><h2 class="t">'+msg+'</h2>'+
    '<button class="btn" data-go="#/m/'+m.id+'/quiz">إعادة الاختبار</button>'+
    '<button class="btn alt" data-go="#/m/'+m.id+'">العودة للقسم</button></div>';
}

function searchPage(q){
  setNav(2); setTitle("بحث");
  var h = '<input class="search" id="q" type="search" placeholder="ابحث في الدروس..." value="'+esc(q||"")+'">'+'<div id="res"></div>';
  app.innerHTML = h;
  var input = document.getElementById("q");
  function run(){
    var v = input.value.trim(), out = "";
    if(v.length>=2){
      DATA.forEach(function(m){
        m.lessons.forEach(function(l,i){
          var txt = (l.title+" "+l.body.join(" ")+" "+l.points.join(" ")+" "+(l.tip||"")+" "+(l.example||""));
          if(txt.indexOf(v)!==-1) out += '<button class="card lesson" data-go="#/m/'+m.id+'/l/'+i+'"><div class="n">'+m.icon+'</div><span>'+esc(l.title)+'<br><small style="color:var(--muted)">'+esc(m.title)+'</small></span></button>';
        });
      });
      if(!out) out = '<p class="center" style="color:var(--muted)">لا توجد نتائج</p>';
    } else out = '<p class="center" style="color:var(--muted)">اكتب كلمتين على الأقل للبحث</p>';
    document.getElementById("res").innerHTML = out;
  }
  input.oninput = run; run();
}

function progressPage(){
  setNav(3); setTitle("تقدمي");
  var h = '<div class="hello"><h2>إنجازك: '+pct()+'%</h2><p>أكملت '+doneAll()+' من '+total()+' درساً</p><div class="bar"><i style="width:'+pct()+'%"></i></div></div>';
  DATA.forEach(function(m){
    var b = state.quiz[m.id];
    h += '<div class="card"><b>'+m.icon+' '+esc(m.title)+'</b><div class="exp">الدروس: '+doneCount(m)+' / '+m.lessons.length+' &nbsp;•&nbsp; الاختبار: '+(b!=null? b+' / '+m.quiz.length : 'لم يُجرَ بعد')+'</div></div>';
  });
  h += '<button class="btn alt" id="reset">مسح تقدمي</button>';
  app.innerHTML = h;
  document.getElementById("reset").onclick = function(){
    if(confirm("هل تريد مسح كل التقدم؟")){ state = {done:{}, quiz:{}}; save(); progressPage(); }
  };
}

function aboutPage(){
  setNav(4); setTitle("حول التطبيق");
  app.innerHTML = '<div class="card about"><h3>STOREPLUS</h3><p><b>GO BEYOND RETAIL.</b><br>تطبيق تعليمي مبسّط يغطي أساسيات التسويق، التعامل مع الزبائن، عرض المنتجات، إدارة الموظفين وتدريبهم، وأساسيات البيع الناجح.</p><h3>إعداد: أمير</h3><p>يعمل التطبيق بدون إنترنت بعد أول فتح، ويحفظ تقدمك على جهازك فقط.</p></div>';
}

function route(){
  var h = location.hash || "#/", p = h.replace(/^#\/?/, "").split("/");
  if(p[0]==="m" && p[1]){
    if(p[2]==="l") return lessonPage(p[1], p[3]);
    if(p[2]==="quiz") return quizPage(p[1]);
    return modulePage(p[1]);
  }
  if(p[0]==="search") return searchPage();
  if(p[0]==="progress") return progressPage();
  if(p[0]==="about") return aboutPage();
  home();
}

document.addEventListener("click", function(e){
  var el = e.target.closest("[data-go]");
  if(el){ location.hash = el.getAttribute("data-go"); }
});
window.addEventListener("hashchange", route);
route();

// PWA: install button + service worker
var deferred = null, ib = document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); deferred = e; ib.style.display = "inline-block"; });
ib.onclick = function(){ if(!deferred) return; deferred.prompt(); deferred.userChoice.then(function(){ deferred=null; ib.style.display="none"; }); };
window.addEventListener("appinstalled", function(){ ib.style.display="none"; });
if("serviceWorker" in navigator){
  window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); });
}
})();
