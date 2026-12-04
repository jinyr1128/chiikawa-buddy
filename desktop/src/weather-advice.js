const rain = n => (n>=51 && n<=67) || [80,81,82].includes(n);
const snow = n => [71,73,75,77,85,86].includes(n);
const thunder = n => [95,96,99].includes(n);
const styles={
  '치이카와':['에헤헤…','챙겨 가자.'], '시사':['날씨 봐 왔수다!','챙깁시다!'], '랏코':['출발 전에 확인하자.','준비해 두자.'],
  '카니':['저기… 날씨 봤어!','잊지 말고 챙겨 줘.'], '짭몽가':['흥! 내가 봐 줬다구!','꼭 챙기는 거야!'],
  '모몽가':['봐라, 내가 알아왔다!','어서 챙겨라!'], '하치와레':['있지, 오늘 하늘은 말이야!','같이 챙겨 가자!'],
  '우사기':['우라! (날씨 확인!)','챙겨! 야하!'], '찐몽가':['조용히 하늘을 봤어.','곁에 두면 좋겠어.'],
  '쿠리만쥬':['하아… 하늘 한번 보자.','챙겨 두자고.'], '세이렌':['랄라♪ 하늘 소식이야.','챙겨 가요♪'],
  '아노코':['…! (하늘을 올려다본다.)','챙겨 가면 좋겠어.'], '카니와 모몽가':['카니: 하늘 봤어? 모몽가: 내가 봤다!','둘이 같이 챙기자!']
};
export function weatherOutlook(current,hourly={}){
  const start=String(current.time).slice(0,13);
  const slots=(hourly.time||[]).map((t,i)=>({time:t,code:hourly.weather_code?.[i],pop:hourly.precipitation_probability?.[i],gust:hourly.wind_gusts_10m?.[i],feel:hourly.apparent_temperature?.[i]})).filter(h=>h.time.slice(0,13)>=start).slice(0,6);
  const weather=[{time:current.time,code:current.weather_code,gust:current.wind_gusts_10m,feel:current.apparent_temperature},...slots];
  const storm=weather.find(h=>thunder(h.code)), flakes=weather.find(h=>snow(h.code)), wet=weather.find(h=>rain(h.code)||h.pop>=50);
  const gust=Math.max(...weather.map(h=>Number.isFinite(h.gust)?h.gust:0));
  const feel=Math.min(...weather.map(h=>h.feel).filter(Number.isFinite),Number.isFinite(current.apparent_temperature)?current.apparent_temperature:current.temperature_2m);
  return {storm:storm?.time,snow:flakes?.time,rain:wet?.time,gust,cold:feel<=5,hot:current.apparent_temperature>=29};
}
export function forecastAdvice(value,name){
  const o=value.outlook||{},gear=[],why=[];
  const when=t=>t?.slice(11,13)===value.time?.slice(0,2)?'지금':Number(t?.slice(11,13))+'시쯤';
  if(o.storm)why.push(when(o.storm)+' 천둥·번개 예보가 있어. 실내로 이동해.');
  if(o.snow){why.push(when(o.snow)+' 눈 예보가 있어.');gear.push('미끄럽지 않은 신발');}
  if(o.rain && !o.storm){why.push(when(o.rain)+' 비가 올 수 있어.');gear.push(o.gust>=12?'우비':'우산');}
  if(o.gust>=12){why.push('순간 바람이 약 '+Math.round(o.gust)+'m/s까지 불 수 있어.');gear.push('바람막이');}
  if(o.cold){why.push('체감온도가 낮아.');gear.push('따뜻한 겉옷');}
  if(o.hot){why.push('밖이 더워.');gear.push('마실 물');}
  const sky=value.code===0?'맑음':value.code===1||value.code===2?'구름 조금':value.code===3?'흐림':[45,48].includes(value.code)?'안개':snow(value.code)?'눈':thunder(value.code)?'뇌우':rain(value.code)?'비':'';
  const [hi,end]=styles[name]||['날씨를 확인했어요.','챙겨 가세요.'];
  return {greeting:hi,badge:o.storm?'⛈️':o.snow?'❄️':o.rain?'☔':o.gust>=12?'💨':o.cold?'🧣':o.hot?'🧢':sky==='흐림'?'☁️':sky==='안개'?'🌫️':value.night?'🌙':sky==='구름 조금'?'🌤️':'☀️',
    text:[hi,value.place+' '+value.temp+'°C'+(sky?', '+sky:'')+'.',...why,gear.length?gear.join(' · ')+' '+end:''].filter(Boolean).join(' ')};
}
