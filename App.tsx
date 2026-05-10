/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Coordinates, CalculationMethod, PrayerTimes, SunnahTimes } from 'adhan';
import { format, subMinutes } from 'date-fns';
import { Moon, Sun, MapPin, Compass, BookOpen, Clock, ChevronLeft, ChevronRight, RefreshCw, Bell, BellOff, Heart, Settings, Volume2, VolumeX, Smartphone, Book, Search, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatHijriDate, PRAYER_NAMES } from './lib/utils';
import { PrayerTimesData, LocationData, Zikr, Dua, Surah, SurahDetail, Hadith } from './types';

const INITIAL_AZKAR: Zikr[] = [
// ... (rest of imports and constants)
  { id: 1, text: "سُبْحَانَ اللهِ", count: 0, category: "تسبيح" },
  { id: 2, text: "الْحَمْدُ للهِ", count: 0, category: "تسبيح" },
  { id: 3, text: "اللهُ أَكْبَرُ", count: 0, category: "تسبيح" },
  { id: 4, text: "أَسْتَغْفِرُ اللهَ", count: 0, category: "استغفار" },
  { id: 5, text: "لا إله إلا الله", count: 0, category: "توحيد" },
];

const INITIAL_DUAS: Dua[] = [
  { id: 1, category: "الصباح", text: "أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.", reference: "مسلم" },
  { id: 2, category: "الصباح", text: "اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور.", reference: "الترمذي" },
  { id: 3, category: "المساء", text: "أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.", reference: "مسلم" },
  { id: 4, category: "المساء", text: "اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير.", reference: "الترمذي" },
  { id: 5, category: "السفر", text: "سبحان الذي سخر لنا هذا وما كنا له مقرنين، وإنا إلى ربنا لمنقلبون.", reference: "الزخرف: 13-14" },
  { id: 6, category: "السفر", text: "اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى.", reference: "مسلم" },
  { id: 7, category: "الاستيقاظ", text: "الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور.", reference: "البخاري" },
  { id: 8, category: "النوم", text: "باسمك اللهم أموت وأحيا.", reference: "البخاري" },
];

const RECOMMENDED_DHIKR: string[] = [
  "سُبْحَانَ اللهِ وَبِحَمْدِهِ ، سُبْحَانَ اللهِ الْعَظِيمِ",
  "لا حَوْلَ وَلا قُوَّةَ إِلاَّ بِاللَّهِ",
  "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبَيِّنَا مُحَمَّدٍ",
  "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
  "لا إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لا شَرِيكَ لَهُ ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
  "سُبْحانَ اللَّهِ ، وَالْحَمْدُ لِلَّهِ ، وَلا إِلَهَ إِلاَّ اللَّهُ ، وَاللَّهُ أَكْبَرُ",
  "الْحَمْدُ لِلَّهِ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ"
];

const INITIAL_HADITHS: Hadith[] = [
  { id: 1, category: "الإيمان", text: "إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.", source: "صحيح البخاري" },
  { id: 2, category: "الأخلاق", text: "أكمل المؤمنين إيمانا أحسنهم خلقا.", source: "سنن الترمذي" },
  { id: 3, category: "الأخلاق", text: "تبسمك في وجه أخيك لك صدقة.", source: "سنن الترمذي" },
  { id: 4, category: "العلم", text: "من سلك طريقا يلتمس فيه علما سهل الله له به طريقا إلى الجنة.", source: "صحيح مسلم" },
  { id: 5, category: "الفقه", text: "بني الإسلام على خمس: شهادة أن لا إله إلا الله وأن محمدا رسول الله، وإقام الصلاة، وإيتاء الزكاة، والحج، وصوم رمضان.", source: "صحيح البخاري" },
  { id: 6, category: "المعاملات", text: "لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه.", source: "صحيح البخاري" },
];

