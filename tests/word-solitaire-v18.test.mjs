import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../public/games/word-solitaire.html',import.meta.url),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
const context=vm.createContext({window:{self:0,top:1},localStorage:{getItem:()=>null},document:{getElementById:()=>({})}});
vm.runInContext(js.slice(0,js.indexOf('function speak(word)')),context);
function run(code){return vm.runInContext(code,context)}
test('500 levels solvable within the move budget, card conservation, required unlock move',()=>{
 const result=run(`(()=>{let solved=0;for(const t of TIERS)for(let l=1;l<=100;l++){const g=createGame(t,l),u=unlockMove(g);if(!u)throw Error('missing unlock '+t+l);const all=()=>[...g.piles.flat(),...g.stock,...g.waste,...g.slots.filter(Boolean).flatMap(s=>s.words),...g.finished.flatMap(s=>s.words)];const words=()=>all().filter(c=>c.kind==='word').map(c=>c.id).sort().join(',');const start=words();let limit=0;while(!g.won&&limit++<g.budget){const u=unlockMove(g),a=sources(g).find(a=>foundationTarget(g,a)>=0);if(u)applyPile(g,u.a,u.i);else if(a)applyFoundation(g,a,foundationTarget(g,a));else if(!applyDraw(g))break;if(words()!==start)throw Error('card lost '+t+l);if(g.face.some((n,i)=>n>g.piles[i].length||n<0||(!n&&g.piles[i].length)))throw Error('face');}if(!g.won||g.turns>g.budget)throw Error('unsolved '+t+l+' '+g.turns+'/'+g.budget);solved++}return solved})()`);assert.equal(result,500)
});
test('moving a group and automatically uncovering the next card',()=>{
 assert.equal(run(`(()=>{const c=(id,cat)=>({id,kind:'word',cat});const g={piles:[[c('a',1),c('b',2),c('c',2)],[c('d',2)],[]],face:[2,1,0],waste:[],moves:0,turns:0};const a=sources(g,true).find(x=>x.card.id==='b');if(a.run.length!==2||canPile(g,a,0)||!canPile(g,a,1)||!canPile(g,a,2))return false;applyPile(g,a,1);return g.piles[0].length===1&&g.face[0]===1&&g.face[1]===3&&g.turns===1})()`),true)
});
test('migrates an old game without dropping collected words, level or completed category',()=>{
 assert.equal(run(`(()=>{const g=dealGame('A1',5),c=g.cats[0];g.slots[0]={cat:c.id,words:Array.from({length:c.total},(_,i)=>({id:'done'+i}))};g.moves=4;g.draws=3;upgradeGame(g);return g.level===5&&g.turns===7&&g.finished[0].words.length===c.total&&g.slots[0]===null&&g.rules===4&&upgradeGame(g)===g})()`),true)
});
