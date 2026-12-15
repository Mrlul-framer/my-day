"use client";

import { format, formatDistanceToNowStrict } from "date-fns";
import { Newspaper, RefreshCw, ThumbsDown, ThumbsUp, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { FEEDS, sourceName } from "@/lib/feeds";
import { INTERESTS, type InterestId } from "@/lib/interests";
import { rankArticles } from "@/lib/ranking";
import type { Profile, RankedArticle, Reason, Vote } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { useNews } from "@/lib/useNews";
import type { Dict } from "@/lib/i18n/en";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { formatSigned, Note, Tile } from "./ui";

const PAGE_SIZE = 12;

function reasonClass(reason: Reason): string {
  if (reason.value > 0) return "reason reason-pos";
  if (reason.value < 0) return "reason reason-neg";
  return "reason";
}

function reasonText(reason: Reason, t: Dict): string {
  const topic = reason.category ? t.interests[reason.category] : "";
  const up = reason.value > 0;
  switch (reason.kind) {
    case "interest":
      return t.news.reasonInterest(topic);
    case "keyword":
      return t.news.reasonKeyword((reason.words ?? []).join(", "));
    case "category":
      return t.news.reasonCategory(topic, up);
    case "source":
      return t.news.reasonSource(sourceName(reason.sourceId ?? ""), up);
    case "words":
      return t.news.reasonWords((reason.words ?? []).join(", "));
    case "fresh":
      return t.news.reasonFresh(reason.hours ?? 0);
    case "disliked":
      return t.news.reasonDisliked;
  }
}

type CardProps = {
  item: RankedArticle;
  featured: boolean;
  onVote: (item: RankedArticle, vote: Vote) => void;
};

function ArticleCard({ item, featured, onVote }: CardProps) {
  const { t, locale } = useI18n();
  const { article } = item;
  const ago = article.publishedAt
    ? formatDistanceToNowStrict(Date.parse(article.publishedAt), { locale, addSuffix: true })
    : t.news.timeUnknown;

  return (
    <article className={`border-b py-4 t-rule ${item.vote === "down" ? "opacity-60" : ""}`}>
      <div className="t-muted flex flex-wrap gap-x-3 text-xs font-semibold">
        <span>{article.source}</span>
        <span>{t.interests[article.category]}</span>
        <time dateTime={article.publishedAt ?? undefined}>{ago}</time>
      </div>
      <h3 className={`mt-1 font-extrabold leading-snug tracking-tight ${featured ? "text-2xl" : "text-lg"}`}>
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-current"
        >
          {article.title}
        </a>
      </h3>
      {article.summary ? (
        <p className="t-muted mt-1 line-clamp-2 text-sm leading-relaxed">{article.summary}</p>
      ) : null}

      <div className="mt-3">
        <p className="mb-1.5 text-xs font-bold">{t.news.why(formatSigned(item.score))}</p>
        <ul className="flex flex-wrap gap-1.5">
          {item.reasons.map((reason) => (
            <li key={reason.kind} className={reasonClass(reason)}>
              {reason.kind === "disliked" ? null : <b>{formatSigned(reason.value)}</b>}
              <span>{reasonText(reason, t)}</span>
            </li>
          ))}
          {item.reasons.length === 0 ? <li className="reason">{t.news.noSignals}</li> : null}
        </ul>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t.news.feedbackFor(article.title)}>
        <button type="button" className="vote" aria-pressed={item.vote === "up"} onClick={() => onVote(item, "up")}>
          <ThumbsUp size={15} aria-hidden="true" />
          {t.news.interesting}
        </button>
        <button type="button" className="vote" aria-pressed={item.vote === "down"} onClick={() => onVote(item, "down")}>
          <ThumbsDown size={15} aria-hidden="true" />
          {t.news.notInteresting}
        </button>
      </div>
    </article>
  );
}

