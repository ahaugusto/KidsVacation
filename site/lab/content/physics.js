// Physics: a playground on Earth and a window to space. The magnifier shows the forces as arrows
// (`force` tells the painter what to draw over the scene).
// Sources: NASA Space Place "What is gravity?", Brasil Escola (leis de Newton, empuxo), Sistema Internacional de Unidades (Inmetro).
export const PHYSICS = {
  id: 'physics', icon: '🍎', color: '#2a7ad0',
  items: [
    { id: 'gravity', u: 0.1, v: 0.34, r: 0.045, icon: '🍎', force: 'down',
      pt: { n: 'Gravidade', tag: 'Força', s: 'A gravidade é a força que puxa tudo para o chão. Por isso a maçã cai!', m: 'A Terra puxa as coisas para o centro dela. É a gravidade que segura a Lua perto da Terra.', d: 'Isaac Newton percebeu que a mesma força que derruba a maçã mantém a Lua em órbita.' },
      en: { n: 'Gravity', tag: 'Force', s: 'Gravity is the force that pulls everything down. That is why the apple falls!', m: "The Earth pulls things towards its centre. Gravity is what keeps the Moon near the Earth.", d: 'Isaac Newton realised that the same force that drops the apple keeps the Moon in orbit.' } },
    { id: 'swing', u: 0.28, v: 0.52, r: 0.05, icon: '🎠', force: 'pendulum',
      pt: { n: 'Pêndulo', tag: 'Energia', s: 'O balanço vai e volta: é um pêndulo! A gravidade puxa para baixo e ele sobe do outro lado.', m: 'Lá no alto ele tem energia guardada, que vira velocidade na descida.', d: 'O tempo de ida e volta depende do comprimento da corda, não do peso de quem balança.' },
      en: { n: 'Pendulum', tag: 'Energy', s: 'A swing goes back and forth: it is a pendulum! Gravity pulls it down and it rises on the other side.', m: 'At the top it has stored energy, which turns into speed on the way down.', d: 'The time for one swing depends on the length of the rope, not on the weight of the rider.' } },
    { id: 'seesaw', u: 0.44, v: 0.78, r: 0.05, icon: '⚖️', force: 'lever',
      pt: { n: 'Alavanca', tag: 'Máquina simples', s: 'A gangorra é uma alavanca. Quem senta mais longe do meio levanta o outro com mais facilidade.', d: 'Com uma alavanca bem comprida, uma força pequena levanta um peso enorme.' },
      en: { n: 'Lever', tag: 'Simple machine', s: 'A seesaw is a lever. Whoever sits farther from the middle lifts the other more easily.', d: 'With a long enough lever, a small force can lift a huge weight.' } },
    { id: 'slide', u: 0.55, v: 0.5, r: 0.05, icon: '🛝', force: 'friction',
      pt: { n: 'Atrito', tag: 'Força', s: 'O atrito é a força que aparece quando duas coisas se esfregam. No escorregador liso tem pouco atrito: você desliza!', m: 'De tênis na grama, o atrito é grande e você quase não escorrega.' },
      en: { n: 'Friction', tag: 'Force', s: 'Friction is the force that appears when two things rub. A smooth slide has little friction, so you slide!', m: 'In trainers on grass, friction is high and you hardly slip.' } },
    { id: 'boat', u: 0.18, v: 0.84, r: 0.05, icon: '⛵', force: 'float',
      pt: { n: 'Flutuação', tag: 'Empuxo', s: 'A água empurra para cima tudo o que está nela. Essa força se chama empuxo.', m: 'O barco flutua porque é leve para o tamanho dele; a pedra afunda porque é pesada para o tamanho dela.', d: 'Isso se chama densidade: um navio de aço flutua porque tem muito ar dentro do casco.' },
      en: { n: 'Floating', tag: 'Buoyancy', s: 'Water pushes up on everything in it. That push is called buoyancy.', m: 'A boat floats because it is light for its size; a stone sinks because it is heavy for its size.', d: 'That is density: a steel ship floats because its hull is full of air.' } },
    { id: 'measure', u: 0.6, v: 0.8, r: 0.045, icon: '📏', force: 'ruler',
      pt: { n: 'Medidas', tag: 'Unidades', s: 'Para medir usamos unidades: o metro para o tamanho, o quilograma para a massa e o segundo para o tempo.', m: 'Uma porta tem uns 2 metros de altura. Um litro de água tem 1 quilo.', d: 'Cientistas do mundo inteiro usam as mesmas unidades, o Sistema Internacional, para se entenderem.' },
      en: { n: 'Measuring', tag: 'Units', s: 'We measure with units: metres for length, kilograms for mass and seconds for time.', m: 'A door is about 2 metres tall. A litre of water weighs 1 kilogram.', d: 'Scientists all over the world use the same units, the International System, so they understand each other.' } },
    { id: 'magnet', min: 1, u: 0.4, v: 0.38, r: 0.04, icon: '🧲', force: 'magnet',
      pt: { n: 'Ímã', tag: 'Magnetismo', s: 'O ímã puxa coisas de ferro sem nem encostar nelas!', m: 'Todo ímã tem polo norte e polo sul. Polos iguais se empurram; diferentes se atraem.', d: 'A Terra é um ímã gigante: por isso a agulha da bússola aponta para o norte.' },
      en: { n: 'Magnet', tag: 'Magnetism', s: 'A magnet pulls iron things without even touching them!', m: 'Every magnet has a north and a south pole. Like poles push apart; opposite poles attract.', d: 'The Earth is a giant magnet: that is why a compass needle points north.' } },
    { id: 'float', u: 0.8, v: 0.28, r: 0.05, icon: '🧑‍🚀', force: 'orbit',
      pt: { n: 'Flutuar no espaço', tag: 'Microgravidade', s: 'Na estação espacial os astronautas flutuam! Eles e a nave estão caindo em volta da Terra o tempo todo.', m: 'Lá a água forma bolhas redondas que boiam no ar.', d: 'A gravidade existe lá em cima, mas tudo cai junto, por isso parece que nada tem peso.' },
      en: { n: 'Floating in space', tag: 'Microgravity', s: 'On the space station astronauts float! They and the station are always falling around the Earth.', m: 'Water there forms round blobs that float in the air.', d: 'Gravity is still there, but everything falls together, so nothing seems to have weight.' } },
    { id: 'rocket', u: 0.9, v: 0.62, r: 0.05, icon: '🚀', force: 'thrust',
      pt: { n: 'Ação e reação', tag: '3ª lei de Newton', s: 'O foguete empurra gases para baixo com muita força, e os gases empurram o foguete para cima!', m: 'É como soltar um balão cheio: o ar sai para um lado e o balão voa para o outro.', d: 'É a terceira lei de Newton: toda ação tem uma reação igual e contrária.' },
      en: { n: 'Action and reaction', tag: "Newton's 3rd law", s: 'A rocket pushes gas down very hard, and the gas pushes the rocket up!', m: 'Like letting go of a blown-up balloon: air rushes one way and the balloon flies the other.', d: "That is Newton's third law: every action has an equal and opposite reaction." } },
    { id: 'moonjump', min: 1, u: 0.8, v: 0.86, r: 0.045, icon: '🌕', force: 'moon',
      pt: { n: 'Gravidade na Lua', tag: 'Peso e massa', s: 'Na Lua a gravidade é seis vezes menor. Lá você pularia muito mais alto!', d: 'Seu peso muda de planeta para planeta, mas a sua massa, a quantidade de você, continua igual.' },
      en: { n: 'Gravity on the Moon', tag: 'Weight and mass', s: 'Gravity on the Moon is six times weaker. You could jump much higher there!', d: 'Your weight changes from planet to planet, but your mass, the amount of you, stays the same.' } },
    { id: 'light', min: 2, u: 0.4, v: 0.12, r: 0.045, icon: '🌈', force: 'light',
      pt: { n: 'Luz e arco-íris', tag: 'Óptica', s: 'A luz branca do sol é a mistura de todas as cores. As gotas de chuva separam as cores e fazem o arco-íris.', d: 'A luz é a coisa mais rápida que existe: cerca de 300 mil quilômetros por segundo!' },
      en: { n: 'Light and rainbows', tag: 'Optics', s: 'White sunlight is a mix of all colours. Raindrops split them up and make a rainbow.', d: 'Light is the fastest thing there is: about 300,000 kilometres per second!' } },
    { id: 'sound', min: 2, u: 0.07, v: 0.66, r: 0.04, icon: '🥁', force: 'sound',
      pt: { n: 'Som', tag: 'Ondas', s: 'O som é uma vibração que viaja pelo ar até a sua orelha.', d: 'No espaço não há ar, por isso lá fora não se ouve som nenhum!' },
      en: { n: 'Sound', tag: 'Waves', s: 'Sound is a vibration that travels through the air to your ear.', d: 'There is no air in space, so out there you cannot hear any sound!' } }
  ]
};
