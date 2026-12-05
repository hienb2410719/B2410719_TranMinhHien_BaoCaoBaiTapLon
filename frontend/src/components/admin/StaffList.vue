<template>
  <div class="p-6 bg-white rounded-xl shadow space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold">Danh sách nhân viên</h2>
      <v-btn color="primary" @click="openDialog()">Thêm nhân viên</v-btn>
    </div>

    <!-- Message -->
    <span
      v-if="message"
      :class="{
        'text-green-600': messageType === 'success',
        'text-red-600': messageType === 'error',
        'block text-center mb-4 font-medium': true,
      }"
      >{{ message }}</span
    >

    <!-- Search -->
    <v-text-field
      v-model="search"
      label="Tìm kiếm tên hoặc email"
      prepend-inner-icon="mdi-magnify"
      clearable
      @input="resetPagination"
    />

    <!-- Table -->
    <v-table>
      <thead>
        <tr>
          <th>STT</th>
          <th>Tên</th>
          <th>Email</th>
          <th>Số điện thoại</th>
          <th>Địa chỉ</th>
          <!-- Đã chuyển Giới tính & Ngày sinh xuống đây -->
          <th>Giới tính</th>
          <th>Ngày sinh</th>
          <th>Trạng thái</th>
          <th>Vai trò</th>
          <th>Hành động</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(reader, index) in paginatedReaders" :key="reader._id">
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td class="whitespace-nowrap">{{ reader.ho_ten }}</td>
          <td>{{ reader.email }}</td>
          <td class="whitespace-nowrap">{{ reader.so_dien_thoai || "" }}</td>
          <td>{{ reader.dia_chi || "" }}</td>

          <!-- Hiển thị Giới tính (sau địa chỉ) -->
          <td class="whitespace-nowrap">{{ reader.phai || "---" }}</td>

          <!-- Hiển thị Ngày sinh (sau địa chỉ) -->
          <td class="whitespace-nowrap">{{ formatDate(reader.ngaysinh) }}</td>

          <td>
            <v-chip
              :color="reader.trang_thai === 'active' ? 'green' : 'red'"
              variant="flat"
              size="small"
            >
              {{ reader.trang_thai === "active" ? "Hoạt động" : "Khoá" }}
            </v-chip>
          </td>
          <td>
            <v-chip
              :color="reader.vai_tro === 'admin' ? 'deep-purple' : 'blue'"
              variant="tonal"
              size="small"
            >
              {{ reader.vai_tro === "admin" ? "Quản trị viên" : "Nhân viên" }}
            </v-chip>
          </td>
          <td>
            <v-btn
              v-if="reader.vai_tro === 'staff'"
              :color="
                reader.trang_thai === 'active' ? 'orange-darken-2' : 'green'
              "
              class="mr-2 my-2"
              icon
              size="small"
              :title="
                reader.trang_thai === 'active'
                  ? 'Tạm ngừng tài khoản'
                  : 'Kích hoạt tài khoản'
              "
              @click="toggleStatus(reader)"
            >
              <v-icon>
                {{
                  reader.trang_thai === "active"
                    ? "mdi-account-lock-outline"
                    : "mdi-account-check-outline"
                }}
              </v-icon>
            </v-btn>
            <v-btn
              color="blue"
              class="mr-2 my-2"
              icon
              size="small"
              @click="$router.push(`/admin/users/edit/${reader._id}`)"
            >
              <v-icon>mdi-pencil</v-icon>
            </v-btn>
            <v-btn
              icon
              color="red"
              size="small"
              @click="deleteReader(reader._id)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </td>
        </tr>
        <tr v-if="paginatedReaders.length === 0">
          <td colspan="10" class="text-center py-4 text-gray-500">
            Không có nhân viên nào.
          </td>
        </tr>
      </tbody>
    </v-table>

    <!-- Pagination -->
    <v-row class="mt-4">
      <v-col cols="12" class="flex justify-center">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
          rounded
          @update:modelValue="updatePagination"
        />
      </v-col>
    </v-row>

    <!-- Dialog thêm -->
    <v-dialog v-model="dialog" max-width="600px">
      <v-card>
        <v-card-title class="text-h5 bg-gray-100 pa-4"
          >Thêm nhân viên</v-card-title
        >
        <v-card-text class="pa-4">
          <Form @submit="saveReader" :validation-schema="readerSchema">
            <v-row dense>
              <!-- 1. Tên -->
              <v-col cols="12">
                <Field name="name" v-slot="{ field, errorMessage, handleBlur }">
                  <v-text-field
                    v-bind="field"
                    @blur="handleBlur"
                    :error-messages="errorMessage"
                    label="Họ và tên"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>

              <!-- 2. Email -->
              <v-col cols="12" md="6">
                <Field
                  name="email"
                  v-slot="{ field, errorMessage, handleBlur }"
                >
                  <v-text-field
                    v-bind="field"
                    @blur="handleBlur"
                    :error-messages="errorMessage"
                    label="Email"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>

              <!-- 3. Số điện thoại -->
              <v-col cols="12" md="6">
                <Field
                  name="phone"
                  v-slot="{ field, errorMessage, handleBlur }"
                >
                  <v-text-field
                    v-bind="field"
                    @blur="handleBlur"
                    :error-messages="errorMessage"
                    label="Số điện thoại"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>

              <!-- 4. Địa chỉ -->
              <v-col cols="12">
                <Field
                  name="address"
                  v-slot="{ field, errorMessage, handleBlur }"
                >
                  <v-text-field
                    v-bind="field"
                    @blur="handleBlur"
                    :error-messages="errorMessage"
                    label="Địa chỉ"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>

              <!-- 5. Giới tính -->
              <v-col cols="12" md="6">
                <Field
                  name="gender"
                  v-slot="{ field, errorMessage, handleBlur }"
                >
                  <v-select
                    v-bind="field"
                    @blur="handleBlur"
                    :items="['Nam', 'Nữ']"
                    :error-messages="errorMessage"
                    label="Giới tính"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>

              <!-- 6. Ngày sinh -->
              <v-col cols="12" md="6">
                <Field
                  name="birthdate"
                  v-slot="{ field, errorMessage, handleBlur }"
                >
                  <v-text-field
                    v-bind="field"
                    @blur="handleBlur"
                    :error-messages="errorMessage"
                    label="Ngày sinh"
                    type="date"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>

              <!-- 7. Mật khẩu -->
              <v-col cols="12" md="6">
                <Field
                  name="password"
                  v-slot="{ field, errorMessage, handleBlur }"
                >
                  <v-text-field
                    v-bind="field"
                    @blur="handleBlur"
                    :error-messages="errorMessage"
                    label="Mật khẩu"
                    type="password"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>

              <!-- 8. Trạng thái -->
              <v-col cols="12" md="6">
                <Field
                  name="status"
                  v-slot="{ field, errorMessage, handleBlur }"
                >
                  <v-select
                    :items="['Hoạt động', 'Khóa']"
                    v-bind="field"
                    @blur="handleBlur"
                    :error-messages="errorMessage"
                    label="Trạng thái"
                    variant="outlined"
                    density="comfortable"
                    clearable
                  />
                </Field>
              </v-col>
            </v-row>

            <v-card-actions class="mt-4 px-0">
              <v-spacer />
              <v-btn color="grey-darken-1" variant="text" @click="closeDialog"
                >Hủy</v-btn
              >
              <v-btn color="primary" variant="flat" type="submit">Lưu</v-btn>
            </v-card-actions>
          </Form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { Field, Form } from "vee-validate";
