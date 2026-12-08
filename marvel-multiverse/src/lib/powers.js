// The Power page: every character's card symbol stands for what they can do.
// Places, objects, groups and ideas keep their own symbols (mountain, gem, hexagon, orbit).

export const POWERS = [
  ['bolt', 'Lightning', 'Thunder, lightning and storms.'],
  ['flame', 'Fire', 'Fire, hellfire and the Phoenix Force.'],
  ['rune', 'Magic', 'Sorcery, witchcraft, demons and the mystic arts.'],
  ['crown', 'Rule', 'Gods, kings and queens. Their power is a throne, a crown or a whole realm.'],
  ['mind', 'Mind', 'Telepathy, mind control, visions and the power of the Mind Stone.'],
  ['hourglass', 'Time', 'Time travel, time keeping and the people who live outside of time.'],
  ['quantum', 'Size and the Quantum Realm', 'Shrinking, growing, phasing and the quantum world.'],
  ['planet', 'Cosmic', 'Power from out in space: aliens, Eternals, cosmic rays and symbiotes.'],
  ['helix', 'Mutant and Inhuman', 'Powers people are born with: the X-gene and Terrigen.'],
  ['fist', 'Strength', 'Super-strength and unbreakable skin: gamma, giants and brawlers.'],
  ['shield', 'Super-soldiers', 'Made stronger, faster and tougher by a super-soldier serum.'],
  ['armor', 'Armour', 'Power that comes from a suit: iron, flying wings and battle armour.'],
  ['atom', 'Science', 'Genius minds, inventors and powers made in a laboratory.'],
  ['web', 'Spider powers', 'Spider-people of every universe.'],
  ['moon', 'Darkness', 'Vampires, werewolves, shadows and servants of the night.'],
  ['star', 'Soldiers and fighters', 'No powers, only training: soldiers, spies, assassins and warriors.'],
  ['crystal', 'No powers', 'Ordinary people, whose strength is who they are.'],
];
export const POWER_INFO = Object.fromEntries(POWERS.map(([k, n, d]) => [k, [n, d]]));

