import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = (p) => readFileSync(p, 'utf8');
const modules = JSON.parse(read('tool/modules.json'));
// 単体HTMLには生成データと展開用の関数を依存順に埋め込む。
const entry = new URL(import.meta.resolve('@takumi_dev/jp-station-data'));
const code = modules
  .map((name) =>
    (name === 'station-data'
      ? read(new URL('./snapshot.js', entry)) + '\n' + read(entry)
      : read('dist/' + name + '.js'))
      .replace(/^import .*$/gm, '')
      .replace(/^export \{.*$/gm, '')
      .replace(/^export /gm, ''),
  )
  .join('\n');
const template = read('tool/demo.html')
  .replace('</html>', () => '<style>#rows[hidden],#list[hidden],#results[hidden],#summary-card[hidden],#toggle-summary[hidden]{display:none!important}</style><script>' + read('tool/views.js') + '</script></html>');
const page = template
  .replace('/* LIBRARY */', () => code.replace(/<\/script/gi, '<\\/script'))
  .replace('<!-- NOTICE -->', () =>
    read('NOTICE.md').replaceAll('&', '&amp;').replaceAll('<', '&lt;'),
  );
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', page);

// Versioned browser ESM: same generated code as the offline demo, explicit public exports.
writeFileSync('docs/browser.mjs', '// Generated browser bundle. See NOTICE.md for the station data attribution.\n' + code + '\nexport { resolveStation, normalizeName, matchesLine, includesStation };\n');
