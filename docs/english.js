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

// Each theme has its own concrete situation and response for both faces of each card.
const themeReadings={
 love:[
  [ // The Fool
   ["the thrill of getting to know someone", "suggest something neither of you has tried"],
   ["a promise made in the excitement of the moment", "check what each of you understood when you last made plans"]],
  [ // The Magician
   ["the difference it makes when one of you takes the initiative", "say plainly what you would like to happen next"],
   ["charming words that have yet to become action", "ask for one small gesture you could actually count on"]],
  [ // The High Priestess
   ["something you notice in the pauses between conversations", "give a quiet impression time to become a clear question"],
   ["a silence you may be reading too much into", "ask about the silence without supplying the answer"]],
  [ // The Empress
   ["the care you show in everyday gestures", "make time for something the two of you enjoy doing slowly"],
   ["the strain of being the one who always gives", "ask the other person to take on something you usually do for both of you"]],
  [ // The Emperor
   ["an agreement that makes it easier to rely on each other", "agree on what each of you can reasonably expect"],
   ["a rule one person seems to set for both of you", "ask which decisions each of you wants a say in"]],
  [ // The Hierophant
   ["the example set by couples you grew up around", "talk about which traditions you would like to keep"],
   ["an inherited idea of how a relationship should look", "decide together which expectations actually fit"]],
  [ // The Lovers
   ["a choice that asks you to be honest about your values", "tell each other what matters most about this decision"],
   ["different meanings attached to the same promise", "ask what saying yes would mean to each of you"]],
  [ // The Chariot
   ["the momentum of making plans together", "agree on a next step you both want"],
   ["a difference in how quickly you want things to move", "ask whether the pace feels right to both of you"]],
  [ // Strength
   ["the patience it takes to have a difficult conversation", "listen to the answer before preparing your reply"],
   ["the effort of appearing fine when something hurts", "say what is costing you energy"]],
  [ // The Hermit
   ["the need for a little space to understand your feelings", "take some time alone and agree when to talk again"],
   ["a silence that has begun to feel like distance", "open the conversation with one thing you are willing to share"]],
  [ // Wheel of Fortune
   ["a change in timing that makes meeting easier", "notice whether an old invitation is possible now"],
   ["an argument that keeps coming back in a familiar form", "change how you open the next difficult conversation"]],
  [ // Justice
   ["a question about whether the give and take feels fair", "compare what each of you has been carrying"],
   ["an imbalance that one of you may barely notice", "describe one instance of unfairness in concrete terms"]],
  [ // The Hanged Man
   ["a pause that lets you see their side of an issue", "ask how the situation looks from where they stand"],
   ["an arrangement that leaves one of you waiting indefinitely", "agree on when to revisit the unanswered question"]],
  [ // Death
   ["the end of an old way of relating", "talk about what no longer works and what you still want to keep"],
   ["the wish to recover an earlier version of the relationship", "name one change you cannot undo and one choice you still have"]],
  [ // Temperance
   ["the adjustments that make two different rhythms compatible", "try a small change to how you spend time together"],
   ["a mismatch between how much time each of you has to give", "talk about a rhythm that both of you can sustain"]],
  [ // The Devil
   ["a familiar habit that keeps drawing you back together", "notice what happens just before the pattern repeats"],
   ["a chance to break a familiar pattern", "choose one moment to respond differently"]],
  [ // The Tower
   ["a surprise that exposes an old tension", "check what you can still rely on before deciding what to change"],
   ["a difficult subject you have both been skirting", "bring up one specific concern while it is still manageable"]],
  [ // The Star
   ["a small gesture that makes trust feel possible again", "make time for an ordinary moment of kindness"],
   ["disappointment that makes a kind gesture hard to trust", "look for a small, consistent gesture rather than a grand promise"]],
  [ // The Moon
   ["a message whose meaning is still unclear", "ask what they meant before acting on your first impression"],
   ["a worry that is finally specific enough to discuss", "ask directly about the detail that has been bothering you"]],
  [ // The Sun
   ["the simple pleasure of enjoying each other’s company", "say which ordinary moment you would like to repeat"],
   ["the pressure to look happier together than you feel", "allow an honest answer when you ask how things are"]],
  [ // Judgement
   ["a conversation you now have the words to reopen", "offer the reply you could not give at the time"],
   ["an old mistake that still colours how you see yourself", "ask what has changed since that difficult moment"]],
  [ // The World
   ["a milestone you can recognise together", "talk about what it took to reach this point"],
   ["a conversation that still needs a proper ending", "ask whether either of you has something left to say"]]
 ],
 work:[
  [ // The Fool
   ["a new assignment with room to experiment", "try one small part before committing to the whole project"],
   ["a deadline accepted before the work was clear", "check what is involved before promising a date"]],
  [ // The Magician
   ["a skill you already have but seldom use", "put a neglected skill to work on one concrete task"],
   ["a polished plan that has yet to deliver", "choose a result you can demonstrate"]],
  [ // The High Priestess
   ["an observation you have not yet had time to investigate", "write down what you noticed before inviting other opinions"],
   ["mixed advice that makes your own observations hard to hear", "check one claim against the work in front of you"]],
  [ // The Empress
   ["work that improves with regular attention", "protect a little time for the project that is growing"],
   ["the cost of keeping everyone else’s work on track", "hand one responsibility back to its owner"]],
  [ // The Emperor
   ["clear responsibilities and a workable routine", "give one task an owner and a deadline"],
   ["a procedure that has outlived its purpose", "ask what the rule protects before proposing a change"]],
  [ // The Hierophant
   ["a method learned from someone more experienced", "ask a teacher or colleague to show you how they do it"],
   ["advice that does not quite match your experience", "test the advice on a real example"]],
  [ // The Lovers
   ["a decision about what your work is for", "compare your options against the value you least want to compromise"],
   ["two priorities competing for the same hours", "decide which promise takes precedence this week"]],
  [ // The Chariot
   ["several tasks finally pulling in one direction", "choose a single objective for the next stretch of work"],
   ["too many urgent demands pulling you off course", "renegotiate one deadline before taking on another task"]],
  [ // Strength
   ["a demanding task that rewards steady practice", "work through one difficult part at a manageable pace"],
   ["the strain of pushing through tiredness", "ask for help with the most tiring part of the work"]],
  [ // The Hermit
   ["a question that deserves uninterrupted attention", "set aside a quiet interval to work it through"],
   ["a problem you have been trying to solve alone", "show one unfinished piece to someone you trust"]],
  [ // Wheel of Fortune
   ["a change in circumstances that opens a door", "revisit an opportunity that came too early last time"],
   ["a recurring delay with a recognisable cause", "alter one step in the routine that keeps holding you up"]],
  [ // Justice
   ["the terms on which your work will be assessed", "ask for the criteria before judging your progress"],
   ["uneven expectations about who does what", "compare the agreed responsibilities with the actual workload"]],
  [ // The Hanged Man
   ["a pause in progress that offers a different angle", "describe the problem from the point of view of the person using your work"],
   ["a project on hold with no clear next decision", "set a review date and say what information you need by then"]],
  [ // Death
   ["a task or method that has run its course", "finish one old commitment before starting another"],
   ["a familiar routine that is difficult to give up", "keep the useful skill even if you retire the old method"]],
  [ // Temperance
   ["a workable balance between effort and recovery", "adjust one part of the schedule and see how the rest responds"],
   ["a pace of work that is hard to maintain", "reduce the heaviest demand before adding a new one"]],
  [ // The Devil
   ["a short-term reward that keeps an unhelpful habit going", "change one cue that pulls you away from your chosen task"],
   ["a habit that no longer has to dictate your working day", "remove a small obstacle to the way you want to work"]],
  [ // The Tower
   ["a disruption that reveals a weakness in the plan", "stabilise the most important part of the work first"],
   ["a fault you have been meaning to fix", "repair a small fault before building more work on top of it"]],
  [ // The Star
   ["the renewed energy that follows a little rest", "return to the part of the work that first interested you"],
   ["the feeling that progress is too slow to count", "compare one piece of work with an earlier attempt"]],
  [ // The Moon
   ["unclear instructions that leave room for guesswork", "ask for an example of what is expected"],
   ["a confusing requirement beginning to make sense", "confirm your new understanding with a worked example"]],
  [ // The Sun
   ["a result you can take genuine pride in", "share what worked and acknowledge who helped"],
   ["a success that feels less satisfying than you expected", "name the part of the work you actually enjoyed"]],
  [ // Judgement
   ["an opportunity to revisit unfinished work with better judgement", "try the difficult part again using what you have learned"],
   ["an old assessment that has come to feel like a permanent verdict", "compare an old assessment of your work with what you can do today"]],
  [ // The World
   ["a piece of work ready to be brought to a close", "mark what you have finished and record what you learned"],
   ["an almost finished task with one loose end", "agree on the last step that would make the work complete"]]
 ],
 social:[
  [ // The Fool
   ["the ease of a first invitation", "invite someone along without making it a big occasion"],
   ["an invitation whose details were left vague", "agree on a time and place before counting on it"]],
  [ // The Magician
   ["the difference a personal invitation can make", "ask someone directly for the help you need"],
   ["an offer that sounds better than it works in practice", "check what the person offering help can actually do"]],
  [ // The High Priestess
   ["an unspoken shift in the room", "leave enough quiet for someone else to speak"],
   ["an impression formed at second hand", "speak to the person involved before drawing a conclusion"]],
  [ // The Empress
   ["the small acts that make someone feel welcome", "offer a specific kindness you can sustain"],
   ["the expectation that you will always be available", "say when you can help and when you need to rest"]],
  [ // The Emperor
   ["a boundary that makes time together easier", "say where your limit is while it is still easy to discuss"],
   ["a habit of deciding things on someone else’s behalf", "give the other person a real choice"]],
  [ // The Hierophant
   ["a custom that helps people feel they belong", "ask what a shared tradition means to the people who keep it"],
   ["pressure to fit in with the group", "say which part of the custom feels uncomfortable"]],
  [ // The Lovers
   ["an agreement reached by speaking frankly", "name the point on which you genuinely agree"],
   ["a difference of opinion beneath an apparent agreement", "ask where your expectations part company"]],
  [ // The Chariot
   ["the energy of working towards a common goal", "give a shared plan a clear destination"],
   ["people pulling a shared plan in different directions", "check that everyone is still aiming for the same thing"]],
  [ // Strength
   ["the trust that comes from a measured response", "give someone time to finish a difficult thought"],
   ["the pressure to keep the peace single-handedly", "let someone know where your patience is wearing thin"]],
  [ // The Hermit
   ["the distance that helps you find your own words", "think through what you want to say before reaching out"],
   ["a gap in contact that is getting harder to bridge", "send a small invitation that is easy to answer"]],
  [ // Wheel of Fortune
   ["an unexpected chance to reconnect", "make room for a conversation that was difficult to arrange before"],
   ["a pattern you keep falling into together", "try a different response at the point where the pattern begins"]],
  [ // Justice
   ["the need to hear both accounts of an incident", "give each person an uninterrupted chance to speak"],
   ["a judgement made before every voice was heard", "ask whose account is missing"]],
  [ // The Hanged Man
   ["a chance to reconsider an interaction", "let the first interpretation settle before responding"],
   ["the cost of always being the one who makes allowances", "ask for a change that would make the arrangement fairer"]],
  [ // Death
   ["a change in the part you play in someone’s life", "acknowledge what has changed between you"],
   ["an expectation left over from an earlier friendship", "ask what kind of contact fits your lives now"]],
  [ // Temperance
   ["the give and take that lets two people meet halfway", "offer a compromise small enough to try this week"],
   ["a compromise that has become one-sided", "say which adjustment you need the other person to make"]],
  [ // The Devil
   ["an obligation you follow without asking whether you agreed to it", "check which part of the obligation is really yours"],
   ["a chance to step out of an unwanted role", "turn down one request you would once have accepted automatically"]],
  [ // The Tower
   ["a disagreement that brings something unspoken into the open", "make space to hear what the disagreement revealed"],
   ["a tension that is easier to address early", "raise a concern privately before frustration grows"]],
  [ // The Star
   ["a sign of goodwill after a difficult spell", "acknowledge a small effort to reconnect"],
   ["a loss of confidence about reaching out", "start with a low-pressure invitation"]],
  [ // The Moon
   ["an impression that may owe more to worry than to what was said", "check what you heard with the person who said it"],
   ["a misunderstanding you can now put into words", "compare what was meant with what was heard"]],
  [ // The Sun
   ["the ease of a conversation in which nobody has to perform", "tell someone what you appreciated about your time together"],
   ["the effort of looking cheerful for everyone else", "give someone a truthful answer about how you are doing"]],
  [ // Judgement
   ["a chance to clear the air after a conversation ended badly", "reach out with a specific acknowledgement"],
   ["a label that no longer fits the person in front of you", "let the present conversation count on its own terms"]],
  [ // The World
   ["a shared effort that has come full circle", "thank someone for their particular part in it"],
   ["unfinished business after an apparent goodbye", "check whether a final conversation would be welcome"]]
 ],
 path:[
  [ // The Fool
   ["a path you have never tried", "give it a trial run while you can still change course"],
   ["an attractive option with a cost you have yet to check", "find out what the first month would actually involve"]],
  [ // The Magician
   ["a possibility you already have the means to test", "make a working version with what you have"],
   ["an impressive option with little to show for it", "look at an ordinary day on that path before choosing it"]],
  [ // The High Priestess
   ["a preference you can hear when the advice dies down", "spend a little time with the choice before discussing it"],
   ["other people’s expectations crowding out your own", "separate what you know from what you have been told"]],
  [ // The Empress
   ["a possibility that needs time and care to grow", "look at what would sustain this choice after the first few weeks"],
   ["a commitment that would leave little energy for yourself", "allow for recovery time when comparing the options"]],
  [ // The Emperor
   ["the security of a dependable arrangement", "find out which commitments would give you a sound footing"],
   ["a plan so rigid that it leaves no room to adapt", "identify one condition you could renegotiate"]],
  [ // The Hierophant
   ["a familiar route with people who can guide you", "ask someone with experience of the path you are considering what surprised them"],
   ["a version of success that may belong to someone else", "describe a good day on your own terms"]],
  [ // The Lovers
   ["two worthwhile options that ask different things of you", "choose the trade-off you can live with"],
   ["a choice held up by conflicting loyalties", "name the person or value each option serves"]],
  [ // The Chariot
   ["a direction you are ready to pursue", "pick a first milestone you can recognise when you reach it"],
   ["pressure to move before you know where you want to go", "slow the decision down long enough to compare destinations"]],
  [ // Strength
   ["the courage to take a modest but demanding step", "choose a challenge you can approach with patience"],
   ["the fear that needing support makes a choice impossible", "find out what help would actually be available"]],
  [ // The Hermit
   ["an answer that emerges when you step away from other opinions", "consider each option in private before comparing notes"],
   ["a decision that has been going round in your head", "talk it through with someone who will leave the choice to you"]],
  [ // Wheel of Fortune
   ["an option made possible by a change of timing", "check again on a door that used to be closed"],
   ["a familiar problem that could follow you into either option", "work out which part of the pattern you can change"]],
  [ // Justice
   ["a decision with consequences for more than one person", "check who bears the cost of each option"],
   ["a comparison that gives one option an unfair advantage", "apply the same test to both paths"]],
  [ // The Hanged Man
   ["the value of seeing the choice from another angle", "ask what you would notice if you could postpone the decision briefly"],
   ["a decision postponed without a clear reason", "set a date to review what waiting has achieved"]],
  [ // Death
   ["a chapter you are ready to close", "decide what you want to carry into the next part of your life"],
   ["the fear of losing something familiar", "separate what you would really lose from what could come with you"]],
  [ // Temperance
   ["an alternative that combines parts of both plans", "test whether the two options have to be mutually exclusive"],
   ["two commitments that may not fit in the same week", "put both options on an actual calendar"]],
  [ // The Devil
   ["the pull of an option that is hard to refuse", "weigh its immediate reward against the freedom it would cost"],
   ["a freedom you did not realise you had", "test whether a presumed restriction still applies"]],
  [ // The Tower
   ["a change that calls a basic assumption into question", "recheck the facts your plans depended on"],
   ["a weak point you can still repair", "find out what it would take to make the risk manageable"]],
  [ // The Star
   ["a possibility that makes the future feel more open", "take one modest step towards the option that restores your energy"],
   ["doubt about whether a hoped-for option is realistic", "look for one piece of evidence that would help you decide"]],
  [ // The Moon
   ["an important unknown in the choice ahead", "identify the fact that would make the biggest difference"],
   ["a question you can finally investigate", "check the assumption that has been hardest to pin down"]],
  [ // The Sun
   ["a clear glimpse of what a satisfying day could look like", "compare the options by the everyday life each would allow"],
   ["a choice that looks good to others but feels less convincing in private", "consider what you would choose if no one were watching"]],
  [ // Judgement
   ["a second chance to make a choice on different terms", "ask what you could do differently this time"],
   ["fear of repeating a previous mistake", "identify one condition that makes this decision different"]],
  [ // The World
   ["the sense that one chapter is complete", "take stock of what this chapter gives you for the next one"],
   ["a loose end that makes it hard to move on", "decide what really needs finishing before you leave"]]
 ]
};

