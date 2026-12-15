"use client";

import { useId, useState, type FormEvent } from "react";
import { todayKey } from "@/lib/dayKey";
import { INTERESTS, type InterestId } from "@/lib/interests";
import type { Profile } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { DatePicker } from "./DatePicker";
import { MIN_BIRTH_DATE, validateProfile, type ProfileErrors } from "@/lib/validation";

type Props = {
  initial?: Profile;
  submitLabel: string;
  onSubmit: (profile: Profile) => void;
  onCancel?: () => void;
};

export function ProfileForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const { t } = useI18n();
  const [name, setName] = useState(initial?.name ?? "");
  const [birthDate, setBirthDate] = useState(initial?.birthDate ?? "");
  const [interests, setInterests] = useState<InterestId[]>(initial?.interests ?? []);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const nameId = useId();
  const dateId = useId();
  const interestsId = useId();

  function toggleInterest(id: InterestId) {
    setInterests((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateProfile({ name, birthDate, interests });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    onSubmit(result.profile);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={nameId} className="text-sm font-semibold">
          {t.form.name}
        </label>
        <input
          id={nameId}
          className="input"
          value={name}
          maxLength={40}
          autoComplete="given-name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${nameId}-error` : undefined}
          onChange={(event) => setName(event.target.value)}
        />
        {errors.name ? (
          <p id={`${nameId}-error`} role="alert" className="text-sm font-semibold text-[#ff8a92]">
            {t.errors[errors.name]}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={dateId} className="text-sm font-semibold">
          {t.form.birthDate}
        </label>
        <DatePicker
          id={dateId}
          variant="field"
          startInYears
          label={t.form.birthDate}
          placeholder={t.picker.chooseDate}
          value={birthDate}
          min={MIN_BIRTH_DATE}
          max={todayKey()}
          invalid={Boolean(errors.birthDate)}
          describedBy={errors.birthDate ? `${dateId}-error` : undefined}
          onChange={setBirthDate}
        />
        {errors.birthDate ? (
          <p id={`${dateId}-error`} role="alert" className="text-sm font-semibold text-[#ff8a92]">
            {t.errors[errors.birthDate]}
          </p>
        ) : null}
      </div>

      <fieldset className="flex flex-col gap-2" aria-describedby={errors.interests ? `${interestsId}-error` : undefined}>
        <legend className="mb-1 text-sm font-semibold">{t.form.interests}</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <button
              key={interest.id}
              type="button"
              className="chip"
              aria-pressed={interests.includes(interest.id)}
              onClick={() => toggleInterest(interest.id)}
            >
              {t.interests[interest.id]}
            </button>
          ))}
        </div>
        {errors.interests ? (
          <p id={`${interestsId}-error`} role="alert" className="text-sm font-semibold text-[#ff8a92]">
            {t.errors[errors.interests]}
          </p>
        ) : null}
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-solid">
          {submitLabel}
        </button>
        {onCancel ? (
          <button type="button" className="btn" onClick={onCancel}>
            {t.common.cancel}
          </button>
        ) : null}
      </div>
    </form>
  );
}
