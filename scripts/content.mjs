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
  { id: 'agente-de-video', title: 'Agente de Vídeo', text: 'Do zero ao vídeo 1080p numa GPU alugada', tag: 'Shell', url: repo('agente-de-video') },
  { id: 'georgos-map', title: 'Georgos Map', text: 'Gestão de frota de máquinas agrícolas', tag: 'TypeScript, Python', url: repo('georgos_map') },
  { id: 'dama', title: 'Dama', text: 'Damas com motor de IA e um mentor que ensina', tag: 'TypeScript', url: repo('dama_pag') },
  { id: 'frame-studio', title: 'FRAME Studio', text: 'Direção de arte com IA, do briefing ao filme', tag: 'JavaScript', url: repo('Frames_IA') },
  { id: 'marcador', title: 'Marcador', text: 'Busca e ordem nos favoritos do navegador', tag: 'TypeScript', url: repo('gestao_favoritos') },
  { id: 'transcriptor-class', title: 'Transcriptor Class', text: 'Aulas gravadas viram texto, sem nuvem', tag: 'Python', url: repo('transcritor-aulas') },
  { id: 'quarto-do-secreto', title: 'Quarto do Secreto', text: 'Diário privado de anotações, jejuns e metas', tag: 'TypeScript', url: repo('quarto-do-secreto-template') },
  { id: 'manual-linux', title: 'Manual Linux', text: 'Comandos e fundamentos do terminal', tag: 'manual', url: `https://${login}.github.io/Manual-Linux/` },
  { id: 'manual-git', title: 'Manual de Git', text: 'Versionamento e fluxo de trabalho', tag: 'manual', url: `https://${login}.github.io/Manual-Git/` },
]
