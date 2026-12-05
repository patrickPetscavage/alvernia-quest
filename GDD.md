# Alvernia Quest · The Golden Degree
## Game Design Document

### Overview

*Alvernia Quest* is a single-player, top-down browser action RPG set on Alvernia University’s Hill Campus in Reading, Pennsylvania. The player is a student who explores familiar landmarks, solves campus-themed puzzles, defeats five bosses, and earns the Golden Degree. The game combines readable pixel art, short dungeon encounters, and optional collection challenges.

### Core loop

1. Start in the Quad, talk to NPCs, and search marked plants for supplies or secrets.
2. Explore campus and collect Golden Wolf Stars. Find the Library Pass to open Franco Library.
3. Solve room puzzles, defeat a boss, and return to campus with a badge.
4. Earn the four campus badges in any order to unlock The PLEX. Defeat its boss to earn the Golden Degree.
5. Continue exploring after the ending to finish the 100-star collection.

### Controls and feedback

| Input | Action |
| --- | --- |
| WASD or arrow keys | Move |
| Space | Swing, talk, search, interact, or enter |
| Hold Shift | Sprint while stamina lasts |
| E | Use the equipped item |
| Backpack switch | Choose Kestrel Coffee or Vern |

The HUD shows health, stamina, Paw Coins, and boss badges. The sidebar shows the minimap, current location, objectives, star progress, and equipped item. Touch controls appear on supported devices. Pixel-art sprites, tiled walkways, and synthesized sound effects give feedback for navigation, attacks, pickups, and rewards.

### Campus and exploration

The overworld uses the official Hill Campus map’s orientation, with north toward the lower left. Buildings, roads, lots, athletic fields, and Angelica Creek follow the reference layout. Tiled walkways and trails route around buildings and parking lots, with short approaches to playable entrances. Footprints and entrances are simplified for play. [Official campus map](https://www.alvernia.edu/maps)

The Quad is the starting hub. The academic area contains Bernardine Hall, Franco Library, and O’Pake Science Center. Student-life landmarks include the Student Center, Campus Commons, and residence halls. The PEC, stadium, ballfields, PLEX, and Angelica Creek Park anchor outdoor exploration. Searchable bushes, grass, and flowerbeds can reveal supplies, a Library Pass, or hidden service tunnels.

### Dungeons and bosses

| Location | Room challenge | Boss encounter |
| --- | --- | --- |
| Bernardine Hall | Activate stations in Kestrel Café and the Registrar’s Office. | Reflect flying syllabi at the Tenured Dean of Red Tape. |
| Franco Library | Push bookshelves onto marked tiles in the Reading Room and the Stacks. | Walk quietly and strike the Shushing Specter while it is visible. |
| O’Pake Science Center | Match beaker sequences in Chemistry and Cryogenics. | Dodge fire and nitrogen volleys, then strike the Rogue Bunsen Golem when it flashes gold. |
| Student Center | Activate stations in the Bookstore and Espresso Bar. | Shut off both espresso machines to expose the Late-Night Cram Monster. Its badge doubles maximum stamina. |
| The PLEX | Run over three track pads in sequence before time expires. | Sidestep the Mecha-Mascot Shadow Wolf’s charge and strike during recovery. Its defeat awards the Golden Degree. |

### Items, rewards, and failure

- **Golden Wolf Stars** are split across campus (65), dungeons (30), and service tunnels (5). At 20, visit the PEC for faster sprinting. At 45, visit the Campus Bookstore for a stronger swing.
- **Kestrel Coffee** restores up to three of the player’s six hearts and refills stamina.
- **Vern** costs three Paw Coins to summon. He briefly shields the player from projectiles and helps attack vulnerable bosses.
- **Boss badges** record completed fights. A victory restores health and stamina.
- **Defeat** returns the player to the Quad with collected stars, items, and badges intact. Leaving a room resets its unfinished puzzle or fight.

### Platform and verification

The game runs in a browser using HTML, CSS, vanilla JavaScript, and Canvas. Open `index.html` to play locally. Browser storage tracks collection, inventory, and badge progress where available.

Browser playtests confirmed movement and star collection. Automated checks covered dungeon puzzles, the Dean’s reflection mechanic, the win state, and reachability for all 65 outdoor stars, playable entrances, and both tunnel exits.
