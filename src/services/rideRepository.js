import { defaultState } from './seedData';
import { loadState, saveState, loadCurrentUserId, saveCurrentUserId } from './storage';
import { getAverageRating, getCreditScore, getPositiveRate, getRankingScore } from '../utils/scoring';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function createRideRepository() {
  let state = loadState(defaultState);
  let currentUserId = loadCurrentUserId();

  function persist(nextState) {
    state = nextState;
    saveState(state);
    return state;
  }

  function getState() {
    return state;
  }

  function getCurrentUserId() {
    return currentUserId;
  }

  function setCurrentUserId(userId) {
    currentUserId = userId;
    saveCurrentUserId(userId);
    return userId;
  }

  function ensureCurrentUser(name) {
    if (currentUserId) return currentUserId;
    const newId = createId('user');
    setCurrentUserId(newId);
    return newId;
  }

  function addRide(payload) {
    const publisherId = ensureCurrentUser(payload.publisherName);
    const ride = {
      id: createId('ride'),
      publisherId,
      publisherName: payload.publisherName.trim(),
      origin: payload.origin.trim(),
      destination: payload.destination.trim(),
      departureTime: payload.departureTime,
      seatMode: payload.seatMode,
      seatCount: Number(payload.seatCount),
      costNote: payload.costNote.trim(),
      petAllowed: payload.petAllowed,
      luggageAllowed: payload.luggageAllowed,
      stops: payload.stops,
      contact: payload.contact.trim(),
      tags: payload.tags,
      status: '招募中',
      notes: payload.notes.trim(),
      reviews: [],
      createdAt: new Date().toISOString(),
    };

    return persist({
      ...state,
      rides: [ride, ...state.rides],
    });
  }

  function updateRideStatus(rideId, status) {
    return persist({
      ...state,
      rides: state.rides.map((ride) => (
        ride.id === rideId ? { ...ride, status } : ride
      )),
    });
  }

  function addReview(rideId, review) {
    return persist({
      ...state,
      rides: state.rides.map((ride) => {
        if (ride.id !== rideId) return ride;

        return {
          ...ride,
          reviews: [
            {
              id: createId('review'),
              reviewerName: review.reviewerName.trim(),
              targetUserId: ride.publisherId,
              rating: Number(review.rating),
              text: review.text.trim(),
              createdAt: new Date().toISOString(),
            },
            ...ride.reviews,
          ],
        };
      }),
    });
  }

  function getRidesByPublisher(publisherId) {
    return state.rides.filter((ride) => ride.publisherId === publisherId);
  }

  function getReviewsForUser(userId) {
    const reviews = [];
    state.rides.forEach((ride) => {
      ride.reviews.forEach((review) => {
        if (review.targetUserId === userId) {
          reviews.push({
            ...review,
            rideId: ride.id,
            rideTitle: `${ride.origin} → ${ride.destination}`,
            rideDepartureTime: ride.departureTime,
          });
        }
      });
    });
    return reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function getProfiles(rides = state.rides) {
    const profiles = new Map();

    rides.forEach((ride) => {
      if (!profiles.has(ride.publisherId)) {
        profiles.set(ride.publisherId, {
          id: ride.publisherId,
          name: ride.publisherName,
          tripCount: 0,
          reviews: [],
        });
      }

      const profile = profiles.get(ride.publisherId);
      profile.tripCount += ['已出发', '已完成'].includes(ride.status) ? 1 : 0;
      profile.reviews.push(...ride.reviews);
    });

    return Array.from(profiles.values()).map((profile) => ({
      ...profile,
      averageRating: getAverageRating(profile.reviews),
      positiveRate: getPositiveRate(profile.reviews),
      creditScore: getCreditScore(profile),
      rankingScore: getRankingScore(profile),
    }));
  }

  return {
    getState,
    getCurrentUserId,
    setCurrentUserId,
    ensureCurrentUser,
    getRidesByPublisher,
    getReviewsForUser,
    addRide,
    addReview,
    updateRideStatus,
    getProfiles,
  };
}
