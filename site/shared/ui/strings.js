// Strings shared by every game's shell (start card, pause, camera). Games may override any key.
export const SHELL_STRINGS = {
  pt: {
    player: 'Nome do jogador', mBody: 'Corpo inteiro', mHands: 'Mãos perto da câmera',
    cam: 'Ligar a câmera', mouse: 'Jogar com o dedo ou o mouse', settings: 'Ajustes',
    voice: 'Voz', test: 'Ouvir', auto: 'Automática (a mais natural)', rate: 'Velocidade da fala', music: 'Música', sfx: 'Efeitos',
    camera: 'Câmera', front: 'Frontal (selfie)', rear: 'Traseira', reach: 'Alcance do braço',
    speak: 'Falar em voz alta', inv: 'Inverter esquerda e direita', prev: 'Mostrar a câmera no canto',
    back: '← Voltar para os jogos', gamesMenu: 'Voltar ao menu dos jogos', speakBtn: 'Ligar ou desligar a narração', musicBtn: 'Ligar ou desligar a música', paused: 'Pausado', resume: 'Continuar', pause: 'Pausar', restartNote: 'O jogo recomeça quando você continuar.',
    showHands: 'Mostre as mãos para a câmera', cantSee: 'Não estou te vendo',
    loading: 'Baixando o detector de movimentos (cerca de 8 MB)...', asking: 'Pedindo permissão para usar a câmera...',
    blocked: 'A câmera foi bloqueada. Libere a câmera para este site nas permissões do navegador e tente de novo.',
    camErr: m => 'Não consegui ligar a câmera: ' + m + '. A página precisa estar aberta em um endereço https ou direto do arquivo no computador.',
    noVoice: 'Este navegador não tem vozes em português.', editChar: 'Trocar personagem ✏️', makeChar: 'Crie seu personagem! ✏️', langLabel: 'Idioma / Language'
  },
  en: {
    player: "Player's name", mBody: 'Full body', mHands: 'Hands near the camera',
    cam: 'Turn on the camera', mouse: 'Play with finger or mouse', settings: 'Settings',
    voice: 'Voice', test: 'Listen', auto: 'Automatic (most natural)', rate: 'Speech speed', music: 'Music', sfx: 'Sound effects',
    camera: 'Camera', front: 'Front (selfie)', rear: 'Back', reach: 'Arm reach',
    speak: 'Speak aloud', inv: 'Swap left and right', prev: 'Show the camera in the corner',
    back: '← Back to the games', gamesMenu: 'Back to the games menu', speakBtn: 'Turn the narration on or off', musicBtn: 'Turn the music on or off', paused: 'Paused', resume: 'Resume', pause: 'Pause', restartNote: 'The game restarts when you resume.',
    showHands: 'Show your hands to the camera', cantSee: "I can't see you",
    loading: 'Downloading the motion detector (about 8 MB)...', asking: 'Asking permission to use the camera...',
    blocked: 'The camera was blocked. Allow the camera for this site in the browser permissions and try again.',
    camErr: m => "Couldn't turn on the camera: " + m + '. The page must be opened from an https address or straight from the file on the computer.',
    noVoice: 'This browser has no English voices.', editChar: 'Change character ✏️', makeChar: 'Create your character! ✏️', langLabel: 'Idioma / Language'
  }
};

/** Shell strings first, game strings on top. */
export function mergeStrings(game) {
  const out = {};
  for (const lang of Object.keys(SHELL_STRINGS)) out[lang] = { ...SHELL_STRINGS[lang], ...(game[lang] || {}) };
  return out;
}
