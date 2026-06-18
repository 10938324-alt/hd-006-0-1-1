<template>
  <section class="my-rides">
    <header class="my-rides__header">
      <div>
        <p class="eyebrow">个人中心</p>
        <h2>我的拼车</h2>
      </div>
      <div class="overview-stats">
        <div class="stat-card">
          <strong>{{ myRides.length }}</strong>
          <span>总发布</span>
        </div>
        <div class="stat-card">
          <strong>{{ myRidesByStatus.active.length }}</strong>
          <span>进行中</span>
        </div>
        <div class="stat-card">
          <strong>{{ myRidesByStatus.completed.length }}</strong>
          <span>已完成</span>
        </div>
        <div class="stat-card">
          <strong>{{ myReviewStats.total }}</strong>
          <span>收到评价</span>
        </div>
      </div>
    </header>

    <section v-if="myRides.length === 0" class="empty-state">
      <h2>还没有发布过拼车</h2>
      <p>从左侧表单发布第一条拼车信息后，这里会展示你的全部记录和评价汇总。</p>
    </section>

    <template v-else>
      <section class="panel review-summary">
        <div class="section-heading">
          <div>
            <p class="eyebrow">评价汇总</p>
            <h3>同行反馈一览</h3>
          </div>
          <div class="trend-badge" :data-trend="myReviewStats.trend.direction">
            <span class="trend-icon">{{ trendIcon }}</span>
            <span>{{ trendText }}</span>
          </div>
        </div>

        <div class="review-summary__grid">
          <div class="rating-hero">
            <div class="rating-hero__number">{{ myReviewStats.averageRating }}</div>
            <div class="rating-hero__stars" aria-label="评分">
              <span v-for="i in 5" :key="i" :class="{ filled: i <= Math.round(myReviewStats.averageRating) }">★</span>
            </div>
            <p class="rating-hero__meta">{{ myReviewStats.total }} 条评价 · 好评率 {{ myReviewStats.positiveRate }}%</p>
          </div>

          <div class="rating-distribution">
            <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="rating-distribution__row">
              <span class="rating-distribution__label">{{ star }} 星</span>
              <div class="rating-distribution__bar">
                <div class="rating-distribution__fill" :style="{ width: distributionPercent(star) + '%' }"></div>
              </div>
              <span class="rating-distribution__count">{{ myReviewStats.distribution[star] }}</span>
            </div>
          </div>

          <div class="trend-breakdown">
            <p class="trend-breakdown__title">近期评分趋势</p>
            <div class="trend-breakdown__row">
              <span>近期（30天）</span>
              <strong>{{ myReviewStats.trend.recentAvg }}</strong>
            </div>
            <div class="trend-breakdown__row">
              <span>更早之前</span>
              <strong>{{ myReviewStats.trend.earlierAvg }}</strong>
            </div>
            <div class="trend-breakdown__row trend-breakdown__row--diff" :data-trend="myReviewStats.trend.direction">
              <span>变化</span>
              <strong>{{ trendDiffText }}</strong>
            </div>
          </div>
        </div>

        <div v-if="myReviews.length" class="recent-reviews">
          <p class="recent-reviews__title">最新评价</p>
          <div class="review-list">
            <article v-for="review in myReviews.slice(0, 5)" :key="review.id">
              <div class="review-list__head">
                <strong>{{ review.reviewerName }} · {{ review.rating }} 星</strong>
                <span class="review-list__ride">{{ review.rideTitle }}</span>
              </div>
              <p>{{ review.text }}</p>
              <small>{{ formatDateTime(review.createdAt) }}</small>
            </article>
          </div>
        </div>
      </section>

      <section class="toolbar my-rides__filters" aria-label="我的拼车筛选（按状态和发布时间）">
        <label>
          <span>状态</span>
          <select v-model="filters.status">
            <option value="all">全部状态</option>
            <option value="招募中">招募中</option>
            <option value="已满员">已满员</option>
            <option value="已出发">已出发</option>
            <option value="已完成">已完成</option>
          </select>
        </label>

        <label>
          <span>发布起始</span>
          <input v-model="filters.startDate" type="date" />
        </label>

        <label>
          <span>发布结束</span>
          <input v-model="filters.endDate" type="date" />
        </label>

        <div class="preset-row">
          <span class="preset-label">发布时间</span>
          <button type="button" :class="{ active: activePreset === '7days' }" @click="applyPreset('7days')">近 7 天发布</button>
          <button type="button" :class="{ active: activePreset === '30days' }" @click="applyPreset('30days')">近 30 天发布</button>
          <button type="button" :class="{ active: activePreset === '90days' }" @click="applyPreset('90days')">近 90 天发布</button>
        </div>

        <button class="ghost-button" type="button" @click="handleReset">清空</button>
      </section>

      <section v-if="myRidesByStatus.active.length" class="ride-group ride-group--active">
        <div class="ride-group__header">
          <h3>进行中</h3>
          <span class="ride-group__count">{{ myRidesByStatus.active.length }} 条</span>
        </div>
        <div class="ride-grid">
          <article
            v-for="ride in myRidesByStatus.active"
            :key="ride.id"
            class="ride-card ride-card--active"
          >
            <div class="ride-card__top">
              <div>
                <span class="status" :data-status="ride.status">{{ ride.status }}</span>
                <h3>{{ ride.origin }} → {{ ride.destination }}</h3>
              </div>
              <div class="seat-pill">{{ getSeatLabel(ride) }}</div>
            </div>

            <div class="meta-grid">
              <span>{{ formatDateTime(ride.departureTime) }}</span>
              <span>{{ ride.costNote }}</span>
              <span>{{ ride.petAllowed ? '可带宠物' : '不带宠物' }}</span>
              <span>{{ ride.luggageAllowed ? '可带大件行李' : '轻装优先' }}</span>
            </div>

            <div class="tag-row">
              <span v-for="tag in ride.tags" :key="tag">{{ tag }}</span>
            </div>

            <p class="route-line">
              途经：{{ ride.stops.length ? ride.stops.join(' / ') : '无固定途经站' }}
            </p>

            <div class="publisher-row">
              <div>
                <span>{{ formatDateTime(ride.createdAt) }} 发布</span>
                <span>{{ ride.reviews.length }} 条评价</span>
              </div>
              <button type="button" @click="$emit('select', ride)">详情</button>
            </div>
          </article>
        </div>
      </section>

      <section v-if="myRidesByStatus.completed.length" class="ride-group ride-group--completed">
        <div class="ride-group__header">
          <h3>已完成</h3>
          <span class="ride-group__count">{{ myRidesByStatus.completed.length }} 条</span>
        </div>
        <div class="ride-grid">
          <article
            v-for="ride in myRidesByStatus.completed"
            :key="ride.id"
            class="ride-card ride-card--completed"
          >
            <div class="ride-card__top">
              <div>
                <span class="status" :data-status="ride.status">{{ ride.status }}</span>
                <h3>{{ ride.origin }} → {{ ride.destination }}</h3>
              </div>
              <div class="seat-pill">{{ getSeatLabel(ride) }}</div>
            </div>

            <div class="meta-grid">
              <span>{{ formatDateTime(ride.departureTime) }}</span>
              <span>{{ ride.costNote }}</span>
              <span>{{ ride.petAllowed ? '可带宠物' : '不带宠物' }}</span>
              <span>{{ ride.luggageAllowed ? '可带大件行李' : '轻装优先' }}</span>
            </div>

            <div class="tag-row">
              <span v-for="tag in ride.tags" :key="tag">{{ tag }}</span>
            </div>

            <p class="route-line">
              途经：{{ ride.stops.length ? ride.stops.join(' / ') : '无固定途经站' }}
            </p>

            <div class="publisher-row">
              <div>
                <span>{{ formatDateTime(ride.createdAt) }} 发布</span>
                <span class="review-summary-inline">
                  <template v-if="ride.reviews.length">
                    平均 {{ averageForRide(ride) }} · {{ ride.reviews.length }} 条评价
                  </template>
                  <template v-else>暂无评价</template>
                </span>
              </div>
              <button type="button" @click="$emit('select', ride)">详情</button>
            </div>
          </article>
        </div>
      </section>

      <section v-if="filteredMyRides.length === 0 && myRides.length > 0" class="empty-state empty-state--small">
        <h2>当前筛选条件下没有匹配的拼车</h2>
        <p>试试调整状态或发布时间范围。</p>
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { formatDateTime } from '../utils/date';
import { getAverageRating } from '../utils/scoring';
import { getDateRangePreset } from '../utils/date';

