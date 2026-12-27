"use client"
import { useState, useEffect, useRef, useMemo } from "react"
import { db } from "@/lib/firebase"
import { collection, onSnapshot, query, orderBy, where, doc, Timestamp, limit } from "firebase/firestore"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Coffee, Eye, X, LayoutGrid, Film, ArrowRight, Clock, Phone, ChevronUp } from "lucide-react"

function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    let raf = 0
    let flakes: any[] = []
    const chars = ["❄", "❄️", "✻"]
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener("resize", resize)
    const count = window.innerWidth < 500 ? 22 : 30
    for (let i = 0; i < count; i++) {
      flakes.push({ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight, size: 12 + Math.random() * 14, speed: 0.6 + Math.random() * 1, sway: Math.random() * 1, swaySpeed: 0.01 + Math.random() * 0.01, char: chars[Math.floor(Math.random() * chars.length)], rot: Math.random() * 360, rotSpeed: (Math.random() - 0.5) * 0.5 })
    }
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      flakes.forEach((f) => {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate((f.rot * Math.PI) / 180); ctx.font = `${f.size}px sans-serif`; ctx.globalAlpha = 0.85; ctx.fillText(f.char, 0, 0); ctx.restore()
        f.y += f.speed; f.x += Math.sin(f.y * f.swaySpeed) * f.sway; f.rot += f.rotSpeed
        if (f.y > window.innerHeight + 30) { f.y = -20; f.x = Math.random() * window.innerWidth }
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize) }
  }, [])
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[100]" />
}

function ChristmasWreath({ size = 22 }: { size?: number }) {
  return (
    <span className="relative inline-flex shrink-0 align-[-4px] mx-[1px]" style={{ width: size, height: size }} aria-label="Christmas wreath">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
        <circle cx="50" cy="54" r="34" fill="none" stroke="#14532d" strokeWidth="17" strokeDasharray="7 5" strokeLinecap="round" />
        <circle cx="50" cy="54" r="34" fill="none" stroke="#16a34a" strokeWidth="11" strokeDasharray="5 7" strokeLinecap="round" transform="rotate(20 50 54)" />
        <circle cx="50" cy="54" r="34" fill="none" stroke="#22c55e" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" transform="rotate(45 50 54)" />
        {[[28,32],[72,32],[20,58],[80,58],[36,82],[64,82],[50,20]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="4.5" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
        ))}
        <g transform="translate(50 14)">
          <path d="M0 0 L-18 -9 Q-24 0 -18 9 Z" fill="#dc2626" />
          <path d="M0 0 L18 -9 Q24 0 18 9 Z" fill="#b91c1c" />
          <path d="M-3 4 L-8 18 L-1 15 L3 19 L4 4 Z" fill="#dc2626" />
          <circle cx="0" cy="0" r="5.5" fill="#991b1b" />
        </g>
      </svg>
    </span>
  )
}

// --- LEGAL PAGES FOR ADSENSE - PRIVACY, TERMS, COOKIES, HELP ---
const LEGAL_CONTENT: any = {
  privacy: {
    title: "Privacy Policy Notice",
    body: `Last updated: December 2026\n\nWelcome to Sanel Ug (sanel-ug.online). We respect your privacy.\n\n1. What we collect: When you use Sanel Ug, we may collect your name, phone number, WhatsApp number, and messages you send to sellers. If you create an account, we collect your email or phone.\n\n2. How we use it: To connect buyers and sellers, to show you products near your campus (MUBS, MUK, KYU & more), to improve the site, and to show relevant adverts through Google AdSense.\n\n3. Cookies: We use cookies to remember you, to make the site faster, and for Google AdSense adverts. You can block cookies in your browser settings.\n\n4. Sharing: We do not sell your personal information. Sellers only see what you share with them on WhatsApp.\n\n5. Your choice: You can ask us to delete your account by contacting us on WhatsApp: 0767483636.\n\nContact: Sanel Ug, Kampala, Uganda. WhatsApp: 0767483636 / 0706826774`
  },
  terms: {
    title: "Terms & Conditions",
    body: `Last updated: December 2026\n\n1. Sanel Ug is a campus marketplace for students in Kampala - MUBS, MUK, KYU and more. Sellers post products, buyers contact sellers on WhatsApp.\n\n2. Sellers are responsible for their products, prices, and delivery. Buyers should confirm price and availability on WhatsApp before paying.\n\n3. Sanel Ug is not responsible for deals made outside our platform, or for payments sent directly to a seller.\n\n4. SanelFlix Movies: Movie subscriptions are for personal watching only. 1 minute free per movie. Paid packages give you access for the days you paid for. Do not share your account.\n\n5. We can remove any product or account that is fake, abusive, or breaks the law.\n\n6. We can change these terms at any time. By using sanel-ug.online, you agree to these terms.\n\nContact: WhatsApp 0767483636`
  },
  cookies: {
    title: "Cookie Notice",
    body: `Last updated: December 2026\n\nSanel Ug uses cookies.\n\nWhat are cookies? Small files saved on your phone to make the site work better.\n\nWe use:\n- Necessary cookies: to keep you logged in and make the site load.\n- Preference cookies: to remember your campus and search.\n- Advertising cookies: Google AdSense uses cookies to show you relevant adverts.\n\nBy using sanel-ug.online, you agree to our use of cookies. You can block cookies in your browser settings, but some parts of the site may not work well.\n\nContact: WhatsApp 0767483636`
  },
  help: {
    title: "Help Center / Contact Us",
    body: `Sanel Ug - Campus Marketplace\nKampala, Uganda | MUBS, MUK, KYU & More\nPhone: 0767483636 | WhatsApp: 0706826774\n\nHOW TO BUY:\n1. Find a product you like.\n2. Tap "Chat on WhatsApp".\n3. Talk to seller, agree price and delivery.\n\nHOW TO SELL:\nTap "Sell" button, add your product photos, price and WhatsApp number.\n\nHOW TO WATCH MOVIES (SanelFlix):\n1. Go to Movies.\n2. Sign up with phone/email.\n3. Choose a package, send payment to 0767483636.\n4. Tap "I Have Paid" - Admin will approve you.\n\nNEED HELP? WhatsApp us on 0767483636. We reply within a few hours.`
  }
}

