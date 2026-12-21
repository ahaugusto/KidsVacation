// Forests and biomes of Brazil and the world, side by side as a panorama.
// Each band is one biome; some have a special plant or animal lower down (level 1+).
// Sources: IBGE Educa "Biomas brasileiros", Embrapa, WWF-Brasil, National Geographic Kids "Biomes".
// `art` describes the band for the painter: sky, ground, kind of plants and a few emojis.
export const BANDS = [
  { id: 'amazon', art: { sky: '#7fc8f0', ground: '#2f7a2a', trees: 'rain', bits: ['🦜', '🐒', '🐸', '🌧️'] },
    pt: { n: 'Floresta Amazônica', tag: 'Floresta tropical · Brasil', s: 'A Amazônia é a maior floresta tropical do mundo. Chove muito e é sempre quente.', m: 'Lá vive uma enorme variedade de plantas e animais, e passa o rio Amazonas.', d: 'Suas árvores soltam tanta água no ar que formam "rios voadores", que levam chuva para outras regiões.' },
    en: { n: 'Amazon Rainforest', tag: 'Tropical forest · Brazil', s: 'The Amazon is the largest tropical rainforest in the world. It rains a lot and is always warm.', m: 'A huge variety of plants and animals live there, and the Amazon River runs through it.', d: 'Its trees release so much water into the air that they make "flying rivers" that carry rain to other regions.' },
    special: { id: 'lily', icon: '🪷', min: 1,
      pt: { n: 'Vitória-régia', tag: 'Planta aquática', s: 'A vitória-régia tem folhas redondas tão grandes que uma criança pequena caberia em cima!', d: 'Por baixo, a folha tem nervuras cheias de ar que a ajudam a boiar.' },
      en: { n: 'Giant water lily', tag: 'Water plant', s: 'The giant water lily has round leaves so big a small child could fit on one!', d: 'Underneath, the leaf has ribs full of air that help it float.' } } },
  { id: 'atlantic', art: { sky: '#8fd0f4', ground: '#3f8f3a', trees: 'rain', hills: true, bits: ['🐒', '🦋', '🌺'] },
    pt: { n: 'Mata Atlântica', tag: 'Floresta tropical · Brasil', s: 'A Mata Atlântica fica perto do mar, no litoral do Brasil.', m: 'É a casa do mico-leão-dourado. Restou só uma pequena parte dela, por isso precisamos protegê-la.', d: 'Ela ajuda a guardar a água que abastece muitas cidades grandes.' },
    en: { n: 'Atlantic Forest', tag: 'Tropical forest · Brazil', s: 'The Atlantic Forest is near the sea, along the coast of Brazil.', m: 'It is home to the golden lion tamarin. Only a small part of it is left, so we must protect it.', d: 'It helps keep the water that supplies many big cities.' },
    special: { id: 'araucaria', icon: '🌲', min: 1,
      pt: { n: 'Araucária', tag: 'Árvore', s: 'A araucária é uma árvore alta em forma de taça. A semente dela é o pinhão!', d: 'Ela é uma espécie muito antiga, do tempo dos dinossauros.' },
      en: { n: 'Paraná pine', tag: 'Tree', s: 'The Paraná pine is a tall cup-shaped tree. Its seed is the pinhão, a nut people roast!', d: 'It is a very old kind of tree, from the time of the dinosaurs.' } } },
  { id: 'cerrado', art: { sky: '#a8d8f0', ground: '#c8b060', trees: 'twisted', bits: ['🐺', '🌼'] },
    pt: { n: 'Cerrado', tag: 'Savana · Brasil', s: 'O Cerrado tem árvores baixinhas e tortas, com casca grossa que aguenta o fogo.', m: 'As raízes são tão fundas que ele é chamado de "floresta de cabeça para baixo".', d: 'Nele nascem rios importantes do Brasil: é chamado de berço das águas.' },
    en: { n: 'Cerrado', tag: 'Savanna · Brazil', s: 'The Cerrado has short, twisted trees with thick bark that resists fire.', m: 'Their roots are so deep it is called an "upside-down forest".', d: "Many of Brazil's important rivers start there: it is called the cradle of waters." },
    special: { id: 'wolf', icon: '🐺', min: 1,
      pt: { n: 'Lobo-guará', tag: 'Mamífero · Onívoro', s: 'O lobo-guará tem pernas compridas para enxergar por cima do capim alto.', d: 'Ele adora a lobeira, uma fruta do Cerrado, e espalha as sementes dela.' },
      en: { n: 'Maned wolf', tag: 'Mammal · Omnivore', s: 'The maned wolf has long legs to see over the tall grass.', d: 'It loves the wolf apple, a Cerrado fruit, and spreads its seeds.' } } },
  { id: 'caatinga', art: { sky: '#c8e4f4', ground: '#d8a868', trees: 'dry', bits: ['🌵', '🦎'] },
    pt: { n: 'Caatinga', tag: 'Floresta seca · só no Brasil', s: 'A Caatinga só existe no Brasil. Chove pouco e faz muito calor.', m: 'Na seca, muitas árvores perdem as folhas para economizar água. Quando chove, tudo fica verde!', d: 'O nome vem do tupi e quer dizer "mata branca", pela cor das árvores na seca.' },
    en: { n: 'Caatinga', tag: 'Dry forest · only in Brazil', s: 'The Caatinga exists only in Brazil. It rains little and it is very hot.', m: 'In the dry season many trees drop their leaves to save water. When it rains, everything turns green!', d: 'The name comes from the Tupi language and means "white forest", for the colour of the trees in the dry season.' },
    special: { id: 'cactus', icon: '🌵', min: 1,
      pt: { n: 'Mandacaru', tag: 'Cacto', s: 'O mandacaru é um cacto que guarda água dentro do caule.', d: 'Os espinhos são folhas modificadas: assim ele perde menos água.' },
      en: { n: 'Mandacaru cactus', tag: 'Cactus', s: 'The mandacaru is a cactus that stores water inside its stem.', d: 'Its spines are changed leaves, so it loses less water.' } } },
  { id: 'pantanal', art: { sky: '#90d0f0', ground: '#6aa84a', water: true, bits: ['🐊', '🦩', '🐟'] },
    pt: { n: 'Pantanal', tag: 'Planície alagada · Brasil', s: 'O Pantanal é a maior planície alagável do mundo: metade do ano fica debaixo d\'água.', m: 'É o lugar mais fácil de ver jacarés, capivaras e o tuiuiú, a ave símbolo de lá.', d: 'As cheias trazem nutrientes que alimentam peixes e plantas.' },
    en: { n: 'Pantanal', tag: 'Wetland · Brazil', s: 'The Pantanal is the largest tropical wetland in the world: half the year it is under water.', m: 'It is the easiest place to see caimans, capybaras and the jabiru stork.', d: 'The floods bring nutrients that feed fish and plants.' } },
  { id: 'pampa', min: 1, art: { sky: '#b0dcf8', ground: '#8ac860', trees: 'few', bits: ['🐄', '🌾'] },
    pt: { n: 'Pampa', tag: 'Campos · Brasil', s: 'O Pampa, no sul do Brasil, é feito de campos de capim com poucas árvores.', d: 'O inverno lá é frio, e às vezes até neva nas serras perto dele.' },
    en: { n: 'Pampa', tag: 'Grassland · Brazil', s: 'The Pampa, in southern Brazil, is made of grassy plains with few trees.', d: 'Winters there are cold, and it sometimes even snows in the nearby hills.' } },
  { id: 'temperate', min: 1, art: { sky: '#a0c8e8', ground: '#7a9a4a', trees: 'autumn', bits: ['🦌', '🍁'] },
    pt: { n: 'Floresta temperada', tag: 'Floresta · Europa, América do Norte, Ásia', s: 'Na floresta temperada as quatro estações são bem diferentes.', m: 'No outono as folhas ficam amarelas e vermelhas e caem. Na primavera, nascem de novo.' },
    en: { n: 'Temperate forest', tag: 'Forest · Europe, North America, Asia', s: 'In a temperate forest the four seasons are very different.', m: 'In autumn the leaves turn yellow and red and fall. In spring they grow back.' } },
  { id: 'taiga', art: { sky: '#c0d8f0', ground: '#f4f8ff', trees: 'pine', snow: true, bits: ['🐻', '🦌'] },
    pt: { n: 'Taiga', tag: 'Floresta fria · norte do mundo', s: 'A Taiga é uma floresta fria cheia de pinheiros, com neve boa parte do ano.', m: 'Os pinheiros têm forma de cone, e a neve escorrega dos galhos sem quebrá-los.', d: 'É a maior floresta da Terra em área, no Canadá, na Rússia e no norte da Europa.' },
    en: { n: 'Taiga', tag: 'Cold forest · far north', s: 'The Taiga is a cold forest full of pine trees, with snow for much of the year.', m: 'Pines are cone-shaped, so snow slides off without breaking the branches.', d: 'It is the largest forest on Earth by area, across Canada, Russia and northern Europe.' } },
  { id: 'savanna', min: 2, art: { sky: '#f8d890', ground: '#d8b850', trees: 'acacia', bits: ['🦒', '🐘', '🦓'] },
    pt: { n: 'Savana africana', tag: 'Savana · África', s: 'A savana tem capim alto e árvores espalhadas. Lá vivem girafas, elefantes e zebras.', d: 'Ela tem uma estação de chuva e outra de seca, e os animais viajam procurando água.' },
    en: { n: 'African savanna', tag: 'Savanna · Africa', s: 'The savanna has tall grass and scattered trees. Giraffes, elephants and zebras live there.', d: 'It has a rainy season and a dry season, and animals travel looking for water.' } },
  { id: 'tundra', min: 2, art: { sky: '#d0e0f8', ground: '#e8f0f8', trees: 'none', snow: true, bits: ['🦊', '🐧'] },
    pt: { n: 'Tundra', tag: 'Região gelada', s: 'Na tundra faz tanto frio que o chão fica congelado o ano todo, logo abaixo da superfície.', d: 'Só crescem plantas baixinhas, musgos e liquens. Árvores não conseguem fincar as raízes.' },
    en: { n: 'Tundra', tag: 'Frozen land', s: 'In the tundra it is so cold that the ground just below the surface stays frozen all year.', d: 'Only low plants, mosses and lichens grow. Trees cannot root there.' } }
];

const ICONS = { amazon: '🌳', atlantic: '🌴', cerrado: '🌾', caatinga: '🏜️', pantanal: '🐊', pampa: '🐄', temperate: '🍁', taiga: '🌲', savanna: '🦒', tundra: '❄️' };

/** Bands shown at a level, in order. */
export const bandsAt = level => BANDS.filter(b => (b.min || 0) <= level);

export const BIOMES = {
  id: 'biomes', icon: '🌳', color: '#2f8f5a',
  build(level) {
    const bands = bandsAt(level), n = bands.length, out = [];
    bands.forEach((b, i) => {
      const u = (i + 0.5) / n;
      out.push({ id: b.id, u, v: 0.42, r: Math.min(0.05, 0.4 / n), icon: ICONS[b.id] || '🌳', band: i, pt: b.pt, en: b.en });
      if (b.special && (b.special.min || 0) <= level) out.push({ ...b.special, u, v: 0.8, r: Math.min(0.04, 0.35 / n), band: i, min: 0 });
    });
    return out;
  }
};