function readCard(pick){
 const [name,up,down]=englishDeck[pick.id];
 const [keywords,meaning,action,question]=pick.reversed?down:up;
 return {...pick,name,sign:pick.reversed?'Reversed':'Upright',keywords,meaning,action,question};
}
function cardLabel(card){return card.name+' ('+card.sign.toLowerCase()+')';}
function positionName(i,count){
 const roles=count===7?['Past','Present','Near future','Advice','Their perspective','Your feelings','Likely direction']:['Past','Present','Near future','The obstacle','A way forward'];
 return roles[i];
}
// These cards describe a difficulty in this orientation. Some reversals are
// helpful developments (the Moon clearing, for example), even in a crossing.
const difficultUpright=new Set([15,16,18]);
const easingReversals=new Set([15,18]);
// In the aim position a difficult card can express the wish to change something.
const celticAims=[
 ['give a new possibility a fair try','know what you are taking on before you commit'],
 ['put your abilities to good use','see a tangible result for your efforts'],
 ['trust your own observations','tell your own judgement apart from other people’s opinions'],
 ['give something you care about time to grow','care for others without wearing yourself out'],
 ['build an arrangement you can rely on','have more say in the rules you live by'],
 ['learn from someone whose experience you trust','find an approach that fits your own experience'],
 ['make a choice you can stand behind','be clear about which commitment comes first'],
 ['bring your efforts together in one direction','set a pace you can actually sustain'],
 ['face something difficult with patience','ask for support without having to prove yourself first'],
 ['make enough room to think something through','get a fresh perspective on a question you have carried alone'],
 ['act on an opportunity while the timing is right','break a pattern that keeps setting you back'],
 ['reach a fair understanding of what happened','bring an overlooked side of the story into the open'],
 ['see the situation from another angle','know when it makes sense to stop waiting'],
 ['make room for what comes after an ending','keep what still matters to you as things change'],
 ['find a rhythm that leaves room for competing needs','restore a balance you can live with'],
 ['understand the hold a habit has on you','gain a little more freedom over how you respond'],
 ['find your footing after an unexpected change','address a weakness while you still have time'],
 ['recover your sense of possibility','find evidence that your efforts are making a difference'],
 ['get your bearings while some facts are still unclear','put a lingering doubt to rest'],
 ['enjoy something that has gone well','recognise what feels worthwhile to you personally'],
 ['make good use of a second chance','judge yourself by what you can do now'],
 ['bring a chapter to a satisfying close','settle what still feels unfinished']
];
const concerns={
 love:'what is happening between you',work:'your work or studies',
 social:'how you get on with this person',path:'the decision ahead'
};
function readingInContext(card,theme){
 const face=card.reversed?1:0;
 const [scene,step]=themeReadings[theme][card.id][face];
 return {scene,step,challenging:card.reversed?!easingReversals.has(card.id):difficultUpright.has(card.id)};
}
function sentence(fragment){return fragment[0].toUpperCase()+fragment.slice(1)+'.';}

