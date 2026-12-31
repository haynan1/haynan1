// Everything the profile says. Edit here; the panels are redrawn on push.

export const login = 'haynan1'
export const name = ['Haynan', 'Kerlin']
export const tagline = 'Se a tarefa se repete, vira software.'

export const about = [
  ['faço', 'Ferramentas que rodam no seu computador, agentes de IA e sistemas web.'],
  ['web', 'TypeScript, React, Next.js, Tailwind'],
  ['servidor', 'Python, FastAPI, Flask, PostgreSQL, Docker'],
  ['ia', 'Claude Code, Codex, ComfyUI, Whisper'],
]

const repo = (slug) => `https://github.com/${login}/${slug}`

/** One linked card each. `text` stays within 46 characters so it fits a phone on one line. */
export const projects = [
  { id: 'dama', title: 'Dama', text: 'Damas com motor de IA e um mentor que ensina', tag: 'TypeScript', url: repo('dama_pag') },
  { id: 'marcador', title: 'Marcador', text: 'Busca e ordem nos favoritos do navegador', tag: 'TypeScript', url: repo('gestao_favoritos') },
  { id: 'transcriptor-class', title: 'Transcriptor Class', text: 'Aulas gravadas viram texto, sem nuvem', tag: 'Python', url: repo('transcritor-aulas') },
  { id: 'manual-linux', title: 'Manual Linux', text: 'Comandos e fundamentos do terminal', tag: 'manual', url: `https://${login}.github.io/Manual-Linux/` },
  { id: 'manual-git', title: 'Manual de Git', text: 'Versionamento e fluxo de trabalho', tag: 'manual', url: `https://${login}.github.io/Manual-Git/` },
  { id: 'mais-projetos', title: 'Mais projetos', text: 'Tem mais projetos, só não estão listados aqui', tag: 'repositórios', url: `https://github.com/${login}?tab=repositories` },
]

/** Public repositories the profile does not feature, so "agora" never names them. */
export const unlisted = ['agente-de-video', 'georgos_map', 'Frames_IA', 'quarto-do-secreto-template']
