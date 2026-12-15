"use client";

import { Pencil, Trash2, User } from "lucide-react";
import { useState } from "react";
import { calcAge, daysUntilBirthday } from "@/lib/age";
import type { DayKey, Profile } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { getZodiac } from "@/lib/zodiac";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { ProfileForm } from "./ProfileForm";
import { Note, Tile } from "./ui";

type Props = { profile: Profile; today: DayKey };

export function ProfileTile({ profile, today }: Props) {
  const { t } = useI18n();
  const setProfile = useAppStore((state) => state.setProfile);
  const resetAll = useAppStore((state) => state.resetAll);
  const push = useToastStore((state) => state.push);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const age = calcAge(profile.birthDate, today);
  const sign = getZodiac(profile.birthDate);
  const signText = t.zodiac[sign.id];
  const daysLeft = daysUntilBirthday(profile.birthDate, today);

  if (editing) {
    return (
      <Tile kind="profile" icon={User} title={t.profile.editTitle}>
        <ProfileForm
          initial={profile}
          submitLabel={t.profile.save}
          onSubmit={(next) => {
            setProfile(next);
            setEditing(false);
            push(t.profile.saved);
          }}
          onCancel={() => setEditing(false)}
        />
      </Tile>
    );
  }

  return (
    <Tile
      kind="profile"
      icon={User}
      title={t.profile.greeting(profile.name)}
      actions={
        <button type="button" className="btn" onClick={() => setEditing(true)}>
          <Pencil size={15} aria-hidden="true" />
          {t.profile.edit}
        </button>
      }
    >
      <div className="flex items-end gap-4">
        <p
          className="text-8xl font-extrabold leading-none tracking-tighter"
          aria-label={`${age} ${t.profile.yearsOld(age)}`}
        >
          {age}
        </p>
        <p className="pb-2 text-lg font-semibold leading-tight">
          {t.profile.yearsOld(age)}
          <span className="t-muted block text-sm font-medium">
            {daysLeft === 0 ? t.profile.birthdayToday : t.profile.birthdayIn(daysLeft)}
          </span>
        </p>
      </div>

      <div className="t-soft mt-5 flex items-center gap-3 rounded-2xl p-3">
        <span className="text-4xl" aria-hidden="true">
          {sign.symbol}
        </span>
        <p className="font-bold leading-tight">
          {signText.name}
          <span className="t-muted block text-sm font-medium">{signText.dates}</span>
        </p>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-sm font-semibold">{t.profile.interests}</p>
        <ul className="flex flex-wrap gap-2">
          {profile.interests.map((id) => (
            <li key={id} className="chip">
              {t.interests[id]}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t pt-4 t-rule">
        {confirmingDelete ? (
          <div className="flex flex-col gap-3">
            <Note>{t.profile.deleteNote}</Note>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  resetAll();
                  setConfirmingDelete(false);
                }}
              >
                {t.profile.deleteConfirm}
              </button>
              <button type="button" className="btn" onClick={() => setConfirmingDelete(false)}>
                {t.profile.keep}
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn" onClick={() => setConfirmingDelete(true)}>
            <Trash2 size={15} aria-hidden="true" />
            {t.profile.delete}
          </button>
        )}
      </div>
    </Tile>
  );
}