import * as yup from "yup";
import api from "@/services/api.service";
import { confirmDialog, notify } from "@/plugins/notify";

const props = defineProps({ users: { type: Array, default: () => [] } });
const emit = defineEmits(["refresh"]);

const message = ref("");
const messageType = ref("");
const dialog = ref(false);
const search = ref("");
const readers = ref([...props.users]);

// Cập nhật danh sách khi props thay đổi
watch(
  () => props.users,
  (newUsers) => {
    readers.value = [...newUsers];
  }
);

const currentPage = ref(1);
const itemsPerPage = ref(5);

// Validation Schema
const readerSchema = yup.object({
  name: yup
    .string()
    .required("Vui lòng nhập tên")
    .min(6, "Tên tối thiểu 6 ký tự"),
  email: yup
    .string()
    .email("Email không hợp lệ")
    .required("Vui lòng nhập email"),
  gender: yup.string().required("Vui lòng chọn giới tính"),
  birthdate: yup
    .date()
    .required("Vui lòng chọn ngày sinh")
    .typeError("Ngày sinh không hợp lệ"),
  phone: yup.string().nullable(),
  address: yup.string().nullable(),
  password: yup
    .string()
    .required("Vui lòng nhập mật khẩu")
    .min(6, "Tối thiểu 6 ký tự"),
  status: yup.string().required("Vui lòng chọn trạng thái"),
});

