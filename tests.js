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
  assertEqual(
    'Future CE year uses singular year',
    window.JVTTest.formatBceCeResult(2027, 'CE', 2026).mainText,
    'The year 2027 CE is in 1 year (as of 2026 CE).'
  );
  assertEqual(
    'Past CE year uses plural years',
    window.JVTTest.formatBceCeResult(2024, 'CE', 2026).mainText,
    'The year 2024 CE was 2 years ago (as of 2026 CE).'
  );
  assertEqual(
    'Past CE year uses singular year',
    window.JVTTest.formatBceCeResult(2025, 'CE', 2026).mainText,
    'The year 2025 CE was 1 year ago (as of 2026 CE).'
  );
  assertEqual(
    'Future CE ratio uses exact wording',
    window.JVTTest.formatBceCeResult(2027, 'CE', 2026).ratioText,
    'In Jehovah’s view, that’s in 1 minute.'
  );

  var timelineStart = window.JVTTest.computeTimelinePosition(4026, 'BCE');
  assertEqual('Timeline starts at 4026 BCE', timelineStart.position, 0);
  assertEqual('Timeline start is in range', timelineStart.inRange, true);

  var timelineEnd = window.JVTTest.computeTimelinePosition(2975, 'CE');
  assertEqual('Timeline ends at 2975 CE', timelineEnd.position, 7);
  assertEqual('Timeline end is in range', timelineEnd.inRange, true);

  var timelineNowYear = new Date().getFullYear();
  var timelineNow = window.JVTTest.computeTimelinePosition(timelineNowYear, 'CE');
  var expectedTimelinePosition = Math.round(((timelineNowYear + 4025) / 7000 * 7) * 100) / 100;
  var expectedTimelinePercent = Math.round(((timelineNowYear + 4025) / 7000) * 100 * 100) / 100;
  assertEqual('Current year timeline position', Math.round(timelineNow.position * 100) / 100, expectedTimelinePosition);
  assertEqual('Current year timeline percent', Math.round(timelineNow.percent * 100) / 100, expectedTimelinePercent);

  var timelineBefore = window.JVTTest.computeTimelinePosition(4027, 'BCE');
  assertEqual('Timeline before range is flagged', timelineBefore.beforeRange, true);

})();
