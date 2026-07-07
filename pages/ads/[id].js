import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import Layout from "../../components/Layout";
import { getImageUrl } from "../../lib/api";
import { useAuth } from "../../lib/AuthContext";
import api from "../../lib/api";
import toast from "react-hot-toast";
import { FiHeart, FiMapPin, FiCalendar, FiTruck, FiDroplet, FiSettings, FiMessageCircle, FiPhoneCall } from "react-icons/fi";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function getServerSideProps({ params }) {
  try {
    const { data } = await axios.get(`${API_URL}/api/ads/${params.id}`);
    return { props: { ad: data } };
  } catch (err) {
    return { notFound: true };
  }
}

export default function AdDetail({ ad }) {
  const { user } = useAuth();
  const router = useRouter();
  const [activeImg, setActiveImg] = useState(0);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    setIsFav(Boolean(user?.favorites?.some((id) => id.toString() === ad._id)));
  }, [user, ad._id]);

  const toggleFav = async () => {
    if (!user) return toast.error("Please login to save favorites");
    try {
      await api.post(`/favorites/${ad._id}`);
      setIsFav(!isFav);
      toast.success(isFav ? "Removed from favorites" : "Added to favorites");
    } catch {
      toast.error("Something went wrong");
    }
  };

  const whatsappLink = `https://wa.me/${ad.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `Hi, I'm interested in your ${ad.title} listed on Auto Market Pakistan for PKR ${Number(ad.price).toLocaleString()}.`
  )}`;

  return (
    <Layout title={ad.title} description={ad.description?.slice(0, 150)}>
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.6fr_1fr]">
          {/* Gallery */}
          <div>
            <div className="relative h-80 w-full overflow-hidden rounded-xl bg-ink/5 md:h-[420px]">
              <Image src={getImageUrl(ad.images[activeImg])} alt={ad.title} fill className="object-cover" priority />
              {ad.isFeatured && (
                <span className="absolute left-3 top-3 rounded bg-amber px-2.5 py-1 text-xs font-bold text-ink shadow">★ Featured</span>
              )}
            </div>
            {ad.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {ad.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImg(idx)}
                    className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${activeImg === idx ? "border-brand" : "border-transparent"}`}
                  >
                    <Image src={getImageUrl(img)} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="card mt-6 p-6">
              <h2 className="mb-3 font-display text-lg font-bold">Description</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink/80">{ad.description}</p>
            </div>

            <div className="card mt-6 p-6">
              <h2 className="mb-4 font-display text-lg font-bold">Specifications</h2>
              <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                <Spec icon={<FiCalendar />} label="Year" value={ad.year} />
                <Spec icon={<FiTruck />} label="Mileage" value={`${Number(ad.mileage).toLocaleString()} km`} />
                <Spec icon={<FiDroplet />} label="Fuel" value={ad.fuelType} />
                <Spec icon={<FiSettings />} label="Transmission" value={ad.transmission} />
                <Spec icon={<FiMapPin />} label="City" value={ad.city} />
                <Spec label="Brand / Model" value={`${ad.brand} ${ad.model}`} />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="plate-badge mb-2 bg-sand">{ad.category === "car" ? "Car" : "Bike"}</p>
                  <h1 className="font-display text-xl font-bold">{ad.title}</h1>
                </div>
                <button onClick={toggleFav} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15">
                  <FiHeart className={isFav ? "fill-red-500 text-red-500" : "text-ink/50"} />
                </button>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-brand">PKR {Number(ad.price).toLocaleString()}</p>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 font-semibold text-white transition hover:bg-[#1ebd5a]"
              >
                <FiMessageCircle size={20} /> Contact on WhatsApp
              </a>

              <a
                href={`tel:${ad.whatsapp.replace(/[^0-9+]/g, "")}`}
                className="btn-outline mt-2.5 flex w-full items-center justify-center gap-2 !py-3"
              >
                <FiPhoneCall size={18} /> Call Seller
              </a>

              <div className="mt-5 border-t border-ink/10 pt-4 text-sm">
                <p className="font-semibold">Seller</p>
                <p className="text-slate-muted">{ad.user?.name}</p>
              </div>
            </div>

            <div className="card p-4 text-center text-xs text-slate-muted">
              Always inspect the vehicle in person and verify documents before making any payment. Auto Market Pakistan is not responsible for transactions between buyers and sellers.
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function Spec({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2">
      {icon && <span className="text-brand">{icon}</span>}
      <div>
        <p className="text-xs text-slate-muted">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}
