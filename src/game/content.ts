import { childrenTaken, civilianDeaths, deathDelta, detained } from "./casualty";
import { ageOn, longDate, phaseOf, unit, weekday, type Phase } from "./dates";
import { HOUSE, type Card, type Choice, type Effect, type GameState, type Special } from "./types";

export const PHASE_FACT: Record<Phase, string> = {
  uprising:
    "Armed men are taking buildings in Donetsk. On 7 April they proclaim a 'Donetsk People's Republic' from the regional administration. The SBU offices in Donetsk and Luhansk have been stormed and the armouries opened. By the middle of April, Sloviansk and Kramatorsk are in open fighting under Igor Girkin, a Russian officer. Kyiv calls it an anti-terrorist operation. Moscow denies it is running the seizures and keeps a large force on the border.",
  hot:
    "Since the battle for Donetsk airport on 26 May, the city has been a rear and a target at once. Residential districts are shelled. The UN records civilians killed by both the armed groups and Ukrainian forces. Trains still run, some days. Mariupol is back under Ukrainian control after 13 June. On 17 July, Malaysia Airlines flight MH17 is shot down over the oblast. In August, Russian regular troops intervene; Ilovaisk is the proof people in this kitchen will argue about for years.",
  winter:
    "The first Minsk protocol was signed on 5 September 2014. The shelling did not stop. January and February 2015 are among the worst weeks for Donetsk itself: districts hit at night, the airport ruins changing hands, Debaltseve encircled. A second Minsk deal is signed on 12 February. People come up from basements and do not trust the quiet.",
  occupation:
    "The line of contact hardens into a border you cannot see from this window. Pensions and Ukrainian documents start to require a crossing and a queue. The ruble pushes the hryvnia out of the shops. In April 2019 a decree in Moscow offers Russian passports on a simplified line. Schools teach the armed groups' version of the war. The killing slows. It does not stop: mines, shelling, and detentions continue on both sides of the line.",
  closed:
    "From March 2020 the crossing points are shut for long stretches, first for quarantine. The war is quieter and not over. The UN's yearly civilian toll for the whole Donbas falls to a few dozen, which is not the same thing as peace. You can hear the front on some nights and mistake it for a truck.",
  invasion:
    "On 24 February 2022 Russia begins the full-scale invasion. Donetsk is already occupied, so the morning is not a surprise takeover. It is mobilization, a harder filtration system on the roads east, and the start of a policy of taking children to Russia and to Russian-controlled camps. Mariupol, in this same oblast, is being destroyed. The death count in the corner switches: it is no longer only the Donbas war.",
  held:
    "The front has moved west. Donetsk remains under occupation. Men are still taken for the units. The Ukrainian register of deported and forcibly transferred children keeps growing; the figure in this flat is a curve through that incomplete list, not a daily census. Shelling still reaches the city. Leaving west means crossing a battlefield. Leaving east means a filtration point.",
};

