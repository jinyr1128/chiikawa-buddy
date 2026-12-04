import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

export function stagePresets(assets) {
  const name = 'chiikawa-characters.zip';
  const file = path.join(process.env.RELEASE_ASSET_DIR || path.dirname(assets), name);
  const win = process.platform === 'win32';
  if (!process.env.RELEASE_ASSET_DIR) {
    execFileSync(win ? 'curl.exe' : 'curl', ['-fsSL','--retry','3','-o',file,
      'https://github.com/jinyr1128/chiikawa-buddy/releases/download/v0.7.4/'+name]);
  }
  if (createHash('sha256').update(fs.readFileSync(file)).digest('hex') !==
      '4950eaf511dcded81c1abae42014cc679eff219cb51f614038f67b2f34cd232f') throw Error('캐릭터 팩 검증 실패');
  const out = path.join(assets,'presets');
  fs.mkdirSync(out,{recursive:true});
  if (win) execFileSync(path.join(process.env.SystemRoot,'System32','tar.exe'),['-xf',file,'-C',out]);
  else execFileSync('ditto',['-x','-k',file,out]);
  const dir = path.join(out,'characters');
  const ids = fs.readdirSync(dir).filter(id => /^u-[a-f0-9]{8}$/.test(id));
  if (ids.length !== 12) throw Error('캐릭터 12종 필요');
  for (const id of ids) {
    const profile = JSON.parse(fs.readFileSync(path.join(dir,id,'character.json'),'utf8'));
    if (profile.id !== id || !profile.name) throw Error('캐릭터 확인 실패 '+id);
  }
}
