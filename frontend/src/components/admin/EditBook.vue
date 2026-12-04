<template>
  <div class="flex justify-center items-center bg-white mt-10">
    <v-card
      class="w-full max-w-2xl mx-auto p-8 rounded-2xl shadow-md border border-gray-200 bg-white"
      elevation="2"
    >
      <div class="text-center mb-6 mt-4">
        <v-icon size="48" class="text-ink mb-2"
          >mdi-book-open-page-variant</v-icon
        >
        <h2 class="text-2xl font-bold text-ink">Chỉnh sửa Sách</h2>
      </div>

      <Form
        v-if="initialValues"
        :key="formKey"
        @submit="submitForm"
        :initial-values="initialValues"
        :validation-schema="schema"
        class="space-y-5 px-6 pb-6"
      >
        <Field name="title" v-slot="{ field, errors }">
          <v-text-field
            v-bind="field"
            label="Tên sách"
            prepend-inner-icon="mdi-book"
            variant="outlined"
            color="primary"
            :error-messages="errors"
            class="mb-2"
            :model-value="field.value"
            @update:model-value="field.value = $event"
          />
        </Field>

        <Field name="authorId" v-slot="{ field, errors }">
          <v-select
            v-bind="field"
            :items="authors"
            item-title="ho_ten"
            item-value="_id"
            label="Tác giả"
            prepend-inner-icon="mdi-account"
            variant="outlined"
            color="primary"
            :error-messages="errors"
            class="mb-2"
            :model-value="field.value"
            @update:model-value="field.value = $event"
          />
        </Field>

        <Field name="categoryId" v-slot="{ field, errors }">
          <v-select
            v-bind="field"
            :items="categories"
            item-title="ten_the_loai"
            item-value="_id"
            label="Thể loại"
            prepend-inner-icon="mdi-tag"
            variant="outlined"
            color="primary"
            :error-messages="errors"
            class="mb-2"
            :model-value="field.value"
            @update:model-value="field.value = $event"
          />
        </Field>

        <Field name="publisherId" v-slot="{ field, errors }">
          <v-select
            v-bind="field"
            :items="publishers"
            item-title="ten_nxb"
            item-value="_id"
            label="Nhà xuất bản"
            prepend-inner-icon="mdi-domain"
            variant="outlined"
            color="primary"
            :error-messages="errors"
            class="mb-2"
            :model-value="field.value"
            @update:model-value="field.value = $event"
          />
        </Field>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field name="publishYear" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Năm xuất bản"
              type="number"
              prepend-inner-icon="mdi-calendar"
              variant="outlined"
              color="primary"
              :error-messages="errors"
              :model-value="field.value"
              @update:model-value="field.value = $event"
            />
          </Field>

          <Field name="quantity" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Số lượng"
              type="number"
              prepend-inner-icon="mdi-counter"
              variant="outlined"
              color="primary"
              :error-messages="errors"
              :model-value="field.value"
              @update:model-value="field.value = $event"
            />
          </Field>

          <!-- ✅ Thêm Field nhập Đơn giá -->
          <Field name="price" v-slot="{ field, errors }">
            <v-text-field
              v-bind="field"
              label="Đơn giá"
              type="number"
              prepend-inner-icon="mdi-cash"
              suffix="VNĐ"
              variant="outlined"
              color="primary"
              :error-messages="errors"
              :model-value="field.value"
              @update:model-value="field.value = $event"
            />
          </Field>
        </div>

        <Field name="description" v-slot="{ field, errors }">
          <v-textarea
            v-bind="field"
            label="Mô tả"
            prepend-inner-icon="mdi-text"
            variant="outlined"
            color="primary"
            :error-messages="errors"
            class="mb-2"
            :model-value="field.value"
            @update:model-value="field.value = $event"
            rows="3"
          />
        </Field>

        <Field name="coverImage" v-slot="{ field, errors }">
          <v-text-field
            v-bind="field"
            label="Link ảnh bìa"
            prepend-inner-icon="mdi-image"
            variant="outlined"
            color="primary"
            :error-messages="errors"
            class="mb-2"
            :model-value="field.value"
            @update:model-value="field.value = $event"
          />
        </Field>

        <div class="flex space-x-3">
          <v-btn
            type="button"
            class="bg-primary text-white w-1/2 py-3 rounded-md text-base"
            depressed
            @click="cancelEdit"
          >
            Hủy
          </v-btn>

          <v-btn
            type="submit"
            class="bg-primary text-white w-1/2 py-3 rounded-md text-base"
            depressed
          >
            Cập nhật
          </v-btn>
        </div>
      </Form>
    </v-card>

    <!-- Snackbar thông báo -->
    <v-snackbar
      v-model="snackbar"
      :timeout="2000"
      :color="messageType === 'success' ? 'green darken-1' : 'red darken-1'"
      top
      right
    >
      {{ message }}
      <template #actions>
        <v-btn text @click="snackbar = false">Đóng</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import { Form, Field } from "vee-validate";