const ON_DATE: Record<string, (s: GameState) => Card> = {
  "2014-04-06": (s) =>
    card(
      s,
      "h-0406",
      "What the radio has, before the shops open",
      "The regional administration",
      `It is Sunday. Crowds in Donetsk have seized the oblast administration building. They have not, this morning, said one clear demand. By tomorrow the men inside will proclaim a republic. The school where you keep the library has not called. Sofia is on the kitchen chair in a sweater she has outgrown, eating the heel of yesterday's bread.\n\n${HOUSE.husband} is in Dnipro. He left in March for a wiring contract and said he would send for you when he had a bed. The phone still has a charge.`,
      "Contemporary reporting on the seizure of the Donetsk Oblast State Administration, 6 April 2014.",
      [
        choice("stay", "Stay inside with her", "The day does not get braver. It gets longer.", fx({ hours: 1, dChildFear: -4, log: "You stayed in. The radio stayed on." })),
        choice("school", "Walk to the school", "Two hours. She stays with Tetiana upstairs.", fx({ hours: 3, dFatigue: 8, dChildFear: 10, banner: "The school is locked. A colleague smoking by the bins says: don't bring her tomorrow. You don't know if she means the children or the library.", log: "The school was locked." })),
        choice("square", "Go toward the square", "You can be hurt. She will be alone until you are back.", {
          ...fx({ hours: 4, dFatigue: 16, dChildFear: 22, dMarked: 6, dHealth: -4, banner: "You get as far as the crowd and no further. A man with a bat asks which building you sleep in. You give a building that is not this one. You are not sure he believes you. Your shoulder will be purple tomorrow.", log: "You went toward the square and came back." }),
          pFail: { p: 0.08, salt: "square", fail: fx({ ending: "detained", log: "They did not let you leave the square." }) },
        }),
      ],
    ),
  "2014-04-07": (s) =>
    card(
      s,
      "h-0407",
      "Before dawn they were already inside the SBU",
      "Someone in the stairwell",
      `Around half past three this morning, armed men took the SBU building in Donetsk and the one in Luhansk. They emptied an armoury. Today the occupation of the regional administration becomes a declaration: a 'Donetsk People's Republic,' and a demand for a referendum.\n\nJust after seven, a knock. Not Tetiana's knock. A palm, flat, twice. Sofia has gone very quiet, which is new.\n\n«Мама, кто там?»\nMama, who is there?`,
      "Seizure of the SBU buildings and the DPR declaration, 7 April 2014.",
      [
        choice("door-shut", "Don't open. Don't answer.", "They may mark the flat as hostile. They may just go.", {
          ...fx({ dMarked: 8, dChildFear: 6, log: "You did not open the door.", banner: "Boots on the landing. A laugh. They try the handle once. Then the next floor." }),
          pFail: { p: 0.12, salt: "door7", fail: fx({ dMarked: 14, set: { searchTomorrow: true }, banner: "They kick the bottom of the door and say they'll be back with someone who has a list. They do not come in. Today.", log: "They promised to come back." }) },
        }),
        choice("talk", "Talk through the door. Sofia in the bathroom.", "You do not show her.", fx({ dMarked: 2, dChildFear: 8, hours: 0.4, log: "You spoke through the door.", banner: "You say you are alone, a librarian, husband working. They want the name of the man upstairs who had a Ukrainian flag sticker on his car in March. You say you don't know his name. It is almost true. They leave." })),
        choice("open", "Open the door", "They will see her.", {
          ...fx({ dMarked: 10, dChildFear: 18, hours: 0.6, dUah: -400, log: "You opened the door.", banner: "Three men. One is from the district; you have seen him buy beer. They look at Sofia too long and call it a census. They take the cash in the jar by the phone 'for the boys at the barricade.' They do not take her. The jar had four hundred hryvnia." }),
          pFail: { p: 0.1, salt: "open7", fail: fx({ ending: "detained", log: "They took you with them." }) },
        }),
      ],
    ),
  "2014-04-12": (s) =>
    card(
      s,
      "h-0412",
      "Sloviansk",
      "Andriy on the phone",
      `The phone rings while you are boiling the kettle. ${HOUSE.husband}'s voice is thin. Armed men under Girkin have taken Sloviansk and Kramatorsk: police stations, the roads. He says the highway is no longer a highway. He says stay. He says he will come himself if it gets worse, which is not the same as sending for you.\n\nSofia wants the phone. She thinks it is a toy that sometimes contains her father.`,
      "Start of the fighting in Sloviansk and Kramatorsk, 12 April 2014.",
      [
        choice("stay-a", "Tell him to stay in Dnipro", "You keep the dangerous road on your side of the family.", fx({ dPhone: -12, dChildFear: 4, log: "You told Andriy to stay in Dnipro.", banner: "He is quiet, then he says put her on. She says hello as if the country were the same size as yesterday. The call eats the battery." })),
        choice("come", "Tell him to come and get you", "He may try. The road is already a war.", {
          ...fx({ dPhone: -12, log: "You asked Andriy to come.", banner: "He says he will try on Thursday. Thursday becomes a silence. You will not know, for a while, if that is the road or the phone." }),
          pFail: { p: 0.15, salt: "andriy", fail: fx({ banner: "A text arrives at dusk from his boss's number: he turned around at a checkpoint outside Pokrovsk. They took the car battery and let him walk back to a bus. He is alive. He is not here.", log: "Andriy turned around." }) },
        }),
        choice("nothing", "Ask for money and don't talk about leaving", fx({ dPhone: -12, dUah: 800, log: "Andriy sent money.", banner: "He wires what he can. Eight hundred hryvnia will reach the bank tomorrow if the bank is open. You tell Sofia he is busy. She is four. She knows busy is a kind of absence." })),
      ],
    ),
  "2014-04-28": (s) =>
    card(
      s,
      "h-0428",
      "A unity march walked into a beating",
      "Your colleague, Hanna",
      `In the afternoon a pro-unity rally in Donetsk is attacked. People are beaten. Some are taken. Hanna, who shelves with you, phones from a stairwell that isn't hers. She got out. She says they took a boy she had been standing next to. She asks to come to your kitchen until the trams feel ordinary.\n\nLetting her in is a fact the landing can hear.`,
      "Attack on a pro-unity rally in Donetsk, 28 April 2014.",
      [
        choice("hide-h", "Bring her up the back way", "If they are looking, your door is now a door.", fx({ hours: 2, dMarked: 12, dFood: -1, dChildFear: 6, log: "Hanna hid in the kitchen.", banner: "She sleeps two hours sitting up, then leaves at dusk by the courtyards. She puts a child's book on the table without explaining. Sofia will not let it go." })),
        choice("no-h", "Tell her to go to the station", "You keep the flat unmarked. You keep her in the street.", fx({ dChildFear: 2, log: "You told Hanna to go to the station.", banner: "She says she understands. You will not know if that is true, because she does not call again this month. The kettle boils over." })),
        choice("walk-h", "Go out and walk her to a bus", "You are two women and a reason for a patrol to stop.", {
          ...fx({ hours: 2, dFatigue: 10, dMarked: 6, dChildFear: 12, log: "You walked Hanna to a bus.", banner: "A bus is still running toward the west side. You put her on it. A man writes something in a notebook and does not stop you. Sofia is furious that you left, and then falls asleep on Tetiana's coat." }),
          pFail: { p: 0.14, salt: "hanna", fail: fx({ ending: "detained", dHealth: -10, log: "The patrol did not let you walk back." }) },
        }),
      ],
    ),
  "2014-05-11": (s) =>
    card(
      s,
      "h-0511",
      "The referendum is not a referendum",
      "Ballot",
      `Today the armed groups hold a vote on 'self-rule.' There are no voter lists you would recognize, no neutral count, no observers who can follow a ballot from a box to a number. They will announce an overwhelming yes. Kyiv, the OSCE, and the governments that still answer your husband's phone will not recognize it.\n\nA polling place has been set in a school two streets over. People are going because everyone is going, and because not going is a kind of speech.`,
      "The 11 May 2014 'referendum' in Donetsk, unrecognized and unverified.",
      [
        choice("home11", "Keep Sofia away from the windows", fx({ hours: 2, dChildFear: 4, dMarked: 5, log: "You did not go to the referendum.", banner: "By evening the loudspeakers are already celebrating a result. Tetiana comes down and says her brother went, not because he believes it, because his shift boss was standing at the door. She asks if you have flour. You do not." })),
        choice("vote11", "Go, and be seen going", "It marks you as obedient. That is useful and it is a stain.", fx({ hours: 3, dMarked: -8, dFatigue: 8, dChildFear: 8, log: "You were seen at the ballot.", banner: "You take a paper and put it in a box. Nobody checks a register. A woman you know from the library nods at you as if you have agreed to something. You have not. You were seen. In this month, seen is a currency." })),
        choice("leave11", "Try the bus west today instead", "Leaving on a day they are counting heads is conspicuous.", {
          ...fx({ next: "route-road-1", route: "road", log: "You tried to leave on referendum day." }),
          pFail: { p: 0.2, salt: "may11", fail: fx({ ending: "detained", banner: "They are checking the bus stop. A man with the strip of cloth on his arm takes you out of the queue because you will not say you voted." }) },
        }),
      ],
    ),
  "2014-05-26": (s) =>
    card(
      s,
      "h-0526",
      "Aircraft over the airport",
      "Two walls",
      `A little after one, the airport turns into a battle. Armed groups have taken the terminal. Ukrainian aircraft and paratroopers come for it. You can hear it from Kalininskyi: not nearby, not ignorable. The old instruction, passed from kitchen to kitchen, is two walls between you and the outside. The bathroom and the hall are that. The balcony is the opposite of that.\n\nSofia wants to see the plane. She thinks planes are how fathers return.`,
      "First battle of Donetsk airport, 26 May 2014. The city mortuary received dozens of dead.",
      [
        choice("walls", "Bathroom. Hall. Away from the glass.", fx({ hours: 5, dChildFear: 8, dHunger: 10, dThirst: 8, dChildHunger: 10, log: "You kept her between two walls.", banner: "You sit on the bathroom floor with the taps as a landmark. She sleeps against your leg and wakes every time the glass buzzes. By evening the radio is a quarrel about who holds the runway. The mortuary, you will hear later, is full. You do not take her onto the balcony." })),
        choice("window", "Just the kitchen window. Not the balcony.", "Glass is not a wall.", {
          ...fx({ hours: 2, dChildFear: 16, set: { cracked: true }, log: "A blast cracked the kitchen window.", banner: "A concussion you feel in your teeth. The kitchen window becomes a white star. Nobody is cut. Sofia stops asking about planes." }),
          pFail: { p: 0.06, salt: "win", fail: fx({ ending: "death-shell" }) },
        }),
        choice("balc", "Step out. You need to know where it is.", "This is how people lose the thread of a family.", {
          ...fx({ hours: 0.4, dHealth: -18, dChildFear: 20, set: { cracked: true }, log: "You went onto the balcony during the airport battle.", banner: "You are outside for less than a minute. A shard from the next entrance, or from your own frame, opens your arm. You get back in. She is screaming the way children do when a parent bleeds, which is the same scream as hunger, only older." }),
          pFail: { p: 0.22, salt: "bal", fail: fx({ ending: "death-shell" }) },
        }),
      ],
    ),
  "2014-06-13": (s) =>
    card(
      s,
      "h-0613",
      "Mariupol is in Ukrainian hands again",
      "A car, tonight",
      `Ukrainian forces have retaken Mariupol. It is not a safe city. It is a direction that exists again. Tetiana's cousin has a car and two empty seats if you go tonight, south and then along the edge of the fighting. He will not wait until morning. Sofia's birth certificate is ${s.flags.birthCert ? "in the dresser, or in the bag if you packed it" : "not in your hands"}.\n\nThe cousin smokes in the courtyard with the headlights off.`,
      "Ukrainian forces retook Mariupol in mid-June 2014.",
      [
        choice("car-yes", "Wake her and go south", "Night road. Two seats. No rehearsal.", fx({ next: "route-mari-1", route: "mariupol", log: "You got in the cousin's car." })),
        choice("car-no", "Stay. The road is a rumor.", fx({ dChildFear: -2, log: "You refused the car.", banner: "You tell him no through the intercom so you don't have to see his face. He says he understands, which means he thinks you are choosing a side. You are choosing a night you know how to survive." })),
        choice("car-morrow", "Ask him to come back in two days", fx({ log: "You asked the cousin to wait.", banner: "He says two days is a different war. He is right, and he leaves. You write his number on the back of a receipt. The receipt goes through the wash in August. You will remember the number wrong." })),
      ],
    ),
  "2014-07-17": (s) =>
    card(
      s,
      "h-0717",
      "A passenger plane falls out of the oblast sky",
      "MH17",
      `In the afternoon Malaysia Airlines flight MH17, Amsterdam to Kuala Lumpur, is shot down over Donetsk oblast, near Hrabove. All 298 people on board are killed. Eighty of them are children. The missile is fired from territory held by the armed groups, with a system brought from Russia. You will hear a dozen versions before the week is out. The version that will hold in a Dutch court is the one with the missile.\n\nThe death count in the corner jumps by those 298 today. They are not 'kidnapped children.' They were killed. The other counter stays off. That record has not started.\n\nSofia hears the word children on the radio and goes still, the way she does when a story might be about her.`,
      "MH17 shot down on 17 July 2014. 298 dead, 80 of them children. Dutch court: a Russian-supplied Buk, fired from armed-group territory.",
      [
        choice("truth", "Tell her a plane fell, and people died, and she is in the kitchen.", fx({ dChildFear: 12, set: { toldTruth: true }, dPhone: -8, log: "You told Sofia the truth you had.", banner: "You use small words. Plane. Ground. Not us. She asks if the children were bad. You say no so fast you scare her with your speed. She nods as if a rule has been confirmed. She is four and a half." })),
        choice("lie", "Turn the radio off. Say it was thunder.", fx({ dChildFear: 4, dFilth: 0, log: "You told her it was thunder.", banner: "The radio goes to a click. The sky does not. She believes you for an hour. Tetiana will use the other word in the stairwell tomorrow, and you will have to decide whether to be angry at Tetiana." })),
        choice("call-a", "Phone Andriy and let her hear a living voice", fx({ dPhone: -20, dChildFear: -6, log: "Sofia heard Andriy's voice.", banner: "He answers. He is crying, which you have not heard, and he pretends it is the wind on the site. He tells her the story of a dog on his street. None of you mention the plane. It is the kindest useless thing any of you do this year." })),
      ],
    ),
  "2014-08-24": (s) =>
    card(
      s,
      "h-0824",
      "Independence Day, under a different flag",
      "A drawing",
      `Ukraine's independence day. In this district the day is not celebrated out loud. Sofia has used the blue pencil and the yellow pencil because they were the longest ones in the tin. She has made a flag without knowing the weight of it, and she has put it on the fridge with Tetiana's magnet.\n\nA knock would make this a different kind of problem. There is no knock yet. There is a drawing.`,
      "24 August 2014. Ukrainian Independence Day fell in the middle of the hottest fighting.",
      [
        choice("fridge", "Leave it up", "The kitchen tells the truth. The landing might hear it.", fx({ set: { drawing: "fridge" }, dMarked: 8, dChildFear: -8, log: "The drawing stayed on the fridge.", banner: "She is proud in the specific way of a person who has been taken seriously. You move the table so the drawing is not opposite the door. This is the compromise of a coward and a mother, which is to say it is a plan." })),
        choice("hide", "Take it down. Tell her it is for the drawer.", fx({ set: { drawing: "hidden" }, dChildFear: 8, log: "You hid the drawing.", banner: "She asks if it was ugly. You say it was beautiful and not for the fridge, and she can hear the crack between those sentences. The drawing goes under the birth certificate. Two things you are not ready to show." })),
        choice("burn", "Burn it in the sink", "She will remember the sink.", fx({ set: { drawing: "burned" }, dChildFear: 16, dMarked: -2, log: "You burned the drawing.", banner: "The paper takes a second to catch and then it is nothing. She does not cry. That is worse. She puts the blue pencil back in the tin in the wrong place, which is her version of a slammed door." })),
      ],
    ),
  "2014-09-05": (s) =>
    card(
      s,
      "h-0905",
      "Minsk",
      "A paper quiet",
      `In Minsk, Ukraine, Russia, and the OSCE sign a protocol with representatives of the armed groups. A ceasefire, an exchange, a line. In the kitchen it arrives as a sentence on the radio and a slight slackening in your shoulders you do not approve of. People who left in August start to phone about coming back for the winter coats they abandoned.\n\nThe road west is less impossible this week than it was in August. It is not safe. Nothing in the protocol sews glass back into a window.`,
      "Minsk Protocol, 5 September 2014.",
      [
        choice("go-minsk", "Use the lull. Try the road west.", fx({ next: "route-road-1", route: "road", log: "You tried to leave in the Minsk lull." })),
        choice("stay-minsk", "Stay the winter. See if the paper holds.", fx({ dChildFear: -4, log: "You stayed after Minsk.", banner: "You wash her hair for the first time in four days, because a ceasefire feels like a reason to use the water. The taps run brown, then clear. She sings. You do not recognize the song. It is the advertisement from before." })),
        choice("phone-minsk", "Tell Andriy to come now, during this", fx({ dPhone: -15, log: "You told Andriy the lull was the moment.", banner: "He says he can get to Pokrovsk and no further, and you can come to him. That is another way of saying the lull is a corridor with your name missing from it. You tell him you will think. Thinking is how the week closes." })),
      ],
    ),
  "2015-01-22": (s) =>
    card(
      s,
      "h-0115",
      "January does not care what was signed",
      "The corridor at night",
      `Minsk did not hold. Donetsk is being hit hard this month: residential blocks, not only the airport ruin. Tonight the booms walk closer across the districts. The heating in your entrance is sulking. The rule is the same as in May. Two walls. Coats. Water in a bottle. Sofia's boots on, even in the hall, because you may have to go down to the basement of the building if the pitch changes.\n\nShe is five in twelve days. She negotiates as if that matters to artillery.`,
      "Heavy shelling of Donetsk residential districts, January 2015, in the weeks before Debaltseve and Minsk II.",
      [
        choice("hall-night", "Hall. Coats. No heroics.", fx({ hours: 6, dChildFear: 10, dHunger: 8, dThirst: 10, set: { warmKitchen: false }, log: "You spent the night in the hall.", banner: "You doze in shifts you invented. Nothing comes through the wall. In the morning the courtyard has a new absence where a shed was. The shed was not a person. You still count it, privately, which is how a person starts to fray." })),
        choice("basement", "Take her down to the building basement", "Safer from shells. Not safer from people.", {
          ...fx({ hours: 7, dFilth: 10, dChildFear: 6, dHygiene: 8, log: "You went to the basement.", banner: "Half the entrance is already there. Somebody has a primus. Somebody is drunk and loud about politics until a woman tells him she will kill him herself if he draws a patrol. You believe her. Sofia sleeps under a coat that is not yours and wakes up kind." }),
          pFail: { p: 0.08, salt: "base", fail: fx({ dMarked: 10, banner: "A man in the basement asks why you never put a ribbon on the door. You say you have a child and no ribbons. He remembers your floor.", log: "You were noticed in the basement." }) },
        }),
        choice("stay-bed", "Keep her in her own bed. Moving scares her more.", "The bed is against an outside wall.", {
          ...fx({ hours: 6, dChildFear: 4, log: "You left her in her bed.", banner: "The night is loud and the bed holds. You sit on the floor beside it so your body is between her and the window. In the morning you cannot feel your feet, which is a cheap price, and you know it is cheap." }),
          pFail: { p: 0.1, salt: "bed", fail: fx({ set: { cracked: true }, dHealth: -8, dChildHealth: -6, banner: "The window in her room goes. Glass on the blanket, not on her face, because you pulled the blanket when the whistle changed. She is cut on the hand. Small. It will scar in the shape of a comma.", log: "Glass in the child's room." }) },
        }),
      ],
    ),
  "2015-02-12": (s) =>
    card(
      s,
      "h-0212",
      "Minsk again",
      "The second paper",
      `A second package is signed in Minsk, heavier than the first: a ceasefire to start on the 15th, withdrawal, a promise about the line. Debaltseve is still being ground down while the pens move. In Donetsk the radio uses the word peace as if it were a place you could get to by tram.\n\nYou have ${Math.floor(s.supplies.uah)} hryvnia and ${Math.floor(s.supplies.rub)} rubles. Shops are already bored of the hryvnia. By spring the ruble will be the money that buys bread.`,
      "Minsk II, signed 12 February 2015.",
      [
        choice("cross-now", "Leave before the next failure", fx({ next: "route-road-1", route: "road", log: "You headed for the crossing after Minsk II." })),
        choice("exchange", "Change the hryvnia while a man will still take it", { special: "exchange" }),
        choice("doubt", "Assume the paper fails. Buy what keeps.", { ...fx({ hours: 2, log: "You shopped as if the ceasefire would fail.", banner: "You come back with buckwheat, candles, and soap that smells like a hospital. Sofia is offended by the soap. You tell her soap is a kind of weapon. She accepts this, because she is five." }), special: "shop" }),
      ],
    ),
  "2016-09-01": (s) =>
    card(
      s,
      "h-school",
      "She is six. They want her in a desk.",
      "The first of September",
      `The school year starts under the administration that holds the city. The books will not say what you would say about the flag, the plane, or the word for the country on her birth certificate. If she stays home, someone will notice a child who does not arrive. If she goes, she will repeat things in the kitchen without knowing they are a test.\n\nYou can still try a crossing: parents do, for schools on the other side, and the queues are a day long, and the birth certificate is the whole argument.`,
      "Occupation schools in DPR-held Donetsk replaced the Ukrainian curriculum.",
      [
        choice("enrol", "Send her. Correct it at home, quietly.", fx({ set: { enrolled: true, job: "school" }, dChildFear: 10, dMarked: -6, dRub: 400, log: "Sofia started at the occupation school. You took work in the office.", banner: "They offer you hours in the school office because you are a librarian and they need someone who can file. The pay is in rubles. The filing cabinet has a drawer with the wrong name for the country already printed on the folders. You take the job. You hate the job. The cupboard stops being empty." })),
        choice("home-school", "Keep her home and teach her yourself", fx({ set: { enrolled: false }, dMarked: 18, dChildFear: 6, log: "You refused the school.", banner: "For a week it feels like a victory: letters, Ukrainian, the old poems. Then a woman from the housing office asks why the child is in the courtyard at ten on a Wednesday. You say she is ill. The woman writes it down." })),
        choice("cross-school", "Try to get her out before the bell", fx({ next: "route-road-1", route: "road", log: "You tried to leave before school began." })),
      ],
    ),
  "2018-09-03": (s) =>
    card(
      s,
      "h-lang",
      "She brings a word home",
      "Language",
      `Sofia is eight. She says a sentence in Ukrainian in the kitchen — a line from a song she heard in a clip she was not supposed to open. She is pleased with herself. She wants you to answer in it.\n\nThe window is open. The landing in this building has opinions. At home you have always spoken Russian, which was ordinary on this street and is not a confession. Ukrainian, now, is a knock.`,
      "Under occupation, Ukrainian-language schooling was suppressed. Russian remained the language of most kitchens in Donetsk, as it had been before the war.",
      [
        choice("answer-uk", "Answer her. Close the window first.", fx({ dChildFear: -6, dMarked: 4, log: "You answered Sofia in Ukrainian, with the window shut.", banner: "You shut the window. You answer. She glows as if you have joined a game. You tell her the game is for the kitchen, not the landing, not the school. She understands secrecy faster than you wanted her to." })),
        choice("stop-uk", "Tell her not to say that here", fx({ dChildFear: 12, log: "You told Sofia to stop.", banner: "The glow goes out so cleanly you can hear it. She says she was only singing. You say you know. The rest of dinner is spoons." })),
        choice("ignore-uk", "Pretend you didn't hear. Pass the bread.", fx({ dChildFear: 6, log: "You pretended not to hear.", banner: "She repeats it, louder, because children do. You pass the bread and ask about arithmetic. She learns that some sentences make her mother into a wall. It will not be the last time. It is the first time you watch it happen on purpose." })),
      ],
    ),
  "2019-04-24": (s) =>
    card(
      s,
      "h-pass",
      "A passport with a different coat of arms",
      "The decree",
      `Moscow has simplified the issuing of Russian citizenship to people in the occupied Donbas. The queue is already a rumor with a street attached. A Russian passport makes some checkpoints kinder and some futures narrower. Your Ukrainian passport is still the one with Sofia's father in the marriage stamp.\n\nNobody in the kitchen is a citizen of a theory. You are a woman with a child and two documents that cannot both be shown to the same man.`,
      "24 April 2019 decree simplifying Russian passports for residents of occupied Donetsk and Luhansk.",
      [
        choice("refuse-p", "Don't go. Keep the blue passport hidden and valid.", fx({ dMarked: 6, log: "You refused the Russian passport.", banner: "You stay home. Tetiana goes and comes back ashamed and relieved, which is the local combination. She says the photo is ugly. She says she can visit her son in Taganrog without a bribe now. She does not ask what you will do at a checkpoint." })),
        choice("take-p", "Take it. Hide the Ukrainian one deeper.", fx({ set: { russianPassport: true }, dMarked: -10, hours: 6, dFatigue: 20, dChildFear: 8, log: "You took a Russian passport.", banner: "The queue is bored and bureaucratic, which is its own kind of threat. You come home with a document that makes Sofia ask why the eagle is different. You say it is for the road. You do not say which road." })),
        choice("both-p", "Take it, and try the Ukrainian crossing this month before the lists thicken", fx({ set: { russianPassport: true }, next: "route-road-1", route: "road", hours: 5, log: "You took the Russian passport and turned toward a Ukrainian crossing." })),
      ],
    ),
  "2020-03-17": (s) =>
    card(
      s,
      "h-covid",
      "The crossings close",
      "Quarantine",
      `The entry-exit checkpoints along the line are suspending passage. They call it quarantine. For a lot of people it is a locked door between a pension, a hospital, a parent, and a child. Sofia has a cough that is probably a cough. Medicine in the pharmacy is already a negotiation.\n\nIf you were going to leave this spring, the calendar has closed its hand.`,
      "EECP crossings along the line of contact were closed in March 2020 for COVID quarantine.",
      [
        choice("meds", "Spend what you have at the pharmacy", fx({ hours: 2, dRub: -350, dUah: -100, dMedicine: 1, dChildFear: 4, log: "You bought medicine.", banner: "The pharmacist sells you what she has, not what the cough would want in a different country. Sofia takes it in jam. The jam is the last of the jam." })),
        choice("wait-c", "Keep her in and don't spend yet", fx({ ill: true, dChildFear: 6, log: "Sofia got ill while the crossings were shut.", banner: "The cough settles into her at night. You count the spaces between them like a person who has no doctor. The crossings stay shut. The radio talks about discipline." })),
        choice("try-c", "Go to the crossing anyway", "They are not letting people through.", {
          ...fx({ hours: 8, dFatigue: 24, dChildFear: 14, dHealth: -6, log: "You went to a closed crossing.", banner: "You stand in a kind of queue that is really a refusal. A soldier on the Ukrainian side is a rumor past a strip of concrete. On this side a man says come back when they say the word. Sofia sleeps on your feet. You get home in the dark having spent a day becoming no one at a barrier." }),
        }),
      ],
    ),
  "2022-02-24": (s) =>
    card(
      s,
      "h-2224",
      "The war stops pretending it is only here",
      "24 February",
      `Before dawn, the full-scale invasion begins. Missiles, columns, a speech. Donetsk was already on the wrong side of a line drawn in 2014, so nobody comes to conquer your stairwell this morning. The stairwell conquers itself: men shouting about units, a car with no plates, Tetiana crying because her nephew in Kharkiv is not picking up.\n\nThe corner of the screen changes. Civilian deaths are now the UN's count for the whole country, added to the Donbas years. A third number appears: children deported or forcibly transferred. It starts at zero because the register starts today, not because nobody has taken a child before. It will not stay at zero.\n\nSofia is twelve. She is old enough to be told, and young enough to be put on a bus by adults who have practiced the sentence.`,
      "Full-scale invasion, 24 February 2022. The children's deportation register is a 2022 record.",
      [
        choice("west-22", "Try to go west today, before the front hardens further", "This road is a battlefield within days.", fx({ next: "route-road-1", route: "road", log: "You tried to leave west on 24 February 2022." })),
        choice("east-22", "Go east. The western road is the war.", "East means filtration. It can mean she is listed.", fx({ next: "route-east-1", route: "east", log: "You turned east on the first day." })),
        choice("flat-22", "Fill the bath, the bottles, the hall. Stay.", fx({ hours: 3, dChildFear: 14, dWater: 6, log: "You stayed and filled every bottle.", banner: "You fill the bath until the tap coughs. You tape the starred window badly. Sofia packs her own bag without being asked: socks, the book Hanna left in 2014, a photo of Andriy. She is better at this than you wanted her to be." })),
      ],
    ),
  "2022-02-25": (s) =>
    card(
      s,
      "h-2225",
      "They are taking men out of the yards",
      "Mobilization",
      `The mobilization that the occupation authorities have threatened for years is in the street. They want men. You are not the person they grab first. The danger is the door, the list of who lives here, and the question of where ${HOUSE.husband} is — a man of military age registered to a flat he does not sleep in. Some women answer. Some women say the husband is dead. Both answers have a price.\n\nA clerk with two soldiers is working your entrance from the ground floor up.`,
      "Forcible mobilization in occupied Donetsk intensified as the full-scale invasion began.",
      [
        choice("dead", "Say Andriy died in 2015", "A lie they may already be able to check.", fx({ dMarked: 4, dChildFear: 8, log: "You told them Andriy was dead.", banner: "The clerk writes it without looking up. Sofia, behind the bathroom door, hears you bury her father in a sentence. Later she will ask if it is true. You will have to unbury him with your hands." })),
        choice("dnipro", "Say he is in Dnipro, working, since March 2014", "True. It marks the flat as having a man on the other side.", fx({ dMarked: 16, dChildFear: 10, log: "You told the truth about Andriy.", banner: "The soldier looks at the ceiling as if Dnipro were up there. He says you will hear from them. The clerk does not take Sofia's name. She takes yours, slowly, which is worse." })),
        choice("silent25", "Don't open. The list can skip a silent door, or kick it.", {
          ...fx({ dMarked: 12, set: { searchTomorrow: true }, log: "You did not open for mobilization.", banner: "They bang, swear, move to Tetiana. You hear her voice, bright and false, offering tea. They do not come back tonight. You owe her a debt you cannot put in the cupboard." }),
        }),
      ],
    ),
  "2022-04-10": (s) =>
    card(
      s,
      "h-bus",
      "A bus for the children",
      "Camp",
      `Tetiana has heard of a bus. Children, to a camp in Rostov oblast, away from the shelling, ten days, the woman said. Maybe longer if the city gets worse. Papers handled on the other side. Sofia is on a list the woman is making in a notebook with flowers on the cover.\n\nThis is the shape of the transfer: a rest, a camp, a handover of documents, a child who does not come back on the day the notebook promised. Not every bus was that. This offer has the smell of it. The register in the corner is how the state your daughter belongs to is trying to count what this kind of bus did.`,
      "From 2022, Ukrainian authorities and later the ICC described a state policy of deporting and forcibly transferring children. Camps in Russia were documented by investigators including the Yale Humanitarian Research Lab.",
      [
        choice("nobus", "Take her name out of the notebook", fx({ dMarked: 10, dChildFear: 6, log: "You refused the bus.", banner: "You scratch the name out yourself before the woman can argue. She says you are hysterical, which is a word men used and now women use for each other. Sofia, who wanted the ten days to include a lake, will not speak to you at supper. She eats. You can survive not being spoken to." })),
        choice("yesbus", "Put her on it. Ten days. You believe the woman because you need to.", "This can be the ending where she is gone.", fx({ ending: "child-taken", set: { inRussianList: true }, log: "You put Sofia on the bus." })),
        choice("bothbus", "Go east with her yourself. Not the children's bus. A family, if they still allow a family.", fx({ next: "route-east-1", route: "east", log: "You went east with Sofia rather than put her on the children's bus." })),
      ],
    ),
  "2022-09-21": (s) =>
    card(
      s,
      "h-mob",
      "The decree reaches the entrance",
      "21 September",
      `Putin announces a partial mobilization. In occupied Donetsk the hunting of men never really paused; the decree makes it louder. A boy of seventeen from the next stairwell is taken in the afternoon. Sofia watches from the kitchen window until you pull her back. She is twelve. She asks, very calmly, when they start taking girls.\n\nYou do not have a good answer. You have a door.`,
      "Russian partial mobilization announced 21 September 2022. Forced conscription in occupied territory continued through the year.",
      [
        choice("hide-s", "Keep her out of the stairwell. Pack the bag again tonight.", fx({ dChildFear: 12, hours: 2, log: "You packed again after the boy was taken.", banner: "You check the birth certificate twice, like a person who does not trust paper to stay paper. The boy does not come back that night. His mother wails once, then stops, because wailing brings another knock." })),
        choice("leave-mob", "Leave east before the lists get to this floor", fx({ next: "route-east-1", route: "east", log: "You left east during mobilization." })),
        choice("leave-west-mob", "Try the west anyway. A battlefield is not a list.", fx({ next: "route-road-1", route: "road", log: "You tried the western road during mobilization." })),
      ],
    ),
};

