<template>
  <div class="app-notifier" aria-live="polite" aria-atomic="true">
    <transition name="toast">
      <div
        v-if="notifyState.show"
        class="toast"
        :class="`toast--${notifyState.type}`"
        role="status"
      >
        <span class="toast__icon">
          <v-icon size="20">{{ icon }}</v-icon>
        </span>
        <span class="toast__message">{{ notifyState.message }}</span>
        <button
          type="button"
          class="toast__close"
          aria-label="Đóng thông báo"
          @click="notifyState.show = false"
        >
          <v-icon size="16">mdi-close</v-icon>
        </button>
      </div>
    </transition>
  </div>
</template>

<script>
import { notifyState } from "@/plugins/notify";

export default {
  name: "AppNotifier",
  data() {
    return { notifyState };
  },
  computed: {
    icon() {
      switch (this.notifyState.type) {
        case "error":
          return "mdi-alert-circle-outline";
        case "warning":
          return "mdi-alert-outline";
        case "info":
          return "mdi-information-outline";
        default:
          return "mdi-check-circle-outline";
      }
    },
  },
};
</script>

<style scoped>
.app-notifier {
  position: fixed;
  top: 22px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10000;
  width: min(92vw, 420px);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid rgba(26, 21, 18, 0.08);
  box-shadow: 0 14px 34px rgba(26, 21, 18, 0.16),
    0 2px 6px rgba(26, 21, 18, 0.08);
  pointer-events: auto;
}

.toast__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  flex: 0 0 auto;
  color: #ffffff;
}

.toast__message {
  flex: 1 1 auto;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: #1a1512;
}

.toast__close {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: rgba(26, 21, 18, 0.45);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.toast__close:hover {
  background: rgba(26, 21, 18, 0.06);
  color: #1a1512;
}

.toast--success .toast__icon {
  background: #2e6b45;
}

.toast--error .toast__icon {
  background: #b3261e;
}

.toast--warning .toast__icon {
  background: #a15c00;
}

.toast--info .toast__icon {
  background: #8c0d12;
}

.toast--success {
  border-left: 3px solid #2e6b45;
}

.toast--error {
  border-left: 3px solid #b3261e;
}

.toast--warning {
  border-left: 3px solid #a15c00;
}

.toast--info {
  border-left: 3px solid #8c0d12;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.98);
}
</style>