function Skeletons({ label }: { label: string }) {
  return (
    <div aria-busy="true" aria-label={label} className="flex flex-col gap-5">
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="flex flex-col gap-2">
          <div className="skeleton h-3 w-1/3" />
          <div className="skeleton h-6 w-full" />
          <div className="skeleton h-6 w-4/5" />
          <div className="skeleton h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function NewsTile({ profile }: { profile: Profile }) {
  const { t, locale } = useI18n();
  const { state, reload } = useNews();
  const adaptation = useAppStore((store) => store.adaptation);
  const vote = useAppStore((store) => store.vote);
  const setProfile = useAppStore((store) => store.setProfile);
  const push = useToastStore((store) => store.push);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const ranked = useMemo(
    () => (state.payload ? rankArticles(state.payload.articles, profile, adaptation) : []),
    [state.payload, profile, adaptation],
  );

  function feedLabel(feedId: string): string {
    const feed = FEEDS.find((item) => item.id === feedId);
    return feed ? `${sourceName(feed.sourceId)} (${t.interests[feed.category]})` : feedId;
  }

  function handleVote(item: RankedArticle, value: Vote) {
    const topic = t.interests[item.article.category];
    vote(item.article, value);
    if (item.vote === value) {
      push(t.news.toastCleared);
    } else if (value === "up") {
      push(t.news.toastUp(topic));
    } else {
      push(t.news.toastDown(topic));
    }
  }

  function toggleInterest(id: InterestId) {
    const has = profile.interests.includes(id);
    if (has && profile.interests.length === 1) {
      push(t.news.keepOne);
      return;
    }
    const interests = has
      ? profile.interests.filter((item) => item !== id)
      : [...profile.interests, id];
    setProfile({ ...profile, interests });
    push(has ? t.news.interestRemoved(t.interests[id]) : t.news.interestAdded(t.interests[id]));
  }

  const loading = state.status === "loading";
  const errors = state.payload?.errors ?? [];

  return (
    <Tile
      kind="news"
      icon={Newspaper}
      title={t.news.title}
      actions={
        <button type="button" className="btn" disabled={loading} onClick={() => void reload(true)}>
          <RefreshCw size={15} aria-hidden="true" className={loading ? "animate-spin" : ""} />
          {loading ? t.news.loading : t.news.refresh}
        </button>
      }
    >
      <div className="mb-4">
        <p className="mb-2 text-sm font-semibold">{t.news.interestsHint}</p>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <button
              key={interest.id}
              type="button"
              className="chip"
              aria-pressed={profile.interests.includes(interest.id)}
              onClick={() => toggleInterest(interest.id)}
            >
              {t.interests[interest.id]}
            </button>
          ))}
        </div>
      </div>

      {state.stale && state.payload ? (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-2xl border-2 border-[#d6a100] p-3 text-sm font-semibold"
        >
          <TriangleAlert size={18} aria-hidden="true" className="mt-0.5 flex-none" />
          <span>{t.news.stale(format(Date.parse(state.payload.fetchedAt), "d MMM, HH:mm", { locale }))}</span>
        </div>
      ) : null}

      {errors.length > 0 && state.status === "ready" ? (
        <details className="t-soft mb-3 rounded-2xl p-3 text-sm">
          <summary className="cursor-pointer font-semibold">{t.news.sourcesDown(errors.length, FEEDS.length)}</summary>
          <p className="t-muted mt-2">{errors.map((error) => feedLabel(error.feedId)).join(", ")}</p>
        </details>
      ) : null}

      {state.status === "loading" && !state.payload ? <Skeletons label={t.news.loadingAria} /> : null}

      {state.status === "error" ? (
        <div role="alert" className="t-soft rounded-2xl p-4">
          <p className="flex items-center gap-2 font-bold">
            <TriangleAlert size={18} aria-hidden="true" />
            {t.news.errorTitle}
          </p>
          <p className="t-muted mt-1 text-sm">
            {state.payload ? t.news.errorNoAnswer : t.news.errorUnreachable}
          </p>
          <button type="button" className="btn btn-solid mt-3" onClick={() => void reload(true)}>
            <RefreshCw size={15} aria-hidden="true" />
            {t.news.retry}
          </button>
        </div>
      ) : null}

      {state.status !== "error" && state.payload && ranked.length === 0 ? <Note>{t.news.empty}</Note> : null}

      {ranked.length > 0 ? (
        <div>
          {ranked.slice(0, limit).map((item, index) => (
            <ArticleCard key={item.article.id} item={item} featured={index === 0} onVote={handleVote} />
          ))}
          {limit < ranked.length ? (
            <button type="button" className="btn mt-4" onClick={() => setLimit((current) => current + PAGE_SIZE)}>
              {t.news.showMore(ranked.length - limit)}
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5">
        <Note>{t.news.footer}</Note>
      </div>
    </Tile>
  );
}
