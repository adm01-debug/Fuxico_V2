// E660: a coluna tracked_emails.delivery_status tem padrao 'sent' no banco.
// Quem insere sem dizer o estado grava "enviado" sem envio comprovado.
import { assert, assertEquals } from 'https://deno.land/std@0.203.0/assert/mod.ts';

const RAIZ = new URL('../', import.meta.url);
const INSERT = /from\(\s*['"]tracked_emails['"]\s*\)\s*\.(?:insert|upsert)\(\s*\{[\s\S]*?\}\s*\)/g;

Deno.test('toda insercao em tracked_emails declara estado que nao e enviado', async () => {
  const achados: string[] = [];
  const semEstado: string[] = [];
  for await (const funcao of Deno.readDir(RAIZ)) {
    if (!funcao.isDirectory) continue;
    let fonte: string;
    try {
      fonte = await Deno.readTextFile(new URL(`${funcao.name}/index.ts`, RAIZ));
    } catch (erro) {
      if (erro instanceof Deno.errors.NotFound) continue;
      throw erro;
    }
    for (const [bloco] of fonte.matchAll(INSERT)) {
      achados.push(funcao.name);
      if (!/delivery_status:\s*['"]pending['"]/.test(bloco)) semEstado.push(funcao.name);
    }
  }
  assert(achados.length >= 6, `so ${achados.length} insercoes encontradas`);
  assertEquals(semEstado, []);
});
