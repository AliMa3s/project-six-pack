'use strict';
/* Project Six-Pack V8 — mobile-first gym plan and log.
   Storage stays compatible with V2–V7: key 'sixpack-v1', day logs '<monday>-<day>-v2',
   order keys '<monday>-<day>-order-<mode>', bodyWeights, customExercises, weekdayExtras, dayExtras.
   New in V8: machineNotes {exerciseId: text}. */
(() => {
const STORE = 'sixpack-v1';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PHOTO_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

/* ---------- Exercise library ---------- */
const LIB = {
  treadmill: { name: 'Treadmill', muscle: 'Cardio', group: 'Cardio', kind: 'cardio', svg: 'cardio', photo: 'Walking_Treadmill',
    target: 'Heart and lungs · legs',
    cue: 'Brisk walk at a pace where you can still talk. Clip the safety key on.',
    setup: ['Stand on the side rails, clip the safety key to your clothing, then start the belt slowly.', 'For easy fat-burning walks, raise the incline (3–8%) instead of running.'],
    steps: ['Walk tall with relaxed shoulders and a natural arm swing.', 'Raise speed or incline until breathing is noticeably harder, but you can still speak in full sentences.'],
    avoid: ['Holding the handrails on an incline. It takes the work away from your legs.', 'Stepping off a moving belt. Step onto the side rails first.'] },
  bike: { name: 'Stationary bike', muscle: 'Cardio', group: 'Cardio', kind: 'cardio', svg: 'bike', photo: 'Bicycling_Stationary',
    target: 'Heart and lungs · quads · glutes',
    cue: 'Saddle at hip height, knee slightly bent at the bottom of each stroke.',
    setup: ['Stand next to the bike and set the saddle level with your hip bone.', 'Tighten the pedal straps so your feet stay put.'],
    steps: ['Pedal at about 80–90 rpm with light to moderate resistance.', 'Keep your upper body relaxed and your knees tracking over your feet.'],
    avoid: ['A saddle that is too low. It strains the knees.', 'Rocking your hips side to side. That means the saddle is too high.'] },
  cross: { name: 'Cross trainer', muscle: 'Cardio', group: 'Cardio', kind: 'cardio', svg: 'cross', photo: 'Elliptical_Trainer',
    target: 'Heart and lungs · full body',
    cue: 'Upright posture and smooth strides. Push and pull the handles.',
    setup: ['Step on while holding the fixed handles, then start striding to wake up the console.'],
    steps: ['Push through your whole foot, not just your toes.', 'Use the moving handles so your arms share the work.'],
    avoid: ['Leaning your weight on the handles.'] },
  stair: { name: 'Stair climber', muscle: 'Cardio', group: 'Cardio', kind: 'cardio', svg: 'stair', photo: 'Stairmaster',
    target: 'Heart and lungs · glutes · calves',
    cue: 'Steady steps, hands resting lightly on the rails.',
    setup: ['Start on a slow level. It gets hard quickly.'],
    steps: ['Put your whole foot on each step and push through the heel.', 'Stand upright instead of hanging over the console.'],
    avoid: ['Supporting your body weight on the rails.'] },
  legpress: { name: 'Leg press', muscle: 'Legs', group: 'Legs', kind: 'lift', svg: 'press', photo: 'Leg_Press',
    target: 'Quads · glutes · hamstrings',
    cue: 'Feet shoulder-width apart. Lower until knees are about 90°, then push through your heels.',
    setup: ['Adjust the backrest so your knees start bent at about 90°.', 'Place your feet shoulder-width apart in the middle of the platform.'],
    steps: ['Release the safety handles and lower slowly for 2–3 seconds.', 'Stop before your lower back starts to lift off the pad.', 'Press back up through your heels, stopping just short of locking your knees.'],
    avoid: ['Locking your knees at the top.', 'Letting your knees cave inward.'] },
  extension: { name: 'Leg extension', muscle: 'Legs', group: 'Legs', kind: 'lift', svg: 'extension', photo: 'Leg_Extensions',
    target: 'Quads (front of the thigh)',
    cue: 'Line your knee up with the pivot. Straighten slowly and lower even slower.',
    setup: ['Move the backrest so your knee lines up with the machine pivot (often a coloured dot).', 'Set the shin pad just above your ankles.'],
    steps: ['Hold the handles and straighten your legs over about 2 seconds.', 'Squeeze your thighs for a moment, then lower over 2–3 seconds.'],
    avoid: ['Kicking the weight up with momentum.', 'Letting the stack slam down between reps.'] },
  curl: { name: 'Seated leg curl', muscle: 'Legs', group: 'Legs', kind: 'lift', svg: 'curl', photo: 'Seated_Leg_Curl',
    target: 'Hamstrings (back of the thigh)',
    cue: 'Roller behind your ankles. Bend your knees fully, then return slowly.',
    setup: ['Line your knees up with the pivot point.', 'Lower the thigh pad until it holds your legs down firmly.'],
    steps: ['Bend your knees, pulling your heels under the seat.', 'Pause briefly, then let your legs straighten slowly.'],
    avoid: ['Lifting your hips off the seat.'] },
  calf: { name: 'Seated calf raise / calf press', muscle: 'Calves', group: 'Legs', kind: 'lift', svg: 'calf', photo: 'Seated_Calf_Raise',
    target: 'Calves',
    cue: 'Full stretch at the bottom, high on your toes at the top.',
    setup: ['Put the balls of your feet on the edge of the platform with your heels free.'],
    steps: ['Lower your heels as far as is comfortable and pause for a second.', 'Push up as high as you can, hold briefly, then lower slowly.'],
    avoid: ['Quick, bouncy half-reps.'] },
  crunch: { name: 'Abdominal crunch machine', muscle: 'Abs', group: 'Abs', kind: 'abs', svg: 'crunch', photo: 'Ab_Crunch_Machine',
    target: 'Abs (the six-pack muscle)',
    cue: 'Curl your ribs toward your hips. Your abs do the work, not your arms.',
    setup: ['Set the seat so the handles or pads sit at chest or shoulder height.', 'Start light. 12–15 clean reps beat heavy, jerky ones.'],
    steps: ['Breathe out and curl your chest down toward your pelvis.', 'Pause, then return slowly without letting the weights touch.'],
    avoid: ['Pulling with your arms or neck.', 'Using momentum.'] },
  torso: { name: 'Rotary torso machine', muscle: 'Abs', group: 'Abs', kind: 'abs', svg: 'torso', photo: '',
    target: 'Obliques (sides of the waist)',
    cue: 'Rotate slowly within a comfortable range. No jerking.',
    setup: ['Choose the start position for one side, lock your knees into the pads and sit tall.'],
    steps: ['Turn your torso against the resistance over about 2 seconds, leading with your ribs.', 'Return slowly. Finish all reps, then switch sides.'],
    avoid: ['Twisting fast or past a comfortable range. Your spine prefers control.'] },
  chest: { name: 'Chest press', muscle: 'Chest / triceps', group: 'Chest', kind: 'lift', svg: 'chest', photo: 'Machine_Bench_Press',
    target: 'Chest · front shoulders · triceps',
    cue: 'Handles at mid-chest height. Press forward smoothly.',
    setup: ['Set the seat so the handles line up with the middle of your chest.', 'Pull your shoulder blades back and down against the pad.'],
    steps: ['Press forward until your arms are nearly straight.', 'Return slowly until you feel a light stretch across your chest.'],
    avoid: ['Shrugging your shoulders up toward your ears.', 'Snapping your elbows straight.'] },
  fly: { name: 'Pec fly / butterfly', muscle: 'Chest', group: 'Chest', kind: 'lift', svg: 'fly', photo: 'Butterfly',
    target: 'Chest',
    cue: 'Soft elbows. Bring your hands together in a wide hug.',
    setup: ['Set the seat height so the handles are level with your chest.', 'Set the start position so you feel a light stretch, not a strain.'],
    steps: ['Bring your arms together in a wide arc, elbows slightly bent.', 'Squeeze for a moment, then open slowly.'],
    avoid: ['Over-stretching at the back of the movement.'] },
  shoulder: { name: 'Shoulder press', muscle: 'Shoulders / triceps', group: 'Shoulders', kind: 'lift', svg: 'overhead', photo: 'Machine_Shoulder_Military_Press',
    target: 'Shoulders · triceps',
    cue: 'Press overhead without arching your lower back.',
    setup: ['Set the seat so the handles start at about shoulder height.', 'Keep your back flat against the pad and your feet planted.'],
    steps: ['Press up until your arms are nearly straight.', 'Lower slowly back to shoulder height.'],
    avoid: ['Arching your back to move more weight.'] },
  lateral: { name: 'Lateral raise (machine or cable)', muscle: 'Shoulders', group: 'Shoulders', kind: 'lift', svg: 'lateral-machine', photo: 'Cable_Seated_Lateral_Raise', photoNote: 'Photo shows the cable version. On a lateral raise machine the movement is the same, with your upper arms against the pads.',
    target: 'Side shoulders (width)',
    cue: 'Lead with your elbows and raise to shoulder height, not higher.',
    setup: ['Machine: sit so your shoulders line up with the pivots, upper arms against the pads.', 'No machine free? Sit or stand beside a low cable and raise one arm at a time.'],
    steps: ['Raise your arms out to the sides until they are about level with your shoulders.', 'Lower slowly over 2–3 seconds.'],
    avoid: ['Shrugging. Keep your shoulders down, away from your ears.'] },
  reverse: { name: 'Reverse fly', muscle: 'Rear shoulders / back', group: 'Shoulders', kind: 'lift', svg: 'reverse', photo: 'Reverse_Machine_Flyes',
    target: 'Rear shoulders · upper back (posture)',
    cue: 'Open your arms backward with soft elbows.',
    setup: ['Sit facing the pad. Set the handles to the rear-fly position so your arms start in front at shoulder height.'],
    steps: ['Sweep your arms back and out until they are in line with your body.', 'Return slowly.'],
    avoid: ['Swinging with your lower back.'] },
  lat: { name: 'Lat pulldown', muscle: 'Back / biceps', group: 'Back', kind: 'lift', svg: 'lat', photo: 'Wide-Grip_Lat_Pulldown',
    target: 'Lats · upper back · biceps',
    cue: 'Pull the bar to your upper chest. Chest up, no swinging.',
    setup: ['Lock your thighs under the pads.', 'Grip the bar slightly wider than your shoulders.'],
    steps: ['Lean back slightly and pull your elbows down toward your ribs.', 'Bring the bar to the top of your chest, then let it rise slowly until your arms are straight.'],
    avoid: ['Pulling the bar behind your neck.', 'Rocking your body to move the weight.'] },
  row: { name: 'Seated row', muscle: 'Back / biceps', group: 'Back', kind: 'lift', svg: 'row', photo: 'Seated_Cable_Rows',
    target: 'Mid back · lats · biceps',
    cue: 'Pull the handles toward your lower ribs while your torso stays still.',
    setup: ['Chest against the pad on a machine, or sit tall with soft knees on a cable row.'],
    steps: ['Pull your elbows back and squeeze your shoulder blades together.', 'Return slowly until your arms are straight and your shoulders stretch forward.'],
    avoid: ['Leaning back to cheat the weight.'] },
  pullup: { name: 'Assisted pull-up machine', muscle: 'Back / biceps', group: 'Back', kind: 'lift', svg: 'pullup', photo: 'Pullups', photoNote: 'Photo shows a regular pull-up. The movement is the same on the assisted machine, with your knees or feet on the pad.',
    target: 'Lats · upper back · biceps',
    cue: 'More weight means more help. Progress by lowering the assistance.',
    setup: ['Select the assistance weight. Start with about half your body weight or more.', 'Kneel or stand on the pad and grip the handles.'],
    steps: ['Pull your chest toward the handles, leading with your elbows.', 'Lower slowly until your arms are straight.'],
    avoid: ['Dropping fast at the bottom. The pad can bounce.'] },
  shrug: { name: 'Cable shrug', muscle: 'Upper traps', group: 'Back', kind: 'lift', svg: 'shrug', photo: 'Cable_Shrugs',
    target: 'Upper trapezius (neck-to-shoulder area)',
    cue: 'Shoulders straight up toward your ears, then lower. Keep your neck neutral.',
    setup: ['Stand at a low cable with the handles or a bar at your sides.'],
    steps: ['Lift your shoulders straight up and hold for a second.', 'Lower slowly.'],
    avoid: ['Rolling your shoulders in circles.', 'Pushing your head forward.'] },
  biceps: { name: 'Biceps curl machine', muscle: 'Biceps', group: 'Arms', kind: 'lift', svg: 'biceps', photo: 'Machine_Bicep_Curl',
    target: 'Biceps',
    cue: 'Upper arms stay on the pad. Curl without lifting your elbows.',
    setup: ['Set the seat so your armpits sit snugly at the top of the pad.'],
    steps: ['Curl the handles toward your shoulders.', 'Lower slowly until your arms are almost straight.'],
    avoid: ['Lifting your elbows or leaning back.'] },
  hammer: { name: 'Cable rope hammer curl', muscle: 'Biceps / forearms', group: 'Arms', kind: 'lift', svg: 'rope-curl', photo: 'Cable_Hammer_Curls_-_Rope_Attachment',
    target: 'Biceps · forearms',
    cue: 'Low pulley and rope. Palms face each other, elbows by your sides.',
    setup: ['Attach the rope to the low pulley and stand close to the stack.'],
    steps: ['Curl the rope up with your palms facing each other.', 'Lower slowly.'],
    avoid: ['Swinging your elbows forward.'] },
  pushdown: { name: 'Cable triceps pushdown', muscle: 'Triceps', group: 'Arms', kind: 'lift', svg: 'pushdown', photo: 'Triceps_Pushdown_-_Rope_Attachment',
    target: 'Triceps (back of the arm)',
    cue: 'Elbows tucked into your ribs. Straighten your arms down.',
    setup: ['Rope or bar on the high pulley. Stand close with a slight forward lean.'],
    steps: ['Push down until your arms are straight, spreading the rope at the bottom.', 'Let it rise slowly until your forearms pass parallel to the floor.'],
    avoid: ['Elbows drifting forward or flaring out.'] },
  triceps: { name: 'Triceps extension machine', muscle: 'Triceps', group: 'Arms', kind: 'lift', svg: 'triceps', photo: 'Machine_Triceps_Extension',
    target: 'Triceps',
    cue: 'Elbows in line with the pivot. Straighten your arms smoothly.',
    setup: ['Set the seat so your elbows rest on the pad in line with the pivot.'],
    steps: ['Extend your arms until they are straight.', 'Return slowly.'],
    avoid: ['Lifting your elbows off the pad.'] },
  forearm: { name: 'Cable wrist curl', muscle: 'Forearms', group: 'Arms', kind: 'lift', svg: 'forearm', photo: 'Cable_Wrist_Curl',
    target: 'Forearms (grip strength)',
    cue: 'Forearm supported, palm up, very light weight.',
    setup: ['Sit beside a low cable with your forearm on your thigh and your wrist just past the knee.'],
    steps: ['Curl your wrist up slowly.', 'Lower under control.'],
    avoid: ['Going heavy. Wrists are small joints.'] },
  massage: { name: 'Massage chair', muscle: 'Recovery', group: 'Recovery', kind: 'recovery', svg: 'massage', photo: '',
    target: 'Relaxation · recovery',
    cue: 'Ten minutes on a comfortable setting.',
    setup: [], steps: ['Pick a gentle programme. It should feel relaxing, never painful.'], avoid: [] },
  shower: { name: 'Shower', muscle: 'Recovery', group: 'Recovery', kind: 'recovery', svg: 'shower', photo: '',
    target: 'Done for the day',
    cue: 'Ten-minute shower and you are done. Log anything you missed first.',
    setup: [], steps: [], avoid: [] }
};
const HEAVY = /^4 × [68]–/; // heavy work sets: 2 minutes of rest
const BIG_LIFTS = new Set(['legpress', 'chest', 'incline', 'shoulder', 'lat', 'row', 'pullup']);
LIB.incline = { name: 'Incline chest press', muscle: 'Upper chest', group: 'Chest', kind: 'lift', svg: 'incline', photo: 'Leverage_Incline_Chest_Press',
  target: 'Upper chest · shoulders · triceps',
  cue: 'Press up and forward. Keep your back on the pad.',
  setup: ['Set the seat so the handles start near your upper chest.'],
  steps: ['Press up and away until your arms are nearly straight.', 'Lower slowly under control.'],
  avoid: ['Arching your lower back off the pad.'] };
/* Extra machine and cable exercises, used by the plan builder (no floor work) */
Object.assign(LIB, {
  kneeraise: { name: 'Captain’s chair knee raise', muscle: 'Abs', group: 'Abs', kind: 'abs', svg: 'custom', photo: 'Knee_Hip_Raise_On_Parallel_Bars',
    target: 'Lower abs · hip flexors',
    cue: 'Back against the pad. Curl your knees up toward your chest, then lower slowly.',
    setup: ['Step up onto the captain’s chair (vertical knee raise station), forearms on the pads, back flat against the backrest.'],
    steps: ['Breathe out and raise your knees toward your chest, rolling your hips up slightly at the top.', 'Lower over 2–3 seconds without swinging.'],
    avoid: ['Swinging your legs for momentum.', 'Arching your lower back off the pad.'] },
  cablecrunch: { name: 'Standing cable crunch', muscle: 'Abs', group: 'Abs', kind: 'abs', svg: 'custom', photo: 'Standing_Rope_Crunch',
    target: 'Abs (the six-pack muscle)',
    cue: 'Rope on the high pulley. Curl your ribs down toward your hips.',
    setup: ['Attach a rope to the high pulley. Stand facing away from the stack, holding the rope by your head.'],
    steps: ['Breathe out and crunch down, bringing your elbows toward your hips. Your hips stay still.', 'Return slowly until you feel a stretch in your abs.'],
    avoid: ['Pulling with your arms.', 'Bending at the hips instead of curling your spine.'] },
  pallof: { name: 'Cable Pallof press', muscle: 'Abs', group: 'Abs', kind: 'abs', svg: 'custom', photo: 'Pallof_Press',
    target: 'Deep core · obliques (anti-rotation)',
    cue: 'Stand side-on to the cable. Press the handle straight out and don’t let it pull you round.',
    setup: ['Set a cable handle at chest height. Stand side-on, feet hip-width apart, handle at your chest.'],
    steps: ['Press the handle straight out in front of you and hold for 2 seconds.', 'Bring it back to your chest. Finish all reps, then face the other way.'],
    avoid: ['Twisting toward the machine.', 'Holding your breath.'] },
  woodchop: { name: 'Cable wood chop', muscle: 'Abs', group: 'Abs', kind: 'abs', svg: 'custom', photo: 'Standing_Cable_Wood_Chop',
    target: 'Obliques · abs',
    cue: 'Rotate from your ribs, arms long, high to low across your body.',
    setup: ['Set the pulley high. Stand side-on with both hands on the handle above your shoulder.'],
    steps: ['Pull the handle diagonally down across your body, pivoting on your back foot.', 'Return slowly. Finish all reps, then switch sides.'],
    avoid: ['Pulling with your arms only.', 'Going heavy and jerking.'] },
  abductor: { name: 'Hip abductor machine', muscle: 'Glutes', group: 'Legs', kind: 'lift', svg: 'custom', photo: 'Thigh_Abductor',
    target: 'Outer glutes · hips',
    cue: 'Push your knees outward against the pads. Control the way back.',
    setup: ['Sit with your back against the pad and the pads on the outside of your knees.'],
    steps: ['Push your legs apart as far as is comfortable and pause.', 'Bring them back slowly without letting the weights touch.'],
    avoid: ['Bouncing out of the bottom.'] },
  adductor: { name: 'Hip adductor machine', muscle: 'Inner thighs', group: 'Legs', kind: 'lift', svg: 'custom', photo: 'Thigh_Adductor',
    target: 'Inner thighs',
    cue: 'Squeeze your knees together against the pads.',
    setup: ['Sit tall with the pads on the inside of your knees. Start with a comfortable stretch, not a wide split.'],
    steps: ['Squeeze your legs together and pause.', 'Open slowly back to the start.'],
    avoid: ['Starting too wide on the first sets.'] },
  kickback: { name: 'Cable glute kickback', muscle: 'Glutes', group: 'Legs', kind: 'lift', svg: 'custom', photo: 'One-Legged_Cable_Kickback',
    target: 'Glutes',
    cue: 'Ankle strap on the low pulley. Kick back with a straight leg, squeeze your glute.',
    setup: ['Attach an ankle strap to the low pulley. Face the machine and hold the frame.'],
    steps: ['Push your leg back and slightly up, keeping your hips square.', 'Return slowly. Finish all reps, then switch legs.'],
    avoid: ['Arching your lower back to lift the leg higher.'] }
});

/* V19: more arm and shoulder exercises */
Object.assign(LIB, {
  preacher: { name: 'Preacher curl machine', muscle: 'Biceps', group: 'Arms', kind: 'lift', svg: 'custom', photo: 'Machine_Preacher_Curls',
    target: 'Biceps',
    cue: 'Upper arms flat on the pad. Curl up, squeeze, lower slowly.',
    setup: ['Set the seat so your armpits sit at the top of the pad and your elbows line up with the pivot.'],
    steps: ['Curl the handles up and squeeze for a second.', 'Lower over 2–3 seconds until your arms are almost straight.'],
    avoid: ['Dropping the weight at the bottom.', 'Lifting your elbows off the pad.'] },
  cablecurl: { name: 'Standing cable curl', muscle: 'Biceps', group: 'Arms', kind: 'lift', svg: 'custom', photo: 'Standing_Biceps_Cable_Curl',
    target: 'Biceps · forearms',
    cue: 'Bar on the low pulley. Elbows stay at your sides.',
    setup: ['Attach a bar to the low pulley and stand close, palms up.'],
    steps: ['Curl the bar up without moving your elbows.', 'Lower slowly until your arms are straight.'],
    avoid: ['Leaning back to lift the weight.'] },
  overhead: { name: 'Overhead rope extension', muscle: 'Triceps', group: 'Arms', kind: 'lift', svg: 'custom', photo: 'Cable_Rope_Overhead_Triceps_Extension',
    target: 'Triceps (long head)',
    cue: 'Face away from the cable, elbows by your head, straighten your arms.',
    setup: ['Attach a rope to the cable, face away from the stack and hold the rope behind your head. Put one foot in front for balance.'],
    steps: ['Straighten your arms without moving your elbows.', 'Bend slowly until you feel a stretch in your triceps.'],
    avoid: ['Letting your elbows flare wide.', 'Arching your lower back.'] },
  dip: { name: 'Seated dip machine', muscle: 'Triceps', group: 'Arms', kind: 'lift', svg: 'custom', photo: 'Dip_Machine',
    target: 'Triceps · lower chest',
    cue: 'Back on the pad, push the handles down, elbows close.',
    setup: ['Set the seat so the handles start beside your lower chest. Keep your shoulders down.'],
    steps: ['Push down until your arms are almost straight.', 'Come up slowly until your elbows are bent about 90 degrees.'],
    avoid: ['Letting your shoulders roll up toward your ears.'] },
  facepull: { name: 'Cable face pull', muscle: 'Rear shoulders / back', group: 'Shoulders', kind: 'lift', svg: 'custom', photo: 'Face_Pull',
    target: 'Rear shoulders · upper back · posture',
    cue: 'Rope at face height. Pull toward your face, elbows high.',
    setup: ['Attach a rope at about face height and step back until your arms are straight.'],
    steps: ['Pull the rope toward your face, spreading the ends apart.', 'Return slowly with straight arms.'],
    avoid: ['Going heavy and leaning back.'] }
});

const GROUP_ORDER = ['All', 'Legs', 'Chest', 'Back', 'Shoulders', 'Arms', 'Abs', 'Cardio', 'Recovery', 'Other'];
const MUSCLE_GROUP = { Biceps: 'Arms', Triceps: 'Arms', Forearms: 'Arms' };
const MUSCLE_KIND = { Cardio: 'cardio', Recovery: 'recovery', Abs: 'abs' };

/* ---------- Weekly plan (order of items must stay stable: log keys use the index) ---------- */
const PLAN = [
  { title: 'Legs + abs', lifts: ['legpress', 'extension', 'curl'], focus: 'Your biggest muscles and your biggest calorie burn: quads, hamstrings and glutes. Abs come straight after the warm-up.' },
  { title: 'Chest + shoulders', lifts: ['chest', 'fly', 'shoulder', 'lateral'], focus: 'Pressing day for chest, front and side shoulders.' },
  { title: 'Back + shoulders + abs', lifts: ['lat', 'row', 'reverse', 'lateral'], focus: 'Pulling day for a wider, stronger back, then rear and side shoulders and abs.' },
  { title: 'Legs', lifts: ['legpress', 'extension', 'curl', 'calf'], focus: 'Second leg day of the week, with calves. Try to match or beat Monday’s weights.' },
  { title: 'Back + biceps + abs', lifts: ['pullup', 'row', 'biceps', 'hammer'], focus: 'Assisted pull-ups and rows for the back, then biceps and abs.' },
  { title: 'Chest + triceps', lifts: ['chest', 'incline', 'pushdown', 'triceps'], focus: 'Chest from two angles, then triceps to finish the week’s lifting.' },
  { title: 'Light training + recovery', lifts: [], focus: 'Easy movement only. Recover now so next week starts strong.' }
];
const LIFT_DAYS_BEGINNER = [0, 4, 5];
const ABS_DAYS = [0, 2, 4];
/* V13 (from the week of 30 Nov 2026): lateral raise replaces the shrug, leg extension moves to Thursday instead of the wrist curl,
   and abs rotate machine crunch + knee raise / cable crunch + Pallof press instead of crunch + rotary torso every time.
   Earlier weeks keep the old exercises so their logged ticks and weights still line up. */
const PLAN_V13_FROM = '2026-11-30';
const PLAN_OLD_LIFTS = { 2: ['lat', 'row', 'reverse', 'shrug'], 3: ['legpress', 'curl', 'calf'], 4: ['pullup', 'row', 'biceps', 'hammer', 'forearm'] };
const PLAN_OLD_TEXT = {
  2: { title: 'Back + abs', focus: 'Pulling day for a wider, stronger back, plus upper traps and abs.' },
  4: { title: 'Back + biceps + abs', focus: 'Assisted pull-ups and rows for the back, then biceps, forearms and abs.' }
};
const ABS_SETS = { 0: ['crunch', 'kneeraise'], 2: ['cablecrunch', 'pallof'], 4: ['crunch', 'kneeraise'] };
const ABS_RX = { crunch: '12–15', torso: '12 per side', kneeraise: '10–15', cablecrunch: '12–15', pallof: '10 per side' };

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayIndex = () => (new Date().getDay() + 6) % 7;
function mondayOf(d = new Date()) { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return iso(x); }
function addDays(isoStr, n) { const d = new Date(isoStr + 'T12:00:00'); d.setDate(d.getDate() + Number(n)); return d; }
const sessionDate = (w, day) => iso(addDays(w, day));
const fmtShort = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const fmtDate = s => ISO_RE.test(s) ? new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : s;
const fmtKg = v => (Math.round(v * 100) / 100).toLocaleString('en-GB', { maximumFractionDigits: 2 });
const ICON = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/></svg>',
  swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L4 7l3 3M4 7h12M17 20l3-3-3-3M20 17H8"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></svg>',
  redo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>'
};
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v; // trusted icon markup only
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) { if (kid == null || kid === false) continue; el.append(kid.nodeType ? kid : document.createTextNode(String(kid))); }
  return el;
}
function svgEl(tag, attrs) { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v); return el; }

