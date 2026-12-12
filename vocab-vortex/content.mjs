// Independently assembled illustrative entries. See docs/modules/vocab-vortex.md for provenance.
// The vertical bar separates accepted alternatives. A '+' between form groups means both are required.
const nouns = [
  ['word','λόγος','λόγου','ὁ','word|speech|account','second'],
  ['gift','δῶρον','δώρου','τό','gift','second'],
  ['road','ὁδός','ὁδοῦ','ἡ','road|way','second'],
  ['land','χώρα','χώρας','ἡ','land|country','first'],
  ['victory','νίκη','νίκης','ἡ','victory','first'],
  ['honor','τιμή','τιμῆς','ἡ','honor|honour','first'],
  ['sea','θάλαττα','θαλάττης','ἡ','sea','first','θάλασσα'],
  ['citizen','πολίτης','πολίτου','ὁ','citizen','first'],
  ['judge','δικαστής','δικαστοῦ','ὁ','judge|juror','first'],
  ['soul','ψυχή','ψυχῆς','ἡ','soul|life','first'],
  ['body','σῶμα','σώματος','τό','body','third'],
  ['name','ὄνομα','ὀνόματος','τό','name','third'],
  ['deed','πρᾶγμα','πράγματος','τό','deed|affair|thing','third'],
  ['light','φῶς','φωτός','τό','light','third'],
  ['night','νύξ','νυκτός','ἡ','night','third'],
  ['child','παῖς','παιδός','ὁ|ἡ','child|boy|girl','third'],
  ['guard','φύλαξ','φύλακος','ὁ','guard|watchman','third'],
  ['king','βασιλεύς','βασιλέως','ὁ','king','third'],
  ['city','πόλις','πόλεως','ἡ','city|city-state','third'],
  ['strength','δύναμις','δυνάμεως','ἡ','power|strength|ability','third'],
  ['father','πατήρ','πατρός','ὁ','father','third'],
  ['mother','μήτηρ','μητρός','ἡ','mother','third'],
  ['man','ἀνήρ','ἀνδρός','ὁ','man','third'],
  ['woman','γυνή','γυναικός','ἡ','woman|wife','third'],
  ['contest','ἀγών','ἀγῶνος','ὁ','assembly|gathering|contest|competition|struggle|trial|lawsuit','third'],
  ['horse','ἵππος','ἵππου','ὁ','horse','second'],
  ['house','οἶκος','οἴκου','ὁ','house|household','second'],
  ['son','υἱός','υἱοῦ|ὑοῦ','ὁ','son','second','ὑός'],
  ['person','ἄνθρωπος','ἀνθρώπου','ὁ|ἡ','human being|person','second'],
  ['book','βιβλίον','βιβλίου','τό','book|scroll','second'],
];
const adjectives = [
  ['good','ἀγαθός','ἀγαθή','ἀγαθόν','good','three'],
  ['beautiful','καλός','καλή','καλόν','beautiful|fine','three'],
  ['bad','κακός','κακή','κακόν','bad|evil','three'],
  ['wise','σοφός','σοφή','σοφόν','wise|skilled','three'],
  ['small','μικρός','μικρά','μικρόν','small|little','three'],
  ['just','δίκαιος','δικαία','δίκαιον','just|fair','three'],
  ['many','πολύς','πολλή','πολύ','many|much','three'],
  ['great','μέγας','μεγάλη','μέγα','great|large','three'],
  ['true','ἀληθής',null,'ἀληθές','true','two'],
  ['unjust','ἄδικος',null,'ἄδικον','unjust','two'],
  ['immortal','ἀθάνατος',null,'ἀθάνατον','immortal','two'],
  ['best','βέλτιστος','βελτίστη','βέλτιστον','best','three'],
  ['political','πολιτικός','πολιτική','πολιτικόν','political|politician','three'],
  ['entire','πᾶς','πᾶσα','πᾶν','all|every|whole','three'],
];
const verbs = [
  ['have','ἔχω','ἕξω+σχήσω','ἔσχον','ἔσχηκα','ἔσχημαι','ἐσχέθην','have|hold|possess'],
  ['persuade','πείθω','πείσω','ἔπεισα','πέπεικα+πέποιθα','πέπεισμαι','ἐπείσθην','persuade'],
  ['need','δέω','δεήσω','ἐδέησα','δεδέηκα','δεδέημαι','ἐδεήθην','need|lack'],
  ['loosen','λύω','λύσω','ἔλυσα','λέλυκα','λέλυμαι','ἐλύθην','loosen|release'],
  ['write','γράφω','γράψω','ἔγραψα','γέγραφα','γέγραμμαι','ἐγράφην','write'],
  ['send','πέμπω','πέμψω','ἔπεμψα','πέπομφα','πέπεμμαι','ἐπέμφθην','send'],
  ['lead','ἄγω','ἄξω','ἤγαγον','ἦχα','ἦγμαι','ἤχθην','lead|bring'],
  ['carry','φέρω','οἴσω','ἤνεγκον|ἤνεγκα','ἐνήνοχα','ἐνήνεγμαι','ἠνέχθην','carry|bear'],
  ['take','λαμβάνω','λήψομαι','ἔλαβον','εἴληφα','εἴλημμαι','ἐλήφθην','take|receive'],
  ['be','εἰμί','ἔσομαι','—','—','—','—','be'],
  // Null slots are uncurated, and are not treated as absent forms.
  ['see','ὁράω','ὄψομαι','εἶδον','ἑώρακα','ἑώραμαι','ὤφθην','see'],
  ['hear','ἀκούω','ἀκούσομαι','ἤκουσα','ἀκήκοα',null,null,'hear|listen'],
];
const prepositions = [
  ['from','ἀπό',{Genitive:'from|away from'}],
  ['into','εἰς',{Accusative:'into|to'}],
  ['in','ἐν',{Dative:'in|among'}],
  ['out','ἐκ',{Genitive:'out of|from'},'ἐξ'],
  ['with','σύν',{Dative:'with|together with'}],
  ['through','διά',{Genitive:'through',Accusative:'because of|on account of'}],
  ['after','μετά',{Genitive:'with|among',Accusative:'after'}],
  ['upon','ἐπί',{Genitive:'on|upon',Dative:'on|at|by',Accusative:'onto|toward'},"ἐπ’|ἐφ’"],
  ['under','ὑπό',{Genitive:'by',Dative:'under|beneath',Accusative:'under|beneath'}],
  ['around','περί',{Genitive:'about|concerning',Dative:'around',Accusative:'around'}],
];
const expressions = [
  ['although','καίπερ','although|even though','particle'],
  ['truly','τῇ ἀληθείᾳ','in truth|truly|really','expression'],
  ['grateful','χάριν ἔχειν','be grateful|feel gratitude','expression'],
  ['for-example','οἷον','for example|such as','adverb'],
  ['together','ἅμα','at the same time|together','adverb'],
];

