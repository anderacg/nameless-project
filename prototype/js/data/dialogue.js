'use strict';
/* ---------- data: conversations' words and faces (doc/DIALOGUE_DESIGN.md; story/conversation.js) ----------
   greet: the speaker's first words, by role: first (you have not met: TalkMemory), again (you have). {N} the speaker's name,
   {realm} his realm, {you} your hero's name (or "stranger"), {town} the holding; {he} {his} {him} {himself} and {lord} (capitalised too: {He}) the
   speaker's words, {you.he} and the like your hero's (core/pronouns.js prFill). A role with none says nothing first.
   TALK_PIC: each role's portrait (a function of the speaker's record and its holding, giving an image's URL); any of them may be
   swapped for a bigger bust later without touching the conversations. */
const DIALOGUE={
  greet:{
    // (a lord's by his temper (TEMPERS, below); none: this one)
    lord:{first:'I am {N} of the {realm}. What brings you to me?',again:'{you}. Speak, then.',
      proud:{first:'You stand before {N} of the {realm}. Be brief.',again:'{you}. You may speak.'},
      honourable:{first:'Well met. I am {N}, sworn to the {realm}.',again:'{you}. Good to see you.'},
      greedy:{first:'{N} of the {realm}. Have you come with something worth my while?',again:'{you}! What have you brought me?'},
      cunning:{first:'So you are the one I have heard of. I am {N}. What do you want?',again:'{you}. What do you know that I do not?'},
      kind:{first:'Be welcome. I am {N} of the {realm}.',again:'{you}, welcome back. Sit, rest a while.'},
      // (remembered: a threat for a month, a slight for a week; before any other words)
      threatened:'I have not forgotten your threats, {you}.',slighted:'You again. Mind your tongue this time.'},
    guard:{first:'Stranger.',again:'You again.'},
    // (a holding's giver: {trade} theirs, {why} what they care about, data/quests.js GIVERS)
    giver:{first:'{N}, the {trade} here. {why}',again:'{you}. What is it?'},
    worker:{}
  },
  /* a lord's checks (story/conversation.js LordSpeaker): once a day each (favour: once while he lends, RELATION.troopsDays). The
     odds: base, + per point of Charisma (cha), Persuasion (pers), renown, honour with his realm (honor), the power you have
     over him (power: your power over his, less one), and his temper's (temper); kept between min and max. Won (win) or lost
     (lose): an outcome (story/outcome.js: rel his relation, honor his realm's, gold; favour won: he lends you his soldiers). His
     words: yes or no, by temper (none: the plain one); yours: you */
  checks:{
    flatter:{label:'Win {his} regard',short:'{his} regard',ways:['praise','honour','bond'],part:{rel:2},half:{plain:'Perhaps. We shall see.',proud:'Words. Show me deeds.'},base:.45,cha:.04,pers:.04,temper:{proud:-.3,cunning:-.15,greedy:.05,kind:.1,honourable:-.05},win:{rel:4},lose:{rel:-3},
      you:'Your deeds are spoken of in every hall from here to the sea.',
      yes:{plain:'You speak well. I will remember it.',greedy:'Ha! Words cost nothing, but I like them.',kind:'You are generous.',honourable:'Well said. I hold you the higher for it.'},no:{plain:'Spare me.',proud:'Do you take me for a fool, to be won with words?',cunning:'Fine words. What are you after?'}},
    favour:{label:'Ask a favour: some of {his} soldiers',short:'{his} soldiers',ways:['honour','gain','bond','fear'],part:{lend:2},half:{plain:'Two of them, no more.',greedy:'Two. And you owe me.'},base:.25,cha:.03,pers:.05,renown:.001,honor:.004,temper:{kind:.15,honourable:.05,greedy:-.15,proud:-.05,cunning:-.05},lose:{rel:-3},
      you:'I could use a few good men. Would you spare me some of yours?',ask:'I could use a few good men. Would you spare me some of yours?',
      yes:{plain:'Take them, and bring them back alive.',kind:'Of course. Take care of them.',greedy:'You will owe me for this.'},no:{plain:'I need every man I have.',proud:'My soldiers are not yours to ask for.'}},
    threaten:{label:'Demand tribute',short:'tribute',ways:['fear'],part:{gold:25,rel:-10},half:{plain:'Take this, and be gone. It is all you will get.'},base:.2,cha:.02,power:.3,renown:.001,temper:{kind:.15,greedy:.05,cunning:-.05,honourable:-.1,proud:-.25},win:{gold:60,rel:-8},lose:{rel:-12,honor:-5},
      you:'Pay me, or I will burn your fields to the last stalk.',
      yes:{plain:'Take it, then, and go.',greedy:'Fine! Take it. But this is not over.'},no:{plain:'Get out before I have you thrown out.',proud:'You dare? Out of my sight!',honourable:'I do not bend to threats.'}},
    // (ask him to follow you: he marches in your host for some days: world/hosts.js; by his relation with you too (rel))
    follow:{label:'Ask {him} to follow you',short:'{his} company',ways:['honour','gain','bond'],part:{days:2},half:{plain:'Two days, then. No more.'},base:.25,cha:.03,pers:.03,renown:.0015,honor:.004,rel:.006,temper:{honourable:.1,kind:.1,proud:-.15,greedy:-.05,cunning:0},
      you:'Ride with me for a while. There is work on the road for both of us.',ask:'Ride with me for a while. There is work on the road for both of us.',
      yes:{plain:'Very well. For a few days, then.',honourable:'Gladly. Lead on.',greedy:'If there is plunder in it, why not.'},no:{plain:'I have my own road to ride.',proud:'I follow my liege, and no one else.',cunning:'Not yet. Show me what you are worth first.'}},
    min:.05,max:.9},
  /* the ways to put it (deeper persuasion: story/conversation.js LordSpeaker): each aim above has its ways (ways); his temper takes
     to each or not (temper: over the aim's own odds, in place of the aim's own); a way may need something (need: warm, his liking
     at least Warm; power, your army the stronger); its cost whatever comes of it (cost: his liking, fear's, but for tribute); your words:
     what you ask (an aim's ask), then the way's (you). The roll: under the odds, won;
     under them and part more, won in part (the aim's part, his half words); else lost. Insight (rough) marks the way his manner
     suits best; his manner known, so does it */
  ways:{
    praise:{label:'Praise {him}',you:'Your deeds are spoken of in every hall from here to the sea.',temper:{kind:.1,greedy:.05,proud:-.3,cunning:-.15,honourable:-.05}},
    honour:{label:'Speak of honour and duty',you:'It is a matter of honour, and I know you for one who keeps {his} word.',temper:{honourable:.2,proud:.1,kind:.05,greedy:-.1,cunning:-.1}},
    gain:{label:'Speak of what {he} gains',you:'There is profit in it for you, and more to come.',temper:{greedy:.25,cunning:.1,honourable:-.15,kind:-.05,proud:-.05}},
    bond:{label:'Ask it as a friend',you:'We have stood together before. I ask it as a friend.',need:'warm',temper:{kind:.2,honourable:.1,cunning:-.1,proud:-.05}},
    fear:{label:'Lean on {him}',you:'It would go hard for you to refuse me.',need:'power',cost:-5,temper:{kind:.15,greedy:.05,cunning:-.05,honourable:-.1,proud:-.25}}},
  part:.2,
  // (what another lord tells you of a lord's manner, asked about other lords)
  tells:'Of their manner: {list}.',
  // (a townsperson's answers (story/conversation.js FolkSpeaker; doc/DIALOGUE_DESIGN.md §11.6): what you ask, then the work on the board, by how much is posted)
  // (a hunter's (story/conversation.js HunterSpeaker): his greeting, by what they are about; asked where the game is, the herd
  // nearest you and which way, or none; stalking, hushing you over his head (ui/speech.js))
  hunter:{greet:'We are {doing}.',ask:'Any game about?',game:'{herd}, off to the {dir}. Go quietly, or they bolt.',none:'Nothing worth the arrows near here, not today.',
    hush:['Hush! You will spook them.','Down, down. They are close.','Quiet, friend. We are on them.']},
  // (one of a camp's people at a chore, over his head; asked about his place there: its page opened, by ENCAMP_ROLES at)
  busy:['Can\'t stop now.','Busy, friend. Later.','Not now, there is work to do.'],
  camp:{trade:'Show me your goods.',hire:'I am looking for swords.',fire:'Can I sit by your fire?'},
  folk:{news:'What news?',work:'Is there work here?',none:'I don’t know of any work for you here right now.',one:'Someone here wants a hand. I can tell you about the job.',many:'I know of {n} jobs around here. Which one interests you?',nothing:'That is all I know.',others:'What other jobs are there?',which:'Which one, then?'},
  /* your words as you choose on a story's page (story/choice.js ChoicePage: the exchange kept on the page as a talk's lines), by the
     choice's label, only those that mean the same wherever they are; a choice's own words first (the toll's); none: what you did */
  says:{'Ask for news':'Any news from the road?','Ask why they fled':'What drove you from your homes?','Call them out':'Come out. We know you are there.',
    'Pray with them':'May I pray with you?','Walk and pray with them':'We go your way. May we walk with you?','Give alms':'Here. Take this, and eat.',
    'Take them in':'Lay down your arms and ride with me, and no one need know.','Turn them in':'You will answer for deserting.','Hear his song':'Play us something, friend.',
    'Listen':'Go on. I am listening.','Return the purse':'You dropped this.','Pay respects':'I am sorry for your loss.','Learn from her':'Will you teach me what you know?'},
  /* what a lord remembers and tells you as you meet (story/conversation.js LordSpeaker#remarks): at most most of them a visit, each
     said once, the first of these that hold: your line (he knew one of it who fell: kin of theirs, their look; a stranger under
     their banner), his house's grudge, its mourning (one of it dead within days), its joy (a wedding or a child within days: their
     names only to a close friend, DEATH.house.tell), his taking up of the place, your last deed toward him (within days: the
     reason his liking moved, in his words), the war his realm is in, your name (first meeting, renown at least known); the last keep
     of what was said remembered */
  remember:{most:2,days:20,deed:30,known:50,famed:150,keep:40,month:30,
    kin:'You have the look of {who}. I knew {them}, before {they} fell to {by}.',
    stranger:'Another under the banner {who} rode under. I knew {them}; {they} fell to {by}.',
    grudge:'You killed {name}. My house has not forgotten it.',kinGrudge:'Your kin killed {name}. My house has not forgotten it.',
    mourn:'We buried {name} {ago}. {How}.',mournVague:'My house is in mourning.',
    born:'A {child} was born to my house {ago}: {name}.',bornVague:'There is a new child in my house.',
    wed:'{name} of my house is newly wed, to {spouse}.',wedVague:'There has been a wedding in my house.',
    rose:'I have held the place of {name} since {they} fell.',
    good:'I have not forgotten: {why}. You have my thanks.',bad:'{Why}. I have not forgotten it.',
    ally:'Good that you ride for the {realm}. The {foe} press us hard.',shared:'We fight the same foe, you and I: the {foe}.',war:'We are at war with the {foe}. These are hard days.',
    known:'Your name goes before you.',famed:'Even here they sing of you.'},
  /* companions (phase 3; story/conversation.js CompanionSpeaker): greet by their approval (core/state.js apName: loyal, content,
     uneasy, angry); about (their story); warn (their words as they turn angry: one more and they leave); wish (asked once you
     have their trust, wish.trust approval or more: their own quest, a step kind (story/steps.js) with its spec; done, its prize:
     their approval and experience) */
  comps:{
    brann:{greet:{loyal:'Point me at them, captain.',content:'Captain.',uneasy:'What now?',angry:'Make it quick.'},
      about:'I sold my sword in Karn Hold for ten years. The last company I rode with left me for dead in a ditch and kept my pay. I have not forgotten their faces.',
      warn:'Brann spits. "One more like that, captain, and I am gone."',
      wish:{ask:'The Grey Wolves, the company that left me in that ditch, have gone to ground in a hideout near Karn Hold. Help me pay them back.',
        kind:'lair',spec:{title:'Brann’s old score',text:'Brann’s old company, the men who left him for dead, hide in a hideout near Karn Hold. Clear it out.',prize:{approve:['brann',3],xp:80}}}},
    elske:{greet:{loyal:'Bless you. Where do we go?',content:'Yes?',uneasy:'I am listening.',angry:'Say what you must.'},
      about:'I was a sister of the Saltmere hospice until the plague year. We buried more than we saved. I swore I would go where the hurt are, not wait for them to come to me.',
      warn:'Elske will not look at you. "I cannot ride with this much longer."',
      wish:{ask:'There is a holding near here where the people go hungry. Bring them grain and cloth, and I will tend the sick there.',
        kind:'deliver',spec:{title:'Bread for the hungry',give:{grain:20,cloth:5},prize:{approve:['elske',3],xp:60}}}},
    tavi:{greet:{loyal:'Ready when you are!',content:'Hey, captain.',uneasy:'Hm?',angry:'What.'},
      about:'Ashford born. My father was a road-warden; he took me up every hill in the Vale before I could read. I want to see the far edge of the map before I die.',
      warn:'Tavi kicks at the dirt. "I did not sign on to starve, you know."',
      wish:{ask:'Have you ever seen the far side of the world? Take me to the farthest holding there is. Just once.',
        kind:'visit',spec:{title:'The far edge of the map',prize:{approve:['tavi',3],xp:60}}}}
  },
  trust:3,
  // (a companion's opinion, asked how you are doing: their last deed they cared about, by whether they liked it; none: by approval)
  feel:{ransom:{good:'Ransoms! Good coin and no one dies.',bad:'Selling men for silver. I do not like it.'},win:{good:'We won, and well. Keep it up.',bad:'We won, but at what cost?'},
    flee:{good:'Running was wise.',bad:'We ran. I hate running.'},release:{good:'You let them go. That was right.',bad:'You let them go? They will be back.'},
    cruel:{good:'They had it coming.',bad:'That was cruel, and needless.'},mercy:{good:'Mercy. Good.',bad:'Mercy is for the weak.'},
    kind:{good:'That was kind of you.',bad:'Soft.'},hungry:{good:'Hunger hardens a band.',bad:'My belly aches. We need food.'},unpaid:{good:'',bad:'Where is my pay?'},
    none:{loyal:'We are doing well, captain. I am glad I came.',content:'Well enough.',uneasy:'I have had better days.',angry:'Badly.'}},
  // (banter on the road: now and then, two companions in your band, a line each (the first, then the second); either order)
  banter:[{a:'brann',b:'elske',lines:['You patch them up, I cut them down. Fair trade.','I would rather patch fewer.']},
    {a:'brann',b:'tavi',lines:['Quiet, scout. You talk more than you look.','And you look more than you think.']},
    {a:'elske',b:'tavi',lines:['Eat something, Tavi. You are thin as a reed.','Only if you stop fussing.']},
    {a:'brann',b:'elske',lines:['A prisoner is gold walking, sister.','A prisoner is a man, Brann.']}],
  banterDay:.4,
  // (phase 4: your captor's words (world/captivity.js): first, by who holds you; persuaded and refused: you, then theirs)
  captor:{band:'Well, well. What is a fine captain worth, I wonder?',robbed:'Your purse is ours already, and your pack with it. Now, what shall we do with you?',lord:'You are my prisoner, {you}. Let us speak of your ransom.',
    realm:'You will be held until someone pays for you.',broker:'I paid good silver for you. Now you will pay me back, with a little on top.',folk:'You bleed on our street and we have to wash it. What will you pay for that?',
    you:'Let me go. You will gain nothing by holding me.',no:'You talk too much. The price just went up.',
    guard:'Sit down, and keep your hands where I can see them. What is it?',free:'Off with you, then, before we think better of it.'}
};
/* a building's keeper (story/conversation.js KeeperSpeaker; the owner, 2026-12-04: "Make sure the dialogue is apply every where, like
   people in building as well", then "Shop first, Talk button"): who keeps each of a holding's places, by its place (ui/town.js
   PLACES). role: their trade (their painting's, NamedPortraits.town; art 'melee': their race's soldier's); look: their sprite's
   (personPic); n: what they are; say: their greetings (one a day), again once you have met; wares: the reply back to the place's
   page; ask: your question of them, its answer what the place knows (KeeperSpeaker.TELL) */