/* ---------- State ---------- */
function loadState() { try { const s = JSON.parse(localStorage.getItem(STORE) || '{}'); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; } catch { return {}; } }
let state = loadState();
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { toast('Could not save. Storage may be full or blocked.'); } };
let E = {};
function loadExercises() {
  E = { ...LIB };
  for (const [id, e] of Object.entries(state.customExercises || {})) {
    if (/^custom_[a-z0-9_]+$/.test(id) && Array.isArray(e) && e.length === 5 && e.every(x => typeof x === 'string')) {
      E[id] = { name: e[0], muscle: e[1], group: MUSCLE_GROUP[e[1]] || (GROUP_ORDER.includes(e[1]) ? e[1] : 'Other'), kind: MUSCLE_KIND[e[1]] || 'lift', svg: 'custom', photo: '', target: e[1], cue: e[2], setup: [], steps: [], avoid: [], custom: true };
    }
  }
}
loadExercises();

/* ---------- Built-in Six-Pack plan ---------- */
function rx(id, sets) {
  if (id === 'calf') return sets + ' × 15';
  if (id === 'pullup') return sets + ' × 6–10 assisted';
  return sets === 3 ? '3 × 10–12' : '2 × 12';
}
function baseSession(day, m = mode, w) {
  if (m === 'own' && validOwn(state.ownPlan)) return ownSession(day, w);
  w ||= mondayOf();
  if (m === 'custom' && validPlan(state.plan)) return customSession(day, state.plan);
  const isBeginner = m !== 'full';
  const light = isBeginner && !LIFT_DAYS_BEGINNER.includes(day);
  const sets = isBeginner ? 2 : 3;
  const v13 = w >= PLAN_V13_FROM;
  const abs = (ABS_DAYS.includes(day) ? (v13 ? ABS_SETS[day] : ['crunch', 'torso']) : []).map(id => [id, sets + ' × ' + ABS_RX[id], sets === 3 ? 7 : 5]);
  const lifts = (!v13 && PLAN_OLD_LIFTS[day]) || PLAN[day].lifts;
  const txt = (!v13 && PLAN_OLD_TEXT[day]) || PLAN[day];
  const end = [['bike', '10 min · easy cool-down', 10], ['massage', '10 min', 10], ['shower', '10 min', 10]];
  if (light || day === 6) {
    return {
      light: true,
      title: light ? 'Cardio + recovery' + (abs.length ? ' + abs' : '') : PLAN[6].title,
      focus: light ? 'Easy cardio day. Keep it conversational: you should finish feeling fresher than when you started.' + (abs.length ? ' Abs come right after the walk.' : '') : PLAN[6].focus,
      items: [['treadmill', light ? '20 min · easy incline walk' : '15 min · easy', light ? 20 : 15], ...(!light ? [['calf', '2 × 15 · optional', 5]] : []), ...abs, ['bike', '15 min · easy spin', 15], ...end.slice(1)]
    };
  }
  return {
    light: false, title: txt.title, focus: txt.focus,
    items: [['treadmill', '10 min · warm-up (or bike)', 10], ...lifts.map(id => [id, rx(id, sets), sets === 3 ? 8 : 6]), ...abs, ...end]
  };
}

