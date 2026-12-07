// Lookup data from Mingyu 82cedc7. MIT terms in this directory.

export const ashtakavargaRules = {
  sun: {"sun":[1,2,4,7,8,9,10,11],"moon":[3,6,10,11],"mars":[1,2,4,7,8,9,10,11],"mercury":[3,5,6,9,10,11,12],"jupiter":[5,6,9,11],"venus":[6,7,12],"saturn":[1,2,4,7,8,9,10,11],"lagna":[3,4,6,10,11,12]},
  moon: {"sun":[3,6,7,8,10,11],"moon":[1,3,6,7,10,11],"mars":[2,3,5,6,9,10,11],"mercury":[1,3,4,5,7,8,10,11],"jupiter":[1,4,7,8,10,11,12],"venus":[3,4,5,7,9,10,11],"saturn":[3,5,6,11],"lagna":[3,6,10,11]},
  mars: {"sun":[3,5,6,10,11],"moon":[3,6,11],"mars":[1,2,4,7,8,10,11],"mercury":[3,5,6,11],"jupiter":[6,10,11,12],"venus":[6,8,11,12],"saturn":[1,4,7,8,9,10,11],"lagna":[1,3,6,10,11]},
  mercury: {"sun":[5,6,9,11,12],"moon":[2,4,6,8,10,11],"mars":[1,2,4,7,8,9,10,11],"mercury":[1,3,5,6,9,10,11,12],"jupiter":[6,8,11,12],"venus":[1,2,3,4,5,8,9,11],"saturn":[1,2,4,7,8,9,10,11],"lagna":[1,2,4,6,8,10,11]},
  jupiter: {"sun":[1,2,3,4,7,8,9,10,11],"moon":[2,5,7,9,11],"mars":[1,2,4,7,8,10,11],"mercury":[1,2,4,5,6,9,10,11],"jupiter":[1,2,3,4,7,8,10,11],"venus":[2,5,6,9,10,11],"saturn":[3,5,6,12],"lagna":[1,2,4,5,6,7,9,10,11]},
  venus: {"sun":[8,11,12],"moon":[1,2,3,4,5,8,9,11,12],"mars":[3,5,6,9,11,12],"mercury":[3,5,6,9,11],"jupiter":[5,8,9,10,11],"venus":[1,2,3,4,5,8,9,10,11],"saturn":[3,4,5,8,9,10,11],"lagna":[1,2,3,4,5,8,9,11]},
  saturn: {"sun":[1,2,4,7,8,10,11],"moon":[3,6,11],"mars":[3,5,6,10,11,12],"mercury":[6,8,9,10,11,12],"jupiter":[5,6,11,12],"venus":[6,11,12],"saturn":[3,5,6,11],"lagna":[1,3,4,6,10,11]},
};

export const kootaRules = {
  VASHYA_SCORE_MATRIX: [[2,1,1,0,1],[1,2,0.5,0,1],[1,0.5,2,0,1],[0,0,0,2,0],[1,1,1,0,2]],
  NAKSHATRA_YONI: [{"animalIdx":0,"gender":"M"},{"animalIdx":1,"gender":"M"},{"animalIdx":2,"gender":"F"},{"animalIdx":3,"gender":"M"},{"animalIdx":3,"gender":"F"},{"animalIdx":4,"gender":"F"},{"animalIdx":5,"gender":"F"},{"animalIdx":2,"gender":"M"},{"animalIdx":5,"gender":"M"},{"animalIdx":6,"gender":"M"},{"animalIdx":6,"gender":"F"},{"animalIdx":7,"gender":"M"},{"animalIdx":8,"gender":"F"},{"animalIdx":9,"gender":"F"},{"animalIdx":8,"gender":"M"},{"animalIdx":9,"gender":"M"},{"animalIdx":10,"gender":"F"},{"animalIdx":10,"gender":"M"},{"animalIdx":4,"gender":"M"},{"animalIdx":11,"gender":"M"},{"animalIdx":12,"gender":"M"},{"animalIdx":11,"gender":"F"},{"animalIdx":13,"gender":"F"},{"animalIdx":0,"gender":"F"},{"animalIdx":13,"gender":"M"},{"animalIdx":7,"gender":"F"},{"animalIdx":1,"gender":"F"}],
  YONI_SCORE_MATRIX: [[4,2,2,3,2,2,2,1,0,1,3,3,2,1],[2,4,3,3,2,2,2,2,3,1,2,3,2,0],[2,3,4,2,1,2,1,3,3,1,2,0,3,1],[3,3,2,4,2,1,1,1,1,2,2,2,0,2],[2,2,1,2,4,2,1,2,2,1,0,2,1,1],[2,2,2,1,2,4,0,2,2,1,3,3,2,1],[2,2,1,1,1,0,4,2,2,2,2,2,1,2],[1,2,3,1,2,2,2,4,3,0,3,2,2,1],[0,3,3,1,2,2,2,3,4,1,2,2,2,1],[1,1,1,2,1,1,2,0,1,4,1,1,2,1],[3,2,2,2,0,3,2,3,2,1,4,2,2,1],[3,3,0,2,2,3,2,2,2,1,2,4,3,2],[2,2,3,0,1,2,1,2,2,2,2,3,4,2],[1,0,1,2,1,1,2,1,1,1,1,2,2,4]],
  NATURAL_FRIENDSHIP: {"sun":{"sun":1,"moon":1,"mars":1,"mercury":0,"jupiter":1,"venus":-1,"saturn":-1},"moon":{"sun":1,"moon":1,"mars":0,"mercury":1,"jupiter":0,"venus":0,"saturn":0},"mars":{"sun":1,"moon":1,"mars":1,"mercury":-1,"jupiter":1,"venus":0,"saturn":0},"mercury":{"sun":1,"moon":-1,"mars":0,"mercury":1,"jupiter":0,"venus":1,"saturn":0},"jupiter":{"sun":1,"moon":1,"mars":1,"mercury":-1,"jupiter":1,"venus":-1,"saturn":0},"venus":{"sun":-1,"moon":-1,"mars":0,"mercury":1,"jupiter":0,"venus":1,"saturn":1},"saturn":{"sun":-1,"moon":-1,"mars":-1,"mercury":1,"jupiter":0,"venus":1,"saturn":1}},
  NAKSHATRA_GANA: ["Deva","Manushya","Rakshasa","Manushya","Deva","Manushya","Deva","Deva","Rakshasa","Rakshasa","Manushya","Manushya","Deva","Rakshasa","Deva","Rakshasa","Deva","Rakshasa","Rakshasa","Manushya","Manushya","Deva","Rakshasa","Rakshasa","Manushya","Manushya","Deva"],
  GANA_DIRECTED_MATRIX: [[6,5,1],[5,6,0],[0,0,6]],
  GANA_SYMMETRIC_MATRIX: [[6,5,0],[5,6,0],[0,0,6]],
  vashyaBySign: [[0,0],[0,0],[1,1],[2,2],[3,3],[1,1],[1,1],[4,4],[1,0],[0,2],[1,1],[2,2]],
};