const KEEPERS={
  trade:{role:'merchant',look:'merchant',n:'merchant',say:['Fresh goods, fair prices. Mostly fair.','Buying or selling? Either way, come closer.','No harm in looking, friend.'],again:['Back again? Good. Business is slow.','{you}! Come, see what came in.'],wares:'Show me your goods',ask:'What sells well here?'},
  tavern:{role:'innkeeper',look:'innkeeper',n:'innkeeper',say:['A bed, a meal, and sellswords by the fire.','Sit, sit. What will it be?','Mind the floor, it was just swept.'],again:['{you}! Your usual table is free.','Back already? The ale is fresh.'],wares:'What do you have tonight?',ask:'Who is drinking here tonight?'},
  smith:{role:'smith',look:'smith',n:'smith',say:['Blades, mail and arrows. Mind the sparks.','Strike while the iron is hot, they say.','Something to mend, or something new?'],again:['{you}. That blade of yours holding up?','Back again. What do you need?'],wares:'Show me your wares',ask:'How is your metal?'},
  stable:{role:'groom',look:'groom',n:'stablemaster',say:['Good horses, if you can pay for them.','Careful, that grey one bites.','Looking for a mount?'],again:['{you}. Come to see the horses again?'],wares:'Show me the horses',ask:'Which would you ride?'},
  recruit:{role:'captain',look:'guard',art:'melee',n:'sergeant',say:['Looking for fighters? Some here would follow you.','Stand straight when you talk to me.','You hiring, or just looking?'],again:['{you}. Come for more men?'],wares:'Who would follow me?',ask:'How are the men here?'},
  hall:{role:'steward',look:'steward',n:'steward',say:['The lord\'s hall. State your business.','You may wait. The lord is busy.'],again:['{you}. Back to see the lord?'],wares:'Take me in',ask:'Is the lord here?'},
  tourney:{role:'herald',look:'steward',n:'herald',say:['The lists are open! Who will face the champion?','Steel and glory! Who will try the champion?'],again:['{you}! Back for another bout?'],wares:'Show me the lists',ask:'Who is the champion?'},
  joust:{role:'herald',look:'steward',n:'marshal',say:['Lances are blunted, pride is not. Will you ride?','Mind the barrier, and keep your lance up.'],again:['{you}! Shall I have a lance brought?'],wares:'Show me the lists',ask:'Who rides today?'},
  prison:{role:'gaoler',look:'guard',art:'melee',n:'gaoler',say:['No visitors without good reason.','Keys don\'t come cheap, stranger.'],again:['You again. Who is it this time?'],wares:'Show me who you hold',ask:'Who is behind these bars?'},
  fief:{role:'reeve',look:'steward',n:'reeve',say:['Welcome home, my {you.lord}. The ledgers are ready.','My {you.lord}. There is much to see to.'],wares:'Show me the ledgers',ask:'How fares the holding?'},
  temple:{role:'priest',look:'priest',n:'priest',say:['Rest a while, traveller. The gods keep their own counsel.','Peace be on your road.'],again:['{you}. The gods remember you.'],wares:'Back to the temple',ask:'What troubles the parish?'}
};
// what townsfolk talk about (a few are filled in from the world when you ask: story/conversation.js townGossip)
const TOWN_GOSSIP=['Taxes again. Always taxes.','My cousin went off to fight and never wrote back.','They say the roads are worse every year.','Have you tried the ale at the tavern? Don\'t.','The smith\'s boy is sweet on the miller\'s girl.','Mind the guards; they are in a mood today.'];
// a lord's temper (drawn once, from the stream talk, at your first meeting): how he speaks, and what moves him
const TEMPERS=['proud','honourable','greedy','cunning','kind'];
const TALK_PIC={
  lord:l=>lordPic(l),
  companion:id=>portrait(id),
  captor:c=>c.k==='broker'?personPic('merchant',townBy(c.town)?.races?.[0]||'human',1):c.k==='band'?portrait('militia'):portrait(RACES[(c.k==='folk'?townBy(c.town):fiefsOf(c.fac)[0])?.races?.[0]||'human']?.melee||'hum_foot'),
  folk:(n,t)=>personPic('folk',n?.race||t?.races?.[0]||'human',n?.v||0),
  guard:(n,t)=>portrait(RACES[t?.races?.[0]||'human']?.melee||'hum_foot'),
  worker:(f,t)=>personPic('folk',t?.races?.[0]||'human',(f?.id||'').length%4),
  giver:(g,t)=>GIVER_LOOK[g.role]?.art==='melee'?portrait(levyOf(g.race||'human')):personPic(GIVER_LOOK[g.role]?.look||'folk',g.race||'human',0),
  keeper:(k,t)=>KEEPERS[k.keeper].art==='melee'?portrait(levyOf(k.race)):personPic(KEEPERS[k.keeper].look,k.race,k.v),
  priest:(n,t)=>personPic('priest',t?.races?.[0]||'human',0),
  hunter:h=>personPic('folk',h.race||'human',h.men?.[0]?.v||0),
  refugee:r=>personPic('folk',r.race||'human',2),
  merchant:c=>personPic('merchant',townBy(c.from)?.races?.[0]||'human',1),
  camper:p=>personPic(p.R?.look||'folk',p.site?.folkRace||'human',p.v%4)
};
/* each role's own figure on the map (or its look), where that is another than its portrait's (TALK_PIC): while pictures are taken of
   the models (gfx/busts.js; the owner, 2026-12-25: "Please use 3d model for faces or portrait"), a speaker's picture is of the very
   figure you walked up to. A townsperson at his trade or in his realm's cloth (world/townfolk.js), a worker of an estate (folk.js),
   a quest giver (giverfigure.js), a hunter, one of a camp (encampments.js), the first grown one of a band of refugees; a guard's own man is given by his talk (PieceSpeaker fig) */