/* ---------- Plan builder: turns the user's choices into a week ---------- */
const PLAN_DEFAULT = { goal: 'both', days: [0, 1, 3, 4], minutes: 60, level: 'new', abs: '3', focus: [], cardio: 'some', restWalk: true, recovery: true };
const TPL = {
  full_a: { title: 'Full body A', areas: 'legs glutes chest back shoulders arms', lifts: ['legpress', 'chest', 'lat', 'shoulder', 'curl', 'pushdown', 'biceps'], focus: 'One main exercise for every big muscle group. Start with the heaviest machines while you’re fresh.' },
  full_b: { title: 'Full body B', areas: 'legs glutes chest back shoulders arms', lifts: ['legpress', 'row', 'incline', 'lateral', 'extension', 'biceps', 'triceps'], focus: 'Same muscles as day A from different angles, so everything gets trained twice a week.' },
  full_c: { title: 'Full body C', areas: 'legs glutes chest back shoulders arms', lifts: ['legpress', 'pullup', 'fly', 'shoulder', 'curl', 'hammer', 'pushdown'], focus: 'Third full-body day. Try to match or beat the weights from earlier in the week.' },
  upper_a: { title: 'Upper body A', areas: 'chest back shoulders arms', lifts: ['chest', 'row', 'shoulder', 'lat', 'lateral', 'biceps', 'pushdown'], focus: 'Chest, back, shoulders and arms. Alternate pushing and pulling to stay fresh.' },
  upper_b: { title: 'Upper body B', areas: 'chest back shoulders arms', lifts: ['incline', 'lat', 'fly', 'row', 'reverse', 'hammer', 'triceps'], focus: 'Upper body again with different machines: upper chest, back width and rear shoulders.' },
  lower_a: { title: 'Lower body A', areas: 'legs glutes', lifts: ['legpress', 'curl', 'extension', 'calf', 'abductor', 'kickback'], focus: 'Legs and glutes: your biggest muscles and your biggest calorie burn.' },
  lower_b: { title: 'Lower body B', areas: 'legs glutes', lifts: ['legpress', 'extension', 'curl', 'abductor', 'calf', 'adductor'], focus: 'Second leg day. Push the leg press a little harder than last time.' },
  push: { title: 'Push: chest, shoulders, triceps', areas: 'chest shoulders arms', lifts: ['chest', 'shoulder', 'incline', 'lateral', 'pushdown', 'triceps', 'fly'], focus: 'Everything that pushes: chest presses first, then shoulders and triceps.' },
  pull: { title: 'Pull: back and biceps', areas: 'back shoulders arms', lifts: ['lat', 'row', 'reverse', 'biceps', 'pullup', 'hammer', 'shrug'], focus: 'Everything that pulls: a wider, stronger back and better posture.' },
  legs: { title: 'Legs and glutes', areas: 'legs glutes', lifts: ['legpress', 'curl', 'extension', 'calf', 'abductor', 'kickback'], focus: 'Legs and glutes: big muscles, big calorie burn.' },
  push_b: { title: 'Push B', areas: 'chest shoulders arms', lifts: ['incline', 'shoulder', 'fly', 'lateral', 'triceps', 'pushdown', 'chest'], focus: 'Second push day from different angles.' },
  pull_b: { title: 'Pull B', areas: 'back shoulders arms', lifts: ['pullup', 'row', 'lat', 'reverse', 'hammer', 'biceps', 'forearm'], focus: 'Second pull day. Aim for a little less help on the assisted pull-up.' },
  legs_b: { title: 'Legs B', areas: 'legs glutes', lifts: ['legpress', 'extension', 'curl', 'kickback', 'calf', 'adductor'], focus: 'Second leg day of the week.' }
};
const SPLITS = { 1: ['full_a'], 2: ['full_a', 'full_b'], 3: ['full_a', 'full_b', 'full_c'], 4: ['upper_a', 'lower_a', 'upper_b', 'lower_b'], 5: ['upper_a', 'lower_a', 'push', 'pull', 'legs'], 6: ['push', 'pull', 'legs', 'push_b', 'pull_b', 'legs_b'] };
const SPLIT_NAME = { 1: 'Full body', 2: 'Full body ×2', 3: 'Full body ×3', 4: 'Upper / lower ×2', 5: 'Upper / lower + push / pull / legs', 6: 'Push / pull / legs ×2' };
const FOCUS_EX = { chest: ['fly', 'incline'], back: ['row', 'reverse'], shoulders: ['lateral', 'reverse'], arms: ['biceps', 'pushdown', 'hammer'], legs: ['extension', 'curl'], glutes: ['kickback', 'abductor'] };
const ABS_POOL = ['crunch', 'kneeraise', 'torso', 'cablecrunch', 'pallof', 'woodchop'];
const GOAL_REPS = { muscle: '8–12', both: '10–12', fat: '12–15', fit: '12–15' };
const GOAL_LABEL = { both: 'Lose fat + build muscle', fat: 'Lose belly fat', muscle: 'Build muscle', fit: 'Fitter and healthier' };
const LEVEL_LABEL = { new: 'New to the gym', some: 'Some experience', exp: 'Experienced' };
const ABS_LABEL = { 2: 'Abs 2× a week', 3: 'Abs 3× a week', 4: 'Abs 4× a week', train: 'Abs every training day', daily: 'Abs every day' };

function validPlan(p) {
  return !!p && typeof p === 'object' && Array.isArray(p.days) && p.days.length >= 1 && p.days.length <= 6
    && p.days.every(d => Number.isInteger(d) && d >= 0 && d <= 6) && new Set(p.days).size === p.days.length
    && GOAL_REPS[p.goal] && [45, 60, 75, 90].includes(Number(p.minutes)) && LEVEL_LABEL[p.level] && ABS_LABEL[p.abs] && ['little', 'some', 'lots'].includes(p.cardio);
}
const planKey = p => { let x = 0; for (const c of JSON.stringify([p.goal, [...p.days].sort(), p.minutes, p.level, p.abs, [...(p.focus || [])].sort(), p.cardio, !!p.restWalk, !!p.recovery])) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x.toString(36); };
function combos(arr, k, start = 0, cur = [], out = []) {
  if (cur.length === k) { out.push([...cur]); return out; }
  for (let i = start; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur, out); cur.pop(); }
  return out;
}
/* Spread ab days as evenly as possible over the week (largest smallest gap, then most even) */
function spreadScore(days) {
  const d = [...days].sort((a, b) => a - b);
  const gaps = d.map((x, i) => (i + 1 < d.length ? d[i + 1] : d[0] + 7) - x);
  return [Math.min(...gaps), -gaps.reduce((a, g) => a + g * g, 0)];
}
function bestSpread(options) {
  let best = options[0], bs = spreadScore(best);
  for (const o of options.slice(1)) { const sc = spreadScore(o); if (sc[0] > bs[0] || (sc[0] === bs[0] && sc[1] > bs[1])) { best = o; bs = sc; } }
  return best;
}
function absDays(p) {
  const train = [...p.days].sort((a, b) => a - b), rest = [0, 1, 2, 3, 4, 5, 6].filter(d => !train.includes(d));
  if (p.abs === 'daily') return [0, 1, 2, 3, 4, 5, 6];
  if (p.abs === 'train') return train;
  const k = Number(p.abs);
  if (k <= train.length) return bestSpread(combos(train, k));
  const m = Math.min(k - train.length, rest.length);
  return bestSpread(combos(rest, m).map(r => [...train, ...r]));
}
function absBlock(p, dayIdx) {
  const sets = p.level === 'new' ? 2 : 3, n = (p.focus || []).includes('abs') ? 3 : 2;
  const pick = Array.from({ length: n }, (_, j) => ABS_POOL[(dayIdx * 2 + j) % ABS_POOL.length]);
  const reps = { torso: '10–12 per side', woodchop: '10–12 per side', pallof: '10 per side', kneeraise: '10–15' };
  return pick.map(id => [id, sets + ' × ' + (reps[id] || '12–15'), Math.round(sets * 1.6 + 0.5)]);
}
function liftRx(id, sets, p) {
  if (id === 'pullup') return sets + ' × 6–10 assisted';
  if (id === 'calf') return sets + ' × 15–20';
  if (id === 'kickback') return sets + ' × 12–15 per leg';
  if (id === 'abductor' || id === 'adductor') return sets + ' × 15';
  return sets + ' × ' + GOAL_REPS[p.goal];
}
function customSession(day, p) {
  const train = [...p.days].sort((a, b) => a - b), ti = train.indexOf(day), withAbs = absDays(p).includes(day);
  const abs = withAbs ? absBlock(p, day) : [];
  const recovery = p.recovery ? [['massage', '10 min', 10], ['shower', '10 min', 10]] : [];
  const fatty = p.goal !== 'muscle';
  if (ti < 0) {
    const walk = p.restWalk ? [['treadmill', fatty ? '25–30 min · easy incline walk' : '20 min · easy walk', 25]] : [];
    const items = [...walk, ...abs];
    return {
      light: true, custom: true, insertAt: items.length,
      title: walk.length && abs.length ? 'Easy walk + abs' : walk.length ? 'Easy walk' : abs.length ? 'Abs + rest' : 'Rest day',
      focus: items.length ? 'Recovery day. Your muscles grow while you rest. ' + (walk.length ? 'An easy walk burns fat without tiring your legs.' : 'Keep the ab work short and controlled.') : 'Full rest. Sleep well, eat enough protein and get your steps in.',
      items
    };
  }
  const t = TPL[SPLITS[train.length][ti]];
  const sets = p.level === 'new' ? 2 : 3, mins = Number(p.minutes);
  const warm = mins <= 45 ? 5 : 8;
  const cardioMin = { little: 5, some: mins >= 75 ? 15 : 10, lots: mins >= 75 ? 20 : 15 }[p.cardio];
  /* Focus areas this day trains move up the list, and get an extra exercise if missing */
  let lifts = [...t.lifts];
  const areas = t.areas.split(' ');
  for (const f of (p.focus || []).filter(f => FOCUS_EX[f] && areas.includes(f))) {
    for (const id of FOCUS_EX[f].slice(0, 2)) { lifts = lifts.filter(x => x !== id); lifts.splice(Math.min(2, lifts.length), 0, id); }
  }
  lifts = [...new Set(lifts)];
  const setsFor = id => p.level === 'exp' && BIG_LIFTS.has(id) ? 4 : sets;
  const cost = id => Math.round(setsFor(id) * 2.2 + 1);
  let budget = mins - warm - cardioMin - abs.reduce((a, x) => a + x[2], 0);
  const chosen = [];
  for (const id of lifts) { if (chosen.length >= 3 && budget < cost(id)) break; chosen.push(id); budget -= cost(id); }
  const finisher = p.cardio === 'little' ? 'bike' : ['treadmill', 'bike', 'cross', 'stair'][ti % 4];
  const finDetail = p.cardio === 'little' ? cardioMin + ' min · easy cool-down'
    : cardioMin + ' min · ' + ({ treadmill: 'incline walk 6–10%', bike: 'steady spin', cross: 'steady pace', stair: 'slow and steady' }[finisher]) + (p.cardio === 'lots' ? ', breathing hard but able to talk' : ', able to talk');
  const items = [['treadmill', warm + ' min · warm-up (or bike)', warm], ...abs, ...chosen.map(id => [id, liftRx(id, setsFor(id), p), cost(id)]), [finisher, finDetail, cardioMin]];
  const insertAt = items.length - 1;
  return { light: false, custom: true, insertAt, title: t.title + (abs.length ? ' + abs' : ''), focus: t.focus + (abs.length ? ' Abs come right after the warm-up.' : ''), items: [...items, ...recovery] };
}
/* "My own plan": a saved copy of the week exactly as the user had set it up */
function validOwn(o) { return !!o && typeof o === 'object' && Array.isArray(o.days) && o.days.length === 7 && o.days.every(d => d && typeof d === 'object' && Array.isArray(d.items)); }
function initialMode() {
  if (state.mode === 'own' && validOwn(state.ownPlan)) return 'own';
  if (state.mode === 'custom' && validPlan(state.plan)) return 'custom';
  return state.beginner !== false ? 'beginner' : 'full';
}
/* My own plan has two phases: state.ownPlan (phase 1) and state.ownPlan2 (phase 2). state.phaseLog lists from which
   date each phase was used, so days already trained keep the exercises they were logged with. */
