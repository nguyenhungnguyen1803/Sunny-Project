<template>
  <div class="about-lux-page">
    <!-- Hero Section -->
    <section class="about-hero">
      <div class="hero-overlay"></div>
      <div class="container h-100 d-flex align-items-center justify-content-center text-center">
        <div class="hero-content-lux animate-fade-in">
          <span class="text-uppercase ls-widest fw-bold text-accent mb-3 d-block">CHÚNG TÔI LÀ SUNNY</span>
          <h1 class="display-3 fw-800 text-white mb-4">Câu Chuyện Của <br><span class="text-italic-gold">Sự Tỏa Sáng</span></h1>
          <div class="divider-gold mx-auto"></div>
        </div>
      </div>
    </section>

    <!-- Our Story Section -->
    <section class="py-5 bg-white story-section">
      <div class="container py-5">
        <div class="row align-items-center g-5">
          <div class="col-lg-6">
            <div class="img-frame-lux">
              <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1000" alt="Sunny Fashion" class="img-fluid rounded-4 shadow-lg">
              <div class="frame-border"></div>
            </div>
          </div>
          <div class="col-lg-6">
            <h2 class="display-6 fw-800 text-main mb-4">Tầm Nhìn & Sứ Mệnh</h2>
            <p class="lead text-muted mb-4">
              Sunny khởi nguồn từ khát khao mang đến một làn gió mới cho thời trang mùa hè tại Việt Nam. Chúng tôi không chỉ bán quần áo, chúng tôi mang tới phong cách sống tự tin và rạng rỡ.
            </p>
            <p class="text-muted mb-5">
              Mỗi thiết kế tại Sunny đều được chắt lọc từ những chất liệu thoáng mát nhất, kết hợp cùng những đường cắt tinh tế, giúp bạn luôn cảm thấy thoải mái nhưng vẫn toát lên vẻ sang trọng, hiện đại dù ở bất cứ đâu.
            </p>
            <div class="stats-row d-flex gap-5">
              <div class="stat-item">
                <h3 class="fw-800 text-main mb-0">5+</h3>
                <span class="smaller text-uppercase ls-wide text-muted">Năm Kinh Nghiệm</span>
              </div>
              <div class="stat-item">
                <h3 class="fw-800 text-main mb-0">50K+</h3>
                <span class="smaller text-uppercase ls-wide text-muted">Khách Hàng</span>
              </div>
              <div class="stat-item">
                <h3 class="fw-800 text-main mb-0">100+</h3>
                <span class="smaller text-uppercase ls-wide text-muted">Cửa Hàng</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Our Core Values -->
    <section class="py-5 bg-soft-gray values-section">
      <div class="container py-5">
        <div class="section-header text-center mb-5">
          <h2 class="fw-800 text-main mb-3">GIÁ TRỊ CỐT LÕI</h2>
          <p class="text-muted">Những nguyên tắc vàng tạo nên thương hiệu Sunny</p>
        </div>

        <div class="row g-4">
          <div v-for="value in coreValues" :key="value.title" class="col-md-3">
            <div class="lux-value-card glass-effect text-center h-100 p-4">
              <div class="val-icon-lux mb-4">{{ value.icon }}</div>
              <h5 class="fw-800 text-main mb-3">{{ value.title }}</h5>
              <p class="smaller text-muted mb-0">{{ value.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Our Team -->
    <section class="py-5 bg-white team-section-lux">
      <div class="container py-5">
        <div class="section-header text-center mb-5">
          <h2 class="fw-800 text-main mb-3">ĐỘI NGŨ SÁNG TẠO</h2>
          <div class="divider-gold mx-auto mb-4"></div>
        </div>

        <div class="row g-4 justify-content-center">
          <div v-for="member in team" :key="member.name" class="col-lg-4 col-md-6">
            <div class="team-card-lux">
              <div class="avatar-lux-wrap">
                <div class="avatar-placeholder-lux">{{ member.name.charAt(0) }}</div>
                <div class="avatar-border-glow"></div>
              </div>
              <div class="member-info text-center mt-4">
                <h5 class="fw-800 text-main mb-1">{{ member.name }}</h5>
                <span class="small text-uppercase ls-wide text-accent fw-bold">{{ member.role }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Location & Contact -->
    <section class="py-5 contact-section-lux">
      <div class="container py-5">
        <div class="row g-5">
          <div class="col-lg-5">
            <div class="contact-box-lux glass-effect p-5 rounded-5">
              <h2 class="fw-800 text-main mb-4">KẾT NỐI VỚI CHÚNG TÔI</h2>
              <div class="contact-items-lux mt-5">
                <div class="c-item d-flex gap-4 mb-5">
                  <div class="c-icon"><i class="bi bi-geo-alt"></i></div>
                  <div class="c-text">
                    <h6 class="fw-800 mb-1 text-uppercase ls-wide">ĐỊA CHỈ</h6>
                    <p class="text-muted mb-0">QTSC 9 Building, Đ. Tô Ký, Quận 12, TP. Hồ Chí Minh</p>
                  </div>
                </div>
                <div class="c-item d-flex gap-4 mb-5">
                  <div class="c-icon"><i class="bi bi-envelope"></i></div>
                  <div class="c-text">
                    <h6 class="fw-800 mb-1 text-uppercase ls-wide">EMAIL</h6>
                    <p class="text-muted mb-0">contact@sunny-fashion.com</p>
                  </div>
                </div>
                <div class="c-item d-flex gap-4">
                  <div class="c-icon"><i class="bi bi-telephone"></i></div>
                  <div class="c-text">
                    <h6 class="fw-800 mb-1 text-uppercase ls-wide">HOTLINE</h6>
                    <p class="text-muted mb-0">+84 123 456 789</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-7">
            <div class="map-frame-lux rounded-5 overflow-hidden shadow-lg h-100">
              <iframe
                src="https://www.google.com/maps?q=QTSC%209%20Building,%20%C4%90.%20T%C3%B4%20K%C3%BD,%20T%C3%A2n%20Ch%C3%A1nh%20Hi%E1%BB%87p,%20Qu%E1%BA%ADn%2012,%20TP.%20H%E1%BB%93%20Ch%C3%AD%20Minh&output=embed"
                width="100%"
                height="100%"
                style="border: 0; min-height: 450px"
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const coreValues = [
  { icon: '💎', title: 'Chất Lượng', desc: 'Cam kết chất liệu cao cấp nhất cho mọi sản phẩm.' },
  { icon: '✨', title: 'Sáng Tạo', desc: 'Luôn dẫn đầu xu hướng thời trang mùa hè hiện đại.' },
  { icon: '🤝', title: 'Tận Tâm', desc: 'Hỗ trợ khách hàng với sự thấu hiểu và chu đáo nhất.' },
  { icon: '🌿', title: 'Bền Vững', desc: 'Hướng tới quy trình sản xuất thân thiện với môi trường.' }
];

const team = [
  { name: 'Nguyễn Hưng Nguyên', role: 'FOUNDER & CEO' },
  { name: 'Nguyễn Hữu Đăng Khoa', role: 'CREATIVE DIRECTOR' },
  { name: 'Lê Hoàng Đăng Cử', role: 'MAIN DESIGNER' },
  { name: 'Võ Quang Sang', role: 'MARKETING MANAGER' },
  { name: 'Huỳnh Ngọc Hân', role: 'FASHION CONSULTANT' },
  { name: 'Nguyễn Kim Thanh', role: 'FINANCE SPECIALIST' }
];
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.about-lux-page {
  --accent: #28a745;
  --gold: #d4af37;
  --text-main: #1a1a1a;
  --bg-soft: #f8f9fa;
  --transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
  font-family: 'Plus Jakarta Sans', sans-serif;
  overflow-x: hidden;
}

.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.25em; }
.ls-wide { letter-spacing: 0.1em; }
.smaller { font-size: 0.75rem; }

/* Hero */
.about-hero {
  height: 60vh;
  min-height: 450px;
  background-image: url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000');
  background-size: cover;
  background-position: center;
  position: relative;
}

.hero-overlay {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6));
}

