import type { LevelDef } from '../../sim/sim';

export const W4: LevelDef[] = [
  {
    id: '4-1', name: 'The Sleeping Gate', quota: 7,
    intro: [
      'WREN: A whole city, under the ice. Nobody put THIS on a map.',
      'ECHO: Mind the floor. Glacier ice does not let go until something stops you.',
    ],
    hint: 'On ice you slide until something stops you. Plan each slide from the place the last one ends.',
    map: `
##################################
#P  :::o:::#IIIII#IIIIIIII#:::::g#
#::::::::g:#IIIIIIIIII#III#:::::g#
#::o:::::::#I#IIIIIIIIIIII#::o:::#
#:::::g::::#IIIIIII#IIIIII#::::::#
#::::::::o:#IIIIgIII#III#I  :::::#
#::g:::::::SIIII#IIIIIIII##::::o:#
#:::::::::o#IIIIIIIIII#III#::::::#
#::::o:::::#II#IIIIIIIIIIR#::::::#
#:g::::::::#IIIIIIg#IIIII##::g:::#
#::::::g:::#IIIII###IIII#I#::::::#
#::::::::::#IgIIIIIIIIIIII#:::::E#
##################################`,
  },
  {
    solution: 'RRRRRDRRDlRULLDURRDLULLDURRDLULLDURRDLULLDURRDLULLDURRDLDUDLDLDRRAAAAAAALAAAAAAAUURRRRRRRRRRRRRUlRADLLLLLLLLLLLLDUDLDLDRRAAAAAAULAAAAAAALDDRAAAUDAARAAAAAUAALDULAARAAUURAAAAAAUULRDDAU',
    id: '4-2', name: 'The Frozen Canal', quota: 8, secretTo: '4-S1',
    intro: [
      'ECHO: The canal froze mid-flow. Whatever you shove onto it keeps going.',
      'WREN: So does whoever steps on it. Noted. Painfully.',
    ],
    hint: 'A boulder pushed onto ice slides until it meets a hole, a plate or a wall. The canal needs more than one.',
    map: `
####################################
#P ::::o::::::o::::::::g:::o::::g::#
#::::::::::g:::::::::::::::::::::::#
#:::g::::::::::::#:::::::::g:::::::#
#  #################################
#  IIIIIIIIIIIIIIIIIaIIIIIIIIIb#gg #
#A######### ###################### #
#SIIIIIIIII#IIIIII#IIIIIIIIIIIIIIII#
#IIII#IIIIIIIIIIIIIIIIII#IIIIIIIIII#
#II#IIIIIIIIIIgIIIIgIIIIIIII#IIIIII#
#II#IIIIIIIIII#IIII#IIIIIIIIIIIIIIE#
###IIIII#IIIIIIIIIIIIII#IIIIIIIIBR##
#Q%III#IIIgIIIIIIIIIgIgIIII#IIII####
####################################`,
  },
  {
    id: '4-3', name: 'Hall of Statues', quota: 6, tool: 'frost',
    intro: [
      'ECHO: Those statues are not asleep. Stand in their line of sight and they spit frost.',
      'WREN: Then I walk behind something they cannot see through. What is in the chest?',
      'ECHO: A colder hammer. Hit something that moves and it will stop moving.',
    ],
    hint: 'Statues cannot see past a boulder or a frozen creature. A frozen creature is a block: push it, drop it, park it on a plate.',
    map: `
##################################
#P    #        m    #:::o::::g::o#
#     #### ######## #::::::::::::#
#     T            a :::::g::::::#
###############A##################
#g:::::::::::#S o               t#
#E::::o:::::g################# ###
#::g::::::::::::::o:::::g::::# ###
#::::::::o:::::::::::g:::::::# ###
#:::g::::::::::o:::::::::::::# ###
#::::::::::::g::::::::::#::::  ###
## #####################R##### ###
#        m                    t###
##################################`,
  },
  {
    solution: 'RRRRRRDRDDRRRRUURRDRADLLLLULAUDRRUUURRRRRDRdRRLLDRRRRRUURUURRRRRRRRDDDDLLLAURRRUURRRDDDDDDLLLLDLLDLLLULULLLLLLLLLLDLLLLLLLLLLLLL',
    id: '4-4', name: 'Cold Shoulders', quota: 7,
    intro: [
      'WREN: Three plates, all at the bottom of flooded pits. Who builds a lock like that?',
      'ECHO: Someone whose guards could fly. Yours can sink, once they are cold enough.',
    ],
    hint: 'Living creatures never fall and never enter water. Frozen ones do both. Freeze each guard over its pit, or push it there.',
    map: `
####################################
#P  ::g::# #::o:::o:################
#   :::::#n#::::::::###         ####
#   ::g::# #::::::::### ####### ####
#                   A   ####### B  #
#:::g::::# ##########S# ####### ## #
#::::::g:#~############   r     ## #
#::g:::::#~################~######S#
##########a################b###### #
#R C      #::::::o:::::::::#::g::: #
####   h   :::g::::::::::o:::::g:: #
#E         :::::::::::::::::g::::: #
# +                 :::::g:::::::: #
#              h    :::::::::::::: #
######~#############################
######c#############################
####################################`,
  },
  {
    solution: 'RRRRRRRRRRRRRRRRRRRRRRRLLLLUULLLLLLLLLLLLLLLLLLLDDRAAAAAAADDLLLLLLLLLRRRRUURRRRRDDDLAULAAAAARAAAAAAAARAAADDLAALLALLLLLLLLLLLDDDLAAAAL',
    id: '4-5', name: 'The Skaters', quota: 7,
    intro: [
      'WREN: Three frozen canals, and the only doors are halfway along. I just sail past them.',
      'ECHO: The skaters do not. A skater that stops skating is a very convenient wall.',
    ],
    hint: 'You only stop on ice when something is in the way. Freeze a skater below a window, or push a block down the canal and let it rest where you need it.',
    map: `
################################
#######################o########
#P   g      g   g      : g #####
# ################# ############
# IIIIIIIIIIIIIIIIIIIIIIIIIIIIm#
##########o####### #############
#########g:          g##########
############## ### #############
##mIIIIIIIIIIIIIIIIIIIBIIIIIIII#
##~########################### #
##b#############  g  g  g  g  S#
################ ###############
####EmIIIIIIIIIIIIIIIIIIIIIIIIm#
######U######################R##
################################`,
  },
  {
    solution: 'RRRDDRDDDDDDLLLRDDDRRRDDRRRRRLLLUDRUDLLRDlARDlARDlAULLDRRRDDDDDDDUDRAAAAAAAARUUUULLLLLLLLLLLLLLLLUUUUUUUURARRRRRRRRARRRRRRRR',
    id: '4-6', name: 'The Statue Garden', quota: 8, secretTo: '4-S2',
    intro: [
      'ECHO: Three statues, three long walks straight toward them. I would not.',
      'WREN: I am not walking. Something else goes first, and I hide behind it.',
    ],
    hint: 'Send a boulder down the ice ahead of you: it stops against the statue and hides you. In the shaft, the thing that flies can be made to fall.',
    map: `
####################################
#P  :::o::::########################
#:::::::::g:#Q%%   g     +    g  E##
#:::g:::::::#### # #################
#:::::::::::#### # #############R###
#::o:::::g::#### # IIIIIIIIIIIIIImt#
#:::::::::::#### ###################
#::::g::o:::####n###################
#:::::::::::#### ###################
#:g:::::::::#### ###################
#:::::o:::g:####    g    h   g  S###
#:::::::::::#### ############### ###
#::g::::o:::####t############### ###
#:::::::::::#################### ###
#::::g::::::IIIIIIIIIIIIIIIIIIIIIIt#
####################################`,
  },
  {
    id: '4-7', name: 'The Snow Vault', quota: 3,
    intro: [
      'WREN: The whole floor is one sheet of ice. Somebody polished it.',
      'ECHO: You will not stop until something stops you. Choose your walls before you choose your direction.',
    ],
    hint: 'Plan each slide by where it ends. The ruby chest is one of the blocks in the rink: slide up beside it, then walk into it.',
    map: `
#####################
#PIIIII#I#IIII#######
# IIIIIIRIIIII#######
# IIIIIIIII#II#######
# II#II#II#III g g E#
# IIII#II#IIII#######
#gI#IIII#III#########
#####################`,
  },
  {
    id: '4-8', name: 'Thin Ice', quota: 3,
    intro: [
      'ECHO: Ice remembers every push. Give a stone one shove and it keeps the idea.',
      'WREN: Until it meets something with a different idea.',
    ],
    hint: 'Top lane: shove the stone onto the ice and it rides to the plate. Bottom lane: it stops at the slag, so slide after it and push once more.',
    map: `
############################
#P                ##########
# o IIIIIIIIIIa g A  g  R ##
# ##########################
# o IIIIIIIIIIIIIIL g g  E #
############################`,
    solution: 'RRRRRRRDDlARAAULDDlARRDlAURRDRALLLLlAAAAULLLDDDRRRAAAAARURRRRRRR',
  },
  {
    id: '4-9', name: 'Cold Storage', quota: 2,
    intro: [
      'WREN: That one walks back and forth across the plate all day and the gate just flickers.',
      'ECHO: Then stop it walking. A frozen thing is as heavy as a stone, and it stays where you leave it.',
    ],
    hint: 'Freeze the walker while it stands on the plate. Or do it the slow way: push the stone off the upper ledge and roll it over.',
    map: `
############################
#P o        ################
# #####     ################
#S    m  a  A   g  g  R   E#
############################`,
  },
  {
    id: '4-10', name: 'The Frozen Lock', quota: 2, secretTo: '4-S3',
    intro: [
      'ECHO: The key is out on the ice. It will stop you, at least, which is more than the ice will.',
      'WREN: And the door is in the last place I can aim at. Naturally.',
    ],
    hint: 'A key on the ice is a place to stand. Reach it first, then work down to the bottom row and slide right. Above the far room, one wall is false.',
    map: `
#####################
#PII#IIk#IIII########
# IIIIIIIIIIII#######
# IRIIIIIIII#I#######
# IIIIIIIIIII########
# #IIIIIIIIIII##%Q###
# ###IIIII#IIIDg g E#
#####################`,
  },
  {
    id: '4-11', name: 'The Long Winter', quota: 2,
    intro: [
      'WREN: Bigger rink. Same key problem. I am starting to dislike the people who lived here.',
      'ECHO: They disliked themselves, little wren. That is why they made it hard to get in.',
    ],
    hint: 'Work across the middle rows to the key, then find the long slide along the sixth row to the door.',
    map: `
#######################
#PII##III###IIII#######
# IIRII#IIIIIIII#######
# II#IIII#IIIIII#######
# I#IIIkIIIIIIII#######
# II#IIIIIIIIII########
# I#IIIIIIIIIIIIDg g E#
# III#III#IIIIII#######
#######################`,
  },
  {
    id: '4-12', name: 'The Glacier Matriarch', quota: 0, boss: 4,
    intro: [
      'WREN: She is the glacier. The whole hall is her.',
      'ECHO: She will not move for you. But there is a lane of clean ice between you and her, and a shelf of stones above it.',
      'ECHO: Watch the ceiling. And whatever she sends at you, your hammer can turn into ammunition.',
    ],
    hint: 'Push a stone left off the shelf, climb down behind it and shove it onto the ice lane: it slides into her. Frozen imps slide just as well.',
    map: `
##########################
#                        #
#  o o o o o o           #
#  ############          #
#P                      +#
#    IIIIIIIIIIIIIIIIW  E#
##########################`,
  },
  {
    id: '4-S1', name: 'Skater\'s Waltz', quota: 1,
    intro: [
      'ECHO: A small rink. The builders\' children played here.',
      'WREN: Their children were better at this than I am.',
    ],
    hint: 'Go down the left side first, then zigzag up through the middle of the rink to the top row.',
    map: `
##################
#PII#III#II  gJ E#
# I#II#IIII#######
# #IIIIIIII#######
# #IIIIIIII#######
# III#III#########
##################`,
  },
  {
    id: '4-S2', name: 'The Stopper', quota: 2,
    intro: [
      'WREN: The way up is one step short of the wall. I slide straight past it every time.',
      'ECHO: Then send something ahead of you to take up the last step.',
    ],
    hint: 'Push the stone onto the ice first. It parks against the far wall, and you stop right under the opening.',
    map: `
####################
#############g  J E#
############## #####
#Pgo  IIIIIIIIII####
####################`,
  },
  {
    id: '4-S3', name: 'Cold Key', quota: 1,
    intro: [
      'ECHO: One key, frozen where it fell. One door.',
      'WREN: And a floor that argues with every step. I know this game now.',
    ],
    hint: 'The key sits in the third row near the right side. Come at it from above or below, then slide along the fourth row to the door.',
    map: `
###################
#PII#IIII##I#######
# IIIIIIIIII#######
# #IIIIIIIkI#######
# IIIIIIIIIIDgJ  E#
# IIIIII##II#######
###################`,
  },
];
