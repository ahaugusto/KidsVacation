// Chemistry in the kitchen: what happens inside a cake, plus a few classic home experiments.
// The magnifier is a "particle lens": it shows the molecules (`mol` tells the painter which).
// Sources: UFMG Ciência no Ar "Química na cozinha", Ciência Hoje das Crianças "Química na cozinha" (chc.org.br),
// InfoEscola "Como funciona o fermento". Experiments with fire or vinegar: always with an adult.
export const CHEMISTRY = {
  id: 'chemistry', icon: '🧪', color: '#d07a2a',
  items: [
    { id: 'flour', u: 0.1, v: 0.66, r: 0.05, icon: '🌾', mol: 'starch',
      pt: { n: 'Farinha', tag: 'Ingrediente', s: 'A farinha vem do trigo moído. Ela dá estrutura ao bolo.', m: 'Com água, as proteínas da farinha formam o glúten, uma rede elástica que segura as bolhas.', d: 'No forno, o amido da farinha puxa água e incha, deixando o bolo firme e macio.' },
      en: { n: 'Flour', tag: 'Ingredient', s: 'Flour is ground wheat. It gives the cake its structure.', m: 'With water, the proteins in flour make gluten, a stretchy net that holds the bubbles.', d: 'In the oven, the starch in flour soaks up water and swells, making the cake firm and soft.' } },
    { id: 'eggs', u: 0.23, v: 0.7, r: 0.045, icon: '🥚', mol: 'protein',
      pt: { n: 'Ovos', tag: 'Ingrediente', s: 'O ovo une os ingredientes e ajuda o bolo a crescer.', m: 'Bater as claras coloca muitas bolhinhas de ar dentro da massa.', d: 'Com o calor, as proteínas do ovo se desenrolam e grudam umas nas outras. É por isso que ele endurece, e não dá para voltar atrás!' },
      en: { n: 'Eggs', tag: 'Ingredient', s: 'Eggs hold the ingredients together and help the cake rise.', m: 'Whisking egg whites puts lots of tiny air bubbles into the batter.', d: 'Heat makes egg proteins unfold and stick to each other. That is why eggs go hard, and it cannot be undone!' } },
    { id: 'sugar', u: 0.35, v: 0.66, r: 0.045, icon: '🍬', mol: 'crystal',
      pt: { n: 'Açúcar', tag: 'Ingrediente', s: 'O açúcar deixa o bolo doce e macio.', m: 'Ele se dissolve na massa: os cristais somem, mas o doce continua lá.', d: 'No calor, o açúcar e as proteínas formam a casquinha dourada e cheirosa: é a caramelização e a reação de Maillard.' },
      en: { n: 'Sugar', tag: 'Ingredient', s: 'Sugar makes the cake sweet and soft.', m: 'It dissolves in the batter: the crystals disappear, but the sweetness is still there.', d: 'With heat, sugar and proteins make the golden, tasty crust: caramelisation and the Maillard reaction.' } },
    { id: 'butter', u: 0.47, v: 0.72, r: 0.045, icon: '🧈', mol: 'fat',
      pt: { n: 'Manteiga', tag: 'Ingrediente', s: 'A manteiga é uma gordura. Ela deixa o bolo macio e gostoso.', m: 'Com o calor ela derrete: muda de sólido para líquido.', d: 'A gordura envolve a farinha e não deixa o glúten ficar duro demais.' },
      en: { n: 'Butter', tag: 'Ingredient', s: 'Butter is a fat. It makes the cake soft and tasty.', m: 'Heat melts it: it changes from solid to liquid.', d: 'Fat coats the flour and stops the gluten from getting too tough.' } },
    { id: 'milk', min: 1, u: 0.58, v: 0.64, r: 0.045, icon: '🥛', mol: 'water',
      pt: { n: 'Leite', tag: 'Ingrediente', s: 'O leite é quase todo água. Ele molha a massa e mistura tudo.', d: 'Sem um líquido, o fermento não reage e a farinha não vira massa.' },
      en: { n: 'Milk', tag: 'Ingredient', s: 'Milk is mostly water. It wets the batter and mixes everything.', d: 'Without a liquid, baking powder cannot react and flour cannot become batter.' } },
    { id: 'powder', u: 0.68, v: 0.68, r: 0.045, icon: '🥫', mol: 'co2',
      pt: { n: 'Fermento químico', tag: 'Reação química', s: 'O fermento solta bolhas de gás carbônico. As bolhas fazem o bolo crescer!', m: 'Ele tem bicarbonato de sódio e um ácido. Quando molham e esquentam, eles reagem e soltam gás.', d: 'Numa reação química nascem substâncias novas: aqui, gás carbônico, água e um sal.' },
      en: { n: 'Baking powder', tag: 'Chemical reaction', s: 'Baking powder lets out bubbles of carbon dioxide gas. The bubbles make the cake rise!', m: 'It has baking soda and an acid. When they get wet and warm, they react and release gas.', d: 'A chemical reaction makes new substances: here, carbon dioxide, water and a salt.' } },
    { id: 'oven', u: 0.87, v: 0.6, r: 0.06, icon: '🎂', mol: 'bake',
      pt: { n: 'Forno', tag: 'Calor', s: 'No forno, o calor transforma a massa mole num bolo fofinho.', m: 'As bolhas de gás crescem com o calor e a massa endurece em volta delas, como uma esponja.', d: 'Assar é uma mudança química: não dá para transformar o bolo de volta em massa!' },
      en: { n: 'Oven', tag: 'Heat', s: 'In the oven, heat turns soft batter into a fluffy cake.', m: 'Gas bubbles grow with the heat and the batter sets around them, like a sponge.', d: 'Baking is a chemical change: you cannot turn the cake back into batter!' } },
    { id: 'water', u: 0.16, v: 0.25, r: 0.05, icon: '🧊', mol: 'states',
      pt: { n: 'Gelo, água e vapor', tag: 'Estados da matéria', s: 'A água pode ser sólida (gelo), líquida ou gás (vapor).', m: 'Esquentando, o gelo derrete. Com mais calor, a água ferve a 100 graus e vira vapor.', d: 'Mudar de estado é uma mudança física: o gelo derretido ainda é água e pode congelar de novo.' },
      en: { n: 'Ice, water and steam', tag: 'States of matter', s: 'Water can be solid (ice), liquid or gas (steam).', m: 'Heat melts ice. With more heat, water boils at 100 degrees and becomes steam.', d: 'Changing state is a physical change: melted ice is still water and can freeze again.' } },
    { id: 'volcano', min: 1, u: 0.42, v: 0.25, r: 0.05, icon: '🌋', mol: 'fizz',
      pt: { n: 'Vulcão de bicarbonato', tag: 'Ácido + base', s: 'Vinagre com bicarbonato faz uma espuma que transborda, como um vulcão! Faça só com um adulto.', m: 'O vinagre é um ácido e o bicarbonato é uma base. Juntos, eles soltam gás carbônico.' },
      en: { n: 'Baking soda volcano', tag: 'Acid + base', s: 'Vinegar and baking soda make foam that overflows like a volcano! Only try it with an adult.', m: 'Vinegar is an acid and baking soda is a base. Together they release carbon dioxide.' } },
    { id: 'salt', min: 1, u: 0.66, v: 0.25, r: 0.05, icon: '🧂', mol: 'dissolve',
      pt: { n: 'Sal na água', tag: 'Mistura', s: 'O sal some na água, mas não desapareceu: ele se dissolveu. A água fica salgada!', d: 'Se a água evaporar, os cristais de sal aparecem de novo. É assim que se tira sal do mar.' },
      en: { n: 'Salt in water', tag: 'Mixture', s: 'Salt seems to vanish in water, but it is still there: it dissolved. The water tastes salty!', d: 'If the water evaporates, the salt crystals come back. That is how salt is made from sea water.' } },
    { id: 'candle', min: 2, u: 0.88, v: 0.22, r: 0.045, icon: '🕯️', mol: 'flame',
      pt: { n: 'Chama da vela', tag: 'Combustão', s: 'A chama da vela é uma reação química chamada combustão. Fogo, só com um adulto!', d: 'A cera queima com o oxigênio do ar e vira gás carbônico e vapor de água, soltando luz e calor.' },
      en: { n: 'Candle flame', tag: 'Combustion', s: 'A candle flame is a chemical reaction called combustion. Fire only with an adult!', d: 'The wax burns with oxygen from the air and becomes carbon dioxide and water vapour, giving off light and heat.' } }
  ]
};