const LIST = {
  bolt: 'thor storm thor-rivals storm-rivals storm-earth-92131 storm-what-if mighty-thor king-thor electro lincoln-campbell',
  flame:
    'jean-grey jean-grey-earth-616 jean-grey-earth-92131 phoenix-rivals johnny-blaze robbie-reyes danny-ketch carter-slade surtur human-torch-rivals johnny-storm-earth-828 johnny-storm-earth-121698 aldrich-killian russell-collins sunspot roberto-da-costa-earth-10005-b shou-lao shou-lao-rivals yinlong man-thing',
  rune:
    'loki sylvie classic-loki kid-loki loki-rivals agatha-harkness kaecilius ancient-one mephistopheles aisha wanda-maximoff stephen-strange wong lilia-calderu jennifer-kale lorna-wu karl-mordo daniel-drumm gressil dizang scarlet-witch-rivals magik-rivals doctor-strange-rivals mephisto-rivals mephisto-earth-616 the-hood the-hood-1872 scarlet-witch-earth-92131 illyana-rasputin demon-bear morgan-le-fay wanda-merlin rintrah parker-robbins america-chavez clea sara-kamar-taj wanda-maximoff-earth-838 karl-mordo-earth-838 alice-wu-gulliver sharon-davis madisynn-king donny-blaze dormammu blackheart najma evanora-harkness madame-gao jonathan-pangborn alexandra-reid chthon strange-supreme sinister-strange defender-strange rio-vidal billy-maximoff nico-minoru evita-fusilier dweller-in-darkness arthur-harrow layla-el-faouly calypso white-fox ratatoskr ozymandias lore-keeper',
  crown:
    'black-panther-rivals black-bolt-earth-838 odin bor frigga hela hela-rivals laufey thanos t-chaka t-challa n-jobu k-uk-ulkan wilson-fisk kingpin-rivals kingpin-earth-1610 ares zeus tafari doom-2099 doctor-doom doctor-doom-rivals victor-von-doom knull-rivals knull-earth-688 namor-rivals namor-earth-616 laussa black-bolt medusa maximus ramonda queen-of-the-dead taweret ammit lilandra sir-happy-hogan prince-yan',
  mind:
    'charles-xavier professor-x-earth-92131 charles-xavier-earth-838 emma-frost-rivals emma-frost-earth-92131 esme-frost cassandra-nova shadow-king kilgrave vision white-vision druig mantis-rivals psylocke-rivals heimdall ebony-maw cassandra-webb franklin-richards',
  hourglass:
    'kang victor-timely ouroboros miss-minutes immortus mobius hunter-b-15 ravonna-renslayer casey o-bengh mr-paradox mother-askani',
  quantum:
    'hank-pym janet-van-dyne hope-van-dyne scott-lang cassie-lang bill-foster ava-starr elihas-starr the-spot whitney-frost eli-morrow glenn-talbot',
  planet:
    'maria-rambeau-earth-838 carol-danvers mar-vell yon-rogg talos ronan-the-accuser peter-quill ego yondu groot groot-rivals collector grandmaster ikaris kingo arishem venom venom-rivals venom-earth-688 galactus-earth-828 korath-the-pursuer alioth beta-ray-bill vara tiamut adam-warlock-rivals star-lord-rivals collector-rivals grandmaster-rivals eson karolina-dean jonah xavin kasius goose cosmo blurp gravik raava ajak sersi makkari sprite phastos thena uatu silver-surfer-earth-828 eros corvus-glaive cull-obsidian proxima-midnight stakar-ogord krylar ovette taserface kraglin irani-rael howard-the-duck kahhori monica-rambeau binary-earth-10005 phyla theel kro pip izel sarge riot carnage cletus-kasady patrick-mulligan dar-benn enoch g-iah corsair lockheed sue-storm-earth-828 sue-storm-earth-121698 invisible-woman-rivals gladiator korg miek dagger tandy-bowen jeff-the-land-shark',
  helix:
    'logan victor-creed magneto mystique sebastian-shaw rogue apocalypse warren-worthington yukio daisy-johnson hive hank-mccoy kayla-silverfox archangel caliban jason-stryker leech viper magneto-rivals apocalypse-rivals apocalypse-earth-92131 jubilee-earth-92131 magneto-earth-92131 bishop-earth-92131 archangel-earth-92131 exodus cecilia-reyes reed-strucker lorna-dane-earth-10005 clarice-fong john-proudstar reeva-payge kitty-pryde blink warpath iceman-earth-10005 bishop-earth-10005 logan-deadpool-wolverine gambit-deadpool-wolverine scott-summers nightcrawler nightcrawler-earth-92131 colossus kamala-khan pietro-maximoff raina jiaying gordon lash flint robin-hinton john-wraith chris-bradley callisto negasonic-teenage-warhead angel-dust wolverine-rivals luna-snow squirrel-girl-rivals cyclops-rivals rogue-rivals gambit jubilee wolverine-earth-92131 rogue-earth-92131 gambit-earth-92131 morph-earth-92131 sabretooth-earth-92131 mystique-earth-92131 cable-earth-92131 cable-earth-10005-b madelyne-pryor cyclops-earth-92131 beast-earth-92131 polaris quicksilver-earth-92131 karnak gorgon triton lockjaw crystal dani-moonstar sam-guthrie rahne-sinclair caitlin-strucker andy-strucker lauren-strucker tommy-maximoff laura-x-23 x-24 nathaniel-malick gabriela-lopez rictor domino yo-yo-rodriguez omega-red lady-deathstrike mister-immortal forge marcos-diaz shriek dmitri-kravinoff silver-samurai mister-sinister',
  fist:
    'devil-dinosaur bruce-banner hulk-rivals infinity-hulk mega-hulk general-ross abomination jennifer-walters skaar titania leonard-samson jessica-jones alisa-jones luke-cage danny-rand iron-fist-rivals davos gilgamesh hercules colossus-earth-92131 juggernaut-earth-92131 juggernaut-earth-10005-b ben-grimm-earth-828 ben-grimm-earth-121698 the-thing-rivals ajax molly-hernandez jentorra robert-reynolds simon-williams cal calvin-zabo bushmaster hector-ayala angela-del-toro',
  shield:
    'captain-carter-earth-838 steve-rogers bucky-barnes captain-carter red-skull isaiah-bradley john-walker alexei-shostakov captain-america-rivals winter-soldier-rivals karli-morgenthau jeffrey-mace heinz-kruger',
  armor:
    'tony-stark james-rhodes iron-man-rivals riri-williams pepper-potts obadiah-stane ivan-vanko ezekiel-stane zeke-stane darren-cross adrian-toomes green-goblin norman-osborn-earth-120703 harry-osborn-earth-120703 rhino leap-frog donald-pierce diamondback',
  atom:
    'reed-richards-earth-838 ho-yinsen moira-mactaggert sandman howard-stark abraham-erskine arnim-zola samuel-sterns jane-foster rocket rocket-raccoon-rivals ultron ultron-rivals infinity-ultron-variant j-a-r-v-i-s f-r-i-d-a-y dum-e helen-cho noah-burstein holden-radcliffe aida maya-hansen william-stryker bolivar-trask bolivar-trask-earth-92131 bastion doctor-octopus doctor-octopus-earth-1610 curt-connors shuri shuri-rivals leo-fitz jemma-simmons high-evolutionary reed-richards-earth-828 reed-richards-earth-121698 mister-fantastic-rivals moon-girl justin-hammer mysterio karl-malus tilda-johnson jocasta carlton-drake chase-stein eitri melina-vostokoff anton-ivanov phineas-horton josephine-carrington',
  crystal: 'ned-leeds george-stacy-earth-65 jean-dewolff sara-grey maria-stark robert-kelly zander-rice mac-gargan luke-jacobson',
  web: 'peter-parker peter-parker-earth-96283 peter-parker-earth-120703 peni-parker peni-parker-earth-1610 spider-zero spider-man-rivals ben-reilly-earth-trn1832 ezekiel-sims miles-morales peter-b-parker spider-ham miguel-o-hara jessica-drew pavitr-prabhakar hobie-brown mayday-parker margo-kess spider-man-noir gwen-stacy-earth-65',
  moon:
    'blade blade-rivals blade-knight eli-damaskinos deacon-frost nyssa dracula-rivals moon-knight-rivals khonshu-rivals marc-spector steven-grant jake-lockley michael-morbius louise-fraser jack-russell malekith gorr tyrone-johnson cloak milo',
  star:
    'peggy-carter nick-fury phil-coulson natasha-romanoff yelena-belova black-widow-rivals dreykov clint-barton hawkeye-rivals kate-bishop sif gamora nebula drax-the-destroyer wenwu shang-chi xialing ying-li bashenga killmonger basha matt-murdock stick elektra-natchios elektra-earth-701306 deadpool deadpool-rivals nicepool dogpool ichiro-yoshida john-garrett grant-ward melinda-may moreau sam-wilson frank-castle punisher-rivals brock-rumlow sharon-carter helmut-zemo vasily-karpov taskmaster billy-russo william-rawlins dinah-madani georges-batroc death-dealer jasper-sitwell zuri okoye ayo aneka nakia m-baku w-kabi skurge valkyrie brunnhilde angela maya-lopez trish-walker felicia black-cat misty-knight colleen-wing bakuto murakami sowande nobu benjamin-poindexter abigail-whistler hannibal-king elsa-bloodstone elsa-bloodstone-earth-616 ulysses-bloodstone paladin val-cooper jace-turner everett-ross mary-walker ray-nadeem jimmy-woo razor-fist namora dottie-underwood daniel-sousa jack-thompson bobbi-morse lance-hunter maria-hill alfonso-mackenzie robert-gonzalez antoine-triplett general-hale lemar-hoskins joaquin-torres dane-whitman jack-duquesne aaron-davis kareem waleed ka-zar kraven-earth-688 brigid-o-reilly mayhem ruby-hale katy sonya-falsworth ruth-bat-seraph the-foreigner sadie-deever janelle-jackson sidewinder raza-al-wazar chester-phillips mitchell-carson morty-bennett jiayi harada kirigi brad-wolfe johann-fennhoff p-cleary carson-wolf gunner-henderson noni b-kai shingen baron-strucker',
};

