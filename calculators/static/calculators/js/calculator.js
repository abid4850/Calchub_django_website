// Shared calculator JS for Basic and Scientific pages
// Exposes a consistent API and attaches keyboard & theme handlers

(function(){
  // State shared between pages
  window.calcState = {
    expression: '',
    history: '',
    answer: 0,
    memory: 0,
    angleMode: 'deg'
  };

  // Element references will be resolved on init
  let resultEl = null;
  let historyEl = null;
  let themeToggle = null;

  // Helpers
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === (name + '=')) {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

  function updateDisplay() {
    if (historyEl) historyEl.textContent = calcState.history || '';
    if (resultEl) resultEl.textContent = calcState.expression || '0';
  }

  // Basic append
  function append(val) {
    calcState.expression += String(val);
    updateDisplay();
  }

  function appendNumber(num){ append(num); }
  function appendFunc(fn){ append(fn); }

  function chooseOperator(op){
    // For basic UI that uses history + current input
    if (calcState.expression === '' && calcState.history === '') return;
    if (calcState.expression !== '') {
      calcState.history = (calcState.history ? calcState.history + ' ' : '') + calcState.expression + ' ' + op;
      calcState.expression = '';
    } else {
      // replace last operator if exists
      calcState.history = calcState.history.replace(/\s[+\-*/]\s$/, ' ' + op + ' ');
    }
    updateDisplay();
  }

  function backspace(){
    calcState.expression = calcState.expression.slice(0, -1);
    updateDisplay();
  }

  function clearAll(){
    calcState.expression = '';
    calcState.history = '';
    calcState.answer = 0;
    calcState.memory = 0;
    updateDisplay();
  }

  function toggleSign(){
    if (calcState.expression.startsWith('-')) calcState.expression = calcState.expression.slice(1);
    else calcState.expression = '-' + calcState.expression;
    updateDisplay();
  }

  function factorial(){
    try {
      const n = eval(calcState.expression.replace(/×/g,'*').replace(/÷/g,'/'));
      if (n < 0 || !Number.isInteger(n)) throw new Error('Invalid');
      let f = 1;
      for (let i=2;i<=n;i++) f*=i;
      calcState.expression = f.toString();
      calcState.answer = f;
      updateDisplay();
    } catch(e){ if (resultEl) resultEl.textContent = 'Error'; }
  }

  function appendExpressionRaw(text){
    // utility for scientific buttons that append formatted tokens
    calcState.expression += text;
    updateDisplay();
  }

  function handleInput(value){
    // Normalize some unicode minus signs
    value = value.replace('\u2212','-');
    if (value === 'AC') return clearAll();
    if (value === '=') return calculate();
    if (value === 'Back') return backspace();
    if (value === 'Ans') return append(calcState.answer);
    if (value === 'M+' ) { calcState.memory += Number(resultEl?.textContent) || 0; return; }
    if (value === 'M−' || value === 'M-') { calcState.memory -= Number(resultEl?.textContent) || 0; return; }
    if (value === 'MR') { append(calcState.memory); return; }
    if (value === 'RND') { append(Math.random().toFixed(4)); return; }
    if (value === '±') return toggleSign();

    // Scientific mapping
    switch(value){
      case 'sin': return appendExpressionRaw('sin(');
      case 'cos': return appendExpressionRaw('cos(');
      case 'tan': return appendExpressionRaw('tan(');
      case 'sin⁻¹': case 'asin': return appendExpressionRaw('asin(');
      case 'cos⁻¹': case 'acos': return appendExpressionRaw('acos(');
      case 'tan⁻¹': case 'atan': return appendExpressionRaw('atan(');
      case 'log': return appendExpressionRaw('log10(');
      case 'ln': return appendExpressionRaw('log(');
      case '√x': return appendExpressionRaw('sqrt(');
      case '³√x': return appendExpressionRaw('cbrt(');
      case 'x²': return appendExpressionRaw('**2');
      case 'x³': return appendExpressionRaw('**3');
      case 'xʸ': case 'x<sup>y</sup>': return appendExpressionRaw('**');
      case 'ʸ√x': case '<sup>y</sup>√x': return appendExpressionRaw('**(1/');
      case 'eˣ': case 'e<sup>x</sup>': return appendExpressionRaw('exp(');
      case '1/x': return appendExpressionRaw('**-1');
      case 'n!': return factorial();
      case '%': return appendExpressionRaw('%');
      default: append(value); return;
    }
  }

  function calculate(){
    try{
      // assemble expression: if history present, use it
      let expr = calcState.history ? (calcState.history + calcState.expression) : calcState.expression;
      expr = expr.replace(/×/g,'*').replace(/−/g,'-').replace(/÷/g,'/');

      // degree handling
      if (document.getElementById('deg')?.checked) {
        expr = expr.replace(/sin\(([^)]*)\)/g, 'sin_deg($1)');
        expr = expr.replace(/cos\(([^)]*)\)/g, 'cos_deg($1)');
        expr = expr.replace(/tan\(([^)]*)\)/g, 'tan_deg($1)');
        expr = expr.replace(/asin\(([^)]*)\)/g, 'asin_deg($1)');
        expr = expr.replace(/acos\(([^)]*)\)/g, 'acos_deg($1)');
        expr = expr.replace(/atan\(([^)]*)\)/g, 'atan_deg($1)');
      }

      // map to Math functions
      expr = expr.replace(/sqrt\(/g,'Math.sqrt(')
                 .replace(/cbrt\(/g,'Math.cbrt(')
                 .replace(/exp\(/g,'Math.exp(')
                 .replace(/log10\(/g,'Math.log10(')
                 .replace(/log\(/g,'Math.log(')
                 .replace(/sin\(/g,'Math.sin(')
                 .replace(/cos\(/g,'Math.cos(')
                 .replace(/tan\(/g,'Math.tan(')
                 .replace(/asin\(/g,'Math.asin(')
                 .replace(/acos\(/g,'Math.acos(')
                 .replace(/atan\(/g,'Math.atan(')
                 .replace(/%/g,'/100');

      const helpers = `const sin_deg = x => Math.sin(x*Math.PI/180);
                        const cos_deg = x => Math.cos(x*Math.PI/180);
                        const tan_deg = x => Math.tan(x*Math.PI/180);
                        const asin_deg = x => Math.asin(x)*180/Math.PI;
                        const acos_deg = x => Math.acos(x)*180/Math.PI;
                        const atan_deg = x => Math.atan(x)*180/Math.PI;
                        const factorial = n => n<=1?1:n*factorial(n-1);
                        ${expr};`;

      // eslint-disable-next-line no-new-func
      const result = Function(helpers)();
      calcState.answer = result;
      calcState.history = expr;
      calcState.expression = String(result);
      updateDisplay();
      // log
      logCalculation(calcState.history, result);
    } catch(e){ if (resultEl) resultEl.textContent = 'Error'; }
  }

  function logCalculation(expression, result){
    try{
      const csrftoken = getCookie('csrftoken');
      fetch(window.CALC_LOG_URL || '/log-calc/', {
        method:'POST',
        headers: {'Content-Type':'application/json','X-CSRFToken': csrftoken || ''},
        body: JSON.stringify({expression: String(expression), result: String(result)})
      }).catch(()=>{});
    }catch(e){}
  }

  // Keyboard handling
  function onKeydown(e){
    const key = e.key;
    if (/^[0-9]$/.test(key) || key === '.') { e.preventDefault(); append(key); return; }
    if (key === 'Enter') { e.preventDefault(); calculate(); return; }
    if (key === 'Backspace') { e.preventDefault(); backspace(); return; }
    if (key === 'Escape') { e.preventDefault(); clearAll(); return; }
    if (['+','-','*','/'].includes(key)) { e.preventDefault(); append(key); return; }
    if (key === '(' || key === ')') { e.preventDefault(); append(key); return; }
    if (key.toLowerCase() === 'm') { e.preventDefault(); calcState.memory += Number(resultEl?.textContent) || 0; return; }
  }

  function updateMemoryDisplay(){ /* optional UI feedback */ }

  function initTheme(){
    themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') body.classList.add('dark-mode'); else body.classList.add('light-mode');
    if (themeToggle) {
      // if checkbox-switch use change, else click
      if (themeToggle.type === 'checkbox') {
        themeToggle.checked = body.classList.contains('dark-mode');
        themeToggle.addEventListener('change', () => {
          body.classList.toggle('dark-mode'); body.classList.toggle('light-mode');
          localStorage.setItem('theme', body.classList.contains('dark-mode')? 'dark':'light');
        });
      } else {
        themeToggle.addEventListener('click', () => {
          body.classList.toggle('dark-mode'); body.classList.toggle('light-mode');
          localStorage.setItem('theme', body.classList.contains('dark-mode')? 'dark':'light');
        });
      }
    }
  }

  function initAccessibility(){
    document.querySelectorAll('.calculator button').forEach(b=>{
      if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', b.textContent.trim());
      b.setAttribute('tabindex','0');
      b.setAttribute('role','button');
    });
  }

  function init(){
    resultEl = document.getElementById('result');
    historyEl = document.getElementById('history');
    window.CALC_LOG_URL = window.CALC_LOG_URL || '{% url "log_calc" %}';

    initTheme();
    initAccessibility();
    updateDisplay();
    document.addEventListener('keydown', onKeydown);

    // delegate click events for buttons that don't have inline onclick
    document.querySelectorAll('.buttons button').forEach(btn=>{
      if (!btn.getAttribute('onclick')) btn.addEventListener('click', ()=>{ handleInput(btn.textContent.trim()); });
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  // export some helpers for inline calls or console
  window.calc = {
    appendNumber, chooseOperator, backspace, clearAll, calculate, handleInput, appendFunc, appendExpressionRaw
  };
  // also expose common helpers as globals for inline onclick handlers
  window.handleInput = handleInput;
  window.appendNumber = appendNumber;
  window.chooseOperator = chooseOperator;
  window.backspace = backspace;
  window.clearAll = clearAll;
  window.calculate = calculate;
  window.append = append;
})();
