<template>
  <div class="p-6 bg-white rounded-xl shadow space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold">Quản lý Sách</h2>
      </div>
      <div class="flex gap-2">
        <v-btn
          v-if="isAdmin"
          color="red"
          variant="outlined"
          prepend-icon="mdi-delete-sweep-outline"
          @click="deleteAllBooks"
        >
          Xóa tất cả
        </v-btn>
        <v-btn color="primary" @click="openDialog()">Thêm Sách</v-btn>
      </div>
    </div>

    <!-- Thông báo lỗi/thành công -->
    <v-fade-transition>
      <span
        v-if="message"
        :class="{
          'text-green-600': messageType === 'success',
          'text-red-600': messageType === 'error',
          'block text-center mb-4 font-medium': true,
        }"
      >
        {{ message }}
      </span>
    </v-fade-transition>

    <!-- Toolbar -->
    <div
      class="flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50 p-4 rounded-lg border"
    >
      <v-text-field
        v-model="search"
        label="Tìm kiếm Sách"
        prepend-inner-icon="mdi-magnify"
        density="compact"
        variant="outlined"
        hide-details
        bg-color="white"
        class="w-full md:w-1/2"
        clearable
      />

      <div class="flex gap-2">
        <v-chip color="primary" variant="flat" class="font-weight-bold">
          Tổng: {{ filteredBooks.length }} đầu sách
        </v-chip>
        <v-chip color="primary" variant="tonal" class="font-weight-bold">
          Kho: {{ totalStock }} cuốn
        </v-chip>
      </div>
    </div>

    <!-- Bảng dữ liệu -->
    <v-table>
      <thead>
        <tr>
          <th>STT</th>
          <th>Ảnh bìa</th>
          <th>Tên sách</th>
          <th>Tác giả</th>
          <th>Thể loại</th>
          <th>Nhà xuất bản</th>
          <th>Năm XB</th>
          <th>Đơn giá</th>
          <!-- ✅ Thêm cột đơn giá -->
          <th>Số lượng</th>
          <th>Mô tả</th>
          <th>Hành động</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(book, index) in paginatedBooks" :key="book._id">
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td>
            <img
              :src="book.anh_bia"
              alt="Bìa sách"
              class="w-20 h-28 object-cover rounded shadow my-2"
            />
          </td>
          <td>{{ book.ten_sach }}</td>
          <td>{{ book.ten_tac_gia }}</td>
          <td>{{ book.ten_the_loai }}</td>
          <td>{{ book.ten_nxb || "—" }}</td>
          <td>{{ book.nam_xuat_ban }}</td>

          <!-- ✅ Hiển thị giá tiền -->
          <td class="font-weight-bold text-ink">
            {{ formatCurrency(book.don_gia) }}
          </td>

          <td>{{ book.so_luong }}</td>
          <td>
            <div class="tooltip-container">
              <div class="truncate-multi-line">
                {{ book.mo_ta }}
              </div>
              <span class="tooltip-text">{{ book.mo_ta }}</span>
            </div>
          </td>
          <td>
            <v-btn
              icon
              color="blue"
              class="my-1 mr-1"
              @click="$router.push(`/admin/books/edit/${book._id}`)"
            >
              <v-icon>mdi-pencil</v-icon>
            </v-btn>
            <v-btn
              v-if="isAdmin"
              icon
              color="red"
              @click="deleteBook(book._id)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </td>
        </tr>
        <tr v-if="paginatedBooks.length === 0">
          <td colspan="11" class="text-center py-6 text-gray-500">
            Không tìm thấy sách nào.
          </td>
        </tr>
      </tbody>
    </v-table>

    <!-- Phân trang -->
    <div class="flex justify-between items-center mt-4">
      <span>Trang {{ currentPage }} / {{ totalPages }}</span>
      <v-pagination
        v-model="currentPage"
        :length="totalPages"
        :total-visible="5"
        density="compact"
        rounded="circle"
      ></v-pagination>
    </div>

    <!-- Dialog Thêm/Sửa -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <v-card-title class="text-h5 grey lighten-2">
          {{ "Thêm Sách" }}
        </v-card-title>
        <v-card-text
          class="overflow-auto no-scrollbar"
          style="max-height: 70vh"
        >
          <Form @submit="saveBook" :validation-schema="bookSchema">
            <Field name="title" v-slot="{ field, errorMessage }">
              <v-text-field
                v-bind="field"
                label="Tên sách"
                :error-messages="errorMessage"
              />
            </Field>

            <Field name="authorId" v-slot="{ field, errorMessage }">
              <v-select
                v-bind="field"
                :items="authors"
                item-title="ho_ten"
                item-value="_id"
                label="Tác giả"
                :error-messages="errorMessage"
              />
            </Field>

            <Field name="categoryId" v-slot="{ field, errorMessage }">
              <v-select
                v-bind="field"
                :items="categories"
                item-title="ten_the_loai"
                item-value="_id"
                label="Thể loại"
                :error-messages="errorMessage"
              />
            </Field>

            <Field name="publisherId" v-slot="{ field, errorMessage }">
              <v-select
                v-bind="field"
                :items="publishers"
                item-title="ten_nxb"
                item-value="_id"
                label="Nhà xuất bản"
                :error-messages="errorMessage"
              />
            </Field>

            <div class="flex gap-4">
              <Field name="publishYear" v-slot="{ field, errorMessage }">
                <v-text-field
                  v-bind="field"
                  label="Năm xuất bản"
                  type="number"
                  class="w-1/2"
                  :error-messages="errorMessage"
                />
              </Field>

              <Field name="quantity" v-slot="{ field, errorMessage }">
                <v-text-field
                  v-bind="field"
                  label="Số lượng"
                  type="number"
                  class="w-1/2"
                  :error-messages="errorMessage"
                />
              </Field>
            </div>

            <!-- ✅ Thêm Field nhập Đơn giá -->
            <Field name="price" v-slot="{ field, errorMessage }">
              <v-text-field
                v-bind="field"
                label="Đơn giá (VNĐ)"
                type="number"
                prefix="₫"
                :error-messages="errorMessage"
              />
            </Field>

            <Field name="description" v-slot="{ field, errorMessage }">
              <v-textarea
                v-bind="field"
                label="Mô tả"
                rows="3"
                :error-messages="errorMessage"
              />
            </Field>

            <Field name="coverImage" v-slot="{ field, errorMessage }">
              <v-text-field
                v-bind="field"
                label="Link ảnh bìa"
                :error-messages="errorMessage"
              />
            </Field>

            <v-card-actions>
              <v-spacer />
              <v-btn text @click="closeDialog">Hủy</v-btn>
              <v-btn color="primary" type="submit">Lưu</v-btn>
            </v-card-actions>
          </Form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { Form, Field } from "vee-validate";
