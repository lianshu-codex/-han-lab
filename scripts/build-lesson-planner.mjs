import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const project = new URL('../', import.meta.url);
const fromProject = path => fileURLToPath(new URL(path, project));
const result = await build({
  root: fileURLToPath(project),
  configFile: false,
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    reportCompressedSize: false,
    lib: {
      entry: fromProject('components/apps/foundation-kanban/standalone.tsx'),
      name: 'HanLabLessonPlanner',
      formats: ['iife'],
      cssFileName: 'lesson-planner',
    },
  },
});

const [{ output }] = Array.isArray(result) ? result : [result];
const script = output.find(item => item.type === 'chunk' && item.isEntry);
const stylesheet = output.find(item => item.type === 'asset' && item.fileName.endsWith('.css'));
if (output.length !== 2 || !script || !stylesheet) throw new Error('The offline lesson planner requires one script and one stylesheet.');
const require = createRequire(import.meta.url);
const reactDom = require.resolve('react-dom/package.json');
const runtimeLicenses = [
  ['React', require.resolve('react/package.json')],
  ['React DOM', reactDom],
  ['Scheduler', createRequire(reactDom).resolve('scheduler/package.json')],
];
const notices = [
  'Foundation Kanban via PODIE\n' + (await readFile(fromProject('licenses/apps/foundation-kanban.txt'), 'utf8')).trimEnd(),
  ...await Promise.all(runtimeLicenses.map(async ([name, manifest]) =>
    name + '\n' + (await readFile(join(dirname(manifest), 'LICENSE'), 'utf8')).trimEnd()
  )),
];

// The hosted and file:// editions use the same self-contained HTML.
const html = `<!doctype html>
<!--
${notices.join('\n\n')}
-->
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>教师备课进度管理</title>
  <style>body{margin:0}${stylesheet.source}</style>
</head>
<body>
  <div id="lesson-prep-app"></div>
  <script>${script.code.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>
`;

await writeFile(fromProject('public/portfolio/apps/lesson-planner.html'), html, 'utf8');
