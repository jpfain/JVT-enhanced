(function (global) {
'use strict';

function computeJehovahAge(age) {
  if (typeof age !== 'number' || !Number.isFinite(age) || age < 0) return null;
  const totalHours = age / 41.656;
  let D = Math.floor(totalHours / 24);
  let H = Math.floor(totalHours % 24);
  let M = Math.floor((totalHours * 60) % 60);
  let S = Math.round((totalHours * 3600) % 60);
  if (S === 60) { S = 0; M += 1; }
  if (M === 60) { M = 0; H += 1; }
  if (H === 24) { H = 0; D += 1; }
  let output = '';
  if (D > 0) output = `${D} day${D!==1?'s':''} ${H} hour${H!==1?'s':''}`;
  else if (H > 0) output = `${H} hour${H!==1?'s':''} ${M} minute${M!==1?'s':''}`;
  else output = `${M} minute${M!==1?'s':''} ${S} second${S!==1?'s':''}`;
  return { D, H, M, S, output };
}

function computeBceCeDiff(year, era, currentYear) {
  if (typeof year !== 'number' || !Number.isFinite(year) || year < 1) return null;
  if (era !== 'BCE' && era !== 'CE') return null;
  const current = typeof currentYear === 'number' && Number.isFinite(currentYear)
    ? currentYear
    : new Date().getFullYear();
  const numericYear = (era === "BCE") ? -year + 1 : year;
  const diff = current - numericYear;
  const absDiff = Math.abs(diff);
  const daysJehovah = absDiff / 1000;
  const roundedDays = Math.floor(daysJehovah);
  const hrs = (daysJehovah * 24) % 24;
  const mins = (hrs % 1) * 60;
  const parts = [];
  if (roundedDays > 0) parts.push(`${roundedDays} day${roundedDays!==1?'s':''}`);
  if (Math.floor(hrs) > 0) parts.push(`${Math.floor(hrs)} hour${Math.floor(hrs)!==1?'s':''}`);
  parts.push(`${Math.floor(mins)} minute${Math.floor(mins)!==1?'s':''}`);
  const formatted = parts.length>1?parts.slice(0,-1).join(' ')+' and '+parts.slice(-1):parts[0];
  return { current, numericYear, diff, absDiff, daysJehovah, formatted };
}

function formatBceCeResult(year, era, currentYear) {
  const data = computeBceCeDiff(year, era, currentYear);
  if (!data) return null;

  const mainValue = data.diff >= 0 ? data.diff : data.absDiff;
  const yearLabel = mainValue === 1 ? 'year' : 'years';
  const mainPrefix = 'The year ';
  const mainMiddle = data.diff >= 0 ? ' was ' : ' is in ';
  const mainSuffix = data.diff >= 0
    ? ` ${yearLabel} ago (as of ${data.current} CE).`
    : ` ${yearLabel} (as of ${data.current} CE).`;
  const ratioPrefix = data.diff >= 0
    ? 'In Jehovah’s view, that’s '
    : 'In Jehovah’s view, that’s in ';

  return {
    mainText: `${mainPrefix}${year} ${era}${mainMiddle}${mainValue.toLocaleString()}${mainSuffix}`,
    ratioText: `${ratioPrefix}${data.formatted}.`,
    mainValue,
    mainPrefix,
    mainMiddle,
    mainSuffix,
    ratioPrefix,
    formatted: data.formatted
  };
}

function computeTimelinePosition(year, era) {
  if (typeof year !== 'number' || !Number.isFinite(year) || year < 1) return null;
  if (era !== 'BCE' && era !== 'CE') return null;

  const startNumericYear = -4025;
  const endNumericYear = 2975;
  const timelineYears = endNumericYear - startNumericYear;
  const numericYear = era === 'BCE' ? -year + 1 : year;
  const elapsedYears = numericYear - startNumericYear;
  const position = (elapsedYears / timelineYears) * 7;
  const clampedPosition = Math.max(0, Math.min(7, position));

  return {
    startNumericYear,
    endNumericYear,
    timelineYears,
    numericYear,
    elapsedYears,
    position,
    clampedPosition,
    percent: (clampedPosition / 7) * 100,
    inRange: position >= 0 && position <= 7,
    beforeRange: position < 0,
    afterRange: position > 7
  };
}

function parseNumericInput(value, allowDecimals) {
  const normalized = String(value).replace(/,/g, '').trim();
  if (!normalized) {
    return { valid: false, empty: true, value: null };
  }

  const pattern = allowDecimals
    ? /^-?(?:\d+(?:\.\d*)?|\.\d+)$/
    : /^-?\d+$/;
  if (!pattern.test(normalized)) {
    return { valid: false, empty: false, value: null };
  }

  const number = Number(normalized);
  if (!Number.isFinite(number)) {
    return { valid: false, empty: false, value: null };
  }
  return { valid: true, empty: false, value: number };
}

global.JVTCalculator = {
  computeJehovahAge,
  computeBceCeDiff,
  formatBceCeResult,
  computeTimelinePosition,
  parseNumericInput
};

})(window);