import * as yup from "yup";
import api from "@/services/api.service";
import { confirmDialog } from "@/plugins/notify";

const currentPage = ref(1);
const itemsPerPage = ref(5);

// Data
const books = ref([]);
let currentUser = {};
try {
  currentUser = JSON.parse(localStorage.getItem("user")) || {};
} catch (error) {
  currentUser = {};
}
const isAdmin = (currentUser.role || currentUser.vai_tro) === "admin";
const dialog = ref(false);
const search = ref("");
const message = ref("");
const messageType = ref("");
const authors = ref([]);
const categories = ref([]);
const publishers = ref([]);

// ✅ Cập nhật Schema xác thực thêm price
const bookSchema = yup.object({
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
});

// ✅ Hàm định dạng tiền tệ VNĐ
const formatCurrency = (value) => {
  if (!value && value !== 0) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
};

// Lọc danh sách theo từ khóa
const filteredBooks = computed(() =>
  books.value.filter(
    (b) =>
      b.ten_sach.toLowerCase().includes(search.value.toLowerCase()) ||
      b.ten_tac_gia.toLowerCase().includes(search.value.toLowerCase()) ||
      b.ten_nxb.toLowerCase().includes(search.value.toLowerCase())
  )
);

// Tính tổng tồn kho (Cộng dồn số lượng)
const totalStock = computed(() => {
  return filteredBooks.value.reduce(
    (sum, book) => sum + (Number(book.so_luong) || 0),
    0
  );
});

