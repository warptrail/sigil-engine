import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const bundle = await build({entryPoints:['studio.mjs'],mainFields:['main'],bundle:true,write:false,minify:true});
const html = await readFile('studio.html','utf8');
const license = await readFile('node_modules/gifenc/LICENSE.md','utf8');
const studio = html + `<script>${bundle.outputFiles[0].text}</script><!-- gifenc\n${license} -->`;
await mkdir('docs', {recursive:true});
await writeFile('Sigil.html', studio);
await writeFile('docs/index.html', studio);