function englishPosition(cards,i,mode,theme,labels){
 const card=cards[i];
 if(mode==='daily')return card.action;
 const here=readingInContext(card,theme);
 const at=index=>readingInContext(cards[index],theme);
 if(mode==='fork'){
  if(i===0)return 'A useful starting point for comparing your options is '+here.scene+'. '+card.question;
  const name=choiceTitle(labels,i<3?0:1);
  if(i%2)return 'Something to look for early on if you choose “'+name+'” is '+here.scene+'. '+sentence(here.step);
  return 'Further along this path, you may encounter '+here.scene+'. Before deciding on “'+name+'”, '+here.step+'.';
 }
 if(mode==='relation'){
  if(i===0)return 'Think about what '+here.scene+' has meant to you in this connection. '+card.question;
  if(i===1)return 'Think of your last exchange. Did you notice '+here.scene+'? Compare that moment with what the first card brought to mind.';
  return 'The next conversation is a chance to '+here.step+'. Notice what the other person adds when they have time to answer.';
 }
 if(mode==='celtic'){
  switch(i){
   case 0:return 'In a reading about '+concerns[theme]+', this card draws attention to '+here.scene+'. '+card.question;
   case 1:return here.challenging
    ? 'Crossing '+cardLabel(cards[0])+', this card points to '+here.scene+'. That could make it harder to '+at(0).step+'.'
    : 'The crossing card can lend a hand here. '+sentence(here.step)+' That may change how you deal with '+at(0).scene+'.';
   case 2:return 'Above the cross, this card suggests a wish to '+celticAims[card.id][Number(card.reversed)]+'. One way to pursue that aim is to '+here.step+'.';
   case 3:return 'Beneath the cross, this card points to '+here.scene+'. When did you first come to expect something like this?';
   case 4:return 'The card behind the cross asks you to look back. Do you remember dealing with '+here.scene+'? Consider what has changed since then.';
   case 5:return 'In the near future, watch for '+here.scene+'. One way to prepare is to '+here.step+'.';
   case 6:return 'Your part is quite practical here. '+sentence(here.step)+' You can take that step without waiting for the whole situation to change.';
   case 7:return 'This position concerns the conditions around you. Look for signs of '+here.scene+' in what other people are doing or asking of you.';
   case 8:return 'Notice how you feel about the prospect of '+here.scene+'. '+card.question+' Your answer may say more about what matters to you than about what will happen.';
   case 9:return here.challenging
    ? 'If things carry on as they are, watch for '+here.scene+'. The card in your own position gives you a practical starting point. See whether you can '+at(6).step+'.'
    : 'One possibility from here is '+here.scene+'. To give it a chance, '+here.step+'.';
  }
 }
 if(i===0)return 'Looking back, see whether you recognise '+here.scene+'. '+card.question;
 if(i===1)return 'Where the first card looked back, this one brings you to '+here.scene+'. One thing you can do now is '+here.step+'.';
 if(i===2)return 'Looking ahead, watch for '+here.scene+'. One way to meet that possibility is to '+here.step+'.';
 if(mode==='hexagram'){
  if(i===3)return 'The advice concerns your next move, whatever the other person decides. '+sentence(here.step);
  if(i===4)return 'Consider how the other person might experience '+here.scene+'. What have they actually told you about it, and what would you still like to ask?';
  if(i===5)return 'The last card invited you to listen to them. Now consider your own experience of '+here.scene+'. '+card.question;
  return 'As the relationship develops, watch for '+here.scene+'. The advice card suggests something you can do now. '+sentence(at(3).step);
 }
 return i===3?'What might get in the way is '+here.scene+'. '+card.question
  :'The fourth card identified '+at(3).scene+'. As a way of working with it, try to '+here.step+'.';
}

