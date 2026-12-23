import React from 'react';
import { Menu, X, MapPin, Star, ArrowRight, Heart, ShieldCheck, Coffee, Utensils } from 'lucide-react';
import { photos, galleryOrder } from './photos.js';
import AvailabilityCalendar from './AvailabilityCalendar.jsx';

const galleryItems = [
  { photo: photos.gal5, label: 'Designer Studio' },
  { photo: photos.gal2, label: 'Artisanal Barware' },
  { photo: photos.gal18, label: 'Private Porch' },
  { photo: photos.gal14, label: 'Secure Gateway' },
  { photo: photos.gal9, label: 'Screened Retreat' },
  { photo: photos.gal7, label: 'Porch Dining' },
  { photo: photos.gal8, label: 'Evening Glow' },
  { photo: photos.gal11, label: 'Starlight Path' },
  { photo: photos.gal4, label: 'Quiet Corner' },
  { photo: photos.gal1, label: 'Guest Laundry' }
];

function Photo({ photo, alt, className, thumb = false, priority = false }) {
  return (
    <img
      src={thumb ? photo.thumb : photo.src}
      alt={alt ?? photo.alt}
      width={thumb ? photo.thumbWidth : photo.width}
      height={thumb ? photo.thumbHeight : photo.height}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
    />
  );
}

