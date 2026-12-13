import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useServices } from '../../utils/ServiceContext';
import apiClient from '../../utils/apiClient';

export default function ServiceDetail() {
  const params = useParams();
  const serviceParam = params.id || params.slug;
  const navigate = useNavigate();
  const { getServiceById } = useServices();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  // State Form Booking
  const [bikeModel, setBikeModel] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [complaintNotes, setComplaintNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!serviceParam || serviceParam === 'undefined') {
      setLoading(false);
      return;
    }

    setLoading(true);
    getServiceById(serviceParam)
      .then((data) => {
        setService(data);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [serviceParam]);

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(number || 0);
  };

  const getImageUrl = (item) => {
    const rawImg =
      item?.img_url ||
      item?.img ||
      item?.image ||
      item?.photo ||
      item?.gambar ||
      null;

    if (!rawImg) {
      return 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=800&q=80';
    }
    if (rawImg.startsWith('http')) return rawImg;

    const cleanPath = rawImg.replace(/^\/+/, '');
    if (cleanPath.startsWith('storage/')) {
      return `http://127.0.0.1:8000/${cleanPath}`;
    }
    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!bikeModel.trim() || !bookingDate) {
      setErrorMsg('Mohon lengkapi tipe/merk sepeda dan tanggal booking.');
      return;
    }

    setSubmitting(true);
    try {
      const actualServiceId = service.service_id || service.id;
      const keluhan = complaintNotes.trim() || '-';

      await apiClient.post('/bookings', {
        service_id: actualServiceId,
        bike_model: bikeModel,
        booking_date: bookingDate,
        complaint: keluhan,
        complaint_notes: keluhan,
        notes: keluhan,
      });

      alert('Booking berhasil dibuat! Silakan cek status pengerjaan di menu Booking Saya.');
      navigate('/my-bookings');
    } catch (err) {
      console.error('Gagal membuat booking:', err);
      const msg =
        err.response?.data?.message ||
        'Terjadi kesalahan saat membuat booking. Pastikan data sudah benar.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center text-slate-500">
        Memuat detail layanan...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Layanan atau Sparepart Tidak Ditemukan</h2>
        <p className="text-sm text-slate-500 mb-6">
          Data paket yang Anda cari mungkin telah diperbarui atau dihapus.
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
        >
          &larr; Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const categoryName =
    service.category?.category_name ||
    service.category?.name ||
    service.category_name ||
    'Servis & Sparepart';

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Tombol Kembali */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition"
          >
            <span>&larr; Kembali ke Katalog</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Kiri: Foto & Detail Layanan */}
            <div className="lg:col-span-6 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
              <div>
                <div className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-slate-100 mb-6 border border-slate-100">
                  <img
                    src={getImageUrl(service)}
                    alt={service.name}
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=800&q=80';
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold">
                    {categoryName}
                  </span>
                  {service.bike_type && (
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                      Tipe: {service.bike_type}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {service.name}
                </h1>

                <p className="text-2xl font-extrabold text-blue-600 mt-3">
                  {formatRupiah(service.price)}
                </p>

                <div className="mt-5 pt-5 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Deskripsi Paket & Pengerjaan
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {service.description ||
                      'Penanganan profesional menggunakan peralatan standar bengkel dan suku cadang berkualitas.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Kanan: Form Booking */}
            <div className="lg:col-span-6 p-6 sm:p-8 bg-slate-50/50">
              <div className="mb-6">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Form Booking Servis / Pemasangan
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Tentukan jadwal kedatangan sepeda Anda ke bengkel BikeCare Studio.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleBooking} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Merk & Tipe Sepeda <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={bikeModel}
                    onChange={(e) => setBikeModel(e.target.value)}
                    placeholder="Contoh: Polygon Strattos S5 / Thrill Ravage"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tanggal Kedatangan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Catatan Keluhan / Request Tambahan <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows="3"
                    required
                    value={complaintNotes}
                    onChange={(e) => setComplaintNotes(e.target.value)}
                    placeholder="Contoh: Sekalian cek kelurusan RD dan tekanan angin ban..."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="pt-2">
                  {token ? (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md disabled:opacity-50 transition"
                    >
                      {submitting ? 'Memproses Booking...' : 'Konfirmasi Booking Sekarang'}
                    </button>
                  ) : (
                    <Link
                      to="/login"
                      className="block w-full text-center py-3.5 px-6 rounded-xl bg-[#0B1E3D] hover:bg-blue-700 text-white font-bold text-sm shadow-md transition"
                    >
                      Masuk (Login) untuk Booking
                    </Link>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}