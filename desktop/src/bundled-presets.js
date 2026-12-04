import fs from 'node:fs';
import path from 'node:path';

// Install missing presets once. Preserve edits and subsequent user deletions.
export function installBundledPresets(source, home) {
  const dir = path.join(home,'characters');
  const marker = path.join(dir,'.presets-v1');
  if (fs.existsSync(marker)) return;
  const ids = fs.readdirSync(source).filter(id => /^u-[a-f0-9]{8}$/.test(id));
  if (!ids.length) throw Error('캐릭터 팩 없음');
  fs.mkdirSync(dir,{recursive:true});
  for (const id of ids) {
    const target = path.join(dir,id);
    if (fs.existsSync(target)) continue;
    const temp = fs.mkdtempSync(path.join(dir,'.preset-'));
    try {
      fs.cpSync(path.join(source,id),temp,{recursive:true});
      if (!fs.existsSync(target)) fs.renameSync(temp,target);
    } finally { fs.rmSync(temp,{recursive:true,force:true}); }
  }
  fs.writeFileSync(marker,'1');
}
