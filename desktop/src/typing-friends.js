// Durations are measured from the packaged animation frames, in milliseconds.
const durations = {
  "kani": {
    "rest": 2340,
    "type": 6110,
    "fast": 3185,
    "enter": 780,
    "back": 1170
  },
  "shisa": {
    "rest": 3315,
    "type": 2210,
    "fast": 3770,
    "enter": 1820,
    "back": 1105
  },
  "rakko": {
    "rest": 4875,
    "type": 2405,
    "fast": 3120,
    "enter": 1430,
    "back": 1755
  }
};
export const typingFriends = Object.fromEntries(Object.entries(durations).map(([id, times]) => {
  const clips = Object.fromEntries(Object.entries(times).map(([name, duration]) => [
    name, { name, duration, kind: 'img', fit: true, scene: false, src: `../assets/motions/${id}/${name}.webp` },
  ]));
  return [id, { idle: [clips.rest], typing: [clips.type, clips.enter, clips.back], ai: clips.fast }];
}));