export function isAuthored(date: string): boolean {
  return date in ON_DATE;
}

function incidentChance(phase: Phase): number {
  switch (phase) {
    case "uprising":
      return 0.2;
    case "hot":
      return 0.33;
    case "winter":
      return 0.35;
    case "occupation":
      return 0.02;
    case "closed":
      return 0.014;
    case "invasion":
      return 0.42;
    case "held":
      return 0.09;
  }
}

function slip(s: GameState): Card {
  const phase = phaseOf(s.date);
  const delta = deathDelta(s.date);
  const det = detained(s.date) - detained(addDaysSafe(s.date));
  const kids = childrenTaken(s.date);
  const kidLine =
    kids === null
      ? "The children's register is not on the wall yet."
      : `Children deported or transferred, incomplete register: ${kids.toLocaleString("en-GB")}.`;
  const body = `${PHASE_FACT[phase]}\n\nIn the flat: ${utilityLine(s)} ${rumor(s)}\n\nSince yesterday the civilian toll is ${delta === 0 ? "unchanged in this interpolation" : "up by " + delta}. Detained or missing, incomplete: ${det >= 0 ? "+" : ""}${det}. ${kidLine}\n\nNothing else is pinned to this exact date in the record this game carries. The stairwell is still a stairwell.`;
  return {
    id: "slip",
    kicker: `${weekday(s.date)} · ${longDate(s.date)}`,
    title: "Morning",
    body,
    source: "Phase text summarizes UN, OSCE, and contemporary reporting. Daily tolls inside a year are weighted interpolations of OHCHR yearly totals.",
    choices: [
      choice("slip-shop", "Go to the shop before anything else", shopHint(s), { special: "shop" }),
      choice("slip-kit", "Start in the kitchen", "Cook, wash, look at her.", fx({ clearCard: true, hours: 0.2, log: "You started in the kitchen." })),
      choice("slip-in", "Inner rooms. Stay off the balcony.", fx({ clearCard: true, dChildFear: -2, log: "You kept to the inner rooms." })),
      choice("slip-bag", "Check the go-bag before the day starts", undefined, { special: "pack" }),
    ],
  };
}

