const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict'),crypto=require('node:crypto');
const s=fs.readFileSync('template.html','utf8'),c=vm.createContext({E});
vm.runInContext(s.slice(s.indexOf('const ARENA_ART='),s.indexOf('function menu(){')),c);
const art=new Set(),themes=new Set();
for(const arena of E.rankArenas){
 let t=c.arenaVisualTheme(arena.theme,arena.name);themes.add(t);const svg=c.arenaArt(t);art.add(svg);
 a(svg.includes('aria-hidden="true"'));a(svg.includes('viewBox="0 0 320 100"'));a(!/https?:|<script|<image/.test(svg));
 let g=E.newRankedQuick({...E.profile(),ranked:{matches:0,trophies:arena.min,rating:1000,history:[],bestTrophies:arena.min,wins:0,losses:0,draws:0}},323,'Lucario',E.decks.balanced);
 a.equal(c.visualBattleTheme(g),t);a.equal(g.arena,arena.theme);a.equal(g.ranked.arena,arena.name);
 a(s.includes('.arena.themedArena.'+t+'{'));
}
a.equal(art.size,6);a.equal(themes.size,6);a.equal(c.visualBattleTheme({}),"");a.equal(c.visualBattleTheme({arena:'x'}),"");a.equal(c.visualBattleTheme({arena:'night',ranked:{arena:'Noche'}}),'night');a.equal(c.visualBattleTheme({arena:'night',ranked:{arena:'Maestros'}}),'masters');
console.log('PASS six unique self-contained scenes, 6 arena mappings, no engine terrain changes');
