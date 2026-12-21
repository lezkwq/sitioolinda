import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

for (const pasta of ['scripts', 'src', 'test']) {
  for (const nome of readdirSync(pasta).filter(nome => /\.(mjs|css)$/.test(nome))) {
    const caminho = join(pasta, nome);
    const texto = readFileSync(caminho, 'utf8');
    if (/[ \t]+$/m.test(texto) || !texto.endsWith('\n')) {
      throw new Error(`Revise os espaços finais em ${caminho}`);
    }
    if (nome.endsWith('.mjs') && spawnSync(process.execPath, ['--check', caminho], { stdio: 'inherit' }).status !== 0) {
      process.exitCode = 1;
    }
  }
}
