<template>
  <div class="magazine-page bg-white min-vh-100">
    <!-- Premium Hero Section -->
    <section class="magazine-hero position-relative overflow-hidden mb-5">
      <div class="hero-bg-parallax"></div>
      <div class="container h-100 position-relative z-2 d-flex flex-column justify-content-center">
        <span class="magazine-label mb-3">SUNNY EDITORIAL</span>
        <h1 class="display-1 fw-800 text-white mb-4">The Art of <br><span class="text-italic-gold">Modern</span> Style</h1>
        <p class="text-white-50 fs-5 max-w-600 mb-5">Khám phá những câu chuyện đằng sau các bộ sưu tập, xu hướng mới nhất và cảm hứng thời trang từ Sunny.</p>
        <div class="scroll-down-hint">
          <span>Khám phá tiếp</span>
          <div class="line"></div>
        </div>
      </div>
    </section>

    <!-- Magazine Content Section -->
    <div class="container py-5">
      <div class="max-w-900 mx-auto">
        <!-- Main Story -->
        <article class="featured-article mb-5 text-center animate-on-scroll">
          <div class="article-img-wrap rounded-4 overflow-hidden mb-5 shadow-lg mx-auto" style="max-width: 800px;">
            <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200" alt="Main Story" class="w-100 h-100 object-fit-cover hover-zoom">
          </div>
          <div class="article-content px-lg-5">
            <div class="d-flex align-items-center justify-content-center gap-3 mb-3">
              <span class="category-tag">XU HƯỚNG</span>
              <span class="text-muted small">24 Tháng 4, 2024</span>
            </div>
            <h2 class="display-5 fw-800 mb-4">Tối Giản Nhưng Không Đơn Điệu: Xu Hướng 2024</h2>
            <p class="text-muted fs-5 mb-5 lh-lg">Phong cách tối giản tiếp tục chiếm lĩnh sàn diễn năm nay với những đường cắt tinh tế và bảng màu trung tính. Sunny mang đến cái nhìn mới mẻ về sự sang trọng được định nghĩa bởi sự tinh giản, nơi mỗi đường kim mũi chỉ đều kể một câu chuyện về sự tinh tế.</p>
          </div>
        </article>

        <div class="divider-gold mx-auto mb-5"></div>

        <!-- Secondary Stories -->
        <div class="row g-5 mt-4">
          <div class="col-md-6">
            <article class="magazine-card h-100 text-center">
              <div class="card-img rounded-4 overflow-hidden mb-4 shadow-sm">
                <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800" alt="Story" class="w-100 h-100 object-fit-cover">
              </div>
              <span class="category-tag mb-2 d-block">CẢM HỨNG</span>
              <h4 class="fw-800 mb-3">Sắc Màu Mùa Hè: Gam Màu Rực Rỡ</h4>
              <p class="text-muted small px-3">Hãy thử sức với những gam màu Pantone nổi bật nhất năm nay để làm mới diện mạo và tinh thần của bạn trong những ngày nắng đẹp.</p>
            </article>
          </div>
          <div class="col-md-6">
            <article class="magazine-card h-100 text-center">
              <div class="card-img rounded-4 overflow-hidden mb-4 shadow-sm">
                <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800" alt="Story" class="w-100 h-100 object-fit-cover">
              </div>
              <span class="category-tag mb-2 d-block">LOOKBOOK</span>
              <h4 class="fw-800 mb-3">Sunny Collection: Khúc Ca Hoang Dã</h4>
              <p class="text-muted small px-3">Sử dụng chất liệu linen cao cấp cùng thiết kế phóng khoáng, bộ sưu tập mới mang đến cảm giác mát dịu và tự do tuyệt đối.</p>
            </article>
          </div>
        </div>
      </div>
    </div>

    <!-- Instagram Gallery Section (Keep as a simple photo grid) -->
    <section class="instagram-section py-5 bg-soft mt-5">
      <div class="container py-5 text-center">
        <h2 class="fw-800 mb-2">#SUNNYSTYLE</h2>
        <p class="text-muted mb-5">Khoảnh khắc thời trang cùng Sunny</p>
        <div class="row g-3">
          <div v-for="i in 6" :key="i" class="col-6 col-md-2">
            <div class="insta-item ratio ratio-1x1 rounded-3 overflow-hidden shadow-sm">
              <img :src="`https://picsum.photos/400/400?random=${i+20}`" alt="Insta" class="w-100 h-100 object-fit-cover hover-zoom">
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';

onMounted(() => {
  window.scrollTo(0, 0);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.magazine-page {
  --gold: #d4af37;
  --text-main: #1a1a1a;
  --bg-soft: #f8f9fa;
  --transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.fw-800 { font-weight: 800; }
.text-italic-gold { font-style: italic; color: var(--gold); }
.text-gold { color: var(--gold); }
.smaller { font-size: 0.75rem; }
.hover-text-gold:hover { color: var(--gold) !important; transition: 0.3s; }
.max-w-900 { max-width: 900px; }
.divider-gold { width: 60px; height: 3px; background: var(--gold); }
.lh-lg { line-height: 2 !important; }

/* Magazine Hero */
.magazine-hero {
  height: 80vh;
  background-color: #111;
}

.hero-bg-parallax {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 110%;
  background-image: url('https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2000');
  background-size: cover;
  background-position: center;
  opacity: 0.6;
  z-index: 1;
}

.magazine-label {
  display: inline-block;
  padding: 5px 15px;
  background: var(--gold);
  color: white;
  font-weight: 800;
  letter-spacing: 0.2em;
  font-size: 0.7rem;
  border-radius: 4px;
}

.scroll-down-hint {
  position: absolute;
  bottom: 40px;
  left: 0;
  color: white;
  text-transform: uppercase;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  display: flex;
  align-items: center;
  gap: 15px;
}

.scroll-down-hint .line {
  width: 50px;
  height: 1px;
  background: white;
  opacity: 0.5;
}

/* Article Styles */
.category-tag {
  font-weight: 800;
  color: var(--gold);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
}

.hover-zoom {
  transition: transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.article-img-wrap {
  transition: var(--transition);
}

.article-img-wrap:hover .hover-zoom {
  transform: scale(1.05);
}

/* Instagram Styles */
.insta-item {
  position: relative;
  overflow: hidden;
}

.insta-item:hover img {
  transform: scale(1.1);
}

@media (max-width: 991px) {
  .magazine-hero { height: 60vh; }
}
</style>
