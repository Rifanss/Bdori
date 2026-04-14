/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Save, Edit2, X, Send, Loader2, CheckCircle2 } from 'lucide-react';

interface Service {
  id: number;
  type: string;
  description: string;
  price: string;
}

const PREDEFINED_SERVICES = [
  "أسولف معك وأفك عنك الطفش",
  "أقولك قصة لين تنام",
  "أسوي لك مساج استرخائي لعضلاتك",
  "أطلع أمشيك ونغير جو",
  "أعزمك على كوفي",
  "أجهز لك شور دافئ يريحك",
  "أعطيك حضن يطمنك",
  "أواسيك وأسمع لك",
  "أشغّل لك موسيقى هادية",
  "أقرأ لك شي تحبه",
  "أذكرك بالأشياء الحلوة في يومك",
  "أطبخ لك وجبة خفيفة",
  "أساعدك ترتب غرفتك",
  "أشاركك فيلم أو مسلسل",
  "أضحك معك ونمزح",
  "أكتب لك كلام جميل يرفع معنوياتك",
  "أساعدك تنام بدري",
  "أذكرك تشرب موية",
  "أرتب لك يومك بشكل بسيط",
  "أطلع معك مشوار خفيف",
  "أساعدك تختار لبسك",
  "أسمع لك بدون ما أقاطعك",
  "أحمسك لهدفك",
  "أساعدك تهدأ إذا كنت معصب",
  "أجيب لك شي تحبه",
  "أساعدك تنجز شغلة بسيطة",
  "أغير لك جو المكان (إضاءة/ترتيب)",
  "أشاركك هواية تحبها",
  "أساعدك تفكر بهدوء",
  "أذكرك بالأشياء اللي تحبها في نفسك",
  "أوقف معك وقت الضيق",
  "أرسلك رسائل لطيفة خلال يومك",
  "أشاركك ذكريات حلوة",
  "أساعدك تفصل عن التوتر",
  "أكون معك وقت ما تحتاج أحد",
  "أرفع معنوياتك بكلام إيجابي",
  "أساعدك ترتاح نفسيًا",
  "أكون سند بسيط لك",
  "أقدّر تعبك وأطبطب عليك",
  "أخليك تحس إنك مو لحالك"
];

