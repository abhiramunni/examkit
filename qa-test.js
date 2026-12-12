const fs=require('fs');
const {JSDOM,VirtualConsole}=require('/home/hatch/workspace/goals/ship-one-helpful-web-app-every-day/hidden_files/qa-modules/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const errors=[];const vc=new VirtualConsole();
vc.on('jsdomError',e=>{const m=e.detail&&e.detail.stack?e.detail.stack.split('\n')[0]:e.message;if(/Could not load|getContext|Not implemented|scrollIntoView/.test(m))return;errors.push(m)});
vc.on('error',e=>errors.push(e&&e.message));
let pass=0,fail=0;const fails=[];
function ok(c,n){if(c)pass++;else{fail++;fails.push(n)}}
const dom=new JSDOM(html,{url:'https://abhiramunni.github.io/examkit/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>Array.from(d.querySelectorAll(s));
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
setTimeout(()=>{
 try{
  ok($('#introTitle').textContent==='ExamKit','intro title');
  const stats=$$('#statStrip .stat b').map(e=>e.textContent);
  ok(stats[0]==='6 / 24','known 6/24 got '+stats[0]);
  ok(stats[1]==='21 / 40','planned 21/40 got '+stats[1]);
  ok(stats[2]==='—','best empty');
  ok(stats[3]==='3 / 12','plan 3/12 got '+stats[3]);
  ok($('#securedTotal').textContent==='21','secured 21');
  ok($('#targetVerdict').textContent.indexOf('19 marks short')>-1,'verdict short 19: '+$('#targetVerdict').textContent);
  ok($('#targetBar').style.width==='53%','bar 53% got '+$('#targetBar').style.width);
  ok($$('#modRows .modrow').length===5,'5 modules');
  // raise Laplace to 19 -> planned 40 = target
  const inp=$$('#modRows input')[3];inp.value='19';inp.dispatchEvent(new w.Event('input',{bubbles:true}));
  ok($('#securedTotal').textContent==='40','secured 40 after edit got '+$('#securedTotal').textContent);
  ok($('#targetVerdict').textContent.indexOf('reaches 40')>-1,'verdict reaches');
  ok($('#targetBar').style.width==='100%','bar 100');
  // target slider
  const r=$('#targetRange');r.value='50';r.dispatchEvent(new w.Event('input',{bubbles:true}));
  ok($('#targetVal').textContent==='50 marks','target 50');
  ok($('#targetVerdict').textContent.indexOf('10 marks short')>-1,'short 10');
  r.value='40';r.dispatchEvent(new w.Event('input',{bubbles:true}));
  // wall
  ok($$('#wallGrid .fcard').length===24,'24 cards');
  ok($$('#filterChips .chip').length===6,'6 chips');
  click($$('#filterChips .chip')[4]); // Laplace
  ok($$('#wallGrid .fcard').length===5,'laplace 5 cards got '+$$('#wallGrid .fcard').length);
  click($$('#filterChips .chip')[0]);
  ok($$('#wallGrid .fcard').length===24,'back to 24');
  const card=$$('#wallGrid .fcard')[2];click(card);
  ok(card.classList.contains('flip'),'card flips');
  click(card);ok(!card.classList.contains('flip'),'card flips back');
  // mark known (card index 2 not known)
  const knowBtn=$$('#wallGrid [data-know]')[2];click(knowBtn);
  ok($$('#statStrip .stat b')[0].textContent==='7 / 24','known 7 after mark');
  ok($('#wallSummary').textContent.indexOf('29%')>-1,'wall 29%');
  click($$('#wallGrid [data-know]')[2]);
  ok($$('#statStrip .stat b')[0].textContent==='6 / 24','known back to 6');
  // drill: answer all correctly using known answer indices
  const answers=[1,1,1,0,1,1,0,2,0,0];
  click($('#startDrill'));
  for(let q=0;q<10;q++){
    ok($('#drillCard').textContent.indexOf('Question '+(q+1)+' of 10')>-1,'q'+(q+1)+' shown');
    click($$('#drillCard .qopt')[answers[q]]);
    ok($('#qWhy').textContent.indexOf('Correct — +3 marks')>-1,'q'+(q+1)+' correct +3');
    click($('#nextQ'));
  }
  ok($('#drillCard').textContent.indexOf('30 / 30 marks (100%)')>-1,'drill 30/30: '+$('#drillCard').textContent.slice(0,120));
  ok($$('#statStrip .stat b')[2].textContent==='30 / 30','best saved');
  // drill again, all wrong first option where answer!=0 else option1
  click($('#againDrill'));
  for(let q=0;q<10;q++){click($$('#drillCard .qopt')[answers[q]===0?1:0]);click($('#nextQ'));}
  ok($('#drillCard').textContent.indexOf('0 / 30 marks (0%)')>-1,'drill 0/30');
  ok($$('#statStrip .stat b')[2].textContent==='30 / 30','best kept after bad drill');
  // plan
  ok($$('#planGrid input').length===12,'12 plan boxes');
  const cb=$$('#planGrid input')[2];cb.checked=true;cb.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok($('#planSummary').textContent.indexOf('4 of 12')===0,'plan 4/12');
  ok($$('#guideGrid .card').length===6,'6 guides');
  // coach
  ok(!!$('#coach'),'coach shown');
  click($('#coachNext'));click($('#coachNext'));click($('#coachNext'));
  ok(!$('#coach'),'coach dismissed');
  const saved=JSON.parse(w.localStorage.getItem('examkit-v1'));
  ok(saved.seen===true&&saved.best===30&&saved.drills===2,'persisted seen/best/drills');
  ok(saved.mods['Laplace']===19,'persisted module marks');
  // no emoji check (pictographic)
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}]/u.test(html.replace(/[◎▦⏱☑✦✎]/g,'')),'no pictographic emoji');
  ok(html.indexOf('examkit-hero.webp')>-1&&html.indexOf('examkit-flatlay.webp')>-1,'images referenced');
  ok(errors.length===0,'no js errors: '+errors.join('; '));
 }catch(e){fail++;fails.push('exception '+e.stack)}
 console.log('QA '+pass+'/'+(pass+fail)+(fails.length?' FAILS: '+fails.join(' | '):''));
 process.exit(fail?1:0);
},600);
