// The recorded lines' word timings, by language and key (js/i18n.js): VO_LINES[language][key] = [its
// clip's length in seconds, when each of its words (split at spaces) starts and ends in the clip: start,
// end, start, end… (s)]. The clip is assets/vo/<language>/<key>.mp3 (I18n.voice(key)), made in Aamir's
// studio in one woman's voice (CLAUDE.md); js/voice.js plays it in place of the device's voice.
// None yet: until a line is recorded, the device's voice reads it.
const VO_LINES = { en: {} };
