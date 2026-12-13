import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../utils/apiClient';

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const [complaint, setComplaint] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    apiClient
      .get('/services')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setServices(list);
      })
      .catch((err) => console.error('Gagal memuat layanan:', err))
      .finally(() => setLoadingServices(false));
  }, []);

  const handleDiagnose = async (e) => {
    e.preventDefault();
    if (!complaint.trim()) return;

    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await apiClient.post('/ai/diagnose', { complaint });
      setAiResult(res.data);
    } catch (err) {
      console.error('Error AI Diagnose:', err);
      setAiResult({
        diagnosis: 'Gagal menghubungi asisten AI. Silakan pilih paket layanan pada katalog di bawah.',
        recommendations: [],
      });
    } finally {
      setAiLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(number || 0);
  };

  const getImageUrl = (service) => {
    const rawImg =
      service.img_url ||
      service.img ||
      service.image ||
      service.photo ||
      service.gambar ||
      null;

    if (!rawImg) {
      return 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=600&q=80';
    }
    if (rawImg.startsWith('http')) return rawImg;

    const cleanPath = rawImg.replace(/^\/+/, '');
    if (cleanPath.startsWith('storage/')) {
      return `http://127.0.0.1:8000/${cleanPath}`;
    }
    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  const getCategoryName = (service) => {
    return (
      service.category?.category_name ||
      service.category?.name ||
      service.category_name ||
      'Servis'
    );
  };

  const categories = [
    'Semua',
    ...new Set(services.map((s) => getCategoryName(s)).filter(Boolean)),
  ];

  const filteredServices =
    selectedCategory === 'Semua'
      ? services
      : services.filter((s) => getCategoryName(s) === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-900 flex flex-col">
      {/* 1. HERO BANNER NAVY */}
      <section className="bg-gradient-to-r from-[#071326] via-[#0B1E3D] to-[#112B54] text-white pt-14 pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-blue-400">
                <span className="w-6 h-0.5 bg-blue-400 rounded-full" />
                Bengkel Servis & Sparepart Sepeda
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                BikeCare <span className="text-blue-400">Studio</span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-lg leading-relaxed">
                Servis profesional, sparepart berkualitas, untuk pengalaman bersepeda yang lebih baik.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#katalog"
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg transition"
                >
                  Booking Servis &rarr;
                </a>
                <a
                  href="#katalog"
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition"
                >
                  Belanja Sparepart
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                <img
                  src="https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1000&q=85"
                  alt="Road Bike BikeCare Studio"
                  className="w-full h-72 sm:h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING AI BIKE MECHANIC ADVISOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 relative z-20 w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-5">
            <div className="flex items-center gap-4 lg:w-1/3 lg:border-r lg:border-slate-200 lg:pr-5">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="4" y="8" width="16" height="11" rx="3" />
                  <path strokeLinecap="round" d="M12 4v4M9 13h.01M15 13h.01M9 16h6" />
                </svg>
              </div>
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-blue-700">
                  AI Bike Mechanic Advisor
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tanyakan masalah sepeda Anda, dan dapatkan saran dari AI kami!
                </p>
              </div>
            </div>

            <form onSubmit={handleDiagnose} className="flex-1 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder="Contoh: Rantai sepeda loncat saat nanjak..."
                className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md disabled:opacity-50 transition shrink-0"
              >
                {aiLoading ? 'Menganalisis...' : 'Analisis AI'}
              </button>
            </form>
          </div>

          {aiResult && (
            <div className="mt-5 pt-5 border-t border-slate-100 bg-blue-50/60 rounded-xl p-4 sm:p-5">
              <p className="text-sm text-slate-700 leading-relaxed">{aiResult.diagnosis}</p>

              {Array.isArray(aiResult.recommendations) && aiResult.recommendations.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {aiResult.recommendations.map((rec) => {
                    const recId = rec.id || rec.service_id;
                    return (
                      <Link
                        key={recId}
                        to={`/services/${rec.slug || recId}`}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-blue-200 text-blue-700 font-semibold text-xs hover:bg-blue-600 hover:text-white transition shadow-sm"
                      >
                        <span>Booking: {rec.name} &rarr;</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. KATALOG PAKET SERVIS & SPAREPART */}
      <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="w-7 h-0.5 bg-blue-600 rounded-full" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Katalog Paket Servis & Sparepart
              </h2>
            </div>
            <p className="text-sm text-slate-500 pl-9">
              Pilih layanan terbaik untuk sepeda Anda
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loadingServices ? (
          <div className="text-center py-12 text-slate-500">Memuat katalog layanan...</div>
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500">
            Belum ada paket layanan pada kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const serviceId = service.id || service.service_id;
              const catName = getCategoryName(service);

              return (
                <div
                  key={serviceId}
                  className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md border border-slate-200 transition flex items-stretch gap-4 group"
                >
                  <div className="w-28 sm:w-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={getImageUrl(service)}
                      alt={service.name}
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=600&q=80';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-600 text-xs font-bold mb-1.5">
                        {catName}
                      </span>
                      <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2">
                        {service.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {service.description || 'Perawatan dan penyetelan presisi oleh mekanik ahli.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-100">
                      <span className="font-extrabold text-blue-700 text-base">
                        {formatRupiah(service.price)}
                      </span>
                      <Link
                        to={`/services/${service.slug || serviceId}`}
                        title="Detail & Booking"
                        className="w-8 h-8 rounded-full bg-[#0B1E3D] hover:bg-blue-600 text-white flex items-center justify-center transition text-sm"
                      >
                        &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. FOOTER KEUNGGULAN */}
      <footer id="keunggulan" className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-sm font-bold text-slate-800">
            <div className="flex items-center justify-center gap-2 pt-2 md:pt-0">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Teknisi Profesional</span>
            </div>
            <div className="flex items-center justify-center gap-2 pt-4 md:pt-0">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Sparepart Original</span>
            </div>
            <div className="flex items-center justify-center gap-2 pt-4 md:pt-0">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Pelayanan Cepat</span>
            </div>
            <div className="flex items-center justify-center gap-2 pt-4 md:pt-0">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Harga Terbaik</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}