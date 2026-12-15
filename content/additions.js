/* New content for the Heartwood rebuild: the Mindfulness collection, sleep sittings,
   the seven-day mindfulness course, and the short guidance cues that keep the voice
   present between the main prompts. Loaded by tools/build-content.mjs. */

const NEW_MEDS = [
{id:"arrive", cat:"mind", title:"Arriving", pali:"Mindfulness of breathing",
 src:"Ānāpānasati Sutta (MN 118) · Satipaṭṭhāna Sutta (MN 10)",
 about:"The simplest mindfulness practice there is: stop, feel the body sitting, and keep company with the breath. It is the place to start if you are new, and the place to come back to on a busy day.",
 ask:"What was different about the mind at the end compared with the start?",
 s:[
 [0,"Welcome. Find a way of sitting that is upright and comfortable, on a chair or a cushion. Let the hands rest. ~ Let the eyes close, or let them rest softly on the floor in front of you. ~ For the next few minutes there is nowhere else to be, and nothing else to do."],
 [1,"Take three slower breaths. In through the nose, and a long breath out. ~ Then let the breathing find its own rhythm again. You do not need to control it."],
 [1,"Feel the places where the body is supported. The weight on the seat. The feet on the floor. The hands where they rest. ~ Let the body be held."],
 [1,"Now find the breath where it is easiest to feel. Perhaps the nostrils, perhaps the chest, perhaps the belly rising and falling. ~ Choose one place, and let the attention rest there."],
 [1,"The mind will wander. It wanders to plans, memories, sounds, worries. That is what minds do. ~ The moment you notice you have wandered is a moment of mindfulness. Gently come back to the next breath."],
 [2,"Notice the whole of one breath. The beginning of the in-breath, its middle, its end. The turn. The out-breath, from its first moment to its last. ~ Then the next breath, as if it were the first."],
 [2,"If it helps, use a quiet word in the background. In, as you breathe in. Out, as you breathe out. ~ Keep the word light. Most of the attention is on the feeling itself."],
 [3,"Notice any effort or strain in trying to meditate well. Let it soften. ~ You cannot do this wrong. Being here, and coming back, is all there is to it."],
 [3,"Let the attention rest a little more fully. Nothing to fix and nowhere to get to. ~ Only this breath, and this one."],
 [9,"Let go of the focus on the breath. Feel the whole body sitting here. Hear the sounds around you. ~ When you are ready, let the eyes open. ~ Take a little of this steadiness with you into whatever comes next."]
 ]},

{id:"bodycheck", cat:"mind", title:"Body Check-in", pali:"Mindfulness of the body",
 src:"Satipaṭṭhāna Sutta (MN 10), contemplation of the body · Kāyagatāsati Sutta (MN 119)",
 about:"A gentle tour of the body, from the head to the feet, noticing what is there without trying to change it. It brings you out of thinking and back into the present, and it is a good way to notice tension before it becomes a headache or a bad mood.",
 ask:"Where in the body were you holding something you had not noticed?",
 s:[
 [0,"Settle into a comfortable position, sitting or lying down. Let the eyes close. ~ In this practice you will move the attention slowly through the body. You are not trying to relax, though you may. You are only noticing what is here."],
 [1,"Begin at the top of the head. Notice any sensation there. Tingling, warmth, pressure, or nothing much at all. ~ Nothing is the wrong answer."],
 [1,"Let the attention move to the face. The forehead. The eyes. The cheeks and the jaw. ~ If you find tension, notice it first. Then, if it wants to, let it soften."],
 [1,"Move down into the neck and the shoulders. Many people carry the day here. ~ Feel the weight of the shoulders. Let them drop a little, on an out-breath."],
 [1,"Now the arms, the elbows, the forearms, the hands. Feel the hands from the inside. The palms. Each finger. ~ Notice warmth or coolness, stillness or tingling."],
 [2,"Bring the attention to the chest. Feel it rise and fall with the breath. ~ Notice the heartbeat if you can find it. This body has been keeping you alive all day without being asked."],
 [1,"Now the belly. Soft, moving with the breath. ~ Notice whether it is tight or loose. Let it be however it is."],
 [2,"Move to the back. The upper back, the middle back, the lower back. ~ Feel where the body meets the chair or the floor."],
 [1,"Now the hips and the legs. The thighs, the knees, the calves. And finally the feet, the soles, each toe. ~ Feel the contact with the ground."],
 [3,"Now feel the body as a whole, from head to toe, all at once. One field of sensation, breathing. ~ Rest here for a while."],
 [9,"Let the attention widen to the room around you. Wiggle the fingers and toes. ~ You can return to this whenever you notice you have been living from the neck up. ~ Gently open your eyes."]
 ]},

{id:"sounds", cat:"mind", title:"Sounds", pali:"Mindfulness of hearing",
 src:"Satipaṭṭhāna Sutta (MN 10), the six senses · Bāhiya Sutta (Udāna 1.10)",
 about:"Sound is the easiest doorway into open awareness, because it is always arriving by itself. Instead of fighting noise, this practice makes noise the object of meditation, so that the busy street outside becomes part of the practice.",
 ask:"Which sounds did the mind label as unwanted? What changed when you only listened?",
 s:[
 [0,"Sit comfortably and let the eyes close. Take a few easy breaths. ~ In this practice the object of meditation is sound. Whatever you hear is the meditation. Traffic, voices, a hum, birds, even silence."],
 [1,"Let the ears be open. You do not have to go looking for sounds. Let them come to you. ~ Notice the sounds closest to you. Then sounds further away."],
 [1,"When you hear a sound, notice how fast the mind names it. Car. Voice. Fridge. ~ See if you can hear it before the name. Just the raw sound. Its loudness, its pitch, its texture."],
 [1,"Notice that every sound has a beginning, a middle and an end. Each one comes, and each one goes. ~ You do not need to do anything for a sound to end."],
 [2,"Some sounds the mind likes. Some it dislikes. Notice that liking and disliking as it happens. ~ Then come back to simply hearing."],
 [2,"Notice the silence between sounds, and the silence underneath them. ~ Sounds appear in silence, like clouds in a sky."],
 [3,"If you get lost in thinking, the next sound will bring you back. ~ Let it be easy."],
 [3,"Notice that hearing is happening by itself. You are not doing it. ~ Sounds arrive, are known, and pass."],
 [9,"Let the attention widen from sound to the whole body sitting here, and the breath. ~ Today, when a noise annoys you, try listening to it for three breaths, just as sound. ~ Gently open the eyes."]
 ]},

{id:"clouds", cat:"mind", title:"Thoughts Passing By", pali:"Mindfulness of mind",
 src:"Satipaṭṭhāna Sutta (MN 10), contemplation of mind",
 about:"Most of our suffering is not from what happens but from the thoughts we believe about it. This practice teaches you to watch thoughts arrive and leave, so that they become events in the mind rather than orders to follow.",
 ask:"What kind of thought visited most often? Did it feel different once you saw it as a thought?",
 s:[
 [0,"Sit comfortably and let the eyes close. Settle with a few breaths. ~ So far you may have treated thoughts as interruptions. In this practice, thoughts are the object. You will watch them come and go, without following them."],
 [1,"Imagine the mind as a wide, open sky. Thoughts are clouds passing through it. ~ Some are small and light. Some are dark and heavy. All of them move."],
 [1,"Wait for the next thought, the way you would wait for a bird to land. ~ When it comes, notice it. A thought. Then watch it go."],
 [1,"You may find you have been carried off by a thought, and are now deep in a story. That is fine. ~ Notice: thinking. And step back onto the bank, watching the stream go by."],
 [2,"Try giving each thought a gentle label. Planning. Remembering. Worrying. Judging. ~ A label is a way of stepping back. It says: this is a thought, not a fact."],
 [2,"Notice whether thoughts come as words or as pictures. A voice in the head, or images, or both. ~ Notice where they seem to be. In front? Behind the eyes?"],
 [3,"Notice the gap between thoughts. A moment of quiet before the next one. ~ Rest there, and wait for what comes next."],
 [3,"You do not have to believe a thought just because you thought it. ~ Let them pass, like weather."],
 [9,"Let go of watching thoughts and feel the breath and the body. ~ Later today, when a familiar worry comes, see if you can say: there is that thought again. ~ Gently open your eyes."]
 ]},

{id:"rain", cat:"mind", title:"Meeting Difficult Emotions", pali:"RAIN",
 src:"The RAIN practice, developed by Michele McDonald and taught widely by Tara Brach · Satipaṭṭhāna Sutta (MN 10)",
 about:"A four-step practice for strong feelings: Recognise what is here, Allow it to be here, Investigate how it feels in the body, and Nurture yourself with kindness. Use it for anxiety, sadness, shame or anger, starting with something moderate rather than the hardest thing in your life.",
 ask:"Where did the feeling live in your body, and what did it need from you?",
 s:[
 [0,"Sit comfortably and close your eyes. Take a few slow breaths, and feel yourself supported by the ground. ~ Bring to mind a situation that is bothering you. Something moderate, not the hardest thing in your life. Let yourself feel a little of what it brings up."],
 [1,"The first step is to recognise. Ask gently: what is happening inside me right now? ~ Name the feeling, if you can. Anxiety. Sadness. Hurt. Anger. Shame. A simple name is enough."],
 [1,"The second step is to allow. Let the feeling be here, just as it is, without trying to fix it or push it away. ~ You might say quietly: this belongs. Or simply: yes."],
 [1,"The third step is to investigate, with curiosity. Where do you feel this in the body? The chest, the throat, the stomach? ~ What is its shape, its temperature, its weight? Is it still, or is it moving?"],
 [2,"Ask the feeling what it believes. What is it afraid of? What does it need? ~ Listen without arguing. You are getting to know it."],
 [1,"The fourth step is to nurture. Offer yourself the care you would offer a friend who felt this way. ~ You might place a hand on your heart. You might say: it's okay. I'm here. This is hard, and I care about you."],
 [2,"Let the kindness meet the place in the body where the feeling lives. ~ Breathe into it. You are not trying to make it go away. You are keeping it company."],
 [3,"Notice who is aware of all this. The feeling is here, and something is noticing it. ~ You are larger than this feeling. Rest in that wider awareness."],
 [3,"If the feeling becomes too strong, come back to the breath, or the feet on the floor. ~ You can return to it later. Kindness to yourself includes knowing when to pause."],
 [9,"Let go of the practice. Feel the breath and the whole body. ~ After RAIN, there is often a little more space. Rest in it for a few breaths. ~ May you be kind to yourself. Gently open the eyes."]
 ]},

{id:"breathspace", cat:"mind", title:"Three-Step Breathing Space", pali:"A short reset", short:true,
 src:"Mindfulness-Based Cognitive Therapy (Segal, Williams and Teasdale) · Ānāpānasati Sutta (MN 118)",
 about:"A short reset in three steps, shaped like an hourglass: first open to what is here, then narrow to the breath, then widen again to the whole body. It was designed to be used in the middle of a busy or difficult day, in three to five minutes.",
 ask:"What did you find when you first checked in?",
 s:[
 [0,"Sit upright, wherever you are. Close the eyes if that feels comfortable. ~ This is a short reset in three steps. It works best done in the middle of an ordinary day."],
 [1,"Step one: notice what is here. Ask: what am I thinking? What am I feeling? What sensations are in the body? ~ Just acknowledge whatever you find, even if it is unwelcome. No need to change it."],
 [1,"Step two: gather the attention. Narrow it down to the breath in the belly. Feel it expand on the in-breath and fall on the out-breath. ~ Follow each breath, all the way in and all the way out. Use it to anchor yourself here."],
 [1,"Step three: widen. Let the awareness expand from the breath to the whole body. Posture, facial expression, the space around you. ~ If there is discomfort, breathe into it, and soften around it as you breathe out."],
 [2,"Stay with the whole body breathing. Spacious, awake, and here. ~ This is a moment you can return to at any time."],
 [9,"As you open your eyes, carry this wider awareness into the next thing you do. ~ Three steps. Notice. Gather. Widen."]
 ]},

{id:"stop", cat:"mind", title:"A Mindful Pause", pali:"S.T.O.P.", short:true,
 src:"A widely used mindfulness exercise · Satipaṭṭhāna Sutta (MN 10)",
 about:"Four letters to remember when you are caught up in a busy day: Stop, Take a breath, Observe, Proceed. It takes a minute or two, and it is meant to be used at your desk, in the car, or just before you answer a difficult message.",
 ask:"When in your day would a pause like this help most?",
 s:[
 [0,"This is a short pause you can do anywhere. Four steps: stop, take a breath, observe, proceed. ~ First, stop. Whatever you were doing, let it rest for a moment."],
 [1,"Take a breath. One full breath in, and one slow breath out. ~ And another. Feel the air coming in and going out."],
 [1,"Observe. What is happening in the body? Tight shoulders, a clenched jaw, a racing heart? ~ What is the mood? What thoughts are loudest? Just notice. Nothing to fix."],
 [2,"Widen the attention to include the space around you. The sounds, the light, the air. ~ You are here, in this moment, and it is enough."],
 [9,"Proceed. Return to what you were doing, but carry this awareness with you. ~ Ask yourself: what matters most right now? ~ Then take the next step."]
 ]},

{id:"eating", cat:"mind", title:"Mindful Eating", pali:"Mindfulness of food",
 src:"Puttamaṃsa Sutta (SN 12.63) · the raisin exercise from Mindfulness-Based Stress Reduction",
 about:"Take something small to eat, such as a raisin, a nut or a piece of fruit, and eat it more slowly than you ever have. This is the classic first exercise of many mindfulness courses, because it shows how much of life we miss when we are on autopilot.",
 ask:"What did you notice that you normally miss when you eat?",
 s:[
 [0,"For this practice you need a small piece of food. A raisin, a nut, a slice of fruit, a square of chocolate. ~ Hold it in your hand. Imagine you have never seen anything like it before."],
 [1,"Look at it closely. Its colour, its shape, the way light falls on it. The ridges, the shine, the small imperfections. ~ Turn it over. See it as if for the first time."],
 [1,"Feel it. Its weight in the palm, its texture between the fingers. Soft or firm, smooth or rough. ~ Notice any thoughts that come. This is silly. I don't like these. Let them pass."],
 [2,"Bring it to the nose and smell it. Notice what happens in the mouth and the stomach. ~ The body is already getting ready to eat."],
 [1,"Now place it on the tongue, but do not bite yet. Notice how it feels in the mouth. ~ Move it around slowly. Notice the urge to chew."],
 [1,"Now take one slow bite. Notice the burst of taste, and how it changes. ~ Chew slowly. Notice the texture changing, the sound of chewing, the flavours spreading."],
 [2,"Notice the intention to swallow before you swallow. Then follow it down. ~ Notice the aftertaste, and the body being one small piece of food heavier."],
 [3,"Consider where this food came from. The plant, the soil, the rain and the sun. The people who grew it, picked it, packed it, and brought it to you. ~ A whole world is in one mouthful."],
 [9,"Notice how you feel now. ~ You do not have to eat every meal like this. But try the first three bites of your next meal with this kind of attention. ~ Let the practice end here."]
 ]},

{id:"open", cat:"mind", title:"Open Awareness", pali:"Choiceless awareness",
 src:"Satipaṭṭhāna Sutta (MN 10) · Bāhiya Sutta (Udāna 1.10)",
 about:"After learning to focus on one thing, you learn to let everything in. Breath, body, sounds, thoughts and feelings are all allowed, and the practice is simply to know what is happening as it happens. This is mindfulness at its widest.",
 ask:"What was it like to have nothing in particular to focus on?",
 s:[
 [0,"Sit upright and relaxed. Let the eyes close or rest open, gazing softly ahead. ~ Begin with a few breaths, to settle. Then, in this practice, you will let go of any single focus. Whatever is most noticeable, notice that."],
 [1,"Start with the breath. Then let the attention widen to include the body. The weight, the contact, the small sensations. ~ Then wider again, to include sounds."],
 [1,"Now let everything in. Sensations, sounds, thoughts, feelings. Nothing is a distraction, because there is nothing in particular you are meant to be doing. ~ Simply know what is here."],
 [1,"When something calls for attention, an itch or a sound or a thought, let it be known. ~ Then let it go, and rest again in open awareness."],
 [2,"If you find you have been lost in a train of thought, that is fine. Notice: thinking. ~ And return to the open field."],
 [2,"Notice how everything is changing. Sounds come and go. Sensations shift. Thoughts appear and dissolve. ~ The awareness that knows them stays steady."],
 [3,"There is no need to hold anything. Awareness is already here, like the sky holding clouds. ~ Rest as the sky."],
 [3,"If the mind becomes scattered, come back to the breath for a few moments. ~ When it settles, open out again."],
 [9,"Let the practice end. Notice how you feel. ~ Open awareness is available any time, washing up, walking, waiting. Simply know what is happening. ~ Gently open the eyes."]
 ]},

{id:"ground", cat:"mind", title:"Grounding for Anxiety", pali:"Five senses",
 src:"A common grounding exercise from anxiety care · Satipaṭṭhāna Sutta (MN 10), the six senses",
 about:"When anxiety takes over, the mind lives in the future. This practice uses the five senses, one at a time, to bring you firmly back into the present moment. It works with eyes open, anywhere. If you are in crisis, please also reach out to someone you trust or to local emergency services.",
 ask:"Which sense brought you back to the present most strongly?",
 s:[
 [0,"Let your feet rest on the floor and your hands on your legs. Keep your eyes open. ~ If you are feeling anxious, that is okay. We are going to come back to the present moment, one sense at a time."],
 [1,"First, feel your feet on the ground. Press them down a little. Feel the floor holding you. ~ Take a slow breath in, and a long breath out. Longer out than in."],
 [1,"Now look around and find five things you can see. Name them silently. A colour, a shape, a light, an object, a shadow. ~ Take your time with each one."],
 [1,"Now find four things you can feel. The chair beneath you. Your clothes on your skin. The air on your face. Your hands resting. ~ Feel each one fully."],
 [1,"Now three things you can hear. Near or far, loud or faint. ~ Listen for a moment to each one."],
 [1,"Now two things you can smell, or simply the smell of the air. ~ And one thing you can taste, even if it is just the taste of your own mouth."],
 [2,"Come back to the breath. Breathe in for four counts. ~ And out for six counts. Again. In for four. Out for six."],
 [3,"Notice that right here, in this moment, you are okay. The body is breathing. The ground is holding you. ~ Whatever the mind is worried about is not happening in this room right now."],
 [9,"Feel your feet on the floor once more. ~ You can do this whenever anxiety rises. Five, four, three, two, one. ~ You are here. You are safe in this moment."]
 ]},

/* Sleep */
{id:"sleepscan", cat:"sleep", title:"Sinking into Sleep", pali:"Body relaxation",
 src:"Kāyagatāsati Sutta (MN 119) · the Buddha's advice on lying down mindfully (AN 7.58)",
 about:"A slow relaxation of the whole body, from the feet upward, to help you fall asleep. Listen in bed with the lights off. There is no need to stay awake until the end.",
 ask:"How quickly did sleep come?",
 s:[
 [0,"Lie down in bed and get comfortable. Let the eyes close. ~ There is nothing more to do today. If you fall asleep while listening, that is exactly right. ~ Take a slow breath in, and let it all the way out."],
 [1,"Bring the attention to the feet. Feel them resting. Let them grow heavy and warm. ~ Let the ankles soften. Let the calves soften. Let the knees go loose."],
 [1,"Now the thighs, heavy against the bed. The hips, sinking. ~ The lower back, letting go into the mattress."],
 [1,"Now the belly, rising and falling slowly. The chest, soft. ~ With each out-breath, the body sinks a little deeper."],
 [1,"Now the hands, the arms, and the shoulders. Let them be heavy. Let them be held. ~ Nothing to carry now."],
 [2,"The neck softens. The jaw unclenches. The tongue rests. ~ The cheeks, the eyes, the forehead, all smooth and soft."],
 [2,"Feel the whole body, heavy and warm, held completely by the bed. ~ Breathing slowly. Nothing to do. Nowhere to go."],
 [3,"If thoughts come, let them drift by like leaves on slow water. ~ No need to follow them. They can wait until morning."],
 [3,"Let the breath become slower and quieter by itself. ~ Each breath out, a little deeper into rest."],
 [9,"Let go completely now. ~ Rest. Sleep well."]
 ]},

{id:"countdown", cat:"sleep", title:"Counting Down", pali:"Breath counting for sleep",
 src:"Visuddhimagga, chapter VIII (breath counting) · Sīha-seyyā, the lion's posture",
 about:"A soft countdown on the breath, from ten to one, again and again. It gives the busy mind just enough to do that it can stop planning and worrying, and let sleep come.",
 ask:"How far did you get before you lost count?",
 s:[
 [0,"Lie down and let the body be comfortable. Let the eyes close. ~ In this practice you will count the breath backwards, from ten down to one. If you lose the count, or fall asleep, that is perfectly fine."],
 [1,"Breathe out slowly. As the out-breath ends, count ten. ~ Next out-breath, nine. Softer each time."],
 [1,"Eight. Let the body grow heavier. ~ Seven. Let the face soften."],
 [1,"Six. Five. Let the numbers become quieter in the mind. ~ Four. Three. Nothing else to think about."],
 [1,"Two. ~ One. ~ And begin again at ten, even slower."],
 [2,"If you lose count, there is no need to go back. Begin again at ten, gently. ~ Losing count is a sign the mind is letting go."],
 [3,"Let the numbers fade, like footsteps going down a quiet staircase. ~ Down into rest."],
 [9,"Let the counting go. Let sleep come. ~ Goodnight."]
 ]}
];