function LegalModal({ type, onClose }: { type: string, onClose: () => void }) {
  const data = LEGAL_CONTENT[type]
  if (!data) return null
  return (
    <div className="fixed inset-0 bg-black/80 z-[99999] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-[480px] w-full max-h-[85vh] overflow-y-auto relative" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center">
          <h2 className="font-black text-[16px] text-black">{data.title}</h2>
          <button onClick={onClose} className="bg-black text-white w-8 h-8 rounded-full flex items-center justify-center"><X size={16} /></button>
        </div>
        <div className="p-5">
          <p className="text-[13px] leading-6 text-gray-700 whitespace-pre-wrap">{data.body}</p>
          <a href="https://wa.me/256767483636?text=Hello%20Sanel%2C%20I%20need%20help" target="_blank" className="w-full mt-5 bg-green-600 text-white py-3 rounded-full font-bold text-center block">Chat on WhatsApp</a>
          <button onClick={onClose} className="w-full mt-2 bg-gray-100 text-black py-3 rounded-full font-bold">Close</button>
        </div>
      </div>
    </div>
  )
}

const CATEGORIES = [
  {name: 'All', icon: '🌐'},{name: 'Phones', icon: '📱'},{name: 'Vehicles', icon: '🚗'},{name: 'Hostels', icon: '🏠'},{name: 'Electronics', icon: '💻'},{name: 'Home, Furniture & Appliances', icon: '🛋️'},{name: 'Health', icon: '💊'},{name: 'Fashion', icon: '👗'},{name: 'Sports, Arts & Outdoor', icon: '⚽'},{name: 'Babies & Kids', icon: '🧸'},{name: 'Animals & Pets', icon: '🐶'},{name: 'Agriculture & Food', icon: '🌾'},{name: 'Commercial Equipment & Tools', icon: '🔧'},{name: 'Repair & Construction', icon: '🔨'},{name: 'Stationery', icon: '📚'},{name: 'Services', icon: '❤️'},{name: 'Jobs', icon: '📢'}
]
const HOME_CATEGORIES = CATEGORIES.filter(c => c.name !== 'All')
const BOTTOM_NAV = [
  { name: 'Home', icon: '🏠', href: '/' },
  { name: 'FAQs', icon: '💬', href: '/chat' },
  { name: 'stress-clinic', icon: '🧠', href: '/games' },
  { name: 'Profile', icon: '👤', href: '/profile' }
]

function getTimeLeft(boosted_until: any) {
  if(!boosted_until) return null
  try {
    const end = boosted_until.toDate ? boosted_until.toDate() : new Date(boosted_until)
    const diff = end.getTime() - new Date().getTime()
    if(diff <= 0) return null
    const totalMins = Math.floor(diff / 60000)
    const days = Math.floor(totalMins / 1440)
    const hours = Math.floor((totalMins % 1440) / 60)
    const mins = totalMins % 60
    if(days > 0) return `${days}d ${hours}h left`
    if(hours > 0) return `${hours}h ${mins}m left`
    return `${mins}m left`
  } catch { return null }
}

function BlackMarketCard({ p, onView, onWhatsApp }: any){
  const priceNum = Number(String(p.price).replace(/,/g,''))
  return (
    <div className="min-w-[155px] max-w-[155px] rounded-[18px] overflow-hidden bg-gradient-to-b from-[#FFB347] to-[#FF6A00] p-[2px] flex-shrink-0">
      <div className="bg-gradient-to-b from-[#FF9E2B] to-[#FF7A00] rounded-[16px] p-2.5 flex flex-col h-full">
        <p className="text-[9px] font-black text-white/90 tracking-widest">SANEL 45K</p>
        <p className="text-[12px] font-black text-white leading-[13px] mt-1 line-clamp-2 h-[26px]">{p.title}</p>
        <div className="mt-1.5 bg-white rounded-full px-2 py-[3px] w-fit flex items-center gap-1"><span className="text-[9px] font-bold text-black">UGX</span><span className="text-[11px] font-black text-black">{priceNum.toLocaleString()}</span></div>
        <div className="mt-2 bg-white rounded-[10px] overflow-hidden h-[90px] relative"><img src={p.images?.[0]} loading="lazy" decoding="async" className="w-full h-full object-cover" /><button onClick={()=>onView(p)} className="absolute top-1 right-1 bg-black/60 text-white w-6 h-6 rounded-full flex items-center justify-center"><Eye size={10}/></button></div>
        <button onClick={()=>onWhatsApp(p)} className="mt-2 bg-black text-white text-[10px] font-bold py-1.5 rounded-full">Shop Now →</button>
      </div>
    </div>
  )
}

function BlackMarketBanner({ products, adminSettings, onView, onWhatsApp, router }: any){
  if(!adminSettings?.showBlackMarket) return null
  if(!products || products.length===0) return null
  const maxPrice = adminSettings.blackMarketMaxPrice || 45000
  return (
    <div className="mx-3 mt-5 rounded-[20px] bg-black p-3 border border-yellow-400/20">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-black text-[14px] text-yellow-400 flex items-center gap-2">{adminSettings.blackMarketTitle || `BLACK MARKET ≤ ${maxPrice.toLocaleString()}`}<span className="bg-yellow-400 text-black text-[8px] px-2 py-0.5 rounded-full">HOT</span></h2>
        <Link href="/black-market" className="bg-yellow-400 text-black text-[10px] font-black px-3 py-1.5 rounded-full flex items-center gap-1">View All <ArrowRight size={12}/></Link>
      </div>
      <div className="flex gap-2.5 overflow-x-auto scrollbar-hide">
        {products.slice(0,10).map((p:any)=><BlackMarketCard key={p.id} p={p} onView={onView} onWhatsApp={onWhatsApp} />)}
        <Link href="/black-market" className="min-w-[130px] bg-gradient-to-br from-zinc-800 to-black border border-dashed border-yellow-400/50 rounded-[18px] flex flex-col items-center justify-center gap-2"><span className="w-10 h-10 bg-yellow-400 text-black rounded-full flex items-center justify-center"><ArrowRight size={16}/></span><p className="font-black text-[11px] text-yellow-400">See All</p><p className="text-[9px] text-white/60">{products.length} items</p></Link>
      </div>
    </div>
  )
}