const gloss = value => value.split('|');
const greek = value => ({kind: value === '—' ? 'missing' : 'greek', groups: value.split('+').map(gloss)});
const definition = value => ({kind:'english', glosses:gloss(value)});
const source = 'LSJ';
const entry = (id, form, category, meanings, attributes, components, alternatives = '', reference = '') => ({
  id, form, category, definition: meanings, attributes, components, source, reference,
  forms: [form, ...(alternatives ? gloss(alternatives) : [])],
});

export const entries = [
  ...nouns.map(([id,form,gen,article,meanings,declension,alt]) => entry(id,form,'Noun',definition(meanings),{declension},[
    {label:'Genitive Singular', ...greek(gen)},
    {label:'Article', ...greek(article)},
  ],alt)),
  ...adjectives.map(([id,form,fem,neut,meanings,terminations]) => entry(id,form,'Adjective',definition(meanings),{terminations},[
    ...(fem ? [{label:'Feminine Nominative Singular', ...greek(fem)}] : []),
    {label:'Neuter Nominative Singular', ...greek(neut)},
  ],'', fem ? '' : 'The masculine and feminine use the same form.')),
  ...verbs.map(([id,form,...rest]) => {
    const [meanings] = rest.splice(5);
    return entry(id,form,'Verb',definition(meanings),{},rest.flatMap((part,i) => part == null ? [] : [
      {label:`Principal Part ${i+2}`, ...greek(part)},
    ]));
  }),
  ...prepositions.map(([id,form,cases,alt]) => entry(id,form,'Preposition',definition(Object.values(cases).join('|')),{cases:Object.keys(cases)},[
    {label:'Case–Meaning Associations', kind:'associations', cases:Object.fromEntries(Object.entries(cases).map(([name,values])=>[name,gloss(values)]))},
  ],alt)),
  ...expressions.map(([id,form,meanings,type]) => entry(id,form,'Expression',definition(meanings),{type},[], '',
    id === 'grateful' ? 'The person to whom one is grateful can be expressed in the dative.' : '')),
];

const byId = Object.fromEntries(entries.map(item => [item.id,item]));
byId.have.definition.constructions = [
  {meaning:'be', slots:[['adverb']]},
  {meaning:'be able', slots:[['infinitive']]},
];
byId.persuade.definition.constructions = [
  {meaning:'obey', slots:[['middle','middle voice'],['dative']]},
  ...['trust','trust in','rely on'].map(meaning => ({meaning, slots:[['πέποιθα'],['dative']]})),
];
for (const [id,index] of [['have',0],['persuade',2],['son',0]]) {
  Object.assign(byId[id].components[index],{showFormSet:true, displaySeparator:' / '});
}
byId.son.showHeadwordAlternatives = true;
byId.truly.definition.feedbackVariants = {'for the truth':'As an idiom, this means “in truth.”'};
byId.although.reference = 'Often used with a participle.';
// LSJ δέω (B), impersonal δεῖ: infinitive, with an accusative subject where expressed.
byId.need.definition.constructions = [{meaning:'it is necessary', slots:[['infinitive']], optional:['accusative','accusative subject']}];

byId.best.definition.constructions = [{meaning:'best', slots:[], optional:['morally']}];
byId.political.definition.constructions = [{meaning:'politician', slots:[], optional:['substantive adjective']}];
byId.grateful.definition.constructions = [{meaning:'be grateful', slots:[], optional:['dative']}];
byId.grateful.definition.note = byId.grateful.reference;

export const collections = [
  {id:'starter',name:'Starter Selection', ids:['word','body','city','father','horse','son','good','true','great','loosen','have','be','through','with','upon','grateful']},
  {id:'illustrative',name:'Illustrative Greek', ids:entries.map(item => item.id)},
  ...['Noun','Adjective','Verb','Preposition','Expression'].map(category => ({
    id:category.toLowerCase(), name:category === 'Expression' ? 'Expressions and Other Forms' : category + 's',
    ids:entries.filter(item => item.category === category).map(item => item.id),
  })),
];

export const entryById = byId;
