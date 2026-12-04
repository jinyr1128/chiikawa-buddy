import {weatherOutlook} from './weather-advice.js';
// The service uses only the city already saved in the manager's weather settings.
export function createWeatherFriends(readPlace, fetchForecast, now = Date.now) {
  let cached, pending;
  return async function current() {
    const place = await readPlace();
    if (!place) { cached = pending = null; return { phase: 'off' }; }
    const { latitude, longitude, name } = place;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return { phase: 'failed' };
    const key = JSON.stringify([latitude, longitude, name]);
    if (cached?.key === key && cached.value.phase === 'ok' && now() < cached.until) return cached.value;
    if (pending?.key === key) return pending.promise;
    const query = new URLSearchParams({ latitude, longitude, current: 'temperature_2m,weather_code,is_day,apparent_temperature,wind_gusts_10m', hourly:'weather_code,precipitation_probability,wind_gusts_10m,apparent_temperature',wind_speed_unit:'ms',forecast_days:'2', timezone: 'auto' });
    const promise = (async () => {
      let value;
      try {
        const response = await fetchForecast('https://api.open-meteo.com/v1/forecast?' + query, { signal: AbortSignal.timeout(9000) });
        if (!response.ok) throw Error();
        const { current,hourly } = await response.json();
        if (!Number.isFinite(current?.temperature_2m) || !Number.isInteger(current.weather_code) || ![0,1].includes(current.is_day)) throw Error();
        value = { phase: 'ok', outlook:weatherOutlook(current,hourly), place: name, temp: Math.round(current.temperature_2m), code: current.weather_code, night: current.is_day === 0, time: String(current.time ?? '').slice(11,16) };
      } catch { value = { phase: 'failed', place: name }; }
      if (pending?.key === key) {
        cached = { key, value, until: now() + (value.phase === 'ok' ? 15 : 1) * 60000 };
        pending = null;
      }
      return value;
    })();
    pending = { key, promise };
    return promise;
  };
}

const conditions = [
  ['clear', '맑음', [0]], ['partly', '구름 조금', [1,2]], ['cloudy', '흐림', [3]],
  ['fog', '안개', [45,48]], ['rain', '비', [51,53,55,56,57,61,63,65,66,67,80,81,82]],
  ['snow', '눈', [71,73,75,77,85,86]], ['thunder', '뇌우', [95,96,99]]
];
export function weatherLabel(code) {
  return conditions.find(([, , codes]) => codes.includes(code))?.[1] ?? '날씨 유형 미확인';
}