function phaseAt(date) {
  if (!validOwn(state.ownPlan2)) return 1;
  let p = 1;
  for (const x of Array.isArray(state.phaseLog) ? state.phaseLog : []) if (x && x.from <= date) p = x.phase === 2 ? 2 : 1;
  return p;
}
const currentPhase = () => phaseAt('9999-12-31');
const ownFor = (day, w) => {
  if ((w ? phaseAt(sessionDate(w, day)) : currentPhase()) !== 2) return state.ownPlan;
  return w && validOwn(state.ownPlan2Old) && sessionDate(w, day) < state.phase2From ? state.ownPlan2Old : state.ownPlan2;
};
function usePhase(phase, from = iso(new Date())) {
  state.phaseLog = [...(Array.isArray(state.phaseLog) ? state.phaseLog : []).filter(x => x && x.from < from), { from, phase }];
}
const ownName = (p = currentPhase()) => 'My own plan' + (validOwn(state.ownPlan2) ? ' · Phase ' + p : '');
function ownSession(day, w) {
  const d = ownFor(day, w).days[day];
  const items = d.items.filter(x => x && E[x.id]).map(x => [x.id, String(x.detail || ''), Number(x.minutes) || 0, typeof x.key === 'string' && x.key ? x.key : null]);
  const endAt = items.findIndex(x => x[0] === 'massage' || x[0] === 'shower');
  return { light: !!d.light, own: true, insertAt: endAt < 0 ? items.length : endAt, title: String(d.title || (items.length ? 'Workout' : 'Rest day')), focus: String(d.focus || ''), items };
}
function snapshotOwnPlan() {
  const cur = mondayOf();
  const days = DAYS.map((_, d) => {
    const s = session(d, cur), oneOff = new Set((state.dayExtras?.[cur + '-' + d] || []).map(x => x?.uid));
    const items = s.items.filter(it => !(it.extra && oneOff.has(it.extra.uid))).map(it => ({ id: it.id, detail: it.detail, minutes: Number(it.minutes) || 0, key: it.k }));
    return { title: s.title, focus: s.focus, light: !!s.light, items };
  });
  return { v: 1, saved: iso(new Date()), from: mode, days };
}
const ownTrainingDays = o => o.days.filter(d => d.items.some(x => E[x.id]?.kind === 'lift')).length;
function planSummary(p) {
  return [p.days.length + ' days', p.minutes + ' min', SPLIT_NAME[p.days.length], ABS_LABEL[p.abs].toLowerCase()].join(' · ');
}

/* V14: keep the routine people already had. V13 changed a few built-in exercises; anyone who was training on the
   built-in plan (or saved My own plan from it after that change) gets the original week as My own plan, once.
   Items use the original log keys, so earlier checkmarks and weights line up. */
const V13_ONLY = /^(kneeraise|cablecrunch|pallof)-\d+$/;
function originalOwnPlan(from) {
  const cur = mondayOf();
  const days = DAYS.map((_, d) => {
    const s = baseSession(d, from, '2026-11-23');
    const entries = s.items.map(([id, detail, minutes], i) => ({ id, detail, minutes, k: id + '-' + i }));
    const extras = (state.weekdayExtras?.[d] || []).filter(x => x && E[x.id] && typeof x.uid === 'string')
      .map(x => ({ id: x.id, detail: String(x.detail || ''), minutes: Number(x.minutes) || 0, k: x.id + '-' + x.uid }));
    const bikeAt = entries.findIndex(e => e.id === 'bike');
    entries.splice(bikeAt < 0 ? entries.length : bikeAt, 0, ...extras);
    const isAbs = e => e.id === 'crunch' || e.id === 'torso';
    let items = [...entries.slice(0, 1), ...entries.slice(1).filter(isAbs), ...entries.slice(1).filter(e => !isAbs(e))];
    for (let back = 0; back < 6; back++) { // the most recent order the user set for this day that still fits
      const saved = state[iso(addDays(cur, -7 * back)) + '-' + d + '-order-' + from];
      if (!Array.isArray(saved) || !saved.length || new Set(saved).size !== saved.length || !saved.every(k => entries.some(e => e.k === k))) continue;
      items = saved.map(k => entries.find(e => e.k === k));
      for (const e of entries.filter(e => !items.includes(e))) { const at = items.findIndex(x => ['bike', 'massage', 'shower'].includes(x.id)); items.splice(at < 0 ? items.length : at, 0, e); }
      break;
    }
    return { title: s.title, focus: s.focus, light: !!s.light, items: items.map(e => ({ id: e.id, detail: e.detail, minutes: Number(e.minutes) || 0, key: e.k })) };
  });
  return { v: 1, saved: iso(new Date()), from, original: true, days };
}
function keepOriginalRoutine() {
  if (state.originalKept2) return;
  const firstRun = !state.originalKept;
  state.originalKept = 1; state.originalKept2 = 1;
  const own = validOwn(state.ownPlan) ? state.ownPlan : null;
  const usedApp = Object.keys(state).some(k => /^\d{4}-\d{2}-\d{2}-[0-6]-v2$/.test(k)) || Object.values(state.weekdayExtras || {}).some(a => Array.isArray(a) && a.length);
  /* V15: a week from the plan builder ("Built for me", or My own plan saved from it) also goes back to the
     original routine, in the built-in mode used before (state.beginner). The built plan stays under "Built for me". */
  const builtIn = state.beginner !== false ? 'beginner' : 'full';
  let from = null;
  if (state.mode === 'own' && own) {
    if (own.from === 'custom') from = builtIn;
    else if (firstRun && ['beginner', 'full'].includes(own.from) && own.days.some(d => d.items.some(x => typeof x?.key === 'string' && V13_ONLY.test(x.key)))) from = own.from;
  } else if (state.mode === 'custom' && validPlan(state.plan)) from = builtIn;
  else if (firstRun && usedApp) from = builtIn;
  if (!from) { save(); return; }
  const fresh = originalOwnPlan(from);
  if (state.mode === 'own' && own) own.days.forEach((day, d) => { // keep exercises added straight to My own plan
    for (const x of day.items) {
      if (!x || !E[x.id] || typeof x.key !== 'string' || !x.key.includes('-extra_') || fresh.days[d].items.some(y => y.key === x.key)) continue;
      const items = fresh.days[d].items, end = items.findIndex(y => y.id === 'massage' || y.id === 'shower');
      items.splice(end < 0 ? items.length : end, 0, { id: x.id, detail: String(x.detail || ''), minutes: Number(x.minutes) || 0, key: x.key });
    }
  });
  state.ownPlan = fresh; state.mode = 'own'; state.planIntroSeen = true; state.originalNotice = 1;
  save();
}
keepOriginalRoutine();

/* V16: the user's own 2-muscles-a-day split, put in as My own plan once (for anyone who already uses the app).
   Treadmill warm-up, abs, massage and shower every day; Wednesday is cardio + a full ab session.
   The plan it replaces is kept as ownPlanPrev; the original routine is still the Beginner/Full plan. */
const SPLIT_DAYS = [
  ['Chest + triceps', 'Chest and triceps. Weeks 1–2: light weights and stop after 2 sets; from week 3 do all 3.', ['chest', 'incline', 'fly', 'pushdown', 'triceps'], ['crunch', 'kneeraise']],
  ['Back + biceps', 'Back and biceps. Pull with your elbows, not your hands. Weeks 1–2: light, 2 sets.', ['lat', 'row', 'reverse', 'biceps', 'hammer'], ['cablecrunch', 'pallof']],
  ['Cardio + abs', 'Calm day: steady cardio and a full ab session. Keep the walk at a pace where you can still talk.', [], ['crunch', 'kneeraise', 'pallof']],
  ['Shoulders + legs', 'Shoulders and legs. Legs are your biggest calorie burn. Weeks 1–2: light, 2 sets.', ['shoulder', 'lateral', 'legpress', 'curl', 'extension'], ['crunch', 'torso']],
  ['Chest + triceps', 'Second chest day: start with the incline press this time. Try to match or beat Monday.', ['incline', 'chest', 'fly', 'triceps', 'pushdown'], ['crunch', 'kneeraise']],
  ['Back + biceps', 'Second back day: assisted pull-ups first. Try to match or beat Tuesday.', ['pullup', 'row', 'lat', 'hammer', 'biceps'], ['cablecrunch', 'pallof']],
  ['Shoulders + legs', 'Second shoulder and leg day, with calves. Try to match or beat Thursday.', ['shoulder', 'lateral', 'reverse', 'legpress', 'calf'], ['crunch', 'torso']]
];
function splitOwnPlan() {
  const liftRx = id => id === 'pullup' ? '3 × 6–10 assisted' : id === 'calf' ? '3 × 15' : '3 × 10–12';
  const absRx = (id, n) => n + ' × ' + ({ pallof: '10 per side', torso: '12 per side', kneeraise: '10–15' }[id] || '12–15');
  const days = SPLIT_DAYS.map(([title, focus, lifts, abs]) => {
    const cardioDay = !lifts.length;
    const list = cardioDay
      ? [['treadmill', '25 min · incline walk', 25], ...abs.map(id => [id, absRx(id, 3), 5]), ['bike', '20 min · steady', 20]]
      : [['treadmill', '10 min · warm-up', 10], ...abs.map(id => [id, absRx(id, 2), 4]), ...lifts.map(id => [id, liftRx(id), 6]), ['bike', '10–15 min · easy (or treadmill)', 10]];
    list.push(['massage', '10 min', 10], ['shower', '10 min', 10]);
    return { title, focus, light: cardioDay, items: list.map(([id, detail, minutes], i) => ({ id, detail, minutes, key: id + '-s' + i })) };
  });
  return { v: 1, saved: iso(new Date()), from: 'split', days };
}
(function applySplitPlan() {
  if (state.split16) return;
  state.split16 = 1;
  const usedApp = Object.keys(state).some(k => /^\d{4}-\d{2}-\d{2}-[0-6]-v2$/.test(k)) || validOwn(state.ownPlan) || Object.values(state.weekdayExtras || {}).some(a => Array.isArray(a) && a.length);
  if (!usedApp) { save(); return; }
  if (validOwn(state.ownPlan)) state.ownPlanPrev = state.ownPlan;
  state.ownPlan = splitOwnPlan(); state.mode = 'own'; state.planIntroSeen = true;
  state.originalNotice = 'Your new plan is ready: 2 muscle groups a day, abs every day';
  save();
})();

/* V17: phase 2 of My own plan, added once next to phase 1. One main muscle a day plus a second muscle, heavier first lifts,
   abs every day (weighted Mon/Wed/Fri, light on the other days). */
const PHASE2_DAYS = [
  { title: 'Chest + triceps', focus: 'Heavy chest day. Stop each set with 1–2 good reps left. All sets at the top reps? Go up one weight step next time.',
    abs: [['crunch', '3 × 10–12 · add weight'], ['kneeraise', '3 × 10–15']], lifts: [['chest', '4 × 6–10'], ['incline', '4 × 6–10'], ['fly', '4 × 10–15'], ['pushdown', '4 × 10–15'], ['overhead', '3 × 10–15']], end: ['bike', '10 min · 30 s hard / 60 s easy', 10] },
  { title: 'Back + biceps', focus: 'Heavy back day. Pull with your elbows and stop each set with 1–2 good reps left. Abs stay light today.',
    abs: [['pallof', '2 × 10 per side · light']], lifts: [['lat', '4 × 6–10'], ['row', '4 × 6–10'], ['reverse', '4 × 10–15'], ['biceps', '4 × 10–12'], ['cablecurl', '3 × 10–15']], end: ['treadmill', '10 min · incline walk', 10] },
  { title: 'Intervals + ab circuit', light: true, focus: 'Cross trainer: 1 min fairly hard, 1 min easy, 8 rounds. Then go round the ab exercises as a circuit: one set of each, short rest, 3 rounds.',
    start: ['cross', '16 min · 8 × 1 min hard / 1 min easy', 16],
    abs: [['cablecrunch', '3 × 10–12 · add weight'], ['woodchop', '3 × 10–12 per side'], ['kneeraise', '3 × 10–15'], ['pallof', '3 × 10 per side']], lifts: [], end: ['bike', '15 min · easy', 15] },
  { title: 'Heavy legs', focus: 'Your biggest muscles. Push the leg press, stop each set with 1–2 good reps left, then an easy bike ride to loosen up.',
    abs: [['torso', '2 × 12 per side · light']], lifts: [['legpress', '4 × 6–10'], ['curl', '4 × 8–10'], ['extension', '4 × 10–15'], ['calf', '4 × 10–15']] },
  { title: 'Shoulders + chest + back', focus: 'Upper-body power day: press, pull and finish on the stairs. Stop each set with 1–2 good reps left.',
    abs: [['crunch', '3 × 10–12 · add weight'], ['woodchop', '3 × 10–12 per side']], lifts: [['shoulder', '4 × 6–10'], ['incline', '4 × 6–10'], ['pullup', '4 × 6–10 assisted'], ['lateral', '3 × 12–15'], ['facepull', '3 × 12–15']], end: ['stair', '10 min · steady', 10] },
  { title: 'Arm day: biceps + triceps', focus: 'Six arm exercises, switching between biceps and triceps so one rests while the other works. Lower every rep slowly.',
    abs: [['pallof', '2 × 10 per side · light']], lifts: [['preacher', '4 × 8–10'], ['dip', '4 × 8–10'], ['cablecurl', '4 × 10–12'], ['overhead', '4 × 10–12'], ['hammer', '3 × 12–15'], ['triceps', '3 × 12–15']], end: ['cross', '10 min · easy', 10] },
  { title: 'Glutes + side shoulders, light', focus: 'Short day on different machines. Leave 3–4 reps in every set. Tired or sore? Skip the weights and just walk.',
    abs: [['kneeraise', '2 × 10–12 · light']], lifts: [['abductor', '2 × 12–15'], ['adductor', '2 × 12–15'], ['kickback', '2 × 12 per side'], ['lateral', '3 × 12–15']], end: ['treadmill', '15 min · incline walk', 15] }
];
function phase2Plan() {
  const sets = r => Number(r[0]);
  const days = PHASE2_DAYS.map(({ title, focus, light, abs, lifts, start, end }) => {
    const list = [['treadmill', light ? '5 min · warm-up' : '10 min · warm-up', light ? 5 : 10], ...(start ? [start] : []),
      ...abs.map(([id, r]) => [id, r, sets(r) === 3 ? 5 : 4]),
      ...lifts.map(([id, r]) => [id, r, HEAVY.test(r) ? 9 : { 4: 8, 3: 6, 2: 4 }[sets(r)]]),
      end || ['bike', '10 min · easy', 10], ['massage', '10 min', 10], ['shower', '10 min', 10]];
    return { title, focus, light: !!light, items: list.map(([id, detail, minutes], i) => ({ id, detail, minutes, key: id + '-q' + i })) };
  });
  return { v: 2, saved: iso(new Date()), from: 'phase2', days };
}
/* True when today already has ticked sets or exercises: a plan change then starts tomorrow */
function todayStarted() {
  const log = state[mondayOf() + '-' + todayIndex() + '-v2'];
  return !!log && typeof log === 'object' && Object.values(log).some(r => r && (r.done || Number(r.sets) > 0));
}
function addPhase2() {
  if (state.phase2Added) return;
  state.phase2Added = 1; state.planIntroSeen = true;
  if (!validOwn(state.ownPlan)) state.ownPlan = splitOwnPlan(); // V21: a new browser or device gets both phases too
  state.ownPlan2 = phase2Plan();
  const today = new Date(), started = todayStarted();
  usePhase(2, started ? iso(addDays(iso(today), 1)) : iso(today)); // today already started in phase 1: begin tomorrow
  state.mode = 'own';
  state.originalNotice = 'Phase 2 is ready' + (started ? ' and starts tomorrow' : '');
  save();
}
/* V19: more arm work and more variety from Wednesday on. The first phase 2 week stays as ownPlan2Old for days before phase2From. */
function refreshPhase2() {
  if (!validOwn(state.ownPlan2) || state.ownPlan2.v !== 1) return;
  const started = todayStarted(), fresh = phase2Plan();
  state.ownPlan2.days.forEach((day, d) => { // keep exercises the user added
    for (const x of day.items) if (x && typeof x.key === 'string' && x.key.includes('-extra_')) {
      const items = fresh.days[d].items; items.splice(items.findIndex(y => y.id === 'massage'), 0, x);
    }
  });
  state.ownPlan2Old = state.ownPlan2; state.ownPlan2 = fresh;
  state.phase2From = started ? iso(addDays(iso(new Date()), 1)) : iso(new Date());
  state.originalNotice = 'Phase 2 updated: more arms, more variety' + (started ? ' (from tomorrow)' : '');
  save();
}
addPhase2();
refreshPhase2();

