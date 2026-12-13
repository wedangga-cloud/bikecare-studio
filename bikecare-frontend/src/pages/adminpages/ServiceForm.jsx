import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import apiClient from '../../utils/apiClient';

export default function ServiceForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category_id: '',
    name: '',
    bike_type: 'All Bikes',
    price: '',
    description: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Ambil daftar kategori & data paket lama jika mode Edit
  useEffect(() => {
    apiClient
      .get('/categories')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setCategories(list);
      })
      .catch((err) => console.error('Gagal memuat kategori:', err));

    if (isEditMode) {
      apiClient
        .get(`/services/${id}`)
        .then((res) => {
          const item = res.data?.data || res.data;
          const catId =
            item.category_id ?? item.category?.category_id ?? item.category?.id ?? '';

          setFormData({
            category_id: String(catId),
            name: item.name || '',
            bike_type: item.bike_type || 'All Bikes',
            price: item.price || '',
            description: item.description || '',
          });
          setCurrentImage(item.img || null);
        })
        .catch((err) => console.error('Gagal memuat detail layanan:', err));
    }
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('category_id', formData.category_id);
      payload.append('name', formData.name);
      payload.append('bike_type', formData.bike_type);
      payload.append('price', formData.price);
      payload.append('description', formData.description);

      if (imageFile) {
        payload.append('img', imageFile);
      }

      if (isEditMode) {
        payload.append('_method', 'PUT');
        await apiClient.post(`/services/${id}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await apiClient.post('/services', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      // Segarkan cache katalog agar perubahan langsung tampil & terbaca AI
      await queryClient.invalidateQueries({ queryKey: ['services'] });
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Gagal menyimpan layanan:', error);
      const msg =
        error.response?.data?.message ||
        'Gagal menyimpan data layanan. Periksa kembali input Anda.';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto my-8 p-6 sm:p-8 bg-white text-gray-900 rounded-2xl shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditMode ? 'Edit Paket Servis / Sparepart' : 'Tambah Paket Servis / Sparepart'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
          <select
            required
            value={formData.category_id}
            onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="" className="text-gray-900 bg-white">
              -- Pilih Kategori --
            </option>
            {(categories || []).map((cat) => {
              const catId = String(cat.category_id ?? cat.id);
              const catLabel =
                cat.name ||
                cat.category_name ||
                cat.category ||
                cat.nama_kategori ||
                Object.values(cat).find(
                  (val) => typeof val === 'string' && !val.includes('202')
                ) ||
                `Kategori #${catId}`;

              return (
                <option key={catId} value={catId} className="text-gray-900 bg-white">
                  {catLabel}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nama Paket / Sparepart
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: RD Shimano Tourney + Penyetelan"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Sepeda</label>
            <input
              type="text"
              required
              placeholder="Contoh: MTB / Road Bike / All Bikes"
              value={formData.bike_type}
              onChange={(e) => setFormData({ ...formData, bike_type: e.target.value })}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
            <input
              type="number"
              required
              min="0"
              placeholder="Contoh: 350000"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
          <textarea
            rows="3"
            placeholder="Jelaskan detail pengerjaan atau spesifikasi sparepart..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Foto Produk {isEditMode && '(Kosongkan jika tidak ingin mengganti foto)'}
          </label>
          {isEditMode && currentImage && !imageFile && (
            <p className="text-xs text-gray-500 mb-1.5">
              File tersimpan saat ini: <span className="font-medium">{currentImage}</span>
            </p>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
            className="w-full border border-gray-300 rounded-lg p-2 text-gray-900 bg-white"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            {loading ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Tambah Paket'}
          </button>
        </div>
      </form>
    </div>
  );
}