function PriceFilterCards({ selectedMax, setSelectedMax, counts }: any) {
  const prices = [50000, 100000, 150000, 200000, 300000, 500000, 750000, 1000000]
  return (
    <div className="px-3 mt-4">
      <h2 className="font-black text-[16px] mb-2.5 text-black px-1">Shop by Price - From 50K to 1M</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
        <button onClick={() => setSelectedMax(null)} className={`min-w-[170px] max-w-[170px] rounded-xl p-3.5 flex items-center gap-3 flex-shrink-0 shadow-sm text-left border ${selectedMax === null ? 'bg-black text-white border-black' : 'bg-[#FFF7ED] text-black border-gray-100'}`}><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[26px] border shrink-0">🌍</div><div><p className="font-bold text-[13px]">All Prices</p><p className="text-[12px] opacity-70">Show everything</p></div></button>
        {prices.map((price) => {
          const isActive = selectedMax === price
          return (<button key={price} onClick={() => setSelectedMax(isActive ? null : price)} className={`min-w-[180px] max-w-[180px] rounded-xl p-3.5 flex items-center gap-3 flex-shrink-0 shadow-sm text-left border ${isActive ? 'bg-black text-white border-black' : 'bg-[#FFF7ED] text-black border-gray-100'}`}><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[14px] font-black text-[#8B4513] border shrink-0">S</div><div><p className="font-bold text-[13px]">Under {price.toLocaleString()}</p><p className="text-[12px] opacity-70">{counts?.[price] ?? 0} items • Tap to view</p></div></button>)
        })}
      </div>
      {selectedMax && (<div className="flex items-center gap-2 mt-1"><span className="bg-black text-white text-[11px] px-3 py-1.5 rounded-full font-bold">Showing under {selectedMax.toLocaleString()} UGX • {counts?.[selectedMax] ?? 0} items</span><button onClick={() => setSelectedMax(null)} className="bg-gray-100 text-black text-[11px] px-3 py-1.5 rounded-full font-bold">Clear ✕</button></div>)}
    </div>
  )
}

function TrendingSection({ products, onView, onWhatsApp }: any) {
  const [tick, setTick] = useState(0)
  useEffect(() => { const t = setInterval(()=>setTick(x=>x+1), 60000); return ()=>clearInterval(t)}, [])
  const activeTrending = useMemo(() => {
    if (!products) return []
    const now = new Date()
    return products.filter((p: any) => { if(!p.boosted_until) return false; try { const end = p.boosted_until.toDate ? p.boosted_until.toDate() : new Date(p.boosted_until); return end > now } catch { return false } }).sort((a: any, b: any) => { const durA = a.boostDurationDays || a.boost_duration_days || 1; const durB = b.boostDurationDays || b.boost_duration_days || 1; if(durB !== durA) return durB - durA; const at = a.boosted_at?.toDate ? a.boosted_at.toDate() : new Date(a.boosted_at || 0); const bt = b.boosted_at?.toDate ? b.boosted_at.toDate() : new Date(b.boosted_at || 0); return bt.getTime() - at.getTime() })
  }, [products, tick])
  if (!activeTrending || activeTrending.length === 0) return null;
  return (
    <div className="px-3 mt-3"><div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex justify-between items-center px-3 py-2.5 bg-[#FFF7ED] border-b border-gray-100"><h2 className="font-black text-[15px] flex items-center gap-2 text-black">🔥 TRENDING <span className="bg-red-600 text-white text-[8px] px-2 py-0.5 rounded-full font-black">HOT</span></h2><span className="bg-black text-white text-[7px] px-2 py-0.5 rounded-full font-bold">SPONSORED • {activeTrending.length} SLOTS</span></div>
      <div className="flex gap-2.5 overflow-x-auto p-2.5 scrollbar-hide">
        {activeTrending.map((p: any) => { const timeLeft = getTimeLeft(p.boosted_until); const dur = p.boostDurationDays || p.boost_duration_days || 1; const pkgLabel = dur === 14 ? '14D KING' : dur === 7 ? '7D' : dur === 3 ? '3D' : '24H'; return (
          <div key={p.id} className="min-w-[145px] max-w-[145px] bg-white border border-gray-100 rounded-lg overflow-hidden flex-shrink-0">
            <div className="relative"><img src={p.images?.[0]} loading="lazy" decoding="async" className="w-full h-32 object-cover" /><span className="absolute top-1.5 left-1.5 bg-yellow-400 text-black text-[7px] font-black px-2 py-0.5 rounded-full">{pkgLabel} BOOSTED</span><button onClick={() => onView(p)} className="absolute top-1.5 right-1.5 bg-black/60 text-white w-6 h-6 rounded-full flex items-center justify-center"><Eye size={10} /></button>{p.images?.length > 1 && <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">+{p.images.length}</span>}</div>
            <div className="p-2"><p className="font-bold text-[11px] text-black line-clamp-2 min-h-[28px]">{p.title}</p><p className="font-black text-[13px] mt-1" style={{color: '#B45309'}}>{p.price} UGX</p>{timeLeft && <p className="text-[9px] mt-1 font-bold flex items-center gap-1 text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full w-fit"><Clock size={10}/> {timeLeft}</p>}<button onClick={() => onWhatsApp(p)} className="w-full mt-1.5 bg-green-500 text-white text-[10px] py-1.5 rounded-md font-bold">WhatsApp</button></div>
          </div>) })}
      </div>
    </div></div>
  )
}

function SanelBestPicksSection() {
  const [showCall, setShowCall] = useState(false)
  const CALL_NUMBER = "0767483636"
  const CALL_TEL = "+256767483636"
  const copyNumber = () => { navigator.clipboard.writeText(CALL_NUMBER); alert("Number copied: " + CALL_NUMBER) }
  return (<>
    <div className="px-3 mt-4"><h2 className="font-black text-[16px] mb-2.5 text-black px-1">Unlock big savings on our best picks</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
        <button onClick={() => setShowCall(true)} className="min-w-[260px] max-w-[260px] bg-[#FFF7ED] border border-gray-100 rounded-xl p-3.5 flex items-center gap-3 flex-shrink-0 shadow-sm text-left"><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[26px] border">🌍</div><div><p className="font-bold text-[13px] text-black">Call To Order</p><p className="text-[12px] text-gray-600 truncate">Tap to see number</p><p className="text-[11px] text-gray-500">{CALL_NUMBER}</p></div></button>
        <a href="https://wa.me/256775760430" className="min-w-[260px] max-w-[260px] bg-[#F0F9FF] border border-gray-100 rounded-xl p-3.5 flex items-center gap-3 flex-shrink-0 shadow-sm"><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[26px] border">🛵</div><div><p className="font-bold text-[13px] text-black">Campus Delivery</p><p className="text-[12px] text-gray-600">Fast Delivery</p></div></a>
        <Link href="/sell" className="min-w-[260px] max-w-[260px] bg-[#F0FDF4] border rounded-xl p-3.5 flex items-center gap-3 flex-shrink-0"><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[26px]">💰</div><div><p className="font-bold text-[13px] text-black">Sell On Sanel</p></div></Link>
        <Link href="/support" className="min-w-[260px] max-w-[260px] bg-[#FEF3F2] border rounded-xl p-3.5 flex items-center gap-3 flex-shrink-0"><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[26px]">💬</div><div><p className="font-bold text-[13px] text-black">Sanel Support</p></div></Link>
      </div>
    </div>
    {showCall && (<div className="fixed inset-0 bg-black/70 z-[9999] flex items-center justify-center p-4" onClick={() => setShowCall(false)}><div className="bg-white rounded-2xl p-5 w-full max-w-[340px]" onClick={e=>e.stopPropagation()}><div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mx-auto"><Phone className="text-orange-600"/></div><h3 className="font-black text-[18px] text-black text-center mt-3">Call Sanel Ug</h3><p className="text-center text-[28px] font-black text-black mt-2 tracking-wide">{CALL_NUMBER}</p><div className="mt-5 flex flex-col gap-2"><a href={`tel:${CALL_TEL}`} className="w-full bg-black text-white py-3.5 rounded-full font-bold text-center">📞 Call Now</a><button onClick={copyNumber} className="w-full bg-[#FFF7ED] border text-black py-3 rounded-full font-bold">Copy Number</button><button onClick={() => setShowCall(false)} className="w-full bg-gray-100 text-black py-3 rounded-full font-bold">Close</button></div></div></div>)}
  </>)
}

function BlueTick(){
  return (<svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0"><path fill="#1D9BF0" d="M12 0C10.7 0 9.7.8 9.1 1.9 8 1.5 6.6 1.9 5.7 2.8 4.8 3.7 4.4 5.1 4.8 6.2 3.7 6.8 3 8.1 3 9.5c0 1.4.7 2.7 1.8 3.3-.4 1.1 0 2.5.9 3.4.9.9 2.3 1.3 3.4.9.6 1.1 1.9 1.8 3.3 1.8s2.7-.7 3.3-1.8c1.1.4 2.5 0 3.4-.9.9-.9 1.3-2.3.9-3.4 1.1-.6 1.8-1.9 1.8-3.3s-.7-2.7-1.8-3.3c.4-1.1 0-2.5-.9-3.4-.9-.9-2.3-1.3-3.4-.9C14.3.8 13.3 0 12 0z"/><path fill="white" d="M10.6 15.5l-3.2-3.2 1.4-1.4 1.8 1.8 4.2-4.2 1.4 1.4-5.6 5.6z"/></svg>)
}

function CategoryRow({ title, icon, products, onView, onWhatsApp, onSeeAll, shops }: any) {
  if (!products || products.length === 0) return null
  return (
    <div className="mt-5">
      <div className="px-3 flex justify-between items-center mb-2.5"><h2 className="font-black text-[15px] flex items-center gap-2 text-black"><span>{icon}</span> {title} <span className="bg-orange-100 text-orange-800 text-[10px] px-2 py-0.5 rounded-full">{products.length}</span></h2><button onClick={onSeeAll} className="text-[12px] font-bold px-3 py-1 rounded-full bg-black text-white flex items-center gap-1">See All <ArrowRight size={12}/></button></div>
      {shops && shops.length>0 && (
        <div className="mx-3 mb-3 bg-white border border-yellow-400 rounded-[20px] p-3 shadow-sm">
          <div className="flex items-center justify-between mb-3"><p className="font-black text-[11px] tracking-widest text-black flex items-center gap-1.5">🏪 OFFICIAL SHOPS IN {title.toUpperCase()} • VERIFIED & PINNED TOP</p><span className="bg-[#FFD60A] text-black text-[10px] font-black px-2.5 py-0.5 rounded-full">{shops.length}</span></div>
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
            {shops.map((shop:any)=>{ const logo = shop.logo || shop.profilePicture || shop.shopLogo || ""; return (
              <Link key={shop.id} href={`/shop/${shop.id}`} className="min-w-[235px] max-w-[235px] bg-white border border-black/10 rounded-[20px] p-4 flex-shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-md transition">
                <div className="flex gap-3 items-start"><div className="relative shrink-0">{logo ? <img src={logo} loading="lazy" decoding="async" className="w-[52px] h-[52px] rounded-full object-cover border border-black/10" alt={shop.shopName} /> : <div className="w-[52px] h-[52px] rounded-full bg-black text-[#FFD60A] flex items-center justify-center font-black text-[20px]">{shop.shopName?.[0]?.toUpperCase()}</div>}<span className="absolute -bottom-1 -right-1 w-[18px] h-[18px] bg-white rounded-full flex items-center justify-center border border-black/10"><span className="w-[14px] h-[14px] bg-[#1D9BF0] rounded-full flex items-center justify-center text-white text-[8px]">✓</span></span></div>
                <div className="flex-1 min-w-0"><p className="font-black text-[16px] text-black flex items-center gap-1 leading-tight"><span className="truncate text-black">{shop.shopName}</span><BlueTick /></p><span className="mt-1.5 inline-block bg-[#FFD60A] text-black text-[10px] font-black px-2.5 py-0.5 rounded-full">VERIFIED</span></div></div>
                <div className="flex gap-1.5 mt-3.5">{shop.categories?.slice(0,2).map((c:string)=>(<span key={c} className="bg-[#FFF8E1] border border-black/5 text-black text-[11px] px-2.5 py-1 rounded-full font-bold">{c.slice(0,14)}</span>))}</div>
                <div className="mt-4 w-full bg-black text-white text-center py-2.5 rounded-full text-[13px] font-black">Visit Official Shop →</div>
              </Link>) })}
          </div>
        </div>
      )}
      <div className="px-3 flex gap-3 overflow-x-auto scrollbar-hide">
        {products.slice(0,3).map((p: any) => (
          <div key={p.id} className="min-w-[168px] max-w-[168px] bg-white rounded-[20px] overflow-hidden border border-[#E8DCC8] shadow-[0_8px_24px_rgba(0,0,0,0.06)] flex-shrink-0">
            <div className="relative w-full h-40 bg-[#FDF8F3]"><img src={p.images?.[0]} loading="lazy" decoding="async" className="w-full h-40 object-cover" /><button onClick={() => onView(p)} className="absolute top-2 right-2 bg-black/60 text-white w-7 h-7 rounded-full flex items-center justify-center"><Eye size={12} /></button>{p.images?.length > 1 && <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">+{p.images.length} pics</span>}{p.is_boosted && <span className="absolute top-2 left-2 bg-yellow-400 text-black text-[8px] font-bold px-2 py-0.5 rounded-full">BOOSTED</span>}</div>
            <div className="p-3"><p className="text-[10px] bg-[#F5EBDD] text-[#8B5E2E] w-fit px-2.5 py-1 rounded-full mb-1.5 font-bold tracking-wide">{p.category}</p><p className="font-serif font-bold text-[13px] line-clamp-2 min-h-[34px] text-[#1A1A1A] leading-snug">{p.title}</p><p className="font-serif font-bold text-[14px] mt-1.5 tracking-wide" style={{color: '#9A6B2E'}}>{p.price} UGX</p><button onClick={() => onWhatsApp(p)} className="w-full mt-2.5 bg-[#075E54] text-white text-[11px] py-2.5 rounded-[12px] font-bold border border-[#C9A86A] flex items-center justify-center gap-1.5">💬 Chat on WhatsApp</button></div>
          </div>
        ))}
        <button onClick={onSeeAll} className="min-w-[110px] bg-white border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 flex-shrink-0"><span className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center"><ArrowRight size={16}/></span><p className="font-bold text-[12px] text-black">See All</p><p className="text-[10px] text-gray-500">{products.length} items</p></button>
      </div>
    </div>
  )
}

function PromoStrip({ catName, catIndex, setCategory, router }: any) {
  const promos = [
    { text: `🛵 Delivery on ${catName} `, btn: "Order Now", type: "order", bg: "bg-black" },
    { text: `💰 Sell on Sanel & Get Paid in 10 Mins`, btn: "Sell Now", type: "sell", bg: "bg-[#8B4513]" },
    { text: `🎓 Best Deals in ${catName} - Up to 40% OFF`, btn: "Shop Now", type: "shop", bg: "bg-gradient-to-r from-orange-600 to-black" },
  ]
  const promo = promos[catIndex % promos.length]
  const handleClick = () => { if(promo.type === "sell") router.push('/sell'); else if(promo.type === "shop") { setCategory(catName); window.scrollTo({top:0, behavior:'smooth'}) } else { window.open(`https://wa.me/256775760430?text=Hello%20Sanel!%20I%20need%20delivery%20for%20${catName}`, '_blank') } }
  return (<button onClick={handleClick} className={`mx-3 mt-5 rounded-xl p-3 flex justify-between items-center w-[calc(100%-24px)] active:scale-[0.98] transition ${promo.bg}`}><p className="text-white font-bold text-[12px] text-left">{promo.text}</p><span className="bg-white text-black text-[10px] font-black px-3 py-1.5 rounded-full ml-2 flex-shrink-0">{promo.btn}</span></button>)
}

function FooterSanel({ onOpenLegal }: { onOpenLegal: (type: string) => void }) {
  return (
    <div className="mt-8 bg-[#2B2B2B] text-white">
      <button onClick={() => window.scrollTo({top:0, behavior:'smooth'})} className="w-full bg-[#3A3A3A] py-4 flex flex-col items-center gap-1 text-[11px] font-bold tracking-widest"><ChevronUp size={18}/> BACK TO TOP</button>
      <div className="px-4 py-6">
        <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center font-bold text-[10px] tracking-widest text-gray-200 text-center">
          <button onClick={() => onOpenLegal('help')}>HELP CENTER</button>
          <button onClick={() => onOpenLegal('help')}>CONTACT US</button>
          <button onClick={() => onOpenLegal('terms')}>TERMS & CONDITIONS</button>
          <button onClick={() => onOpenLegal('privacy')}>PRIVACY POLICY NOTICE</button>
          <button onClick={() => onOpenLegal('cookies')}>COOKIE NOTICE</button>
        </div>
        <div className="mt-6 border-t border-[#444] pt-4 text-center"><p className="font-bold text-[12px]">CONTACT US</p><div className="mt-2 text-[11px] text-gray-300 leading-6"><p>Sanel Ug - Campus Marketplace</p><p>Kampala, Uganda | MUBS, MUK, KYU & More</p><p className="text-white mt-1">📞 0767483636 | WhatsApp: 0706826774</p></div></div>
        <div className="mt-5 border-t border-[#444] pt-3 text-center text-[10px] text-gray-400">All Rights Reserved © {new Date().getFullYear()} Sanel Ug</div>
      </div>
    </div>
  )
}

function ProductViewModal({ product, onClose, onWhatsApp }: any) {
  const [activeImg, setActiveImg] = useState(product.images?.[0])
  const router = useRouter()
  useEffect(() => { setActiveImg(product.images?.[0]) }, [product])
  const timeLeft = getTimeLeft(product.boosted_until)
  return (
    <div className="fixed inset-0 bg-black/80 z-[9999] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-[420px] w-full max-h-[90vh] overflow-y-auto relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 bg-black text-white w-8 h-8 rounded-full flex items-center justify-center z-20"><X size={16} /></button>
        <div className="relative bg-gray-100"><img src={activeImg} className="w-full h-80 object-contain bg-gray-100" /><div className="absolute bottom-2 left-2 bg-black/70 text-white text-[11px] px-3 py-1 rounded-full font-bold">{product.images?.findIndex((i:string)=>i===activeImg)+1} / {product.images?.length} pics</div>{timeLeft && <div className="absolute bottom-2 right-2 bg-red-600 text-white text-[11px] px-3 py-1 rounded-full font-bold flex items-center gap-1"><Clock size={12}/>{timeLeft}</div>}</div>
        {product.images?.length > 1 && <div className="flex gap-2 p-2 overflow-x-auto bg-white">{product.images.map((img: string, idx: number) => (<button key={idx} onClick={() => setActiveImg(img)} className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${activeImg === img ? 'border-orange-600' : 'border-transparent opacity-70'}`}><img src={img} loading="lazy" decoding="async" className="w-full h-full object-cover" /></button>))}</div>}
        <div className="p-4">
          <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-md font-bold">{product.category} • {product.images?.length} pics {product.is_boosted ? `• ${timeLeft}` : ''}</span>
          <h2 className="font-bold text-xl mt-2 text-black">{product.title}</h2>
          <p className="font-bold text-2xl mt-1" style={{color: '#B45309'}}>{product.price} UGX</p>
          <p className="text-sm text-gray-600 mt-3 whitespace-pre-wrap">{product.description || "No description"}</p>
          <div className="mt-5 flex flex-col gap-2">
            <button onClick={() => onWhatsApp(product)} className="w-full bg-green-600 text-white py-3.5 rounded-full font-bold">📞 WhatsApp Seller</button>
            <button onClick={() => { onClose(); router.push(`/product/${product.id}`); }} className="w-full bg-black text-white py-3.5 rounded-full font-bold">View Full Details →</button>
            <button onClick={onClose} className="w-full bg-gray-100 text-black py-3 rounded-full font-bold text-sm">Close</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([])
  const [boostedProducts, setBoostedProducts] = useState<any[]>([])
  const [banners, setBanners] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [viewProduct, setViewProduct] = useState<any>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [currentBanner, setCurrentBanner] = useState(0)
  const [adminSettings, setAdminSettings] = useState<any>({ showBlackMarket: true, blackMarketMaxPrice: 45000, blackMarketTitle: "BLACK MARKET - Everything ≤ 45K" })
  const [shops, setShops] = useState<any[]>([])
  const [selectedMaxPrice, setSelectedMaxPrice] = useState<number | null>(null)
  const [legalType, setLegalType] = useState<string | null>(null)
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { const q = query(collection(db, 'banners'), orderBy("createdAt", "desc"), limit(5)); const unsub = onSnapshot(q, (snap) => setBanners(snap.docs.map(d => ({id: d.id, ...d.data()})))); return () => unsub()}, [])
  useEffect(() => { const el = scrollRef.current; if (!el || banners.length <= 1) return; const handleScroll = () => setCurrentBanner(Math.round(el.scrollLeft / el.clientWidth)); el.addEventListener('scroll', handleScroll); let i = 0; const timer = setInterval(() => { i = (i + 1) % banners.length; if(el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" }); }, 3500); return () => { clearInterval(timer); el.removeEventListener('scroll', handleScroll); }}, [banners.length]);
  useEffect(() => { const q = query(collection(db, 'products'), orderBy("createdAt", "desc"), limit(60)); const unsub = onSnapshot(q, (snap) => { setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() }))); setLoading(false) }); return () => unsub()}, [])
  useEffect(() => { const q = query(collection(db, 'products'), where("is_boosted", "==", true), limit(20)); const unsub = onSnapshot(q, (snap) => { const now = new Date(); const boosted = snap.docs.map(d => ({ id: d.id, ...d.data() } as any)).filter((p: any) => p.boosted_until && p.boosted_until.toDate() > now).sort((a: any, b: any) => b.boosted_at.toDate() - a.boosted_at.toDate()).slice(0, 20); setBoostedProducts(boosted)}); return () => unsub()}, [])
  useEffect(()=>{ const unsub = onSnapshot(doc(db, "admin_settings", "homepage"), (snap)=>{ if(snap.exists()) setAdminSettings((prev:any)=>({...prev, ...snap.data()})) }); return ()=>unsub() }, [])
  useEffect(()=>{ const q = query(collection(db, 'shops'), where('is_active','==',true), limit(30)); const unsub = onSnapshot(q, (snap)=>{ const now = Timestamp.now(); const all = snap.docs.map(d=>({id:d.id, ...d.data()} as any)); const valid = all.filter((s:any)=>!s.paid_until || s.paid_until.seconds > now.seconds); setShops(valid) }); return ()=>unsub() }, [])

  const isUnderPrice = (p:any, max:number | null) => { if(!max) return true; const num = Number(String(p.price).replace(/,/g,'')); return !isNaN(num) && num <= max }
  const priceCounts = useMemo(() => { const prices = [50000, 100000, 150000, 200000, 300000, 500000, 750000, 1000000]; const out:any = {}; prices.forEach(max => { out[max] = products.filter(p => isUnderPrice(p, max)).length }); return out }, [products])
  const filteredProducts = useMemo(() => products.filter(p => { const matchCategory = selectedCategory === 'All' || p.category === selectedCategory; const matchSearch = p.title?.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase()); return matchCategory && matchSearch && isUnderPrice(p, selectedMaxPrice) }), [products, selectedCategory, search, selectedMaxPrice])
  const filteredBoosted = useMemo(() => boostedProducts.filter(p => isUnderPrice(p, selectedMaxPrice)), [boostedProducts, selectedMaxPrice])
  const blackMarketProducts = useMemo(()=>{ const max = adminSettings.blackMarketMaxPrice || 45000; return products.filter((p:any)=>{ const num = Number(String(p.price).replace(/,/g,'')); return !isNaN(num) && num > 0 && num <= max && isUnderPrice(p, selectedMaxPrice) }).sort((a:any,b:any)=> Number(String(a.price).replace(/,/g,'')) - Number(String(b.price).replace(/,/g,''))) }, [products, adminSettings.blackMarketMaxPrice, selectedMaxPrice])
  const getProductsByCat = (catName: string) => products.filter(p => p.category === catName && p.title?.toLowerCase().includes(search.toLowerCase()) && isUnderPrice(p, selectedMaxPrice))
  const getShopsByCat = (catName: string) => shops.filter((s:any)=> s.categories?.includes(catName))
  const handleWhatsApp = (product: any) => { let phone = product.whatsapp || product.whatsApp || product.WhatsApp; if(!phone) return alert("Seller did not add WhatsApp number"); let cleanPhone = phone.toString().replace(/\D/g, ''); if(cleanPhone.startsWith('0')) cleanPhone = '256' + cleanPhone.substring(1); else if(!cleanPhone.startsWith('256')) cleanPhone = '256' + cleanPhone; const imageUrl = product.images?.[0] || ''; const message = `Hello! 👋\n\nI'm interested in this from *SANEL* 🛒\n\n📦 *${product.title}*\n💰 Price: ${product.price} UGX\n📂 Category: ${product.category}\n🖼️ Image: ${imageUrl}\n\nIs it still available?\n\nFrom sanel-ug.online`; window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank') }

  return (
    <div className="min-h-screen bg-[#FDF8F3] relative">
      <Snowfall />
      <div className="bg-white sticky top-0 z-20 shadow-sm"><div className="max-w-[1280px] mx-auto w-full">
        <div className="p-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button onClick={() => setShowMenu(true)} className="bg-black text-white w-9 h-9 rounded-full flex items-center justify-center shadow-md"><LayoutGrid size={18} /></button>
            <span className="font-bold text-lg flex items-center" style={{color: '#8B4513'}}>S<ChristmasWreath size={22} />nel&nbsp;Ug</span>
            <Link href="/about" className="text-xs text-gray-500 ml-1">About</Link>
          </div>
          <div className="flex gap-1.5 text-xs items-center">{selectedCategory!=='All' && <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-[10px] font-bold">{selectedCategory}</span>}<Link href="/support" className="bg-black text-white px-2 py-1 rounded-md">Support</Link><select className="bg-black text-white px-2 py-1 rounded-md"><option>MUBS</option></select></div>
        </div>
        <div className="px-3 pb-3"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="w-full bg-[#1a1a1a] text-white rounded-lg p-3 text-sm placeholder:text-gray-400" /></div>
      </div></div>

      <div className="max-w-[1280px] mx-auto w-full">
        {showMenu && (<div className="fixed inset-0 bg-black/60 z-[999] flex"><div className="bg-white w-[85%] max-w-[330px] h-full overflow-y-auto"><div className="p-4 flex justify-between items-center border-b sticky top-0 bg-white z-10"><span className="font-black text-[16px] flex items-center">S<ChristmasWreath size={20} />nel Menu</span><button onClick={() => setShowMenu(false)} className="bg-black text-white w-8 h-8 rounded-full flex items-center justify-center"><X size={16}/></button></div><div className="p-3"><p className="text-[10px] font-bold text-gray-400 tracking-widest mb-2">NAVIGATION</p><div className="grid grid-cols-2 gap-2">{BOTTOM_NAV.map(n => (<button key={n.name} onClick={() => { router.push(n.href); setShowMenu(false) }} className="bg-[#FDF8F3] border rounded-xl p-3 flex items-center gap-2 font-bold text-[12px] text-black"><span className="text-[18px]">{n.icon}</span>{n.name}</button>))}<Link href="/sell" onClick={() => setShowMenu(false)} className="bg-black text-white rounded-xl p-3 flex items-center gap-2 font-bold text-[12px]"><span>💰</span>Sell</Link><Link href="/movies" onClick={() => setShowMenu(false)} className="bg-gray-900 text-white rounded-xl p-3 flex items-center gap-2 font-bold text-[12px]"><span>🎬</span>Movies</Link></div></div><div className="p-3 border-t mt-2"><p className="text-[10px] font-bold text-gray-400 tracking-widest mb-2">ALL CATEGORIES</p><div className="grid grid-cols-3 gap-2">{CATEGORIES.map(cat => (<button key={cat.name} onClick={() => { setSelectedCategory(cat.name); setShowMenu(false) }} className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-bold ${selectedCategory===cat.name?'bg-orange-600 text-white':'bg-white border shadow-sm text-gray-700'}`}><span className="text-xl">{cat.icon}</span><span className="text-[10px] text-center leading-tight">{cat.name}</span></button>))}</div></div></div><div className="flex-1" onClick={() => setShowMenu(false)}></div></div>)}

        <div className="px-3 pt-2">{banners.length > 0 && <><div ref={scrollRef} className="flex overflow-x-auto scroll-smooth rounded-2xl snap-x snap-mandatory scrollbar-hide">{banners.map((b) => (<Link key={b.id} href={b.link || "/"} className="w-full flex-shrink-0 snap-center"><img src={b.imageUrl} loading="lazy" decoding="async" alt="banner" className="w-full h-44 object-cover rounded-2xl"/></Link>))}</div><div className="flex justify-center gap-1.5 mt-2">{banners.map((_, idx) => (<button key={idx} onClick={() => { setCurrentBanner(idx); scrollRef.current?.scrollTo({ left: idx * scrollRef.current.clientWidth, behavior: "smooth" }); }} className={`h-1.5 rounded-full ${currentBanner === idx ? 'bg-orange-600 w-6' : 'bg-gray-300 w-1.5'}`} />))}</div></>}</div>

        <PriceFilterCards selectedMax={selectedMaxPrice} setSelectedMax={setSelectedMaxPrice} counts={priceCounts} />
        <TrendingSection products={filteredBoosted} onView={setViewProduct} onWhatsApp={handleWhatsApp} />
        <SanelBestPicksSection />

        <div className="p-3 pb-0"><h2 className="font-black text-[18px] text-black">{selectedCategory === 'All' ? 'Shop by Category' : `${selectedCategory} (${filteredProducts.length})`}{selectedCategory !== 'All' && <button onClick={() => setSelectedCategory('All')} className="ml-3 bg-black text-white text-[11px] px-3 py-1 rounded-full">Back</button>}</h2></div>

        {loading ? <p className="p-3">Loading...</p> : selectedCategory === 'All' ? (<>{HOME_CATEGORIES.map((cat, idx) => { const catProducts = getProductsByCat(cat.name); if(catProducts.length === 0) return null; const catShops = getShopsByCat(cat.name); return (<div key={cat.name}><CategoryRow title={cat.name} icon={cat.icon} products={catProducts} shops={catShops} onView={setViewProduct} onWhatsApp={handleWhatsApp} onSeeAll={() => { setSelectedCategory(cat.name); window.scrollTo({top: 0, behavior: 'smooth'}) }} /><PromoStrip catName={cat.name} catIndex={idx} setCategory={setSelectedCategory} router={router} />{idx === 1 && <BlackMarketBanner products={blackMarketProducts} adminSettings={adminSettings} onView={setViewProduct} onWhatsApp={handleWhatsApp} router={router} />}</div>) })}</>) : (<><div className="p-3"><div className="grid grid-cols-2 gap-3">{filteredProducts.map(p => (<div key={p.id} className="bg-white rounded-lg shadow-sm overflow-hidden border"><div className="relative w-full h-40 bg-gray-100"><img src={p.images?.[0]} loading="lazy" decoding="async" className="w-full h-40 object-cover" /><button onClick={() => setViewProduct(p)} className="absolute top-2 right-2 bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center"><Eye size={14} /></button>{p.images?.length > 1 && <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">+{p.images.length} pics</span>}</div><div className="p-2"><p className="text-[10px] bg-orange-100 text-orange-800 w-fit px-2 py-0.5 rounded-md mb-1 font-bold">{p.category}</p><p className="font-bold text-[14px] line-clamp-2 text-black">{p.title}</p><p className="font-black text-[15px] mt-1" style={{color: '#B45309'}}>{p.price} UGX</p><button onClick={() => handleWhatsApp(p)} className="w-full mt-2 bg-green-500 text-white text-sm py-2.5 rounded-md font-bold">WhatsApp</button></div></div>))}</div></div></>)}

        {selectedMaxPrice && filteredProducts.length === 0 && !loading && (<div className="mx-3 mt-5 bg-white border rounded-xl p-4 text-center"><p className="font-black text-[15px]">No items under {selectedMaxPrice.toLocaleString()} UGX yet</p><p className="text-[12px] text-gray-500 mt-1">Try a higher price or clear the filter.</p><button onClick={() => setSelectedMaxPrice(null)} className="mt-3 bg-black text-white px-4 py-2 rounded-full text-[12px] font-bold">Show All Prices</button></div>)}

        {viewProduct && <ProductViewModal product={viewProduct} onClose={() => setViewProduct(null)} onWhatsApp={handleWhatsApp} />}
        {legalType && <LegalModal type={legalType} onClose={() => setLegalType(null)} />}
      </div>

      <div className="fixed bottom-6 left-4 z-40 w-[88px] h-[88px] animate-[sanelWiggle_2.5s_ease-in-out_infinite]">
        <Link href="/movies" className="w-full h-full bg-black rounded-full shadow-2xl border-2 border-white flex items-center justify-center relative overflow-hidden">
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-[spin_6s_linear_infinite]"><defs><path id="movieCircleText" d="M 50,50 m -30,0 a 30,30 0 1,1 60,0 a 30,30 0 1,1 -60,0" /></defs><text fill="white" fontSize="7" fontWeight="800" letterSpacing="0.4"><textPath href="#movieCircleText">Sanelfix movies available • Sanelfix movies available •</textPath></text></svg>
          <div className="w-[36px] h-[36px] bg-white rounded-full flex items-center justify-center relative z-10"><Film size={16} className="text-black" /></div>
        </Link>
      </div>

      <button onClick={() => router.push('/sell')} className="fixed bottom-6 right-4 z-40 w-[88px] h-[88px] bg-white rounded-full shadow-2xl border-[2px] border-black flex items-center justify-center overflow-hidden animate-[spin_8s_linear_infinite]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full"><defs><path id="sanelFinalPath" d="M 50,50 m -30,0 a 30,30 0 1,1 60,0 a 30,30 0 1,1 -60,0" /></defs><text fill="black" fontSize="7" fontWeight="900" letterSpacing="0.5"><textPath href="#sanelFinalPath">Start ur online shop with us • Start ur online •</textPath></text></svg>
        <img src="/icon.png" alt="S" className="w-7 h-7 object-contain relative z-10" />
      </button>

      <style>{`@keyframes sanelWiggle {0%, 100% { transform: translateY(0) rotate(0deg); }15% { transform: translateY(-6px) rotate(-4deg); }30% { transform: translateY(0px) rotate(4deg); }45% { transform: translateY(-4px) rotate(-2deg); }60% { transform: translateY(0px) rotate(2deg); }75% { transform: translateY(-2px) rotate(0deg); }}`}</style>
      <FooterSanel onOpenLegal={setLegalType} />
    </div>
  )
}