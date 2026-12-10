import { localizePage, t } from './idioma.js';

localizePage();

if (document.documentElement.lang === 'pt-BR') {
  document.querySelector('[data-i18n="who_source"]').href =
    'https://www.gov.br/saude/pt-br/campanhas-da-saude/2026/apostas-online';
}

const duration = 30_000;
const pause = document.querySelector('#pausar');
const clock = document.querySelector('#tempo');
const instruction = document.querySelector('#instrucao');
const status = document.querySelector('#status');
let timer;

pause.addEventListener('click', () => {
  if (timer) {
    finish(t('pause_stopped'));
    return;
  }

  const end = performance.now() + duration;
  clock.textContent = '0:30';
  status.textContent = t('pause_started');
  instruction.textContent = t('breathe');
  pause.textContent = t('stop_pause');
  document.body.classList.add('em-pausa');
  timer = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((end - performance.now()) / 1000));
    clock.textContent = '0:' + String(remaining).padStart(2, '0');
    if (remaining === 0) finish(t('pause_completed'));
  }, 200);
});

function finish(message) {
  clearInterval(timer);
  timer = undefined;
  pause.textContent = t('start_pause');
  instruction.textContent = t('breathe');
  status.textContent = message;
  document.body.classList.remove('em-pausa');
}

document.querySelector('#voltar').addEventListener('click', () => {
  if (history.length > 1) history.back();
  else status.textContent = t('no_previous');
});
