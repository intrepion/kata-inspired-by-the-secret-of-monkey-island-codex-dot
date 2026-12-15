import test from 'node:test';
import assert from 'node:assert/strict';
test('a complete voyage through the visible controls restores the bell and preserves manual saves',async()=>{
 const manualKey='last-laugh-lagoon-save-v1';
 const bootSave=JSON.stringify({version:1,location:'weather',flags:[]});
 const listeners={},store=new Map([[manualKey,bootSave]]);let nodes=[],modalNodes=[];
 const wordmark={addEventListener(n,f){this[n]=f;}};
 const root={
  get innerHTML(){return this.html;},
  set innerHTML(value){this.html=value;const start=value.indexOf('class="modal');
   const buttons=[...value.matchAll(/<button data-id="([^"]+)"/g)];
   nodes=buttons.map(m=>({dataset:{id:m[1]},focus(){document.activeElement=this;},addEventListener(n,f){this[n]=f;}}));
   modalNodes=start<0?[]:nodes.filter((_,i)=>buttons[i].index>start);
  },
  querySelectorAll(s){return s.startsWith('.modal')?modalNodes:nodes;},
  querySelector(s){if(s==='.wordmark')return wordmark;if(s==='.modal')return modalNodes.length?{}:null;
   if(s==='.modal button')return modalNodes[0]??null;
   if(s==='.verbs button')return nodes.find(n=>n.dataset.id==='verb-look')??null;return null;
  },
 };
 Object.assign(globalThis,{document:{activeElement:null,querySelector:()=>root,addEventListener(n,f){listeners[n]=f}},
   localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){store.set(k,v);}}});
 await import('../../src/main.ts');
 const click=id=>{const node=nodes.find(n=>n.dataset.id===id);assert.ok(node,id);document.activeElement=node;node.click();};
 const key=(k,options={})=>{let prevented=false;listeners.keydown({key:k,preventDefault(){prevented=true;},...options});return prevented;};
 const go=x=>{key('m');click('travel-'+x);};
 const take=x=>{key('3');click('target-'+x);};
 const use=(item,x)=>{click('item-'+item);click('object-'+x);};
 const say=(person,topic)=>{click('verb-talk');click('target-'+person);click('say-'+topic);};
 const combine=(a,b)=>{click('combine');click('item-'+a);click('item-'+b);};
 assert.match(root.html,/Resume saved voyage/);
 const first=modalNodes[0],last=modalNodes.at(-1);
 first.focus();assert.equal(key('Tab',{shiftKey:true}),true);assert.equal(document.activeElement,last);
 assert.equal(key('Tab'),true);assert.equal(document.activeElement,first);
 assert.equal(key('Tab'),false);
 key('Escape');key('m');assert.match(root.html,/An original pirate comedy adventure/);
 click('resume');assert.match(root.html,/<h1>The Weather House/);
 assert.equal(store.get(manualKey),bootSave);
 let invoked=false;wordmark.click({preventDefault(){invoked=true;}});assert.equal(invoked,true);
 assert.match(root.html,/You have a whole evening ahead|Your saved voyage is aboard/);
 key('Escape');key('m',{ctrlKey:true});assert.doesNotMatch(root.html,/Chart of the lagoon/);
 click('restart');click('confirm-restart');
 // The main surface handles Escape without opening a modal.
 key('Escape');assert.match(root.html,/Action cancelled/);
 key('x');
 key('j');click('hint-0');assert.match(root.html,/hint-text/);key('Escape');
 go('fort');assert.doesNotMatch(root.html,/<h1>Paper Fort/);
 take('ribbon');go('tavern');take('cup');go('market');take('cork');go('weather');take('crank');
 go('market');use('ribbon','tailor');go('wharf');combine('cup','cork');use('buoy','pool');
 go('weather');combine('cloth','crank');use('scoop','vane');use('lens','beacon');assert.match(root.html,/gold beam/);
 go('tavern');say('barkeep','toast');
 go('market');say('tailor','repair');go('weather');say('keeper','storm');
 go('customs');say('clerk','everyone');click('say-repairAnswer');click('say-together');
 go('tavern');say('barkeep','pella');
 assert.match(root.html,/a tavern can have a plank/);
 go('market');say('tailor','miri');assert.match(root.html,/can you add pockets/);
 go('weather');say('keeper','orrin');assert.match(root.html,/scattered certainty/);
 go('tavern');say('barkeep','paste');
 click('journal');
 for(const clue of ['Everybody gets a seat','Mend what we share','We carry the risk together','signalling safe passage','granted the fort permit'])assert.ok(root.html.includes(clue),clue);
 key('Escape');click('save');const manual=store.get('last-laugh-lagoon-save-v1');assert.ok(manual);
 go('fort');assert.match(root.html,/<h1>Paper Fort/);
 use('soap','latch');take('bell');go('wharf');use('bell','mooring');
 assert.match(root.html,/The last laugh is yours/);assert.match(root.html,/THE END/);
 assert.equal(store.get('last-laugh-lagoon-save-v1'),manual);
 click('load');click('confirm-load');assert.doesNotMatch(root.html,/THE END/);assert.match(root.html,/<h1>The Crooked Cup/);
 click('restart');click('confirm-restart');assert.match(root.html,/<h1>Lantern Wharf/);assert.equal(store.get('last-laugh-lagoon-save-v1'),manual);

 // Practice separately from the voyage; after learning, use meanings in a new bout.
 go('tavern');say('barkeep','practice');assert.match(root.html,/No retorts yet/);
 click('duel-practice');
 for(let i=0;i<2;i++){click('duel-answer--1');assert.match(root.html,/Retort learned/);click('duel-next');}
 assert.match(root.html,/Bout lost, knowledge kept/);
 click('duel-practice');
 click('duel-answer-1');click('duel-next');
 click('duel-answer--1');assert.match(root.html,/Retort learned/);click('duel-next');
 click('duel-answer-0');click('duel-next');
 assert.match(root.html,/Practice won/);
 click('duel-master');
 for(let i=0;i<3;i++){click('duel-answer-'+i);assert.match(root.html,/clean parry/);click('duel-next');}
 assert.match(root.html,/Instructor defeated/);
 click('close');
 assert.equal(store.get('last-laugh-lagoon-save-v1'),manual);
 key('4');click('cancel');assert.match(root.html,/Action cancelled/);
 go('tavern');click('verb-talk');click('target-barkeep');click('end-talk');
 assert.match(root.html,/return to this conversation/);
 store.delete('last-laugh-lagoon-save-v1');click('load');
 assert.match(root.html,/No valid save was found/);
 localStorage.setItem=()=>{throw Error('quota');};click('save');
 assert.match(root.html,/could not store the save/);
 click('duel');click('duel-practice');click('duel-answer--1');
 assert.match(root.html,/Retorts could not be saved/);
 localStorage.getItem=()=>{throw Error('unavailable');};click('close');click('load');
 assert.match(root.html,/Storage is unavailable/);

});
