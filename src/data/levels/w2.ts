import type { LevelDef } from '../../sim/sim';

export const W2: LevelDef[] = [
  {
    id: '2-1', name: 'The Drowned Stair', quota: 5,
    intro: [
      'WREN: A library. An entire library, and somebody left the tap running.',
      'ECHO: The Tidewrights filed their books by depth. Mind your breath, and mind what sinks.',
    ],
    hint: 'Stones sink. Something heavy has to sit on each plate at the bottom of the water.',
    map: `
############################
#P   :::go::::#    o       #
#:::::::::::::#  ####~~#####
#::g::::::::g:#     #~~#   #
#:::::::::::::#  g  #~~# E #
#########~#####  S  #~~A   #
#~~~~~~~~~~~~~#     #a~#####
#~g~~~~~#b#g~~#~############
#~~~m~~~###~~~~~############
#B######~~~~~~~#############
#  R   #~~~g~~##############
############################`,
  },
  {
    id: '2-2', name: 'Sluice Hands', quota: 5,
    intro: [
      'ECHO: Sluice levers. One pull opens the bronze gates and shuts the iron ones.',
      'WREN: So every door I open closes another. Charming people, the Tidewrights.',
    ],
    hint: 'A lever can be pulled twice. What fell while it was on stays fallen.',
    map: `
##############################
#P     y#  :g::o:  #~g~#o#~~~#
#       #  ::::::  #~~~#Y#~~~#
#  S               N~~~~~~~g~#
#       #  :::g::  #~g~~~~####
#### ####  ::::::  #~~~~~~A R#
#       ############~~~#a#####
#       #######y##############
#   g  m   Y       N    g   E#
##############################`,
  },
  {
    id: '2-3', name: "The Angler's Reach", quota: 4, tool: 'hook',
    intro: [
      'WREN: A hook on a chain. Finally, something for things I cannot reach.',
      'ECHO: It pulls what is heavy and fetches what is small. Where you stand decides where it lands.',
    ],
    hint: 'Pulled stones stop right next to you. Stand so that "next to you" is a hole.',
    map: `
################################
#############o##################
#P T         o#############   E#
#####A##a#b################   ##
#     ####################### ##
#  S   B R#:::::g:::::  ~~~~ o##
#      ####::o:::::::  #~~~~####
#          :::::g::::  #~~~~~~~#
#  g       ::g:::::::   ~g~m~g~#
################################`,
  },
  {
    id: '2-4', name: 'Powder Stores', quota: 5, secretTo: '2-S1',
    intro: [
      'WREN: Barrels. Why does a library keep barrels of blasting powder?',
      'ECHO: For the shelves that jammed. Strike one and walk away. Or let it fall and stand well back.',
    ],
    hint: 'A barrel bursts when struck or when it lands after a fall. One burst sets off its neighbours.',
    map: `
################################
#P  Sg O    oo        g#########
##############       ###########
##############         #########
##############   O    O#########
################ ### ###########
################ ### ###########
################o###o###########
################R###:###########
#E     S    ::::#g::::::::g::: #
#   g   m   ::o::::::g:::o:::: #
# #######   :::g::::::::g::::: #
# O OOoQ########################
################################`,
  },
  {
    id: '2-5', name: 'Silver Tide', quota: 5,
    intro: [
      'ECHO: Silver locks. The Tidewrights kept the dull books behind bronze and the dangerous ones behind silver.',
      'WREN: Then I want the silver ones. Obviously.',
    ],
    hint: 'A stone lid sits on the second key. Pull it from where a pulled stone has somewhere useful to fall.',
    map: `
##################################
#P   ::g:#~~~~~~~~~~#           o#
#    :::: ~~~~~~~~~~d    ##c####j#
#  S ::g:#~~m~~~~m~~#    #########
##########~~~j~~~~~~#    C  ggU ##
##################### S  #########
#####################d############
#E   #  ::::g:::      #    h   j #
#    #  :::o::::      #          #
#       ::::g:::         ####    #
#~~~~~~~~~~~~~~~~~~~~~#  #Rd     #
#~~g~~~m~~~~~g~~~~m~~~#  ####  h #
##################################`,
  },
  {
    id: '2-6', name: 'The Lock-Keeper', quota: 7,
    intro: [
      'WREN: Two stones, one shaft, and a gate halfway down it.',
      'ECHO: A lock-keeper decides how far a thing may fall. Today that is you, little wren.',
    ],
    hint: 'With the lever on, the iron gate in the shaft catches a falling stone at the upper floor.',
    map: `
##############################
#yP  S      g    Y           #
#############   oo#   g      #
############## ########### ###
#############a      g   g  ###
##############N###########A###
#####~g~~m~~g~~~~~~BR##      #
#####~########b########     E#
#~~~~~~~~~~~~~#:::o:::########
#~~m~~~~~~~~~~:::::::::o::::##
#~g~~~~~g~~~~~:::g:::::g::g:##
##############################`,
  },
  {
    id: '2-7', name: 'Aqueduct Run', quota: 5, secretTo: '2-S2',
    intro: [
      'ECHO: The aqueduct floor is all sluice plates. Shut, they carry weight. Open, they carry nothing.',
      'WREN: So I park a powder barrel over whatever annoys me and pull the rug. I like these people more now.',
    ],
    hint: 'Lever on: roll a barrel out over the stone plug. Walk back, lever off, and it drops.',
    map: `
############################
#     ######################
#P  S ####OOOY      y#######
## ###########NNNNNN########
#                        + #
#~~~~~~~~~~~~~~~~~~~~~~~~~~#
#~~~~~~~~~~~~~~~~~~~~~~~~~~#
#~g~~~~m~~~~~~~~~~~~g~m~g~~#
###############o#o##########
###############:#R##########
#E   S  ::o::::::#:o::::####
#       :::::::g:::::g::%%Q#
#   g   ::g::::::::g::::####
############################`,
  },
  {
    id: '2-8', name: 'The Diving Charm', quota: 9, tool: 'charm',
    intro: [
      'WREN: A charm shaped like a fish bladder. Odile drew one of these in her last notebook.',
      'ECHO: Then she came this way. Breathe, and go down. Stones sink slower than you swim.',
    ],
    hint: 'Dig under the last stone and dive ahead of it. To borrow it for the other plate, hook it back afterwards.',
    map: `
######################################
#P  S  T ~~~~~~~~g~~~~~~~~m~~~~~~~g~~#
###################################~~#
#~~g~~~~~~m~~~~~~~~~~~~~~o~~~~g~~~~~~#
#~##################~#################
#~################################o###
#~~~~~g~~~~~S~~~~~~g~~~~~~m~~~~~g~:###
#::::g::::o:::::::################~###
#::o::::::::g:::::################~###
#::::::g::::::::g:################~###
##################################~###
#E   A   ~~~~~g~~~~m~~~~g~~~~~~~~~a~b#
##############################B#######
##############################R#######
######################################`,
  },
  {
    id: '2-9', name: 'The Flooded Stacks', quota: 5,
    intro: [
      'WREN: I can read the spines down here. "On the Banking of Fires." Cheerful.',
      'ECHO: Stone sinks, little wren. Sometimes that is exactly what you want from it.',
    ],
    hint: 'Push the stone off its shelf so it sinks onto the plate far below. That opens the ruby alcove.',
    map: `
############################
#P   ::::g:::#~~~~~~~~~~~~~#
#::::::::::::#~~g~~~~~o~~~~#
#::::o:::::::~~~~~~~####~~~#
#::::::::::g:#~~~~~~~#R A~~#
######## #####~~m~~~~####~~#
#S           #~~~~~~~~~~~~~#
#~~~~~~~~~~~~#~~~g~~~~~~~~~#
#~~g~~~m~~~~~~~~~~~~####~~g#
#~~~~~~~~~g~~#~~~~~a~~~~~~E#
############################`,
  },
  {
    id: '2-10', name: 'Chain Reaction', quota: 5, secretTo: '2-S3',
    intro: [
      'ECHO: The archivists kept their rarest volume behind a stone no hand could move.',
      'WREN: No hand. Nobody said anything about powder.',
    ],
    hint: 'Push the charge up against the wedged stone, light it with the hammer and back away. Some walls in the key room are not walls.',
    map: `
############################
#P        g     #   g      #
#     ::::      #      ::: #
#  g  ::::      X      :k: #
#               #       :: #
#######D################%###
#S                     #%Q##
#   m       g     O   oR####
#   ########################
#     g   ::::g:::::::   E##
############################`,
  },
  {
    id: '2-11', name: 'The Great Sluice', quota: 5,
    intro: [
      'ECHO: One lever works every grate in this hall. What it opens here, it closes there.',
      'WREN: So whatever I want from behind the closing one, I fetch first.',
    ],
    hint: 'Take the ruby from its alcove before you pull the lever. The lever drops the stone onto the plate that opens the way out.',
    map: `
############################
#P      g             g    #
#                         y#
#    g       :o:           #
## ###########Y#############
#~~~~~~~~~g~~~~~~~~~#~~~~~~#
#~~~~m~~~~~~~~~~~g~~A~~g~~~#
#RN~~~~~~~g~~~a~~~~~#~~~~~E#
############################`,
  },
  {
    id: '2-12', name: 'The Tide Eel', quota: 0, boss: 2,
    intro: [
      'WREN: The water is moving. The whole trench is moving.',
      'ECHO: The Ink-Mother. She never leaves her trench, so whatever you mean to give her has to come from above.',
    ],
    hint: 'Push charges and stones off the ledges while the eel swims underneath. A charge only has to land close.',
    map: `
######################
#P    O  o  O  o    E#
#  ####  ####  ####  #
#H O              o +#
####  ~~~~~~~~~~  ####
####~~~~~~~~~~~~~~####
####~~~~~~W~~~~~~~####
######################`,
  },
  {
    id: '2-S1', name: 'Arm\'s Length', quota: 4,
    intro: [
      'ECHO: A stone on the wrong side of a pit. Pushing will only lose it.',
      'WREN: Then I will not push. I will fish.',
    ],
    hint: 'Stand two steps past the pit and hook the stone across. Then climb round behind it and push it onto the plate.',
    map: `
######################
#  oP      a  A  g J #
####### ####  ########
#  g  # #   g        #
#     # #            #
#E          g        #
######################`,
  },
  {
    id: '2-S2', name: 'Depth Charge', quota: 3,
    intro: [
      'WREN: A stone jammed in a pipe. If I push it I will only jam it harder.',
      'ECHO: Charges go off when they land. Even underwater. Especially underwater.',
    ],
    hint: 'Do not push the stone. Roll the charge into the flooded shaft and let it land beside the stone.',
    map: `
####################
#P  O ~    g      E#
######~#############
######~#############
# g   ~o    g  J   #
####################`,
  },
  {
    id: '2-S3', name: 'Two Plates, One Well', quota: 3,
    intro: [
      'ECHO: Two plates at the bottom of one well. The Tidewrights enjoyed a riddle.',
      'WREN: Round things roll off round things. You taught me that one.',
    ],
    hint: 'Drop the near stone down the well. Hook the far stone across from the other side and push it in after: it rolls onto the second plate.',
    map: `
####################
# oP o      g      #
###### #############
#~~~~~~~~~#        #
#~~~~#~~~~#  g  J  #
#~g~~#ab~~A B     E#
####################`,
  },
];
