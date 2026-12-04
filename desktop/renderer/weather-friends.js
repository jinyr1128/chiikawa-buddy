import {forecastAdvice} from '../src/weather-advice.js';
import { weatherLabel } from '../src/weather-friends.js';

let latest, checkedAt = 0, pending, presenter;
window.cy.onWeatherPresenter?.(next => {
  presenter = next;
  for (const card of document.querySelectorAll('weather-friends')) {
    if (card.reading) {
      card.renderReading(card.reading);
      if (latest?.phase !== 'ok') card.showFailure();
    }
  }
});
async function refresh() {
  if (Date.now() - checkedAt < 15000 && latest) return latest;
  if (!pending) {
    let timer;
    const timeout = new Promise(resolve => {
      timer = setTimeout(() => resolve({ phase: 'failed' }), 45000);
    });
    pending = Promise.race([Promise.resolve().then(() => window.cy.weatherFriends()), timeout])
      .catch(() => ({ phase: 'failed' }))
      .then(value => {
        latest = value;
        checkedAt = Date.now();
        return value;
      }).finally(() => { clearTimeout(timer); pending = null; });
  }
  return pending;
}
class WeatherFriends extends HTMLElement {
  connectedCallback() {
    this.draw();
    this.timer = setInterval(() => this.draw(), 30000);
    window.addEventListener('focus', this.onFocus);
  }
  disconnectedCallback() { clearInterval(this.timer); window.removeEventListener('focus', this.onFocus); }
  onFocus = () => { checkedAt = 0; this.draw(); };
  async draw() {
    if (!this.hasChildNodes()) this.textContent = '날씨를 확인하고 있어요…';
    const request = this.request = Symbol();
    const value = await refresh();
    if (!this.isConnected || this.request !== request) return;
    try {
      this.renderReading(value);
    } catch {
      this.showFailure();
    }
  }
  showFailure() {
    this.querySelector('.weather-error')?.remove();
    const note = document.createElement('div');
    note.className = 'weather-error';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'ghost small';
    retry.textContent = '다시 확인';
    retry.onclick = () => {
      retry.disabled = true;
      retry.textContent = '확인 중…';
      this.onFocus();
    };
    const hasReading = this.querySelector('.weather-sky');
    note.append(hasReading ? '이전 관측값 · 갱신 실패' : '날씨를 불러오지 못했어요.', retry);
    if (hasReading) this.querySelector('.weather-details').append(note);
    else this.replaceChildren(note);
  }
  renderReading(value) {
    const el = (tag, text, cls) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (cls) node.className = cls;
      return node;
    };
    if (value?.phase === 'off') {
      this.reading = null;
      this.replaceChildren(el('p', '설정 → 날씨 지역·알림에서 도시를 골라 주세요.'));
      return;
    }
    if (value?.phase !== 'ok') return this.showFailure();
    this.reading = value;
    const actor = presenter || value.presenter || {};
    const advice = forecastAdvice(value, actor.name);
    const globe = el('span', '', 'weather-sky' + (value.night ? ' night' : ''));
    const img = el('img');
    img.alt = actor.name || '';
    if (actor.portrait) {
      img.onerror = () => img.remove();
      img.src = actor.portrait;
      globe.append(img);
    }
    const badge = el('span', advice.badge, 'weather-symbol');
    badge.setAttribute('aria-hidden', 'true');
    globe.append(badge);
    const details = el('div', '', 'weather-details');
    if (actor.name) details.append(el('span', actor.name + ' · ' + advice.greeting, 'weather-greeting'));
    details.append(el('strong', value.place), el('span', weatherLabel(value.code) + ' · ' + value.temp + '°C'),
      el('small', [value.time && value.time + ' 관측', 'Open-Meteo'].filter(Boolean).join(' · ')));
    this.replaceChildren(globe, details);
    globe.title = advice.text;
  }
}
customElements.define('weather-friends', WeatherFriends);
