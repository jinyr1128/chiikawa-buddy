import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {installBundledPresets} from '../src/bundled-presets.js';
import {typingFriends} from '../src/typing-friends.js';
import {motionView} from '../src/ambient-motion.js';

test('기존 캐릭터 편집과 설치 후 삭제를 보존한다', t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'friend-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const src=path.join(root,'pack');
  const dest=path.join(root,'characters');
  for (const [dir,id,value] of [[src,'u-12345678','one'],[src,'u-12345679','two'],[dest,'u-12345678','edit']]) {
    fs.mkdirSync(path.join(dir,id),{recursive:true});
    fs.writeFileSync(path.join(dir,id,'character.json'),value);
  }
  installBundledPresets(src,root);
  assert.equal(fs.readFileSync(path.join(dest,'u-12345678','character.json'),'utf8'),'edit');
  assert.equal(fs.readFileSync(path.join(dest,'u-12345679','character.json'),'utf8'),'two');
  fs.rmSync(path.join(dest,'u-12345679'),{recursive:true});
  installBundledPresets(src,root);
  assert.ok(!fs.existsSync(path.join(dest,'u-12345679')));
});
test('카니·시사·랏코 각 5개 애니메이션과 상태 우선순위',()=>{
  for(const id of ['kani','shisa','rakko']){
    const {idle,typing,ai}=typingFriends[id];
    assert.equal(typing.length,3);
    const files=new Set([...idle,...typing,ai].map(c=>c.src));
    assert.equal(files.size,5);
    for(const file of files) assert.ok(fs.readFileSync(new URL(file,import.meta.url)).includes('ANIM'));
  }
  assert.equal(motionView('idle',true,true),'ai');
  assert.equal(motionView('studying',false,true),'studying');
  assert.equal(motionView('idle',false,true),'typing');
  assert.equal(motionView('idle',false,false),'idle');
});