/* Plan mode: 'beginner' | 'full' (the built-in Six-Pack plan), 'custom' (plan builder) or 'own' (My own plan) */
let mode = initialMode();
let beginner = mode === 'beginner';
let week = mondayOf();
let selected = todayIndex();
let reorder = false;
let view = '';
let libFilter = 'All';
let lastMonday = mondayOf(), lastToday = todayIndex();

const logKey = (w, d) => w + '-' + d + '-v2';
const getRec = (k, w = week, d = selected) => state[logKey(w, d)]?.[k] || {};
function setRec(k, patch, w = week, d = selected) { const lk = logKey(w, d); const log = state[lk] && typeof state[lk] === 'object' ? state[lk] : (state[lk] = {}); log[k] = { ...(log[k] || {}), ...patch };
  if (patch.done !== undefined && sessionDate(w, d) === iso(new Date())) gymTick(patch.done === true);
  save();
}

function session(day = selected, w = week) {
  const s = baseSession(day, mode, w);
  const entries = s.items.map(([id, detail, minutes, key], i) => ({ id, detail, minutes, k: key || id + '-' + i }));
  const extras = [...(s.own ? [] : state.weekdayExtras?.[day] || []), ...(state.dayExtras?.[w + '-' + day] || [])].filter(x => x && E[x.id] && typeof x.uid === 'string');
  const bikeAt = s.custom || s.own ? s.insertAt : entries.findIndex(e => e.id === 'bike');
  entries.splice(bikeAt < 0 ? entries.length : bikeAt, 0, ...extras.map(x => ({ id: x.id, detail: String(x.detail || ''), minutes: Number(x.minutes) || 0, k: x.id + '-' + x.uid, extra: x })));
  const orderKey = w + '-' + day + '-order-' + (mode === 'custom' ? 'custom-' + planKey(state.plan) : mode === 'own' && phaseAt(sessionDate(w, day)) === 2 ? 'own2' : mode);
  const saved = state[orderKey];
  const isAbs = e => e.id === 'crunch' || e.id === 'torso' || (!e.extra && E[e.id]?.kind === 'abs');
  const def = s.custom || s.own ? entries : [...entries.slice(0, 1), ...entries.slice(1).filter(isAbs), ...entries.slice(1).filter(e => !isAbs(e))];
  let items = def;
  if (Array.isArray(saved) && new Set(saved).size === saved.length) {
    items = saved.map(k => entries.find(e => e.k === k)).filter(Boolean);
    for (const e of def.filter(e => !items.includes(e))) { const idx = items.findIndex(x => ['massage', 'shower'].includes(x.id) || (!s.custom && !s.own && x.id === 'bike')); items.splice(idx < 0 ? items.length : idx, 0, e); }
  }
  return { ...s, items, orderKey };
}
const countDone = (s, d, w = week) => s.items.filter(it => getRec(it.k, w, d).done).length;
/* Number of sets in a prescription like "3 × 10–12" (0 = not a set-based item) */
function setCount(it) { const m = /^\s*(\d+)\s*×/.exec(it.detail); return m ? Math.min(10, Math.max(1, Number(m[1]))) : 0; }
function setsDone(rec, total) { if (rec.done) return total; const n = Math.floor(Number(rec.sets)); return Number.isFinite(n) ? Math.max(0, Math.min(total, n)) : 0; }
function restSeconds(id, detail = '') { const e = E[id]; if (!e) return 0; if (e.kind === 'lift' && HEAVY.test(detail)) return 120; if (e.kind === 'abs') return 45; if (e.kind !== 'lift') return 0; return BIG_LIFTS.has(id) ? 90 : 75; }
function restFor(id, detail) { const s = restSeconds(id, detail); return s ? 'Rest ' + s + ' s' : ''; }
const buzz = (p = 12) => { try { navigator.vibrate?.(p); } catch { /* not supported */ } };

