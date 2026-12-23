'use strict';

(function(){
  function log(msg, ok) {
    var out = document.getElementById('test-output');
    var div = document.createElement('div');
    div.textContent = (ok ? 'PASS: ' : 'FAIL: ') + msg;
    div.style.color = ok ? 'green' : 'red';
    out.appendChild(div);
  }

  function assertEqual(name, actual, expected) {
    var ok = JSON.stringify(actual) === JSON.stringify(expected);
    log(name + ' => expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual), ok);
  }

  if (!window.JVTTest) {
    log('JVTTest helpers not found on window. Tests cannot run.', false);
    return;
  }

  // Age calculator tests
  // 41.656 human years = 1 "Jehovah hour" in your formula, so expect 1 hour 0 minutes.
  assertEqual('Age 41.656 years', window.JVTTest.computeJehovahAge(41.656).output, '1 hour 0 minutes');
  assertEqual('Age 0 years', window.JVTTest.computeJehovahAge(0).output, '0 minutes 0 seconds');
  assertEqual('Age rejects non-number', window.JVTTest.computeJehovahAge('41.656'), null);
  assertEqual('Age rejects infinity', window.JVTTest.computeJehovahAge(Infinity), null);
  assertEqual('Malformed age rejected', window.JVTTest.parseNumericInput('12abc', true).valid, false);
  assertEqual('Decimal age accepted', window.JVTTest.parseNumericInput('12.5', true).value, 12.5);
  assertEqual('Negative age retained for range validation', window.JVTTest.parseNumericInput('-1', true).value, -1);
  assertEqual('Malformed year rejected', window.JVTTest.parseNumericInput('607abc', false).valid, false);
  assertEqual('Year accepted', window.JVTTest.parseNumericInput('607', false).value, 607);
  assertEqual('Scientific notation rejected', window.JVTTest.parseNumericInput('1e309', true).valid, false);

  // BCE/CE calculator tests (structure only, years ago / in years)
  var currentYear = new Date().getFullYear();
  var diff1 = window.JVTTest.computeBceCeDiff(2024, 'CE', currentYear);
  assertEqual('2024 CE diff sign', diff1.diff >= 0, currentYear >= 2024);

  var diff2 = window.JVTTest.computeBceCeDiff(1, 'BCE', currentYear);
  assertEqual('1 BCE numeric year', diff2.numericYear, 0);
  assertEqual('Invalid BCE/CE era rejected', window.JVTTest.computeBceCeDiff(1, 'BC', currentYear), null);

})();
