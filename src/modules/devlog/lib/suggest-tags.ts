/**
 * Sugere marcadores pelo assunto do texto, na hora e sem gastar tokens: cada marcador tem palavras-chave
 * (começo de palavra, sem acento) e ganha um ponto por ocorrência. Ficam os mais citados.
 */
const TOPICS: [tag: string, stems: string[]][] = [
  ["movimento", ["pulo", "pula", "pular", "salto", "saltar", "dash", "corrid", "correr", "movimen", "wall jump", "escalar", "deslizar", "coyote", "double jump", "pulo duplo"]],
  ["combate", ["combate", "ataque", "atacar", "inimig", "dano", "arma", "golpe", "combo", "chefe", "boss", "luta", "espada", "tiro", "parry", "esquiva"]],
  ["física", ["fisica", "gravidade", "colis", "hitbox", "rigidbody", "impulso", "inercia", "aceleracao"]],
  ["controles", ["controle", "input", "teclado", "gamepad", "joystick", "pressione", "apertar", "comando", "mapeamento de teclas"]],
  ["ui", ["interface", "menu", "hud", "inventario", "tela de", "barra de vida", "tooltip", "botoes da tela"]],
  ["áudio", ["audio", "som ", "sons", "musica", "trilha", "efeito sonoro", "sfx", "sonoro"]],
  ["arte", ["sprite", "animac", "arte", "pixel art", "shader", "visual", "particula", "paleta", "ilustrac"]],
  ["level design", ["fase", "nivel", "niveis", "mapa", "level", "cenario", "plataformas", "checkpoint", "obstaculo"]],
  ["balanceamento", ["balancea", "dificuldade", "penalidade", "recompensa", "cooldown", "nerf", "buff", "custo", "dominante"]],
  ["progressão", ["progress", "xp", "experiencia", "upgrade", "power-up", "power up", "habilidade", "desbloque", "evoluc", "melhoria"]],
  ["narrativa", ["historia", "dialogo", "narrativ", "missao", "missoes", "quest", "roteiro", "lore", "personagens"]],
  ["ia", ["pathfinding", "comportamento do inimigo", "inteligencia artificial", "maquina de estados", "patrulha"]],
  ["performance", ["performance", "desempenho", "fps", "otimiz", "lag", "memoria", "carregamento"]],
  ["bug", ["bug", "erro", "crash", "corrig", "travando", "travou", "conserta"]],
  ["multiplayer", ["multiplayer", "online", "coop", "cooperativ", "servidor", "netcode"]],
  ["playtest", ["playtest", "testar com", "teste com jogadores", "feedback dos jogadores", "testadores"]],
];

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PATTERNS = TOPICS.map(([tag, stems]) => [tag, new RegExp(`(?<![a-z0-9])(${stems.map(escape).join("|")})`, "g")] as const);

export function suggestTags(text: string, limit = 4, exclude: Iterable<string> = []) {
  const haystack = normalize(text);
  const skip = new Set([...exclude].map((tag) => normalize(tag.trim())));
  return PATTERNS
    .map(([tag, pattern]) => [tag, haystack.match(pattern)?.length ?? 0] as const)
    .filter(([tag, hits]) => hits > 0 && !skip.has(normalize(tag)))
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag);
}