/* ---------- History ---------- */
function history(id) {
  const rows = [];
  for (const [k, v] of Object.entries(state)) {
    const m = k.match(/^(\d{4}-\d{2}-\d{2})-([0-6])-v2$/);
    if (!m || !v || typeof v !== 'object') continue;
    for (const [name, r] of Object.entries(v)) {
      if (name.replace(/-(?:[a-z]?\d+|extra_[a-z0-9_]+)$/, '') === id && r && r.weight !== undefined && r.weight !== '' && Number.isFinite(Number(r.weight)))
        rows.push({ date: sessionDate(m[1], m[2]), value: Number(r.weight), done: !!r.done });
    }
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}
function bodyRows() { return Object.entries(state.bodyWeights || {}).filter(([d, v]) => ISO_RE.test(d) && Number.isFinite(Number(v)) && Number(v) > 0).map(([date, value]) => ({ date, value: Number(value) })).sort((a, b) => a.date.localeCompare(b.date)); }
function before(id) { const today = sessionDate(week, selected); return history(id).filter(r => r.date < today); }

/* ---------- Images ---------- */
const photoOk = {};
function photoUrl(photo, n) { return PHOTO_BASE + encodeURIComponent(photo) + '/' + n + '.jpg'; }
function upgradePhoto(img, photo, n, onLoad) {
  const url = photoUrl(photo, n);
  if (photoOk[url] === false) return;
  const apply = () => { img.crossOrigin = 'anonymous'; img.src = url; img.classList.add('is-photo'); onLoad?.(); };
  if (photoOk[url]) return apply();
  const pre = new Image();
  pre.crossOrigin = 'anonymous';
  pre.onload = () => { photoOk[url] = true; apply(); };
  pre.onerror = () => { photoOk[url] = false; };
  pre.src = url;
}
function exImg(id, cls) {
  const e = E[id];
  const img = h('img', { class: cls, alt: '', loading: 'lazy', decoding: 'async', src: 'assets/' + e.svg + '.svg', width: '240', height: '180' });
  img.addEventListener('error', () => { if (!img.src.endsWith('custom.svg')) img.src = 'assets/custom.svg'; }, { once: true });
  if (e.photo) upgradePhoto(img, e.photo, 0);
  return img;
}

/* ---------- Today view ---------- */
function renderToday() {
  const s = session();
  const start = addDays(week, 0), end = addDays(week, 6);
  $('weekLabel').textContent = fmtShort(start) + ' – ' + fmtShort(end);
  const diff = Math.round((start - new Date(mondayOf() + 'T12:00:00')) / (7 * 864e5));
  $('weekTag').textContent = diff === 0 ? 'This week' : diff === -1 ? 'Last week' : diff === 1 ? 'Next week' : diff < 0 ? (-diff) + ' weeks ago' : 'In ' + diff + ' weeks';
  const date = addDays(week, selected), isToday = iso(date) === iso(new Date());
  $('dayLabel').textContent = (isToday ? 'Today · ' : '') + DAYS[selected] + ' ' + fmtShort(date);
  $('jumpToday').hidden = isToday;
  $('dayTitle').textContent = s.title;
  $('dayFocus').textContent = s.focus;
  const mins = s.items.reduce((a, it) => a + (Number(it.minutes) || 0), 0);
  const lifts = s.items.filter(it => setCount(it)).length;
  $('heroMeta').textContent = '~' + mins + ' min · ' + (lifts ? lifts + ' strength · ' : '') + s.items.length + ' total';
  $('hero').classList.toggle('is-light', s.light);
  paintMode();
  $('planIntro').hidden = mode === 'custom' || mode === 'own' || !!state.planIntroSeen;
  $('orderHintText').textContent = mode === 'own' ? 'Move exercises up or down, or tap ✕ to take one out of My own plan. Sets, weights and checkmarks stay with each exercise.' : 'Machine taken? Move exercises up or down. Sets, weights and checkmarks stay with each exercise.';
  const ob = $('toggleOrder'); ob.setAttribute('aria-pressed', String(reorder)); ob.classList.toggle('on', reorder); ob.querySelector('span').textContent = reorder ? 'Done' : 'Reorder';
  $('orderHint').hidden = !reorder;
  $('openAdd').hidden = reorder;
  $('listTitle').textContent = reorder ? 'Change the order' : 'Workout';
  const list = $('workout');
  list.replaceChildren(...(s.items.length ? s.items.map((it, i) => exerciseCard(it, i, s)) : [h('li', { class: 'rest-day' }, h('strong', null, 'Nothing planned today'), h('span', null, 'Rest, sleep well and get your steps in. You can still add an exercise below.'))]));
  list.classList.toggle('reordering', reorder);
  updateProgress(false, s);
}
const MODE_NAME = { beginner: 'Beginner', full: 'Full plan', custom: 'Built plan', own: 'My own plan' };
function paintMode() {
  const mb = $('modeBtn');
  const planName = mode === 'own' ? ownName() : MODE_NAME[mode];
  mb.replaceChildren(planName, h('span', { html: ICON.swap }));
  mb.setAttribute('aria-label', 'Plan: ' + planName + '. Change');
  for (const [btn, m] of [[$('modeBeginner'), 'beginner'], [$('modeFull'), 'full'], [$('modeCustom'), 'custom']]) btn.setAttribute('aria-checked', String(mode === m));
  const own = validOwn(state.ownPlan), two = own && validOwn(state.ownPlan2), phase = currentPhase();
  $('modeOwn').setAttribute('aria-checked', String(mode === 'own' && phase === 1));
  $('modeOwn2').setAttribute('aria-checked', String(mode === 'own' && phase === 2));
  $('modeOwn2').hidden = !two;
  $('modeOwn').querySelector('strong').textContent = two ? 'My own plan · Phase 1' : 'My own plan';
  $('ownDesc').textContent = own ? 'Saved ' + fmtShort(new Date((state.ownPlan.saved || iso(new Date())) + 'T12:00:00')) + ' · ' + ownTrainingDays(state.ownPlan) + ' training days. Add or remove exercises any time on Today.' : 'Saves everything you have set up for each day right now, including the exercises you added, as your own fixed plan.';
  $('saveOwn').hidden = mode === 'own';
  $('saveOwn').querySelector('span').textContent = own ? 'Replace ' + ownName(1) + ' with this setup' : 'Save this setup as My own plan';
  const has = validPlan(state.plan);
  $('customDesc').textContent = has ? planSummary(state.plan) + '.' : 'Answer a few quick questions and get a plan that fits your goal, days and time.';
  $('editPlan').querySelector('span').textContent = has ? 'Change my built plan' : 'Build a plan for me';
}
function renderStrip() {
  const todayIso = iso(new Date());
  $('days').replaceChildren(...DAYS.map((name, d) => {
    const date = addDays(week, d), s = session(d), done = countDone(s, d), total = s.items.length;
    const st = done === 0 ? '' : done >= total ? 'full' : 'part';
    return h('button', {
      type: 'button', class: 'day' + (d === selected ? ' active' : '') + (iso(date) === todayIso ? ' is-today' : '') + (s.light ? ' is-light' : ''),
      'aria-pressed': String(d === selected),
      'aria-label': name + ' ' + fmtShort(date) + ': ' + s.title + (st === 'full' ? ', complete' : st === 'part' ? ', ' + done + ' of ' + total + ' done' : ''),
      onclick: () => { if (d === selected) return; selected = d; reorder = false; renderToday(); }
    }, h('span', { class: 'd-name' }, SHORT[d]), h('span', { class: 'd-num' }, String(date.getDate())), h('span', { class: 'd-dot ' + st }));
  }));
}
/* ---------- Gym timer ----------
   Starts when today's first exercise is finished and stops when everything is ticked. Stored as timestamps in
   state.gym[date], so it keeps counting while the phone is locked or the app is closed. */
const GYM_IDLE = 90 * 60000; // left without ticking everything: stop at the last tick
const GYM_HEAD_START = 10 * 60000; // the warm-up is already done when the first exercise is ticked
function gymTick(done) {
  const date = iso(new Date()), now = Date.now();
  if (!state.gym || typeof state.gym !== 'object') state.gym = {};
  const g = state.gym[date];
  if (g) g.last = now; else if (done) state.gym[date] = { start: now - GYM_HEAD_START, last: now };
}
function syncGym(n, t) {
  const g = state.gym?.[iso(new Date())];
  if (g) {
    if (!n) { delete state.gym[iso(new Date())]; save(); }
    else if (n === t && !g.end) { g.end = Date.now(); save(); }
    else if (n < t && g.end) { delete g.end; save(); }
  }
  paintGym();
}
function paintGym() {
  const g = state.gym?.[iso(new Date())], bar = $('gymBar');
  bar.hidden = !g || !Number.isFinite(g.start);
  if (bar.hidden) return;
  const idle = !g.end && Date.now() - g.last > GYM_IDLE, stopped = !!g.end || idle;
  const secs = Math.max(0, Math.floor(((g.end || (idle ? g.last : Date.now())) - g.start) / 1000));
  const hrs = Math.floor(secs / 3600);
  $('gymTime').textContent = (hrs ? hrs + ':' + pad(Math.floor(secs / 60) % 60) : Math.floor(secs / 60)) + ':' + pad(secs % 60);
  $('gymLabel').textContent = stopped ? 'Gym time today' : 'In the gym';
  bar.classList.toggle('stopped', stopped);
}
setInterval(() => { if (document.visibilityState === 'visible') paintGym(); }, 1000);

function updateProgress(celebrate, s = session()) {
  const n = countDone(s, selected), t = s.items.length, pct = t ? Math.round(100 * n / t) : 0;
  $('ringFill').style.strokeDashoffset = String(100 - pct); $('ringFill').style.opacity = pct ? '1' : '0';
  $('ring').setAttribute('aria-valuenow', String(pct));
  $('ringNum').textContent = n + '/' + t;
  const next = s.items.find(it => !getRec(it.k).done);
  $('progressText').textContent = !t ? 'Rest day. Enjoy it.' : !next ? 'All ' + t + ' done. Great session!' : (n ? n + ' of ' + t + ' done · next: ' : 'Start with: ') + E[next.id].name;
  $('hero').classList.toggle('complete', t > 0 && n === t);
  for (const it of s.items) $('ex-' + it.k)?.classList.toggle('next', !reorder && it === next);
  renderStrip();
  if (sessionDate(week, selected) === iso(new Date())) syncGym(n, t); else paintGym();
  if (celebrate && t && n === t) { toast('Workout complete. Nice work! 💪'); buzz([60, 60, 120]); finishRest(false); }
}
function exerciseCard(it, i, s) {
  const e = E[it.id], rec = getRec(it.k), total = setCount(it);
  const li = h('li', { class: 'ex' + (rec.done ? ' done' : '') + (it.extra ? ' is-extra' : '') + (total && !reorder ? ' has-log' : ''), id: 'ex-' + it.k });
  const thumb = h('button', { type: 'button', class: 'ex-thumb', 'aria-label': 'How to: ' + e.name, onclick: () => openDetail(it.id) }, exImg(it.id, 'ex-img'), h('span', { class: 'ex-num', 'aria-hidden': 'true' }, String(i + 1)));
  const note = state.machineNotes?.[it.id];
  const body = h('div', { class: 'ex-body' },
    h('span', { class: 'ex-flag' }, 'Up next'),
    h('h3', null, h('button', { type: 'button', class: 'ex-name', onclick: () => openDetail(it.id) }, e.name)),
    h('p', { class: 'ex-rx' }, it.detail),
    h('p', { class: 'ex-sub' }, [e.muscle, restFor(it.id, it.detail), it.extra ? 'added' : ''].filter(Boolean).join(' · ')),
    note ? h('p', { class: 'ex-note' }, h('span', { 'aria-hidden': 'true', html: ICON.gear }), h('span', null, note)) : null);
  let side;
  if (reorder) {
    side = h('div', { class: 'ex-move' },
      h('button', { type: 'button', class: 'icon-btn', id: 'mv-' + it.k + '--1', 'aria-label': 'Move ' + e.name + ' up', disabled: i === 0, html: ICON.up, onclick: () => move(it.k, -1) }),
      h('button', { type: 'button', class: 'icon-btn', id: 'mv-' + it.k + '-1', 'aria-label': 'Move ' + e.name + ' down', disabled: i === s.items.length - 1, html: ICON.down, onclick: () => move(it.k, 1) }),
      it.extra || mode === 'own' ? h('button', { type: 'button', class: 'icon-btn danger', 'aria-label': 'Remove ' + e.name, html: ICON.x, onclick: () => it.extra ? removeExtra(it.extra) : removeOwn(it) }) : null);
  } else {
    side = h('button', {
      type: 'button', class: 'ex-check', role: 'checkbox', 'aria-checked': String(!!rec.done), 'aria-label': e.name + ' done', html: ICON.check,
      onclick: () => {
        const v = !getRec(it.k).done;
        setRec(it.k, total ? { done: v, sets: v ? total : 0 } : { done: v });
        paintCard(li, it);
        if (v) buzz();
        updateProgress(v);
      }
    });
  }
  li.append(thumb, body, side);
  if (total && !reorder) li.append(logRow(it, e, rec, total, li));
  return li;
}
function paintCard(li, it) {
  const rec = getRec(it.k), total = setCount(it), n = total ? setsDone(rec, total) : 0;
  li.classList.toggle('done', !!rec.done);
  li.querySelector('.ex-check')?.setAttribute('aria-checked', String(!!rec.done));
  li.querySelectorAll('.set').forEach((b, j) => { b.classList.toggle('on', j < n); b.setAttribute('aria-pressed', String(j < n)); });
}
function tapSet(it, total, n, li) {
  const rec = getRec(it.k), cur = setsDone(rec, total), wasDone = !!rec.done;
  const next = cur >= n ? n - 1 : n, done = next >= total;
  setRec(it.k, { sets: next, done });
  paintCard(li, it);
  updateProgress(done && !wasDone);
  if (next <= cur) return;
  buzz();
  const s = session(), after = s.items.find(x => !getRec(x.k).done);
  if (!after) return;
  const secs = restSeconds(it.id, it.detail) || 60;
  if (!done) startRest(secs, 'Next: set ' + (next + 1) + ' of ' + total);
  else startRest(secs, 'Next: ' + E[after.id].name);
}
function logRow(it, e, rec, total, li) {
  const n0 = setsDone(rec, total);
  const sets = h('div', { class: 'sets', role: 'group', 'aria-label': 'Sets done for ' + e.name },
    Array.from({ length: total }, (_, j) => h('button', {
      type: 'button', class: 'set' + (j < n0 ? ' on' : ''), 'aria-pressed': String(j < n0), 'aria-label': 'Set ' + (j + 1) + ' of ' + total,
      onclick: () => tapSet(it, total, j + 1, li)
    }, String(j + 1))));
  const prevRows = before(it.id), prev = prevRows.at(-1), assist = it.id === 'pullup';
  const best = prevRows.length ? (assist ? Math.min(...prevRows.map(r => r.value)) : Math.max(...prevRows.map(r => r.value))) : null;
  const input = h('input', { type: 'number', inputmode: 'decimal', min: '0', max: '1000', step: '0.5', enterkeyhint: 'done', placeholder: prev ? fmtKg(prev.value) : '0', 'aria-label': (assist ? 'Assistance' : 'Weight') + ' in kilograms for ' + e.name });
  input.value = rec.weight ?? '';
  const pr = h('span', { class: 'pr', hidden: true }, assist ? 'Less help!' : 'New best!');
  const checkPR = () => { const v = Number(input.value); pr.hidden = !(input.value !== '' && best != null && Number.isFinite(v) && (assist ? v < best : v > best)); };
  const commit = () => { setRec(it.k, { weight: input.value }); checkPR(); };
  input.addEventListener('input', commit);
  input.addEventListener('keydown', ev => { if (ev.key === 'Enter') input.blur(); });
  const bump = d => {
    const cur = input.value !== '' && Number.isFinite(Number(input.value)) ? Number(input.value) : prev ? prev.value : 0;
    input.value = String(Math.max(0, Math.round((cur + d) * 100) / 100)); commit(); buzz(6);
  };
  const stepper = h('div', { class: 'stepper' + (assist ? ' assist' : '') },
    h('button', { type: 'button', class: 'step', 'aria-label': 'Decrease by 2.5 kilograms', onclick: () => bump(-2.5) }, '−'),
    h('label', { class: 'wt' }, input, h('span', { class: 'wt-unit', 'aria-hidden': 'true' }, assist ? 'kg help' : 'kg')),
    h('button', { type: 'button', class: 'step', 'aria-label': 'Increase by 2.5 kilograms', onclick: () => bump(2.5) }, '+'));
  checkPR();
  const last = prev
    ? h('button', { type: 'button', class: 'last', 'aria-label': 'Use last time’s weight, ' + fmtKg(prev.value) + ' kilograms from ' + fmtDate(prev.date), onclick: () => { input.value = String(prev.value); commit(); buzz(6); } },
      h('span', { html: ICON.redo }), 'Last time ', h('strong', null, fmtKg(prev.value) + ' kg'), h('span', { class: 'last-date' }, ' · ' + fmtShort(new Date(prev.date + 'T12:00:00'))))
    : h('span', { class: 'last none' }, assist ? 'Assist weight: more kg = more help' : 'First time? Start light and learn the movement.');
  return h('div', { class: 'ex-log' }, h('div', { class: 'log-main' }, sets, stepper), h('div', { class: 'log-hint' }, last, pr));
}
function move(k, delta) {
  const s = session(), keys = s.items.map(it => it.k), i = keys.indexOf(k), j = i + delta;
  if (i < 0 || j < 0 || j >= keys.length) return;
  [keys[i], keys[j]] = [keys[j], keys[i]];
  state[s.orderKey] = keys; save(); renderToday();
  const btn = $('mv-' + k + '-' + delta);
  (btn && !btn.disabled ? btn : $('mv-' + k + '-' + (-delta)))?.focus({ preventScroll: true });
  $('ex-' + k)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function removeOwn(it) {
  if (!confirm('Take ' + E[it.id].name + ' out of My own plan on ' + DAYS[selected] + 's? Logged weights stay in your history.')) return;
  const items = ownFor(selected, week).days[selected].items, i = items.findIndex((x, j) => (x.key || x.id + '-' + j) === it.k);
  if (i >= 0) { items.splice(i, 1); save(); renderToday(); toast(E[it.id].name + ' removed from My own plan'); }
}
function removeExtra(x) {
  if (!confirm('Remove this added exercise? Logged weights stay in your history.')) return;
  for (const [group, k] of [[state.dayExtras, week + '-' + selected], [state.weekdayExtras, selected]]) if (group?.[k]) group[k] = group[k].filter(y => y.uid !== x.uid);
  save(); renderToday();
}

/* ---------- Rest timer ---------- */
let restTimer = null, restEnd = 0, restTotal = 0, wakeLock = null, audioCtx = null;
const fmtClock = s => Math.floor(s / 60) + ':' + pad(s % 60);
function startRest(secs, label) {
  restTotal = secs; restEnd = Date.now() + secs * 1000;
  $('restLabel').textContent = label;
  $('restSound').setAttribute('aria-pressed', String(state.restSound !== false));
  $('rest').hidden = false; document.body.classList.add('resting');
  clearInterval(restTimer); restTimer = setInterval(tickRest, 250); tickRest();
  keepAwake(true);
  if (state.restSound !== false) { try { audioCtx ||= new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume?.(); } catch { audioCtx = null; } }
}
function tickRest() {
  const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000));
  $('restTime').textContent = fmtClock(left);
  $('restFill').style.transform = 'scaleX(' + (restTotal ? Math.min(1, left / restTotal) : 0) + ')';
  $('rest').classList.toggle('ending', left <= 5);
  if (left <= 0) finishRest(true);
}
function finishRest(rang) {
  if (!restTimer) return;
  clearInterval(restTimer); restTimer = null;
  $('rest').hidden = true; document.body.classList.remove('resting');
  keepAwake(false);
  if (rang) { buzz([200, 100, 200]); beep(); toast('Rest over. Next set! 💪'); }
}
function beep() {
  if (state.restSound === false || !audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    for (const [at, f] of [[0, 880], [0.2, 1175]]) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(0.2, t + at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.18);
      o.connect(g).connect(audioCtx.destination); o.start(t + at); o.stop(t + at + 0.2);
    }
  } catch { /* audio unavailable */ }
}
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { const w = wakeLock; wakeLock = null; await w.release(); }
  } catch { wakeLock = null; }
}
$('restPlus').addEventListener('click', () => { restEnd += 15000; restTotal += 15; tickRest(); });
$('restSkip').addEventListener('click', () => finishRest(false));
$('restSound').addEventListener('click', () => {
  const on = state.restSound === false; state.restSound = on; save();
  $('restSound').setAttribute('aria-pressed', String(on));
  if (on) { try { audioCtx ||= new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume?.(); } catch { audioCtx = null; } }
  toast(on ? 'Beep on' : 'Beep off');
});