function addDaysSafe(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}

function utilityLine(s: GameState): string {
  const bits = [
    s.flags.power ? "The power is on." : "The power is out.",
    s.flags.tap ? "The tap runs." : "The tap is dry.",
    s.flags.gas ? "The gas answers the stove." : "The gas is dead.",
    s.flags.heat ? "The radiators are lukewarm." : "The radiators are cold.",
  ];
  return bits.join(" ");
}

const RUMORS = [
  "Tetiana says a corridor will open at ten and close if anyone shoots.",
  "A man on the landing says the Ukrainians are already at the ring road. He said that in May too.",
  "Someone downstairs is selling flour by the cup.",
  "They are checking bags on the tram.",
  "A child in the next entrance has not been seen since Tuesday. The mother says relatives. The landing says basement.",
  "The pharmacy has iodine and nothing else.",
  "Andriy's name was not on any list Tetiana heard. That is not news. It is the absence of news.",
];

function rumor(s: GameState): string {
  const line = RUMORS[Math.floor(unit(s.date + "rumor") * RUMORS.length)];
  return `In the stairwell they are saying: ${line} Treat that as a stairwell, not as a wire report.`;
}

function birthday(s: GameState): Card {
  const age = ageOn(s.date);
  return card(
    s,
    "birthday",
    "A birthday is a supply problem",
    `${HOUSE.child} turns ${age}`,
    `She was born on 12 January 2010, in a hospital that still answers to the same city. Today she is ${age}. The war has had her since she was four. You can spend food on a kind of cake, or you can spend a truth, or you can sing with what the cupboard actually contains.\n\nOutside, ${PHASE_FACT[phaseOf(s.date)].split(". ")[0].toLowerCase()}.`,
    "Sofia's birthday is fiction. The date's place in the war is not.",
    [
      choice("cake", "Make a cake out of bread, jam if you have it, a candle", "Costs food.", fx({ dFood: -1, dChildFear: -14, dChildHunger: -20, hours: 1.2, log: `You made a bad cake for Sofia's ${age}th.`, banner: "It is not a cake. She treats it as one, which is a discipline you did not teach her. She blows the candle out and asks for one wish to be her father and the other to be a dog. You say wishes are not a menu." })),
      choice("sing", "Sing. Don't spend the food.", fx({ dChildFear: -6, dChildHunger: 6, log: "You sang instead of a cake.", banner: "Your voice is not good. She leans into your side anyway. The candle stays in the drawer." })),
      choice("promise", "Promise her you will try to leave this month", fx({ dChildFear: 4, log: "You promised to try to leave.", banner: "She nods like a person being given a job. Promises in this flat have a half-life. She will remember this one longer than the cake." })),
    ],
  );
}

