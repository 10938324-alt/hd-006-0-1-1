import { computed, reactive, ref } from 'vue';
import { createRideRepository } from '../services/rideRepository';
import { isSameDate, isWithinDateRange } from '../utils/date';
import { getAverageRating, getRatingTrend, getRatingDistribution, getPositiveRate } from '../utils/scoring';

const repository = createRideRepository();

export function useRideBoard() {
  const state = ref(repository.getState());
  const currentUserIdRef = ref(repository.getCurrentUserId());
  const filters = reactive({
    keyword: '',
    date: '',
    tag: '',
  });

  const myRidesFilters = reactive({
    status: 'all',
    startDate: '',
    endDate: '',
  });

  const rides = computed(() => state.value.rides);

  const filteredRides = computed(() => {
    const keyword = filters.keyword.trim().toLowerCase();

    return rides.value.filter((ride) => {
      const matchesKeyword = !keyword
        || ride.destination.toLowerCase().includes(keyword)
        || ride.origin.toLowerCase().includes(keyword);
      const matchesDate = isSameDate(ride.departureTime, filters.date);
      const matchesTag = !filters.tag || ride.tags.includes(filters.tag);

      return matchesKeyword && matchesDate && matchesTag;
    });
  });

  const profiles = computed(() => repository.getProfiles(rides.value));

  const leaderboard = computed(() => (
    [...profiles.value]
      .sort((first, second) => second.rankingScore - first.rankingScore)
      .slice(0, 5)
  ));

  const currentUserId = computed(() => currentUserIdRef.value);

  const currentUserProfile = computed(() => {
    if (!currentUserId.value) {
      return {
        id: '',
        name: '尚未发布',
        tripCount: 0,
        reviews: [],
        averageRating: 5,
        positiveRate: 100,
        creditScore: 0,
        rankingScore: 0,
      };
    }
    return profiles.value.find((p) => p.id === currentUserId.value) || {
      id: currentUserId.value,
      name: '我',
      tripCount: 0,
      reviews: [],
      averageRating: 5,
      positiveRate: 100,
      creditScore: 80,
      rankingScore: 0,
    };
  });

  const myRides = computed(() => {
    if (!currentUserId.value) return [];
    return repository.getRidesByPublisher(currentUserId.value);
  });

  const myReviews = computed(() => {
    if (!currentUserId.value) return [];
    return repository.getReviewsForUser(currentUserId.value);
  });

  const filteredMyRides = computed(() => {
    return myRides.value.filter((ride) => {
      const matchesStatus = myRidesFilters.status === 'all' || ride.status === myRidesFilters.status;
      const matchesDateRange = isWithinDateRange(ride.departureTime, myRidesFilters.startDate, myRidesFilters.endDate);
      return matchesStatus && matchesDateRange;
    });
  });

  const myRidesByStatus = computed(() => {
    const groups = {
      active: [],
      completed: [],
    };
    const activeStatuses = ['招募中', '已满员', '已出发'];
    const completedStatuses = ['已完成'];

    filteredMyRides.value.forEach((ride) => {
      if (activeStatuses.includes(ride.status)) {
        groups.active.push(ride);
      } else if (completedStatuses.includes(ride.status)) {
        groups.completed.push(ride);
      }
    });

    groups.active.sort((a, b) => new Date(b.departureTime) - new Date(a.departureTime));
    groups.completed.sort((a, b) => new Date(b.departureTime) - new Date(a.departureTime));

    return groups;
  });

  const myReviewStats = computed(() => {
    const reviews = myReviews.value;
    return {
      total: reviews.length,
      averageRating: getAverageRating(reviews),
      positiveRate: getPositiveRate(reviews),
      trend: getRatingTrend(reviews),
      distribution: getRatingDistribution(reviews),
    };
  });

  function refresh(nextState) {
    state.value = nextState;
    currentUserIdRef.value = repository.getCurrentUserId();
  }

  function resetMyRidesFilters() {
    myRidesFilters.status = 'all';
    myRidesFilters.startDate = '';
    myRidesFilters.endDate = '';
  }

  return {
    filters,
    myRidesFilters,
    rides,
    filteredRides,
    profiles,
    leaderboard,
    currentUserId,
    currentUserProfile,
    myRides,
    myReviews,
    filteredMyRides,
    myRidesByStatus,
    myReviewStats,
    resetMyRidesFilters,
    addRide: (payload) => refresh(repository.addRide(payload)),
    addReview: (rideId, review) => refresh(repository.addReview(rideId, review)),
    updateRideStatus: (rideId, status) => refresh(repository.updateRideStatus(rideId, status)),
  };
}