import * as yup from "yup";
import api from "@/services/api.service";

export default {
  components: { Form, Field },
  data() {
    return {
      formKey: 0,
      initialValues: null,
      message: "",
      messageType: "",
      snackbar: false,
      authors: [],
      categories: [],
      publishers: [],
      // ✅ Cập nhật schema validation cho price
      schema: yup.object({
        title: yup.string().required("Vui lòng nhập tên sách"),
        authorId: yup.string().required("Vui lòng chọn tác giả"),
        categoryId: yup.string().required("Vui lòng chọn thể loại"),
        publisherId: yup.string().required("Vui lòng chọn nhà xuất bản"),
        publishYear: yup
          .number()
          .transform((value, originalValue) =>
            originalValue === "" ? undefined : value
          )
          .typeError("Năm xuất bản phải là số")
          .required("Vui lòng nhập năm xuất bản")
          .integer("Năm xuất bản phải là số nguyên"),
        quantity: yup
          .number()
          .transform((value, originalValue) =>
            originalValue === "" ? undefined : value
          )
          .typeError("Số lượng phải là số")
          .required("Vui lòng nhập số lượng")
          .integer("Số lượng phải là số nguyên")
          .moreThan(0, "Số lượng phải lớn hơn 0"),
        price: yup
          .number()
          .transform((value, originalValue) =>
            originalValue === "" ? undefined : value
          )
          .typeError("Đơn giá phải là số")
          .required("Vui lòng nhập đơn giá")
          .min(0, "Giá không được âm"),
        description: yup.string().nullable(),
        coverImage: yup
          .string()
          .url("Ảnh bìa phải là một URL hợp lệ")
          .required("Vui lòng nhập ảnh bìa"),
      }),
    };
  },
  created() {
    this.fetchInitialData();
  },
  methods: {
    async fetchInitialData() {
      const id = this.$route.params.id;
      try {
        const [bookRes, authorsRes, categoriesRes, publishersRes] =
          await Promise.all([
            api.get(`/api/books/${id}`),
            api.get("/api/authors"),
            api.get("/api/categories"),
            api.get("/api/publishers"),
          ]);

        const book = bookRes.data;
        // ✅ Mapping dữ liệu từ API vào form (thêm don_gia)
        this.initialValues = {
          title: book.ten_sach,
          authorId: book.ma_tac_gia || "",
          categoryId: book.ma_the_loai || "",
          publisherId: book.ma_nxb || "",
          publishYear: book.nam_xuat_ban,
          quantity: book.so_luong,
          price: book.don_gia || 0, // Mapping don_gia -> price
          description: book.mo_ta,
          coverImage: book.anh_bia,
        };

        this.authors = authorsRes.data;
        this.categories = categoriesRes.data;
        this.publishers = publishersRes.data;
        this.formKey++;
      } catch (err) {
        this.showMessage(
          "Lỗi khi tải dữ liệu: " +
            (err.response?.data?.message || err.message),
          "error"
        );
      }
    },

    async submitForm(values) {
      const id = this.$route.params.id;
      try {
        // ✅ Thêm don_gia vào payload gửi lên server
        const payload = {
          ma_tac_gia: values.authorId,
          ten_sach: values.title,
          anh_bia: values.coverImage,
          ma_the_loai: values.categoryId,
          mo_ta: values.description,
          ma_nxb: values.publisherId,
          nam_xuat_ban: values.publishYear,
          so_luong: values.quantity,
          don_gia: values.price, // Mapping lại price -> don_gia
        };
        await api.put(`/api/books/${id}`, payload);
        this.showMessage("Cập nhật sách thành công!", "success");

        // Delay 1s rồi mới chuyển về trang BookManager
        setTimeout(() => this.$router.push("/admin/books"), 1000);
      } catch (err) {
        this.showMessage(
          "Lỗi khi cập nhật: " + (err.response?.data?.message || err.message),
          "error"
        );
      }
    },

    cancelEdit() {
      this.$router.push("/admin/books");
    },

    showMessage(msg, type) {
      this.message = msg;
      this.messageType = type;
      this.snackbar = true;
    },
  },
};
</script>
