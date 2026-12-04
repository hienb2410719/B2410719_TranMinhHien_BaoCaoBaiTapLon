<template>
  <AuthShell
    eyebrow="Thành viên mới"
    title="Đăng ký tài khoản"
    description="Chỉ mất vài phút để bắt đầu mượn sách trực tuyến."
    panel-title="Đọc nhiều hơn, bắt đầu từ một tài khoản."
    panel-text="Tạo tài khoản độc giả để mượn sách, theo dõi hạn trả và lưu lại những cuốn sách bạn yêu thích."
    :points="[
      'Mượn sách trực tuyến, không cần xếp hàng',
      'Hạn trả 14 ngày cho mỗi lượt mượn',
      'Đánh giá và chia sẻ cảm nhận',
    ]"
    icon="mdi-account-plus-outline"
    panel-foot="Hệ thống mượn sách online"
    wide
  >
    <v-alert
      v-if="serverError"
      type="error"
      variant="tonal"
      class="mb-5"
      closable
      @click:close="serverError = ''"
    >
      {{ serverError }}
    </v-alert>

    <Form @submit="submitRegister" :validation-schema="schema" class="auth-form">
      <p class="form-section-label">Thông tin cá nhân</p>

      <v-row dense>
        <v-col cols="12" sm="6">
          <Field name="name" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Họ và tên"
              prepend-inner-icon="mdi-account-outline"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>

        <v-col cols="12" sm="6">
          <Field name="so_dien_thoai" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Số điện thoại"
              prepend-inner-icon="mdi-phone-outline"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>

        <v-col cols="12" sm="6">
          <Field name="phai" v-slot="{ field, errors }">
            <v-select
              v-bind="field"
              :items="['Nam', 'Nữ']"
              label="Giới tính"
              prepend-inner-icon="mdi-gender-male-female"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>

        <v-col cols="12" sm="6">
          <Field name="ngaysinh" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Ngày sinh"
              type="date"
              prepend-inner-icon="mdi-calendar"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>

        <v-col cols="12">
          <Field name="dia_chi" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Địa chỉ liên hệ"
              prepend-inner-icon="mdi-map-marker-outline"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>
      </v-row>

      <v-divider class="my-5"></v-divider>

      <p class="form-section-label">Thông tin đăng nhập</p>

      <v-row dense>
        <v-col cols="12">
          <Field name="email" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Email đăng nhập"
              prepend-inner-icon="mdi-email-outline"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>

        <v-col cols="12" sm="6">
          <Field name="password" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              :type="showPassword ? 'text' : 'password'"
              label="Mật khẩu"
              prepend-inner-icon="mdi-lock-outline"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>

        <v-col cols="12" sm="6">
          <Field name="confirmPassword" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              :type="showPassword ? 'text' : 'password'"
              label="Nhập lại mật khẩu"
              prepend-inner-icon="mdi-lock-check-outline"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="showPassword = !showPassword"
              variant="outlined"
              density="comfortable"
              color="primary"
              :error-messages="errors"
            />
          </Field>
        </v-col>
      </v-row>

      <v-btn
        type="submit"
        color="primary"
        variant="flat"
        block
        size="large"
        class="submit-btn mt-2"
      >
        Tạo tài khoản
        <v-icon end size="18">mdi-arrow-right</v-icon>
      </v-btn>
    </Form>

    <template #footer>
      Bạn đã có tài khoản?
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

export default {
  components: { Form, Field, AuthShell },
  data() {
    return {
      showPassword: false,
      serverError: "",
      schema: yup.object({
        name: yup.string().required("Họ và tên không được để trống"),
        email: yup
          .string()
          .email("Email không hợp lệ")
          .required("Email không được để trống"),
        password: yup
          .string()
          .min(6, "Mật khẩu phải ít nhất 6 ký tự")
          .required("Mật khẩu không được để trống"),
        confirmPassword: yup
          .string()
          .oneOf([yup.ref("password")], "Mật khẩu không khớp")
          .required("Vui lòng nhập lại"),
        phai: yup.string().required("Vui lòng chọn"),
        ngaysinh: yup.date().required("Vui lòng chọn"),
        so_dien_thoai: yup
          .string()
          .matches(/^[0-9]+$/, "Chỉ nhập số")
          .min(10, "Ít nhất 10 số")
          .required("Nhập SĐT"),
        dia_chi: yup.string().required("Vui lòng nhập địa chỉ"),
      }),
    };
  },
  methods: {
    async submitRegister(values) {
      try {
        await api.post("/api/users/register", {
          ho_ten: values.name,
          email: values.email,
          mat_khau: values.password,
          phai: values.phai,
          ngaysinh: values.ngaysinh,
          so_dien_thoai: values.so_dien_thoai,
          dia_chi: values.dia_chi,
        });
        notify.success("Đăng ký thành công!");
        this.$router.push("/login");
      } catch (error) {
        this.serverError = error.response?.data?.message || error.message;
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

.form-section-label {
  margin: 0 0 12px;
  color: var(--red);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.submit-btn {
  min-height: 50px;
  font-weight: 700;
}
</style>