/* The seven-day course in the Mindfulness collection. */
const NEW_PATH = {id:"mindful", title:"Mindfulness in seven days", min:10, voice:"willow",
 desc:"A gentle week of the core mindfulness skills: breath, body, sounds, thoughts, feelings, and carrying it into the day. Ten minutes a day.",
 days:[
 {n:1, title:"Arriving", theme:"Breath and body.", refs:"Ānāpānasati Sutta (MN 118)", sits:["arrive"], talk:[
  "Mindfulness means knowing what is happening while it is happening. That sounds simple, and it is. It is not easy, because most of the time the mind is somewhere else: replaying yesterday, rehearsing tomorrow, commenting on everything.",
  "This week you will practise being here, ten minutes at a time. Today you start with the breath and the body. When the mind wanders, and it will, you notice and come back. That coming back is the whole skill, and every time you do it, it gets a little stronger."]},
 {n:2, title:"The body", theme:"Coming home to sensation.", refs:"Satipaṭṭhāna Sutta (MN 10)", sits:["bodycheck"], talk:[
  "Thoughts are always about the past or the future. The body is always in the present. That is why the body is the most reliable way back to now.",
  "Today you will move the attention slowly through the body. You may find tension you did not know you were holding. Do not try to fix it. Just notice. Noticing is often enough for the body to let go by itself."]},
 {n:3, title:"Listening", theme:"Sound as a doorway.", refs:"Bāhiya Sutta (Udāna 1.10)", sits:["sounds"], talk:[
  "Many people think noise ruins meditation. Today you will discover the opposite: sound can be the meditation. A sound comes by itself, is heard, and goes by itself.",
  "Notice how quickly the mind turns a sound into a word and a story. See if you can hear a little earlier, before the naming. This is a taste of meeting life as it is."]},
 {n:4, title:"Thoughts", theme:"Watching, not following.", refs:"Satipaṭṭhāna Sutta (MN 10), contemplation of mind", sits:["clouds"], talk:[
  "You are not your thoughts. You can watch them, which means there is something here that is not the thought itself.",
  "Today you will treat thoughts as clouds passing through the sky. You do not need to stop them. You only need to notice them, and let them pass. A thought you have noticed has much less power over you than one you have believed without noticing."]},
 {n:5, title:"Feelings", theme:"Making room for what is hard.", refs:"The RAIN practice", sits:["rain"], talk:[
  "Difficult emotions are part of every life. We usually try to escape them or drown in them. Mindfulness offers a third way: turning toward the feeling with curiosity and care.",
  "Today's practice has four steps: recognise, allow, investigate, nurture. Choose something moderate to work with, not the hardest thing in your life. This is a skill, and skills are built gradually."]},
 {n:6, title:"Everything at once", theme:"Open awareness.", refs:"Satipaṭṭhāna Sutta (MN 10)", sits:["open"], talk:[
  "For five days you have practised focusing on one thing at a time. Today you let it all in. Breath, body, sounds, thoughts and feelings are all welcome.",
  "There is nothing in particular to pay attention to, only the practice of knowing what is happening. If you get lost, come back to the breath for a moment, then open out again."]},
 {n:7, title:"Into the day", theme:"Mindfulness off the cushion.", refs:"Satipaṭṭhāna Sutta (MN 10), clear comprehension", sits:["breathspace"], talk:[
  "Meditation is practice. Life is where it counts. The real goal is to be a little more awake while you wash the dishes, talk to a friend, or read a difficult message.",
  "Today's practice is a short reset you can use anywhere: notice, gather, widen. Try it three times today. And keep going tomorrow. Ten minutes a day, done for a few weeks, will change how you meet your life."]}
 ]};

