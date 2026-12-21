// Texts of the character creator. Option labels are also spoken aloud when tapped,
// so children who can't read yet still know what they chose.
export const STRINGS = {
  pt: {
    title: 'Meu personagem', sub: 'Crie quem vai jogar! Ele aparece em todos os jogos.',
    players: 'Jogadores', newPlayer: '+ Novo jogador', remove: 'Apagar este jogador', removeAsk: n => `Apagar ${n || 'este jogador'}?`,
    name: 'Nome', namePh: 'Escreva seu nome', say: 'Como falar o nome (se a voz errar)', sayPh: 'Ex.: Raél', listen: '🔊 Ouvir',
    hello: n => (n ? `Oi, ${n}! Vamos jogar?` : 'Oi! Escreva seu nome para eu falar.'),
    done: n => (n ? `Prontinho, ${n}! Esse é você!` : 'Prontinho! Esse é você!'),
    random: '🎲 Surpresa', ready: '✅ Pronto!', back: '← Voltar',
    tabs: { body: 'Quem', skin: 'Pele', hair: 'Cabelo', eyes: 'Olhos', clothes: 'Roupa', extras: 'Acessórios', access: 'Acessibilidade', robot: 'Robô' },
    test: 'Testar:', poses: { stand: 'Parado', run: 'Correr', jump: 'Pular', swim: 'Nadar', cheer: 'Festa', duck: 'Abaixar' },
    body: { boy: 'Menino', girl: 'Menina', robot: 'Robô' },
    hair: { short: 'Curto', curly: 'Cacheado', afro: 'Black power', long: 'Comprido', ponytail: 'Rabo de cavalo', braids: 'Tranças', puffs: 'Coquinhos', bun: 'Coque', buzz: 'Raspadinho', mohawk: 'Moicano', none: 'Careca' },
    bottom: { shorts: 'Bermuda', pants: 'Calça', skirt: 'Saia' },
    head: { none: 'Nada', cap: 'Boné', hijab: 'Hijab', bow: 'Laço', crown: 'Coroa', headphones: 'Abafador de ouvido' },
    mobility: { none: 'Nenhum', wheelchair: 'Cadeira de rodas', legProsthesis: 'Perna mecânica', armProsthesis: 'Braço mecânico', cane: 'Bengala branca' },
    flags: { glasses: 'Óculos', freckles: 'Sardinhas', hearingAid: 'Aparelho auditivo' },
    labels: { skin: 'Cor da pele', hair: 'Penteado', hairColor: 'Cor do cabelo', eyes: 'Cor dos olhos', shirt: 'Camiseta', bottom: 'Embaixo', bottomColor: 'Cor de baixo', shoes: 'Tênis', head: 'Na cabeça', headColor: 'Cor do acessório', mobility: 'Como você se move', metal: 'Cor do robô', light: 'Cor das luzes', flags: 'Outros' },
    color: 'cor', saved: 'Salvo!'
  },
  en: {
    title: 'My character', sub: 'Create who will play! They show up in every game.',
    players: 'Players', newPlayer: '+ New player', remove: 'Delete this player', removeAsk: n => `Delete ${n || 'this player'}?`,
    name: 'Name', namePh: 'Type your name', say: 'How to say the name (if the voice gets it wrong)', sayPh: 'E.g. Rah-el', listen: '🔊 Listen',
    hello: n => (n ? `Hi, ${n}! Let's play?` : 'Hi! Type your name so I can say it.'),
    done: n => (n ? `All set, ${n}! That's you!` : "All set! That's you!"),
    random: '🎲 Surprise', ready: '✅ Done!', back: '← Back',
    tabs: { body: 'Who', skin: 'Skin', hair: 'Hair', eyes: 'Eyes', clothes: 'Clothes', extras: 'Extras', access: 'Accessibility', robot: 'Robot' },
    test: 'Try:', poses: { stand: 'Stand', run: 'Run', jump: 'Jump', swim: 'Swim', cheer: 'Party', duck: 'Duck' },
    body: { boy: 'Boy', girl: 'Girl', robot: 'Robot' },
    hair: { short: 'Short', curly: 'Curly', afro: 'Afro', long: 'Long', ponytail: 'Ponytail', braids: 'Braids', puffs: 'Puffs', bun: 'Bun', buzz: 'Buzz cut', mohawk: 'Mohawk', none: 'Bald' },
    bottom: { shorts: 'Shorts', pants: 'Pants', skirt: 'Skirt' },
    head: { none: 'Nothing', cap: 'Cap', hijab: 'Hijab', bow: 'Bow', crown: 'Crown', headphones: 'Ear defenders' },
    mobility: { none: 'None', wheelchair: 'Wheelchair', legProsthesis: 'Prosthetic leg', armProsthesis: 'Prosthetic arm', cane: 'White cane' },
    flags: { glasses: 'Glasses', freckles: 'Freckles', hearingAid: 'Hearing aid' },
    labels: { skin: 'Skin colour', hair: 'Hairstyle', hairColor: 'Hair colour', eyes: 'Eye colour', shirt: 'T-shirt', bottom: 'Bottom', bottomColor: 'Bottom colour', shoes: 'Sneakers', head: 'On the head', headColor: 'Accessory colour', mobility: 'How you get around', metal: 'Robot colour', light: 'Light colour', flags: 'Other' },
    color: 'colour', saved: 'Saved!'
  }
};
