import type { LevelDef } from '../../sim/sim';

export const W3: LevelDef[] = [
  {
    id: '3-1', name: 'The Cooling Floor', quota: 6,
    intro: [
      'WREN: It is like walking into an oven. Is that floor... glowing?',
      'ECHO: Slag. It eats boots, and boulders too. Feed it a stone and it cools to a step.',
    ],
    hint: 'Every boulder cools one cell of lava. Count them before you spend them.',
    map: `
##############################
#P  ::::::::g#::::o::::::o:g:#
#::::o:::::::#:::::::::::::::#
#::::::::o:::#::g:::::::::o::#
#:g::::::::::#S::::::::::::::#
#     o      L               #
######################L#######
######################L#######
#g:::o::::::::::::      ######
#::::g::::::::::::      LL R #
#:::::::::g:::::::############
#E ::::::::::::g::############
##############################`,
    solution: 'RRRRRRRDDDRRLLDRRRRRRUUUURRRDRDDRLLDRRRRUURRRRURLLDDRRLLDLDrAURRDLLDUUUURRRRDDLLLLLLLLLLLDDLLLLUUUDDDLLLLLLLLULLDRRRRRRRRRRRRRRRRRRRRDDDLDLLLLDDLLULLLLLDLLLLLLLLL',
  },
  {
    id: '3-2', name: 'Slag Bridges', quota: 7,
    intro: [
      'ECHO: The Company dropped a shaft straight through the old causeway. Subtle people.',
      'WREN: So anything I roll across falls in. Unless it never touches the gap at all...',
    ],
    hint: 'A stone pushed over the shaft is lost. Cross first, then hook it over to your side.',
    map: `
#################################
#P     :::::#::::g:::#:::::g:::E#
#::::g::::::#:o::::o:#:g::::::::#
#S         o#::o:o:::####### ####
######L######::::::::    ### ####
######                   LLL L R#
##################### ###########
##################### ###########
#::::g::::o:::::::::  :::o::::g:#
#:::::::::::::::::::: ::::g:::::#
#:g::::      m    ::::::::o:::::#
#::::::::g:::::::::::::g::::::::#
#::::::g:::::::::::::::+::::::::#
#################################`,
    solution: 'RRRRRRRRRDDLDrAURRDLLLLUDLDDRRRRRRRURrRUURRDRDRLLDRURRRRDRLAULLDRRRULLLLULADLLDRRURRRRDRLAULLDRRRRLLLLARRDlAULLDRRRRRRRUUULLLLLRRRRRDDDLLLLLLLDDDRRDDDUURRRURRRRDDDLLLLLLLLLLLLLLLLLLLLLUURRURRRRRRRRRRUUURRRRRRRUUUURRR',
  },
  {
    id: '3-3', name: 'Breath of the Forge', quota: 5,
    intro: [
      'ECHO: The bellows still breathe. Three counts quiet, one count fire. Listen for the hiss.',
      'WREN: And if I do not feel like running through a furnace for a key?',
      'ECHO: You own a hook, little wren. Use your arms, not your eyebrows.',
    ],
    hint: 'Jets rest between bursts. A boulder pushed ahead of you is also a shield.',
    map: `
################################
#P  :::g:::::#:::::o:::::::g:::#
#::::::::::::#::::::::::o::::::#
#S           D  :::::::::::::::#
# ##^##^##^###  ::o:::::::::g::#
# vvvvvv######:::::::::::::::::#
#      k######              LL<#
############################# ##
#E   ##v#v#v#v##::::g:::::::: :#
#    ## # # # ##:::::::::o:::::#
#    X  g       :::g:::::::::::#
#  g #####vv#vv#::::::::::g::::#
# +  >R     g   :::::::::::::::#
################################`,
    solution: 'DDDDDRALUUURRRRRRRRRRRRRRURRRRRRRRRDRDDRLLDRRRRUULLLLLLLLURDDLRDRdlAULLDRRRRRRRRRRDDUUULUUULRRDDDDDDDDDLLLULLLLLLUDLLLLLLLLLLLLLLALLUULLL',
  },
  {
    id: '3-4', name: 'Short Fuse', quota: 5, secretTo: '3-S1',
    intro: [
      'WREN: Company blasting charges. Stencilled, numbered, and left lying about.',
      'ECHO: A tap of the hammer wakes one. Then you have about as long as it takes to regret it.',
    ],
    hint: 'A charge that drops down a shaft goes off where it lands. One pushed over an open shaft is wasted: hook it across.',
    map: `
##############################
########## ::g:::::::::::g:::#
#P   O    o#:::O:::::o:::::::#
############:::::::::::::::g:#
############### ##############
############### ##############
###############o##############
########v######:##############
#             S              #
# g       O O    O       gg  #
##### ############## ### #####
##### ############## ### #####
#Qg  o g##########R o###o   E#
##############################`,
    solution: 'RRRRRRARlUURRRURRRRDDRlRADDDDDRDRRURRRRDWlARDlAULLDRURRDRdlALADDDUUURRLLLLLLLLLLLLLLULLLDLALLLLDrARADDDRRLLUUURRRRRRRRRRRRRRRRRRRDDDRRRR',
  },
  {
    id: '3-5', name: 'Powder Line', quota: 8,
    intro: [
      'WREN: Four charges stacked in a cupboard. Who stores them like that?',
      'ECHO: People who will not be standing here when one goes off. Take them out one at a time.',
    ],
    hint: 'Charges set each other off. Hook them out singly, and hook them across any shaft you have already opened.',
    map: `
##################################
#P  ::::g:::::o::::::::g::::     #
#::::::o::::::::::g::::::::: S   #
#:::g:::::::o:::::::::::o:::## ###
#::::::::::::::::g::::::::::## ###
#:::::o::::::::::::::::::g::##O###
##############################o###
#############v################:###
#####                            #
#OOOO               g      g    g#
########## ###### ###### #########
########## ###### ###### #########
##########o###### ###### #########
#####g g  o g##E o######o R#######
##################################`,
    solution: 'RRRDDUURRRRRRRRRDRRRRRDDLUUURRRRRRRRDDDDUUURRRRRDArDDDDDRRDLALLLLLLLLLLLLLLLLLLLLLALLULLDRRURRRRDWlARDlAULLDRRRRURRDRdlALDRDDDLL',
  },
  {
    id: '3-6', name: 'The Watchers', quota: 8,
    intro: [
      'WREN: Statues. With their eyes open. I hate that they kept the eyes.',
      'ECHO: They only see in straight lines, and never through earth or stone. Dig around their gaze.',
    ],
    hint: 'Stay out of a statue\'s row and column, or keep a boulder between you. Gems in its sight can be hooked from a side tunnel.',
    map: `
################################
#P  ::::::::::::::o::::::::o:g:#
#::::::g:::::::::::::::::::::::#
#::              g    g   g   t#
#::::::::o:::::::::::::::::::::#
#::g::::::::::::::::::g::::::::#
#S #############################
#  ::::::::o:::::o::::::o::::::#
#  ::::::::::::::::::::::::::::#
#                         LL  t#
########################### ####
#:::::::::::::::::::::::::: :::#
#::::::g:::::::::::::::::::::::#
#t     g     g   o   g        t#
#::::g::::::::::::::::::::: ####
#E  ::::::::::g::::::::::::  LR#
################################`,
    solution: 'DDDDDDDDUURRRRRRRRRDRRURRRRDRRURRRRRDRRLLDRRLLAULLDRRRRRRDDDDLALLLLLLLLLLLDDLULULAADLLLLLLLUUURRRRRRRRRRRRRRRRRRRRRRUUUULLLLLLLLLLLLLLLLLLLLLLLLLUURUURADDLLDDRRRRRRRRRRRRRRRRRRRRRRRRRDDDDDDDDLLLLLLLLLLLLULLDLLLLLLLLLLLL',
  },
  {
    id: '3-7', name: 'Company Iron', quota: 3, secretTo: '3-S2',
    intro: [
      'WREN: Those are not statues. Statues do not turn their heads.',
      'ECHO: Company automatons. Two good knocks apiece. And count your heavy things: slag only swallows one each.',
    ],
    hint: 'A charge fills slag as well as a stone. Park the stone on the plate, push the charge through, then hook the stone back through the gate from inside.',
    map: `
############################
#P        %Q################
#     h     #    ###E#######
# go g a O  A    L gg L R ##
############################`,
    solution: 'DDR' + 'URRRD' + 'ULLLD' + 'RRRR' + 'URRD' + 'RRRRRRRR' + 'RRRRLLLL' + 'LLLA' + 'RWlARWlA' + 'ULLD' + 'RRRRRRRR' + 'RRRW' + 'LLLU',
  },
  {
    id: '3-8', name: 'The Crucible', quota: 5,
    intro: [
      'ECHO: This is where they poured the rim of the Hollow Sun. The slag never quite set.',
      'WREN: Two stones above, two pools below, and three bellows in between. Fine.',
    ],
    hint: 'Each pool in the floor wants a stone. The second stone lands on a bellows block: push it off, then nudge it into the pool.',
    map: `
############################
#P  o     g     o     g    #
#   :           :          #
#S        v     v     v    #
#                         ##
#  g    g          g     dE#
####L#########L#############
#R   g ######   j  g  ######
############################`,
    solution: 'RRDRR' + 'WWWWWW' + 'LDDDDD' + 'LLLW' + 'RRR' + 'LUU' + 'L' + 'RRRRR' + 'UUURR' + 'RRRRR' + 'RR' + 'L' + 'WWWWW' + 'RDDDL' + 'L' + 'WW' + 'LDD' + 'RRRRR' + 'LLLLL' + 'UU' + 'RRRRR' + 'RRRRRRRR',
  },
  {
    id: '3-9', name: 'The Slagworks', quota: 4,
    intro: [
      'WREN: One lever, and every grate in the place answers to it.',
      'ECHO: The founders liked a single hand on the works. What it opens here, it shuts there. Choose your order.',
    ],
    hint: 'Fetch the ruby before pulling the lever. The lever drops the stone into the slag pool and seals the ruby grate.',
    map: `
############################
#P      g        g         #
#                         y#
#t   g       :o:           #
#### #########Y#############
#RN  g   h    L    g      E#
############################`,
    solution: 'RRRRDDRRR' + 'U' + 'R'.repeat(9) + 'DU' + 'R'.repeat(8) + 'L'.repeat(21) + 'DDDR' + 'LLLLW' + 'RRUUU' + 'R'.repeat(21) + 'AWWWWWW' + 'L'.repeat(21) + 'DDD' + 'R'.repeat(22),
  },
  {
    id: '3-10', name: 'The Casting Hall', quota: 4, secretTo: '3-S3',
    intro: [
      'ECHO: The moulds below are plugged with stone no hand can shift. The founders cleared them from above.',
      'WREN: With powder. Past the bellows. Of course.',
    ],
    hint: 'Push each charge into the shaft above a pair of stones. Cross the bellows only while they rest, or the charge lights early.',
    map: `
############################
#P   O     O      O     g  #
## ###### ###^## ###^## ####
## ###### ###### ###### ####
#S  g    oo  g  oo g g oo R#
#Q%#################E#######
############################`,
  },
  {
    id: '3-11', name: 'Vane\'s Drill Line', quota: 4,
    intro: [
      'WREN: Crates, rails, a foreman\'s desk. They are nearly through to the heart of it.',
      'ECHO: Two locks on the last door, and the Baron keeps a key at each end of his works.',
    ],
    hint: 'West: drop the charge onto the stone plug. East: drop the stone into the first pool, climb down for the key, then walk round and push the corridor stone into the far pool for the ruby.',
    map: `
############################
#t    O      P    o        #
### ######### ######## #####
### ######### ######## #####
#k oo    g        g o Lj LR#
#############D##############
#############d##############
#  g   h          g   g   E#
############################`,
    solution: 'LLLLLLLLL' + 'WWWW' + 'LDDDLL' + 'R'.repeat(12) + 'UUU' + 'RRRR' + 'RRRR' + 'WW' + 'RDDDRLUUU' + 'L'.repeat(9) + 'DDD' + 'RRRRRR' + 'RRRRR' + 'RRW' + 'L'.repeat(12) + 'DDDDD' + 'R'.repeat(13),
  },
  {
    id: '3-12', name: 'The Forge Colossus', quota: 0, boss: 3,
    intro: [
      'WREN: That is not an automaton. That is the thing they built the automatons to look like.',
      'ECHO: The Forge Colossus. It cast the Hollow Sun and nobody ever told it to stop guarding it.',
      'ECHO: It never looks up, little wren. The founders left stones in the ceiling.',
    ],
    hint: 'Climb into the ash under the ceiling stones at the far end and let it come to you: it digs straight through, and every stone it undermines lands on its head. Never walk toward it in the tunnel.',
    solution: 'UUU' + 'W'.repeat(50) + 'D' + 'L'.repeat(23),
    map: `
############################
#   o  o  o  o  o  o  o    #
#  ::::::::::::::::::::::  #
#E                        +#
#                          #
#  W                    P  #
#HO                      O #
############################`,
  },
  {
    id: '3-S1', name: 'Borrowed Fire', quota: 2,
    intro: [
      'ECHO: A charge is holding that gate open. You want the gate open. You also want the charge.',
      'WREN: You are enjoying this.',
    ],
    hint: 'Walk through, turn around, and hook the charge through the gate before it shuts.',
    map: `
########################
#P    g   #  g      g E#
#         #            #
#   O  a  A            #
################### ####
################### ####
###################o J##
########################`,
    solution: '',
  },
  {
    id: '3-S2', name: 'One Stone, Three Doors', quota: 2,
    intro: [
      'WREN: One boulder. Two gates, a hole in the floor, and a puddle of slag.',
      'ECHO: Then it had better be a well-travelled boulder.',
    ],
    hint: 'You cannot push it over the hole, but from the far side you can hook it straight onto the plate.',
    map: `
##############################
####################  E#######
#P       #         #    ######
#g o  a  A     gb  B   g L J #
############# ################
############# ################
##############################`,
    solution: '',
  },
  {
    id: '3-S3', name: 'Two Hands', quota: 2,
    intro: [
      'WREN: Two grates in front of one jet, and I only weigh as much as one of me.',
      'ECHO: Then find something else in this room that is heavy and has no plans.',
    ],
    hint: 'Both plates must be down when the bellows fire: a boulder on one, you on the other.',
    map: `
##########################
#P ::::o:::::::g:::::::::#
#:::::::::g::::::::::::::#
#                        #
#     a         b      E #
############ #############
########>ABOo gJ##########
##########################`,
    solution: '',
  },
];
