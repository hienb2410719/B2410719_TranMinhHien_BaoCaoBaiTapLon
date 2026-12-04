<template>
  <div class="notfound">
    <div class="notfound-inner">
      <p class="eyebrow">Lỗi 404</p>
      <h1>Trang bạn tìm không có trong thư viện.</h1>
      <p class="notfound-text">
        Liên kết có thể đã bị xóa hoặc không còn tồn tại. Hãy quay về trang chủ
        hoặc mở lại kho sách.
      </p>
      <div class="notfound-actions">
        <v-btn to="/" color="primary" variant="flat" size="large" rounded="lg">
          Về trang chủ
        </v-btn>
        <v-btn to="/books" variant="outlined" size="large" rounded="lg">
          Mở kho sách
        </v-btn>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notfound {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 76px);
  padding: 60px 22px;
  background: var(--ivory);
}

.notfound-inner {
  max-width: 620px;
  text-align: center;
}

.notfound h1 {
  margin: 0 0 18px;
  font-family: var(--font-display);
  font-size: clamp(2rem, 4.5vw, 3.2rem);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.035em;
}

.notfound-text {
  max-width: 460px;
  margin: 0 auto 30px;
  color: var(--muted);
  font-size: 0.92rem;
  line-height: 1.75;
}

.notfound-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}
</style>
