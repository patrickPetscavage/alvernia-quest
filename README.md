# Alvernia Quest · The Golden Degree

Open **index.html** in a desktop browser to play. The game uses plain HTML, CSS, and JavaScript with Canvas and synthesized audio. It needs no installation, internet connection, or build step. Click the playfield if the keyboard is focused on a browser control.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Walk |
| Space | Swing, talk, search, or enter a building |
| Hold Shift | Sprint |
| E | Use your equipped item |
| Backpack → Switch | Equip coffee or Vern |
| Sound button | Toggle sound effects |

Touch devices show on-screen controls. A browser gesture enables sound.

Start in the Quad. Search plants by swinging toward them and walk over any drops. Obtain a Library Pass from a glinting plant. Complete Bernardine Hall, Franco Library, O’Pake Science Center, and the Student Center in any order, then enter The PLEX. Use the gold north doorway to advance after a puzzle and the south doorway to turn back. Each defeated boss grants a badge and a full heal.

Collect 20 stars for the PEC dash sneakers and 45 stars for the Campus Bookstore swing upgrade. Press Space at the PEC entrance or in the Bookstore to claim the respective upgrade. Kestrel Coffee heals and restores stamina. Vern costs three Paw Coins to summon and temporarily shields you from projectiles while helping against vulnerable bosses.

There are 65 outdoor stars, 30 in the five dungeons, and five in the hidden service tunnels. You can continue collecting after earning the Golden Degree. Browser storage saves your collection, items and boss badges where available. Reloading starts you in the Quad. Room puzzles and unfinished fights reset when you leave the room.

The overworld follows the orientation of the [official 2024 campus map](https://www.alvernia.edu/sites/default/files/2024-03/2024-campus-map-alvernia-university.jpg), with north toward the lower left. Building locations, road bends, parking lots, playing fields, and Angelica Creek were traced from that map. [Alvernia’s aerial photo and campus history](https://www.alvernia.edu/news/2016/03/change-above) helped check the layout of the campus core and stadium. Smaller paths, building footprints, and doors are simplified for play. Quest props, secret tunnels, interiors, and pixel art are original. Existing stars, badges, and inventory carry over to the revised map.

- **index.html** and **style.css** define the game screen and controls.
- **campus.js** contains the traced building, road, field, and creek geometry.
- **world.js** places the encounters, objects, and collectibles on that geometry.
- **art.js** draws the pixel art with Canvas.
- **game.js** handles movement, combat, puzzles, sound, and saves.

