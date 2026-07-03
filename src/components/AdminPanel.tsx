


import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../types';
import {
  Lock,
  ShieldAlert,
  Users,
  ShoppingCart,
  Briefcase,
  BarChart3,
  Settings,
  Layers,
  Package,
  TrendingUp,
  Activity,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  AlertCircle,
  Search,
  Building2,
  FileCheck,
  Ban,
  CheckCircle,
  Wallet,
  DollarSign,
  FileText,
  LogOut,
  Menu,
  ChevronRight,
  Clock,
  PhoneCall,
  Filter,
  RefreshCw,
  Eye,
  UserCheck,
  Sliders,
  Sparkles,
  UserCheck2,
  HardHat,
  ArrowUpDown,
  Upload
} from 'lucide-react';

interface AdminPanelProps {
  lang: 'ar' | 'en';
  theme: 'light' | 'dark';
}

type AdminRole = 'System Admin' | 'Sales Representative' | 'Supply Chain Manager';

interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  category: string;
  price: number;
  stock: number;
  unit_ar: string;
  unit_en: string;
  supplier: string;
  image: string;
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  products: string;
  totalAmount: number;
  paymentMethod: string;
  status: 'New' | 'Processing' | 'Completed' | 'Cancelled';
  date: string;
}

interface Project {
  id: string;
  title: string;
  type: string;
  city: string;
  status: string;
  area: string;
  budget: string;
}

interface Engineer {
  id: string;
  name: string;
  expert: string;
  phone: string;
  email: string;
  experience: string;
  bio: string;
  image: string;
}