/* Guidance cues: short lines the narrator says between the main prompts, so the voice
   stays with you through the sitting. Each meditation uses one family. A family marked
   ordered is used in sequence (the body sweep walks down and back up the body). */
const CUES = {
 breath:[
  "Feel this breath.",
  "Breathing in. And breathing out.",
  "If the mind has wandered, simply come back.",
  "Notice the breath at its beginning, and at its end.",
  "Let the breath be as it is.",
  "Just this breath.",
  "Where is the attention now? Gently return.",
  "Soften the shoulders, and come back to breathing.",
  "Feel the small pause where the breath turns.",
  "No need to control it. Only know it.",
  "Back to the breath, as if for the first time.",
  "Rest with the next breath."
 ],
 count:[
  "One, at the end of the out-breath.",
  "Count lightly, and feel the breath.",
  "If you have lost the count, start again at one.",
  "Up to ten, and begin again.",
  "Let the number mark the end of the breath.",
  "No hurry. Just the next number.",
  "Back to one, without comment.",
  "Feel the breath more than the number."
 ],
 walk:[
  "Lifting. Moving. Placing.",
  "Feel the soles of the feet.",
  "If the mind has gone somewhere, stop, and stand, and begin again.",
  "Walking, and knowing that you are walking.",
  "Notice the weight shifting from one leg to the other.",
  "At the end of the path, stop. Turn slowly.",
  "Slow down a little more.",
  "Feel the ground meeting each step."
 ],
 sweep:[
  "The top of the head.",
  "The forehead, and the eyes.",
  "The nose, the cheeks, the lips, the jaw.",
  "The neck and the throat.",
  "The shoulders.",
  "The upper arms, and the elbows.",
  "The forearms, the wrists and the hands.",
  "The chest.",
  "The belly.",
  "The upper back.",
  "The lower back.",
  "The hips and the pelvis.",
  "The thighs.",
  "The knees.",
  "The calves and the shins.",
  "The ankles, and the feet.",
  "The soles of the feet, and the toes.",
  "Now moving upward again, slowly.",
  "Whatever you feel, observe it with a balanced mind.",
  "Pleasant or unpleasant, it is changing."
 ],
 note:[
  "Rising. Falling.",
  "What is most noticeable now? Note it, lightly.",
  "Thinking. Thinking. And back.",
  "Hearing. Hearing.",
  "Note it, and return to the rising and falling.",
  "Knowing. Simply knowing.",
  "If you are lost in thought, note: thinking.",
  "Wanting. Note the wanting.",
  "Light, steady noting.",
  "Feeling. Feeling."
 ],
 insight:[
  "Watch it arise, and watch it pass.",
  "Look closely. Is it changing?",
  "Whatever is here, simply know it.",
  "Pleasant, unpleasant, or neutral. Just know the tone.",
  "Nothing to keep. Nothing to push away.",
  "Come back to what you were investigating.",
  "Seeing, not owning.",
  "If you have drifted, return to the breath for a moment.",
  "Stay curious.",
  "This too is changing."
 ],
 open:[
  "Just sitting.",
  "Let everything be as it is.",
  "Nothing to add. Nothing to take away.",
  "Rest.",
  "Upright, and at ease.",
  "If you are thinking, let it go, and rest again.",
  "Awake, and open.",
  "Let it all come and go."
 ],
 reflect:[
  "Let that sink in.",
  "Take your time with this.",
  "Notice what this brings up in the body.",
  "If it feels heavy, come back to the breath for a while.",
  "Stay with it, gently.",
  "Let the reflection become your own.",
  "No need to hurry. Let it land.",
  "Come back to the question, softly.",
  "Feel it, rather than think it.",
  "Breathe, and let it settle."
 ],
 heart:[
  "Let the wish be gentle and sincere.",
  "May you be safe. May you be at peace.",
  "Feel the warmth, however faint.",
  "If it feels flat, that is fine. Keep planting the seed.",
  "Soften the chest, and repeat the phrases slowly.",
  "Picture their face, and wish them well.",
  "Let the heart be open, and steady.",
  "May you be happy. May you be free.",
  "Rest in the goodwill that is here.",
  "Come back to the phrases, slowly."
 ],
 tonglen:[
  "Breathing in what is heavy.",
  "Breathing out what is light.",
  "In, through every pore. Out, through every pore.",
  "Let the heaviness dissolve in the heart.",
  "Send relief on the out-breath.",
  "Steady rhythm. Giving and taking.",
  "If it is too much, rest in open space for a moment.",
  "Breathe in for them. Breathe out for them."
 ],
 mind:[
  "Notice what is here, and come back.",
  "Thinking. Let it pass.",
  "Feel the body, sitting here.",
  "Back to the breath, gently.",
  "No need to believe every thought.",
  "Watch it come. Watch it go.",
  "Where is the attention now?",
  "Kindly, return.",
  "Feel the feet, and the breath.",
  "Let it be here, and let it go."
 ],
 sound:[
  "Just hearing.",
  "Let the sounds come to you.",
  "Hear it before you name it.",
  "Near sounds. Far sounds.",
  "Notice the silence underneath.",
  "A sound begins, and ends.",
  "If you are thinking, the next sound will bring you back.",
  "Only listening."
 ],
 eat:[
  "Slowly.",
  "Notice the taste, and how it changes.",
  "Notice the urge to hurry.",
  "Just this mouthful.",
  "Feel the texture.",
  "If the mind has wandered, return to the senses."
 ],
 sleep:[
  "Let the body grow heavier.",
  "Breathing slowly. Nothing to do.",
  "Let the bed hold you.",
  "Softer, and slower.",
  "Let the thoughts drift by.",
  "Sinking deeper into rest.",
  "Let go a little more.",
  "Rest now."
 ],
 calm:[
  "Breathe in slowly. And let it go.",
  "Feel your feet on the floor.",
  "Longer out-breath.",
  "You are here, right now.",
  "Let the shoulders drop.",
  "Nothing to fix in this moment.",
  "Soften the belly, and breathe.",
  "Feel the ground holding you."
 ]
};
