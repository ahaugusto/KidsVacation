// Public API of the player's character. Games import only from here.
export { drawAvatar, drawHead } from './draw.js';
export { OPTIONS, DEFAULT_AVATAR, normalizeAvatar, randomAvatar, presetFor, skinColor, isRobot } from './model.js';
export { loadPlayer, savePlayer, spokenName, pronounce, listProfiles, switchProfile, deleteProfile, activeProfileId, onPlayerChange } from './profile.js';