export default function AdminPanel({ lang, theme }: AdminPanelProps) {
  // Dashboard Security Gate State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('benaa_admin_auth') === 'true';
  });
  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Catalog' | 'Orders' | 'BenaaCore' | 'Settings'>('Dashboard');
  const [activeSubTab, setActiveSubTab] = useState<'Projects' | 'Consultants' | 'Consultations'>('Projects');

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentRole, setCurrentRole] = useState<AdminRole>('System Admin');

  // Notification Banner State
  const [actionAlert, setActionAlert] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Core Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [engineers, setEngineers] = useState<Engineer[]>([]);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms States for Catalog (Products)
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    id: '', nameAr: '', nameEn: '', category: 'Steel', price: '', stock: '', unitAr: 'طن', unitEn: 'Ton', supplier: '', image: ''
  });

  // Forms States for BenaaCore - Projects
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    id: '', title: '', type: 'residential', city: '', status: 'New Request', area: '', budget: ''
  });

  // Forms States for BenaaCore - Consultants (Engineers)
  const [newEngName, setNewEngName] = useState('');
  const [newEngPhone, setNewEngPhone] = useState('');
  const [newEngTitleAr, setNewEngTitleAr] = useState('');
  const [newEngTitleEn, setNewEngTitleEn] = useState('');
  const [newEngEmail, setNewEngEmail] = useState('');
  const [newEngAvatar, setNewEngAvatar] = useState<File | null>(null);

  // Auto-clear notification banners
  useEffect(() => {
    if (actionAlert) {
      const timer = setTimeout(() => setActionAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [actionAlert]);

  // Load Initial Database records via APIs (Central Telemetry Data Loader)
  const fetchAllData = async () => {
    try {
      // 1. Fetch products
      const productsRes = await fetch(`${API_BASE_URL}/get_products.php`);
      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(data);
      }

      // 2. Fetch projects
      const projectsRes = await fetch(`${API_BASE_URL}/get_projects.php`);
      if (projectsRes.ok) {
        const data = await projectsRes.json();
        const mappedProjects = data.map((p: any) => ({
          id: p.id,
          title: p.name,
          type: p.type === 'residential' ? (lang === 'ar' ? 'سكني 🏠' : 'Residential 🏠') :
            p.type === 'commercial' ? (lang === 'ar' ? 'تجاري 🏢' : 'Commercial 🏢') :
              (lang === 'ar' ? 'بنية تحتية 🛣️' : 'Infrastructure 🛣️'),
          city: p.city,
          status: p.status === 'Active' ? (lang === 'ar' ? 'نشط' : 'Active') :
            p.status === 'Completed' ? (lang === 'ar' ? 'مكتمل' : 'Completed') :
              (lang === 'ar' ? 'طلب جديد' : 'New Request'),
          area: String(p.area),
          budget: String(p.cost)
        }));
        setProjects(mappedProjects);
      }

      // 3. Fetch consultants
      const consultantsRes = await fetch(`${API_BASE_URL}/get_consultants.php`);
      if (consultantsRes.ok) {
        const responseData = await consultantsRes.json();
        const data = responseData.data || responseData;
        const mappedEngineers = data.map((c: any) => ({
          id: c.id,
          name: c.name,
          expert: lang === 'ar' ? c.title_ar : c.title_en,
          phone: c.phone || '',
          email: c.email || '',
          experience: '5',
          bio: lang === 'ar' ? c.title_ar : c.title_en,
          image: c.avatar_url || "https://ui-avatars.com/api/?name=" + encodeURIComponent(c.name) + "&background=random",
          status: c.status
        }));
        setEngineers(mappedEngineers);
      }

      // 4. Fetch orders
      const ordersRes = await fetch(`${API_BASE_URL}/get_orders.php`);
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        const mappedOrders = data.map((o: any) => ({
          id: o.id,
          customerName: o.customer_name,
          customerPhone: o.customer_phone,
          products: o.products_summary,
          totalAmount: parseFloat(o.total_amount),
          paymentMethod: o.payment_method,
          status: o.status,
          date: o.created_at
        }));
        setOrders(mappedOrders);
      }

      // 5. Fetch payment receipts
      const receiptsRes = await fetch(`${API_BASE_URL}/get_receipts.php`);
      if (receiptsRes.ok) {
        const responseData = await receiptsRes.json();
        const data = responseData.data || responseData;
        setReceipts(data || []);
      }

      // 6. Fetch consultations
      const consultationsRes = await fetch(`${API_BASE_URL}/get_consultations.php`);
      if (consultationsRes.ok) {
        const data = await consultationsRes.json();
        setConsultations(data || []);
      }
    } catch (err) {
      console.error('Failed fetching telemetry data nodes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [lang]);

  // Handler: Add New Product into central database
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.nameAr || !newProduct.price) return;

    const formattedProduct = {
      ...newProduct,
      id: newProduct.id || `prod-${Date.now()}`,
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock) || 0
    };

    try {
      const res = await fetch(`${API_BASE_URL}/add_product.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedProduct)
      });
      const data = await res.json();
      if (data.status === 'success') {
        fetchAllData();
        setIsProductModalOpen(false);
        setNewProduct({ id: '', nameAr: '', nameEn: '', category: 'Steel', price: '', stock: '', unitAr: 'طن', unitEn: 'Ton', supplier: '', image: '' });
        setActionAlert({ type: 'success', text: lang === 'ar' ? 'تم إضافة وحفظ المنتج بنجاح!' : 'Product successfully added.' });
      } else {
        setActionAlert({ type: 'error', text: data.message });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Error contacting API Gateway' });
    }
  };

  // Handler: Delete Structural Product Component
  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/delete_product.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setProducts(products.filter(p => p.id !== id));
        setActionAlert({ type: 'info', text: lang === 'ar' ? 'تم حذف السجل بنجاح.' : 'Product record deleted successfully.' });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Operation failed' });
    }
  };

  // Handler: Delete Order (Purchase Record)
  const handleDeleteOrder = async (id: string) => {
    if (!confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذا الطلب؟' : 'Are you sure you want to delete this order?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/delete_order.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setOrders(orders.filter(o => o.id !== id));
        setActionAlert({ type: 'info', text: lang === 'ar' ? 'تم حذف سجل الشراء بنجاح.' : 'Purchase record deleted successfully.' });
      } else {
        setActionAlert({ type: 'error', text: data.message });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Operation failed' });
    }
  };

  // Handler: Delete Project Request
  const handleDeleteProject = async (id: string) => {
    if (!confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذا المشروع؟' : 'Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/delete_project.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setProjects(projects.filter(p => p.id !== id));
        setActionAlert({ type: 'info', text: lang === 'ar' ? 'تم حذف مشروع البناء بنجاح.' : 'Project request deleted successfully.' });
      } else {
        setActionAlert({ type: 'error', text: data.message });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Operation failed' });
    }
  };

  // Handler: Delete Consultant (Engineer)
  const handleDeleteConsultant = async (id: string) => {
    if (!confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذا المهندس؟' : 'Are you sure you want to delete this consultant?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/delete_consultant.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setEngineers(engineers.filter(e => e.id !== id));
        setActionAlert({ type: 'info', text: lang === 'ar' ? 'تم حذف بيانات المهندس بنجاح.' : 'Consultant deleted successfully.' });
      } else {
        setActionAlert({ type: 'error', text: data.message });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Operation failed' });
    }
  };

  // Handler: Delete Consultation Submission
  const handleDeleteConsultation = async (id: string) => {
    if (!confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذه الاستشارة؟' : 'Are you sure you want to delete this consultation?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/delete_consultation.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setConsultations(consultations.filter(c => c.id !== id));
        setActionAlert({ type: 'info', text: lang === 'ar' ? 'تم حذف الاستشارة بنجاح.' : 'Consultation request deleted successfully.' });
      } else {
        setActionAlert({ type: 'error', text: data.message });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Operation failed' });
    }
  };

  // ==================== التعديل الجوهري والربط الفعلي للقاعدة ====================

  // 1. دالة إضافة وحفظ المشاريع المضافة مباشرة إلى قاعدة البيانات
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title || !newProject.budget) {
      setActionAlert({
        type: 'error',
        text: lang === 'ar' ? 'الرجاء إدخال اسم المشروع والتكلفة الإجمالية!' : 'Please enter project title and budget!'
      });
      return;
    }

    const projectPayload = {
      id: newProject.id || `proj-${Date.now()}`,
      name: newProject.title,
      type: newProject.type,
      city: newProject.city || 'صنعاء',
      status: newProject.status,
      area: parseFloat(newProject.area) || 0,
      cost: parseFloat(newProject.budget) || 0
    };

    try {
      const response = await fetch(`${API_BASE_URL}/add_project.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectPayload)
      });
      const result = await response.json();

      if (result.status === 'success') {
        fetchAllData();
        setIsProjectModalOpen(false);
        setNewProject({ id: '', title: '', type: 'residential', city: '', status: 'New Request', area: '', budget: '' });
        setActionAlert({
          type: 'success',
          text: lang === 'ar' ? 'تم حفظ المشروع بقاعدة البيانات بنجاح!' : 'Project successfully committed to DB!'
        });
      } else {
        setActionAlert({ type: 'error', text: result.message });
      }
    } catch (error) {
      setActionAlert({ type: 'error', text: lang === 'ar' ? 'فشل الاتصال بالسيرفر المركزي' : 'API Gateway communication fault' });
    }
  };

  // 2. دالة تسجيل واعتماد المهندسين الاستشاريين مباشرة في قاعدة البيانات
  const handleAddEngineer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEngName || !newEngPhone) {
      setActionAlert({
        type: 'error',
        text: lang === 'ar' ? 'الرجاء تعبئة اسم المهندس ورقم الاتصال الفعلي!' : 'Full Name and Phone are mandatory parameters!'
      });
      return;
    }

    // استخدام FormData لدعم رفع ملفات الصور الحقيقية لصور الاستشاريين
    const formData = new FormData();
    formData.append('name', newEngName);
    formData.append('phone', newEngPhone);
    formData.append('title_ar', newEngTitleAr || 'مستشار هندسي معتمد');
    formData.append('title_en', newEngTitleEn || 'Authorized Site Consultant');
    formData.append('email', newEngEmail);
    formData.append('status', 'Active');
    if (newEngAvatar) {
      formData.append('avatar', newEngAvatar);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/add_consultant.php`, {
        method: 'POST',
        body: formData // يرسل كـ Multipart Form Data
      });
      const result = await response.json();

      if (result.success || result.status === 'success') {
        fetchAllData();
        setNewEngName('');
        setNewEngPhone('');
        setNewEngTitleAr('');
        setNewEngTitleEn('');
        setNewEngEmail('');
        setNewEngAvatar(null);

        setActionAlert({
          type: 'success',
          text: lang === 'ar' ? 'تم حفظ المهندس ورفع الصورة في قاعدة البيانات بنجاح!' : 'Authorized Consultant saved with avatar successfully!'
        });
      } else {
        setActionAlert({ type: 'error', text: result.message });
      }
    } catch (error) {
      setActionAlert({ type: 'error', text: lang === 'ar' ? 'فشل إرسال البيانات إلى السيرفر' : 'Network transmission failed' });
    }
  };

  // 3. تحديث حالة إيصالات الدفع وسندات السداد
  const handleUpdateReceiptStatus = async (receiptId: number, newStatus: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch(`${API_BASE_URL}/update_receipt_status.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receipt_id: receiptId, status: newStatus })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setActionAlert({
          type: 'success',
          text: lang === 'ar' ? 'تم تحديث حالة السند المالي بنجاح!' : 'Receipt status updated successfully!'
        });
        fetchAllData();
      } else {
        setActionAlert({ type: 'error', text: data.message });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Operation failed' });
    }
  };

  // 4. تحديث حالة الطلبات المباشرة
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/update_order_status.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId, status: newStatus })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setActionAlert({
          type: 'success',
          text: lang === 'ar' ? 'تم تحديث حالة طلب الشراء بنجاح!' : 'Order status updated successfully!'
        });
        fetchAllData();
      } else {
        setActionAlert({ type: 'error', text: data.message });
      }
    } catch (err) {
      setActionAlert({ type: 'error', text: 'Operation failed' });
    }
  };

  // =============================================================================

  // ─────────────── LOGIN OVERLAY ───────────────
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername === 'stack-web' && adminPassword === '123456') {
      sessionStorage.setItem('benaa_admin_auth', 'true');
      setIsAdminAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError(lang === 'ar' ? 'اسم المستخدم أو كلمة المرور غير صحيحة.' : 'Invalid username or password.');
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-zinc-950' : 'bg-stone-100'}`}>
        <div className="w-full max-w-sm mx-4">
          <div className={`${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-stone-200'} border rounded-3xl p-8 shadow-2xl space-y-6`}>
            <div className="text-center space-y-2">
              <div className="inline-flex h-14 w-14 bg-zinc-900 dark:bg-amber-500 rounded-2xl items-center justify-center mx-auto shadow-lg">
                <ShieldAlert size={24} className="text-white dark:text-zinc-900 animate-pulse" />
              </div>
              <h1 className="font-black text-xl text-brand-dark">{lang === 'ar' ? 'لوحة التحكم المركزية' : 'Benaa Admin Portal'}</h1>
              <p className="text-[11px] text-brand-accent font-semibold">{lang === 'ar' ? 'يتطلب الوصول صلاحيات المشرف المعتمد.' : 'Restricted access — authorized personnel only.'}</p>
            </div>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-brand-accent uppercase mb-1.5">{lang === 'ar' ? 'اسم المستخدم' : 'Username'}</label>
                <input
                  type="text"
                  autoComplete="username"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="user-name"
                  className={`w-full h-11 px-4 ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-stone-50 border-stone-200 text-zinc-900'} border rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/40`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-brand-accent uppercase mb-1.5">{lang === 'ar' ? 'كلمة المرور' : 'Password'}</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••"
                  className={`w-full h-11 px-4 ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-stone-50 border-stone-200 text-zinc-900'} border rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/40`}
                />
              </div>
              {loginError && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <AlertCircle size={13} className="text-red-500 shrink-0" />
                  <span className="text-[11px] text-red-500 font-bold">{loginError}</span>
                </div>
              )}
              <button
                type="submit"
                className="w-full h-11 bg-zinc-900 dark:bg-amber-500 text-white dark:text-zinc-900 font-black text-sm rounded-xl hover:opacity-90 transition-all cursor-pointer tracking-wide"
              >
                {lang === 'ar' ? 'تسجيل الدخول والوصول' : 'Authenticate & Enter'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex ${theme === 'dark' ? 'bg-zinc-950 text-stone-100' : 'bg-stone-50 text-zinc-900'} antialiased font-sans`}>

      {/* SIDEBAR NAVIGATION CONTROL */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} shrink-0 bg-card-bg border-e border-brand-outline transition-all duration-300 relative flex flex-col justify-between p-4 z-40`}>
        <div className="space-y-8">
          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 bg-zinc-900 dark:bg-amber-500 rounded-xl flex items-center justify-center text-white dark:text-stone-950 shadow-sm">
              <ShieldAlert size={18} className="animate-pulse" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-black text-xs tracking-wider text-brand-dark uppercase">Benaa Central</h1>
                <span className="text-[9px] text-brand-accent block font-bold">CONTROL OVERRIDE v2.0</span>
              </div>
            )}
          </div>

          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('Dashboard')}
              className={`w-full flex items-center gap-3 h-11 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'Dashboard' ? 'bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950' : 'text-brand-accent hover:bg-card-accent-bg'}`}
            >
              <BarChart3 size={16} />
              {sidebarOpen && <span>{lang === 'ar' ? 'لوحة المراقبة العامة' : 'Telemetry Dashboard'}</span>}
            </button>

            <button
              onClick={() => setActiveTab('Catalog')}
              className={`w-full flex items-center gap-3 h-11 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'Catalog' ? 'bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950' : 'text-brand-accent hover:bg-card-accent-bg'}`}
            >
              <Package size={16} />
              {sidebarOpen && <span>{lang === 'ar' ? 'كتالوج المواد المركزي' : 'Materials Supply Matrix'}</span>}
            </button>

            <button
              onClick={() => setActiveTab('Orders')}
              className={`w-full flex items-center gap-3 h-11 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'Orders' ? 'bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950' : 'text-brand-accent hover:bg-card-accent-bg'}`}
            >
              <ShoppingCart size={16} />
              {sidebarOpen && <span>{lang === 'ar' ? 'سجلات طلبات الشراء' : 'Procurement Orders'}</span>}
            </button>

            <button
              onClick={() => setActiveTab('BenaaCore')}
              className={`w-full flex items-center gap-3 h-11 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'BenaaCore' ? 'bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950' : 'text-brand-accent hover:bg-card-accent-bg'}`}
            >
              <Building2 size={16} />
              {sidebarOpen && <span>{lang === 'ar' ? 'نظام بناء التشغيلي' : 'Benaa Core Logistics'}</span>}
            </button>

            <button
              onClick={() => setActiveTab('Settings')}
              className={`w-full flex items-center gap-3 h-11 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'Settings' ? 'bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950' : 'text-brand-accent hover:bg-card-accent-bg'}`}
            >
              <Settings size={16} />
              {sidebarOpen && <span>{lang === 'ar' ? 'المعاملات والتهيئة' : 'System Coordinates'}</span>}
            </button>
          </nav>
        </div>

        <div className="pt-4 border-t border-brand-outline space-y-3">
          {sidebarOpen && (
            <div className="bg-card-accent-bg p-2.5 rounded-xl border border-brand-outline">
              <span className="text-[9px] font-bold text-brand-accent uppercase tracking-wider block mb-1">{lang === 'ar' ? 'امتيازات الوصول الحالي:' : 'Active Authority Core'}</span>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as AdminRole)}
                className="w-full bg-card-bg text-[11px] font-bold text-brand-dark rounded-md h-7 px-1 focus:outline-none border border-brand-outline"
              >
                <option value="System Admin">System Admin</option>
                <option value="Sales Representative">Sales Representative</option>
                <option value="Supply Chain Manager">Supply Chain Core</option>
              </select>
            </div>
          )}
          <button
            onClick={() => {
              setIsAdminAuthenticated(false);
              sessionStorage.removeItem('benaa_admin_auth');
              setActionAlert({ type: 'info', text: lang === 'ar' ? 'تم تسجيل الخروج بنجاح.' : 'Logged out of admin panel successfully.' });
            }}
            className="w-full flex items-center gap-3 h-10 px-3 text-red-500 hover:bg-red-500/5 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut size={16} />
            {sidebarOpen && <span>{lang === 'ar' ? 'قطع الاتصال المركزي' : 'Revoke Session'}</span>}
          </button>
        </div>
      </aside>

      {/* VIEWPORT CONTROLLER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">

        {/* INTERACTION NOTIFICATION BANNER */}
        {actionAlert && (
          <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg border animate-bounce ${actionAlert.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : actionAlert.type === 'error' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>
            <AlertCircle size={16} />
            <span className="text-xs font-bold">{actionAlert.text}</span>
          </div>
        )}

        <header className="h-16 shrink-0 bg-card-bg border-b border-brand-outline px-6 flex items-center justify-between z-30 sticky top-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-card-accent-bg rounded-xl text-brand-accent cursor-pointer">
              <Menu size={18} />
            </button>
            <div className="text-start">
              <h2 className="font-black text-sm text-brand-dark">{lang === 'ar' ? 'مرفأ التحكم المركزي للمنصة' : 'Root Control Deck'}</h2>
              <p className="text-[10px] text-brand-accent font-semibold">{lang === 'ar' ? 'مراقبة وتعديل المخزون، سجلات المبيعات، ومراجعة تراخيص المهندسين المقيدين.' : 'Override system logs, deploy updates, adjust parameters live.'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-card-accent-bg border border-brand-outline h-9 px-3 rounded-xl text-[10px] font-black uppercase text-brand-accent">
            <Activity size={12} className="text-emerald-500 animate-spin" />
            <span>NODE_OK: 200_SUCCESS</span>
          </div>
        </header>

        <main className="p-6 space-y-6">

          {/* TAB 1: OVERVIEW TELEMETRY DASHBOARD */}
          {activeTab === 'Dashboard' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card-bg border border-brand-outline rounded-2xl p-4 flex items-center justify-between shadow-sm text-start">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-brand-accent uppercase block">{lang === 'ar' ? 'إجمالي المبيعات المعتمدة' : 'Gross Commercial Volume'}</span>
                    <h4 className="text-xl font-black text-brand-dark tracking-tight">$0.00</h4>
                    <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-1">
                      <TrendingUp size={10} /> +0% {lang === 'ar' ? 'هذا الأسبوع' : 'vs last cycle'}
                    </span>
                  </div>
                  <div className="h-11 w-11 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center"><DollarSign size={20} /></div>
                </div>

                <div className="bg-card-bg border border-brand-outline rounded-2xl p-4 flex items-center justify-between shadow-sm text-start">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-brand-accent uppercase block">{lang === 'ar' ? 'المنتجات في المستودع' : 'Active Catalog SKUs'}</span>
                    <h4 className="text-xl font-black text-brand-dark tracking-tight">{products.length}</h4>
                    <span className="text-[9px] font-bold text-brand-accent block">{lang === 'ar' ? 'العناصر الإنشائية النشطة' : 'Monitored stock objects'}</span>
                  </div>
                  <div className="h-11 w-11 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center"><Package size={20} /></div>
                </div>

                <div className="bg-card-bg border border-brand-outline rounded-2xl p-4 flex items-center justify-between shadow-sm text-start">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-brand-accent uppercase block">{lang === 'ar' ? 'طلبات الشراء الجارية' : 'Pending Manifests'}</span>
                    <h4 className="text-xl font-black text-brand-dark tracking-tight">{orders.length}</h4>
                    <span className="text-[9px] font-bold text-amber-500 flex items-center gap-1"><Clock size={10} /> {lang === 'ar' ? 'تنتظر المراجعة المالية' : 'Awaiting confirmation'}</span>
                  </div>
                  <div className="h-11 w-11 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center"><ShoppingCart size={20} /></div>
                </div>

                <div className="bg-card-bg border border-brand-outline rounded-2xl p-4 flex items-center justify-between shadow-sm text-start">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-brand-accent uppercase block">{lang === 'ar' ? 'المشاريع النشطة باليمن' : 'Deployed Infrastructures'}</span>
                    <h4 className="text-xl font-black text-brand-dark tracking-tight">{projects.length}</h4>
                    <span className="text-[9px] font-bold text-purple-500 flex items-center gap-1"><Building2 size={10} /> {lang === 'ar' ? 'تحت الإشراف الهندسي' : 'Under active validation'}</span>
                  </div>
                  <div className="h-11 w-11 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center"><Briefcase size={20} /></div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CENTRAL CATALOG SKUs OVERRIDE */}
          {activeTab === 'Catalog' && (
            <div className="bg-card-bg border border-brand-outline rounded-3xl p-5 text-start shadow-sm space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-extrabold text-[15px] text-brand-dark">{lang === 'ar' ? 'كتالوج المواد والحديد المسجل' : 'Structural Materials Catalog Matrix'}</h3>
                  <p className="text-xs text-brand-accent font-semibold">{lang === 'ar' ? 'إضافة وتعديل أسعار الحديد والمواد الإنشائية المربوطة بمستودعات صنعاء المركزية.' : 'Inject core product nodes, adjust metrics values directly.'}</p>
                </div>
                <button
                  onClick={() => setIsProductModalOpen(true)}
                  className="h-10 px-4 bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-opacity-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus size={14} />
                  {lang === 'ar' ? 'إدراج مادة إنشائية جديدة' : 'Inject Product Node'}
                </button>
              </div>

              {isProductModalOpen && (
                <form onSubmit={handleAddProduct} className="p-4 bg-card-accent-bg border border-brand-outline rounded-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'الاسم بالعربية:' : 'Arabic Title:'}</label>
                    <input type="text" value={newProduct.nameAr} onChange={(e) => setNewProduct({ ...newProduct, nameAr: e.target.value })} className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'الاسم بالإنجليزية:' : 'English Title:'}</label>
                    <input type="text" value={newProduct.nameEn} onChange={(e) => setNewProduct({ ...newProduct, nameEn: e.target.value })} className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'الفئة الفنية:' : 'Category Group:'}</label>
                    <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none">
                      <option value="Steel">حديد تسليح (Steel)</option>
                      <option value="Cement">أسمنت وبلك (Cement)</option>
                      <option value="Gravel">حصى وركام (Aggregate)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'سعر الوحدة ($):' : 'Unit Price ($):'}</label>
                    <input type="number" step="0.01" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'الكمية المتوفرة بالمخزن:' : 'Initial Quantity Stock:'}</label>
                    <input type="number" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'المورد المصنع للسلعة:' : 'Supplier Brand Name:'}</label>
                    <input type="text" value={newProduct.supplier} onChange={(e) => setNewProduct({ ...newProduct, supplier: e.target.value })} className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                  </div>
                  <div className="sm:col-span-2 md:col-span-3">
                    <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'رابط صورة المنتج (URL):' : 'Product Image URL:'}</label>
                    <input type="url" value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} placeholder="https://example.com/image.jpg" className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                    {newProduct.image && <img src={newProduct.image} alt="preview" className="mt-2 h-16 w-16 rounded-xl object-cover border border-brand-outline" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
                  </div>
                  <div className="sm:col-span-2 md:col-span-3 flex justify-end gap-2">
                    <button type="button" onClick={() => setIsProductModalOpen(false)} className="h-9 px-4 bg-transparent text-brand-accent border border-brand-outline font-bold text-xs rounded-xl cursor-pointer">{lang === 'ar' ? 'إلغاء الأمر' : 'Abort'}</button>
                    <button type="submit" className="h-9 px-5 bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950 font-bold text-xs rounded-xl cursor-pointer">{lang === 'ar' ? 'حفظ وتأكيد الإدراج تلقائياً' : 'Commit Node'}</button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-brand-outline rounded-2xl">
                <table className="w-full border-collapse text-start text-xs" style={{ minWidth: '850px' }}>
                  <thead>
                    <tr className="bg-card-accent-bg border-b border-brand-outline text-brand-accent font-black uppercase text-[10px]">
                      <th className="p-4 text-start">{lang === 'ar' ? 'معرف المادة' : 'SKU ID'}</th>
                      <th className="p-4 text-start">{lang === 'ar' ? 'العنصر الإنشائي' : 'Material Designation'}</th>
                      <th className="p-4 text-start">{lang === 'ar' ? 'التصنيف الفني' : 'Category'}</th>
                      <th className="p-4 text-start">{lang === 'ar' ? 'سعر الطن/الوحدة' : 'Unit Valuation'}</th>
                      <th className="p-4 text-start">{lang === 'ar' ? 'المخزون الاحتياطي' : 'Available Vol'}</th>
                      <th className="p-4 text-start">{lang === 'ar' ? 'المصنع / المورد' : 'Supplier Chain'}</th>
                      <th className="p-4 text-center">{lang === 'ar' ? 'الإجراءات' : 'Override Tool'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-outline font-semibold text-brand-dark">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-card-accent-bg/40 transition-colors">
                        <td className="p-4 font-mono text-[10px] text-brand-accent">{prod.id}</td>
                        <td className="p-4">{lang === 'ar' ? prod.nameAr : prod.nameEn}</td>
                        <td className="p-4"><span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-md text-[10px]">{prod.category}</span></td>
                        <td className="p-4 text-emerald-500">${prod.price.toFixed(2)}</td>
                        <td className="p-4">{prod.stock} {lang === 'ar' ? prod.unit_ar : prod.unit_en}</td>
                        <td className="p-4 text-brand-accent">{prod.supplier || 'N/A'}</td>
                        <td className="p-4 flex justify-center gap-1.5">
                          <button onClick={() => handleDeleteProduct(prod.id)} className="p-1.5 text-red-500 hover:bg-red-500/5 rounded-lg cursor-pointer"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* TAB 3: PROCUREMENT ORDERS LEDGER */}
          {activeTab === 'Orders' && (
            <div className="space-y-6 animate-fade-in">

              {/* Orders Table */}
              <div className="bg-card-bg border border-brand-outline rounded-3xl p-5 text-start shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-[15px] text-brand-dark">
                      {lang === 'ar' ? 'سجلات طلبات الشراء الواردة' : 'Incoming Procurement Manifests'}
                    </h3>
                    <p className="text-xs text-brand-accent font-semibold">
                      {lang === 'ar' ? 'عرض وتحديث حالة جميع طلبات الشراء المسجلة من العملاء والمقاولين.' : 'Review, approve or reject incoming client purchase orders from the ledger.'}
                    </p>
                  </div>
                  <button
                    onClick={() => fetchAllData()}
                    className="h-9 px-4 bg-card-accent-bg border border-brand-outline text-brand-accent font-bold text-xs rounded-xl hover:bg-opacity-90 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw size={13} />
                    {lang === 'ar' ? 'تحديث البيانات' : 'Refresh'}
                  </button>
                </div>

                {loading ? (
                  <div className="py-12 text-center text-brand-accent text-xs font-bold animate-pulse">
                    {lang === 'ar' ? 'جارٍ تحميل سجلات الطلبات...' : 'Loading procurement records...'}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center text-brand-accent text-xs font-bold border border-dashed border-brand-outline rounded-2xl">
                    <ShoppingCart size={32} className="mx-auto mb-3 opacity-30" />
                    {lang === 'ar' ? 'لا توجد طلبات شراء مسجلة حتى الآن.' : 'No procurement orders found in the ledger.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-brand-outline rounded-2xl">
                    <table className="w-full border-collapse text-start text-xs" style={{ minWidth: '850px' }}>
                      <thead>
                        <tr className="bg-card-accent-bg border-b border-brand-outline text-brand-accent font-black uppercase text-[10px]">
                          <th className="p-4 text-start">{lang === 'ar' ? 'رقم الطلب' : 'Order ID'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'بيانات العميل' : 'Client Details'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'ملخص المواد المطلوبة' : 'Products Summary'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'القيمة الإجمالية' : 'Total Amount'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-outline font-semibold text-brand-dark">
                        {orders.map((order) => (
                          <tr key={order.id} className="hover:bg-card-accent-bg/40 transition-colors">
                            <td className="p-4 font-mono text-[10px] text-brand-accent">{order.id}</td>
                            <td className="p-4">
                              <div className="font-extrabold">{order.customerName}</div>
                              <div className="text-[10px] text-brand-accent font-bold flex items-center gap-1">
                                <PhoneCall size={9} /> {order.customerPhone}
                              </div>
                            </td>
                            <td className="p-4 max-w-[200px]">
                              <div className="text-[11px] text-brand-dark truncate" title={order.products}>
                                {order.products || (lang === 'ar' ? 'بدون تفاصيل' : 'No details')}
                              </div>
                            </td>
                            <td className="p-4 text-emerald-500 font-bold">
                              ${(order.totalAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="p-4 text-center">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${order.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' :
                                order.status === 'Supplied' ? 'bg-blue-500/10 text-blue-500' :
                                  order.status === 'Under Review' ? 'bg-amber-500/10 text-amber-500' :
                                    'bg-zinc-500/10 text-zinc-500'
                                }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <select
                                  value={order.status}
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                  className="bg-card-bg border border-brand-outline rounded-lg h-8 px-2 text-[10px] font-bold text-brand-dark focus:outline-none cursor-pointer"
                                >
                                  <option value="New">{lang === 'ar' ? 'جديد' : 'New'}</option>
                                  <option value="Under Review">{lang === 'ar' ? 'قيد المراجعة' : 'Under Review'}</option>
                                  <option value="Supplied">{lang === 'ar' ? 'تم التوريد' : 'Supplied'}</option>
                                  <option value="Completed">{lang === 'ar' ? 'مكتمل' : 'Completed'}</option>
                                </select>
                                <button
                                  onClick={() => handleDeleteOrder(order.id)}
                                  title={lang === 'ar' ? 'حذف الطلب' : 'Delete Order'}
                                  className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Payment Receipts Table */}
              <div className="bg-card-bg border border-brand-outline rounded-3xl p-5 text-start shadow-sm space-y-5">
                <div>
                  <h3 className="font-extrabold text-[15px] text-brand-dark">
                    {lang === 'ar' ? 'سندات وإيصالات الدفع المرفوعة' : 'Uploaded Payment Receipts & Vouchers'}
                  </h3>
                  <p className="text-xs text-brand-accent font-semibold">
                    {lang === 'ar' ? 'اعتماد أو رفض سندات الدفع المرفوعة من العملاء للطلبات المسجلة.' : 'Approve or reject client-uploaded payment proofs linked to specific orders.'}
                  </p>
                </div>

                {receipts.length === 0 ? (
                  <div className="py-10 text-center text-brand-accent text-xs font-bold border border-dashed border-brand-outline rounded-2xl">
                    <Wallet size={32} className="mx-auto mb-3 opacity-30" />
                    {lang === 'ar' ? 'لا توجد سندات دفع مرفوعة.' : 'No payment receipts found.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-brand-outline rounded-2xl">
                    <table className="w-full border-collapse text-start text-xs">
                      <thead>
                        <tr className="bg-card-accent-bg border-b border-brand-outline text-brand-accent font-black uppercase text-[10px]">
                          <th className="p-4 text-start">{lang === 'ar' ? 'معرف السند' : 'Receipt ID'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'رقم الطلب المرتبط' : 'Linked Order'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'رقم العملية' : 'Transaction No'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الاعتماد' : 'Approval'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-outline font-semibold text-brand-dark">
                        {receipts.map((rec: any) => (
                          <tr key={rec.id} className="hover:bg-card-accent-bg/40 transition-colors">
                            <td className="p-4 font-mono text-[10px] text-brand-accent">#{rec.id}</td>
                            <td className="p-4 font-mono text-[10px] text-brand-accent">{rec.order_id}</td>
                            <td className="p-4">{rec.payment_method}</td>
                            <td className="p-4 font-mono text-[10px]">{rec.transaction_no}</td>
                            <td className="p-4 text-emerald-500 font-bold">
                              ${parseFloat(rec.amount || '0').toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="p-4 text-center">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${rec.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-500' :
                                rec.status === 'Rejected' ? 'bg-red-500/10 text-red-500' :
                                  'bg-amber-500/10 text-amber-500'
                                }`}>
                                {rec.status}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              {rec.status === 'Pending' ? (
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => handleUpdateReceiptStatus(rec.id, 'Approved')}
                                    title={lang === 'ar' ? 'اعتماد' : 'Approve'}
                                    className="p-1.5 text-emerald-500 hover:bg-emerald-500/10 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <CheckCircle size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleUpdateReceiptStatus(rec.id, 'Rejected')}
                                    title={lang === 'ar' ? 'رفض' : 'Reject'}
                                    className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <Ban size={15} />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[10px] text-brand-accent font-bold">
                                  {rec.status === 'Approved' ? '✓ ' + (lang === 'ar' ? 'معتمد' : 'Approved') : '✗ ' + (lang === 'ar' ? 'مرفوض' : 'Rejected')}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: BENAA LOGISTICS SYSTEM */}

          {activeTab === 'BenaaCore' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-wrap gap-1 border-b border-brand-outline pb-px">
                <button
                  onClick={() => setActiveSubTab('Projects')}
                  className={`h-10 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${activeSubTab === 'Projects' ? 'border-zinc-900 text-zinc-900 dark:border-amber-500 dark:text-amber-500 font-extrabold' : 'border-transparent text-brand-accent'}`}
                >
                  {lang === 'ar' ? 'سجل طلبات المشاريع المعروضة' : 'Public Infrastructure Demands'}
                </button>
                <button
                  onClick={() => setActiveSubTab('Consultants')}
                  className={`h-10 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${activeSubTab === 'Consultants' ? 'border-zinc-900 text-zinc-900 dark:border-amber-500 dark:text-amber-500 font-extrabold' : 'border-transparent text-brand-accent'}`}
                >
                  {lang === 'ar' ? 'دليل وبطاقات المهندسين' : 'Engineering Consultants Roster'}
                </button>
                <button
                  onClick={() => setActiveSubTab('Consultations')}
                  className={`h-10 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${activeSubTab === 'Consultations' ? 'border-zinc-900 text-zinc-900 dark:border-amber-500 dark:text-amber-500 font-extrabold' : 'border-transparent text-brand-accent'}`}
                >
                  {lang === 'ar' ? 'طلبات الاستشارات الواردة' : 'Incoming Consultations'}
                </button>
              </div>

              {/* SUB TAB 1: INFRASTRUCTURE PROJECTS LIST */}
              {activeSubTab === 'Projects' && (
                <div className="bg-card-bg border border-brand-outline rounded-3xl p-5 text-start shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-extrabold text-[15px] text-brand-dark">{lang === 'ar' ? 'المشاريع الهندسية وطلبات البناء المطروحة' : 'Infrastructure Marketplace Deployment'}</h3>
                      <p className="text-xs text-brand-accent font-semibold">{lang === 'ar' ? 'مراجعة وتعديل طلبات البناء، الفيلات، والعماير السكنية المضافة مباشرة من واجهة المقاولين.' : 'Review architectural structural tenders, append new project nodes.'}</p>
                    </div>
                    <button
                      onClick={() => setIsProjectModalOpen(true)}
                      className="h-10 px-4 bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-opacity-95 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Plus size={14} />
                      {lang === 'ar' ? 'إضافة مشروع بناء جديد لقاعدة البيانات' : 'Deploy Tender Node'}
                    </button>
                  </div>

                  {isProjectModalOpen && (
                    <form onSubmit={handleAddProject} className="p-4 bg-card-accent-bg border border-brand-outline rounded-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'اسم المشروع بالكامل:' : 'Project Title Name:'}</label>
                        <input type="text" value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })} placeholder="فيلا سكنية دورين" className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'نوع البناء الكلي:' : 'Structural Classification:'}</label>
                        <input type="text" value={newProject.type} onChange={(e) => setNewProject({ ...newProject, type: e.target.value })} placeholder="فيلا / عمارة / هنجر" className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'المدينة / المحافظة باليمن:' : 'Yemen Region City:'}</label>
                        <input type="text" value={newProject.city} onChange={(e) => setNewProject({ ...newProject, city: e.target.value })} placeholder="صنعاء / تعز / عدن" className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'المساحة الكلية المقدرة (م²):' : 'Total Planned Area (sqm):'}</label>
                        <input type="text" value={newProject.area} onChange={(e) => setNewProject({ ...newProject, area: e.target.value })} placeholder="250" className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-brand-accent mb-1">{lang === 'ar' ? 'الميزانية الإجمالية المرصودة ($):' : 'Total Allocated Budget ($):'}</label>
                        <input type="text" value={newProject.budget} onChange={(e) => setNewProject({ ...newProject, budget: e.target.value })} placeholder="45000" className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none" />
                      </div>
                      <div className="sm:col-span-2 md:col-span-3 flex justify-end gap-2">
                        <button type="button" onClick={() => setIsProjectModalOpen(false)} className="h-9 px-4 bg-transparent text-brand-accent border border-brand-outline font-bold text-xs rounded-xl cursor-pointer">{lang === 'ar' ? 'إلغاء' : 'Cancel'}</button>
                        <button type="submit" className="h-9 px-5 bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950 font-bold text-xs rounded-xl cursor-pointer">{lang === 'ar' ? 'حفظ وتصدير مباشر لقاعدة البيانات' : 'Commit Project'}</button>
                      </div>
                    </form>
                  )}

                  <div className="overflow-x-auto border border-brand-outline rounded-2xl">
                    <table className="w-full border-collapse text-start text-xs" style={{ minWidth: '850px' }}>
                      <thead>
                        <tr className="bg-card-accent-bg border-b border-brand-outline text-brand-accent font-black uppercase text-[10px]">
                          <th className="p-4 text-start">{lang === 'ar' ? 'معرف السجل' : 'PROJECT ID'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'اسم ونوع المشروع' : 'Project Architecture Design'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'المحافظة الحالية' : 'Yemen Site Location'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'المساحة المقدرة' : 'Volumetric Area'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'الميزانية المرصودة' : 'Budget Capitalization'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الحالة التشغيلية' : 'Status Monitor'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-outline font-semibold text-brand-dark">
                        {projects.map((proj) => (
                          <tr key={proj.id} className="hover:bg-card-accent-bg/40 transition-colors">
                            <td className="p-4 font-mono text-[10px] text-brand-accent">{proj.id}</td>
                            <td className="p-4">
                              <div className="font-extrabold">{proj.title}</div>
                              <div className="text-[10px] text-brand-accent font-bold uppercase">{proj.type}</div>
                            </td>
                            <td className="p-4">{proj.city}</td>
                            <td className="p-4 font-mono text-[11px]">{proj.area} م²</td>
                            <td className="p-4 text-emerald-500 font-bold">${parseFloat(proj.budget).toLocaleString()}</td>
                            <td className="p-4 text-center">
                              <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 dark:text-amber-400 rounded-md text-[10px] font-bold">{proj.status}</span>
                            </td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => handleDeleteProject(proj.id)}
                                title={lang === 'ar' ? 'حذف المشروع' : 'Delete Project'}
                                className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB TAB 2: ENGINEERING CONSULTANTS DIRECTORY */}
              {activeSubTab === 'Consultants' && (
                <div className="bg-card-bg border border-brand-outline rounded-3xl p-5 text-start shadow-sm space-y-6">
                  <div>
                    <h3 className="font-extrabold text-[15px] text-brand-dark">{lang === 'ar' ? 'دليل وذمم مهندسي منصة بناء' : 'Engineering Consultants Directory'}</h3>
                    <p className="text-xs text-brand-accent font-semibold">{lang === 'ar' ? 'سجل تظافر عمل المهندسين الاستشاريين، وفعل حالتهم للظهور الفوري للجمهور.' : 'Register certified engineers, toggle public consultative deployment switcher.'}</p>
                  </div>

                  {/* Add consultant Form */}
                  <form onSubmit={handleAddEngineer} className="p-4 bg-card-accent-bg border border-brand-outline rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-1 md:col-span-2 text-xs font-black text-brand-accent uppercase border-b border-brand-outline pb-1">
                      {lang === 'ar' ? 'تعيين مهندس استشاري جديد معتمد' : 'Add New Authorized Structural Engineer'}
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-brand-accent uppercase mb-1">{lang === 'ar' ? 'اسم المهندس بالكامل:' : 'Full Name:'}</label>
                      <input
                        type="text"
                        placeholder="م. سامر بن أحمد الهادي"
                        value={newEngName}
                        onChange={(e) => setNewEngName(e.target.value)}
                        className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-brand-accent uppercase mb-1">{lang === 'ar' ? 'رقم الهاتف اليمني:' : 'Yemen Phone Contact:'}</label>
                      <input
                        type="text"
                        placeholder="+967 77X XXX XXX"
                        value={newEngPhone}
                        onChange={(e) => setNewEngPhone(e.target.value)}
                        className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none text-left"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-brand-accent uppercase mb-1">{lang === 'ar' ? 'المسمى الوظيفي والترخيص (عربي):' : 'Professional Profile (Ara):'}</label>
                      <input
                        type="text"
                        placeholder="مستشار التصاميم المعمارية وحساب الأحمال"
                        value={newEngTitleAr}
                        onChange={(e) => setNewEngTitleAr(e.target.value)}
                        className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-brand-accent uppercase mb-1">{lang === 'ar' ? 'المسمى الوظيفي والترخيص (إنجليزي):' : 'Professional Profile (Eng):'}</label>
                      <input
                        type="text"
                        placeholder="Senior Infrastructure Load Analyst"
                        value={newEngTitleEn}
                        onChange={(e) => setNewEngTitleEn(e.target.value)}
                        className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-brand-accent uppercase mb-1">{lang === 'ar' ? 'البريد الإلكتروني المهني لبناء:' : 'Administrator Email:'}</label>
                      <input
                        type="email"
                        placeholder="name.consultant@benaa-industrial.com"
                        value={newEngEmail}
                        onChange={(e) => setNewEngEmail(e.target.value)}
                        className="w-full h-10 px-3 bg-card-bg border border-brand-outline rounded-xl text-xs font-semibold text-brand-dark focus:outline-none text-left"
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        className="h-10 px-6 bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-opacity-95 transition-all cursor-pointer"
                      >
                        {lang === 'ar' ? 'اعتماد وإصدار ترخيص المنصة' : 'Enforce Professional Registration'}
                      </button>
                    </div>
                  </form>

                  {/* Consultants Display Table */}
                  <div className="overflow-x-auto border border-brand-outline rounded-2xl">
                    <table className="w-full border-collapse text-start text-xs" style={{ minWidth: '850px' }}>
                      <thead>
                        <tr className="bg-card-accent-bg border-b border-brand-outline text-brand-accent font-black uppercase text-[10px]">
                          <th className="p-4 text-start">{lang === 'ar' ? 'المهندس المستشار' : 'Consultant Profile'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'التخصص المعتمد' : 'Specialization'}</th>
                          <th className="p-4 text-start">{lang === 'ar' ? 'قنوات الاتصال' : 'Contact Vectors'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الخبرة الميدانية' : 'Seniority Metric'}</th>
                          <th className="p-4 text-center">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-outline font-semibold text-brand-dark">
                        {engineers.map((eng) => (
                          <tr key={eng.id} className="hover:bg-card-accent-bg/40 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img src={eng.image} alt={eng.name} className="w-8 h-8 rounded-full object-cover border border-brand-outline" />
                                <div>
                                  <div className="font-extrabold">{eng.name}</div>
                                  <div className="text-[9px] font-mono text-brand-accent">{eng.id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-brand-dark">{eng.expert}</td>
                            <td className="p-4">
                              <div>{eng.phone}</div>
                              <div className="text-[10px] text-brand-accent font-bold">{eng.email}</div>
                            </td>
                            <td className="p-4 text-center">
                              <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-md text-[10px] font-bold">{eng.experience} {lang === 'ar' ? 'سنوات' : 'Years'}</span>
                            </td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => handleDeleteConsultant(eng.id)}
                                title={lang === 'ar' ? 'حذف المهندس' : 'Delete Consultant'}
                                className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB TAB 3: INCOMING CONSULTATIONS */}
              {activeSubTab === 'Consultations' && (
                <div className="bg-card-bg border border-brand-outline rounded-3xl p-5 text-start shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="font-extrabold text-[15px] text-brand-dark">{lang === 'ar' ? 'طلبات الاستشارات الهندسية الواردة' : 'Incoming Engineering Consultation Requests'}</h3>
                      <p className="text-xs text-brand-accent font-semibold">{lang === 'ar' ? 'مراجعة ومتابعة جميع الاستشارات المرسلة من العملاء عبر بوابة المهندسين.' : 'Review all client-submitted consultation requests from the engineers portal.'}</p>
                    </div>
                    <button
                      onClick={() => fetchAllData()}
                      className="h-9 px-4 bg-card-accent-bg border border-brand-outline text-brand-accent font-bold text-xs rounded-xl hover:bg-opacity-90 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw size={13} />
                      {lang === 'ar' ? 'تحديث' : 'Refresh'}
                    </button>
                  </div>

                  {loading ? (
                    <div className="py-12 text-center text-brand-accent text-xs font-bold animate-pulse">
                      {lang === 'ar' ? 'جارٍ تحميل الاستشارات...' : 'Loading consultation records...'}
                    </div>
                  ) : consultations.length === 0 ? (
                    <div className="py-12 text-center text-brand-accent text-xs font-bold border border-dashed border-brand-outline rounded-2xl">
                      <PhoneCall size={32} className="mx-auto mb-3 opacity-30" />
                      {lang === 'ar' ? 'لا توجد استشارات مسجلة حتى الآن.' : 'No consultation requests recorded yet.'}
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-brand-outline rounded-2xl">
                      <table className="w-full border-collapse text-start text-xs" style={{ minWidth: '850px' }}>
                        <thead>
                          <tr className="bg-card-accent-bg border-b border-brand-outline text-brand-accent font-black uppercase text-[10px]">
                            <th className="p-4 text-start">{lang === 'ar' ? 'المعرف' : 'ID'}</th>
                            <th className="p-4 text-start">{lang === 'ar' ? 'اسم العميل' : 'Customer Name'}</th>
                            <th className="p-4 text-start">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</th>
                            <th className="p-4 text-start">{lang === 'ar' ? 'رقم الهاتف' : 'Phone'}</th>
                            <th className="p-4 text-start">{lang === 'ar' ? 'رسالة الاستشارة' : 'Message'}</th>
                            <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                            <th className="p-4 text-center">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-outline font-semibold text-brand-dark">
                          {consultations.map((con: any) => (
                            <tr key={con.id} className="hover:bg-card-accent-bg/40 transition-colors">
                              <td className="p-4 font-mono text-[10px] text-brand-accent">#{con.id}</td>
                              <td className="p-4 font-extrabold">{con.customer_name}</td>
                              <td className="p-4 text-brand-accent text-[10px] font-bold">{con.customer_email}</td>
                              <td className="p-4 font-mono text-[11px]">{con.customer_phone}</td>
                              <td className="p-4 max-w-[220px]">
                                <div className="text-[11px] text-brand-dark line-clamp-2" title={con.message}>{con.message}</div>
                              </td>
                              <td className="p-4 text-center">
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${con.status === 'Reviewed' ? 'bg-emerald-500/10 text-emerald-500' :
                                    con.status === 'In Progress' ? 'bg-blue-500/10 text-blue-500' :
                                      'bg-amber-500/10 text-amber-500'
                                  }`}>
                                  {con.status || 'Pending'}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                <button
                                  onClick={() => handleDeleteConsultation(con.id)}
                                  title={lang === 'ar' ? 'حذف الاستشارة' : 'Delete Consultation'}
                                  className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: GLOBAL GENERAL SYSTEM CONFIGURATION */}
          {activeTab === 'Settings' && (
            <div className="bg-card-bg border border-brand-outline rounded-3xl p-5 text-start shadow-sm max-w-2xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-[15px] text-brand-dark">{lang === 'ar' ? 'التهيئة العامة والإعدادات التشغيلية' : 'System Coordinates Configuration'}</h3>
                <p className="text-xs text-brand-accent font-semibold">{lang === 'ar' ? 'تعديل المعاملات المركزية، العتبات المالية وحالة الربط الشبكي التلقائي.' : 'Adjust global threshold limits, toggle central catalog automatons.'}</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-card-accent-bg border border-brand-outline rounded-2xl space-y-4">
                  <div className="text-xs font-black text-brand-accent uppercase border-b border-brand-outline pb-1">⚙️ {lang === 'ar' ? 'معاملات المزامنة وقواعد البيانات' : 'Relational Database Middleware Parameters'}</div>

                  <div className="divide-y divide-brand-outline">
                    <div className="py-3 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold block">{lang === 'ar' ? 'تخطي فحص القيود تلقائياً (FOREIGN_KEY_CHECKS)' : 'Override Child Relations Switcher'}</span>
                        <span className="text-[10px] text-brand-accent block">{lang === 'ar' ? 'تسمح بإدخال طلبات الشراء والمشاريع دون إجبارية وجود حساب مستخدم مسجل مسبقاً.' : 'Allows inserting orders/projects without strict user entity verification.'}</span>
                      </div>
                      <div className="h-5 w-9 bg-emerald-500 rounded-full p-0.5 flex items-center justify-end cursor-pointer"><div className="h-4 w-4 bg-white rounded-full"></div></div>
                    </div>

                    <div className="py-3 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold block">{lang === 'ar' ? 'الخصم الآلي لكتالوج المواد والكميات' : 'Automated Catalog Deductions'}</span>
                        <span className="text-[10px] text-brand-accent block">{lang === 'ar' ? 'الخصم التلقائي لكميات المواد والحديد من الكتالوج المركزي بعد تأكيد السند.' : 'Deducts quantities immediately when payment status changes to Approved.'}</span>
                      </div>
                      <button type="button" className="w-10 h-5 bg-emerald-500 rounded-full p-0.5 transition-colors"><div className="w-4 h-4 bg-white rounded-full translate-x-5" /></button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActionAlert({ type: 'success', text: lang === 'ar' ? 'تم حفظ وضبط الإعدادات العامة للموقع!' : 'Central coordinates parameters successfully saved.' })}
                    className="h-11 px-6 bg-zinc-900 text-white dark:bg-amber-500 dark:text-stone-950 font-bold uppercase tracking-wider rounded-xl hover:bg-opacity-95 transition-all cursor-pointer"
                  >
                    {lang === 'ar' ? 'حفظ وضبط التهيئة الجارية' : 'Apply Settings Configuration'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}