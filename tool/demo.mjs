import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = (p) => readFileSync(p, 'utf8');
const modules = JSON.parse(read('tool/modules.json'));
const code = modules
  .map((name) =>
    read(name === 'station-data' ? new URL(import.meta.resolve('@takumi_dev/jp-station-data')) : 'dist/' + name + '.js')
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