export default function App() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimesData | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<'prayers' | 'azkar' | 'qibla' | 'duas' | 'settings' | 'quran' | 'hadiths'>('prayers');
  const [duaCategory, setDuaCategory] = useState<string>('الكل');
  const [hadithCategory, setHadithCategory] = useState<string>('الكل');
  const [hadithSearchQuery, setHadithSearchQuery] = useState('');
  const [azkar, setAzkar] = useState<Zikr[]>(INITIAL_AZKAR);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [lastNotifiedPrayer, setLastNotifiedPrayer] = useState<string | null>(null);
  const [lastRemindedPrayer, setLastRemindedPrayer] = useState<string | null>(null);
  const [reminderMinutes, setReminderMinutes] = useState(5);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [selectedSound, setSelectedSound] = useState('adhan_default');
  const [hijriAdjustment, setHijriAdjustment] = useState(0);

  // Quran State
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<SurahDetail | null>(null);
  const [surahLoading, setSurahLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [nextPrayerInfo, setNextPrayerInfo] = useState<{name: string, timeLeft: string} | null>(null);

  // Get zikr of the day based on date
  const zikrOfTheDay = RECOMMENDED_DHIKR[currentDate.getDate() % RECOMMENDED_DHIKR.length];

  useEffect(() => {
    // Clock update every second for countdown
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentDate(now);
      if (location) {
        updateNextPrayer(now);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [location]);

  const updateNextPrayer = (now: Date) => {
    if (!location) return;
    const coords = new Coordinates(location.latitude, location.longitude);
    const params = CalculationMethod.MuslimWorldLeague();
    const times = new PrayerTimes(coords, now, params);
    
    let next = times.nextPrayer();
    let nextTime = times.timeForPrayer(next);
    
    // If no more prayers today, look for Fajr tomorrow
    if (next === 'none' || !nextTime) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowTimes = new PrayerTimes(coords, tomorrow, params);
      next = 'fajr';
      nextTime = tomorrowTimes.fajr;
    }

    if (nextTime) {
      const diff = nextTime.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setNextPrayerInfo({
        name: PRAYER_NAMES[next] || next,
        timeLeft: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      });
    }
  };

  useEffect(() => {
    // Check if notification permission was already granted
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        setNotificationsEnabled(true);
      }
    }
  }, []);

  useEffect(() => {
    if (!notificationsEnabled || !prayerTimes) return;

    const checkPrayerTimes = () => {
      const now = new Date();
      const nowFormatted = format(now, 'HH:mm');
      
      for (const [key, timeStr] of Object.entries(prayerTimes)) {
        // Actual prayer notification
        if (nowFormatted === timeStr && lastNotifiedPrayer !== key) {
           sendNotification(PRAYER_NAMES[key], 'actual');
           setLastNotifiedPrayer(key);
        }

        // Reminder notification
        if (reminderMinutes > 0) {
          const prayerTime = timeStr as string;
          const [hours, minutes] = prayerTime.split(':').map(Number);
          const prayerDate = new Date(now);
          prayerDate.setHours(hours, minutes, 0, 0);
          
          const reminderDate = subMinutes(prayerDate, reminderMinutes);
          const reminderFormatted = format(reminderDate, 'HH:mm');
          
          if (nowFormatted === reminderFormatted && lastRemindedPrayer !== key) {
            sendNotification(PRAYER_NAMES[key], 'reminder', reminderMinutes);
            setLastRemindedPrayer(key);
          }
        }
      }
    };

    const interval = setInterval(checkPrayerTimes, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [notificationsEnabled, prayerTimes, lastNotifiedPrayer, lastRemindedPrayer, reminderMinutes]);

  const sendNotification = (prayerName: string, type: 'actual' | 'reminder', minutes?: number) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const title = type === 'actual' ? 'صلاتي' : 'تذكير بالصلاة';
        const body = type === 'actual' 
          ? `حان الآن موعد أذان ${prayerName}` 
          : `متبقي ${minutes} دقائق على أذان ${prayerName}`;

        new Notification(title, {
          body,
          dir: 'rtl',
          lang: 'ar',
          vibrate: vibrationEnabled ? [200, 100, 200] : []
        } as any);

        if (soundEnabled) {
          // Play a placeholder sound or a notification beep
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
          audio.play().catch(e => console.error("Audio playback failed", e));
        }

        if (vibrationEnabled && window.navigator.vibrate) {
           window.navigator.vibrate([500, 200, 500]);
        }
      } catch (e) {
        console.error("Notification failed", e);
      }
    }
  };

  const toggleNotifications = () => {
    if (!('Notification' in window)) {
      setError("متصفحك لا يدعم التنبيهات.");
      return;
    }

    if (Notification.permission === 'denied') {
      setError("يجب تفعيل التنبيهات من إعدادات المتصفح أولاً.");
      return;
    }

    if (Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          setNotificationsEnabled(true);
          new Notification('صلاتي', { body: 'تم تفعيل التنبيهات بنجاح!' });
        } else {
          setError("تحتاج لتفعيل التنبيهات لتلقي مواقيت الصلاة.");
        }
      });
    } else {
      setNotificationsEnabled(!notificationsEnabled);
    }
  };

  useEffect(() => {
    fetchSurahs();
  }, []);

  const fetchSurahs = async () => {
    try {
      const response = await fetch('https://api.alquran.cloud/v1/surah');
      const data = await response.json();
      if (data.code === 200) {
        setSurahs(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch surahs", err);
    }
  };

  const fetchSurahDetail = async (number: number) => {
    setSurahLoading(true);
    try {
      const response = await fetch(`https://api.alquran.cloud/v1/surah/${number}/ar.alafasy`);
      const data = await response.json();
      if (data.code === 200) {
        setSelectedSurah(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch surah detail", err);
      setError("فشل تحميل السورة. يرجى التحقق من الاتصال.");
    } finally {
      setSurahLoading(false);
    }
  };

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          calculatePrayers(latitude, longitude);
          setLoading(false);
        },
        (err) => {
          console.error(err);
          // Fallback to Makkah if location fails
          const makkahCoords = { lat: 21.4225, lng: 39.8262 };
          setLocation({ latitude: makkahCoords.lat, longitude: makkahCoords.lng, city: "مكة المكرمة (تلقائي)" });
          calculatePrayers(makkahCoords.lat, makkahCoords.lng);
          setLoading(false);
          setError("لم نتمكن من تحديد موقعك، سيتم استخدام مكة المكرمة كافتراضي.");
        }
      );
    }
  }, []);

  const calculatePrayers = (lat: number, lng: number) => {
    const coords = new Coordinates(lat, lng);
    const date = new Date();
    const params = CalculationMethod.MuslimWorldLeague();
    const times = new PrayerTimes(coords, date, params);

    setPrayerTimes({
      fajr: format(times.fajr, 'HH:mm'),
      sunrise: format(times.sunrise, 'HH:mm'),
      dhuhr: format(times.dhuhr, 'HH:mm'),
      asr: format(times.asr, 'HH:mm'),
      maghrib: format(times.maghrib, 'HH:mm'),
      isha: format(times.isha, 'HH:mm'),
    });
  };

  const incrementZikr = (id: number) => {
    setAzkar(prev => prev.map(z => z.id === id ? { ...z, count: z.count + 1 } : z));
    if (window.navigator.vibrate) window.navigator.vibrate(20);
  };

  const resetAzkar = () => setAzkar(INITIAL_AZKAR);

  return (
    <div className="min-h-screen relative flex flex-col islamic-pattern overflow-hidden">
      {/* Header Section */}
      <header className="p-6 pb-12 pt-10 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="container mx-auto"
        >
          <div className="flex justify-between items-center mb-6">
            <div className="flex gap-2">
              <button className="p-2 glass-card flex items-center justify-center transition-transform active:scale-90" onClick={() => window.location.reload()}>
                <RefreshCw className="w-5 h-5 text-emerald-800" />
              </button>
              <button 
                onClick={toggleNotifications}
                className={cn(
                  "p-2 glass-card flex items-center justify-center transition-all active:scale-90",
                  notificationsEnabled ? "bg-amber-50 border-amber-200 shadow-inner" : ""
                )}
                title={notificationsEnabled ? "التنبيهات مفعلة" : "تفعيل التنبيهات"}
              >
                {notificationsEnabled ? (
                  <Bell className="w-5 h-5 text-amber-600 animate-ring" />
                ) : (
                  <BellOff className="w-5 h-5 text-emerald-800" />
                )}
              </button>
            </div>
            <h1 className="font-amiri text-3xl font-bold text-emerald-900">صلاتي</h1>
            <div className="p-2 glass-card">
              <Clock className="w-5 h-5 text-emerald-800" />
            </div>
          </div>

          <div className="glass-card p-6 mt-4">
            <div className="text-sm text-emerald-600 font-medium mb-1 flex items-center justify-center gap-2">
              {formatHijriDate(currentDate, hijriAdjustment)}
              {hijriAdjustment !== 0 && (
                <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded italic">تعديل يدوي</span>
              )}
            </div>
            <div className="text-5xl font-amiri font-bold text-emerald-900">
              {format(currentDate, 'HH:mm:ss')}
            </div>
            {nextPrayerInfo && (
              <div className="mt-3 flex items-center justify-center gap-2 bg-amber-50 rounded-xl py-2 px-4 border border-amber-100 w-fit mx-auto shadow-sm">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">المتبقي لـ {nextPrayerInfo.name}</span>
                <span className="font-mono text-lg font-bold text-emerald-900 tracking-tighter">{nextPrayerInfo.timeLeft}</span>
              </div>
            )}
            <div className="text-sm text-emerald-600 mt-1">
              {format(currentDate, 'EEEE, d MMMM', { locale: undefined })}
            </div>
            {location && (
              <div className="flex items-center justify-center gap-1 mt-3 text-xs text-amber-700 bg-amber-50/50 w-fit mx-auto px-3 py-1 rounded-full">
                <MapPin className="w-3 h-3" />
                <span>{location.city || `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`}</span>
              </div>
            )}
          </div>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 pb-24 relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'prayers' && (
            <motion.div
              key="prayers"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3"
            >
              {prayerTimes ? (
                <>
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card mb-6 p-4 bg-emerald-900 text-white relative overflow-hidden group border-none"
                  >
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                      <Heart className="w-16 h-16" />
                    </div>
                    <p className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-1">ذكر اليوم</p>
                    <p className="font-amiri text-lg leading-relaxed">{zikrOfTheDay}</p>
                  </motion.div>

                  {Object.entries(PRAYER_NAMES).map(([key, name]) => (
                  <div key={key} className={cn(
                    "glass-card p-4 flex justify-between items-center transition-all",
                    // Highlight next prayer (simple logic)
                    "hover:border-amber-400/50"
                  )}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                        {key === 'fajr' || key === 'isha' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                      </div>
                      <span className="font-amiri text-lg font-bold text-emerald-900">{name}</span>
                    </div>
                    <div className="text-xl font-medium text-emerald-800">
                      {(prayerTimes as any)[key]}
                    </div>
                  </div>
                ))
              }
            </>
          ) : (
                <div className="text-center p-12 text-emerald-600">جاري التحميل...</div>
              )}
            </motion.div>
          )}

          {activeTab === 'azkar' && (
            <motion.div
              key="azkar"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center mb-4">
                 <h2 className="font-amiri text-2xl text-emerald-900">الأذكار والتسبيح</h2>
                 <button onClick={resetAzkar} className="text-emerald-600 text-sm flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                   <RefreshCw className="w-3 h-3" />
                   تصفير
                 </button>
              </div>
              {azkar.map((zikr) => (
                <button
                  key={zikr.id}
                  onClick={() => incrementZikr(zikr.id)}
                  className="w-full glass-card p-6 flex flex-col items-center justify-center gap-3 active:scale-95 transition-transform"
                >
                  <span className="text-xs text-emerald-500 uppercase tracking-widest">{zikr.category}</span>
                  <p className="font-amiri text-2xl text-emerald-900">{zikr.text}</p>
                  <div className="bg-emerald-900 text-white px-6 py-1 rounded-full text-lg font-bold min-w-16">
                    {zikr.count}
                  </div>
                </button>
              ))}
            </motion.div>
          )}

          {activeTab === 'qibla' && (
            <motion.div
              key="qibla"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col items-center justify-center p-10 h-full min-h-[400px]"
            >
              <div className="glass-card p-12 relative flex items-center justify-center">
                <div className="w-64 h-64 rounded-full border-4 border-dashed border-emerald-200/50 flex items-center justify-center ring-8 ring-emerald-50">
                  <Compass className="w-20 h-20 text-amber-500" />
                </div>
                <div className="absolute top-4 text-emerald-800 font-bold font-amiri text-xl">اتجاه القبلة</div>
                <div className="absolute bottom-4 text-emerald-600 animate-pulse text-xs">يرجى توجيه الهاتف نحو الكعبة</div>
              </div>
              
              <p className="mt-8 text-center text-emerald-700 font-amiri max-w-xs leading-relaxed">
                يستخدم هذا القسم مستشعرات الهاتف لتحديد اتجاه القبلة. تأكد من تفعيل الموقع.
              </p>
            </motion.div>
          )}

          {activeTab === 'quran' && (
            <motion.div
              key="quran"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {!selectedSurah ? (
                <>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-amiri text-2xl text-emerald-900">القرآن الكريم</h2>
                  </div>
                  
                  <div className="relative mb-6">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                    <input 
                      type="text" 
                      placeholder="ابحث عن سورة..." 
                      className="w-full glass-card py-3 pr-10 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {surahs
                      .filter(s => s.name.includes(searchQuery) || s.englishName.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((surah) => (
                      <button
                        key={surah.number}
                        onClick={() => fetchSurahDetail(surah.number)}
                        className="glass-card p-4 flex justify-between items-center hover:bg-white transition-colors text-right"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-emerald-900 text-amber-400 flex items-center justify-center font-bold text-sm">
                            {surah.number}
                          </div>
                          <div>
                            <p className="font-amiri text-xl text-emerald-950 font-bold">{surah.name}</p>
                            <p className="text-[10px] text-emerald-600">{surah.englishName} • {surah.numberOfAyahs} آية</p>
                          </div>
                        </div>
                        <div className="text-emerald-400">
                          <ChevronLeft className="w-5 h-5" />
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex flex-col h-full">
                  <div className="flex items-center gap-3 mb-6 bg-white/50 p-2 rounded-2xl border border-emerald-100">
                    <button 
                      onClick={() => setSelectedSurah(null)}
                      className="p-2 rounded-xl bg-white text-emerald-900 shadow-sm"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                    <div>
                      <h2 className="font-amiri text-2xl text-emerald-900 font-bold leading-none">{selectedSurah.name}</h2>
                      <p className="text-[10px] text-emerald-600 leading-none mt-1">{selectedSurah.englishNameTranslation}</p>
                    </div>
                  </div>

                  {surahLoading ? (
                    <div className="flex-1 flex items-center justify-center p-12 text-emerald-600">جاري التحميل...</div>
                  ) : (
                    <div className="glass-card p-8 space-y-8 max-h-[60vh] overflow-y-auto no-scrollbar">
                      {selectedSurah.number !== 1 && selectedSurah.number !== 9 && (
                        <div className="text-center font-amiri text-2xl text-emerald-900 mb-8 border-b border-emerald-100 pb-4">
                          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                        </div>
                      )}
                      <div className="flex flex-wrap justify-center gap-y-6 text-center direction-rtl">
                        {selectedSurah.ayahs.map((ayah) => (
                          <span key={ayah.number} className="inline group">
                            <span className="font-amiri text-2xl text-emerald-950 leading-[3rem]">
                              {ayah.text}
                            </span>
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-amber-300 text-[10px] font-bold text-amber-700 mx-2 bg-amber-50">
                              {ayah.numberInSurah}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'hadiths' && (
            <motion.div
              key="hadiths"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center mb-4">
                 <h2 className="font-amiri text-2xl text-emerald-900">أحاديث نبوية</h2>
              </div>

              <div className="relative mb-6">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                <input 
                  type="text" 
                  placeholder="ابحث في الأحاديث..." 
                  className="w-full glass-card py-3 pr-10 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  value={hadithSearchQuery}
                  onChange={(e) => setHadithSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                {['الكل', 'الإيمان', 'الأخلاق', 'العلم', 'الفقه', 'المعاملات'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setHadithCategory(cat)}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all",
                      hadithCategory === cat 
                        ? "bg-emerald-900 text-amber-400 shadow-md" 
                        : "bg-white/50 text-emerald-800 border border-emerald-100 hover:bg-white"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {INITIAL_HADITHS.filter(h => 
                  (hadithCategory === 'الكل' || h.category === hadithCategory) &&
                  (h.text.includes(hadithSearchQuery) || h.source.includes(hadithSearchQuery))
                ).map((hadith) => (
                  <div key={hadith.id} className="glass-card p-6 border-r-4 border-r-emerald-600">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        {hadith.category}
                      </span>
                      <span className="text-[10px] text-emerald-500 font-medium italic">
                        {hadith.source}
                      </span>
                    </div>
                    <p className="font-amiri text-xl text-emerald-950 leading-loose text-center">
                      "{hadith.text}"
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'duas' && (
            <motion.div
              key="duas"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center mb-4">
                 <h2 className="font-amiri text-2xl text-emerald-900">أدعية مأثورة</h2>
              </div>
              
              <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                {['الكل', 'الصباح', 'المساء', 'السفر', 'الاستيقاظ', 'النوم'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setDuaCategory(cat)}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all",
                      duaCategory === cat 
                        ? "bg-emerald-900 text-amber-400 shadow-md" 
                        : "bg-white/50 text-emerald-800 border border-emerald-100 hover:bg-white"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {INITIAL_DUAS.filter(d => duaCategory === 'الكل' || d.category === duaCategory).map((dua) => (
                  <div key={dua.id} className="glass-card p-6 border-r-4 border-r-amber-400">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        {dua.category}
                      </span>
                      {dua.reference && (
                        <span className="text-[10px] text-emerald-500 font-medium italic">
                          المصدر: {dua.reference}
                        </span>
                      )}
                    </div>
                    <p className="font-amiri text-xl text-emerald-950 leading-loose text-center">
                      {dua.text}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="font-amiri text-2xl text-emerald-900 mb-4">إعدادات التنبيهات</h2>
              
              <div className="glass-card p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                      {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-emerald-900">تفعيل الصوت</p>
                      <p className="text-xs text-emerald-600">تشغيل صوت الأذان أو تنبيه عند الموعد</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={cn(
                      "w-12 h-6 rounded-full transition-colors relative",
                      soundEnabled ? "bg-emerald-600" : "bg-gray-300"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                      soundEnabled ? "right-7" : "right-1"
                    )} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-emerald-900">تفعيل الاهتزاز</p>
                      <p className="text-xs text-emerald-600">الاهتزاز عند حلول وقت الصلاة</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setVibrationEnabled(!vibrationEnabled)}
                    className={cn(
                      "w-12 h-6 rounded-full transition-colors relative",
                      vibrationEnabled ? "bg-emerald-600" : "bg-gray-300"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                      vibrationEnabled ? "right-7" : "right-1"
                    )} />
                  </button>
                </div>

                <div className="pt-4 border-t border-emerald-100">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-bold text-emerald-900">منبه قبل الصلاة</p>
                      <p className="text-xs text-emerald-600">تنبيهك قبل حلول الوقت بعدة دقائق</p>
                    </div>
                    <div className="flex gap-1">
                      {[0, 5, 10, 15].map((val) => (
                        <button
                          key={val}
                          onClick={() => setReminderMinutes(val)}
                          className={cn(
                            "px-3 py-1 rounded-lg text-xs font-bold transition-all",
                            reminderMinutes === val 
                              ? "bg-emerald-900 text-amber-400" 
                              : "bg-white border border-emerald-100 text-emerald-600"
                          )}
                        >
                          {val === 0 ? 'إيقاف' : `${val}د`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-100">
                  <p className="font-bold text-emerald-900 mb-3">نغمة التنبيه</p>
                  <div className="space-y-2 mb-6">
                    {['adhan_default', 'beep_soft', 'makkah_adhan'].map((sound) => (
                      <button
                        key={sound}
                        onClick={() => setSelectedSound(sound)}
                        className={cn(
                          "w-full p-3 rounded-xl border text-right text-sm transition-all",
                          selectedSound === sound 
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" 
                            : "bg-white border-emerald-100 text-emerald-600"
                        )}
                      >
                        {sound === 'adhan_default' ? 'الأذان الافتراضي' : sound === 'beep_soft' ? 'تنبيه هادئ' : 'أذان مكة'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-100">
                  <p className="font-bold text-emerald-900 mb-1">تعديل التقويم الهجري</p>
                  <p className="text-xs text-emerald-600 mb-3">يمكنك تعديل التاريخ الهجري بتقديم أو تأخير الأيام</p>
                  <div className="flex items-center justify-center gap-6 glass-card py-4 bg-emerald-50/30">
                    <button 
                      onClick={() => setHijriAdjustment(prev => prev - 1)}
                      className="w-10 h-10 rounded-full bg-white border border-emerald-100 flex items-center justify-center text-emerald-900 font-bold active:scale-90"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="flex flex-col items-center">
                      <span className="text-2xl font-bold text-emerald-900">{hijriAdjustment > 0 ? `+${hijriAdjustment}` : hijriAdjustment}</span>
                      <span className="text-[10px] text-emerald-500">أيام</span>
                    </div>
                    <button 
                      onClick={() => setHijriAdjustment(prev => prev + 1)}
                      className="w-10 h-10 rounded-full bg-white border border-emerald-100 flex items-center justify-center text-emerald-900 font-bold active:scale-90"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>
                  {hijriAdjustment !== 0 && (
                    <button 
                      onClick={() => setHijriAdjustment(0)}
                      className="w-full mt-2 text-[10px] text-amber-700 underline"
                    >
                      إعادة ضبط
                    </button>
                  )}
                </div>
              </div>

              <div className="text-center p-4">
                <p className="text-xs text-emerald-500">صلاتي - الإصدار 1.0.0</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 p-4 z-50">
        <div className="glass-card max-w-md mx-auto flex justify-around items-center p-2">
          <NavButton 
            active={activeTab === 'prayers'} 
            onClick={() => setActiveTab('prayers')} 
            icon={<Clock className="w-6 h-6" />} 
            label="مواقيت" 
          />
          <NavButton 
            active={activeTab === 'azkar'} 
            onClick={() => setActiveTab('azkar')} 
            icon={<Smartphone className="w-6 h-6" />} 
            label="الأذكار" 
          />
          <NavButton 
            active={activeTab === 'duas'} 
            onClick={() => setActiveTab('duas')} 
            icon={<Heart className="w-6 h-6" />} 
            label="الأدعية" 
          />
          <NavButton 
            active={activeTab === 'hadiths'} 
            onClick={() => setActiveTab('hadiths')} 
            icon={<BookOpen className="w-6 h-6" />} 
            label="الأحاديث" 
          />
          <NavButton 
            active={activeTab === 'quran'} 
            onClick={() => setActiveTab('quran')} 
            icon={<Book className="w-6 h-6" />} 
            label="القرآن" 
          />
          <NavButton 
            active={activeTab === 'qibla'} 
            onClick={() => setActiveTab('qibla')} 
            icon={<Compass className="w-6 h-6" />} 
            label="القبلة" 
          />
          <NavButton 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
            icon={<Settings className="w-6 h-6" />} 
            label="الإعدادات" 
          />
        </div>
      </nav>

      {/* Error Toast */}
      {error && (
        <div className="fixed top-4 left-4 right-4 bg-amber-100 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl z-[100] text-sm text-center shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center p-3 rounded-2xl transition-all w-20 gap-1",
        active ? "bg-emerald-900 text-amber-400 shadow-inner" : "text-emerald-800 hover:bg-emerald-50"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase">{label}</span>
      {active && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-amber-400 rounded-full mt-1" />}
    </button>
  );
}
