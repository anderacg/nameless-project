'use strict';
/* Campaign choices share the world setup tabs and the quest journal's action bar. */
function campaignSetup(S){
  const choice=(id,label)=>'<button class="btn sm'+((S.ambition||'')===id?' on':'')+'" type="button" data-act="ws-ambition" data-arg="'+id+'" aria-pressed="'+((S.ambition||'')===id)+'">'+label+'</button>';
  return '<div class="lab">Hero’s ambition</div><div class="tabs" role="group" aria-label="Hero’s ambition">'+
    Object.entries(CAMPAIGN_GOALS).map(([id,g])=>choice(id,g.title)).join('')+choice('','Choose later')+'</div>'+
    '<p class="muted">'+(CAMPAIGN_GOALS[S.ambition]?.tag||'Choose your goal in Quests when you’re ready.')+'</p>'+
    '<button class="btn sm'+(S.guide===false?'':' on')+'" type="button" data-act="ws-guide" aria-pressed="'+(S.guide!==false)+'">First Steps '+(S.guide===false?'off':'on')+'</button>';
}
function campaignJournalActions(){
  const open=!Campaign.ambition()&&QuestChain.once('campaign:ambition')==null;
  const guide=!Campaign.guide()&&QuestChain.once('campaign:first-steps')==null;
  return open||guide?'<div class="btns">'+(open?qwBtn('ambition-open','','Choose an ambition','','primary'):'')+(guide?qwBtn('ambition-guide','','Start First Steps'):'')+'</div>':'';
}
function campaignQuestBody(it){
  const q=it.q,guide=q instanceof FirstStepsQuest,head=qwHead(it,htmlText(q.title)),actions=qwButtons(it,q.goal());
  const objective='<div class="fb-qobjective">'+fbIcon(q.ambition==='ruler'?'crown':'region',24)+'<span>'+htmlText(q.todo())+'</span></div>';
  if(q.stage==='choose')return head+objective+
    Object.entries(CAMPAIGN_GOALS).map(([id,g])=>railRow(g.title,g.about,qwBtn('ambition-choose',id,g.tag,'','primary'))).join('')+
    (G.ambitionNotice?'<p class="bad" role="status">'+htmlText(G.ambitionNotice)+'</p>':'');
  const steps='<ol class="fb-qsteps">'+q.steps().map(([s,done])=>'<li class="'+(done?'good':'')+'">'+s+'</li>').join('')+'</ol>';
  const readiness=guide||!q.readiness?'':q.readiness();
  const extras=guide?'<div class="btns">'+(q.lessons.pay?qwBtn('ambition-claim','','Claim First Steps rewards','','primary'):'')+
    qwBtn('ambition-skip','','Skip First Steps')+'</div>':readiness?'<p class="muted">'+htmlText(readiness)+'</p>':'';
  const why=q.stage==='recognition'?q.crownWhy():null;
  const crown=why!==null?'<div class="btns">'+qwBtn('ambition-crown','','Accept the crown',htmlText(why),'primary')+'</div>':'';
  return head+objective+actions+extras+steps+crown+fbRewards(q.reward,q.earned());
}
function showCampaignQuest(q){
  if(q){const s=qwState();s.sel=q.journalKey;s.tab='main';s.open=true}
  renderQuests();updateHUD(true);
}
onAct('ambition-',(a,arg)=>{
  if(a==='ambition-challenge'){
    const l=G.enc?.kind==='lord'&&G.enc.ref;
    if(G.mode==='dialog'&&l&&!l.dead&&!l.inside&&!l.fight&&Campaign.rival(l)){
      return startEncounter({kind:'lord',ref:l,list:l.troops.slice(),title:'Challenge to '+htmlText(l.name),mine:true});
    }
    return;
  }
  if(G.mode!=='quests')return;
  if(a==='ambition-open'||a==='ambition-guide'){
    G.ambitionNotice='';showCampaignQuest(Campaign.start(a==='ambition-open'?'heroambition':'firststeps'));return;
  }
  if(a==='ambition-choose'){
    const q=Campaign.ambition();if(!q||q.stage!=='choose')return;
    const need={rivals:'pair of rivals',apex:'hunting ground',ruler:'settlement'};
    G.ambitionNotice=q.choose(arg)?'':'No reachable '+(need[arg]||'destination')+' is known from this land. Choose another ambition or try from another region.';
    if(q.stage!=='choose')QuestTrack.set(q.journalKey);
    showCampaignQuest(q);return;
  }
  if(a==='ambition-crown'){
    const q=Campaign.ambition();if(q?.proclaim())showCampaignQuest(null);return;
  }
  const q=Campaign.guide();if(!q)return;
  if(a==='ambition-claim')q.complete();
  else if(a==='ambition-skip')q.skip();
  showCampaignQuest(null);
});