const TALK_FIG={
  folk:n=>n instanceof TownDweller?TownFolk.fig(n):null,
  worker:f=>f?.home?dressedIn(dressClimAt(f.x,f.y),()=>{const L=workerAppearance(f);return unitSprite(L.type,0,false,L.v,0,false,false,L.tint)}):null,
  giver:(g,t)=>t&&g?.key?dressedIn(dressClimAt(t.x,t.y),()=>(GiverFigure.of(t).find(f=>f.g.key===g.key)||new GiverFigure(g,t,t.x,t.y)).sprite()):null,
  // (a sergeant, a gaoler: one of the holding's own soldiers in its colour, not a villager; the other keepers their trade's clothes)
  keeper:(k,t)=>t&&KEEPERS[k.keeper].art==='melee'?dressedIn(dressClimAt(t.x,t.y),()=>unitSprite(levyOf(k.race),0,false,k.v+1,0,false,false,FACS[t.owner]?.col||'#bda882')):null,
  guard:(n,t)=>t?dressedIn(dressClimAt(t.x,t.y),()=>unitSprite(levyOf(t.races?.[0]),0,false,0,0,false,false,FACS[t.owner]?.col||'#bda882')):null,
  hunter:h=>h?.men?.[0]?hunterFig(h.race,h.men[0].v,dressClimAt(h.x,h.y),0):null,
  camper:p=>p?.site&&p.R?CampFolk.fig(p):null,
  refugee:r=>{const u=r?.race&&MarchArmy.of(r).units.find(u=>!u.dead&&REFUGEE_FOLK[u.id%REFUGEE_FOLK.length]!=='child');return u?dressedIn(dressClimAt(r.x,r.y),()=>figRefugee(u.id,r.race,0,REFUGEE_FOLK[u.id%REFUGEE_FOLK.length])):null}
};
/* each role's painting in the dialogue box (ui/dialoguebox.js; the owner, 2026-12-04: "Portraits (if no portrait use sprite)"):
   a founding lord's or a companion's own (ui/characterportraits.js NamedPortraits), a townsperson's or a worker's by their trade, a
   guard's or a captain's by their realm's soldiers; '' none painted, their sprite (TALK_PIC) instead */
