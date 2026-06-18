export function getAverageRating(reviews) {
  if (!reviews.length) return 5;

  const total = reviews.reduce((sum, review) => sum + Number(review.rating), 0);
  return Number((total / reviews.length).toFixed(1));
}

export function getPositiveRate(reviews) {
  if (!reviews.length) return 100;

  const positiveCount = reviews.filter((review) => Number(review.rating) >= 4).length;
  return Math.round((positiveCount / reviews.length) * 100);
}

export function getCreditScore(profile) {
  const averageRating = getAverageRating(profile.reviews);
  const completionBonus = Math.min(profile.tripCount * 2, 20);
  return Math.min(100, Math.round(averageRating * 16 + completionBonus));
}

export function getRankingScore(profile) {
  return profile.tripCount * 8 + getPositiveRate(profile.reviews) * 0.6 + getAverageRating(profile.reviews) * 6;
}

export function getRatingTrend(reviews, recentDays = 30) {
  if (!reviews.length) {
    return { direction: 'stable', recentAvg: 5, earlierAvg: 5, diff: 0 };
  }

  const now = Date.now();
  const threshold = now - recentDays * 24 * 60 * 60 * 1000;

  const recentReviews = reviews.filter((r) => new Date(r.createdAt).getTime() >= threshold);
  const earlierReviews = reviews.filter((r) => new Date(r.createdAt).getTime() < threshold);

  const recentAvg = getAverageRating(recentReviews);
  const earlierAvg = getAverageRating(earlierReviews);
  const diff = Number((recentAvg - earlierAvg).toFixed(1));

  let direction = 'stable';
  if (diff >= 0.3) direction = 'up';
  else if (diff <= -0.3) direction = 'down';

  return { direction, recentAvg, earlierAvg, diff };
}

export function getRatingDistribution(reviews) {
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    const rating = Math.max(1, Math.min(5, Math.round(Number(r.rating))));
    distribution[rating] += 1;
  });
  return distribution;
}
