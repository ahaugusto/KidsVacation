// Texts of the math robot game (the shell's common texts are in shared/ui/strings.js).
export const STRINGS = {
  pt: {
    title: 'Robô da Matemática', sub: 'Acerte a manopla com a resposta certa!',
    intro: 'O robô mostra uma conta na barriga e levanta as manoplas, cada uma com um número. Dê um soco na manopla com o resultado certo. A cada acerto o robô perde um pedaço. Errou? O robô dá um contra-ataque, mas às vezes você ganha outra conta para se defender. Quebre ele inteiro!',
    hb1: 'Apoie o celular parado, virado para a criança, a uns 2 a 3 metros. Da cabeça até a cintura tem que aparecer.',
    hb2: 'Suas mãos viram luvas de boxe na tela. Deixe as mãos no peito, como um lutador.',
    hb3: 'Estique o braço com força até a manopla com o resultado certo: <b>POW!</b> Depois volte a mão para o peito para o próximo soco.',
    hh1: 'Apoie o celular parado, de frente para as mãos, a uns 40 a 80 cm.',
    hh2: 'Cada mão vira uma luva de boxe. Deixe as mãos no meio da tela.',
    hh3: 'Leve a mão até a manopla com o resultado certo e volte para o meio.',
    level: 'Nível', lv0: 'Fácil: somas até 10 (2 manoplas)', lv1: 'Médio: mais e menos até 20 (3 manoplas)', lv2: 'Difícil: tabuada e contas maiores (4 manoplas)', lv3: 'Aventura: vai ficando difícil a cada robô',
    time: 'Tempo para responder', t0: 'Bastante (o robô espera)', t1: 'Normal', t2: 'Sem pressa (o robô não ataca)',
    speak: 'Falar as contas',
    go: 'VAI!', again: 'DE NOVO', punchGo: 'Dê um soco no VAI!', tapGo: 'Toque no VAI!',
    plus: 'mais', minus: 'menos', times: 'vezes', ask: q => 'Quanto é ' + q + '?',
    praise: ['Isso!', 'Muito bem!', 'Pow! Acertou!', 'Boa, {name}!', 'Arrasou!'], wrong: (q, a) => 'Ops! ' + q + ' é ' + a, attack: (q, a) => 'O robô atacou! ' + q + ' é ' + a,
    defend: 'CONTRA-ATAQUE!\nAcerte a próxima conta\npara se defender!', defendSay: 'Contra-ataque! Acerte a próxima conta para se defender!', defendGo: '🛡️ DEFENDA!', defendAsk: 'Defenda! ', blockPow: 'DEFENDEU!', blockSay: 'Defendeu! O robô ficou tonto!',
    robot: n => 'Robô ' + n + '!', names: ['Parafuso', 'Engrenagem', 'Faísca', 'Turbo', 'Trovão', 'Ferrugem', 'Pistão', 'Megavolt'],
    broke: n => 'Você quebrou o robô ' + n + '!', over: (s, r, b) => `Fim! ${s} acertos, ${r} ${r === 1 ? 'robô quebrado' : 'robôs quebrados'}\nRecorde: ${b} acertos`,
    back2: 'Volte a mão para o peito', testPhrase: 'Oi, {name}! Quanto é dois mais três? Cinco! Pow!'
  },
  en: {
    title: 'Math Robot', sub: 'Punch the gauntlet with the right answer!',
    intro: 'The robot shows a math problem on its belly and raises its gauntlets, each with a number. Punch the gauntlet with the right answer. Every hit knocks a piece off the robot. Miss and the robot hits back, but sometimes you get another problem to block it. Break it all!',
    hb1: 'Stand the phone still, facing the child, about 2 to 3 meters (7 to 10 feet) away. Head to waist must be in view.',
    hb2: 'Your hands become boxing gloves on the screen. Keep your hands at your chest, like a boxer.',
    hb3: 'Punch hard, stretching your arm toward the gauntlet with the right answer: <b>POW!</b> Then bring your hand back to your chest for the next punch.',
    hh1: 'Stand the phone still, facing your hands, about 40 to 80 cm (1.5 to 2.5 feet) away.',
    hh2: 'Each hand becomes a boxing glove. Keep your hands in the middle of the screen.',
    hh3: 'Move a hand to the gauntlet with the right answer, then back to the middle.',
    level: 'Level', lv0: 'Easy: adding up to 10 (2 gauntlets)', lv1: 'Medium: plus and minus up to 20 (3 gauntlets)', lv2: 'Hard: times tables and bigger sums (4 gauntlets)', lv3: 'Adventure: harder with every robot',
    time: 'Time to answer', t0: 'Plenty (the robot waits)', t1: 'Normal', t2: 'No rush (the robot never attacks)',
    speak: 'Read the problems aloud',
    go: 'GO!', again: 'AGAIN', punchGo: 'Punch GO!', tapGo: 'Tap GO!',
    plus: 'plus', minus: 'minus', times: 'times', ask: q => 'What is ' + q + '?',
    praise: ['Yes!', 'Great job!', 'Pow! You got it!', 'Way to go, {name}!', 'Awesome!'], wrong: (q, a) => 'Oops! ' + q + ' is ' + a, attack: (q, a) => 'The robot attacked! ' + q + ' is ' + a,
    defend: 'COUNTERATTACK!\nGet the next one right\nto block it!', defendSay: 'Counterattack! Get the next one right to block it!', defendGo: '🛡️ BLOCK IT!', defendAsk: 'Block it! ', blockPow: 'BLOCKED!', blockSay: 'Blocked! The robot is dizzy!',
    robot: n => n + ' the robot!', names: ['Bolt', 'Gear', 'Sparky', 'Turbo', 'Thunder', 'Rusty', 'Piston', 'Megavolt'],
    broke: n => 'You broke ' + n + '!', over: (s, r, b) => `Game over! ${s} hits, ${r} ${r === 1 ? 'robot' : 'robots'} broken\nBest: ${b} hits`,
    back2: 'Bring your hand back to your chest', testPhrase: 'Hi {name}! What is two plus three? Five! Pow!'
  }
};
