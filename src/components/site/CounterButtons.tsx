'use client';

import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toggleLike, trackView } from '@/lib/actions/counters';
import { formatCount, isLiked, nextLikeDelta, shouldCount } from '@/lib/counters';

type Props = { slug: string; views: number; likes: number; locale: 'vi' | 'en'; labels: { views: string; likes: string; like: string } };

export function CounterButtons({ slug, views, likes, locale, labels }: Props) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);

  useEffect(() => {
    setLiked(isLiked(slug, window.localStorage));
    if (shouldCount('view', slug, window.localStorage)) void trackView(slug);
  }, [slug]);

  function onLike() {
    const delta = nextLikeDelta(slug, window.localStorage);
    setLiked(delta === 1);
    setLikeCount((value) => Math.max(value + delta, 0));
    void toggleLike(slug, delta);
  }

  return (
    <div className="counters">
      <span>{views < 10 ? views : formatCount(views, locale)} {labels.views}</span>
      <button type="button" className="btn sm" aria-pressed={liked} aria-label={labels.like} onClick={onLike}>
        <Heart size={14} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" /> {likeCount < 10 ? likeCount : formatCount(likeCount, locale)} {labels.likes}
      </button>
    </div>
  );
}
