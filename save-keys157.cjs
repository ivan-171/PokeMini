const assert=require('node:assert/strict'),crypto=require('node:crypto');
// 15.7 adds exactly one new library key and three extra references each to
// existing selection domains. Removing ONLY those known additions must
// reproduce the original 11.7–11.9 lexical save-key multiset exactly.
module.exports=function verifyLegacySaveKeys(keys,expected='eee726b73136dd4ff46605cd9359a7a9f5777b7eebefc6f9db616bf33fb1d450'){
 const remaining=keys.slice();
 for(const [key,count] of [["'pokemini-deck-library-v157'",1],["'pokemini-decks'",3],["'pokemini-captains-v90'",3]])for(let i=0;i<count;i++){
  const index=remaining.indexOf(key);assert(index>=0,'Required explicit 15.7 key reference: '+key);remaining.splice(index,1)
 }
 assert.equal(crypto.createHash('sha256').update(JSON.stringify(remaining)).digest('hex'),expected);
}