function searchCard(s: GameState): Card {
  return card(
    s,
    "search",
    "They said they would come back",
    "The return",
    `The knock is not curious this time. They have your floor. Sofia is already in the bathroom without being told, which is the education you never wanted to give her.\n\nMarked, in the only sense that matters: they have been here before.`,
    "Return visits after a refused search were a common fear in occupied apartment blocks. This visit is dramatized.",
    [
      choice("open-s", "Open. Be boring. Show the Ukrainian passport.", fx({ hours: 1, dMarked: -4, dChildFear: 12, log: "You showed the passport.", banner: "Boring works halfway. They look at the passport as if it were a symptom. They do not take it. They take the good knife. Sofia stays behind the door and does not make a sound. You will be proud of that and sick about it in the same breath." })),
      choice("rub-s", "Open. Show the Russian passport if you have it.", s.flags.russianPassport ? "You have it." : "You don't have one.", s.flags.russianPassport
        ? fx({ hours: 0.6, dMarked: -8, dChildFear: 8, log: "The Russian passport shortened the visit.", banner: "The document changes the temperature of the room. They still look in the wardrobe. They leave faster. Sofia asks why you have two countries in a drawer. You say later." })
        : fx({ hours: 0.4, dMarked: 6, banner: "You pat a drawer that does not help you. They notice the pat.", log: "You bluffed a passport you don't have." })),
      choice("hide-s", "Don't open. Bathroom tap running so they hear a woman busy, not a woman hiding.", {
        ...fx({ dMarked: 8, dChildFear: 10, log: "You hid from the return visit.", banner: "The tap trick is old. They kick once. A neighbor's door opens and gives them a louder problem. They take the louder problem downstairs. You turn the tap off and your hands are shaking, which Sofia sees." }),
        pFail: { p: 0.18, salt: "search", fail: fx({ ending: "detained" }) },
      }),
    ],
  );
}

function incidentFor(s: GameState): Card | null {
  if (unit(s.date + "inc") >= incidentChance(phaseOf(s.date))) return null;
  const pool = ["water", "fever", "knock", "market", "glass", "phone", "cold", "job"];
  const id = pool[Math.floor(unit(s.date + "inckind") * pool.length)];
  if (id === "cold" && !["11", "12", "01", "02", "03"].includes(s.date.slice(5, 7))) return knock(s);
  if (id === "job" && phaseOf(s.date) !== "occupation" && phaseOf(s.date) !== "closed") return market(s);
  if (id === "water") return water(s);
  if (id === "fever") return fever(s);
  if (id === "knock") return knock(s);
  if (id === "market") return market(s);
  if (id === "glass") return glass(s);
  if (id === "phone") return phone(s);
  if (id === "cold") return cold(s);
  return job(s);
}

function water(s: GameState): Card {
  return card(s, "inc-water", "The tap", "Brown, then nothing", `The tap coughs and gives you a colour you don't cook with. People are already in the courtyard with buckets, which is how you learn a main has gone. Sofia is thirsty in the specific, accusing way of children.`, "Water cuts followed shelling and infrastructure failure across Donetsk from 2014 on.", [
    choice("bucket", "Take the buckets down", "An hour in the open.", {
      ...fx({ hours: 1.5, dWater: 8, dFatigue: 10, dChildFear: 6, log: "You carried water up.", banner: "The queue is polite and ugly. You get eight liters that will need boiling. Your shoulders file a complaint." }),
      pFail: { p: phaseOf(s.date) === "hot" || phaseOf(s.date) === "winter" || phaseOf(s.date) === "invasion" ? 0.12 : 0.03, salt: "bucket", fail: fx({ ending: "death-shell", log: "The queue was in the open." }) },
    }),
    choice("save", "Ration what is already in the flat", fx({ dChildThirst: 12, dThirst: 10, log: "You rationed water.", banner: "You pour a cup for her and a smaller cup for you. She notices the sizes. She does not argue. That hurts more than an argument." })),
    choice("tetiana-w", "Ask Tetiana. She has a bathtub full from last night.", fx({ hours: 0.5, dWater: 4, dMarked: 1, log: "Tetiana shared water.", banner: "She gives you four liters and the news, which is mostly fear. You leave her half a bar of soap. It is not enough. It is a relationship." })),
  ]);
}