const TALK_ART={
  lord:l=>NamedPortraits.of(l.heir?.cid||l.name),
  companion:id=>NamedPortraits.of(id),
  folk:(n,t)=>NamedPortraits.town(n?.trade||n?.role,t,n?.race,n),
  worker:(f,t)=>NamedPortraits.town(tradeOf(f),t,f?.race,f),
  guard:(n,t)=>NamedPortraits.unit(RACES[t?.races?.[0]||'human']?.melee||'hum_foot'),
  captor:c=>c.k==='band'?NamedPortraits.unit('militia'):c.k==='broker'?'':NamedPortraits.unit(RACES[(c.k==='folk'?townBy(c.town):fiefsOf(c.fac)[0])?.races?.[0]||'human']?.melee||'hum_foot'),
  hunter:h=>NamedPortraits.unit(peasantKind(h.race||'human','herder')),
  refugee:r=>NamedPortraits.town('folk',townBy(r.from),r.race||'human',r),
  merchant:c=>NamedPortraits.town('merchant',townBy(c.from)),
  camper:p=>{const race=p.site?.folkRace||'human';return p.R?.unit==='melee'?NamedPortraits.unit(RACES[race]?.melee||'hum_foot'):NamedPortraits.town(p.role,null,race,p)},
  keeper:(k,t)=>KEEPERS[k.keeper].art==='melee'?NamedPortraits.unit(RACES[k.race]?.melee||'hum_foot'):NamedPortraits.town(k.role,t,k.race,k),
  giver:(g,t)=>GIVER_LOOK[g.role]?.art==='melee'?NamedPortraits.unit(RACES[g.race]?.melee||'hum_foot'):NamedPortraits.town(g.role,t,g.race,g)
};
// Givers use civilian portraits by trade, with troop art for the captain.
const GIVER_LOOK={reeve:{look:'steward'},herder:{look:'folk'},captain:{look:'guard',art:'melee'},steward:{look:'steward'},
  merchant:{look:'merchant'},tanner:{look:'smith'},innkeeper:{look:'innkeeper'},priest:{look:'priest'}};
