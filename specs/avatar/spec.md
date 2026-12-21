# Player character: specification

Id: `AV` · Folders: `site/shared/avatar/`, `site/personagem/` · Status: implemented

The child creates a character and types a name once; every game uses that character as the hero and the narrator says the name.

| Id | Rule | Criterion | Test |
|----|------|-----------|------|
| AV-R01 | Robust data | Any stored value (old, broken, missing) becomes a valid avatar | avatar.test.js |
| AV-R02 | Random | 🎲 always produces a valid character | avatar.test.js |
| AV-R03 | Inclusive presets | Choosing Boy / Girl / Robot keeps skin tone, mobility aid and accessibility choices | avatar.test.js |
| AV-R04 | Shared | The character is saved in `jogos.avatar`, the name in `jogos.player`, read by every game | avatar.test.js, e2e |
| AV-R05 | Siblings | Several players per device; switching makes one active | avatar.test.js |
| AV-R06 | Pronunciation | With "how to say it" filled in, speech uses it instead of the written name | avatar.test.js |
| AV-R07 | Games page | Shows the face and name, or an invitation to create one, linking to the creator | e2e |
| AV-R08 | In game | The start card of every v2 game shows the player and a link to change them | e2e |

Options: 8 skin tones; 11 hairstyles incl. afro, braids, puffs; natural and fun hair colours; eyes; shirt, shorts/pants/skirt, sneakers; cap, hijab, bow, crown, ear defenders; glasses, freckles, hearing aid; wheelchair, prosthetic leg, prosthetic arm, white cane; robot body and light colours. Every option tap is spoken aloud for children who can't read yet.

Poses (`drawAvatar`): stand, run, jump, duck, roll, swim, cheer, sad, sit, grab, hurt, eaten. A wheelchair user rides the chair in every pose except swim.