const totalPages = computed(() =>
  Math.ceil(filteredBooks.value.length / itemsPerPage.value)
);

const paginatedBooks = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredBooks.value.slice(start, end);
});

async function fetchAuthors() {
  const res = await api.get("/api/authors");
  authors.value = res.data;
}

async function fetchCategories() {
  const res = await api.get("/api/categories");
  categories.value = res.data;
}

async function fetchPublishers() {
  const res = await api.get("/api/publishers");
  publishers.value = res.data;
}

// Lấy danh sách sách từ API
async function fetchBooks() {
  try {
    const res = await api.get("/api/books/details");
    books.value = res.data.reverse();
  } catch (err) {
    console.error(
      "Lỗi khi tải sách:",
      err.response?.data?.message || err.message
    );
  }
}

// Mở dialog thêm mới
function openDialog() {
  dialog.value = true;
}

// Đóng dialog
function closeDialog() {
  dialog.value = false;
}

// Lưu sách (thêm hoặc cập nhật)
async function saveBook(values) {
  try {
    // ✅ Thêm don_gia vào payload
    const payload = {
      ma_tac_gia: values.authorId,
      ten_sach: values.title,
      anh_bia: values.coverImage,
      ma_the_loai: values.categoryId,
      mo_ta: values.description,
      ma_nxb: values.publisherId,
      nam_xuat_ban: values.publishYear,
      so_luong: values.quantity,
      don_gia: values.price, // Mapping từ form value (price) sang db field (don_gia)
    };

    await api.post("/api/books", payload);
    message.value = "Thêm sách thành công!";
    messageType.value = "success";

    await fetchBooks();
    closeDialog();
  } catch (err) {
    message.value = "Lỗi: " + (err.response?.data?.message || err.message);
    messageType.value = "error";
  }
}

// Xoá sách
async function deleteBook(id) {
  const ok = await confirmDialog({
    title: "Xoá sách",
    message: "Bạn có chắc chắn muốn xoá sách này?",
    confirmText: "Xoá",
  });
  if (ok) {
    try {
      await api.delete(`/api/books/${id}`);
      message.value = "Xoá sách thành công!";
      messageType.value = "success";
      await fetchBooks();
    } catch (err) {
      message.value =
        "Lỗi khi xoá: " + (err.response?.data?.message || err.message);
      messageType.value = "error";
    }
  }
}

// Xoá toàn bộ sách
async function deleteAllBooks() {
  const ok = await confirmDialog({
    title: "Xoá toàn bộ sách",
    message:
      "Bạn có chắc chắn muốn xoá TOÀN BỘ sách? Hành động này không thể hoàn tác.",
    confirmText: "Xoá tất cả",
  });
  if (!ok) {
    return;
  }

  try {
    const res = await api.delete("/api/books");
    message.value = res.data?.message || "Đã xoá toàn bộ sách!";
    messageType.value = "success";
    await fetchBooks();
  } catch (err) {
    message.value =
      "Lỗi khi xoá toàn bộ: " +
      (err.response?.data?.message || err.message);
    messageType.value = "error";
  }
}

watch(search, () => {
  currentPage.value = 1;
});

onMounted(() => {
  fetchBooks();
  fetchAuthors();
  fetchCategories();
  fetchPublishers();
});
</script>

<style scoped>
.truncate-multi-line {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: normal;
  max-width: 300px;
  line-height: 1.4em;
  max-height: 4.2em;
}

.tooltip-container {
  position: relative;
  display: inline-block;
}

.tooltip-text {
  visibility: hidden;
  background-color: black;
  color: #fff;
  text-align: left;
  padding: 5px;
  border-radius: 4px;
  position: absolute;
  z-index: 1000;
  bottom: 100%;
  left: 0;
  width: max-content;
  max-width: 300px;
  white-space: normal;
}

.tooltip-container:hover .tooltip-text {
  visibility: visible;
}
</style>
