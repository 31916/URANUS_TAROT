'use strict';

// Use the same spread coordinates, draw IDs and orientations in either language.
const englishSpreads={
 timeline:['Three-card spread','Follow a situation through time','Read the past, the present and the near future.'],
 hexagram:['Hexagram','Explore a relationship','Seven cards connect your feelings, the other person’s perspective and a possible direction.'],
 relation:['Relationship spread','Understand a connection','Explore what matters to you, what happens between you and how to approach the next conversation.',['What matters to you','Between you','Your next conversation']],
 fork:['Two paths','Compare two choices','Trace each path from its first step to what might follow.',['Your deciding principle','First steps on A','Further along A','First steps on B','Further along B']],
 celtic:['Celtic Cross','Look at the wider picture','Ten cards explore what is happening, what lies beneath it and where it may lead.',['The situation','The crossing influence','Your aim','The foundation','The receding past','The near future','Your part','Your surroundings','Hopes and fears','The likely direction']],
 daily:['Daily card','Draw a card for today','A focus, a moment to notice and a practical step.',['Today’s focus']]
};
for(const [id,[name,title,detail,roles]] of Object.entries(englishSpreads)){
 Object.assign(spreads[id],{name,title,detail});
 if(roles)spreads[id].roles=roles;
}
for(const [id,name] of Object.entries({work:'Work & study',love:'Love',social:'Relationships',path:'Life choices',daily:'Daily card'}))themes[id].name=name;