function fever(s: GameState): Card {
  return card(s, "inc-fever", "Night", "She is hot", `Sofia's forehead is a bad thermometer: too hot, and she is trying not to make a fuss, which is when you worry. The pharmacy may have something. It may have a queue and a price.`, "Childhood fever in a city with a broken supply of medicine. Dramatized.", [
    choice("pharm", "Go to the pharmacy", shopHint(s), fx({ hours: 2, dMedicine: 1, dRub: -200, dUah: -80, ill: false, dChildHealth: 8, log: "You got medicine for the fever.", banner: "You get a box. The pharmacist does not meet your eye, as if fever were political. You dose Sofia by the clock. By evening she is merely ill, which is a promotion." })),
    choice("cloth", "Cool cloths. Save the money.", fx({ hours: 3, ill: true, dChildHealth: -6, dChildFear: 8, log: "You treated the fever with cloths.", banner: "The cloths help until they don't. She sleeps. You don't. In the morning she is still here, which is the only metric you trust." })),
    choice("both-f", "Cloths now, pharmacy if she is worse at noon", fx({ hours: 4, dMedicine: 1, dUah: -50, dChildHealth: 4, ill: false, log: "You watched the fever and then went.", banner: "Noon is worse. You go. The waiting is the part you will remember, not the walk." })),
  ]);
}

function knock(s: GameState): Card {
  const heavy = s.marked > 25 || phaseOf(s.date) === "invasion" || phaseOf(s.date) === "hot";
  return card(s, "inc-knock", heavy ? "A patrol, not a neighbor" : "The door", heavy ? "Names" : "Tetiana, or not", heavy
    ? `They want names of men. They want to see the child 'for the list of minors,' which is a sentence you do not like. Sofia is ${ageOn(s.date)}.`
    : `The knock is light. It is probably Tetiana. Probably is not a lock.`, "Dramatized door. The pattern — lists, minors, basements — is documented by OHCHR and OSCE monitoring reports.", [
    choice("ask-who", "Ask who it is, without opening", fx({ dChildFear: 4, log: "You asked who was knocking.", banner: heavy ? "A voice says open, in the bored tone of a man who will not say his name. The boredom is the threat." : "Tetiana says it's her, and also can you hear her. You can. You open. She has news and no bread.", clearCard: !heavy, next: heavy ? "inc-knock-2" : undefined })),
    choice("open-k", "Open", heavy ? "They see her." : "If it's Tetiana, good. If it isn't, too late.", heavy
      ? { ...fx({ hours: 0.8, dMarked: 8, dChildFear: 14, log: "You opened to a patrol.", banner: "They look at Sofia's face as if matching a photograph they don't have yet. They ask the school. They leave. Your hands keep shaking after the tea you make to stop them shaking." }), pFail: { p: 0.12, salt: "kn2", fail: fx({ ending: "detained" }) } }
      : fx({ hours: 0.4, dChildFear: -3, log: "It was Tetiana.", banner: "It is Tetiana. She borrows salt and lends you twenty minutes of sounding ordinary." })),
    choice("quiet-k", "No answer. Lights off if the power is even on.", {
      ...fx({ dChildFear: 8, dMarked: heavy ? 6 : 1, log: "You stayed quiet.", banner: "Footsteps. A joke you don't catch. They move on. Sofia breathes like a person pretending to be furniture." }),
      pFail: heavy ? { p: 0.15, salt: "quietk", fail: fx({ ending: "detained" }) } : undefined,
    }),
  ]);
}

function market(s: GameState): Card {
  return card(s, "inc-mkt", "The row", "Prices", `The woman who sells from a crate says buckwheat is a different number than yesterday. She also says a seat in a car to the crossing is a number. Sofia holds your coat and does the arithmetic of wanting an apple.`, "Occupation markets and checkpoint seats were a real economy. Prices here are dramatized.", [
    choice("buy-m", "Buy food. Skip the apple if you must.", undefined, { special: "shop" }),
    choice("seat-m", "Ask about the seat in the car", fx({ next: "route-road-1", route: "road", dUah: -200, dRub: -300, log: "You paid for a rumor of a seat." })),
    choice("walk-m", "Walk home with nothing. Don't let her see you hesitate.", fx({ dChildFear: 6, dChildHunger: 8, log: "You bought nothing.", banner: "The apple stays on the crate. Sofia does not ask. You talk about the puddles all the way home, a conversation shaped like a hole." })),
  ]);
}

function glass(s: GameState): Card {
  return card(s, "inc-glass", "The window", "A star in the glass", `Something lands close enough to put a star in the bedroom glass. Not a direct hit. The difference between those sentences is a few meters and the rest of a life. Sofia is ${s.child.fear > 60 ? "already on the floor" : "standing, which you correct"}.`, "Residential damage in Donetsk from indirect fire, 2014–2022.", [
    choice("tape", "Tape it. Inner room. Don't go look at the crater.", fx({ hours: 1, set: { cracked: true }, dChildFear: 10, log: "You taped the glass and stayed in.", banner: "Tape, cardboard, a blanket. The room looks like a wound dressed by a person with no training. It holds." })),
    choice("look-g", "Go down and see where it hit", "The courtyard is open.", {
      ...fx({ hours: 0.6, set: { cracked: true }, dChildFear: 8, log: "You went down to look.", banner: "A tree is split. A car alarm does the mourning. No body in the courtyard. You go back up before your luck notices you." }),
      pFail: { p: 0.1, salt: "lookg", fail: fx({ ending: "death-shell" }) },
    }),
    choice("move-g", "Move her mattress into the hall for the week", fx({ hours: 1.2, set: { cracked: true }, dChildFear: 4, dFilth: 4, log: "Sofia started sleeping in the hall.", banner: "The hall is colder and safer. She accepts the move the way she accepts all logistics now, with a seriousness that should have belonged to a later age." })),
  ]);
}

function phone(s: GameState): Card {
  return card(s, "inc-phone", "A number you know", HOUSE.husband, `The phone rings. It is ${HOUSE.husband}, or a recording of his habit of saying your name before anything else. The line is a country long and full of other people listening, or nobody, you can never tell.`, "Calls across the line were intermittent from 2014 and worse after 2022.", [
    choice("talk-p", "Talk. Put Sofia on.", fx({ dPhone: -18, dChildFear: -10, log: "Sofia spoke to Andriy.", banner: "He sounds older. He asks practical questions you experience as tenderness. She tells him about a cat that does not exist, to entertain him. He believes in the cat. Let him." })),
    choice("plan-p", "Tell him you are coming. Make him meet you.", fx({ dPhone: -18, next: "route-road-1", route: "road", log: "You told Andriy you were coming." })),
    choice("short-p", "Keep it short. The battery and the listeners.", fx({ dPhone: -8, log: "You kept the call short.", banner: "You say alive, Sofia alive, don't come, send money if the channel exists. He says I love you in the flat voice of a man in an office. You believe him because the alternative is expensive." })),
  ]);
}

function cold(s: GameState): Card {
  return card(s, "inc-cold", "The radiators", "Winter in a panel block", `The heat is a rumor. Breath shows in the kitchen. Sofia sleeps in two sweaters and still hunts your side of the blanket in her sleep. You can burn the night on the gas if the gas is alive, or go down to Tetiana, who has a heater and a nephew who asks questions.`, "Winter heating failures were recurrent in damaged districts.", [
    choice("gas-c", "Sleep in the kitchen with the stove lit", s.flags.gas || s.supplies.gasCan > 0 ? "Uses gas." : "You have no gas.", {
      ...fx({ hours: 8, set: { warmKitchen: true }, dGasCan: s.flags.gas ? 0 : -1, dChildHealth: 4, dChildFear: -4, log: "You slept by the stove.", banner: "You doze sitting up like a guard who loves the prisoner. In the morning the windows are painted with frost and she is the right temperature. You count that as a wage." }),
      disabled: !s.flags.gas && s.supplies.gasCan <= 0,
    }),
    choice("tet-c", "Go to Tetiana's for the night", fx({ hours: 8, dChildFear: 2, dMarked: 2, dChildHealth: 3, log: "You slept at Tetiana's.", banner: "Her nephew is sixteen and already speaking in slogans he doesn't own. You say nothing. Sofia sleeps. Warmth is also a politics, and tonight you take the warmth." })),
    choice("endure-c", "Stay in your own beds. Save the debt.", fx({ dChildHealth: -8, dHealth: -6, dChildFear: 6, log: "You endured the cold.", banner: "You get through it. In the morning her lips are wrong and you rub them with your thumbs and hate the heroism of rubbing." })),
  ]);
}

function job(s: GameState): Card {
  return card(s, "inc-job", "A wage", "Someone needs hands", `A woman who runs a stall on the row needs a second pair of hands three mornings a week. The pay is rubles, under the table of a table that is a crate. The other offer, if you are not already in the school office, is filing there. One of these jobs feeds a child. Both of them put your face where administrators can see it.`, "Household economies under occupation. Dramatized wages.", [
    choice("market-job", "Take the stall", fx({ set: { job: "market" }, dRub: 500, dMarked: 2, log: "You took work on the market row.", banner: "Your hands crack. The money is real. Sofia comes sometimes and is good at making change, which is not a childhood you ordered." })),
    choice("school-job", "Take the school office", fx({ set: { job: "school", enrolled: true }, dRub: 700, dMarked: -4, log: "You took the school office.", banner: "The folders multiply. Sofia is enrolled because you cannot file children all day and leave yours as an absence. In the evening you undo one sentence of what the day taught her. Some evenings you are too tired, and the sentence stays." })),
    choice("no-job", "Refuse both. Stay unlisted a little longer.", fx({ dMarked: 4, log: "You refused the work.", banner: "You keep the day. You do not keep the money. The cupboard is not impressed by your principles." })),
  ]);
}

