<template>
  <v-app class="app-shell">
    <BorrowerHeader v-if="!isAdminRoute" />

    <v-main class="app-main">
      <router-view />
    </v-main>

    <AppNotifier />
    <AppConfirmDialog />
  </v-app>
</template>

<script>
import BorrowerHeader from "@/components/BorrowerHeader.vue";
import AppNotifier from "@/components/AppNotifier.vue";
import AppConfirmDialog from "@/components/AppConfirmDialog.vue";

export default {
  components: {
    BorrowerHeader,
    AppNotifier,
    AppConfirmDialog,
  },
  computed: {
    isAdminRoute() {
      return this.$route.path.startsWith("/admin");
    },
  },
};
</script>
