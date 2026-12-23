import type { LevelDef } from '../../sim/sim';

// World 1: Emerald Ruins. The jungle that swallowed the kingdom of Vael.
export const W1: LevelDef[] = [
  {
    id: '1-1', name: 'The Sinkhole Gate', quota: 5, tool: 'compass',
    intro: [
      'WREN: One sinkhole, one frayed rope, one humming box in a dead tree. Good start.',
      'ECHO: Walk into soft earth to dig. Gather the violet crystals; the old gate wants a toll.',
    ],
    hint: 'Dig through the soft earth, collect five gems, then find the gate in the lower right.',
    map: `
######################
#P   :::::::g:::::::##
#    ::::::::::::::::#
#::::::###:::::g:::::#
#::g:::#T  :::::::::g#
#::::::#   :::####:::#
#::::::#####::#R :::g#
#:::g:::::::::####:::#
#::::::::g:::::::::::#
#:::::::::::::::::: E#
######################`,
  },
  {
    id: '1-2', name: 'Stonefall Steps', quota: 7,
    intro: [
      'ECHO: Stones fall when nothing holds them. Push them sideways. Never dig straight under one.',
      'WREN: You could have led with that before I looked up.',
    ],
    hint: 'To reach the chest, drop in between the two stones from above and push the left one into the pit.',
    map: `
########################
#P o    #::::g::::o::::#
####.####:::::::::::g::#
#::: :::::o::::::::::::#
#:g: ::g#::::::o:::::::#
#::: :::#::g:::::::g:::#
#########::::::::::::o:#
#g:::::::::::####:##:::#
#::::::o:::g:#R o o    #
#::::::::::::##.#####: #
#::::g:::::::#######g E#
########################`,
  },
  {
    id: '1-3', name: 'The Rolling Gallery', quota: 9,
    intro: [
      'ECHO: Round things roll off round things, little wren. Mind what you undermine.',
      'WREN: And the thing with the teeth, pacing down there?',
      'ECHO: A burrow-snapper. It cannot climb, and it does not look up. Stones do the rest.',
    ],
    hint: 'Before entering the shaft, clear the cell left of the stacked stone and push it away from the shaft.',
    map: `
##########################
#P   :::::::g::::::::::::#
#    :::::g::::::::::::o:#
#:::::::::g::::o::::::#o #
#:::g:::::o::::::::g::## #
######################## #
#S          o            #
#           :            #
#  g    g    m   g    g  #
#.################.#######
#    ::::::#    m       R#
#::g:::o:::###############
#:::::::g::     g    g  E#
##########################`,
  },
  {
    id: '1-4', name: 'Hammerfall', quota: 7, tool: 'hammer', secretTo: '1-S1',
    intro: [
      'WREN: A hammer. Bronze head, Company stamp filed off. Somebody left in a hurry.',
      'ECHO: Cracked stone breaks, and cracks travel. Look at what a wall is holding up first.',
    ],
    hint: 'The cracked door also holds up the stone above the chest. Fetch the ruby through the low tunnel first.',
    map: `
##############################
#P T XS::::g:::::#############
###### ::::::::::#####ggogg###
#####::::o:::::g:#####XXXXX###
#####:::::::::::::#o         #
#####::g:::::o::: XX#S       #
#####::::::::::::##.#######.##
#####:::::g::::::#R  ######n##
#####::::::::::::###.######.##
#####.##############.#      ##
#Qg%% X    m        .#E g g ##
##############################`,
  },
  {
    id: '1-5', name: 'The Weighing Room', quota: 5,
    intro: [
      'ECHO: Vael built its doors to open for weight, not for people. Find something heavy and patient.',
      'WREN: Heavy, patient, will not wander off. So not me.',
    ],
    hint: 'A gem is heavy enough to hold a plate. Fetch the ruby before you pick up the gem that is holding its gate.',
    map: `
##############################
#P       #          #::::::::#
#        #          #:g:::o::#
# g o    AS  g   o  B::::::::#
######a#####:X#######::::g:::#
#############.#######:::::::o#
#############b#######::::::::#
#####R###############:::g::g:#
#####C###############::::::::#
#                   #::o:::::#
#        g         S ::::::::#
#E       c  m o     #:::g::::#
##############################`,
  },
  {
    id: '1-6', name: 'Keeper of Keys', quota: 6,
    intro: [
      'WREN: One gold key, two gold locks. Somebody in Vael enjoyed watching people choose.',
      'ECHO: A lock is only a wall that asks politely. Notice what the other one is holding up.',
    ],
    hint: 'Spend the first gold key on the door under the stone: the stone opens the way to a second key and the ruby.',
    map: `
##############################
#j o  :::#::::::::g:::::::::R#
##.#:::g:#:o::::::::::o:::k::#
###::::::#::::::g::::::::::::#
####D#######A###o#############
#P              D#############
#  g           #.#############
#   k    g     #.#############
#####d##########a#############
#               #       #    #
# g     m   o   g       B g E#
####################b#########
##############################`,
  },
  {
    id: '1-7', name: 'Thornwalk', quota: 6, secretTo: '1-S2',
    intro: [
      'ECHO: The thorns breathe. Count with them: two seconds out, two seconds in.',
      'WREN: Whoever built a hallway that bites had a very strong opinion about visitors.',
    ],
    hint: 'Wait beside each thorn bed until it sinks, then cross in one go. Push the stone into the notch to hold the gate.',
    map: `
################################
#P   s  g  s  gsss    ww   S   #
##############################.#
#j g s g s g   A  .  w  s  o   #
#############.####a#############
#############.##################
#R sss www ss.  gsss   m g d gE#
######################.#########
###############Q  %%%  g  U#####
################################`,
  },
  {
    id: '1-8', name: 'The Crawling Dark', quota: 7,
    intro: [
      'ECHO: Wall-creepers. They keep one hand on the stone and never let go of it.',
      'WREN: So if I dig them a new wall to follow...',
      'ECHO: Then it follows you home. The hammer settles the argument.',
    ],
    hint: 'A creeper always turns toward the wall on its left. The key is between the gems in the middle block.',
    map: `
##############################
#P  S                        #
#                            #
####.########.##########X### #
#       #         #   r    # #
# ##g## # ::::::: # :::::: # #
# g###g # ::gkg:: # :g##:: #D#
# ##### # :g::::: # ::R#:g # #
#   r   # ::::::: # :::::: # #
#########    r    #        # #
############################ #
#                            #
#E  g    m      g      g     #
##############################`,
  },
  {
    id: '1-9', name: "The Hunter's Garden", quota: 7,
    intro: [
      'WREN: Something in the hedges just stopped moving. I liked it better when it was moving.',
      'ECHO: A thornback. It runs you down, then it has to rest. It will not follow you into soft earth.',
    ],
    hint: 'Hide in the dirt hedges while the hunter rests, then push the garden stone west into the notch.',
    map: `
################################
#P  :::::g:::#                 #
#   ::o::::::S                 #
#::::::::g:::#   ::      :o    #
#::g:::::::::#   :g      ::    #
#:::::::g::::#        ::       #
#::o:::::::::#   +    :g       #
#::::::g:::::#                 #
##############  g     h   o  g #
##################a###A#########
######################.#########
#E  g  sss   g   ww   . sss w R#
################################`,
  },
  {
    id: '1-10', name: 'Hollow Walls', quota: 6, secretTo: '1-S3',
    intro: [
      'ECHO: Some of these walls are only pretending. A gem set in solid rock is a good liar to test.',
      'WREN: And the black jars with the fuse cord?',
      'ECHO: Roll one onto what will not move, tap it with the hammer, and be elsewhere.',
    ],
    hint: 'Walk into the wall beside a buried gem. Push a fire-jar over the wedged stone, hammer it and step well back.',
    map: `
################################
#P    %g%     g       #::::::g:#
#########  #########  #:::o::::#
####g####  #########  %::::::::#
####%####    g    g   #:g::::::#
####%#####.############::::::::#
###  % O     O    ##########%###
###o#############o##########Q###
###:#############:##############
#R    #                        #
#######  ###############  g    #
#######   g     r      g     E #
################################`,
  },
  {
    id: '1-11', name: 'Powder and Patience', quota: 7,
    intro: [
      'WREN: Black powder, sealed in clay. The Company has been here already.',
      'ECHO: A knock from your hammer lights it. Count to one and be somewhere else.',
    ],
    hint: 'Push the stone left onto the red plate to open the gate. The gold key waits in the top right corner.',
    map: `
############################
#P  :::g::::#::::g:::::::k:#
#:::::::::::#:::::::o::::::#
#::::O::::::X::::::::::::g:#
#::::::::g::#:::::::::::::##
#########X###::::::r     R##
#S    g     ################
#   a    o  A    ::::g:::::#
#############    ::::::::h:#
#:::::g::::D     :::g::::::#
#:::::::::::################
#::g::::::::   m   g      E#
############################`,
  },
  {
    id: '1-12', name: 'The Root Warden', quota: 0, boss: 1,
    intro: [
      'ECHO: There it is. The first Heartstone, and the thing the jungle grew around it.',
      'WREN: It is a tree. With opinions.',
      'ECHO: When the ground glows under you, move. And remember what stones do in a shaft.',
    ],
    hint: 'Dig out the plug at the top of the shaft from the side, then push stones into the shaft from each ledge.',
    map: `
###########################
#        ####o####       E#
#P +  o      :     o  o + #
# ########### ########### #
# ########### ########### #
#     o   ::     ::   o   #
# ########### ########### #
# ########### ########### #
#   o                 o   #
############# #############
############# #############
#############W#############
###########################`,
  },
  {
    id: '1-S1', name: 'The Keystone Run', quota: 4,
    intro: [
      'ECHO: One cracked keystone holds this whole gallery up. The page you want is behind it.',
      'WREN: So I break it, and everything above me...',
      'ECHO: Arrives shortly. Do not stop to admire your work.',
    ],
    hint: 'Break the cracked door, grab the gems and the page, then run back west before the stones land.',
    map: `
############################
#####o#o#o#o#o#o############
#####XXXXXXXXXXXXX##########
##### # # # # # #X##########
##### # # # # # #X##########
##### # # # # # #XXXXXXXXXX#
##### # # # # # ##########X#
##### # # # # # #XXXXXXXXXX#
#E P  g   g   g  XgggJ######
############################`,
  },
  {
    id: '1-S2', name: 'The Counterweight', quota: 2,
    intro: [
      'WREN: A plate, a locked gate, and nothing in this room to put on the plate.',
      'ECHO: Nothing on the floor, no. Vael liked to keep its weights where thieves forget to look.',
    ],
    hint: 'Step on the plate to drop the stones, go around over the top, and push one stone back onto the plate.',
    map: `
########################
########       #########
######## ##### #########
######## ##o## #########
######## ##o## #####J###
######## ##A## #####B###
#aP   s  g      A  g gE#
##################b#####
########################`,
  },
  {
    id: '1-S3', name: 'Mind the Gap', quota: 3,
    intro: [
      'ECHO: A fire-jar that drops even one step goes off. That pothole is one step.',
      'WREN: Then something else goes in the pothole first. I am learning.',
    ],
    hint: 'Push the stone into the pothole, then roll the fire-jar across it and off the end of the ledge.',
    map: `
########################
#                 ######
#P O  o    g      ######
#########.####### ######
################# ######
################# ######
#################o######
#################:######
#############Jg g   gE##
########################`,
  },
];
