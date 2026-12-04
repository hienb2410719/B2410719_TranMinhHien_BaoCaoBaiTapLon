<template>
  <div class="auth-page">
    <aside class="auth-panel">
      <router-link to="/" class="auth-brand">
        <span class="auth-mark">
          <v-icon size="20">{{ icon }}</v-icon>
        </span>
        <span>
          <strong>H eBook</strong>
          <small>Thư viện số</small>
        </span>
      </router-link>

      <div class="auth-panel-copy">
        <p class="eyebrow eyebrow--light">{{ eyebrow }}</p>
        <h1>{{ panelTitle }}</h1>
        <p class="auth-panel-text">{{ panelText }}</p>

        <ul v-if="points.length" class="auth-points">
          <li v-for="point in points" :key="point">
            <v-icon size="16">mdi-check</v-icon>
            {{ point }}
          </li>
        </ul>
      </div>

      <p class="auth-panel-foot">
        {{ panelFoot }}
      </p>
    </aside>

    <section class="auth-form-side">
      <div class="auth-form-card" :class="{ 'is-wide': wide }">
        <div class="auth-head">
          <h2>{{ title }}</h2>
          <p>{{ description }}</p>
        </div>

        <slot />

        <div v-if="$slots.footer" class="auth-footer">
          <slot name="footer" />
        </div>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: "AuthShell",
  props: {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    eyebrow: { type: String, default: "Tài khoản" },
    panelTitle: { type: String, default: "Một thư viện trong tầm tay." },
    panelText: {
      type: String,
      default:
        "Tra cứu kho sách, đăng ký mượn và theo dõi hạn trả chỉ trong một tài khoản.",
    },
    panelFoot: { type: String, default: "Hệ thống mượn sách online" },
    points: { type: Array, default: () => [] },
    icon: { type: String, default: "mdi-bookshelf" },
    wide: { type: Boolean, default: false },
  },
};
</script>

<style scoped>
.auth-page {
  display: grid;
  grid-template-columns: 0.88fr 1.12fr;
  min-height: calc(100vh - 76px);
  background: var(--paper);
}

.auth-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 52px 56px;
  background: var(--red);
  color: #fff;
  overflow: hidden;
}

.auth-panel::after {
  content: "“";
  position: absolute;
  right: -18px;
  bottom: -120px;
  font-family: var(--font-display);
  font-size: 380px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.auth-brand {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: #fff;
  text-decoration: none;
}

.auth-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.16);
}

.auth-brand strong {
  display: block;
  font-family: var(--font-display);
  font-size: 1.08rem;
  font-weight: 600;
  line-height: 1;
}

.auth-brand small {
  display: block;
  margin-top: 5px;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.68);
}

.auth-panel-copy {
  position: relative;
  z-index: 1;
  max-width: 440px;
  padding: 40px 0;
}

.eyebrow--light {
  color: rgba(255, 255, 255, 0.76);
}

.eyebrow--light::before {
  background: rgba(255, 255, 255, 0.55);
}

.auth-panel-copy h1 {
  margin: 0 0 18px;
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 3.4vw, 3.1rem);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.035em;
  color: #fff;
}

.auth-panel-text {
  margin: 0 0 28px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  line-height: 1.75;
}

.auth-points {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.auth-points li {
  display: flex;
  align-items: center;
  gap: 9px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.82rem;
}

.auth-points .v-icon {
  color: rgba(255, 255, 255, 0.7);
}

.auth-panel-foot {
  position: relative;
  z-index: 1;
  margin: 0;
  color: rgba(255, 255, 255, 0.55);
  font-size: 0.7rem;
  letter-spacing: 0.04em;
}

.auth-form-side {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 56px 32px;
  background: var(--paper);
}

.auth-form-card {
  width: 100%;
  max-width: 440px;
}

.auth-form-card.is-wide {
  max-width: 680px;
}

.auth-head {
  margin-bottom: 28px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--line);
}

.auth-head h2 {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 2.6vw, 2.3rem);
  font-weight: 600;
  letter-spacing: -0.03em;
  color: var(--ink);
}

.auth-head p {
  margin: 0;
  color: var(--muted);
  font-size: 0.86rem;
}

.auth-footer {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.82rem;
  text-align: center;
}

.auth-footer :deep(a) {
  color: var(--red);
  font-weight: 700;
  text-decoration: none;
}

.auth-footer :deep(a:hover) {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 900px) {
  .auth-page {
    grid-template-columns: 1fr;
    min-height: calc(100vh - 76px);
  }

  .auth-panel {
    padding: 32px 26px;
  }

  .auth-panel-copy {
    padding: 30px 0 10px;
  }

  .auth-panel-copy h1 {
    font-size: 1.9rem;
  }

  .auth-panel-foot {
    display: none;
  }

  .auth-form-side {
    padding: 36px 22px 56px;
  }
}

@media (max-width: 600px) {
  .auth-panel {
    padding: 26px 20px;
  }

  .auth-points {
    display: none;
  }

  .auth-panel-text {
    margin-bottom: 0;
  }

  .auth-form-side {
    padding: 30px 18px 48px;
  }
}
</style>