/* ---------- Exercise detail sheet ---------- */
let notesDirty = false;
function scheduleFor(id) {
  const days = [];
  for (let d = 0; d < 7; d++) if (baseSession(d).items.some(([x]) => x === id)) days.push(SHORT[d]);
  for (const d of Object.keys(state.weekdayExtras || {})) if ((state.weekdayExtras[d] || []).some(x => x?.id === id) && SHORT[d] && !days.includes(SHORT[d])) days.push(SHORT[d]);
  return days;
}
function openDetail(id) {
  const e = E[id]; if (!e) return;
  const media = h('div', { class: 'detail-media' });
  const main = h('figure', null, exImg(id, 'detail-img'), h('figcaption', { hidden: true }, 'Start'));
  media.append(main);
  if (e.photo) {
    const second = h('figure', { hidden: true }, h('img', { class: 'detail-img', alt: '', decoding: 'async' }), h('figcaption', null, 'Finish'));
    media.append(second);
    const mainImg = main.querySelector('img');
    mainImg.alt = e.name;
    upgradePhoto(mainImg, e.photo, 0, () => { main.querySelector('figcaption').hidden = false; mainImg.alt = e.name + ', start position'; });
    const secondImg = second.querySelector('img');
    upgradePhoto(secondImg, e.photo, 1, () => { second.hidden = false; secondImg.alt = e.name + ', finish position'; media.classList.add('two'); });
  } else main.querySelector('img').alt = e.name + ' diagram';
  const section = (title, arr, ordered) => arr?.length ? h('div', { class: 'detail-sec' }, h('h3', null, title), h(ordered ? 'ol' : 'ul', null, arr.map(t => h('li', null, t)))) : null;
  const ta = h('textarea', { rows: '2', maxlength: '200', placeholder: 'e.g. Seat 4 · back pad 2 · started at 30 kg' });
  ta.value = state.machineNotes?.[id] || '';
  ta.addEventListener('input', () => { state.machineNotes ||= {}; if (ta.value.trim()) state.machineNotes[id] = ta.value; else delete state.machineNotes[id]; save(); notesDirty = true; });
  const q = encodeURIComponent, recovery = e.kind === 'recovery';
  const links = [
    ['Machine photos', 'https://www.google.com/search?tbm=isch&q=' + q((recovery ? 'Basic-Fit ' : 'Matrix gym ') + e.name)],
    ['Video demo', 'https://www.youtube.com/results?search_query=' + q('how to use ' + e.name + (e.kind === 'lift' || e.kind === 'abs' ? ' machine' : ''))],
    ['How-to guide', 'https://www.google.com/search?q=' + q((recovery ? 'Basic-Fit ' : 'gym exercise how to use ') + e.name)]
  ];
  const days = scheduleFor(id);
  const tags = h('ul', { class: 'tags' }, h('li', null, e.muscle), restFor(id) ? h('li', null, restFor(id)) : null, days.length ? h('li', null, 'In your plan: ' + days.join(', ')) : null);
  $('detailBody').replaceChildren(
    media,
    e.photoNote ? h('p', { class: 'photo-note' }, e.photoNote) : null,
    h('h2', { id: 'detailTitle' }, e.name),
    e.target ? h('p', { class: 'detail-target' }, 'Works: ', h('strong', null, e.target)) : null,
    tags,
    h('p', { class: 'detail-cue' }, e.cue),
    section('Set up', e.setup), section('How to do it', e.steps, true), section('Avoid', e.avoid),
    h('label', { class: 'notes' }, h('span', null, 'My machine settings'), ta),
    h('div', { class: 'detail-links' }, links.map(([t, u]) => h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t, h('span', { html: ICON.ext }))))
  );
  openSheet($('detail'));
}

/* ---------- Sheets ---------- */
function openSheet(d) { if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); d.querySelector('.sheet-inner')?.scrollTo(0, 0); }
function closeSheet(d) { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); }
for (const d of document.querySelectorAll('dialog.sheet')) {
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('[data-close]')) closeSheet(d); });
  d.addEventListener('close', () => { if (d.id === 'detail' && notesDirty) { notesDirty = false; if (view === 'today') renderToday(); } });
}

/* ---------- Add exercise ---------- */
function refreshAddPicker() {
  const picker = $('addExercise'), old = picker.value;
  const opts = [new Option('Create a new exercise…', 'new')];
  for (const [id, e] of Object.entries(E).sort((a, b) => a[1].name.localeCompare(b[1].name))) opts.push(new Option(e.name + ' · ' + e.muscle, id));
  picker.replaceChildren(...opts);
  if (E[old]) picker.value = old;
  toggleCustom();
}
function toggleCustom() { const isNew = $('addExercise').value === 'new'; $('customFields').hidden = !isNew; $('customName').required = isNew; }
$('addExercise').addEventListener('change', toggleCustom);
$('addType').addEventListener('change', () => { $('repFields').hidden = $('addType').value === 'timed'; });
$('openAdd').addEventListener('click', () => {
  $('addDay').textContent = DAYS[selected] + ' · ' + fmtShort(addDays(week, selected));
  $('addSets').value = mode === 'custom' ? (state.plan.level === 'new' ? 2 : 3) : beginner ? 2 : 3;
  $('addRepeatText').textContent = mode === 'own' ? ' Add to My own plan (every ' + DAYS[selected] + ')' : ' Repeat every week on this weekday';
  refreshAddPicker();
  openSheet($('addSheet'));
});
$('addForm').addEventListener('submit', ev => {
  ev.preventDefault();
  let id = $('addExercise').value;
  const uid = 'extra_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  if (id === 'new') {
    const name = $('customName').value.trim(); if (!name) return;
    id = 'custom_' + uid;
    state.customExercises ||= {};
    state.customExercises[id] = [name, $('customMuscle').value, $('customNote').value.trim() || 'Check the instructions on the machine before starting.', 'custom', ''];
    loadExercises();
  }
  if (!E[id]) return;
  const timed = $('addType').value === 'timed';
  const detail = timed ? $('addMinutes').value + ' min' : $('addSets').value + ' × ' + $('addReps').value;
  const extra = { id, uid, detail, minutes: Number($('addMinutes').value) || 0 };
  const recurring = $('addRepeat').checked, group = recurring ? 'weekdayExtras' : 'dayExtras', k = recurring ? selected : week + '-' + selected;
  if (recurring && mode === 'own') {
    const items = ownFor(selected, week).days[selected].items, end = items.findIndex(x => x.id === 'massage' || x.id === 'shower');
    items.splice(end < 0 ? items.length : end, 0, { id, detail, minutes: extra.minutes, key: id + '-' + uid });
  } else { state[group] ||= {}; (state[group][k] ||= []).push(extra); }
  save();
  $('customName').value = ''; $('customNote').value = ''; $('addRepeat').checked = false;
  closeSheet($('addSheet'));
  renderToday();
  toast(E[id].name + ' added to ' + (recurring && mode === 'own' ? 'My own plan on ' + DAYS[selected] + 's' : DAYS[selected] + (recurring ? ' every week' : '')));
  $('ex-' + id + '-' + uid)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
});

/* ---------- Progress view ---------- */
function renderProgress() {
  renderStats();
  fillHistorySelect();
  renderHistory();
  if (!$('bodyDate').value) $('bodyDate').value = iso(new Date());
  $('bodyWeight').value = state.bodyWeights?.[$('bodyDate').value] ?? '';
}
function renderStats() {
  const bw = bodyRows();
  const cur = mondayOf();
  let daysComplete = 0, acts = 0;
  const dots = [];
  for (let d = 0; d < 7; d++) {
    const s = session(d, cur), n = countDone(s, d, cur);
    acts += n; if (n && n === s.items.length) daysComplete++;
    dots.push(h('i', { class: n === 0 ? '' : n >= s.items.length ? 'full' : 'part', title: SHORT[d] }));
  }
  let sessions = 0;
  for (const [k, v] of Object.entries(state)) if (/^\d{4}-\d{2}-\d{2}-[0-6]-v2$/.test(k) && v && typeof v === 'object' && Object.values(v).some(r => r?.done)) sessions++;
  const change = bw.length > 1 ? bw.at(-1).value - bw[0].value : null;
  const stat = (label, value, sub, cls, extra) => h('div', { class: 'stat ' + (cls || '') }, h('span', { class: 'stat-label' }, label), h('strong', null, value), extra || null, h('span', { class: 'stat-sub' }, sub));
  $('stats').replaceChildren(
    stat('Body weight', bw.length ? fmtKg(bw.at(-1).value) + ' kg' : '–', change == null ? (bw.length ? 'Logged ' + fmtShort(new Date(bw[0].date + 'T12:00:00')) : 'Log your first weigh-in below') : (change > 0 ? '+' : change < 0 ? '−' : '±') + fmtKg(Math.abs(change)) + ' kg since ' + fmtShort(new Date(bw[0].date + 'T12:00:00')), 'wide' + (change != null && change < 0 ? ' good' : '')),
    stat('This week', daysComplete + ' / 7', acts + ' activities done', '', h('span', { class: 'wdots', 'aria-hidden': 'true' }, dots)),
    stat('Days trained', String(sessions), 'all time'));
}
function fillHistorySelect() {
  const sel = $('historyExercise'), old = sel.value || 'body';
  const withData = [], without = [];
  for (const [id, e] of Object.entries(E)) { if (e.kind === 'cardio' || e.kind === 'recovery') continue; (history(id).length ? withData : without).push([id, e]); }
  const byName = (a, b) => a[1].name.localeCompare(b[1].name);
  const groups = [h('option', { value: 'body' }, 'Body weight')];
  if (withData.length) groups.push(h('optgroup', { label: 'Logged exercises' }, withData.sort(byName).map(([id, e]) => h('option', { value: id }, e.name))));
  if (without.length) groups.push(h('optgroup', { label: 'Not logged yet' }, without.sort(byName).map(([id, e]) => h('option', { value: id }, e.name))));
  sel.replaceChildren(...groups);
  sel.value = old === 'body' || E[old] ? old : 'body';
}
function renderHistory() {
  const id = $('historyExercise').value || 'body', body = id === 'body', assist = id === 'pullup';
  const rows = body ? bodyRows() : history(id);
  const sum = $('historySummary');
  if (!rows.length) {
    sum.replaceChildren(h('p', { class: 'muted' }, body ? 'No weigh-ins yet. Log one above.' : 'No weights logged for this exercise yet. Enter them on the Today tab.'));
    $('historyChart').replaceChildren(); $('historyRows').replaceChildren(); return;
  }
  const first = rows[0].value, last = rows.at(-1).value, ch = last - first;
  const best = assist ? Math.min(...rows.map(r => r.value)) : Math.max(...rows.map(r => r.value));
  const chip = (l, v) => h('div', null, h('span', null, l), h('strong', null, v));
  sum.replaceChildren(chip('Start', fmtKg(first) + ' kg'), chip('Latest', fmtKg(last) + ' kg'), chip('Change', (ch > 0 ? '+' : ch < 0 ? '−' : '±') + fmtKg(Math.abs(ch)) + ' kg'), chip(body ? 'Lowest' : assist ? 'Least help' : 'Best', fmtKg(body ? Math.min(...rows.map(r => r.value)) : best) + ' kg'));
  if (assist) sum.append(h('p', { class: 'muted full' }, 'Lower assistance means you are lifting more of your own body weight.'));
  drawChart(rows);
  $('historyRows').replaceChildren(...[...rows].reverse().slice(0, 60).map(r => h('li', null,
    h('span', { class: 'e-date' }, fmtDate(r.date)),
    h('strong', null, fmtKg(r.value) + ' kg'),
    body ? h('button', { type: 'button', class: 'icon-btn sm', 'aria-label': 'Delete weigh-in on ' + fmtDate(r.date), html: ICON.x, onclick: () => { if (confirm('Delete the weigh-in on ' + fmtDate(r.date) + '?')) { delete state.bodyWeights[r.date]; save(); renderProgress(); } } }) : h('span', { class: 'e-status' + (r.done ? ' ok' : '') }, r.done ? 'Done' : 'Logged'))));
}
function drawChart(rows) {
  const W = 340, H = 170, L = 40, R = 12, T = 14, B = 26;
  let min = Math.min(...rows.map(r => r.value)), max = Math.max(...rows.map(r => r.value));
  if (min === max) { min -= 1; max += 1; }
  const p = (max - min) * 0.12; min -= p; max += p;
  const x = i => rows.length === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (rows.length - 1);
  const y = v => T + (max - v) * (H - T - B) / (max - min);
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Trend from ' + fmtKg(rows[0].value) + ' to ' + fmtKg(rows.at(-1).value) + ' kilograms over ' + rows.length + ' entries' });
  const defs = svgEl('defs'); const grad = svgEl('linearGradient', { id: 'chartFill', x1: '0', y1: '0', x2: '0', y2: '1' });
  grad.append(svgEl('stop', { offset: '0', class: 'c-stop1' }), svgEl('stop', { offset: '1', class: 'c-stop2' })); defs.append(grad); svg.append(defs);
  for (const v of [max - p, (max + min) / 2, min + p]) {
    svg.append(svgEl('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'c-grid' }));
    const t = svgEl('text', { x: L - 6, y: y(v) + 4, class: 'c-label', 'text-anchor': 'end' }); t.textContent = fmtKg(Math.round(v * 10) / 10); svg.append(t);
  }
  const pts = rows.map((r, i) => [x(i), y(r.value)]);
  if (pts.length > 1) svg.append(svgEl('path', { d: 'M' + pts.map(q => q.join(',')).join(' L') + ` L${pts.at(-1)[0]},${H - B} L${pts[0][0]},${H - B} Z`, class: 'c-area' }));
  svg.append(svgEl('polyline', { points: pts.map(q => q.join(',')).join(' '), class: 'c-line' }));
  pts.forEach((q, i) => svg.append(svgEl('circle', { cx: q[0], cy: q[1], r: i === pts.length - 1 ? 4.5 : 3, class: i === pts.length - 1 ? 'c-dot last' : 'c-dot' })));
  const d0 = svgEl('text', { x: L, y: H - 6, class: 'c-label', 'text-anchor': 'start' }); d0.textContent = fmtShort(new Date(rows[0].date + 'T12:00:00'));
  const d1 = svgEl('text', { x: W - R, y: H - 6, class: 'c-label', 'text-anchor': 'end' }); d1.textContent = fmtShort(new Date(rows.at(-1).date + 'T12:00:00'));
  svg.append(d0); if (rows.length > 1) svg.append(d1);
  $('historyChart').replaceChildren(svg);
}
$('historyExercise').addEventListener('change', renderHistory);
$('bodyDate').addEventListener('change', () => { $('bodyWeight').value = state.bodyWeights?.[$('bodyDate').value] ?? ''; });
$('bodyForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const d = $('bodyDate').value, v = Number($('bodyWeight').value);
  if (!ISO_RE.test(d) || !Number.isFinite(v) || v <= 0) return;
  state.bodyWeights ||= {}; state.bodyWeights[d] = v; save();
  $('historyExercise').value = 'body';
  renderProgress();
  toast('Weight saved: ' + fmtKg(v) + ' kg');
});
$('exportLog').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: 'sixpack-backup-' + iso(new Date()) + '.json' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Backup downloaded');
});
$('importLog').addEventListener('change', async ev => {
  const file = ev.target.files[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('bad');
    if (!confirm('Replace everything logged in this browser with this backup?')) return;
    state = data; loadExercises(); keepOriginalRoutine(); addPhase2(); refreshPhase2(); mode = initialMode(); beginner = mode === 'beginner'; save();
    toast(state.originalNotice ? 'Backup imported. ' + (typeof state.originalNotice === 'string' ? state.originalNotice : 'Your original routine is now My own plan') : 'Backup imported'); delete state.originalNotice; save(); route(true);
  } catch { alert('Could not read that backup file.'); }
  finally { ev.target.value = ''; }
});

