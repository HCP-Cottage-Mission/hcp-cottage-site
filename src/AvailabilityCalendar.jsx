import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import RequestDatesForm from './RequestDatesForm.jsx';

const AVAILABLE_FROM = '2026-12-28';
const DEFAULT_MIN_NIGHTS = 31;
const DEFAULT_MAX_MONTHS_AHEAD = 6;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HELPER_NOTE =
  '31-night minimum stay: select a check-in date, then use the arrow to advance to the next month to check your checkout date.';

const FALLBACK_AVAILABILITY = {
  availableFrom: AVAILABLE_FROM,
  minNights: DEFAULT_MIN_NIGHTS,
  maxMonthsAhead: DEFAULT_MAX_MONTHS_AHEAD,
  bookedDates: [],
  synced: false,
};

function pad2(value) {
  return String(value).padStart(2, '0');
}

function toIsoDate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseIsoDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return { year, monthIndex: month - 1, day };
}

function addDays(isoDate, days) {
  const { year, monthIndex, day } = parseIsoDate(isoDate);
  const next = new Date(Date.UTC(year, monthIndex, day + days));
  return `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(next.getUTCDate())}`;
}

function nightsBetween(checkIn, checkOut) {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  const startUtc = Date.UTC(start.year, start.monthIndex, start.day);
  const endUtc = Date.UTC(end.year, end.monthIndex, end.day);
  return Math.round((endUtc - startUtc) / 86400000);
}