export default function App() {
  const [services, setServices] = useState<Service[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Service | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOther, setIsOther] = useState(false);

  const addRow = () => {
    const newId = services.length > 0 ? Math.max(...services.map(s => s.id)) + 1 : 1;
    const newService: Service = { id: newId, type: '', description: '', price: '' };
    setServices([...services, newService]);
    startEdit(newService);
  };

  const deleteRow = (id: number) => {
    setServices(services.filter(s => s.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditForm(null);
    }
  };

  const startEdit = (service: Service) => {
    setEditingId(service.id);
    setEditForm({ ...service });
    setIsOther(!PREDEFINED_SERVICES.includes(service.type) && service.type !== '');
    setError(null);
  };

  const cancelEdit = () => {
    // If it was a new empty service, remove it
    const currentService = services.find(s => s.id === editingId);
    if (currentService && !currentService.type && !currentService.description && !currentService.price) {
      setServices(services.filter(s => s.id !== editingId));
    }
    setEditingId(null);
    setEditForm(null);
    setIsOther(false);
  };

  const saveEdit = () => {
    if (editForm) {
      if (!editForm.type || !editForm.description || !editForm.price) {
        setError("يرجى إكمال جميع الحقول");
        return;
      }
      setServices(services.map(s => (s.id === editForm.id ? editForm : s)));
      setEditingId(null);
      setEditForm(null);
      setError(null);
      setIsOther(false);
    }
  };

  const handleTypeChange = (val: string) => {
    if (val === "أخرى") {
      setIsOther(true);
      setEditForm(prev => prev ? { ...prev, type: "" } : null);
    } else {
      setIsOther(false);
      setEditForm(prev => prev ? { ...prev, type: val } : null);
    }
  };

  const sendEmail = async () => {
    if (services.length === 0) {
      setError("يرجى إضافة خدمة واحدة على الأقل");
      return;
    }

    // Check if any service is incomplete
    const hasIncomplete = services.some(s => !s.type || !s.description || !s.price);
    if (hasIncomplete) {
      setError("يرجى إكمال بيانات جميع الخدمات المضافة");
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const response = await fetch('/api/send-services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services }),
      });

      const data = await response.json();

      if (response.ok) {
        setSendSuccess(true);
        setTimeout(() => setSendSuccess(false), 5000);
      } else {
        setError(data.error || "فشل في الإرسال");
      }
    } catch (err) {
      setError("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF5F8] text-[#2D2D2D] font-sans overflow-x-hidden pb-32 text-right select-none" dir="rtl" style={{ WebkitTextSizeAdjust: '100%' }}>
      {/* Header - Pink Theme & Logo Style */}
      <header className="pt-8 pb-6 px-4 text-center bg-white sticky top-0 z-10 border-b border-pink-100 shadow-sm">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-1.5"
        >
          <h1 className="text-sm font-black text-pink-500 leading-tight">اعرض لي قائمة الخدمات اللي تقدر تقدمها إلى</h1>
          <div className="relative my-0.5">
            <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-rose-400 rounded-full blur opacity-20"></div>
            <div className="relative bg-pink-600 text-white px-8 py-1.5 rounded-full text-3xl font-black shadow-lg shadow-pink-100 tracking-tighter border-2 border-white">
              بدوري
            </div>
          </div>
          <h1 className="text-sm font-black text-pink-500 leading-tight">
            وسعر الخدمة المقدمة
          </h1>
        </motion.div>
      </header>

      {/* Main Content - Mobile Card List */}
      <main className="px-3 mt-4 space-y-3">
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-100 text-red-500 text-[10px] p-2 rounded-lg text-center font-bold"
          >
            {error}
          </motion.div>
        )}

        {sendSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-50 border border-green-100 text-green-600 text-[10px] p-2 rounded-lg text-center font-bold flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={12} /> تم إرسال القائمة بنجاح!
          </motion.div>
        )}

        <AnimatePresence mode="popLayout">
          {services.map((service, index) => (
            <motion.div 
              key={service.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl p-3 shadow-sm border border-pink-50 relative overflow-hidden text-right"
            >
              {/* Index Badge */}
              <div className="absolute top-0 left-0 bg-pink-50 text-pink-400 text-[8px] px-2 py-0.5 rounded-br-lg font-bold">
                #{index + 1}
              </div>

              {editingId === service.id ? (
                <div className="space-y-2 mt-3">
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-bold text-pink-300 block mr-1">الخدمة <span className="text-red-400">*</span></label>
                    <select
                      value={isOther ? "أخرى" : (editForm?.type || "")}
                      onChange={(e) => handleTypeChange(e.target.value)}
                      className="w-full px-2 py-1.5 text-[11px] border border-pink-50 rounded-lg focus:ring-1 focus:ring-pink-400 outline-none bg-pink-50/20 text-right appearance-none"
                    >
                      <option value="" disabled>اختر الخدمة</option>
                      {PREDEFINED_SERVICES.map((s, i) => (
                        <option key={i} value={s}>{s}</option>
                      ))}
                      <option value="أخرى">أخرى (اكتب الخدمة)</option>
                    </select>
                    
                    {isOther && (
                      <input
                        type="text"
                        value={editForm?.type || ''}
                        onChange={(e) => setEditForm(prev => prev ? { ...prev, type: e.target.value } : null)}
                        className="w-full mt-1 px-2 py-1.5 text-[11px] border border-pink-50 rounded-lg focus:ring-1 focus:ring-pink-400 outline-none bg-pink-50/20 text-right"
                        placeholder="اكتب الخدمة هنا..."
                        required
                      />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-bold text-pink-300 block mr-1">شرح توضيحي للخدمة <span className="text-red-400">*</span></label>
                    <textarea
                      value={editForm?.description || ''}
                      onChange={(e) => setEditForm(prev => prev ? { ...prev, description: e.target.value } : null)}
                      className="w-full px-2 py-1.5 text-[11px] border border-pink-50 rounded-lg focus:ring-1 focus:ring-pink-400 outline-none min-h-[50px] bg-pink-50/20 text-right"
                      placeholder="وصف الخدمة..."
                      required
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-bold text-pink-300 block mr-1">السعر <span className="text-red-400">*</span></label>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={editForm?.price || ''}
                      onChange={(e) => setEditForm(prev => prev ? { ...prev, price: e.target.value } : null)}
                      className="w-full px-2 py-1.5 text-[11px] border border-pink-50 rounded-lg focus:ring-1 focus:ring-pink-400 outline-none font-bold text-pink-600 bg-pink-50/20 text-right"
                      placeholder="السعر (أرقام)"
                      required
                    />
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    <button onClick={saveEdit} className="flex-1 bg-pink-600 text-white py-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 shadow-md shadow-pink-100">
                      <Save size={12} /> حفظ
                    </button>
                    <button onClick={cancelEdit} className="flex-1 bg-gray-50 text-gray-400 py-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5">
                      <X size={12} /> إلغاء
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-1 mt-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-gray-800 text-right">{service.type || 'بدون عنوان'}</h3>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-black text-pink-600">
                        {service.price ? `${service.price} ريال` : '---'}
                      </span>
                    </div>
                  </div>
                  <div className="bg-pink-50/30 p-2 rounded-lg border border-pink-50/50">
                    <p className="text-[10px] text-gray-500 leading-normal text-right">
                      {service.description || 'لا يوجد وصف متاح.'}
                    </p>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex justify-end gap-3 mt-1 pt-2 border-t border-pink-50/50">
                    <button 
                      onClick={() => startEdit(service)} 
                      className="text-blue-400 flex items-center gap-1 text-[9px] font-bold"
                    >
                      <Edit2 size={11} /> تعديل
                    </button>
                    <button 
                      onClick={() => deleteRow(service.id)} 
                      className="text-pink-300 flex items-center gap-1 text-[9px] font-bold"
                    >
                      <Trash2 size={11} /> حذف
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {services.length === 0 && (
          <div className="text-center py-12">
            <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <Plus className="text-pink-300" size={24} />
            </div>
            <p className="text-[11px] text-pink-300 font-bold">لا توجد خدمات مضافة</p>
          </div>
        )}
      </main>

      {/* Action Buttons Container */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 w-full px-6 max-w-md flex flex-col gap-2">
        <button
          onClick={addRow}
          disabled={editingId !== null || isSending}
          className="w-full flex items-center justify-center gap-2 py-3 bg-white border-2 border-pink-600 text-pink-600 rounded-xl text-xs font-black shadow-lg active:scale-95 transition-transform disabled:opacity-50 disabled:active:scale-100"
        >
          <Plus size={16} />
          <span>إضافة خدمة جديدة</span>
        </button>
        
        <button
          onClick={sendEmail}
          disabled={services.length === 0 || editingId !== null || isSending}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-pink-600 text-white rounded-xl text-sm font-black shadow-xl shadow-pink-500/30 active:scale-95 transition-transform disabled:opacity-50 disabled:active:scale-100"
        >
          {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          <span>{isSending ? 'جاري الإرسال...' : 'إرسال القائمة الآن'}</span>
        </button>
      </div>
    </div>
  );
}