// Each orientation has its own image reading, practical action and question.
const englishDeck=[
 ['The Fool',
  ['Curiosity · Beginnings','The traveller looks up from the edge of a cliff. A first step can teach you something that planning alone cannot.','Try a small, reversible version of an idea.','What would you try if you only had to try it once?'],
  ['Haste · Footing','The little dog draws attention to the ground beneath the traveller. Enthusiasm may have carried you past a detail that matters.','Check the time, cost or promise before setting off.','Which detail would change your decision?']],
 ['The Magician',
  ['Skill · Initiative','The tools are already on the table. Something you know how to do is ready to become useful.','Use one familiar tool to make a first attempt.','Which skill have you been waiting for permission to use?'],
  ['Distraction · Display','A table full of tools can look impressive while nothing takes shape. An attractive method may be distracting you from the task.','Name the outcome before choosing a tool.','What would count as real progress?']],
 ['The High Priestess',
  ['Listening · Intuition','The scroll rests partly hidden in her lap. An impression may deserve attention before you can quite explain it.','Write down what you noticed before asking for advice.','What keeps returning when the room goes quiet?'],
  ['Noise · Uncertainty','Behind the veil, little is clear. Too many interpretations can make your own observations hard to hear.','Separate one thing you know from one thing you suspect.','Which impression still needs evidence?']],
 ['The Empress',
  ['Care · Growth','Grain grows around a seated figure. What seems to flourish on its own has depended on steady care.','Give time or attention to something already growing.','What responds well to gentle, regular care?'],
  ['Depletion · Boundaries','Even fertile ground needs time to recover. Giving more may cost you the very energy that made your care possible.','Set aside a little time that has no obligation attached.','What do you need in order to keep giving freely?']],
 ['The Emperor',
  ['Structure · Responsibility','The stone throne suggests a dependable framework. Clear limits can give others room to act with confidence.','Make one responsibility or deadline explicit.','Which boundary would make the situation easier?'],
  ['Rigidity · Control','A throne carved from stone does not bend. A rule that once kept things orderly may now prevent a sensible adjustment.','Ask what the rule was meant to protect.','Where would a little flexibility help?']],
 ['The Hierophant',
  ['Tradition · Guidance','Two students listen to a teacher. A shared practice can give you a starting point and someone to learn from.','Ask an experienced person how they handle one specific difficulty.','Which part of the advice fits your experience?'],
  ['Conformity · Doubt','The students face the same teacher, yet they may need different answers. An inherited expectation deserves a closer look.','Put the advice into your own words and test whether you agree.','Whose standard are you trying to meet?']],
 ['The Lovers',
  ['Choice · Accord','Two figures stand in the open. Agreement becomes possible when each person can say what the choice means to them.','Say which value you want your next decision to protect.','What are you willing to choose openly?'],
  ['Mixed priorities · Tension','Facing the same decision does not guarantee wanting the same thing. A difference in priorities may be asking to be named.','Ask about the point where your preferences diverge.','What have you assumed was already agreed?']],
 ['The Chariot',
  ['Direction · Resolve','Two sphinxes face outward. Moving forward takes a clear direction even when your impulses pull apart.','Choose one destination for your effort today.','What can you leave for a later journey?'],
  ['Overreach · Friction','The team in front of the chariot is pulling unevenly. Pushing harder could magnify the mismatch.','Pause and check whether the pace or the destination needs adjusting.','Which demand is pulling against the others?']],
 ['Strength',
  ['Patience · Courage','A gentle hand rests on the lion. Steadiness can accomplish what force would only provoke.','Give a difficult response a moment before speaking.','What would quiet courage look like here?'],
  ['Strain · Self-doubt','Holding the lion close takes energy. Keeping up a brave appearance may be costing more than you realise.','Reduce one demand and ask for a little help.','Where have you mistaken exhaustion for weakness?']],
 ['The Hermit',
  ['Reflection · Discernment','The lantern lights a small patch of ground. You may only need enough clarity for the next step.','Take a quiet interval to write down your own answer.','What can you see without looking for anyone’s approval?'],
  ['Isolation · Distance','A lantern held too far away cannot light a shared path. Time alone may have stopped bringing fresh insight.','Tell one trusted person what you have been turning over.','Which question is ready for a second perspective?']],
 ['Wheel of Fortune',
  ['Timing · Change','The wheel turns while figures rise and fall around it. A shift in circumstances can open a different option.','Look again at one opportunity whose timing was previously wrong.','What is possible now that was difficult before?'],
  ['Repetition · Delay','A turning wheel can bring a familiar difficulty round again. Recognising the pattern gives you a choice about your response.','Change one part of your usual response to a setback.','Which part of this pattern is within reach?']],
 ['Justice',
  ['Balance · Accountability','The scales weigh consequences while the sword marks a decision. Give the same care to the evidence on both sides.','Check a fact before assigning responsibility.','Would the same standard feel fair if the roles were reversed?'],
  ['Bias · Imbalance','One side of the scales may be carrying evidence the other side has never been asked to provide.','Invite the missing perspective before reaching a verdict.','Whose account has had the least room?']],
 ['The Hanged Man',
  ['Pause · Perspective','Suspended by one foot, the figure sees familiar ground from another angle. A pause can reveal an overlooked choice.','Describe the situation from someone else’s seat.','What becomes visible when you stop trying to force an answer?'],
  ['Stalling · Sacrifice','An uncomfortable pause can outlast its purpose. Waiting needs a reason and a point at which to review it.','Give one delayed decision a review date.','What would make the wait worthwhile?']],
 ['Death',
  ['Ending · Transition','The rider passes people of every station. A chapter reaching its end can free attention for what comes next.','Finish or release one obligation that has run its course.','What no longer needs to come with you?'],
  ['Attachment · Resistance','The figures meet the rider in different ways. Part of you may still be negotiating with a change already under way.','Name one thing you can keep and one thing you can let go.','What do you fear losing alongside the change?']],
 ['Temperance',
  ['Adjustment · Cooperation','Water passes between two cups. Finding the right mixture takes a series of small adjustments.','Change one ingredient of your routine and observe the effect.','Which two needs could share the available space?'],
  ['Excess · Uneven pace','Pouring faster does not bring the cups into balance. A mismatch of pace may account for recent friction.','Ease one extreme before adding anything new.','Where is the balance costing you too much effort?']],
 ['The Devil',
  ['Habit · Attachment','The chains around the figures hang loosely. A habit may persist because its immediate reward is easy to recognise.','Notice what happens just before you repeat a familiar pattern.','What does the habit give you in the short term?'],
  ['Release · Agency','A loose chain leaves room to move. Recognising an attachment can be the beginning of a different choice.','Remove one cue that draws you back into an unwanted habit.','Which small freedom can you exercise today?']],
 ['The Tower',
  ['Disruption · Revelation','Lightning exposes the inside of the tower. A sudden change may show where an arrangement was already under strain.','Check what is still dependable before deciding what to rebuild.','Which assumption has the change called into question?'],
  ['Avoidance · Repair','The tower calls attention to a crack that has been easy to overlook. An early repair can spare a larger disruption.','Address one manageable fault while you have room to act.','What warning have you been explaining away?']],
 ['The Star',
  ['Renewal · Hope','The figure pours water onto land and into the pool. Recovery can begin with a modest act that replenishes you.','Return to one practice that leaves you feeling restored.','What makes hope feel tangible rather than distant?'],
  ['Discouragement · Rest','The stars remain overhead even when you cannot take comfort from them. Small signs of recovery may be easy to miss.','Write down one change for the better, however slight.','What would make the next hour a little gentler?']],
 ['The Moon',
  ['Uncertainty · Instinct','A path winds between two towers in moonlight. An uneasy impression matters, but the light has not revealed every detail.','Ask one direct question about what remains unclear.','Which part did you observe and which part did you imagine?'],
  ['Clarification · Recognition','As the eye adjusts to moonlight, a shape becomes easier to recognise. A worry may now be specific enough to investigate.','Check one assumption against something you can verify.','What has become clearer since you first felt unsure?']],
 ['The Sun',
  ['Joy · Openness','The child rides openly beneath a bright sun. A success can be easier to recognise when you share it.','Tell someone exactly what went well.','Which part of this experience would you like to repeat?'],
  ['Pressure · Modest joy','Being expected to shine can make small pleasures feel inadequate. You have room to acknowledge tiredness as well as delight.','Choose one enjoyable thing that no one needs to see.','What feels good when there is nothing to prove?']],
 ['Judgement',
  ['Response · Renewal','The figures rise at the sound of a trumpet. An unfinished matter may deserve a fresh response.','Return to one conversation or task with what you know now.','What would you say differently given another chance?'],
  ['Self-criticism · Hesitation','A call can be hard to hear over an old verdict about yourself. Earlier mistakes need not decide your next response.','Describe one thing you would change if you tried again.','Which old judgement no longer fits the facts?']],
 ['The World',
  ['Completion · Integration','A wreath surrounds the dancer. Separate efforts have come together into something you can recognise as complete.','Mark a milestone and acknowledge what helped you reach it.','Which lesson will you carry into the next chapter?'],
  ['Loose ends · Closure','The wreath suggests a circle nearly closed. One unfinished detail may be keeping a larger effort on your mind.','Choose a clear stopping point and finish the step that leads to it.','What would allow you to call this complete?']]
];