const props = defineProps({
  filters: {
    type: Object,
    required: true,
  },
  myRides: {
    type: Array,
    required: true,
  },
  myReviews: {
    type: Array,
    required: true,
  },
  filteredMyRides: {
    type: Array,
    required: true,
  },
  myRidesByStatus: {
    type: Object,
    required: true,
  },
  myReviewStats: {
    type: Object,
    required: true,
  },
  resetFilters: {
    type: Function,
    required: true,
  },
});

defineEmits(['select']);

const activePreset = ref('');

watch(
  () => [props.filters.startDate, props.filters.endDate],
  () => {
    activePreset.value = '';
  }
);

const trendIcon = computed(() => {
  switch (props.myReviewStats.trend.direction) {
    case 'up': return '↑';
    case 'down': return '↓';
    default: return '→';
  }
});

const trendText = computed(() => {
  switch (props.myReviewStats.trend.direction) {
    case 'up': return '评分上升';
    case 'down': return '评分下降';
    default: return '评分稳定';
  }
});

const trendDiffText = computed(() => {
  const diff = props.myReviewStats.trend.diff;
  if (diff > 0) return `+${diff}`;
  if (diff < 0) return `${diff}`;
  return '0';
});

function distributionPercent(star) {
  if (!props.myReviewStats.total) return 0;
  return Math.round((props.myReviewStats.distribution[star] / props.myReviewStats.total) * 100);
}

function getSeatLabel(ride) {
  return ride.seatMode === 'available'
    ? `余 ${ride.seatCount} 座`
    : `需 ${ride.seatCount} 座`;
}

function averageForRide(ride) {
  return getAverageRating(ride.reviews);
}

function applyPreset(preset) {
  activePreset.value = preset;
  const range = getDateRangePreset(preset);
  props.filters.startDate = range.startDate;
  props.filters.endDate = range.endDate;
}

function handleReset() {
  activePreset.value = '';
  props.resetFilters();
}
</script>
