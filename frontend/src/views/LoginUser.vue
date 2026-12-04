<template>
  <AuthShell
    eyebrow="Độc giả"
    title="Đăng nhập"
    description="Dùng tài khoản độc giả để mượn sách và theo dõi lịch sử."
    panel-title="Một thư viện trong tầm tay."
    panel-text="Đăng nhập để tiếp tục mượn sách, xem hạn trả và gửi đánh giá cho những cuốn sách bạn đã đọc."
    :points="[
      'Mượn tối đa 5 cuốn mỗi đầu sách',
      'Theo dõi hạn trả rõ ràng',
      'Lưu lại toàn bộ lịch sử mượn',
    ]"
    icon="mdi-account-circle-outline"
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
          label="Email"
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
        Đăng nhập
        <v-icon end size="18">mdi-arrow-right</v-icon>
      </v-btn>
    </Form>

    <template #footer>
      Bạn chưa có tài khoản?
      <router-link to="/register">Đăng ký ngay</router-link>
      <span class="footer-dot">·</span>
      <router-link to="/login-admin">Quản trị viên</router-link>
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

        if (user.role === "admin" || user.role === "staff") {
          this.serverError =
            "Tài khoản quản trị/nhân viên vui lòng đăng nhập tại trang quản trị";
          return;
        }

        login(user, token);

        this.$router.push("/");
        notify.success("Đăng nhập thành công!");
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

.footer-dot {
  margin: 0 6px;
  color: var(--line-strong);
}
</style>
