<template>
  <section class="cta-section">
    <div class="wrap cta-inner">
      <p class="cta-eyebrow">Bắt đầu hành trình đọc</p>

      <h2 class="cta-title">
        Cuốn sách tiếp theo
        <span>đang chờ bạn.</span>
      </h2>

      <p class="cta-lede">
        Tạo tài khoản, chọn sách và đăng ký mượn trong vài phút. Tất cả lịch sử
        mượn và hạn trả đều được lưu lại để bạn chủ động hơn.
      </p>

      <div class="cta-actions">
        <v-btn
          @click="handleExplore"
          size="large"
          variant="flat"
          rounded="lg"
          class="cta-btn"
        >
          <v-icon start size="18">mdi-account-plus-outline</v-icon>
          {{ isLoggedIn ? "Khám phá kho sách" : "Tạo tài khoản" }}
        </v-btn>

        <router-link v-if="!isLoggedIn" to="/login" class="cta-login">
          Đã có tài khoản? Đăng nhập
          <v-icon size="16">mdi-arrow-right</v-icon>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const isLoggedIn = computed(() => !!localStorage.getItem("token"));

const handleExplore = () => {
  router.push(isLoggedIn.value ? "/books" : "/register");
};
</script>

<style scoped>
.cta-section {
  position: relative;
  padding: 96px 0;
  background: var(--red);
  color: #fff;
  overflow: hidden;
}

.cta-section::after {
  content: "“";
  position: absolute;
  right: -30px;
  bottom: -140px;
  font-family: var(--font-display);
  font-size: 420px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.cta-inner {
  position: relative;
  z-index: 1;
  max-width: 820px;
  text-align: center;
  margin: 0 auto;
}

.cta-eyebrow {
  margin: 0 0 18px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.72);
}

.cta-title {
  margin: 0 0 20px;
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 4.2vw, 3.6rem);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.03em;
  color: #fff;
}

.cta-title span {
  display: block;
  font-style: italic;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.86);
}

.cta-lede {
  max-width: 560px;
  margin: 0 auto 34px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.98rem;
  line-height: 1.75;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 22px;
}

.cta-btn {
  min-height: 54px;
  padding-inline: 30px;
  background: #fff !important;
  color: var(--red) !important;
  font-weight: 700;
}

.cta-btn:hover {
  background: var(--ivory) !important;
  box-shadow: 0 16px 30px -18px rgba(0, 0, 0, 0.55);
}

.cta-login {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: rgba(255, 255, 255, 0.86);
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
}

.cta-login:hover {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 4px;
}

@media (max-width: 600px) {
  .cta-section {
    padding: 64px 0;
  }

  .cta-actions {
    flex-direction: column;
    gap: 16px;
  }

  .cta-btn {
    width: 100%;
  }
}
</style>
