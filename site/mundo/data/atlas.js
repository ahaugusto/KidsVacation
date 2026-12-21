// Hand-written facts for the countries the explorer can visit in depth.
// Every country has the same topics, each [topic, emoji, pt, en]. Topics are listed in
// presentation/strings.js (lang, regions, food, party, place, animal, fun).
// hello: how people say hi there; `l` is the BCP 47 language used to speak it aloud.
// clue: the riddle used in mission mode ("Find the country where...").
// Keep texts short (a child listens to them) and respectful: no stereotypes.
export const ATLAS = {
  BR: {
    hello: { w: 'Olá!', l: 'pt-BR' },
    clue: { pt: 'onde fica a Floresta Amazônica e o povo fala português', en: 'with the Amazon rainforest, where people speak Portuguese' },
    f: [
      ['lang', '🗣️', 'Fala-se português. Também existem mais de 270 línguas indígenas, como o tupi, o guarani e o ticuna.', 'People speak Portuguese. There are also more than 270 Indigenous languages, like Guarani and Ticuna.'],
      ['regions', '🗺️', 'São 5 regiões: Norte, com a Amazônia; Nordeste, com praias e o sertão; Centro-Oeste, com o Pantanal; Sudeste e Sul.', 'It has 5 regions: the North with the Amazon, the Northeast with beaches, the Center-West with the Pantanal, the Southeast and the South.'],
      ['food', '🍲', 'Arroz com feijão é o prato do dia a dia. Tem também feijoada, pão de queijo, açaí e acarajé.', 'Rice and beans are eaten almost every day. There is also feijoada, cheese bread, açaí and acarajé.'],
      ['party', '🎉', 'O Carnaval tem samba, frevo e blocos na rua. Em junho, as Festas Juninas têm quadrilha, fogueira e milho.', 'Carnival has samba, frevo and street parades. In June, the June Festivals have square dances, bonfires and corn.'],
      ['place', '🏛️', 'O Cristo Redentor, no Rio de Janeiro, e as Cataratas do Iguaçu, com mais de 270 quedas d’água.', 'Christ the Redeemer in Rio de Janeiro, and the Iguaçu Falls, with more than 270 waterfalls.'],
      ['animal', '🐆', 'A onça-pintada, o boto-cor-de-rosa, a arara-azul e o tamanduá-bandeira vivem aqui.', 'The jaguar, the pink river dolphin, the hyacinth macaw and the giant anteater live here.'],
      ['fun', '💡', 'O Brasil é o maior país da América do Sul e o rio Amazonas leva mais água do que qualquer outro rio do mundo.', 'Brazil is the biggest country in South America, and the Amazon carries more water than any other river.']
    ]
  },
  AR: {
    hello: { w: '¡Hola!', l: 'es-AR' },
    clue: { pt: 'do tango e das Cataratas do Iguaçu, vizinho do Brasil', en: 'of tango, a neighbour of Brazil that shares the Iguaçu Falls' },
    f: [
      ['lang', '🗣️', 'Fala-se espanhol. Em algumas regiões também se fala guarani e quéchua.', 'People speak Spanish. Some regions also speak Guarani and Quechua.'],
      ['regions', '🗺️', 'Ao norte, florestas e cataratas; no meio, os Pampas com muito gado; ao sul, a Patagônia, gelada e cheia de geleiras.', 'In the north, forests and waterfalls; in the middle, the Pampas grasslands; in the south, icy Patagonia with glaciers.'],
      ['food', '🥟', 'Empanadas, churrasco (o asado) e doce de leite, que eles chamam de dulce de leche.', 'Empanadas, barbecue (asado) and dulce de leche, a sweet milk caramel.'],
      ['party', '💃', 'O tango é uma dança e uma música nascida em Buenos Aires. Também se toma mate numa cuia, passando de mão em mão.', 'Tango is a dance and music born in Buenos Aires. Friends share mate tea from a gourd.'],
      ['place', '🏔️', 'A geleira Perito Moreno é um gigante de gelo que solta blocos enormes na água.', 'The Perito Moreno Glacier is a giant wall of ice that drops huge blocks into the lake.'],
      ['animal', '🐧', 'Pinguins-de-magalhães, baleias-francas e o guanaco, primo da lhama.', 'Magellanic penguins, southern right whales and the guanaco, a cousin of the llama.'],
      ['fun', '💡', 'O Aconcágua, na Argentina, é a montanha mais alta das Américas: quase 7 mil metros!', 'Aconcagua, in Argentina, is the highest mountain in the Americas: almost 7,000 metres!']
    ]
  },
  CL: {
    hello: { w: '¡Hola!', l: 'es-CL' },
    clue: { pt: 'comprido e fininho, com o deserto mais seco do mundo', en: 'that is long and thin, with the driest desert in the world' },
    f: [
      ['lang', '🗣️', 'Fala-se espanhol. O povo mapuche fala mapudungun, e na Ilha de Páscoa se fala rapa nui.', 'People speak Spanish. The Mapuche people speak Mapudungun, and Easter Island speaks Rapa Nui.'],
      ['regions', '🗺️', 'É um país comprido: no norte, o Deserto do Atacama; no centro, vales com uvas; no sul, lagos, vulcões e geleiras.', 'A very long country: the Atacama Desert in the north, valleys with vineyards in the centre, and lakes, volcanoes and glaciers in the south.'],
      ['food', '🌽', 'Empanadas de pino, pastel de choclo (de milho) e muitas frutas do mar.', 'Empanadas, pastel de choclo (a corn pie) and lots of seafood.'],
      ['party', '🎉', 'Nas Fiestas Patrias, em setembro, as famílias dançam a cueca, a dança nacional, com lenços na mão.', 'At the Fiestas Patrias in September, families dance the cueca, waving handkerchiefs.'],
      ['place', '🗿', 'Na Ilha de Páscoa ficam os moais, estátuas gigantes de pedra feitas pelo povo rapa nui.', 'Easter Island has the moai, giant stone statues carved by the Rapa Nui people.'],
      ['animal', '🦙', 'Lhamas, alpacas, condores-dos-andes e pinguins vivem no Chile.', 'Llamas, alpacas, Andean condors and penguins live in Chile.'],
      ['fun', '💡', 'O Atacama é tão seco e escuro à noite que tem alguns dos maiores telescópios do mundo para olhar as estrelas.', 'The Atacama is so dry and dark at night that it hosts some of the world’s biggest telescopes.']
    ]
  },
  PE: {
    hello: { w: 'Allillanchu! ¡Hola!', l: 'es-PE' },
    clue: { pt: 'de Machu Picchu, a cidade antiga dos incas', en: 'of Machu Picchu, the ancient Inca city' },
    f: [
      ['lang', '🗣️', 'Fala-se espanhol e também quéchua e aimará, línguas dos povos andinos. Em quéchua, “allillanchu” quer dizer “tudo bem?”.', 'People speak Spanish, and also Quechua and Aymara, languages of the Andes. In Quechua, “allillanchu” means “how are you?”.'],
      ['regions', '🗺️', 'Três regiões: a costa, com deserto e mar; a serra, com as montanhas dos Andes; e a selva, com a Amazônia.', 'Three regions: the coast with desert and sea, the highlands with the Andes, and the jungle with the Amazon.'],
      ['food', '🥔', 'O Peru tem milhares de tipos de batata! E também o ceviche, feito com peixe e limão.', 'Peru has thousands of kinds of potatoes! It also has ceviche, fish with lime.'],
      ['party', '☀️', 'O Inti Raymi é a Festa do Sol, em junho, em Cusco, com roupas coloridas e danças dos incas.', 'Inti Raymi, the Festival of the Sun, happens in June in Cusco, with colourful clothes and Inca dances.'],
      ['place', '🏯', 'Machu Picchu é uma cidade de pedra dos incas, construída no alto de uma montanha.', 'Machu Picchu is an Inca city of stone, built high on a mountain.'],
      ['animal', '🦙', 'Lhamas e alpacas dão lã para roupas quentinhas. O condor voa sobre os Andes.', 'Llamas and alpacas give wool for warm clothes. The condor flies over the Andes.'],
      ['fun', '💡', 'O lago Titicaca, entre Peru e Bolívia, é um dos lagos navegáveis mais altos do mundo, e tem ilhas feitas de junco.', 'Lake Titicaca, shared with Bolivia, is one of the highest navigable lakes, with islands made of reeds.']
    ]
  },
  CO: {
    hello: { w: '¡Hola!', l: 'es-CO' },
    clue: { pt: 'que tem praias em dois oceanos e é famoso pelo café e pelas flores', en: 'with beaches on two oceans, famous for coffee and flowers' },
    f: [
      ['lang', '🗣️', 'Fala-se espanhol e mais de 60 línguas indígenas e afro-colombianas.', 'People speak Spanish and more than 60 Indigenous and Afro-Colombian languages.'],
      ['regions', '🗺️', 'Tem praias no Caribe e no Pacífico, as montanhas dos Andes, planícies chamadas llanos e a Amazônia.', 'It has Caribbean and Pacific beaches, the Andes mountains, the llanos plains and the Amazon.'],
      ['food', '🫓', 'Arepas, umas panquequinhas de milho, e muito café e frutas diferentes.', 'Arepas, round corn cakes, plus lots of coffee and unusual fruits.'],
      ['party', '🎭', 'O Carnaval de Barranquilla tem máscaras, música cumbia e muita dança.', 'The Barranquilla Carnival has masks, cumbia music and lots of dancing.'],
      ['place', '🌈', 'Caño Cristales é um rio que fica colorido de vermelho, amarelo e verde por causa de uma planta aquática.', 'Caño Cristales is a river that turns red, yellow and green because of a water plant.'],
      ['animal', '🦜', 'A Colômbia é um dos países com mais espécies de aves do mundo, como tucanos e beija-flores.', 'Colombia has one of the most bird species of any country, like toucans and hummingbirds.'],
      ['fun', '💡', 'É um dos países que mais exportam flores no mundo.', 'It is one of the biggest flower exporters in the world.']
    ]
  },
  MX: {
    hello: { w: '¡Hola!', l: 'es-MX' },
    clue: { pt: 'das pirâmides maias e do Dia dos Mortos', en: 'of Mayan pyramids and the Day of the Dead' },
    f: [
      ['lang', '🗣️', 'Fala-se espanhol e 68 línguas indígenas, como o náuatle, a língua dos astecas.', 'People speak Spanish and 68 Indigenous languages, like Nahuatl, the language of the Aztecs.'],
      ['regions', '🗺️', 'Tem desertos com cactos no norte, florestas no sul, vulcões no centro e praias no Caribe e no Pacífico.', 'Cactus deserts in the north, forests in the south, volcanoes in the centre and beaches on two seas.'],
      ['food', '🌮', 'Tacos, tortillas de milho, guacamole de abacate e chocolate, que os povos antigos já bebiam.', 'Tacos, corn tortillas, avocado guacamole and chocolate, which ancient peoples already drank.'],
      ['party', '💀', 'No Dia dos Mortos, as famílias lembram com carinho quem já se foi, com flores laranja, velas e caveirinhas de açúcar.', 'On the Day of the Dead, families lovingly remember those who have passed, with orange flowers, candles and sugar skulls.'],
      ['place', '🛕', 'Chichén Itzá é uma pirâmide maia. Nos equinócios, a sombra parece uma serpente descendo a escada!', 'Chichén Itzá is a Mayan pyramid. At the equinox, its shadow looks like a snake sliding down the stairs!'],
      ['animal', '🦋', 'Milhões de borboletas-monarca voam dos Estados Unidos e do Canadá para passar o inverno no México.', 'Millions of monarch butterflies fly from the USA and Canada to spend the winter in Mexico.'],
      ['fun', '💡', 'O milho, o chocolate e o abacate vieram de plantas cultivadas há milhares de anos no México.', 'Corn, chocolate and avocado come from plants first grown thousands of years ago in Mexico.']
    ]
  },
  US: {
    hello: { w: 'Hello!', l: 'en-US' },
    clue: { pt: 'da Estátua da Liberdade e do Grand Canyon', en: 'of the Statue of Liberty and the Grand Canyon' },
    f: [
      ['lang', '🗣️', 'A língua mais falada é o inglês, mas milhões de pessoas também falam espanhol. Há ainda línguas indígenas, como o navajo.', 'English is the most spoken language, but millions also speak Spanish. There are Indigenous languages too, like Navajo.'],
      ['regions', '🗺️', 'São 50 estados: tem neve no Alasca, vulcões no Havaí, desertos no oeste e grandes cidades na costa leste.', 'It has 50 states: snow in Alaska, volcanoes in Hawaii, deserts in the west and big cities on the east coast.'],
      ['food', '🍔', 'Hambúrguer, panquecas com xarope, torta de maçã e pipoca.', 'Hamburgers, pancakes with syrup, apple pie and popcorn.'],
      ['party', '🦃', 'No Dia de Ação de Graças, as famílias se reúnem para agradecer e comer peru. No 4 de julho tem fogos de artifício.', 'On Thanksgiving, families gather to give thanks and eat turkey. On the 4th of July there are fireworks.'],
      ['place', '🗽', 'A Estátua da Liberdade, em Nova York, e o Grand Canyon, um vale gigante cavado por um rio.', 'The Statue of Liberty in New York, and the Grand Canyon, a huge valley carved by a river.'],
      ['animal', '🦅', 'A águia-careca é o símbolo do país. Há também bisões, ursos-pardos e jacarés.', 'The bald eagle is the national symbol. There are also bison, grizzly bears and alligators.'],
      ['fun', '💡', 'Yellowstone foi o primeiro parque nacional do mundo e tem gêiseres que jogam água quente para o alto.', 'Yellowstone was the world’s first national park, with geysers shooting hot water into the air.']
    ]
  },
  CA: {
    hello: { w: 'Hello! Bonjour!', l: 'en-CA' },
    clue: { pt: 'que tem a folha de bordo na bandeira', en: 'with a maple leaf on its flag' },
    f: [
      ['lang', '🗣️', 'O Canadá tem duas línguas oficiais: inglês e francês. Os povos inuítes falam inuktitut.', 'Canada has two official languages, English and French. Inuit people speak Inuktitut.'],
      ['regions', '🗺️', 'É o segundo maior país do mundo: tem as Montanhas Rochosas, florestas enormes, pradarias e o Ártico gelado.', 'It is the second biggest country: the Rocky Mountains, huge forests, prairies and the icy Arctic.'],
      ['food', '🥞', 'Xarope de bordo (maple) nas panquecas e a poutine, batata frita com queijo e molho.', 'Maple syrup on pancakes, and poutine: fries with cheese curds and gravy.'],
      ['party', '🏒', 'O hóquei no gelo é o esporte do coração. No inverno tem festivais com esculturas de neve.', 'Ice hockey is the favourite sport. In winter there are festivals with snow sculptures.'],
      ['place', '🌊', 'As Cataratas do Niágara ficam entre o Canadá e os Estados Unidos.', 'Niagara Falls sits on the border between Canada and the United States.'],
      ['animal', '🦫', 'O castor é o símbolo do país. Também há alces, ursos-polares e orcas.', 'The beaver is the national animal. There are also moose, polar bears and orcas.'],
      ['fun', '💡', 'O Canadá tem mais lagos do que todos os outros países do mundo juntos.', 'Canada has more lakes than all other countries put together.']
    ]
  },
  PT: {
    hello: { w: 'Olá!', l: 'pt-PT' },
    clue: { pt: 'de onde partiram as grandes navegações e onde também se fala português', en: 'where the great sea voyages began, which also speaks Portuguese' },
    f: [
      ['lang', '🗣️', 'Fala-se português, como no Brasil, mas com um sotaque diferente. Lá, ônibus é “autocarro”!', 'People speak Portuguese, like in Brazil, with a different accent. A bus there is an “autocarro”!'],
      ['regions', '🗺️', 'Tem o continente, com praias e serras, e as ilhas dos Açores e da Madeira, no meio do Atlântico.', 'It has the mainland, with beaches and hills, and the islands of the Azores and Madeira in the Atlantic.'],
      ['food', '🥧', 'Pastel de nata, bacalhau e sardinhas assadas.', 'Custard tarts (pastéis de nata), salt cod and grilled sardines.'],
      ['party', '🎶', 'O fado é uma música cheia de saudade. Em junho, nas festas de Santo António, tem sardinha e manjerico.', 'Fado is a song full of longing. In June, the Saint Anthony festivals have sardines and basil pots.'],
      ['place', '🏰', 'A Torre de Belém, em Lisboa, de onde partiam os navegadores há mais de 500 anos.', 'The Belém Tower in Lisbon, where sailors set off more than 500 years ago.'],
      ['animal', '🐓', 'O Galo de Barcelos é um símbolo colorido do país. Na costa vivem golfinhos.', 'The colourful Rooster of Barcelos is a national symbol. Dolphins swim along the coast.'],
      ['fun', '💡', 'Os portugueses chegaram ao Brasil em 1500, e por isso falamos português.', 'The Portuguese reached Brazil in 1500, which is why Brazilians speak Portuguese.']
    ]
  },
  ES: {
    hello: { w: '¡Hola!', l: 'es-ES' },
    clue: { pt: 'do flamenco e da paella, vizinho de Portugal', en: 'of flamenco and paella, a neighbour of Portugal' },
    f: [
      ['lang', '🗣️', 'Fala-se espanhol, também chamado castelhano. Algumas regiões falam catalão, galego e basco.', 'People speak Spanish, also called Castilian. Some regions speak Catalan, Galician and Basque.'],
      ['regions', '🗺️', 'São 17 comunidades autônomas, como a Andaluzia, a Catalunha e as Ilhas Canárias.', 'It has 17 autonomous communities, like Andalusia, Catalonia and the Canary Islands.'],
      ['food', '🥘', 'A paella é um arroz amarelinho com frutos do mar. Tem também tortilla de batata e churros.', 'Paella is yellow rice with seafood. There is also potato omelette and churros.'],
      ['party', '💃', 'O flamenco tem palmas, violão e sapateado. Na festa de La Tomatina, as pessoas brincam de guerra de tomates!', 'Flamenco has clapping, guitar and stamping feet. At La Tomatina, people have a giant tomato fight!'],
      ['place', '⛪', 'A Sagrada Família, em Barcelona, é uma igreja que está sendo construída há mais de 140 anos.', 'The Sagrada Família in Barcelona is a church that has been under construction for over 140 years.'],
      ['animal', '🐐', 'O lince-ibérico é um dos felinos mais raros do mundo e vive na Espanha e em Portugal.', 'The Iberian lynx, one of the rarest wild cats, lives in Spain and Portugal.'],
      ['fun', '💡', 'O espanhol é uma das línguas mais faladas do mundo, em mais de 20 países.', 'Spanish is one of the most spoken languages, official in more than 20 countries.']
    ]
  },
  FR: {
    hello: { w: 'Bonjour!', l: 'fr-FR' },
    clue: { pt: 'onde fica a Torre Eiffel', en: 'where the Eiffel Tower stands' },
    f: [
      ['lang', '🗣️', 'Fala-se francês, que também é falado no Canadá, na Bélgica, na Suíça e em muitos países da África.', 'People speak French, which is also spoken in Canada, Belgium, Switzerland and many African countries.'],
      ['regions', '🗺️', 'Tem os Alpes com neve, praias no sul, castelos no vale do Loire e regiões do outro lado do mar, como a Guiana Francesa, vizinha do Brasil.', 'It has the snowy Alps, southern beaches, castles in the Loire Valley and overseas regions like French Guiana, next to Brazil.'],
      ['food', '🥐', 'Croissant, baguete, crepes e mais de mil tipos de queijo.', 'Croissants, baguettes, crêpes and more than a thousand kinds of cheese.'],
      ['party', '🎆', 'No dia 14 de julho, a Festa Nacional tem desfile e fogos perto da Torre Eiffel.', 'On July 14th, the national day has a parade and fireworks near the Eiffel Tower.'],
      ['place', '🗼', 'A Torre Eiffel, em Paris, tem 330 metros e mais de 1.600 degraus.', 'The Eiffel Tower in Paris is 330 metres tall with more than 1,600 steps.'],
      ['animal', '🐓', 'O galo é um símbolo da França. Nos Alpes vivem marmotas e camurças.', 'The rooster is a symbol of France. Marmots and chamois live in the Alps.'],
      ['fun', '💡', 'O Museu do Louvre, onde está a Mona Lisa, é um dos museus mais visitados do mundo.', 'The Louvre, home of the Mona Lisa, is one of the most visited museums in the world.']
    ]
  },
  IT: {
    hello: { w: 'Ciao!', l: 'it-IT' },
    clue: { pt: 'que tem formato de bota e onde nasceram a pizza e o macarrão', en: 'shaped like a boot, home of pizza and pasta' },
    f: [
      ['lang', '🗣️', 'Fala-se italiano. “Ciao” serve para dizer oi e tchau!', 'People speak Italian. “Ciao” means both hello and goodbye!'],
      ['regions', '🗺️', 'São 20 regiões. O mapa parece uma bota chutando a ilha da Sicília. Ao norte ficam os Alpes.', 'It has 20 regions. The map looks like a boot kicking the island of Sicily. The Alps are in the north.'],
      ['food', '🍕', 'Pizza, macarrão, lasanha e gelato, o sorvete italiano.', 'Pizza, pasta, lasagne and gelato, Italian ice cream.'],
      ['party', '🎭', 'No Carnaval de Veneza, as pessoas usam máscaras e fantasias elegantes.', 'At the Venice Carnival, people wear masks and fancy costumes.'],
      ['place', '🏛️', 'O Coliseu, em Roma, tem quase 2 mil anos. Veneza é uma cidade onde as ruas são canais e se anda de barco.', 'The Colosseum in Rome is almost 2,000 years old. Venice is a city where the streets are canals.'],
      ['animal', '🐺', 'O lobo é um símbolo de Roma. Nos Apeninos ainda vivem lobos e ursos.', 'The wolf is a symbol of Rome. Wolves and bears still live in the Apennine mountains.'],
      ['fun', '💡', 'Dentro de Roma existe outro país inteiro: o Vaticano, o menor país do mundo.', 'Inside Rome there is a whole other country: Vatican City, the smallest country in the world.']
    ]
  },
  DE: {
    hello: { w: 'Hallo!', l: 'de-DE' },
    clue: { pt: 'dos castelos de conto de fadas e dos irmãos Grimm', en: 'of fairy-tale castles and the Brothers Grimm' },
    f: [
      ['lang', '🗣️', 'Fala-se alemão. As palavras podem ser enormes, porque o alemão junta várias palavras numa só!', 'People speak German. Words can be huge, because German glues words together!'],
      ['regions', '🗺️', 'São 16 estados. Ao norte, o mar; ao sul, os Alpes e a Floresta Negra; no meio, o rio Reno com castelos.', 'It has 16 states: the sea in the north, the Alps and the Black Forest in the south, and the Rhine river with castles.'],
      ['food', '🥨', 'Pretzels, salsichas, pão escuro e a torta Floresta Negra, de chocolate e cereja.', 'Pretzels, sausages, dark bread and Black Forest cake with chocolate and cherries.'],
      ['party', '🎄', 'Os mercados de Natal têm luzes, enfeites de madeira e biscoitos de gengibre.', 'Christmas markets have lights, wooden ornaments and gingerbread.'],
      ['place', '🏰', 'O castelo de Neuschwanstein parece de conto de fadas e inspirou castelos de filmes.', 'Neuschwanstein Castle looks like a fairy tale and inspired castles in films.'],
      ['animal', '🦔', 'Ouriços, cegonhas e javalis vivem nos campos e florestas.', 'Hedgehogs, storks and wild boars live in the fields and forests.'],
      ['fun', '💡', 'Os irmãos Grimm, que escreveram Branca de Neve e Chapeuzinho Vermelho, eram alemães.', 'The Brothers Grimm, who wrote Snow White and Little Red Riding Hood, were German.']
    ]
  },
  GB: {
    hello: { w: 'Hello!', l: 'en-GB' },
    clue: { pt: 'formado por Inglaterra, Escócia, País de Gales e Irlanda do Norte', en: 'made of England, Scotland, Wales and Northern Ireland' },
    f: [
      ['lang', '🗣️', 'Fala-se inglês. No País de Gales também se fala galês, e na Escócia, o gaélico.', 'People speak English. Wales also speaks Welsh, and Scotland has Scottish Gaelic.'],
      ['regions', '🗺️', 'O Reino Unido tem 4 nações: Inglaterra, Escócia, País de Gales e Irlanda do Norte.', 'The United Kingdom has 4 nations: England, Scotland, Wales and Northern Ireland.'],
      ['food', '🫖', 'O chá da tarde com bolinhos (scones), e o fish and chips, peixe empanado com batata frita.', 'Afternoon tea with scones, and fish and chips.'],
      ['party', '🎶', 'Na Escócia, músicos tocam gaita de foles e usam saias xadrez chamadas kilts.', 'In Scotland, musicians play bagpipes and wear tartan kilts.'],
      ['place', '🕰️', 'O Big Ben é o sino da torre do relógio em Londres. Stonehenge é um círculo de pedras com mais de 4 mil anos.', 'Big Ben is the bell in London’s clock tower. Stonehenge is a stone circle over 4,000 years old.'],
      ['animal', '🦊', 'Raposas, texugos, esquilos-vermelhos e o papagaio-do-mar (puffin) nas ilhas.', 'Foxes, badgers, red squirrels and puffins on the islands.'],
      ['fun', '💡', 'O futebol moderno ganhou suas regras na Inglaterra, em 1863.', 'Modern football got its rules in England in 1863.']
    ]
  },
  GR: {
    hello: { w: 'Yia sou! Γεια σου!', l: 'el-GR' },
    clue: { pt: 'onde nasceram os Jogos Olímpicos', en: 'where the Olympic Games began' },
    f: [
      ['lang', '🗣️', 'Fala-se grego, com um alfabeto próprio. As letras alfa e beta deram nome ao “alfabeto”!', 'People speak Greek, with its own alphabet. The letters alpha and beta gave us the word “alphabet”!'],
      ['regions', '🗺️', 'Tem montanhas no continente e milhares de ilhas, como Creta e Santorini.', 'It has mountains on the mainland and thousands of islands, like Crete and Santorini.'],
      ['food', '🫒', 'Azeitonas, queijo feta, iogurte com mel e o souvlaki, um espetinho.', 'Olives, feta cheese, yoghurt with honey and souvlaki skewers.'],
      ['party', '🏅', 'Os primeiros Jogos Olímpicos aconteceram em Olímpia, há mais de 2.700 anos.', 'The first Olympic Games were held in Olympia more than 2,700 years ago.'],
      ['place', '🏛️', 'O Partenon, em Atenas, é um templo de mármore no alto da Acrópole.', 'The Parthenon in Athens is a marble temple on top of the Acropolis.'],
      ['animal', '🐢', 'A tartaruga-cabeçuda põe ovos nas praias gregas. Golfinhos nadam no mar Egeu.', 'Loggerhead turtles lay eggs on Greek beaches. Dolphins swim in the Aegean Sea.'],
      ['fun', '💡', 'Muitas histórias de deuses e heróis, como Hércules, vêm da mitologia grega.', 'Many stories of gods and heroes, like Hercules, come from Greek mythology.']
    ]
  },
  NO: {
    hello: { w: 'Hei!', l: 'nb-NO' },
    clue: { pt: 'dos fiordes e da aurora boreal', en: 'of fjords and the northern lights' },
    f: [
      ['lang', '🗣️', 'Fala-se norueguês. No norte, o povo sámi fala as línguas sámi.', 'People speak Norwegian. In the north, the Sámi people speak Sámi languages.'],
      ['regions', '🗺️', 'O litoral tem fiordes: braços de mar entre montanhas altas. No norte, no verão, o sol quase não se põe!', 'The coast has fjords, arms of sea between tall mountains. In the far north, the summer sun barely sets!'],
      ['food', '🐟', 'Salmão, bacalhau e waffles em formato de coração.', 'Salmon, cod and heart-shaped waffles.'],
      ['party', '🇳🇴', 'No 17 de maio, Dia da Constituição, as crianças desfilam com bandeirinhas.', 'On May 17th, Constitution Day, children march in parades with little flags.'],
      ['place', '🌌', 'Em Tromsø dá para ver a aurora boreal, luzes verdes que dançam no céu.', 'In Tromsø you can see the northern lights, green lights dancing in the sky.'],
      ['animal', '🦌', 'Renas, alces, baleias e ursos-polares no arquipélago de Svalbard.', 'Reindeer, moose, whales and polar bears on the Svalbard islands.'],
      ['fun', '💡', 'Os vikings viviam aqui há mais de mil anos e navegavam em barcos compridos.', 'Vikings lived here over a thousand years ago and sailed in longships.']
    ]
  },
  IS: {
    hello: { w: 'Halló!', l: 'is-IS' },
    clue: { pt: 'que é uma ilha de gelo e fogo, cheia de vulcões e gêiseres', en: 'that is an island of ice and fire, full of volcanoes and geysers' },
    f: [
      ['lang', '🗣️', 'Fala-se islandês, uma língua que mudou pouco desde a época dos vikings.', 'People speak Icelandic, which has changed little since Viking times.'],
      ['regions', '🗺️', 'É uma ilha com geleiras, vulcões ativos, campos de lava e fontes de água quente.', 'An island with glaciers, active volcanoes, lava fields and hot springs.'],
      ['food', '🍦', 'Skyr, um iogurte grosso, peixe e pão assado no calor da terra.', 'Skyr, a thick yoghurt, fish, and bread baked with the heat of the ground.'],
      ['party', '🎅', 'No Natal, em vez de um Papai Noel, aparecem 13 “Rapazes do Natal” brincalhões, um por noite.', 'At Christmas, instead of one Santa, 13 playful “Yule Lads” visit, one each night.'],
      ['place', '♨️', 'O gêiser Strokkur joga água fervendo para o alto a cada poucos minutos.', 'The Strokkur geyser shoots boiling water into the air every few minutes.'],
      ['animal', '🐦', 'Milhões de papagaios-do-mar (puffins) fazem ninhos nos penhascos.', 'Millions of puffins nest on the cliffs.'],
      ['fun', '💡', 'Quase toda a energia vem de rios e do calor dos vulcões, sem queimar carvão.', 'Almost all its energy comes from rivers and volcanic heat, not from burning coal.']
    ]
  },
  RU: {
    hello: { w: 'Privet! Привет!', l: 'ru-RU' },
    clue: { pt: 'que é o maior país do mundo', en: 'that is the biggest country in the world' },
    f: [
      ['lang', '🗣️', 'Fala-se russo, escrito com o alfabeto cirílico. Também há mais de 100 outras línguas no país.', 'People speak Russian, written in the Cyrillic alphabet. More than 100 other languages are spoken there too.'],
      ['regions', '🗺️', 'Fica na Europa e na Ásia. A Sibéria tem florestas enormes de pinheiros chamadas taiga.', 'It lies in both Europe and Asia. Siberia has huge pine forests called the taiga.'],
      ['food', '🥣', 'Borscht, uma sopa vermelha de beterraba, e blinis, panquequinhas finas.', 'Borscht, a red beetroot soup, and blini, thin pancakes.'],
      ['party', '🪆', 'As matrioscas são bonecas de madeira que guardam outras bonecas menores dentro.', 'Matryoshkas are wooden dolls with smaller dolls hidden inside.'],
      ['place', '⛪', 'A Catedral de São Basílio, em Moscou, tem cúpulas coloridas que parecem sorvetes.', 'Saint Basil’s Cathedral in Moscow has colourful domes that look like ice cream.'],
      ['animal', '🐯', 'O tigre-siberiano é o maior felino do mundo. Também há ursos-pardos.', 'The Siberian tiger is the biggest cat in the world. There are brown bears too.'],
      ['fun', '💡', 'A Rússia é tão grande que tem 11 fusos horários: quando é dia de um lado, é noite do outro.', 'Russia is so wide it has 11 time zones: it can be day on one side and night on the other.']
    ]
  },
  TR: {
    hello: { w: 'Merhaba!', l: 'tr-TR' },
    clue: { pt: 'que fica metade na Europa e metade na Ásia, com balões na Capadócia', en: 'that sits in Europe and Asia, with hot-air balloons in Cappadocia' },
    f: [
      ['lang', '🗣️', 'Fala-se turco. Em algumas regiões também se fala curdo.', 'People speak Turkish. Some regions also speak Kurdish.'],
      ['regions', '🗺️', 'A cidade de Istambul fica dos dois lados de um estreito: um lado é Europa, o outro é Ásia.', 'Istanbul sits on both sides of a strait: one side is Europe, the other is Asia.'],
      ['food', '🍬', 'Kebab, pão pita e as delícias turcas, docinhos macios com açúcar.', 'Kebab, flatbread and Turkish delight, soft sugary sweets.'],
      ['party', '🎈', 'Na Capadócia, centenas de balões sobem juntos ao amanhecer, sobre rochas em forma de chaminé.', 'In Cappadocia, hundreds of hot-air balloons rise at sunrise over chimney-shaped rocks.'],
      ['place', '🕌', 'A Hagia Sophia, em Istambul, tem quase 1.500 anos e uma cúpula gigante.', 'Hagia Sophia in Istanbul is almost 1,500 years old, with a giant dome.'],
      ['animal', '🐈', 'Istambul é famosa pelos gatos de rua, que os moradores alimentam e cuidam.', 'Istanbul is famous for its street cats, fed and cared for by the locals.'],
      ['fun', '💡', 'A tulipa, flor famosa da Holanda, chegou à Europa vinda da Turquia.', 'The tulip, famous in the Netherlands, came to Europe from Turkey.']
    ]
  },
  EG: {
    hello: { w: 'Marhaba! مرحبا', l: 'ar-EG' },
    clue: { pt: 'das pirâmides e do rio Nilo', en: 'of the pyramids and the river Nile' },
    f: [
      ['lang', '🗣️', 'Fala-se árabe, escrito da direita para a esquerda. Os antigos egípcios escreviam com hieróglifos, desenhos que eram letras.', 'People speak Arabic, written right to left. Ancient Egyptians wrote with hieroglyphs, pictures used as letters.'],
      ['regions', '🗺️', 'Quase todo o país é deserto. As pessoas vivem perto do rio Nilo, que deixa a terra verde nas margens.', 'Most of the country is desert. People live near the Nile, which keeps its banks green.'],
      ['food', '🧆', 'Falafel (ali chamado taameya), feito de fava, e o koshari, com arroz, lentilha e macarrão.', 'Falafel (called ta’ameya there), made with fava beans, and koshari with rice, lentils and pasta.'],
      ['party', '🏮', 'No mês do Ramadã, as ruas ganham lanternas coloridas chamadas fanous.', 'During Ramadan, streets are decorated with colourful lanterns called fanous.'],
      ['place', '🔺', 'As Pirâmides de Gizé têm mais de 4.500 anos. A Esfinge, com corpo de leão, fica perto delas.', 'The Pyramids of Giza are over 4,500 years old. The Sphinx, with a lion’s body, guards them.'],
      ['animal', '🐪', 'Dromedários atravessam o deserto. No Nilo vivem crocodilos.', 'Dromedary camels cross the desert. Crocodiles live in the Nile.'],
      ['fun', '💡', 'O Nilo é um dos rios mais longos do mundo, com mais de 6.600 km.', 'The Nile is one of the longest rivers in the world, over 6,600 km long.']
    ]
  },
  MA: {
    hello: { w: 'Salam! Azul!', l: 'ar-MA' },
    clue: { pt: 'das cidades azuis e dos mercados coloridos, no norte da África', en: 'with blue towns and colourful markets in North Africa' },
    f: [
      ['lang', '🗣️', 'Fala-se árabe e tamazight, a língua dos povos amazigh (berberes). “Azul” quer dizer “olá” em tamazight!', 'People speak Arabic and Tamazight, the language of the Amazigh people. “Azul” means “hello” in Tamazight!'],
      ['regions', '🗺️', 'Tem praias no Atlântico e no Mediterrâneo, as Montanhas Atlas com neve e o começo do Deserto do Saara.', 'It has Atlantic and Mediterranean beaches, the snowy Atlas Mountains and the edge of the Sahara.'],
      ['food', '🍲', 'O tajine é um ensopado cozido numa panela de barro em forma de cone. E chá de hortelã bem doce.', 'Tagine is a stew cooked in a cone-shaped clay pot. People drink sweet mint tea.'],
      ['party', '🎨', 'Os mercados, chamados souks, têm tapetes, lanternas e temperos de todas as cores.', 'Markets called souks are full of rugs, lanterns and spices of every colour.'],
      ['place', '💙', 'Chefchaouen é uma cidade nas montanhas onde as casas são pintadas de azul.', 'Chefchaouen is a mountain town where the houses are painted blue.'],
      ['animal', '🐒', 'O macaco-de-gibraltar vive nas florestas de cedro das Montanhas Atlas.', 'Barbary macaques live in the cedar forests of the Atlas Mountains.'],
      ['fun', '💡', 'A Universidade de Al Quaraouiyine, em Fez, existe há mais de mil anos e é uma das mais antigas do mundo.', 'The University of al-Qarawiyyin in Fez is over a thousand years old, one of the oldest in the world.']
    ]
  },
  NG: {
    hello: { w: 'Bawo! Sannu!', l: 'en-NG' },
    clue: { pt: 'que é o país com mais pessoas da África', en: 'that has the most people in Africa' },
    f: [
      ['lang', '🗣️', 'A língua oficial é o inglês, mas há mais de 500 línguas! As maiores são hauçá, iorubá e igbo.', 'The official language is English, but there are more than 500 languages! The biggest are Hausa, Yoruba and Igbo.'],
      ['regions', '🗺️', 'O sul tem florestas e o grande rio Níger chegando ao mar; o norte tem savanas secas.', 'The south has forests and the great Niger river reaching the sea; the north has dry savannahs.'],
      ['food', '🍚', 'O arroz jollof, vermelhinho de tomate e pimenta, e banana-da-terra frita.', 'Jollof rice, red with tomato and pepper, and fried plantain.'],
      ['party', '🥁', 'Os tambores falantes imitam o som das palavras em iorubá. Muitos costumes iorubás chegaram ao Brasil, na Bahia.', 'Talking drums copy the sound of Yoruba words. Many Yoruba traditions also reached Bahia, in Brazil.'],
      ['place', '🪨', 'A Pedra Zuma é uma rocha gigante perto da capital, Abuja.', 'Zuma Rock is a giant rock near the capital, Abuja.'],
      ['animal', '🦍', 'O gorila-do-cross-river, muito raro, vive nas florestas da fronteira.', 'The rare Cross River gorilla lives in the border forests.'],
      ['fun', '💡', 'Nollywood, o cinema da Nigéria, é um dos que mais fazem filmes no mundo.', 'Nollywood, Nigeria’s film industry, makes more films than almost any other.']
    ]
  },
  KE: {
    hello: { w: 'Jambo!', l: 'sw-KE' },
    clue: { pt: 'dos safáris e da grande migração dos gnus', en: 'of safaris and the great wildebeest migration' },
    f: [
      ['lang', '🗣️', 'Fala-se suaíli e inglês. “Hakuna matata” quer dizer “sem problemas” em suaíli!', 'People speak Swahili and English. “Hakuna matata” means “no worries” in Swahili!'],
      ['regions', '🗺️', 'Tem savanas, o monte Quênia com neve, o lago Vitória e praias no Oceano Índico.', 'It has savannahs, snowy Mount Kenya, Lake Victoria and beaches on the Indian Ocean.'],
      ['food', '🌽', 'Ugali, uma massa de milho, e nyama choma, carne assada.', 'Ugali, a maize dough, and nyama choma, grilled meat.'],
      ['party', '📿', 'O povo maasai é famoso pelos colares de miçangas coloridas e pela dança dos pulos.', 'The Maasai people are known for colourful beaded jewellery and their jumping dance.'],
      ['place', '🦁', 'Na reserva Maasai Mara, milhões de gnus e zebras atravessam rios todos os anos.', 'In the Maasai Mara, millions of wildebeest and zebras cross rivers every year.'],
      ['animal', '🦒', 'Leões, elefantes, girafas, rinocerontes e guepardos vivem nos parques.', 'Lions, elephants, giraffes, rhinos and cheetahs live in the parks.'],
      ['fun', '💡', 'O Quênia tem alguns dos corredores de longa distância mais rápidos do mundo.', 'Kenya has some of the fastest long-distance runners in the world.']
    ]
  },
  ZA: {
    hello: { w: 'Sawubona! Hello!', l: 'en-ZA' },
    clue: { pt: 'que fica bem no sul da África e tem 12 línguas oficiais', en: 'at the southern tip of Africa, with 12 official languages' },
    f: [
      ['lang', '🗣️', 'São 12 línguas oficiais, como zulu, xhosa, africâner, inglês e a língua de sinais. “Sawubona” é olá em zulu.', 'It has 12 official languages, like Zulu, Xhosa, Afrikaans, English and sign language. “Sawubona” is hello in Zulu.'],
      ['regions', '🗺️', 'Tem a Montanha da Mesa, savanas com animais, desertos e dois oceanos que se encontram: Atlântico e Índico.', 'It has Table Mountain, savannahs, deserts, and two oceans meeting: the Atlantic and the Indian.'],
      ['food', '🍖', 'O braai é o churrasco sul-africano. O bobotie é um assado com carne temperada e ovo.', 'Braai is South African barbecue. Bobotie is a spiced meat bake with egg on top.'],
      ['party', '🌈', 'É chamada de “Nação Arco-íris” por causa das muitas culturas que vivem juntas.', 'It is called the “Rainbow Nation” because of its many cultures living together.'],
      ['place', '⛰️', 'A Montanha da Mesa, na Cidade do Cabo, é reta no topo, como uma mesa.', 'Table Mountain in Cape Town is flat on top, like a table.'],
      ['animal', '🐧', 'Pinguins-africanos vivem na praia! No Parque Kruger há leões, elefantes e búfalos.', 'African penguins live on the beach! Kruger Park has lions, elephants and buffalo.'],
      ['fun', '💡', 'Nelson Mandela lutou pela igualdade e se tornou presidente em 1994.', 'Nelson Mandela fought for equality and became president in 1994.']
    ]
  },
  AO: {
    hello: { w: 'Olá!', l: 'pt-PT' },
    clue: { pt: 'na África, onde se fala português e se dança semba', en: 'in Africa, where people speak Portuguese and dance semba' },
    f: [
      ['lang', '🗣️', 'A língua oficial é o português. Também se falam umbundu, kimbundu e kikongo.', 'The official language is Portuguese. People also speak Umbundu, Kimbundu and Kikongo.'],
      ['regions', '🗺️', 'Tem praias no Atlântico, planaltos e o Deserto do Namibe, com a planta welwitschia, que vive mais de mil anos.', 'It has Atlantic beaches, highlands and the Namib Desert, home of the welwitschia plant that lives over a thousand years.'],
      ['food', '🥣', 'O funge, uma papa de mandioca ou milho, com moamba de galinha.', 'Funje, a cassava or maize porridge, served with chicken moamba stew.'],
      ['party', '💃', 'O semba e o kizomba são músicas e danças angolanas que o mundo todo dança.', 'Semba and kizomba are Angolan music and dances enjoyed around the world.'],
      ['place', '🌊', 'As Quedas de Kalandula estão entre as maiores cachoeiras da África.', 'Kalandula Falls are among the biggest waterfalls in Africa.'],
      ['animal', '🦌', 'A palanca-negra-gigante, um antílope de chifres enormes, é o símbolo do país.', 'The giant sable antelope, with huge curved horns, is the national symbol.'],
      ['fun', '💡', 'Muitas palavras do português do Brasil vêm de línguas de Angola, como “caçula”, “moleque” e “cafuné”.', 'Many Brazilian Portuguese words come from Angolan languages, like “caçula” and “cafuné”.']
    ]
  },
  MZ: {
    hello: { w: 'Olá!', l: 'pt-PT' },
    clue: { pt: 'no leste da África, com praias no Oceano Índico, onde se fala português', en: 'in East Africa, with Indian Ocean beaches, where people speak Portuguese' },
    f: [
      ['lang', '🗣️', 'A língua oficial é o português. Também se fala macua, changana e muitas outras línguas bantu.', 'The official language is Portuguese. People also speak Makhuwa, Changana and many other Bantu languages.'],
      ['regions', '🗺️', 'Tem um litoral enorme no Oceano Índico, com ilhas, recifes de coral e o grande rio Zambeze.', 'It has a long Indian Ocean coast, with islands, coral reefs and the great Zambezi river.'],
      ['food', '🥥', 'Matapa, feita com folhas de mandioca, amendoim e leite de coco, e camarão grelhado.', 'Matapa, made with cassava leaves, peanuts and coconut milk, and grilled prawns.'],
      ['party', '🪘', 'A timbila é uma música tocada com xilofones de madeira, feita pelo povo chope.', 'Timbila is music played on wooden xylophones by the Chopi people.'],
      ['place', '🏝️', 'A Ilha de Moçambique tem casas antigas e deu nome ao país.', 'Mozambique Island has old buildings and gave the country its name.'],
      ['animal', '🐋', 'Baleias-jubarte e dugongos, os “bois-marinhos”, nadam nas suas águas.', 'Humpback whales and dugongs, “sea cows”, swim in its waters.'],
      ['fun', '💡', 'A capulana é um tecido colorido usado como roupa, para carregar bebês e até como presente.', 'The capulana is a colourful cloth worn as clothing, used to carry babies and given as a gift.']
    ]
  },
  IN: {
    hello: { w: 'Namaste! नमस्ते', l: 'hi-IN' },
    clue: { pt: 'do Taj Mahal e da festa das cores', en: 'of the Taj Mahal and the festival of colours' },
    f: [
      ['lang', '🗣️', 'O hindi e o inglês são muito usados, e o país tem 22 línguas oficiais, como bengali, tâmil e telugo.', 'Hindi and English are widely used, and there are 22 official languages, like Bengali, Tamil and Telugu.'],
      ['regions', '🗺️', 'Ao norte, o Himalaia, as montanhas mais altas do mundo; no meio, o rio Ganges; ao sul, praias e coqueiros.', 'In the north, the Himalayas, the highest mountains; in the middle, the Ganges river; in the south, beaches and palm trees.'],
      ['food', '🍛', 'Curry com temperos, arroz, pão naan e lentilhas. Muita gente lá não come carne.', 'Spicy curry, rice, naan bread and lentils. Many people there are vegetarian.'],
      ['party', '🎨', 'No Holi, a festa das cores, as pessoas jogam pó colorido umas nas outras. No Diwali, acendem lamparinas.', 'At Holi, the festival of colours, people throw coloured powder. At Diwali, they light little lamps.'],
      ['place', '🕌', 'O Taj Mahal é um palácio de mármore branco construído por amor.', 'The Taj Mahal is a white marble monument built out of love.'],
      ['animal', '🐘', 'O tigre-de-bengala, o elefante-asiático e o pavão, que é a ave nacional.', 'The Bengal tiger, the Asian elephant and the peacock, the national bird.'],
      ['fun', '💡', 'O xadrez nasceu na Índia, há mais de 1.400 anos.', 'Chess was born in India more than 1,400 years ago.']
    ]
  },
  CN: {
    hello: { w: 'Nǐ hǎo! 你好', l: 'zh-CN' },
    clue: { pt: 'da Grande Muralha e dos pandas', en: 'of the Great Wall and the pandas' },
    f: [
      ['lang', '🗣️', 'Fala-se mandarim, escrito com milhares de caracteres: cada um é uma palavra ou um pedaço de palavra.', 'People speak Mandarin, written with thousands of characters: each one is a word or part of a word.'],
      ['regions', '🗺️', 'Tem o deserto de Gobi, o planalto do Tibete, rios enormes como o Yangtzé e cidades gigantes.', 'It has the Gobi Desert, the Tibetan Plateau, huge rivers like the Yangtze and giant cities.'],
      ['food', '🥟', 'Bolinhos cozidos no vapor (dumplings), arroz, macarrão e comida feita com pauzinhos.', 'Steamed dumplings, rice, noodles, all eaten with chopsticks.'],
      ['party', '🧧', 'No Ano Novo Chinês tem dança do dragão, lanternas vermelhas e envelopes vermelhos de presente.', 'Chinese New Year has dragon dances, red lanterns and red envelopes as gifts.'],
      ['place', '🧱', 'A Grande Muralha tem milhares de quilômetros e foi construída durante séculos.', 'The Great Wall is thousands of kilometres long and was built over centuries.'],
      ['animal', '🐼', 'O panda-gigante come bambu quase o dia inteiro e vive nas montanhas.', 'The giant panda eats bamboo almost all day and lives in the mountains.'],
      ['fun', '💡', 'O papel, a bússola e os fogos de artifício foram inventados na China.', 'Paper, the compass and fireworks were invented in China.']
    ]
  },
  JP: {
    hello: { w: 'Konnichiwa! こんにちは', l: 'ja-JP' },
    clue: { pt: 'das cerejeiras e do Monte Fuji', en: 'of cherry blossoms and Mount Fuji' },
    f: [
      ['lang', '🗣️', 'Fala-se japonês, escrito com três tipos de letras: hiragana, katakana e kanji.', 'People speak Japanese, written with three scripts: hiragana, katakana and kanji.'],
      ['regions', '🗺️', 'São milhares de ilhas. As quatro maiores são Hokkaido, Honshu, Shikoku e Kyushu.', 'It is made of thousands of islands. The four biggest are Hokkaido, Honshu, Shikoku and Kyushu.'],
      ['food', '🍣', 'Sushi, lámen, arroz e onigiri, um bolinho de arroz em forma de triângulo.', 'Sushi, ramen, rice and onigiri, triangle-shaped rice balls.'],
      ['party', '🌸', 'No hanami, as famílias fazem piquenique embaixo das cerejeiras floridas na primavera.', 'At hanami, families picnic under the blooming cherry trees in spring.'],
      ['place', '🗻', 'O Monte Fuji é um vulcão com o topo nevado e é o ponto mais alto do Japão.', 'Mount Fuji is a snow-capped volcano and the highest point in Japan.'],
      ['animal', '🐒', 'Os macacos-da-neve se aquecem em fontes de água quente no inverno.', 'Snow monkeys warm up in hot springs in winter.'],
      ['fun', '💡', 'O Brasil tem a maior comunidade de descendentes de japoneses fora do Japão.', 'Brazil has the largest Japanese-descended community outside Japan.']
    ]
  },
  KR: {
    hello: { w: 'Annyeonghaseyo! 안녕하세요', l: 'ko-KR' },
    clue: { pt: 'do alfabeto hangul e do kimchi', en: 'of the Hangul alphabet and kimchi' },
    f: [
      ['lang', '🗣️', 'Fala-se coreano, escrito com o hangul, um alfabeto criado de propósito para ser fácil de aprender.', 'People speak Korean, written in Hangul, an alphabet designed to be easy to learn.'],
      ['regions', '🗺️', 'Fica numa península cheia de montanhas, com mais de 3 mil ilhas em volta, como Jeju.', 'It is on a mountainous peninsula, with over 3,000 islands around it, like Jeju.'],
      ['food', '🥬', 'Kimchi (repolho fermentado e apimentado), bibimbap e churrasco coreano.', 'Kimchi (spicy fermented cabbage), bibimbap and Korean barbecue.'],
      ['party', '🎎', 'No Chuseok, a festa da colheita, as famílias vestem o hanbok, uma roupa tradicional colorida.', 'At Chuseok, the harvest festival, families wear the colourful hanbok.'],
      ['place', '🏯', 'O palácio Gyeongbokgung, em Seul, tem a troca da guarda com roupas antigas.', 'Gyeongbokgung Palace in Seoul has a changing of the guard in old-style costumes.'],
      ['animal', '🐅', 'O tigre é um animal muito presente nas histórias coreanas.', 'The tiger appears in many Korean folk tales.'],
      ['fun', '💡', 'O taekwondo, uma arte marcial olímpica, nasceu na Coreia.', 'Taekwondo, an Olympic martial art, comes from Korea.']
    ]
  },
  TH: {
    hello: { w: 'Sawasdee! สวัสดี', l: 'th-TH' },
    clue: { pt: 'dos templos dourados e dos elefantes, no sudeste da Ásia', en: 'of golden temples and elephants in Southeast Asia' },
    f: [
      ['lang', '🗣️', 'Fala-se tailandês. Para cumprimentar, junta-se as mãos na frente do peito e se inclina a cabeça: é o wai.', 'People speak Thai. To greet, they put their palms together and bow slightly: the wai.'],
      ['regions', '🗺️', 'Tem montanhas no norte, arrozais no centro e praias com ilhas no sul.', 'It has mountains in the north, rice fields in the middle and beaches and islands in the south.'],
      ['food', '🍜', 'Pad thai, um macarrão frito, arroz com manga e curry de coco.', 'Pad thai fried noodles, mango sticky rice and coconut curry.'],
      ['party', '💦', 'No Songkran, o Ano Novo tailandês, as pessoas fazem guerra de água nas ruas!', 'At Songkran, Thai New Year, people have water fights in the streets!'],
      ['place', '🛕', 'Os templos de Bangkok têm telhados dourados e um Buda reclinado de 46 metros.', 'Bangkok’s temples have golden roofs and a reclining Buddha 46 metres long.'],
      ['animal', '🐘', 'O elefante é o animal nacional da Tailândia.', 'The elephant is the national animal of Thailand.'],
      ['fun', '💡', 'Os mercados flutuantes vendem frutas e comida de cima de barquinhos.', 'Floating markets sell fruit and food from little boats.']
    ]
  },
  ID: {
    hello: { w: 'Halo! Selamat pagi!', l: 'id-ID' },
    clue: { pt: 'que tem mais de 17 mil ilhas e o dragão-de-komodo', en: 'with more than 17,000 islands and the Komodo dragon' },
    f: [
      ['lang', '🗣️', 'Fala-se indonésio, e ainda mais de 700 línguas locais, como o javanês.', 'People speak Indonesian, plus more than 700 local languages, like Javanese.'],
      ['regions', '🗺️', 'São mais de 17 mil ilhas, como Java, Bali, Sumatra e Bornéu, com muitos vulcões.', 'It has more than 17,000 islands, like Java, Bali, Sumatra and Borneo, with many volcanoes.'],
      ['food', '🍳', 'Nasi goreng, um arroz frito, e satay, espetinhos com molho de amendoim.', 'Nasi goreng fried rice and satay skewers with peanut sauce.'],
      ['party', '🎭', 'O wayang é um teatro de sombras com bonecos de couro e música de gamelão.', 'Wayang is a shadow-puppet theatre with leather puppets and gamelan music.'],
      ['place', '🛕', 'Borobudur, em Java, é um templo budista enorme com centenas de estátuas.', 'Borobudur, on Java, is a huge Buddhist temple with hundreds of statues.'],
      ['animal', '🦎', 'O dragão-de-komodo é o maior lagarto do mundo. Em Bornéu e Sumatra vivem orangotangos.', 'The Komodo dragon is the biggest lizard in the world. Orangutans live in Borneo and Sumatra.'],
      ['fun', '💡', 'A Indonésia fica no “Círculo de Fogo”, uma região com muitos vulcões ao redor do Oceano Pacífico.', 'Indonesia is on the “Ring of Fire”, a zone of many volcanoes around the Pacific Ocean.']
    ]
  },
  SA: {
    hello: { w: 'Marhaba! مرحبا', l: 'ar-SA' },
    clue: { pt: 'que fica num grande deserto da Península Arábica', en: 'in a great desert on the Arabian Peninsula' },
    f: [
      ['lang', '🗣️', 'Fala-se árabe. Os números que usamos, 0 a 9, chegaram à Europa através de matemáticos árabes.', 'People speak Arabic. The digits we use, 0 to 9, reached Europe through Arab mathematicians.'],
      ['regions', '🗺️', 'Quase todo o país é deserto, com dunas enormes. O Rub al-Khali, o “Quarto Vazio”, é um dos maiores mares de areia do mundo.', 'Most of the country is desert with huge dunes. The Rub’ al Khali, the “Empty Quarter”, is one of the largest sand seas.'],
      ['food', '🌴', 'Tâmaras, o fruto da palmeira, e kabsa, um arroz temperado com carne.', 'Dates, the fruit of the palm tree, and kabsa, spiced rice with meat.'],
      ['party', '☕', 'Receber visitas com café árabe e tâmaras é um sinal de hospitalidade.', 'Welcoming guests with Arabic coffee and dates is a sign of hospitality.'],
      ['place', '🏜️', 'Hegra (Al-Ula) tem túmulos esculpidos na rocha há cerca de 2 mil anos.', 'Hegra (AlUla) has tombs carved into the rock about 2,000 years ago.'],
      ['animal', '🐪', 'O camelo-dromedário e o órix-árabe, um antílope branco, vivem no deserto.', 'Dromedary camels and the white Arabian oryx live in the desert.'],
      ['fun', '💡', 'Não há nenhum rio permanente no país: a água vem de poços e de usinas que tiram o sal do mar.', 'The country has no permanent rivers: water comes from wells and plants that remove salt from seawater.']
    ]
  },
  AU: {
    hello: { w: 'G’day! Hello!', l: 'en-AU' },
    clue: { pt: 'que é também um continente e onde vivem os cangurus', en: 'that is also a continent, home of the kangaroos' },
    f: [
      ['lang', '🗣️', 'Fala-se inglês. Os povos aborígenes têm centenas de línguas e as culturas mais antigas do mundo que ainda existem.', 'People speak English. Aboriginal peoples have hundreds of languages and the oldest continuing cultures in the world.'],
      ['regions', '🗺️', 'O meio do país é o “Outback”, um deserto vermelho. No litoral ficam as cidades e a Grande Barreira de Corais.', 'The middle is the Outback, a red desert. Cities and the Great Barrier Reef are along the coast.'],
      ['food', '🥧', 'Torta de carne (meat pie), churrasco na praia e pavlova, um doce de merengue com frutas.', 'Meat pies, beach barbecues and pavlova, a meringue dessert with fruit.'],
      ['party', '🪃', 'O bumerangue e o didgeridoo, um instrumento de sopro, vêm das culturas aborígenes.', 'The boomerang and the didgeridoo, a wind instrument, come from Aboriginal cultures.'],
      ['place', '🪸', 'A Grande Barreira de Corais é tão grande que pode ser vista do espaço.', 'The Great Barrier Reef is so big it can be seen from space.'],
      ['animal', '🦘', 'Cangurus, coalas, vombates e o ornitorrinco, um mamífero que bota ovos!', 'Kangaroos, koalas, wombats and the platypus, a mammal that lays eggs!'],
      ['fun', '💡', 'Uluru é uma rocha vermelha gigante, sagrada para o povo anangu.', 'Uluru is a giant red rock, sacred to the Anangu people.']
    ]
  },
  NZ: {
    hello: { w: 'Kia ora!', l: 'en-NZ' },
    clue: { pt: 'do kiwi e do povo maori', en: 'of the kiwi bird and the Māori people' },
    f: [
      ['lang', '🗣️', 'Fala-se inglês, maori e a língua de sinais neozelandesa. “Kia ora” é olá em maori.', 'People speak English, Māori and New Zealand Sign Language. “Kia ora” is hello in Māori.'],
      ['regions', '🗺️', 'São duas ilhas principais: a do Norte, com vulcões e gêiseres, e a do Sul, com montanhas e geleiras.', 'Two main islands: the North Island with volcanoes and geysers, the South Island with mountains and glaciers.'],
      ['food', '🥝', 'O hāngī é comida cozida num buraco na terra com pedras quentes. E muito kiwi!', 'Hāngī is food cooked in a pit with hot stones. And lots of kiwifruit!'],
      ['party', '🙌', 'O haka é uma dança maori com batidas no peito, gritos e caretas fortes.', 'The haka is a Māori dance with chest slaps, chants and strong faces.'],
      ['place', '🏞️', 'Milford Sound é um fiorde com cachoeiras que caem direto no mar.', 'Milford Sound is a fjord with waterfalls falling straight into the sea.'],
      ['animal', '🥝', 'O kiwi é uma ave que não voa e só sai à noite. É o símbolo do país.', 'The kiwi is a bird that cannot fly and comes out at night. It is the national symbol.'],
      ['fun', '💡', 'A Nova Zelândia foi o primeiro país onde as mulheres puderam votar, em 1893.', 'New Zealand was the first country where women could vote, in 1893.']
    ]
  },
  AQ: {
    hello: { w: '🐧', l: '' },
    clue: { pt: 'que não é um país: o continente gelado do polo sul', en: 'that is not a country at all: the frozen continent at the South Pole' },
    f: [
      ['lang', '🗣️', 'Ninguém nasce lá! Só moram cientistas por um tempo, e eles falam muitas línguas, inclusive português na estação brasileira.', 'Nobody is born there! Only scientists stay for a while, speaking many languages, including Portuguese at the Brazilian station.'],
      ['regions', '🗺️', 'É um continente quase todo coberto por gelo, que em alguns lugares tem mais de 4 km de espessura.', 'A continent almost entirely covered by ice, more than 4 km thick in places.'],
      ['food', '🥫', 'A comida chega de navio e de avião. Os cientistas guardam tudo congelado... é fácil!', 'Food arrives by ship and plane. Scientists keep everything frozen... easy!'],
      ['party', '🤝', 'Um acordo entre países, o Tratado da Antártida, diz que ela é só para a paz e para a ciência.', 'An agreement between countries, the Antarctic Treaty, says it is only for peace and science.'],
      ['place', '🔬', 'O Brasil tem uma base de pesquisa lá: a Estação Antártica Comandante Ferraz.', 'Brazil has a research base there: the Comandante Ferraz Antarctic Station.'],
      ['animal', '🐧', 'Pinguins-imperadores, focas e baleias vivem no frio da Antártida.', 'Emperor penguins, seals and whales live in the Antarctic cold.'],
      ['fun', '💡', 'É o lugar mais frio, mais seco e com mais vento da Terra.', 'It is the coldest, driest and windiest place on Earth.']
    ]
  }
};
