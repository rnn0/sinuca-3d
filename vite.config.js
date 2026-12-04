import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

/* O jogo foi escrito como um script só, com variáveis compartilhadas entre as partes.
   Os arquivos de src/jogo/ são juntados na ordem do nome (00-, 01-, …) num módulo
   "virtual:jogo", então continuam no mesmo escopo, e o Vite empacota e minifica tudo. */
const DIR = resolve('src/jogo');
const ID = 'virtual:jogo', RID = '\0' + ID;
const partes = () => readdirSync(DIR).filter(f => f.endsWith('.js')).sort();

function juntaJogo() {
  return {
    name: 'junta-jogo',
    resolveId: id => (id === ID ? RID : null),
    load(id) {
      if (id !== RID) return null;
      return partes().map(f => {
        this.addWatchFile(resolve(DIR, f));
        return `// ----- src/jogo/${f}\n` + readFileSync(resolve(DIR, f), 'utf8');
      }).join('\n');
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(DIR)) {
        const m = server.moduleGraph.getModuleById(RID);
        if (m) server.moduleGraph.invalidateModule(m);
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    }
  };
}

export default defineConfig({
  base: './', /* caminhos relativos: o mesmo build serve na Vercel e dentro do app de PC */
  plugins: [juntaJogo()],
  build: { target: 'es2020', chunkSizeWarningLimit: 2000 }
});
