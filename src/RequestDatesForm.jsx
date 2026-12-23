import React from 'react';

const AVAILABLE_FROM = '2026-12-28';
const MIN_NIGHTS = 31;

function nightsBetween(moveIn, moveOut) {
  if (!moveIn || !moveOut) return 0;
  const start = Date.UTC(...moveIn.split('-').map((part, index) => (index === 1 ? Number(part) - 1 : Number(part))));
  const end = Date.UTC(...moveOut.split('-').map((part, index) => (index === 1 ? Number(part) - 1 : Number(part))));
  return Math.round((end - start) / 86400000);
}

function addDays(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  const pad = (value) => String(value).padStart(2, '0');
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

function rangeContainsBookedNight(moveIn, moveOut, bookedDates) {
  const booked = new Set(bookedDates || []);
  let cursor = moveIn;
  while (cursor < moveOut) {
    if (booked.has(cursor)) return true;
    cursor = addDays(cursor, 1);
  }
  return false;
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function fallbackMailto(fields) {
  const nights = nightsBetween(fields.moveIn, fields.moveOut);
  const subject = `Date Request: ${fields.fullName || 'Guest'} (${fields.moveIn || 'move-in'} to ${fields.moveOut || 'move-out'})`;
  const body = [
    'Hello,',
    '',
    'I would like to request dates at HCP Cottage.',
    '',
    `Full name: ${fields.fullName}`,
    `Email: ${fields.email}`,
    `Phone: ${fields.phone}`,
    `Move-in: ${fields.moveIn}`,
    `Move-out: ${fields.moveOut}`,
    `Nights: ${nights || ''}`,
    `Guests: ${fields.guests}`,
    `Second adult's email: ${fields.secondAdultEmail || ''}`,
    `Notes: ${fields.notes || ''}`,
    '',
    'Thank you.',
  ].join('\n');
  return `mailto:info@hcpcottage.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  moveIn: '',
  moveOut: '',
  guests: '1',
  secondAdultEmail: '',
  notes: '',
  company: '',
};

function RequestDatesForm({ moveIn, moveOut, bookedDates, minNights = MIN_NIGHTS, availableFrom = AVAILABLE_FROM, onDatesChange }) {
  const [fields, setFields] = React.useState(EMPTY_FORM);
  const [error, setError] = React.useState('');
  const [status, setStatus] = React.useState('idle');
  const [fallbackHref, setFallbackHref] = React.useState('');

  React.useEffect(() => {
    setFields((current) => ({
      ...current,
      moveIn: moveIn || '',
      moveOut: moveOut || '',
    }));
  }, [moveIn, moveOut]);

  const updateField = (name, value) => {
    setFields((current) => ({ ...current, [name]: value }));
    setError('');
    if (name === 'moveIn' || name === 'moveOut') {
      const nextMoveIn = name === 'moveIn' ? value : fields.moveIn;
      const nextMoveOut = name === 'moveOut' ? value : fields.moveOut;
      onDatesChange?.(nextMoveIn, nextMoveOut);
    }
  };

  const validate = () => {
    if (!fields.fullName.trim()) return 'Please enter your full name.';
    if (!isEmail(fields.email)) return 'Please enter a valid email address.';
    if (!fields.phone.trim()) return 'Please enter a phone number.';
    if (!fields.moveIn || !fields.moveOut) return 'Please choose move-in and move-out dates.';
    if (fields.moveIn < availableFrom) return 'Move-in must be on or after December 28, 2026.';
    if (nightsBetween(fields.moveIn, fields.moveOut) < minNights) {
      return 'Please choose a stay of at least 31 nights.';
    }
    if (rangeContainsBookedNight(fields.moveIn, fields.moveOut, bookedDates)) {
      return 'Those dates include unavailable nights. Please choose a different range.';
    }
    if (fields.guests !== '1' && fields.guests !== '2') return 'Please choose 1 or 2 guests.';
    if (fields.secondAdultEmail && !isEmail(fields.secondAdultEmail)) {
      return 'Please enter a valid second adult email, or leave it blank.';
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setStatus('submitting');
    setError('');
    const payload = {
      fullName: fields.fullName.trim(),
      email: fields.email.trim(),
      phone: fields.phone.trim(),
      moveIn: fields.moveIn,
      moveOut: fields.moveOut,
      guests: Number(fields.guests),
      secondAdultEmail: fields.secondAdultEmail.trim(),
      notes: fields.notes.trim(),
      company: fields.company,
    };

    try {
      const response = await fetch('/api/request-dates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        setStatus('success');
        return;
      }
      setFallbackHref(fallbackMailto(payload));
      setStatus('fallback');
    } catch {
      setFallbackHref(fallbackMailto(payload));
      setStatus('fallback');
    }
  };

  if (status === 'success') {
    return (
      <div id="request-dates" className="w-full rounded-3xl border border-[#e7e5e4] bg-[#fafaf9] p-5 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8b5e34] mb-3">Request dates</p>
        <h3 className="text-3xl font-serif italic text-[#1c1917] mb-4">Thank you</h3>
        <p className="text-[#57534e] font-light leading-relaxed">
          Your date request was sent. We will confirm availability and follow up by email with next steps.
        </p>
        <p className="mt-6 text-[#1c1917]">
          You can also call or text <a className="text-[#8b5e34] underline" href="tel:+16787532688">+1 (678) 753-2688</a> or email <a className="text-[#8b5e34] underline" href="mailto:info@hcpcottage.com">info@hcpcottage.com</a>.
        </p>
      </div>
    );
  }

  return (
    <div id="request-dates" className="w-full rounded-3xl border border-[#e7e5e4] bg-[#fafaf9] p-5 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8b5e34] mb-3">Inquire</p>
      <h3 className="text-3xl sm:text-4xl font-serif italic text-[#1c1917] mb-4">Request dates</h3>
      <p className="text-[#57534e] font-light leading-relaxed mb-6">
        Share your preferred stay and we will follow up by email. No payment is collected on this site.
      </p>

      {status === 'fallback' && (
        <div className="mb-6 rounded-2xl border border-[#e7e5e4] bg-white p-4 text-sm text-[#57534e] leading-relaxed">
          We could not send the form automatically. Please email your request so it is not lost:{' '}
          <a className="text-[#8b5e34] underline" href={fallbackHref}>Email this date request</a>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Full name</span>
          <input
            required
            name="fullName"
            autoComplete="name"
            value={fields.fullName}
            onChange={(event) => updateField('fullName', event.target.value)}
            className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Email address</span>
          <input
            required
            type="email"
            name="email"
            autoComplete="email"
            value={fields.email}
            onChange={(event) => updateField('email', event.target.value)}
            className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Phone number</span>
          <input
            required
            type="tel"
            name="phone"
            autoComplete="tel"
            value={fields.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Desired move-in date</span>
            <input
              required
              type="date"
              name="moveIn"
              min={availableFrom}
              value={fields.moveIn}
              onChange={(event) => updateField('moveIn', event.target.value)}
              className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Desired move-out date</span>
            <input
              required
              type="date"
              name="moveOut"
              min={availableFrom}
              value={fields.moveOut}
              onChange={(event) => updateField('moveOut', event.target.value)}
              className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Number of guests</span>
          <select
            required
            name="guests"
            value={fields.guests}
            onChange={(event) => updateField('guests', event.target.value)}
            className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
          >
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Second adult&apos;s email (optional; for 2 guests 18+)</span>
          <input
            type="email"
            name="secondAdultEmail"
            value={fields.secondAdultEmail}
            onChange={(event) => updateField('secondAdultEmail', event.target.value)}
            className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#1c1917]">Optional notes</span>
          <textarea
            name="notes"
            rows="4"
            value={fields.notes}
            onChange={(event) => updateField('notes', event.target.value)}
            className="w-full rounded-2xl border border-[#e7e5e4] bg-white px-4 py-3 text-[#1c1917] outline-none focus:border-[#8b5e34]"
          />
        </label>

        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label>
            Company
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              value={fields.company}
              onChange={(event) => updateField('company', event.target.value)}
            />
          </label>
        </div>

        {error && <p className="text-sm text-[#8b5e34] leading-relaxed">{error}</p>}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex w-full items-center justify-center rounded-full bg-[#8b5e34] px-8 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#1c1917] disabled:opacity-60"
        >
          {status === 'submitting' ? 'Sending…' : 'Request Dates'}
        </button>
        <p className="text-sm text-[#78716c] font-light leading-relaxed">
          No payment required now. We&apos;ll confirm availability and follow up by email with next steps for $44.99 KeyCheck tenant screening.
        </p>
      </form>

      <p className="mt-6 text-[#1c1917] leading-relaxed">
        Prefer to reach us directly? Call or text{' '}
        <a className="text-[#8b5e34] underline" href="tel:+16787532688">+1 (678) 753-2688</a>
        {' '}or email{' '}
        <a className="text-[#8b5e34] underline" href="mailto:info@hcpcottage.com">info@hcpcottage.com</a>.
      </p>
    </div>
  );
}

export default RequestDatesForm;