const BY_ID = Object.fromEntries(Object.entries(LIST).flatMap(([k, ids]) => ids.split(/\s+/).filter(Boolean).map((id) => [id, k])));

// automatic guesses for characters not listed above, from the start of their description
const RULES = [
  [/\b(Phoenix|fire|flames?|hellfire)\b/, 'flame'],
  [/\b(thunder|lightning)\b/, 'bolt'],
  [/\b(vampires?|werewol\w*|undead)\b/i, 'moon'],
  [/\b(spider-\w+|webs?)\b/i, 'web'],
  [/\b(witch\w*|sorcer\w*|magic\w*|mystic\w*|spells?|demons?|hell)\b/i, 'rune'],
  [/\b(telepath\w*|mind[- ]?control\w*|psychic)\b/i, 'mind'],
  [/\b(mutants?|x-men|inhumans?|terrigen)\b/i, 'helix'],
  [/\b(kings?|queens?|princes?|princess|emperor|gods?|goddess)\b/i, 'crown'],
  [/\b(armou?r|suit)\b/i, 'armor'],
  [/\b(scien\w*|genius|inventor|engineer|android|robots?|ai)\b/i, 'atom'],
  [/\b(aliens?|planets?|space|cosmic|celestials?|kree|skrulls?|symbiotes?)\b/i, 'planet'],
  [/\b(soldiers?|agents?|spy|assassins?|marines?|mercenar\w*|warriors?|fighters?|hunters?|ninjas?)\b/i, 'star'],
];

export function powerOf(e) {
  if (BY_ID[e.id]) return BY_ID[e.id];
  const text = `${e.name} ${(e.description || []).join(' ').split(/(?<=\.)\s/).slice(0, 2).join(' ')}`;
  for (const [re, s] of RULES) if (re.test(text)) return s;
  return 'crystal';
}