function App() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const amenities = [
    { icon: <Star className="w-6 h-6" />, title: 'Queen bed', desc: 'One queen bed in a furnished studio' },
    { icon: <Heart className="w-6 h-6" />, title: 'Private bath', desc: 'One private bath' },
    { icon: <Utensils className="w-6 h-6" />, title: 'Full kitchen', desc: 'A full kitchen for longer stays' },
    { icon: <Coffee className="w-6 h-6" />, title: 'Washer/dryer', desc: 'In-unit washer/dryer combo' },
    { icon: <Star className="w-6 h-6" />, title: 'Wi-Fi', desc: 'Wi-Fi included' },
    { icon: <Coffee className="w-6 h-6" />, title: 'Climate', desc: 'Heating and air conditioning' },
    { icon: <Coffee className="w-6 h-6" />, title: 'Porch', desc: '180 sq ft screened furnished porch' },
    { icon: <ShieldCheck className="w-6 h-6" />, title: 'Entry', desc: 'Gated entry with smart-lock keypad' },
    { icon: <MapPin className="w-6 h-6" />, title: 'Parking', desc: 'Street parking for up to 2 vehicles' }
  ];

  const dining = [
    { name: 'Nouveau Bar & Grill', type: 'Dinner', note: 'Fusion vibes in Historic College Park' },
    { name: 'Paper Plane', type: 'Cocktails', note: 'Artisanal drinks and local energy' },
    { name: 'The Manchester Arms', type: 'Pub', note: 'Classic British fare and craft beer' },
    { name: 'Don Chon', type: 'Mexican', note: 'Authentic local favorite nearby' }
  ];

  const faqs = [
    {
      q: 'Who is HCP Cottage for?',
      a: 'Travel nurses, airline crews, and corporate or film stays of 31 days or longer. Maximum 2 guests. No pets, no smoking.'
    },
    {
      q: 'What is included in the monthly rate?',
      a: '$2,000/month covers the furnished studio, utilities, and Wi-Fi. Other costs: $2,000 refundable deposit, $250 cleaning fee, and $44.99 KeyCheck tenant screening (paid directly to KeyCheck). Housekeeping is available for $150 per visit.'
    },
    {
      q: 'How close is the airport?',
      a: "Hartsfield-Jackson Atlanta International Airport is about 5 minutes away. The College Park MARTA station is less than 1 mile away."
    },
    {
      q: 'What amenities are included?',
      a: 'A 432 sq ft furnished studio with 1 queen bed, 1 private bath, a full kitchen, an in-unit washer/dryer combo, a separate 180 sq ft screened furnished porch, gated entry with a smart-lock keypad, and street parking for up to 2 vehicles.'
    },
    {
      q: 'When is it available?',
      a: 'Starting December 28, 2026, for stays of 31 days or more. Guests must be 21 or older.'
    },
    {
      q: 'How do I ask about dates?',
      a: (
        <>
          Call or text <a className="text-[#8b5e34] underline" href="tel:+16787532688">+1 (678) 753-2688</a> or email <a className="text-[#8b5e34] underline" href="mailto:info@hcpcottage.com">info@hcpcottage.com</a>.
        </>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-[#e7e5e4]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-serif font-bold text-[#8b5e34]">HCP</span>
            <span className="text-2xl font-serif font-light tracking-[0.2em] uppercase">Cottage</span>
          </div>

          <div className="hidden md:flex space-x-8 text-xs font-bold uppercase tracking-widest text-[#1c1917]/70">
            <a href="#experience" className="hover:text-[#8b5e34] transition-colors">Experience</a>
            <a href="#location" className="hover:text-[#8b5e34] transition-colors">Neighborhood</a>
            <a href="#amenities" className="hover:text-[#8b5e34] transition-colors">Amenities</a>
            <a href="#booking" className="text-[#8b5e34]">Availability</a>
          </div>

          <button
            type="button"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
        {isMenuOpen && (
          <div id="mobile-menu" className="md:hidden border-t border-[#e7e5e4] bg-white px-6 py-4 flex flex-col space-y-4 text-xs font-bold uppercase tracking-widest text-[#1c1917]/70">
            <a href="#experience" className="hover:text-[#8b5e34] transition-colors" onClick={() => setIsMenuOpen(false)}>Experience</a>
            <a href="#location" className="hover:text-[#8b5e34] transition-colors" onClick={() => setIsMenuOpen(false)}>Neighborhood</a>
            <a href="#amenities" className="hover:text-[#8b5e34] transition-colors" onClick={() => setIsMenuOpen(false)}>Amenities</a>
            <a href="#booking" className="text-[#8b5e34]" onClick={() => setIsMenuOpen(false)}>Availability</a>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center bg-[#1c1917] overflow-hidden">
        <div className="absolute inset-0 opacity-40">
           <Photo photo={photos.gal5} alt="Open kitchen cabinet with wine glasses, tumblers, and a blender below" className="w-full h-full object-cover" priority />
           <div className="absolute inset-0 hero-overlay" />
        </div>

        <div className="relative z-10 text-center px-6">
          <div className="mb-8 flex items-center justify-center space-x-4">
             <div className="h-[1px] w-12 bg-[#8b5e34]" />
             <span className="text-xs font-bold uppercase tracking-[0.4em] text-[#8b5e34]">Masterpiece in the Historic District</span>
             <div className="h-[1px] w-12 bg-[#8b5e34]" />
          </div>
          <h1 className="text-5xl md:text-8xl font-serif text-white mb-8 italic">Furnished Studio Cottage in Historic College Park</h1>
          <p className="text-xl md:text-2xl font-light text-[#fafaf9]/80 mb-12 max-w-3xl mx-auto tracking-wide">
            A private, all-inclusive studio about 5 minutes from Hartsfield-Jackson Atlanta International Airport. Available starting December 28, 2026, for stays of 31 days or more.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <a href="#booking" className="w-full md:w-auto bg-[#8b5e34] text-white px-12 py-5 rounded-full text-sm font-bold uppercase tracking-widest hover:bg-white hover:text-[#1c1917] transition-all duration-500 shadow-2xl">
              Check Availability
            </a>
          </div>
        </div>
      </section>

      {/* The Experience */}
      <section id="experience" className="py-32 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h2 className="text-4xl md:text-6xl font-serif leading-[1.1]">
              The <span className="text-[#8b5e34] italic">Studio</span>
            </h2>
            <p className="text-[#57534e] text-lg leading-relaxed font-light">
              HCP Cottage is a 432 sq ft furnished studio with one queen bed and one private bath, made for solo travelers or couples on longer stays. It has a full kitchen, an in-unit all-in-one washer/dryer combo, and a separate 180 sq ft screened, furnished porch. Entry is through a gated entrance with a Sifely smart-lock keypad, and there's street parking for up to 2 vehicles.
            </p>
            <p className="text-sm text-[#78716c] leading-relaxed">
              Good for travel nurses, airline crews, and corporate or film stays of 31 days or longer.
            </p>
          </div>

          <div className="h-[600px]">
            <Photo photo={photos.studioBed} className="w-full h-full object-cover rounded-2xl shadow-lg" />
          </div>
        </div>
      </section>

      {/* Visual Heritage Gallery */}
      <section className="py-12 bg-[#fafaf9]">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-end mb-12">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-[#8b5e34] mb-4">The Collection</h3>
            <p className="text-3xl font-serif italic text-[#1c1917]">Visual Heritage</p>
          </div>
          <a href="#gallery" className="text-xs font-bold uppercase tracking-widest text-[#8b5e34] border-b border-[#8b5e34] pb-1 hover:text-[#1c1917] hover:border-[#1c1917] transition-all">
            More Pics <ArrowRight className="inline-block w-3 h-3 ml-2" />
          </a>
        </div>
        <div className="max-w-full overflow-hidden">
          <div className="flex space-x-4 px-4 overflow-x-auto no-scrollbar">
            {galleryItems.map((item, i) => (
              <div key={i} className="min-w-[400px] h-[500px] relative group overflow-hidden rounded-[2rem]">
                <Photo photo={item.photo} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-12">
                   <p className="text-white text-xs font-bold uppercase tracking-widest mb-2">{item.label}</p>
                   <p className="text-[#8b5e34] text-sm font-serif italic">The HCP Collection</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Rates & Booking */}
      <section id="booking" className="py-32 px-6 bg-white scroll-mt-28">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-serif mb-12 italic text-center">Rates &amp; Booking</h2>
          <AvailabilityCalendar />
          <Photo photo={photos.gal4} className="w-full h-72 object-cover rounded-3xl shadow-lg mt-12 mb-12" />
          <ul className="space-y-4 text-lg text-[#57534e] font-light">
            <li>Available starting December 28, 2026</li>
            <li>31-day minimum stay</li>
            <li>$2,000/month, all-inclusive with utilities and Wi-Fi</li>
            <li>$2,000 refundable deposit</li>
            <li>$250 cleaning fee</li>
            <li>$44.99 KeyCheck tenant screening (paid directly to KeyCheck)</li>
            <li>Housekeeping available for $150 per visit</li>
            <li>Maximum 2 guests. No pets. No smoking.</li>
          </ul>
          <p className="mt-8 text-lg text-[#57534e] font-light italic">
            Please note that guests must be 21 or older to rent. Thank you for understanding.
          </p>
          <p className="mt-12 text-lg text-[#1c1917]">
            To ask about dates, call or text <a className="text-[#8b5e34] underline" href="tel:+16787532688">+1 (678) 753-2688</a> or email <a className="text-[#8b5e34] underline" href="mailto:info@hcpcottage.com">info@hcpcottage.com</a>.
          </p>
        </div>
      </section>

      {/* Location & Dining */}
      <section id="location" className="py-32 px-6 bg-[#1c1917] text-[#fafaf9]">
        <div className="max-w-7xl mx-auto">
          <div className="mb-24 text-center max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-serif mb-8 italic">The Neighborhood</h2>
            <p className="text-[#a8a29e] font-light leading-relaxed">
              HCP Cottage is in Historic College Park, a neighborhood of tree-lined streets and historic homes. Hartsfield-Jackson Atlanta International Airport is about 5 minutes away. The College Park MARTA station is less than 1 mile away, and Eden Fresh and the East Point MARTA station are within walking distance. A bus stop is a few blocks away.
            </p>
            <Photo photo={photos.welcomeSign} className="mt-12 mx-auto w-full max-w-3xl h-auto object-contain rounded-3xl" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {dining.map((item, i) => (
              <div key={i} className="p-8 border border-[#44403c] rounded-3xl hover:border-[#8b5e34] transition-all group">
                <Coffee className="w-6 h-6 text-[#8b5e34] mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-serif mb-2">{item.name}</h3>
                <p className="text-xs text-[#8b5e34] uppercase font-bold tracking-widest mb-4">{item.type}</p>
                <p className="text-sm text-[#a8a29e] font-light">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Private and Secure - Exterior Cluster */}
      <section className="py-24 px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="w-full md:w-1/2 space-y-8">
               <div className="inline-flex items-center space-x-2 text-[#8b5e34]">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-widest">Peace of Mind</span>
               </div>
               <h2 className="text-4xl md:text-6xl font-serif leading-tight">Private & <br />Secure Entrance</h2>
               <p className="text-[#57534e] text-lg leading-relaxed font-light">
                 Your stay features a private, smart-lock entry system. Enjoy the freedom of keyless access through our meticulously lighted paths and secure gate clusters.
               </p>
               <ul className="space-y-4">
                 {['24/7 Digital Check-in', 'Private Sifely Access', 'Midnight Path Lighting', 'Dual Keypad Security'].map((feat, i) => (
                   <li key={i} className="flex items-center space-x-3 text-sm font-bold uppercase tracking-tighter text-[#1c1917]">
                     <ArrowRight className="w-4 h-4 text-[#8b5e34]" />
                     <span>{feat}</span>
                   </li>
                 ))}
               </ul>
            </div>
            <div className="w-full md:w-1/2">
              <Photo photo={photos.gal8} className="w-full h-[420px] object-cover rounded-3xl shadow-xl" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             {[photos.gal14, photos.gal3, photos.gal4].map((photo, i) => (
               <div key={i} className="aspect-square overflow-hidden rounded-3xl shadow-lg">
                  <Photo photo={photo} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* Amenities Grid */}
      <section id="amenities" className="py-32 px-6 bg-[#fafaf9]">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-serif mb-12 italic text-center">Amenities</h2>
          <Photo photo={photos.gal24} className="w-full h-72 object-cover object-[center_45%] rounded-3xl shadow-lg mb-12" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {amenities.map((item, i) => (
            <div key={i} className="p-12 border border-[#e7e5e4] rounded-[2rem] hover:bg-white hover:shadow-xl transition-all duration-500">
               <div className="w-12 h-12 bg-[#8b5e34]/10 rounded-xl flex items-center justify-center text-[#8b5e34] mb-8">
                  {item.icon}
               </div>
               <h3 className="text-xl font-serif mb-4 italic leading-tight">{item.title}</h3>
               <p className="text-[#78716c] font-light leading-relaxed">{item.desc}</p>
            </div>
          ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-32 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-serif mb-12 italic text-center">FAQ</h2>
          <div className="space-y-10">
            {faqs.map((item) => (
              <div key={item.q}>
                <h3 className="text-2xl font-serif mb-3 italic text-[#1c1917]">{item.q}</h3>
                <p className="text-lg text-[#57534e] font-light leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full gallery */}
      <section id="gallery" className="py-24 px-6 bg-[#fafaf9]">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-serif mb-12 italic">Gallery</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {galleryOrder.map((photo) => (
              <div key={photo.alt} className="aspect-square overflow-hidden rounded-3xl shadow-lg">
                <Photo photo={photo} thumb className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 bg-white border-t border-[#e7e5e4]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-12 md:space-y-0">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-serif font-bold text-[#8b5e34]">HCP</span>
            <span className="text-2xl font-serif font-light tracking-[0.2em] uppercase">Cottage</span>
          </div>

          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a8a29e] mb-2">Designed for Escape</p>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1c1917]">© 2026 HCP Cottage · +1 (678) 753-2688 · info@hcpcottage.com</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