function readCard(pick){
 const [name,up,down]=englishDeck[pick.id];
 const [keywords,meaning,action,question]=pick.reversed?down:up;
 return {...pick,name,sign:pick.reversed?'Reversed':'Upright',keywords,meaning,action,question,focus:keywords.split(' · ')[0].toLowerCase()};
}
function cardLabel(card){return card.name+' ('+card.sign.toLowerCase()+')';}
function positionName(i,count){
 const roles=count===7?['Past','Present','Near future','Advice','Their perspective','Your feelings','Likely direction']:['Past','Present','Near future','The obstacle','A way forward'];
 return roles[i];
}
const situations={love:'your relationship',work:'your work or studies',social:'this connection',path:'the choice ahead',daily:'your day'};

function englishPosition(cards,i,mode,theme,labels){
 const c=cards[i],focus=c.focus,context=situations[theme];
 if(mode==='daily')return c.action;
 if(mode==='fork'){
  if(!i)return 'Use '+focus+' as a lens for comparing the two paths. '+c.question;
  const choice=choiceTitle(labels,i<3?0:1);
  return i%2?'An early question for “'+choice+'” is whether there is room for '+focus+'. '+c.action:
   'Further along “'+choice+'”, the theme to watch is '+focus+'. '+c.question;
 }
 if(mode==='relation')return [
  'You may value '+focus+' more than you have been able to say. '+c.question,
  'Look for signs of '+focus+' in how you respond to each other. '+c.meaning,
  'For your next conversation, try this. '+c.action][i];
 if(mode==='celtic')return [
  'The present issue in '+context+' turns on '+focus+'. '+c.question,
  'The crossing card asks how '+focus+' complicates the situation. '+c.question,
  'The aim behind your efforts may involve '+focus+'. '+c.question,
  'Underneath the visible issue lies a pattern of '+focus+'. '+c.meaning,
  'An earlier experience of '+focus+' still colours how you see '+context+'.',
  'The next development may give '+focus+' a more visible role. '+c.action,
  'Your own contribution begins with something within reach. '+c.action,
  'Notice where the people around you encourage or resist '+focus+'. '+c.question,
  'Consider what you hope to gain from '+focus+', and what about it unsettles you.',
  'If the present pattern continues, '+focus+' is likely to shape '+context+'. '+c.action][i];
 if(i===0)return 'Look back at a moment when '+focus+' shaped '+context+'. '+c.question;
 if(i===1)return 'Right now, pay attention to '+focus+' in '+context+'. '+c.action;
 if(i===2)return 'In the near future, watch how '+focus+' changes what feels possible. '+c.question;
 if(mode==='hexagram')return [
  'The advice is practical. '+c.action,
  'The card suggests asking how the other person experiences '+focus+', and giving them room to answer.',
  'Your feelings may be tied to '+focus+'. '+c.question,
  'The direction of this connection depends in part on how you handle '+focus+'. '+c.action][i-3];
 return i===3?'The obstacle may be easy to recognise through this question. '+c.question:'To work with the obstacle, try this step. '+c.action;
}
function englishSummary(cards,mode,theme,labels){
 const first=cards[0],last=cards.at(-1);
 if(mode==='daily')return [
  ['Today’s focus',[cardLabel(first)+'\n'+first.meaning]],
  ['A moment to notice',[first.question+' Keep it in mind when a familiar situation comes up, and notice which detail changes your answer.']],
  ['One thing to try',[first.action+' This evening, recall what happened when you tried it.']]];
 const note=i=>roleTitle(mode,i,labels)+' · '+cardLabel(cards[i])+'\n'+englishPosition(cards,i,mode,theme,labels);
 let opening;
 if(mode==='fork'){
  opening='Weigh both paths against '+first.focus+'. “'+choiceTitle(labels,0)+'” moves from '+cards[1].focus+' toward '+cards[2].focus+'. “'+choiceTitle(labels,1)+'” brings '+cards[3].focus+' into a question of '+last.focus+'.';
 }else if(mode==='celtic'){
  opening='The central tension in '+situations[theme]+' is between '+first.focus+' and '+cards[1].focus+'. Your aim is '+cards[2].focus+', but the outcome card asks you to make room for '+last.focus+'.';
 }else if(mode==='hexagram'){
  opening='A relationship shaped by '+first.focus+' now brings up '+cards[1].focus+'. As '+cards[2].focus+' comes into view, balance your need for '+cards[5].focus+' with their possible need for '+cards[4].focus+'. The advice card points to '+cards[3].focus+' as a way to approach '+last.focus+'.';
 }else if(mode==='relation'){
  opening='You bring '+first.focus+' to this connection. Look for '+cards[1].focus+' in the exchanges between you, and let '+last.focus+' guide the next conversation.';
 }else{
  opening='In '+situations[theme]+', a past marked by '+first.focus+' meets a present question of '+cards[1].focus+'. The next step calls for '+cards[2].focus+'.';
  if(cards[3])opening+=' Watch for '+cards[3].focus+' as a sticking point.';
  if(cards[4])opening+=' The fifth card suggests working with it through '+cards[4].focus+'.';
 }
 return [
  ['The overall picture',[opening]],
  ['Reading the spread',cards.slice(0,-1).map((_,i)=>note(i))],
  ['Where this leads',[note(cards.length-1)]]];
}
