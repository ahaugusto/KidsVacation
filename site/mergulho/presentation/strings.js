// Texts of the diving game (the shell's common texts are in shared/ui/strings.js).
export const STRINGS = {
  pt: {
    title: 'Mergulho das Letras', sub: 'Respire fundo, mergulhe e monte a canoa de palavras!',
    intro: 'No fundo do mar tem blocos de letras. Puxe bem o ar com a boca aberta e depois feche a boca: o mergulhador desce. Pegue a letra que a canoa precisa e ele volta sozinho para a superfície. Cuidado com o tubarão faminto! Se abrir a boca embaixo d’água, o ar acaba mais rápido.',
    hb1: 'Apoie o celular parado a uns 1,5 a 2 metros. O rosto e as mãos têm que aparecer (o rosto bem iluminado).',
    hb2: 'Na superfície: abra bem a boca e puxe o ar até o círculo encher. Feche a boca e segure o ar: <b>tchibum!</b>',
    hb3: 'Mexa a mão para nadar até a letra certa e encoste nela. Fuja do tubarão!',
    hh1: 'Apoie o celular parado de frente para você, a uns 40 a 80 cm. O rosto e uma mão têm que aparecer.',
    hh2: 'Abra bem a boca e puxe o ar até o círculo encher. Feche a boca e segure o ar: <b>tchibum!</b>',
    hh3: 'A mão guia o mergulhador. Encoste na letra certa e fuja do tubarão!',
    level: 'Nível', lv0: 'Fácil: palavras curtas, tubarão preguiçoso', lv1: 'Médio: mais letras, tubarão curioso', lv2: 'Difícil: palavras longas e dois tubarões', lv3: 'Aventura: fica mais difícil a cada 2 palavras',
    breath: 'Para mergulhar', b0: 'Respirar fundo e fechar a boca (a câmera vê o rosto)', b1: 'Apontar a mão para o fundo do mar',
    go: 'VAI!', again: 'DE NOVO', grabGo: 'Encoste a mão no VAI!', tapGo: 'Toque no VAI!',
    word: w => `Vamos formar ${w}!`, breathe: 'Respire fundo... e feche a boca!', pointDown: 'Aponte a mão para o fundo!', tapDive: 'Toque no fundo do mar para mergulhar',
    need: l => `Pegue a letra ${l}`, needAny: 'Qual é a próxima letra?', help: l => `Dica: a letra ${l} está brilhando!`, wrongAny: got => `Essa é ${got}. Não é essa!`, wrongBlock: (got, need) => `Essa é ${got}. Precisamos de ${need}`,
    and: ' com ', join: (parts, all) => `${parts}: ${all}`,
    complete: w => `${w}! Você formou ${w}!`, praise: ['Muito bem, {name}!', 'Isso aí!', 'Que mergulho!', 'Arrasou!'],
    noAir: 'O ar acabou! Subindo!', leak: 'Feche a boca!', eaten: 'NHAC!', eatenSay: 'Nhac! O tubarão te engoliu!', burp: 'ARROTO!', respawn: 'Ufa! O tubarão te cuspiu!', showFace: 'Mostre o rosto para a câmera',
    over: (s, w, b) => `Fim! ${w} ${w === 1 ? 'palavra' : 'palavras'}, ${s} pontos\nRecorde: ${b} pontos`,
    testPhrase: 'Oi, {name}! Bê com ah: bá! Bola!', reach: 'Alcance do braço'
  },
  en: {
    title: 'Letter Dive', sub: 'Take a deep breath, dive and build the word canoe!',
    intro: 'Letter blocks lie at the bottom of the sea. Breathe in with your mouth wide open, then close it: the diver goes down. Grab the letter the canoe needs and the diver swims back up. Watch out for the hungry shark! Opening your mouth under water makes the air run out faster.',
    hb1: 'Stand the phone still about 1.5 to 2 meters (5 to 6 feet) away. Your face and hands must be in view (face well lit).',
    hb2: 'At the surface: open your mouth wide and breathe in until the circle fills. Close your mouth and hold it: <b>splash!</b>',
    hb3: 'Move your hand to swim to the right letter and touch it. Get away from the shark!',
    hh1: 'Stand the phone still facing you, about 40 to 80 cm (1.5 to 2.5 feet) away. Your face and one hand must be in view.',
    hh2: 'Open your mouth wide and breathe in until the circle fills. Close your mouth and hold it: <b>splash!</b>',
    hh3: 'Your hand guides the diver. Touch the right letter and get away from the shark!',
    level: 'Level', lv0: 'Easy: short words, lazy shark', lv1: 'Medium: more letters, curious shark', lv2: 'Hard: long words and two sharks', lv3: 'Adventure: harder every 2 words',
    breath: 'To dive', b0: 'Breathe in deep and close your mouth (the camera sees your face)', b1: 'Point your hand down into the sea',
    go: 'GO!', again: 'AGAIN', grabGo: 'Touch GO with your hand!', tapGo: 'Tap GO!',
    word: w => `Let's make ${w}!`, breathe: 'Breathe in deep... and close your mouth!', pointDown: 'Point your hand down!', tapDive: 'Tap the sea to dive',
    need: l => `Get the letter ${l}`, needAny: 'Which letter comes next?', help: l => `Hint: the letter ${l} is glowing!`, wrongAny: got => `That's ${got}. Not that one!`, wrongBlock: (got, need) => `That's ${got}. We need ${need}`,
    and: ' and ', join: (parts, all) => `${parts} make ${all}`,
    complete: w => `${w}! You made ${w}!`, praise: ['Well done, {name}!', 'Great!', 'What a dive!', 'Awesome!'],
    noAir: 'Out of air! Going up!', leak: 'Close your mouth!', eaten: 'CHOMP!', eatenSay: 'Chomp! The shark swallowed you!', burp: 'BURP!', respawn: 'Phew! The shark spat you out!', showFace: 'Show your face to the camera',
    over: (s, w, b) => `The end! ${w} ${w === 1 ? 'word' : 'words'}, ${s} points\nBest: ${b} points`,
    testPhrase: 'Hi, {name}! C and at make cat!', reach: 'Arm reach'
  }
};