/* ---------- Library view ---------- */
function renderLibrary() {
  const present = new Set(Object.values(E).map(e => e.group));
  $('filters').replaceChildren(...GROUP_ORDER.filter(g => g === 'All' || present.has(g)).map(g => h('button', { type: 'button', class: 'filter' + (g === libFilter ? ' on' : ''), 'aria-pressed': String(g === libFilter), onclick: () => { libFilter = g; renderLibrary(); } }, g)));
  const q = $('search').value.trim().toLowerCase();
  const items = Object.entries(E).filter(([, e]) => (libFilter === 'All' || e.group === libFilter) && [e.name, e.muscle, e.target, e.cue, e.group].join(' ').toLowerCase().includes(q));
  $('libraryGrid').replaceChildren(...items.map(([id, e]) => h('button', { type: 'button', class: 'tile', onclick: () => openDetail(id) },
    exImg(id, 'tile-img'),
    h('span', { class: 'tile-body' }, h('span', { class: 'tile-group' }, e.muscle), h('strong', null, e.name), h('span', { class: 'tile-cue' }, e.cue)))));
  $('libraryEmpty').hidden = items.length > 0;
}
$('search').addEventListener('input', renderLibrary);

/* ---------- Guide view ---------- */
function renderGuide() {
  const t = todayIndex(), custom = mode === 'custom';
  const cols = mode === 'own' ? [[ownName(), 'own']] : custom ? [['Built plan', 'custom']] : [['Beginner', 'beginner'], ['Full plan', 'full']];
  $('schedule').replaceChildren(
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Day'), cols.map(([l]) => h('th', { scope: 'col' }, l)))),
    h('tbody', null, DAYS.map((d, i) => h('tr', { class: i === t ? 'is-today' : '' }, h('th', { scope: 'row' }, SHORT[i]),
      cols.map(([, m]) => { const s = baseSession(i, m); return h('td', { class: s.light ? 'light' : '' }, s.title); })))));
  if (custom) {
    const p = state.plan;
    $('profileTitle').textContent = 'Your plan';
    $('profileTags').replaceChildren(...[GOAL_LABEL[p.goal], p.days.map(d => SHORT[d]).join(', '), p.minutes + ' min', LEVEL_LABEL[p.level], ABS_LABEL[p.abs], 'Machines only', ...(p.focus || []).map(f => 'Extra ' + f)].map(x => h('li', null, x)));
    $('profileGoal').replaceChildren(h('strong', null, 'Split: '), SPLIT_NAME[p.days.length] + '. Change anything with the button below, or from the plan chip on Today.');
    $('guideBuild').textContent = 'Change my plan';
  } else if (mode === 'own') {
    const o = ownFor(0);
    $('profileTitle').textContent = ownName();
    $('profileTags').replaceChildren(...['Saved ' + fmtShort(new Date((o.saved || iso(new Date())) + 'T12:00:00')), ownTrainingDays(o) + ' training days', o.days.filter(d => d.items.some(x => E[x.id]?.kind === 'abs')).length + ' days with abs', 'Machines only'].map(x => h('li', null, x)));
    $('profileGoal').replaceChildren(h('strong', null, 'Your week, your way. '), 'Add exercises on Today with “Add to My own plan”, or use Reorder and ✕ to take one out.');
    $('guideBuild').textContent = 'Build a plan for me instead';
  } else $('guideBuild').textContent = 'Build a plan for me';
  const bw = bodyRows().at(-1)?.value;
  if (bw) $('proteinTarget').textContent = 'roughly ' + Math.round(bw * 1.6 / 5) * 5 + ' g at your ' + fmtKg(bw) + ' kg';
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---------- Routing ---------- */
const VIEWS = ['today', 'progress', 'library', 'guide'];
const TITLES = { today: 'Today', progress: 'Progress', library: 'Machines', guide: 'Guide' };
function route(force) {
  let v = location.hash.replace('#', '');
  v = { plan: 'today', tracker: 'progress', exercises: 'library' }[v] || v;
  if (!VIEWS.includes(v)) v = 'today';
  const changed = v !== view; view = v;
  for (const name of VIEWS) $('view-' + name).hidden = name !== v;
  for (const a of document.querySelectorAll('.tabs a')) { if (a.dataset.view === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  document.title = TITLES[v] + ' · Project Six-Pack';
  if (v === 'today') renderToday(); else if (v === 'progress') renderProgress(); else if (v === 'library') renderLibrary(); else renderGuide();
  if (changed && !force) window.scrollTo({ top: 0 });
}
window.addEventListener('hashchange', () => route());

/* ---------- Today controls ---------- */
$('prevWeek').addEventListener('click', () => { week = iso(addDays(week, -7)); reorder = false; renderToday(); });
$('nextWeek').addEventListener('click', () => { week = iso(addDays(week, 7)); reorder = false; renderToday(); });
$('jumpToday').addEventListener('click', () => { week = mondayOf(); selected = todayIndex(); reorder = false; renderToday(); });
const setMode = m => {
  closeSheet($('modeSheet'));
  if (m === mode) return;
  mode = m; beginner = m === 'beginner'; state.mode = m;
  if (m !== 'custom') state.beginner = beginner;
  save(); reorder = false; route(true);
  toast(m === 'own' ? 'Using ' + ownName() : m === 'custom' ? 'Using your built plan: ' + state.plan.days.length + ' training days' : m === 'beginner' ? 'Beginner: 2 sets, 3 lifting days' : 'Full plan: 3 sets, 6 training days');
};
$('modeBtn').addEventListener('click', () => { paintMode(); openSheet($('modeSheet')); });
$('modeBeginner').addEventListener('click', () => setMode('beginner'));
$('modeFull').addEventListener('click', () => setMode('full'));
$('modeCustom').addEventListener('click', () => { if (validPlan(state.plan)) setMode('custom'); else { closeSheet($('modeSheet')); openBuilder(); } });
$('editPlan').addEventListener('click', () => { closeSheet($('modeSheet')); openBuilder(); });
function setPhase(p) {
  if (currentPhase() !== p) { usePhase(p); save(); if (mode === 'own') { closeSheet($('modeSheet')); reorder = false; route(true); toast('Using ' + ownName()); return; } }
  setMode('own');
}
function saveOwnPlan() {
  if (validOwn(state.ownPlan) && mode !== 'own' && !confirm('Replace your saved ' + ownName(1) + ' with the week as it is set up now?')) return;
  state.ownPlan = snapshotOwnPlan(); state.planIntroSeen = true;
  if (currentPhase() === 2) usePhase(1);
  if (mode === 'own') { save(); route(true); } else setMode('own');
  closeSheet($('modeSheet'));
  toast('Saved as My own plan: ' + ownTrainingDays(state.ownPlan) + ' training days');
  try { navigator.storage?.persist?.(); } catch { /* optional */ }
}
$('modeOwn').addEventListener('click', () => { if (validOwn(state.ownPlan)) setPhase(1); else saveOwnPlan(); });
$('modeOwn2').addEventListener('click', () => setPhase(2));
$('saveOwn').addEventListener('click', saveOwnPlan);
$('introOwn').addEventListener('click', saveOwnPlan);
$('introBuild').addEventListener('click', () => openBuilder());
$('introSkip').addEventListener('click', () => { state.planIntroSeen = true; save(); $('planIntro').hidden = true; });
$('guideBuild').addEventListener('click', () => openBuilder());

/* ---------- Plan builder ---------- */
$('dayOpts').replaceChildren(...SHORT.map((d, i) => h('label', { class: 'opt day-opt' }, h('input', { type: 'checkbox', name: 'days', value: String(i) }), h('span', null, d))));
function readPlanForm() {
  const f = $('planForm'), fd = new FormData(f);
  return {
    goal: fd.get('goal') || 'both', days: fd.getAll('days').map(Number).sort((a, b) => a - b), minutes: Number(fd.get('minutes')) || 60,
    level: fd.get('level') || 'new', abs: fd.get('abs') || '3', focus: fd.getAll('focus'), cardio: fd.get('cardio') || 'some',
    restWalk: f.elements.restWalk.checked, recovery: f.elements.recovery.checked
  };
}
function fillPlanForm(p) {
  const f = $('planForm');
  for (const name of ['goal', 'minutes', 'level', 'abs', 'cardio']) for (const el of f.querySelectorAll('input[name="' + name + '"]')) el.checked = el.value === String(p[name]);
  for (const el of f.querySelectorAll('input[name="days"]')) el.checked = p.days.includes(Number(el.value));
  for (const el of f.querySelectorAll('input[name="focus"]')) el.checked = (p.focus || []).includes(el.value);
  f.elements.restWalk.checked = !!p.restWalk; f.elements.recovery.checked = !!p.recovery;
}
function previewPlan() {
  const p = readPlanForm(), n = p.days.length, f = $('planForm');
  for (const el of f.querySelectorAll('input[name="days"]')) el.disabled = !el.checked && n >= 6;
  $('daysHint').textContent = n === 0 ? 'Pick at least one day.' : n >= 6 ? 'Six days is the maximum. Keep at least one rest day.' : n + (n === 1 ? ' day' : ' days') + ' · ' + SPLIT_NAME[n] + (n === 3 || n === 4 ? ' · a great choice for most people' : n <= 2 ? ' · good to start, aim for 3 later' : '');
  $('levelHint').textContent = { new: '2 sets per exercise while you learn the machines.', some: '3 sets per exercise.', exp: '3–4 sets, 4 on the big machines.' }[p.level];
  $('absHint').textContent = p.abs === 'daily' ? 'Fine if you keep it short. Rest days get a light ab block.' : p.abs === '2' ? 'Enough to keep them strong. Belly fat comes off through food and cardio.' : '3–4 times a week is the sweet spot for abs.';
  $('cardioHint').textContent = { little: '5 min easy cool-down.', some: '10–15 min steady cardio after lifting.', lots: '15–20 min after lifting, great for fat loss.' }[p.cardio];
  const ok = validPlan(p);
  f.querySelector('[type=submit]').disabled = !ok;
  $('previewSummary').textContent = ok ? planSummary(p) : '';
  $('planPreview').replaceChildren(...(ok ? DAYS.map((d, i) => {
    const s = customSession(i, p), mins = s.items.reduce((a, x) => a + x[2], 0);
    return h('li', { class: s.light ? 'light' : '' }, h('span', { class: 'pv-day' }, SHORT[i]), h('span', { class: 'pv-title' }, s.title), h('span', { class: 'pv-min' }, s.items.length ? '~' + mins + ' min' : ''));
  }) : []));
}
function openBuilder() {
  const start = validPlan(state.plan) ? state.plan : { ...PLAN_DEFAULT, level: mode === 'full' ? 'some' : 'new' };
  fillPlanForm(start); previewPlan(); openSheet($('planSheet'));
}
$('planForm').addEventListener('change', previewPlan);
$('planForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const p = readPlanForm(); if (!validPlan(p)) return;
  state.plan = p; state.planIntroSeen = true;
  closeSheet($('planSheet'));
  if (mode === 'custom') { save(); route(true); toast('Plan updated'); } else setMode('custom');
  try { navigator.storage?.persist?.(); } catch { /* optional */ }
});
$('toggleOrder').addEventListener('click', () => { reorder = !reorder; renderToday(); });
$('resetOrder').addEventListener('click', () => { delete state[session().orderKey]; save(); renderToday(); toast('Default order restored'); });
$('reset').addEventListener('click', () => {
  const log = state[logKey(week, selected)];
  if (!log || !Object.values(log).some(r => r?.done || Number(r?.sets) > 0)) { toast('Nothing checked off yet'); return; }
  if (!confirm('Clear the sets and checkmarks for ' + DAYS[selected] + '? Logged weights stay.')) return;
  for (const r of Object.values(log)) if (r && typeof r === 'object') { r.done = false; delete r.sets; }
  save(); finishRest(false); renderToday();
});

/* Always open on Today, on today's date: on every start, on a new day, and when the app comes back after a while */
function goToday() {
  const m = mondayOf(), t = todayIndex();
  if (view === 'today' && week === m && selected === t) return;
  week = m; selected = t; reorder = false;
  if (location.hash && location.hash !== '#today') window.history.replaceState(null, '', location.pathname + location.search);
  route(true); window.scrollTo({ top: 0 });
}
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { hiddenAt = Date.now(); return; }
  const m = mondayOf(), t = todayIndex();
  if (m !== lastMonday || t !== lastToday || (hiddenAt && Date.now() - hiddenAt > 20 * 60000)) goToday();
  lastMonday = m; lastToday = t; hiddenAt = 0; paintGym();
  if (restTimer) { tickRest(); if (restTimer) keepAwake(true); }
});

window.addEventListener('pageshow', e => { if (e.persisted) goToday(); });

if (location.hash && !['#today', '#plan'].includes(location.hash)) window.history.replaceState(null, '', location.pathname + location.search);
route(true);
if (state.originalNotice) { const msg = typeof state.originalNotice === 'string' ? state.originalNotice : 'Your original routine is now My own plan'; delete state.originalNotice; save(); setTimeout(() => toast(msg), 500); }

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* offline cache is optional */ }));
}
})();
