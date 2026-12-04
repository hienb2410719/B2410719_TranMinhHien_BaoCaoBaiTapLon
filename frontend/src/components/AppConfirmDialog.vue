<template>
  <v-dialog
    v-model="confirmState.open"
    max-width="440"
    persistent
    transition="dialog-bottom-transition"
  >
    <v-card rounded="xl" class="confirm-card" elevation="12">
      <div class="confirm-head">
        <span class="confirm-icon" :class="`is-${confirmState.tone}`">
          <v-icon size="26">{{ icon }}</v-icon>
        </span>
        <div class="confirm-copy">
          <h3 class="confirm-title">{{ confirmState.title }}</h3>
          <p v-if="confirmState.message" class="confirm-message">
            {{ confirmState.message }}
          </p>
        </div>
      </div>

      <div class="confirm-actions">
        <v-btn
          variant="text"
          class="cancel-btn"
          @click="resolveConfirm(false)"
        >
          {{ confirmState.cancelText }}
        </v-btn>
        <v-btn
          variant="flat"
          :color="confirmState.confirmColor"
          class="confirm-btn"
          @click="resolveConfirm(true)"
        >
          {{ confirmState.confirmText }}
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
import { confirmState, resolveConfirm } from "@/plugins/notify";

export default {
  name: "AppConfirmDialog",
  data() {
    return { confirmState };
  },
  computed: {
    icon() {
      return this.confirmState.tone === "info"
        ? "mdi-help-circle-outline"
        : "mdi-alert-circle-outline";
    },
  },
  methods: {
    resolveConfirm,
  },
};
</script>

<style scoped>
.confirm-card {
  padding: 26px 24px 18px;
  background: #ffffff;
  border: 1px solid rgba(26, 21, 18, 0.08);
}

.confirm-head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.confirm-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  flex: 0 0 auto;
  color: #ffffff;
}

.confirm-icon.is-danger {
  background: #b3261e;
}

.confirm-icon.is-info {
  background: #8c0d12;
}

.confirm-copy {
  padding-top: 2px;
}

.confirm-title {
  margin: 0;
  font-family: var(--font-display, inherit);
  font-size: 1.05rem;
  font-weight: 700;
  color: #1a1512;
}

.confirm-message {
  margin: 6px 0 0;
  font-size: 0.9rem;
  line-height: 1.5;
  color: #6b5f57;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 26px;
}

.cancel-btn {
  font-weight: 600;
  color: #6b5f57;
}

.confirm-btn {
  min-width: 104px;
  font-weight: 700;
}

:deep(.v-overlay__scrim) {
  background: rgba(26, 21, 18, 0.42);
  backdrop-filter: blur(2px);
}
</style>
