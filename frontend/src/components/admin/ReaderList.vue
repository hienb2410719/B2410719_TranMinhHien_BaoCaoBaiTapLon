<template>
  <div class="p-6 bg-white rounded-xl shadow space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold">Danh sách Độc giả</h2>
    </div>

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

    <v-text-field
      v-model="search"
      label="Tìm kiếm tên hoặc email"
      prepend-inner-icon="mdi-magnify"
      clearable
    />

    <v-table>
      <thead>
        <tr>
          <th>STT</th>
          <th>Tên</th>
          <th>Email</th>
          <th>Số điện thoại</th>
          <th>Địa chỉ</th>
          <th>Giới tính</th>
          <th>Ngày sinh</th>
          <th>Trạng thái</th>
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
          <td class="whitespace-nowrap">{{ reader.phai || "" }}</td>
          <td class="whitespace-nowrap">{{ reader.ngaysinh ? reader.ngaysinh.split("T")[0] : "" }}</td>
          <td>
            <v-chip
              :color="reader.trang_thai === 'active' ? 'green' : 'orange-darken-2'"
              variant="flat"
              size="small"
            >
              {{ reader.trang_thai === "active" ? "Hoạt động" : "Tạm ngừng" }}
            </v-chip>
          </td>
          <td>
            <v-btn
              :color="reader.trang_thai === 'active' ? 'orange-darken-2' : 'green'"
              class="my-2"
              icon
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
              v-if="!readOnly"
              color="blue"
              class="my-2"
              icon
              @click="$router.push(`/admin/users/edit/${reader._id}`)"
            >
              <v-icon>mdi-pencil</v-icon>
            </v-btn>
            <v-btn
              v-if="!readOnly"
              icon
              color="red"
              @click="deleteReader(reader._id)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </td>
        </tr>
        <tr v-if="paginatedReaders.length === 0">
          <td colspan="9" class="text-center py-4 text-gray-500">
            Không có độc giả nào.
          </td>
        </tr>
      </tbody>
    </v-table>

    <!-- Phân trang -->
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
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import api from "@/services/api.service";
import { confirmDialog, notify } from "@/plugins/notify";

const props = defineProps({
  users: { type: Array, default: () => [] },
  readOnly: { type: Boolean, default: false },
});

const emit = defineEmits(["refresh"]);

const message = ref("");
const messageType = ref("");
const search = ref("");
const readers = ref([...props.users]);

const currentPage = ref(1);
const itemsPerPage = ref(5);

// Lọc theo search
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

watch(search, () => (currentPage.value = 1));

function updatePagination() {
  if (currentPage.value > totalPages.value) {
    currentPage.value = totalPages.value || 1;
  }
}

// KÍCH HOẠT / TẠM NGỪNG
async function toggleStatus(reader) {
  const isActive = reader.trang_thai === "active";
  const nextStatus = isActive ? "inactive" : "active";

  const ok = await confirmDialog({
    title: isActive ? "Tạm ngừng tài khoản" : "Kích hoạt tài khoản",
    message: isActive
      ? `Tạm ngừng tài khoản của ${reader.ho_ten}? Độc giả sẽ không thể đăng nhập.`
      : `Kích hoạt lại tài khoản của ${reader.ho_ten}?`,
    confirmText: isActive ? "Tạm ngừng" : "Kích hoạt",
    tone: isActive ? "danger" : "info",
  });
  if (!ok) return;

  try {
    const { data } = await api.put(`/api/users/${reader._id}/status`, {
      trang_thai: nextStatus,
    });

    const updatedStatus = data?.data?.trang_thai || nextStatus;
    readers.value = readers.value.map((item) =>
      item._id === reader._id
        ? { ...item, trang_thai: updatedStatus }
        : item
    );

    notify(
      isActive
        ? "Đã tạm ngừng tài khoản độc giả."
        : "Đã kích hoạt tài khoản độc giả."
    );
    emit("refresh");
  } catch (err) {
    notify(
      err.response?.data?.message || "Không thể cập nhật trạng thái tài khoản",
      "error"
    );
  }
}

// DELETE
async function deleteReader(userId) {
  const ok = await confirmDialog({
    title: "Xoá độc giả",
    message: "Bạn có chắc chắn muốn xoá độc giả này không?",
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
      "Không thể xoá độc giả: " + (err.response?.data?.message || err.message);
    messageType.value = "error";
  }
}
</script>