function englishSummary(cards,mode,theme,labels){
 const first=cards[0];
 if(mode==='daily')return [
  ['Today’s focus',[cardLabel(first)+'\n'+first.meaning]],
  ['Something to notice',[first.question+' See what comes to mind when you encounter a familiar situation today.']],
  ['One thing to try',[first.action+' This evening, think back to what happened when you tried it.']]];
 const parts=cards.map(card=>readingInContext(card,theme));
 const label=i=>cardLabel(cards[i]);
 if(mode==='hexagram'){
  const [past,now,next,advice,theirs,yours,outcome]=parts;
  const outlook=outcome.challenging
   ? 'If things continue as they are, pay attention to '+outcome.scene+'.'
   : 'As the relationship develops, you may notice '+outcome.scene+'.';
  let perspectives='The same exchange may feel easier for one of you than for the other. Give each person time to describe it.';
  if(theirs.challenging&&yours.challenging)perspectives='Both cards suggest something difficult to put into words. Each of you could begin with one moment you wish had gone differently.';
  if(!theirs.challenging&&!yours.challenging)perspectives='Both cards leave room for connection. Ask which part of a recent moment together each of you would like to repeat.';
  return [
   ['Where the relationship stands',['What stands out between you now is '+now.scene+'. It may help to '+advice.step+'. '+outlook]],
   ['From the past to the present',[
    label(0)+' looks back on '+past.scene+'. Think of what you learned to expect from each other then. '+label(1)+' brings the focus to '+now.scene+'. Does that old expectation still fit what is happening between you?',
    label(2)+' looks a little further ahead. Watch for '+next.scene+'. '+
     (now.challenging&&!next.challenging?'If you see that opening, you need not respond as you did when things felt harder. ':!now.challenging&&next.challenging?'What is working between you now could help you through that moment. ':'')+sentence(next.step)]],
   ['How each of you sees it',[
    'On their side, '+label(4)+' raises a question about '+theirs.scene+'. Only they can say how that feels. On your side, '+label(5)+' asks you to notice your own response to '+yours.scene+'. '+perspectives,
    'That is where the advice from '+label(3)+' comes in. When you next speak, '+advice.step+'.']],
   ['Where this could lead',[
    label(6)+(outcome.challenging?' draws attention to a possible difficulty ahead, especially around ':' points to ')+outcome.scene+'. '+sentence(outcome.step)+' Let their response guide what you do next.']]
  ];
 }
 if(mode==='celtic'){
  const [present,cross,aim,root,past,near,self,around,inner,end]=parts;
  const wish=celticAims[cards[2].id][Number(cards[2].reversed)];
  const opening=cross.challenging
   ? 'You may be trying to '+wish+'. On the way there, you may have to reckon with '+cross.scene+'.'
   : 'When you think about '+present.scene+', it may help to '+cross.step+'.';
  return [
   ['At the heart of the question',[opening+' For now, '+self.step+'.']],
   ['The situation and what crosses it',[
    'For your question about '+concerns[theme]+', '+label(0)+' points to '+present.scene+'. '+label(1)+', the crossing card, draws attention to '+cross.scene+'. '+
      (cross.challenging?'This may explain why it has been hard to '+present.step+'.':'This could make it easier to '+present.step+'.'),
    label(2)+' sits above the cross. Here it expresses a wish to '+wish+'. In practical terms, that may mean finding a way to '+aim.step+'.']],
   ['What you bring into the near future',[
    'At the root, '+label(3)+' asks you to consider the lasting influence of '+root.scene+'. '+label(4)+' recalls something more recent: '+past.scene+'. Which expectations still serve you, and which belong to that earlier experience?',
    'In the near future, '+label(5)+' suggests watching for '+near.scene+'. If you recognise it, '+near.step+'.']],
   ['Your part and the world around you',[
    label(6)+' shows where you have a say. You can '+self.step+'. '+label(7)+' turns to the conditions around you and points to '+around.scene+'. Consider how much you can do yourself and where you might need someone else’s cooperation.',
    'Among your hopes and fears, '+label(8)+' brings up '+inner.scene+'. '+cards[8].question+' Compare your answer with what you have actually seen happening around you.']],
   ['Where this could lead',[
    label(9)+(end.challenging?' suggests keeping an eye on '+end.scene+' if the current pattern continues.':' points to '+end.scene+' as one possible outcome.')+
     ' '+sentence(end.step)+' Would that bring you closer to your original aim? Think back to your wish to '+wish+'.']]
  ];
 }
 const note=i=>roleTitle(mode,i,labels)+' · '+label(i)+'\n'+englishPosition(cards,i,mode,theme,labels);
 const last=parts.at(-1);
 let opening;
 if(mode==='fork'){
  opening='The choice turns on '+parts[0].scene+'. With “'+choiceTitle(labels,0)+'”, consider what it would take to '+parts[2].step+'. With “'+choiceTitle(labels,1)+'”, ask whether you would have room to '+parts[4].step+'.';
 }else if(mode==='relation'){
  opening='What matters to you may have roots in '+parts[0].scene+'. If you notice '+parts[1].scene+' between you, the next conversation offers a chance to '+last.step+'.';
 }else{
  opening='Looking back on '+concerns[theme]+', you may recognise '+parts[0].scene+'. Today the question is how to '+parts[1].step+'. In the near future, watch for '+parts[2].scene+'. '+sentence(parts[2].step);
  if(parts[3])opening+=' The difficulty to watch for is '+parts[3].scene+'.';
  if(parts[4])opening+=' One way through it is to '+parts[4].step+'.';
 }
 return [
  ['The overall picture',[opening]],
  ['Reading the spread',cards.slice(0,-1).map((_,i)=>note(i))],
  ['Where this leads',[note(cards.length-1)]]];
}
