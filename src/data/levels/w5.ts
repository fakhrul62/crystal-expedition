import type { LevelDef } from '../../sim/sim';

export const W5: LevelDef[] = [
  {
    id: '5-1', name: 'The Brass Throat', quota: 8,
    intro: [
      'WREN: Brass. Miles of it. Somebody built the inside of the world.',
      'ECHO: Those rings are doors, little wren. They carry you. They will not carry stone.',
    ],
    solution: 'RDDRRRRRURRDRDDDDDLLLLLUULLLRRRRRRRRRRDDRRRRRRDRRULLLLDRRRRULLLLLLDRRRRRRULLLLLLLLUURRRRRRRRRRRRRRUULLLLDDRRRRRRRRDLLRRRRRRRRRUURLLLLLLLLDLLLLLLLLLLLLLLLDDDDDDRRRRRRRRRRRRRRD',
    hint: 'The rings move only you. Send the boulders down the chute, then walk around above the corridor to push them the other way.',
    map: `
################################
#P  ::::g::::##)         #######
#:::o:::::o::##   o o o  #######
#::::::g:::::###########.#######
#:o:::::::g::#########     #####
#::::o:::::::######### # # #####
#:g:::::::::S a           LL  [#
#::::::o:::::##A################
#::::g::::::(##:::::o::::g:::::#
##############::::::::::o::::::#
#g        gR##:g::::o:::::::g::#
#  ]        ##::::::::::o::::::#
#g        g ##::::g::::::::::::#
#############################E##
################################`,
  },
  {
    id: '5-2', name: 'The Turning Key', quota: 9, tool: 'pulse',
    intro: [
      'ECHO: That chest hums. Open it, and then be careful what you stand under.',
      'WREN: You say that about everything.',
      'ECHO: This time, also be careful what you stand over.',
    ],
    hint: 'The pulse makes every loose thing fall upward. A boulder you cannot push can still be sent to the ceiling.',
    map: `
####################################
####### #### ###########a###########
#P  T  o:                    A    ##
############o###o#########bB##### ##
############g###g##########R##### ##
################################# ##
#:::::::::g::::::o::::::::::::::: :#
#::o::::::::::::::::::g:::::o::::: #
#::::::#####o#####:::::::::::::g:::#
#:g::::#g  ggg g #::::o::::::::::::#
#::::::###########:::::::::g:::::::#
#E:::::::::::o:::::::::::::::::::::#
####################################`,
  },
  {
    id: '5-3', name: 'Counterweights', quota: 8, secretTo: '5-S1',
    intro: [
      'WREN: Two stones in a hole, a gap in the floor AND the ceiling, and a plate up a chimney.',
      'ECHO: One stone to mend the road. One to ring the bell.',
    ],
    hint: 'A boulder dropped into the gap becomes floor for the next one. Then send the second up the chimney.',
    map: `
##################################
################:::::g::::::::::E#
#############b##::o::::::o:::g:::#
############# ##:::::::::::::::::#
######### ##  ##::::g:::o::::::::#
#P     g  g   ##:o::::::::::o::g:#
###B#o###### ###:::::::g:::::::::#
### #o##########::g::::::::::::::#
### #g##########:::::::o:::::g:::#
### ###########  ::::::::::::::::#
### #a######### ##################
#g% g     AR### ##################
#Q# #o###o##### ##################
### ########### ##################
###      g      ##################
##################################`,
  },
  {
    id: '5-4', name: 'Starglass Wells', quota: 4,
    intro: [
      'ECHO: Every stone in this gallery sits in a well. Some wells open upward. Some open down.',
      'WREN: So whichever way I tip the world, half of them get in my way.',
    ],
    hint: 'Flip only while standing between two wells. For the ruby: pass the second well, flip so its stone rises into the gallery, shove it left, and climb down the empty well.',
    map: `
############################
###### ####### #############
###### ####### #############
#P  g o g   g o g        E #
########## ####### #########
##########o#######o#########
##########R#################
############################`,
  },
  {
    id: '5-5', name: 'Upward Fuse', quota: 9,
    intro: [
      'WREN: Powder charges. Lying around loose. Inside a machine.',
      'ECHO: A charge goes off when it lands. It does not care which way it fell.',
      'ECHO: So before you pulse: what is free to fall, and what is it next to?',
    ],
    hint: 'A charge under a low ceiling cannot fall upward, and nothing can rise through you for a breath or two. Think before you take the gem that sits on a charge.',
    map: `
########################################
###R##a##########::::::::g::::::::::::E#
### ##    #######:::o::::::::::o:::::::#
###oA  PO       #::::::::::O:::::::g:::#
######o####### O#:::g::::::::::::::::::#
#######b###### ##::::::######::::o:::::#
####### ######o##::::::#ggg o:::::::O::#
####    g    So##::::::######::::::::::#
#### ##oO### ####::o:::::::::::::g:::::#
#### ####### ####::::::::O:::::::::::o:#
## B    g    ####:::::g::::::::::::::::#
## ##############::::::::::::o:::::g:::#
##       g       ::g:::::::::::::::::::#
#################::::::::::::::::::::::#
########################################`,
  },
  {
    id: '5-6', name: 'Powder Ceiling', quota: 3, secretTo: '5-S2',
    intro: [
      'WREN: Two charges, two shafts, two piles of stone in the gallery overhead.',
      'ECHO: And one thing to remember, little wren: when the world turns over, every charge in the room lets go at once.',
    ],
    hint: 'Each wedged stone sits beside the top of a shaft. Park a charge at the bottom of both shafts before you flip gravity even once, and stand clear when you do.',
    map: `
########################
#Eo ########### oR######
### ########### ########
### ########### ########
#P                   ###
#  g  O  g   O g    +%Q#
########################`,
  },
  {
    id: '5-7', name: 'Ceiling Tide', quota: 2,
    intro: [
      'ECHO: The way out is up a flue full of slag. Two cells of it.',
      'WREN: And three stones on the floor. One of them is for something else, I take it.',
    ],
    hint: 'Flip gravity and push stones along the ceiling: that carries them over the floor pit and into the flue. Two for the flue, one into the pit for the ruby.',
    map: `
##########################
####################E#####
####################L#####
####################L#####
#P                       #
#                        #
#                        #
#  o o o     g     g     #
###########L##############
#######R   g  ############
##########################`,
    solution: 'DDRRRRRD' + 'RRRR' + 'W' + 'RDD' + 'LLLLW' + 'RRRUU' + 'RR' + 'RRRRRR' + 'G' + 'UU' + 'L'.repeat(15) + 'U' + 'R'.repeat(15) + 'W' + 'D' + 'L'.repeat(17) + 'U' + 'R'.repeat(17) + 'WW' + 'RUUU',
  },
  {
    id: '5-8', name: 'The Orrery', quota: 3,
    intro: [
      'WREN: Two rooms and no door between them. Just those humming rings.',
      'ECHO: The rings will carry you. Not stone. Whatever the stone has to do, set it up before you leave it.',
    ],
    hint: 'In the far room push the stone to the right-hand end: it holds the floor plate now and the ceiling plate when you flip. Flip only after you have walked past the well in the first room.',
    map: `
#########################
##############RB      a #
##############          #
#P ( g   A gE#          #
###### #######          #
######o#######) o  g  bg#
#########################`,
    solution: 'RR' + 'URRRRRD' + 'URRRRD' + 'U' + 'L'.repeat(8) + 'D' + 'RRRRRR' + 'UUUU' + 'LLLLL' + 'L' + 'LW' + 'DDDD' + 'L' + 'RR' + 'RRR' + 'G' + 'WWWWW' + 'RRRR',
  },
  {
    id: '5-9', name: 'Brass Lungs', quota: 2, secretTo: '5-S3',
    intro: [
      'ECHO: The key is behind stone. The charge is beside you. The moment you tip the world, the charge leaves.',
      'WREN: So it had better be standing in the right place when I do.',
    ],
    hint: 'Push the charge two steps right so it sits under the narrow shaft, step back to the wall, then flip. After the key, one of the walls in that alcove is false.',
    map: `
##########################
#k oo%Q####### ###########
#### ######### ###########
#PO  g        o      D gE#
################## #######
##################o#######
##################R#######
##########################`,
  },
  {
    id: '5-10', name: 'Negotiable Down', quota: 3,
    intro: [
      'WREN: Ice on the floor. Ice on the ceiling. Of course there is ice on the ceiling.',
      'ECHO: A stone slides wherever down happens to be. And anything lying in its lane will stop it short, so tidy up first.',
    ],
    hint: 'Collect the crystals before sliding anything. Floor lane: slide the stone to the slag and push once more. Then flip: the stone in the pit rises, and the ceiling lane carries it to the plate.',
    map: `
########################
#   IIIIIIIIIIIa########
#P      g   g   AR######
#  o IIIIIIIIIIIL  g E##
##o#####################
########################`,
    solution: 'R'.repeat(7) + 'DU' + 'RRRR' + 'DU' + 'L'.repeat(10) + 'D' + 'RR' + 'W'.repeat(8) + 'R' + 'W'.repeat(10) + 'R' + 'W' + 'RRR' + 'G' + 'LLL' + 'L' + 'W'.repeat(12) + 'LL' + 'U' + 'L' + 'U' + 'WW' + 'RR' + 'W'.repeat(12) + 'D' + 'R'.repeat(12) + 'R' + 'RW' + 'D' + 'RRRRR',
  },
  {
    id: '5-11', name: 'The Governor\'s Stair', quota: 3,
    intro: [
      'ECHO: Past this room is the governor. Past the governor is... well. Me.',
      'WREN: Then stop narrating and tell me which way is up.',
      'ECHO: Whichever way you say it is, little wren. That is rather the point of you.',
    ],
    hint: 'Flip to lift the first stone out of your way, then take the ring. Up on the ceiling, push the right-hand stone into the flue first. Flip back and roll the other into the floor pit for the ruby.',
    map: `
##########################
####### ############E#####
####### ############L#####
#P  g  o  g  (#)         #
###############          #
###############  o o g   #
#######################L##
#######################R##
##########################`,
  },
  {
    id: '5-12', name: 'The Hollow Engine', quota: 0, boss: 5,
    intro: [
      'BARON VANE: Miss Calloway! You are just in time to watch the sun come up. Permanently!',
      'ECHO: He has wired himself into the governor. Stones from above, stones from below: it cannot guard both.',
      'WREN: Grandmother. Hold on. I am nearly there.',
    ],
    hint: 'Push shelf stones into the gap above the Engine. Roll floor stones underneath it and flip gravity. Keep moving: it aims at where you are standing.',
    map: `
###########################
#                         #
#  o o o o     o o o o    #
#  ########## ##########  #
#+                       +#
#            W            #
#                         #
#                         #
#P o  o  o       o  o  o E#
###########################`,
    solution: 'U'.repeat(7) + 'R'.repeat(7) + 'D' + 'RRRR' + 'W' + 'U' + 'L'.repeat(6) + 'D' + 'R'.repeat(6) + 'W' + 'U' + 'L'.repeat(8) + 'D' + 'R'.repeat(8) + 'W' + 'U' + 'L'.repeat(10) + 'D' + 'R'.repeat(10) + 'W' + 'U' + 'RRRR' + 'D' + 'LL' + 'WWWW' + 'U' + 'R'.repeat(11) + 'D'.repeat(7),
  },
  {
    id: '5-S1', name: 'Race the Plug', quota: 2,
    intro: [
      'WREN: One stone drops out of my way, and the next one rises into it. Side by side. No room to wait.',
      'ECHO: The second well is deep. Stones are not fast. You are.',
    ],
    hint: 'Stand right beside the first stone, flip, and run. The stone from the deep well takes a few seconds to arrive.',
    map: `
####################
##### ##############
##### ##############
#P g o  g   J    E #
###### #############
###### #############
###### #############
###### #############
######o#############
####################`,
  },
  {
    id: '5-S2', name: 'Upside-Down Wells', quota: 2,
    intro: [
      'ECHO: Two plates in the roof of one well. You have seen this riddle before, the other way up.',
      'WREN: Round things roll off round things. Even on the ceiling.',
    ],
    hint: 'Collect the floor crystal, flip, and push both stones along the ceiling into the well, nearer one first. The second rolls into the side pocket.',
    map: `
####################
##########ab########
##########  ########
#            ABgJ E#
#            #######
#P o  o  g   #######
####################`,
  },
  {
    id: '5-S3', name: 'Over and Under', quota: 1,
    intro: [
      'WREN: A fang of brass hanging from the roof, a slag pit in the floor just past it.',
      'ECHO: Under the one, over the other. You only get to change your mind once in between.',
    ],
    hint: 'Push the stone along the floor until it is past the hanging block, flip, then push it along the ceiling into the flue.',
    map: `
####################
###############E####
###############L####
#P       #         #
#                  #
#  o   g    L J    #
####################`,
  },
];
