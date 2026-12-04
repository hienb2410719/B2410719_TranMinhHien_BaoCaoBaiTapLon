import "./style.css";
import "vuetify/styles";
import "@mdi/font/css/materialdesignicons.css";
import { createApp } from "vue";
import App from "./App.vue";
import vuetify from "./plugins/vuetify";
import router from "./router";
import "./styles/theme.css";

createApp(App).use(vuetify).use(router).mount("#app");