function formatLongDate(isoDate) {
  const { year, monthIndex, day } = parseIsoDate(isoDate);
  return new Date(Date.UTC(year, monthIndex, day)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function monthLabel(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function compareMonth(a, b) {
  if (a.year !== b.year) return a.year - b.year;
  return a.monthIndex - b.monthIndex;
}

function addMonths(year, monthIndex, count) {
  const date = new Date(Date.UTC(year, monthIndex + count, 1));
  return { year: date.getUTCFullYear(), monthIndex: date.getUTCMonth() };
}

function startMonthFromToday(todayIso) {
  const available = parseIsoDate(AVAILABLE_FROM);
  const availableMonth = { year: available.year, monthIndex: available.monthIndex };
  if (!todayIso) return availableMonth;
  const today = parseIsoDate(todayIso);
  const currentMonth = { year: today.year, monthIndex: today.monthIndex };
  return compareMonth(currentMonth, availableMonth) > 0 ? currentMonth : availableMonth;
}

function localTodayIso() {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function firstWeekday(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
}

function rangeContainsBookedNight(checkIn, checkOut, bookedSet) {
  let cursor = checkIn;
  while (cursor < checkOut) {
    if (bookedSet.has(cursor)) return true;
    cursor = addDays(cursor, 1);
  }
  return false;
}

function inquiryMailto(checkIn, checkOut, nights) {
  const subject = `Availability inquiry: ${formatLongDate(checkIn)} – ${formatLongDate(checkOut)}`;
  const body = [
    'Hello,',
    '',
    'I would like to inquire about staying at HCP Cottage.',
    '',
    `Check-in: ${formatLongDate(checkIn)}`,
    `Check-out: ${formatLongDate(checkOut)}`,
    `Nights: ${nights}`,
    '',
    'Thank you.',
  ].join('\n');
  return `mailto:info@hcpcottage.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function AvailabilityCalendar() {
  const [status, setStatus] = React.useState('loading');
  const [availability, setAvailability] = React.useState(FALLBACK_AVAILABILITY);
  const [todayIso, setTodayIso] = React.useState(null);
  const [viewMonth, setViewMonth] = React.useState(() => startMonthFromToday(null));
  const [checkIn, setCheckIn] = React.useState(null);
  const [checkOut, setCheckOut] = React.useState(null);
  const [rangeNote, setRangeNote] = React.useState('');

  React.useEffect(() => {
    const today = localTodayIso();
    setTodayIso(today);
    setViewMonth(startMonthFromToday(today));
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch('/api/availability', { headers: { Accept: 'application/json' } });
        if (!response.ok) {
          throw new Error('unavailable');
        }
        const payload = await response.json();
        if (cancelled) return;
        setAvailability({
          availableFrom: payload.availableFrom || AVAILABLE_FROM,
          minNights: Number(payload.minNights) || DEFAULT_MIN_NIGHTS,
          maxMonthsAhead: Number(payload.maxMonthsAhead) || DEFAULT_MAX_MONTHS_AHEAD,
          bookedDates: Array.isArray(payload.bookedDates) ? payload.bookedDates : [],
          synced: Boolean(payload.synced),
        });
        setStatus('ready');
      } catch {
        if (cancelled) return;
        setAvailability(FALLBACK_AVAILABILITY);
        setStatus('ready');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const minNights = availability.minNights || DEFAULT_MIN_NIGHTS;
  const availableFrom = availability.availableFrom || AVAILABLE_FROM;
  const bookedSet = React.useMemo(() => new Set(availability.bookedDates || []), [availability.bookedDates]);
  const firstMonth = startMonthFromToday(todayIso);
  const lastMonth = addMonths(firstMonth.year, firstMonth.monthIndex, availability.maxMonthsAhead || DEFAULT_MAX_MONTHS_AHEAD);
  const earliestCheckout = checkIn ? addDays(checkIn, minNights) : null;
  const selectedNights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const rangeIsValid = Boolean(checkIn && checkOut && selectedNights >= minNights);

  const isPastOrBeforeOpen = (isoDate) => {
    if (isoDate < availableFrom) return true;
    if (todayIso && isoDate < todayIso) return true;
    return false;
  };

  const isBookedNight = (isoDate) => bookedSet.has(isoDate);

  const canSelectCheckIn = (isoDate) => !isPastOrBeforeOpen(isoDate) && !isBookedNight(isoDate);

  const isValidCheckout = (isoDate) => {
    if (!checkIn || isoDate < earliestCheckout) return false;
    if (isoDate < availableFrom) return false;
    return !rangeContainsBookedNight(checkIn, isoDate, bookedSet);
  };

  const clearDates = () => {
    setCheckIn(null);
    setCheckOut(null);
    setRangeNote('');
  };

  const handleFormDatesChange = (nextMoveIn, nextMoveOut) => {
    setRangeNote('');
    if (!nextMoveIn) {
      setCheckIn(null);
      setCheckOut(null);
      return;
    }
    if (!canSelectCheckIn(nextMoveIn) && nextMoveIn !== checkIn) {
      return;
    }
    setCheckIn(nextMoveIn);
    if (
      nextMoveOut &&
      nextMoveOut >= addDays(nextMoveIn, minNights) &&
      !rangeContainsBookedNight(nextMoveIn, nextMoveOut, bookedSet)
    ) {
      setCheckOut(nextMoveOut);
      return;
    }
    setCheckOut(null);
  };

  const handleDayClick = (isoDate) => {
    setRangeNote('');

    if (!checkIn || checkOut) {
      if (!canSelectCheckIn(isoDate)) return;
      setCheckIn(isoDate);
      setCheckOut(null);
      return;
    }

    if (isoDate < checkIn) {
      if (!canSelectCheckIn(isoDate)) return;
      setCheckIn(isoDate);
      setCheckOut(null);
      return;
    }

    if (isoDate === checkIn) {
      return;
    }

    if (isoDate < earliestCheckout) {
      return;
    }

    if (rangeContainsBookedNight(checkIn, isoDate, bookedSet)) {
      setRangeNote('Those dates include unavailable nights. Please choose a different checkout date.');
      return;
    }

    setCheckOut(isoDate);
  };

  const goToPreviousMonth = () => {
    const previous = addMonths(viewMonth.year, viewMonth.monthIndex, -1);
    if (compareMonth(previous, firstMonth) >= 0) {
      setViewMonth(previous);
    }
  };

  const goToNextMonth = () => {
    const next = addMonths(viewMonth.year, viewMonth.monthIndex, 1);
    if (compareMonth(next, lastMonth) <= 0) {
      setViewMonth(next);
    }
  };

  const blanks = firstWeekday(viewMonth.year, viewMonth.monthIndex);
  const totalDays = daysInMonth(viewMonth.year, viewMonth.monthIndex);
  const cells = [];
  for (let i = 0; i < blanks; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(toIsoDate(viewMonth.year, viewMonth.monthIndex, day));
  }

  const canGoPrevious = compareMonth(viewMonth, firstMonth) > 0;
  const canGoNext = compareMonth(viewMonth, lastMonth) < 0;

  return (
    <div className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <div
        id="availability-calendar"
        className="w-full overflow-hidden rounded-3xl border border-[#e7e5e4] bg-[#fafaf9] p-5 sm:p-8"
      >
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8b5e34] mb-3">Availability</p>
        <h3 className="text-3xl sm:text-4xl font-serif italic text-[#1c1917] mb-4">Check open dates</h3>
        <p className="text-[#57534e] font-light leading-relaxed mb-6">
          {HELPER_NOTE}
        </p>

        {status === 'loading' ? (
          <div className="rounded-2xl border border-[#e7e5e4] bg-white px-6 py-16 text-center text-[#78716c]">
            Loading availability…
          </div>
        ) : (
          <>
            {!availability.synced && (
              <p className="mb-4 text-sm text-[#78716c] font-light">
                Live calendar sync is unavailable right now. You can still review the 31-night minimum and inquire about dates.
              </p>
            )}

            <div className="mb-5 flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-widest text-[#57534e]">
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-white border border-[#e7e5e4]" />
                Available
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#e7e5e4]" />
                Unavailable / Booked
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#8b5e34]" />
                Selected stay
              </span>
            </div>

            <div className="rounded-2xl border border-[#e7e5e4] bg-white p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={goToPreviousMonth}
                  disabled={!canGoPrevious}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e7e5e4] text-[#1c1917] transition-colors hover:border-[#8b5e34] hover:text-[#8b5e34] disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <p className="font-serif text-2xl italic text-[#1c1917]">{monthLabel(viewMonth.year, viewMonth.monthIndex)}</p>
                <button
                  type="button"
                  onClick={goToNextMonth}
                  disabled={!canGoNext}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e7e5e4] text-[#1c1917] transition-colors hover:border-[#8b5e34] hover:text-[#8b5e34] disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
                {WEEKDAYS.map((label) => (
                  <div key={label} className="py-2 text-center text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#a8a29e]">
                    {label}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {cells.map((isoDate, index) => {
                  if (!isoDate) {
                    return <div key={`blank-${index}`} className="aspect-square" />;
                  }

                  const booked = isBookedNight(isoDate);
                  const closed = isPastOrBeforeOpen(isoDate);
                  const selectedCheckIn = checkIn === isoDate;
                  const selectedCheckOut = checkOut === isoDate;
                  const inSelectedStay = Boolean(checkIn && checkOut && isoDate >= checkIn && isoDate < checkOut);
                  const choosingCheckout = Boolean(checkIn && !checkOut);
                  const tooSoon = Boolean(choosingCheckout && isoDate > checkIn && isoDate < earliestCheckout);
                  const blockedCheckout =
                    choosingCheckout && isoDate >= earliestCheckout && rangeContainsBookedNight(checkIn, isoDate, bookedSet);
                  const validCheckoutDay = choosingCheckout && isValidCheckout(isoDate);

                  let className =
                    'aspect-square rounded-xl text-sm sm:text-base transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b5e34]';
                  let disabled = false;

                  if (selectedCheckIn || selectedCheckOut || inSelectedStay) {
                    className += ' bg-[#8b5e34] text-white font-semibold';
                    disabled = Boolean(checkOut);
                  } else if (closed || (booked && !validCheckoutDay) || tooSoon || blockedCheckout) {
                    className += ' bg-[#e7e5e4] text-[#a8a29e] cursor-not-allowed';
                    disabled = true;
                  } else {
                    className += ' bg-[#fafaf9] text-[#1c1917] hover:bg-[#8b5e34]/10 hover:text-[#8b5e34]';
                  }

                  if (tooSoon && !closed && !booked) {
                    className = className.replace('bg-[#e7e5e4]', 'bg-[#f5f5f4]');
                  }

                  return (
                    <button
                      key={isoDate}
                      type="button"
                      data-date={isoDate}
                      disabled={disabled}
                      onClick={() => handleDayClick(isoDate)}
                      className={className}
                      aria-label={`${formatLongDate(isoDate)}${booked || closed ? ', unavailable' : ''}`}
                    >
                      {parseIsoDate(isoDate).day}
                    </button>
                  );
                })}
              </div>
            </div>

            {checkIn && !checkOut && (
              <p className="mt-5 text-[#1c1917] leading-relaxed">
                Check-in: {formatLongDate(checkIn)} — now advance to the next month and choose a checkout date at least {minNights} nights later (earliest: {formatLongDate(earliestCheckout)}).
              </p>
            )}

            {rangeNote && (
              <p className="mt-4 text-sm text-[#8b5e34] leading-relaxed">{rangeNote}</p>
            )}

            {(checkIn || checkOut) && (
              <button
                type="button"
                onClick={clearDates}
                className="mt-4 text-xs font-bold uppercase tracking-widest text-[#8b5e34] border-b border-[#8b5e34] pb-1 hover:text-[#1c1917] hover:border-[#1c1917] transition-colors"
              >
                Clear dates
              </button>
            )}

            {rangeIsValid && (
              <div className="mt-6 rounded-2xl border border-[#e7e5e4] bg-white p-5 sm:p-6">
                <p className="font-serif text-2xl italic text-[#1c1917] mb-3">
                  Available: {formatLongDate(checkIn)} – {formatLongDate(checkOut)} ({selectedNights} nights)
                </p>
                <p className="text-[#57534e] font-light leading-relaxed mb-5">
                  To inquire about these dates, call or text{' '}
                  <a className="text-[#8b5e34] underline" href="tel:+16787532688">+1 (678) 753-2688</a>
                  {' '}or email{' '}
                  <a className="text-[#8b5e34] underline" href="mailto:info@hcpcottage.com">info@hcpcottage.com</a>
                </p>
                <a
                  href={inquiryMailto(checkIn, checkOut, selectedNights)}
                  className="inline-flex items-center justify-center rounded-full bg-[#8b5e34] px-8 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#1c1917]"
                >
                  Email About These Dates
                </a>
              </div>
            )}
          </>
        )}
      </div>
      <RequestDatesForm
        moveIn={checkIn || ''}
        moveOut={checkOut || ''}
        bookedDates={availability.bookedDates}
        minNights={minNights}
        availableFrom={availableFrom}
        onDatesChange={handleFormDatesChange}
      />
    </div>
  );
}

export default AvailabilityCalendar;
