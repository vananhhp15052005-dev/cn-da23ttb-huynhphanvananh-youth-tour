import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  FolderTree,
  RefreshCw,
} from "lucide-react";

import useCategoryStore from "../../stores/categoryStore";

const CATEGORY_TYPES = [
  { value: "DESTINATION", label: "Địa điểm du lịch" },
  { value: "ACTIVITY", label: "Hoạt động cộng đồng" },
  { value: "CULTURE", label: "Văn hóa địa phương" },
  { value: "PRODUCT", label: "Sản phẩm địa phương" },
  { value: "SERVICE", label: "Dịch vụ du lịch" },
];

const initialForm = {
  name: "",
  type: "DESTINATION",
  description: "",
};

const getTypeLabel = (type) => {
  return CATEGORY_TYPES.find((item) => item.value === type)?.label || type;
};

export default function CategoryManagement() {
  const {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    clearError,
  } = useCategoryStore();

  const [keyword, setKeyword] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [formError, setFormError] = useState("");

  // Lấy danh sách danh mục
  useEffect(() => {
    fetchCategories().catch(() => {});
  }, [fetchCategories]);

  // Tìm kiếm và lọc danh mục
  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesKeyword = category.name
        ?.toLowerCase()
        .includes(keyword.toLowerCase());
      const matchesType =
        filterType === "ALL" || category.categoryType === filterType;

      return matchesKeyword && matchesType;
    });
  }, [categories, keyword, filterType]);

  // Mở modal thêm
  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData(initialForm);
    setFormError("");
    clearError();
    setIsModalOpen(true);
  };

  // Mở modal chỉnh sửa
  const handleEdit = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name || "",
      type: category.categoryType || "DESTINATION",
      description: category.description || "",
    });

    setFormError("");
    clearError();
    setIsModalOpen(true);
  };

  // Thay đổi dữ liệu form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Thêm hoặc cập nhật danh mục
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name.trim()) {
      setFormError("Vui lòng nhập tên danh mục.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      categoryType: formData.type,
      description: formData.description.trim(),
    };

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
      } else {
        await createCategory(payload);
      }

      await fetchCategories();

      setIsModalOpen(false);
      setFormData(initialForm);
      setEditingCategory(null);
    } catch (error) {
      setFormError(
        error.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại.",
      );
    }
  };

  // Xóa danh mục
  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa danh mục "${category.name}" không?`,
    );

    if (!confirmed) return;

    try {
      await deleteCategory(category.id);
      await fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Không thể xóa danh mục này.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Tiêu đề */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý danh mục</h1>

          <p className="mt-1 text-sm text-gray-500">
            Quản lý các danh mục trong hệ thống du lịch cộng đồng.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          <Plus size={18} />
          Thêm danh mục
        </button>
      </div>

      {/* Thống kê */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tổng số danh mục</p>

              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {categories.length}
              </h2>
            </div>

            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <FolderTree size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Loại danh mục</p>

              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {new Set(categories.map((item) => item.categoryType)).size}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <FolderTree size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Tìm kiếm và lọc */}
      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Tìm kiếm theo tên danh mục..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          >
            <option value="ALL">Tất cả loại danh mục</option>

            {CATEGORY_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => fetchCategories().catch(() => {})}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Làm mới
          </button>
        </div>
      </div>

      {/* Thông báo lỗi */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Bảng danh mục */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4 font-semibold">STT</th>
                <th className="px-5 py-4 font-semibold">Tên danh mục</th>
                <th className="px-5 py-4 font-semibold">Loại danh mục</th>
                <th className="px-5 py-4 font-semibold">Mô tả</th>
                <th className="px-5 py-4 text-center font-semibold">
                  Thao tác
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    Không tìm thấy danh mục nào.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category, index) => (
                  <tr key={category.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-500">{index + 1}</td>

                    <td className="px-5 py-4 font-medium text-gray-800">
                      {category.name}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        {getTypeLabel(category.categoryType)}
                      </span>
                    </td>

                    <td className="max-w-xs px-5 py-4 text-gray-500">
                      <p className="line-clamp-2">
                        {category.description || "Chưa có mô tả"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          title="Chỉnh sửa"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(category)}
                          title="Xóa"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
          Hiển thị {filteredCategories.length} / {categories.length} danh mục
        </div>
      </div>

      {/* Modal thêm và chỉnh sửa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-lg font-bold text-gray-800">
                {editingCategory ? "Cập nhật danh mục" : "Thêm danh mục mới"}
              </h2>

              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tên danh mục <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nhập tên danh mục"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Loại danh mục
                </label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
                >
                  {CATEGORY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Mô tả
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Nhập mô tả danh mục..."
                  className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {formError && <p className="text-sm text-red-600">{formError}</p>}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Đang xử lý..."
                    : editingCategory
                      ? "Lưu thay đổi"
                      : "Thêm danh mục"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
