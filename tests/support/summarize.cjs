// Gera evidencias/resultados/resumo.json e resumo.md a partir de results.json (reporter JSON do Playwright).
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', '..', 'evidencias', 'resultados');
const r = JSON.parse(fs.readFileSync(path.join(dir, 'results.json'), 'utf8'));
const strip = (s) => (s || '').replace(/\x1b\[[0-9;]*m/g, '');

const rows = [];
(function walk(s) {
  for (const sub of s.suites || []) walk(sub);
  for (const sp of s.specs || []) {
    const t = sp.tests[0];
    const res = t.results[0];
    const lines = strip(res.error?.message).split('\n').map((l) => l.trim());
    const detail = lines.filter((l) => /^(Expected|Received|Error:)|retornou|deveria rejeitar|status \d+;/.test(l)).slice(0, 3).join(' | ');
    const bugs = [...sp.title.matchAll(/BUG-\d+/g)].map((m) => m[0]);
    rows.push({ project: t.projectName, file: sp.file, title: sp.title, status: res.status, bugs: [...new Set(bugs)], detail });
  }
})({ suites: r.suites });

const failed = rows.filter((x) => x.status !== 'passed');
const unexpected = failed.filter((x) => x.bugs.length === 0);
const bugsFailed = [...new Set(failed.flatMap((x) => x.bugs))].sort();
fs.writeFileSync(path.join(dir, 'resumo.json'), JSON.stringify(rows, null, 2));

let md = `# Resumo da execução\n\n- Total: **${rows.length}**\n- Aprovados: **${rows.length - failed.length}**\n- Reprovados: **${failed.length}**\n`;
for (const p of ['api', 'e2e']) {
  const pr = rows.filter((x) => x.project === p);
  md += `  - ${p}: ${pr.length} testes, ${pr.filter((x) => x.status === 'passed').length} aprovados, ${pr.filter((x) => x.status !== 'passed').length} reprovados\n`;
}
md += `- Bugs expostos por testes reprovados (${bugsFailed.length}): ${bugsFailed.join(', ')}\n`;
md += `- Falhas SEM tag de bug (inesperadas): **${unexpected.length}**\n\n## Testes reprovados\n\n| Projeto | Teste | Bug | Esperado × obtido |\n|---|---|---|---|\n`;
for (const x of failed) md += `| ${x.project} | ${x.title.replace(/\|/g, '/')} | ${x.bugs.join(', ') || '—'} | ${x.detail.replace(/\|/g, '/') || '—'} |\n`;
fs.writeFileSync(path.join(dir, 'resumo.md'), md);
console.log(md);