// Helpers
const formatDate = (dateString) => {
  if (!dateString) return "---";
  return new Date(dateString).toLocaleDateString("vi-VN");
};

// ... Pagination & Search logic
const filteredReaders = computed(() =>
  readers.value.filter((r) =>
    (r.ho_ten + r.email).toLowerCase().includes(search.value.toLowerCase())
  )
);

const totalPages = computed(() =>
  Math.ceil(filteredReaders.value.length / itemsPerPage.value)
);

const paginatedReaders = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  return filteredReaders.value.slice(start, start + itemsPerPage.value);
});

watch(search, resetPagination);

function resetPagination() {
  currentPage.value = 1;
}

function updatePagination() {
  if (currentPage.value > totalPages.value)
    currentPage.value = totalPages.value || 1;
}

function openDialog() {
  dialog.value = true;
}
function closeDialog() {
  dialog.value = false;
}

async function saveReader(values) {
  const payload = {
    ho_ten: values.name,
    email: String(values.email).trim().toLowerCase(),
    so_dien_thoai: values.phone,
    dia_chi: values.address,
    phai: values.gender,
    ngaysinh: values.birthdate,
    mat_khau: values.password,
    trang_thai: values.status === "Khóa" ? "inactive" : "active",
    vai_tro: "staff",
  };
  try {
    const res = await api.post("/api/users/register", payload);
    message.value = "Thêm nhân viên thành công!";
    messageType.value = "success";

    if (res.data?.user) readers.value.unshift(res.data.user);
    emit("refresh");
    closeDialog();
  } catch (err) {
    message.value =
      "Có lỗi xảy ra: " + (err.response?.data?.message || err.message);
    messageType.value = "error";
  }
}

// KÍCH HOẠT / TẠM NGỪNG (chỉ áp dụng cho tài khoản nhân viên)
async function toggleStatus(staff) {
  const isActive = staff.trang_thai === "active";
  const nextStatus = isActive ? "inactive" : "active";

  const ok = await confirmDialog({
    title: isActive ? "Tạm ngừng tài khoản" : "Kích hoạt tài khoản",
    message: isActive
      ? `Tạm ngừng tài khoản của ${staff.ho_ten}? Nhân viên sẽ không thể đăng nhập.`
      : `Kích hoạt lại tài khoản của ${staff.ho_ten}?`,
    confirmText: isActive ? "Tạm ngừng" : "Kích hoạt",
    tone: isActive ? "danger" : "info",
  });
  if (!ok) return;

  try {
    const { data } = await api.put(`/api/users/${staff._id}/status`, {
      trang_thai: nextStatus,
    });

    const updatedStatus = data?.data?.trang_thai || nextStatus;
    readers.value = readers.value.map((item) =>
      item._id === staff._id
        ? { ...item, trang_thai: updatedStatus }
        : item
    );

    notify(
      isActive
        ? "Đã tạm ngừng tài khoản nhân viên."
        : "Đã kích hoạt tài khoản nhân viên."
    );
    emit("refresh");
  } catch (err) {
    notify(
      err.response?.data?.message || "Không thể cập nhật trạng thái tài khoản",
      "error"
    );
  }
}

async function deleteReader(userId) {
  const ok = await confirmDialog({
    title: "Xoá nhân viên",
    message: "Bạn có chắc chắn muốn xoá nhân viên này không?",
    confirmText: "Xoá",
  });
  if (!ok) return;
  try {
    await api.delete(`/api/users/${userId}`);
    readers.value = readers.value.filter((r) => r._id !== userId);
    message.value = "Xoá người dùng thành công!";
    messageType.value = "success";
    emit("refresh");
  } catch (err) {
    message.value =
      "Không thể xoá: " + (err.response?.data?.message || err.message);
    messageType.value = "error";
  }
}
</script>
