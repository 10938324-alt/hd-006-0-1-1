<template>
  <main class="app-shell">
    <section class="hero">
      <div>
        <p class="eyebrow">活动拼车出行搭子信息板</p>
        <h1>找到同一目的地的顺路搭子</h1>
        <p>
          发布或查找音乐节、马拉松、露营、展会等活动拼车信息，出发地、费用、途经站点和联系方式一屏看清。
        </p>
      </div>
      <StatsStrip :rides="rides" />
    </section>

    <nav class="view-tabs" role="tablist" aria-label="页面导航">
      <button
        type="button"
        role="tab"
        :aria-selected="currentView === 'board'"
        :class="{ active: currentView === 'board' }"
        @click="currentView = 'board'"
      >
        拼车广场
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="currentView === 'my'"
        :class="{ active: currentView === 'my' }"
        @click="currentView = 'my'"
      >
        我的拼车
        <span v-if="myRides.length" class="view-tabs__badge">{{ myRides.length }}</span>
      </button>
    </nav>

    <div class="workspace">
      <aside class="sidebar" v-show="currentView === 'board'">
        <RideForm @submit="handleAddRide" />
        <LeaderboardPanel :profiles="leaderboard" />
      </aside>

      <section class="board-area" v-show="currentView === 'board'">
        <RideFilters :filters="filters" />

        <div class="board-header">
          <div>
            <p class="eyebrow">拼车列表</p>
            <h2>{{ filteredRides.length }} 条匹配信息</h2>
          </div>
        </div>

        <div v-if="filteredRides.length" class="ride-grid">
          <RideCard
            v-for="ride in filteredRides"
            :key="ride.id"
            :ride="ride"
            :profile="getProfile(ride.publisherId)"
            @select="selectedRideId = ride.id"
          />
        </div>

        <section v-else class="empty-state">
          <h2>暂未找到匹配拼车</h2>
          <p>换个目的地关键词、日期或活动标签再试试。</p>
        </section>
      </section>

      <section class="board-area" v-show="currentView === 'my'">
        <MyRides
          :filters="myRidesFilters"
          :myRides="myRides"
          :myReviews="myReviews"
          :filteredMyRides="filteredMyRides"
          :myRidesByStatus="myRidesByStatus"
          :myReviewStats="myReviewStats"
          :resetFilters="resetMyRidesFilters"
          @select="selectedRideId = $event.id"
        />
      </section>
    </div>

    <RideDetailModal
      v-if="selectedRide"
      :ride="selectedRide"
      :profile="getProfile(selectedRide.publisherId)"
      @close="selectedRideId = ''"
      @review="handleAddReview"
      @status-change="handleStatusChange"
    />
  </main>
</template>

<script setup>
import { computed, ref } from 'vue';
import LeaderboardPanel from './components/LeaderboardPanel.vue';
import MyRides from './components/MyRides.vue';
import RideCard from './components/RideCard.vue';
import RideDetailModal from './components/RideDetailModal.vue';
import RideFilters from './components/RideFilters.vue';
import RideForm from './components/RideForm.vue';
import StatsStrip from './components/StatsStrip.vue';
import { useRideBoard } from './composables/useRideBoard';

const {
  filters,
  myRidesFilters,
  rides,
  filteredRides,
  profiles,
  leaderboard,
  myRides,
  myReviews,
  filteredMyRides,
  myRidesByStatus,
  myReviewStats,
  resetMyRidesFilters,
  addRide,
  addReview,
  updateRideStatus,
} = useRideBoard();

const currentView = ref('board');
const selectedRideId = ref('');
const selectedRide = computed(() => rides.value.find((ride) => ride.id === selectedRideId.value));

function getProfile(profileId) {
  return profiles.value.find((profile) => profile.id === profileId) ?? {
    id: profileId,
    name: '匿名用户',
    tripCount: 0,
    reviews: [],
    averageRating: 5,
    positiveRate: 100,
    creditScore: 80,
  };
}

function handleAddRide(payload) {
  addRide(payload);
  currentView.value = 'my';
}

function handleAddReview(rideId, review) {
  addReview(rideId, review);
}

function handleStatusChange(rideId, status) {
  updateRideStatus(rideId, status);
}
</script>
