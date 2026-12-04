<template>
  <AuthShell
    eyebrow="Quản trị"
    title="Đăng nhập quản trị"
    description="Khu vực dành cho quản trị viên và nhân viên thư viện."
    panel-title="Quản lý thư viện, gọn trong một màn hình."
    panel-text="Theo dõi sách, độc giả, phiếu mượn và xử lý sự cố theo quyền được phân công."
    :points="[
      'Quản lý kho sách và người dùng',
      'Theo dõi phiếu mượn, hạn trả',
      'Xử lý sự cố và đền bù',
    ]"
    icon="mdi-shield-crown-outline"
    panel-foot="Khu vực quản trị · Admin và nhân viên"
  >
    <v-alert
      v-if="serverError"
      type="error"
      variant="tonal"
      density="compact"
      class="mb-5"
    >
      {{ serverError }}
    </v-alert>

    <Form @submit="submitLogin" :validation-schema="schema" class="auth-form">
      <Field name="email" v-slot="{ field, errors }">
        <v-text-field
          v-bind="field"
          label="Email quản trị / nhân viên"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          density="comfortable"
          color="primary"
          :error-messages="errors"
          class="mb-3"
        />
      </Field>

      <Field name="password" v-slot="{ field, errors }">
        <v-text-field
          v-bind="field"
          :type="showPassword ? 'text' : 'password'"
          label="Mật khẩu"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
          @click:append-inner="showPassword = !showPassword"
          variant="outlined"
          density="comfortable"
          color="primary"
          :error-messages="errors"
          class="mb-5"
        />
      </Field>

      <v-btn
        type="submit"
        color="primary"
        variant="flat"
        block
        size="large"
        class="submit-btn"
      >
        Vào trang quản trị
        <v-icon end size="18">mdi-arrow-right</v-icon>
      </v-btn>
    </Form>

    <template #footer>
      Bạn là độc giả?
      <router-link to="/login">Đăng nhập tại đây</router-link>
    </template>
  </AuthShell>
</template>

<script>
import { Form, Field } from "vee-validate";
import * as yup from "yup";
import api from "@/services/api.service";
import AuthShell from "@/components/AuthShell.vue";
import notify from "@/plugins/notify";
import { login } from "@/auth";

export default {
  components: { Form, Field, AuthShell },

  data() {
    return {
      showPassword: false,
      serverError: "",
      schema: yup.object({
        email: yup
          .string()
          .required("Email không được để trống")
          .email("Email không hợp lệ"),
        password: yup
          .string()
          .required("Mật khẩu không được để trống")
          .min(6, "Mật khẩu ít nhất 6 ký tự"),
      }),
    };
  },

  methods: {
    async submitLogin(values) {
      try {
        const res = await api.post("/api/users/login", values);
        const { token, user } = res.data;

        if (!["admin", "staff"].includes(user.role)) {
          this.serverError =
            "Bạn không có quyền truy cập khu vực quản trị";
          return;
        }

        login(user, token);

        this.$router.push(
          user.role === "staff" ? "/admin/workspace" : "/admin/dashboard"
        );
        notify.success(
          user.role === "admin"
            ? "Đăng nhập quản trị thành công!"
            : "Đăng nhập nhân viên thành công!"
        );
      } catch (error) {
        this.serverError =
          error.response?.data?.message || "Sai tài khoản hoặc mật khẩu";
        setTimeout(() => (this.serverError = ""), 3000);
      }
    },
  },
};
</script>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
}

.submit-btn {
  min-height: 50px;
  font-weight: 700;
}
</style>