.text-italic-gold {
  font-style: italic;
  color: var(--gold);
}

.divider-gold {
  width: 80px;
  height: 3px;
  background: var(--gold);
  margin-top: 20px;
}

/* Image Frame */
.img-frame-lux {
  position: relative;
  padding: 20px;
}

.frame-border {
  position: absolute;
  top: 0; left: 0; width: 60%; height: 60%;
  border-top: 4px solid var(--gold);
  border-left: 4px solid var(--gold);
  z-index: -1;
}

/* Value Cards */
.lux-value-card {
  border-radius: 24px;
  border: 1px solid rgba(0,0,0,0.05);
  transition: var(--transition);
}

.lux-value-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0,0,0,0.05);
  border-color: var(--gold);
}

.val-icon-lux {
  font-size: 2.5rem;
}

/* Team Section */
.team-card-lux {
  margin-bottom: 30px;
  transition: var(--transition);
}

.avatar-lux-wrap {
  width: 150px;
  height: 150px;
  margin: 0 auto;
  position: relative;
}

.avatar-placeholder-lux {
  width: 100%; height: 100%;
  background: #1a1a1a;
  color: white;
  font-size: 3rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  position: relative;
  z-index: 2;
}

.avatar-border-glow {
  position: absolute;
  top: -5px; left: -5px; right: -5px; bottom: -5px;
  border: 2px solid var(--gold);
  border-radius: 50%;
  opacity: 0;
  transition: var(--transition);
  transform: scale(0.9);
}

.team-card-lux:hover .avatar-border-glow {
  opacity: 1;
  transform: scale(1.05);
}

.team-card-lux:hover .avatar-placeholder-lux {
  transform: translateY(-5px);
}

/* Contact */
.contact-box-lux {
  background: white;
  border: 1px solid rgba(0,0,0,0.05);
}

.c-icon {
  width: 50px;
  height: 50px;
  background: #f5f5f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gold);
  font-size: 1.5rem;
  transition: var(--transition);
}

.c-item:hover .c-icon {
  background: var(--gold);
  color: white;
  transform: rotate(10deg);
}

.glass-effect {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

.bg-soft-gray { background: #fcfcfc; }

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 1s ease-out forwards;
}

@media (max-width: 991px) {
  .about-hero { height: 40vh; }
  .stats-row { justify-content: space-around; }
}
</style>