export function morningCard(s: GameState): Card {
  const authored = ON_DATE[s.date];
  if (authored) return authored(s);
  if (s.date.slice(5) === "01-12") return birthday(s);
  if (s.flags.searchTomorrow) return searchCard(s);
  return incidentFor(s) ?? slip(s);
}

export function forcedMorning(s: GameState): boolean {
  if (ON_DATE[s.date]) return true;
  if (s.date.slice(5) === "01-12") return true;
  if (s.flags.searchTomorrow) return true;
  return unit(s.date + "inc") < incidentChance(phaseOf(s.date));
}

export function cardById(id: string, s: GameState): Card | null {
  if (id === "inc-knock-2") {
    return card(s, "inc-knock-2", "He still won't say his name", "Open, or make a problem", `You asked. He answered with the door. Sofia is holding the bathroom handle from the inside.`, "Dramatized.", [
      choice("open2", "Open", undefined, {
        ...fx({ hours: 0.7, dMarked: 6, dChildFear: 12, log: "You opened after asking.", banner: "They do the rounds of the rooms with their eyes. They like the drawing if it is burned and dislike it if it is on the fridge. They leave you your child." }),
        pFail: { p: 0.1, salt: "k2b", fail: fx({ ending: "detained" }) },
      }),
      choice("no2", "Keep it shut", undefined, {
        ...fx({ dMarked: 10, log: "You kept it shut.", banner: "A kick. Then a conversation you can't hear. They go." }),
        pFail: { p: 0.2, salt: "k2c", fail: fx({ ending: "detained" }) },
      }),
    ]);
  }
  const route = routeCard(id, s);
  if (route) return route;
  return null;
}

function routeCard(id: string, s: GameState): Card | null {
  const age = ageOn(s.date);
  const docs = s.flags.passport && s.flags.birthCert;
  if (id === "route-road-1") {
    const late = s.date >= "2022-02-24";
    const covid = s.date >= "2020-03-16" && s.date < "2021-11-08";
    return card(s, id, late ? "West is the front" : covid ? "The crossing is supposed to be shut" : "The road west", late ? "You go anyway" : "Pokrovsk and the line", late
      ? `From February 2022 the roads toward Ukrainian-held ground run into a moving front. You are in a car that smells of petrol and a child's sweat. Sofia is ${age}. There is artillery in the direction you need.`
      : `You are pointed at the western roads: through the edges of the city toward Pokrovsk, or whatever the checkpoint is calling itself this year. ${covid ? "Quarantine has closed the EECP. You are betting on a gap, a bribe, or a guard who is tired of the rule." : "Expect a queue, a man with a gun, and a question about the child."}\n\nDocuments: ${docs ? "passport and her birth certificate are with you." : "you are missing something. They will feel the absence."}`, "Routes west: informal roads in 2014, then the EECP system (Novotroitske, Marinka, and others).", [
      choice("r-queue", "Join the queue. Be dull.", undefined, fx({ next: "route-road-2" })),
      choice("r-bribe", "Look for the man who takes money", !canPay(s) ? "You don't have the cash." : "It sometimes shortens a queue and sometimes is the crime they wanted.", { ...fx({ next: "route-road-2", dUah: -600, dRub: -800 }), disabled: !canPay(s) }),
      choice("r-back", "Turn the car around", fx({ clearCard: true, route: null, hours: 3, dFatigue: 10, banner: "You go home. The flat is the same. You are not.", log: "You turned back." })),
    ]);
  }
  if (id === "route-road-2") {
    return card(s, id, "The barrier", "Questions", `A man asks who you are, who the child is, where the husband is, and whether you can prove any of it. ${s.flags.russianPassport ? "You also have a Russian passport. Showing it here is a coin flip." : ""} Sofia looks at you to see which face you are about to wear.`, "Checkpoint questioning on the line of contact.", [
      choice("r-docs", "Show the Ukrainian papers", docs ? undefined : "The papers are incomplete.", {
        ...fx({ next: "route-road-3" }),
        pFail: { p: docs ? (s.date >= "2022-02-24" ? 0.28 : 0.12) : 0.45, salt: "docs", fail: fx({ ending: s.date >= "2022-02-24" ? "death-road" : "detained" }) },
        disabled: false,
      }),
      choice("r-rus", "Show the Russian passport", s.flags.russianPassport ? "On a Ukrainian barrier this can end the trip." : "You don't have one.", s.flags.russianPassport
        ? { ...fx({ log: "You showed the Russian passport at a Ukrainian post." }), pFail: { p: 0.55, salt: "rusdoc", fail: fx({ ending: "detained", banner: "They keep you for questions you cannot finish." }), ok: fx({ next: "route-road-3", banner: "A younger soldier is tired and lets a mother through. He keeps the Russian passport. You let him." }) } }
        : fx({ banner: "Your hand is empty. He sees the empty hand.", dMarked: 4, next: "route-road-2b" })),
      choice("r-run", "Run. Pull her.", "Almost never works.", { ...fx({}), pFail: { p: 0.8, salt: "run", fail: fx({ ending: "death-road" }), ok: fx({ next: "route-road-3", dHealth: -10, banner: "You run and a ditch hides you. It is the least repeatable thing you have ever done." }) } }),
    ]);
  }
  if (id === "route-road-2b") {
    return card(s, id, "Again", "He asks for the real papers", `You have wasted a lie. He is less bored now.`, undefined, [
      choice("rb-doc", "Ukrainian papers. Now.", undefined, { ...fx({ next: "route-road-3" }), pFail: { p: docs ? 0.25 : 0.6, salt: "rb", fail: fx({ ending: "detained" }) } }),
      choice("rb-back", "Ask to go back to the city", fx({ clearCard: true, route: null, dUah: -100, banner: "They send you back. You have spent the day and some money becoming the same woman.", log: "You were sent back." })),
    ]);
  }
  if (id === "route-road-3") {
    return card(s, id, "The other side", "She is through", `Past the last bored man there is a road that is merely a road. Sofia is shaking and then she is hungry, which is how you know the worst minute is over. Somewhere ahead is a registration desk for displaced people, a school, a rent, a war that is not finished.\n\n${HOUSE.husband} ${unit(s.date + "andriywait") > 0.45 ? "is on the platform at the first station, thinner, holding a bag of tangerines like a fool. You let him be a fool." : "is not there. His phone rings in a pocket you cannot see. You are still out."}`, "IDP registration was how people from Donetsk re-entered Ukrainian administration.", [
      choice("arrive", "Hold her hand and walk toward the desk", fx({ ending: "escaped-west" })),
    ]);
  }
  if (id === "route-mari-1") {
    const dangerous = s.date < "2014-06-13" || s.date >= "2022-02-24";
    return card(s, id, "South", "Mariupol", dangerous
      ? `The south road is a fight, not a corridor. In the spring of 2014 Mariupol is changing hands. From February 2022 the city is on the way to becoming a grave. You can still tell the driver to turn around.`
      : `After the middle of June 2014, Mariupol is Ukrainian-held again, until 2022. The road is a road with men on it. Sofia is asleep, which is a tactic.`, "Mariupol was retaken by Ukraine in June 2014 and encircled again in 2022.", [
      choice("m-go", dangerous ? "Tell him to keep driving" : "Continue to the city", undefined, {
        ...fx({ next: "route-mari-2" }),
        pFail: { p: dangerous ? 0.42 : 0.14, salt: "mari", fail: fx({ ending: "death-road" }) },
      }),
      choice("m-back", "Turn around", fx({ clearCard: true, route: null, hours: 4, banner: "The cousin swears and turns. You are home before morning. He will not offer again.", log: "You turned back before Mariupol." })),
    ]);
  }
  if (id === "route-mari-2") {
    return card(s, id, "The sea is not the point", "You reach Ukrainian-held ground", `The city, in the years it holds, is not gentle. It is under Ukrainian administration. That was the task. Sofia wakes and asks if this is Dnipro. You say not yet. Yet is a large word, and you spend it carefully.`, undefined, [
      choice("m-end", "Stay on this side of the line", fx({ ending: "escaped-west" })),
    ]);
  }
  if (id === "route-east-1") {
    const late = s.date >= "2022-02-24";
    return card(s, id, late ? "Filtration" : "The border", late ? "They copy everything" : "Uspenka, or a field that acts like it", late
      ? `The eastern route in 2022 runs through filtration: a tent, a school, a wait, phones opened, a body searched, questions about the Ukrainian state, about Andriy, about the child. People are beaten in these places. Some are sent on into Russia. Some disappear into a different system. Children are the softest leverage in the room and the hardest to get back.\n\nSofia holds the book from 2014 against her ribs.`
      : `In 2014 a great many people from Donetsk left into Russia. The UN counted well over a hundred thousand by the end of June. The border is a queue and a stamp. It is not yet the filtration machine of 2022. It is still a country at war with yours, and a school that will rename the war for her.`, "UNHCR recorded mass flight to Russia in 2014. Filtration in 2022 was documented by OHCHR, HRW, and Ukrainian prosecutors.", [
      choice("e-ans", "Answer. Keep her in your hands the whole time.", undefined, {
        ...fx({ set: { inRussianList: late }, next: "route-east-2" }),
        pFail: { p: late ? 0.22 : 0.08, salt: "filt", fail: fx({ ending: late && unit(s.date + "who") > 0.5 ? "child-taken" : "detained" }) },
      }),
      choice("e-refuse", "Refuse the questions", undefined, {
        ...fx({}),
        pFail: { p: late ? 0.55 : 0.25, salt: "ref", fail: fx({ ending: late ? "child-taken" : "detained" }), ok: fx({ clearCard: true, route: null, dHealth: -12, banner: "They hit you once and send you back as a warning. She is still with you. Your mouth tastes like a coin.", log: "You were turned back from the east." }) },
      }),
      choice("e-back", "Turn around before the tent", fx({ clearCard: true, route: null, hours: 3, banner: "You don't enter the line. The driver is disgusted. The flat receives you.", log: "You turned around before filtration." })),
    ]);
  }
  if (id === "route-east-2") {
    const late = s.date >= "2022-02-24";
    return card(s, id, "Rostov side", "Alive, listed or not", `You are across. Sofia is with you. ${late ? "They photographed the birth certificate. That is a kind of theft that leaves the paper in your hand." : "The stamp is ugly and ordinary."} A gymnasium floor, a relative of a relative, a meal that is too salty. In the morning someone will talk to you about school.`, undefined, [
      choice("e-stay", "Stay. Sleep. Let the game call this what it is.", fx({ ending: "escaped-east" })),
      choice("e-loop", s.date < "2016-01-01" ? "Try to loop north and back into Ukraine" : "That route is a story from the first year. Don't.", s.date < "2016-01-01" ? "People did this. It often failed." : "Too late for the casual loop.", s.date < "2016-01-01"
        ? { ...fx({ next: "route-road-3" }), pFail: { p: 0.4, salt: "loop", fail: fx({ ending: "detained", banner: "The second border keeps you." }) } }
        : fx({ banner: "You stay where you are. The loop is a story older women tell.", ending: "escaped-east" })),
    ]);
  }
  if (id === "route-train-1") {
    return card(s, id, "The station", "A train still exists", `Donetsk station, early enough that the armed men are cold and therefore irritable. There is a train toward Dnipro. It may be the last week of trains that deserve the name. Sofia is small enough to carry if you have to.`, "Trains out of Donetsk ran intermittently in the spring and early summer of 2014.", [
      choice("t-board", "Board now", fx({ next: "route-train-2" })),
      choice("t-home", "This is too public. Go home.", fx({ clearCard: true, route: null, banner: "You take her home on a tram that still believes in its route.", log: "You left the station." })),
    ]);
  }
  if (id === "route-train-2") {
    return card(s, id, "The carriage", "A man asks if she is yours", `He is not in a uniform you recognize. He likes the question more than he likes the answer. Other passengers study the ads above the windows.`, undefined, [
      choice("t-yes", "Yes. Here is the birth certificate.", s.flags.birthCert ? undefined : "You don't have it in the bag.", s.flags.birthCert
        ? fx({ next: "route-train-3", banner: "He reads the patronymic twice and loses interest. Boredom saves you." })
        : fx({ dChildFear: 10, next: "route-train-3", banner: "You say the certificate is at home. He sits down across the aisle. He does not get off at the next stop." })),
      choice("t-hide", "Hide her feet under the bag. Say she is asleep.", {
        ...fx({ dChildFear: 14, next: "route-train-3" }),
        pFail: { p: 0.3, salt: "hide-t", fail: fx({ ending: "detained" }) },
      }),
    ]);
  }
  if (id === "route-train-3") {
    return card(s, id, "Past the last suburb", "Ukrainian uniforms", `At a stop that is really a check, the uniforms change. You are more frightened of the relief than of the rifles, because relief makes people sloppy. They look at the passport. They let the train go.`, undefined, [
      choice("t-end", "Stay on until the city", fx({ ending: "escaped-west" })),
    ]);
  }
  return null;
}

