// Stable answer keys keep comparisons together with the saved week.
export const SENTENCES=[
 {question:'Op welke dag zag je dit weer?',parts:['Op ',['weatherDay','dag'],' was het ',['weather','weer'],'.']},
 {question:'Welke twee dagen hadden hetzelfde weer?',parts:['Op ',['sameDayA','dag'],' en op ',['sameDayB','dag'],' was het allebei ',['sameWeather','weer'],'.']},
 {question:'Hoe vaak zag je neerslag?',parts:['We keken op ',['observedCount','aantal'],' dagen. Op ',['wetCount','aantal'],' van die dagen zagen we neerslag.']},
 {question:'Vergelijk twee gemeten temperaturen.',grade:2,parts:['Op ',['tempDayA','dag'],' maten we ',['tempA','getal'],' °C. Op ',['tempDayB','dag'],' maten we ',['tempB','getal'],' °C. Het verschil is ',['tempDifference','getal'],' °C.']}
];
export const ANSWER_KEYS=SENTENCES.flatMap(s=>s.parts.filter(Array.isArray).map(p=>p[0]));
export const sentencesFor=grade=>SENTENCES.filter(s=>(s.grade||1)<=grade);
export const cleanAnswers=value=>Object.fromEntries(ANSWER_KEYS.map(k=>[k,typeof value?.[k]==='string'?value[k].slice(0,80):'']));
