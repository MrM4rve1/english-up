import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('Word Solitaire menu and standalone asset respect Pages basePath',()=>{
 const page=src('app/page.tsx'), component=src('components/word-solitaire.tsx'),game=src('public/games/word-solitaire.html');
 assert.match(page,/id:'games' as Tab,title:'Игры'/);assert.match(page,/tab==='games'&&<WordSolitaire\/>/);
 assert.match(component,/NEXT_PUBLIC_BASE_PATH/);assert.match(component,/\/games\/word-solitaire\.html/);assert.match(component,/iframe src=\{GAME_URL\}/);
 assert.match(game,/href="\.\.\/"/);assert.match(game,/english-up-word-solitaire-v1/);assert.doesNotMatch(game,/english-up-profile-v1|localStorage\.clear\(/);
 assert.match(src('lib/storage.ts'),/english-up-profile-v1/);
 const raw=JSON.parse(game.match(/const RAW = (".*?");\n/)[1]);const lines=raw.split('\n').filter(Boolean);
 assert.equal(lines.length,160);assert.equal(lines.reduce((n,line)=>n+line.split('|')[3].split(';').length,0),1917);
});
test('service worker caches game independently from the application shell',async()=>{
 const listeners={},puts=[];const response={ok:true,clone(){return this;}};
 const scope='https://example.github.io/english-up/';
 const cache={put:async(key)=>puts.push(key),add:async()=>{}};
 const context={URL,self:{registration:{scope},location:{origin:'https://example.github.io'},addEventListener:(name,cb)=>listeners[name]=cb},fetch:async()=>response,caches:{open:async()=>cache,match:async()=>undefined},Response};
 vm.runInNewContext(src('public/sw.js'),context);
 const game=scope+'games/word-solitaire.html';let pending;
 listeners.fetch({request:{url:game,method:'GET',mode:'navigate',headers:new Headers()},respondWith:p=>pending=p});
 assert.equal(await pending,response);assert.deepEqual(puts,[game]);
 listeners.fetch({request:{url:scope,method:'GET',mode:'navigate',headers:new Headers()},respondWith:p=>pending=p});
 assert.equal(await pending,response);assert.deepEqual(puts,[game,scope]);
});
