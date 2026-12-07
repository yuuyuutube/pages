// Numeric calendar lookup from Mingyu 82cedc7 (MIT). See public/vendor/mingyu/LICENSE.txt.
export const ryohanTable = [
  [[6,1,16],[0,17,30]],
  [[1,1,14],[2,15,30]],
  [[3,1,12],[4,13,30]],
  [[5,1,10],[6,11,30]],
  [[0,1,8],[1,9,30]],
  [[2,1,6],[3,7,30]],
  [[5,1,3],[6,4,30]],
  [[2,1,27]],
  [[4,1,25],[5,26,30]],
  [[6,1,23],[0,24,30]],
  [[2,1,20],[3,21,30]],
  [[4,1,18],[5,19,30]],
];
// Mansion indices by weekday (Sun–Sat) for 甘露日、金剛峯日、羅刹日. 金剛峯日 Monday uses 女
// as in yakumoin's modern almanac; the Taishō text of T1299 reads 心 (大陰直心宿).
export const specialMansionByWeekday = [[26,17,5,22,21,3,23],[5,8,12,16,20,24,1],[15,21,25,19,2,13,22]];