export function shopHint(s: GameState): string {
  const phase = phaseOf(s.date);
  if (phase === "hot" || phase === "winter" || phase === "invasion") return "The street is being shelled. You can die between here and the bread.";
  if (s.date >= "2015-04-01" && s.supplies.rub < 80 && s.supplies.uah > 0) return "They want rubles now. A man will change hryvnia, at a cut.";
  if (s.date >= "2015-04-01" && s.supplies.rub < 80) return "You don't have the money they take.";
  return "An hour or two. She stays with Tetiana if you ask.";
}

function canPay(s: GameState): boolean {
  return s.supplies.uah >= 600 || s.supplies.rub >= 800;
}

function card(
  s: GameState,
  id: string,
  kickerExtra: string,
  title: string,
  body: string,
  source: string | undefined,
  choices: Choice[],
): Card {
  return {
    id,
    kicker: `${weekday(s.date)} · ${longDate(s.date)} · ${kickerExtra}`,
    title,
    body,
    source,
    choices,
  };
}

function choice(
  id: string,
  label: string,
  hintOrExtra?: string | (Effect & { special?: Special; disabled?: boolean }),
  maybeExtra?: Effect & { special?: Special; disabled?: boolean },
): Choice {
  let hint: string | undefined;
  let extra: (Effect & { special?: Special; disabled?: boolean }) | undefined;
  if (typeof hintOrExtra === "string" || hintOrExtra === undefined) {
    hint = hintOrExtra;
    extra = maybeExtra;
  } else {
    extra = hintOrExtra;
  }
  if (!extra) return { id, label, hint };
  const { special, disabled, ...effect } = extra;
  const hasEffect = Object.values(effect).some((v) => v !== undefined);
  return { id, label, hint, special, disabled, effect: hasEffect ? effect : undefined };
}

function fx(e: NonNullable<Choice["effect"]>): NonNullable<Choice["effect"]> {
  return e;
}

export function routeAvailability(s: GameState): { id: string; title: string; ok: boolean; why: string; card: string }[] {
  const d = s.date;
  const trainOk = d >= "2014-04-08" && d <= "2014-07-20";
  const westCovid = d >= "2020-03-16" && d < "2021-11-08";
  const westOk = !westCovid;
  const mariOk = d < "2022-02-24";
  const eastOk = true;
  return [
    { id: "train", title: "Train toward Dnipro", ok: trainOk, why: trainOk ? "Trains are still running, some days." : "That train is gone.", card: "route-train-1" },
    { id: "road", title: d < "2015-02-20" ? "Road west, toward Pokrovsk" : "Crossing west, the EECP", ok: westOk, why: westCovid ? "The crossing is closed. They call it quarantine." : d >= "2022-02-24" ? "West is a battlefield. You can still try." : "Queue, documents, a man with a rifle.", card: "route-road-1" },
    { id: "mariupol", title: "South, toward Mariupol", ok: mariOk, why: mariOk ? (d < "2014-06-13" ? "Mariupol is still a battle." : "Ukrainian-held, until 2022.") : "The road south is Mariupol's siege. Don't.", card: "route-mari-1" },
    { id: "east", title: d < "2022-02-24" ? "East, into Russia" : "East, through filtration", ok: eastOk, why: d < "2022-02-24" ? "Many left this way. It is not a homecoming." : "Filtration. They will copy her papers.", card: "route-east-1" },
  ];
}

export const NOTEBOOK = `How the numbers work

Civilian deaths, 14 April 2014 through 31 December 2021, follow the UN Human Rights Monitoring Mission's yearly totals for the Donbas conflict: 2,084 in 2014 (including all 298 people on MH17, added on 17 July), 954 in 2015, then 112, 117, 55, 27, 26, and 29 through 2021. Those years sum to 3,404, the figure OHCHR published for civilians killed from 14 April 2014 to 31 December 2021, of whom 298 died on MH17. Inside a year, the game spreads that total across the days, heavier in the months the fighting was heavier. A day with "+3" is not a list of three names. The UN itself said the true toll was higher than the deaths it could confirm.

The 14,000 figure sometimes quoted for these years is the UN's estimate of all conflict deaths — Ukrainian servicemen, armed-group fighters, and civilians together. It is not a civilian toll, and it is not "killed by Ukraine."

From 24 February 2022 the corner adds the UN's countrywide civilian toll for the full-scale invasion, 8,428 recorded for 2022, weighted toward March and April. That number is Ukraine, not only this district. Mariupol is in Donetsk oblast. Most of the dead are not.

Detained or missing is an incomplete curve, not a blotter. It gestures at OHCHR and OSCE reporting on arbitrary detention, torture, and disappearance — hundreds already in 2014, thousands across the occupation, a sharp rise with filtration in 2022. It does not claim to know today.

Children deported or forcibly transferred stays hidden until 24 February 2022. That is when the policy, and the Ukrainian register of it, begin. The curve passes through rough public estimates and ends the year at 13,800, inside the range officials cited as the register grew. It is not a daily census. Eighty children died on MH17 in 2014. They are inside the death toll for 17 July. They are not moved into the later register. Different crimes.

This household is invented. Olena Bondarenko, Sofia, Andriy, Tetiana, and Hanna are not the people of flat 14, or of any flat. 66 Volochaivska Street, Kalininskyi district, Donetsk, 83017, is a real address used as a stage. Do not go looking for this family there. The events pinned to dates — the SBU, the airport, the referendum, MH17, Minsk, the passport decree, the closed crossings, the invasion, mobilization, the buses — are the historical spine. The knocks in between are fiction built from the pattern of the reports, not from a diary of this entrance.`;