/* quests told in a talk (story/questtalk.js; the owner, 2026-12-04: "some quest has to deliver a message to someone, or have to talk
   to submit quest"): ask, a giver's words when you come with something for them; then your line and theirs by
   what you came for: report (a deed done), hand (goods or troops handed over), letter (a courier's, its seal whole or broken),
   word (a message given: yours, theirs, and the answer they send back with you), back (that answer brought home). {title} the
   quest's, {from} who sent it, {to} who it is for, {words} the message, {answer} the answer. Theirs picked by the quest's number */
const QUEST_TALK={ask:'You are back. Well?',
  report:{you:'It is done: {title}.',they:['Good. I knew I asked the right one. Here, as promised.','So it is. You have earned this.','Then we sleep easier for it. Take your pay.']},
  hand:{you:'Here, as you asked: {title}.',they:['All there. You have my thanks, and your pay.','Good. That will see us through.']},
  letter:{you:'A letter for you, from {from}.',sealed:'The seal is whole. Good. Here, for your ride.',broken:'This seal is broken. You will be paid, but not in full.'},
  word:{you:'Word from {from}: ‘{words}’',they:['I hear it. Thank you for bringing it so far.','So that is how it stands. My thanks.'],answer:'Take this back to {from}: ‘{answer}’'},
  back:{you:'{to} sends answer: ‘{answer}’',they:['So that is how it stands. Thank you.','Good. That is what I needed to hear.']}};
/* the dialogue box (ui/dialoguebox.js; doc/DIALOGUE_DESIGN.md §11): on (false: the talk's old window); cps, the letters a second its
   words come at (Settings → Interface → Typing dialogue); lift, the most of the screen's height the map's camera is lowered by to keep
   you and the one you talk with above the box; ring, px past their figure the ring round them stands */
const DIALOGUE_BOX={on:true,cps:60,lift:.3,ring:4};
/* a word over someone's head on the map (ui/speech.js Speech): shown hold seconds and per more a letter, max at most; then none
   from them for cool; faded over fade; its rows broken at w css px, size px Arial, line px a row; pad, its margins; its tail; up,
   px over their head; its colours; a timer's bar (bar px high) */
const SPEECH={hold:2.2,per:.04,max:5,cool:1,fade:.2,w:120,size:11,line:13,pad:[6,3],tail:4,up:2,bar:3,
  fill:'#fbf3dd',edge:'#3a2a1c',ink:'#2a1d12',track:'#5a4a38',fillBar:'#e8b94a'};
