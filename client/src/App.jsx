import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, Download, Trash2, Edit3, Plus, Shield, 
  ExternalLink, HardDrive, Key, X, Laptop, FileText, MessageSquarePlus, QrCode, Copy, Check 
} from 'lucide-react';

const API_BASE = '/api/software';

const CATEGORIES = ['All', 'Development', 'Office', 'Design'];

// Yahan Sir Owais aur Sir Awais ke actual WhatsApp numbers daalein (country code ke saath, bina '+' ya spaces ke)
// Example: '923001234567'
const WHATSAPP_CONTACTS = [
  {
    name: 'Sir Owais',
    role: 'Support / Contact',
    phone: '923000000001',
    defaultMessage: 'Assalam-o-Alaikum Sir Owais, mujhe website / software ke silsile mein baat karni thi.'
  },
  {
    name: 'Sir Awais',
    role: 'Support / Contact',
    phone: '923000000002',
    defaultMessage: 'Assalam-o-Alaikum Sir Awais, mujhe website / software ke silsile mein baat karni thi.'
  }
];

function WhatsAppIcon({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.613 4.647 1.778 6.671L2.56 29.333l6.835-1.792a13.26 13.26 0 0 0 6.609 1.792h.006c7.363 0 13.337-5.973 13.337-13.337 0-3.568-1.39-6.922-3.913-9.445a13.255 13.255 0 0 0-9.43-3.884zm7.826 18.926c-.327.921-1.896 1.76-2.646 1.873-.677.101-1.533.144-2.473-.155-.57-.181-1.3-.422-2.238-.826-3.937-1.7-6.508-5.664-6.705-5.927-.197-.263-1.601-2.13-1.601-4.063 0-1.933 1.013-2.883 1.373-3.277.36-.394.787-.493 1.05-.493.263 0 .525.003.755.014.242.012.567-.092.887.676.327.787 1.115 2.719 1.213 2.916.098.197.164.427.033.69-.131.263-.197.427-.394.657-.197.23-.414.514-.591.69-.197.197-.402.411-.173.805.23.394 1.022 1.686 2.195 2.731 1.508 1.345 2.78 1.762 3.174 1.959.394.197.624.164.854-.098.23-.263.985-1.148 1.248-1.542.263-.394.525-.328.887-.197.36.131 2.295 1.083 2.689 1.28.394.197.656.295.755.459.098.164.098.952-.23 1.873z" />
    </svg>
  );
}

export default function App() {
  const [softwares, setSoftwares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWhatsAppMenu, setShowWhatsAppMenu] = useState(false);

  // QR Code Modal State
  const [qrSoftware, setQrSoftware] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Request Software Modal State
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    softwareName: '',
    version: '',
    os: 'Windows 64-bit',
    notes: '',
    recipientIndex: 0
  });
  
  // Admin states
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  
  // Modal states for Add & Edit
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedSoftware, setSelectedSoftware] = useState(null);

  // Form State
  const initialForm = {
    title: '',
    description: '',
    category: 'Development',
    version: '1.0.0',
    os: 'Windows 64-bit',
    fileSize: 'N/A',
    driveUrl: '',
    instructions: '1. Download setup. 2. Run as administrator. 3. Follow default prompts.'
  };
  const [formData, setFormData] = useState(initialForm);

  // Keyboard shortcut Ctrl + Alt + A for admin
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        if (isAdmin) {
          setIsAdmin(false);
          setAdminPin('');
        } else {
          setShowAdminPinModal(true);
          setPinError('');
          setAdminPinInput('');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdmin]);

  const fetchSoftwares = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_BASE, {
        params: {
          category: selectedCategory,
          search: searchQuery
        }
      });
      setSoftwares(res.data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSoftwares();
  }, [selectedCategory, searchQuery]);

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setVerifyingPin(true);
    setPinError('');
    try {
      await axios.post('/api/admin/verify', { pin: adminPinInput });
      setAdminPin(adminPinInput);
      setIsAdmin(true);
      setShowAdminPinModal(false);
      setAdminPinInput('');
    } catch (err) {
      setPinError(err.response?.data?.error || 'Invalid PIN code');
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setShowAddModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      title: item.title || '',
      description: item.description || '',
      category: item.category || 'Development',
      version: item.version || '',
      os: item.os || 'Windows 64-bit',
      fileSize: item.fileSize || '',
      driveUrl: item.driveUrl || '',
      instructions: item.instructions || ''
    });
    setShowAddModal(true);
  };

  const handleSaveSoftware = async (e) => {
    e.preventDefault();
    const config = { headers: { 'x-admin-pin': adminPin } };
    try {
      if (editingId) {
        await axios.put(`${API_BASE}/${editingId}`, formData, config);
      } else {
        await axios.post(API_BASE, formData, config);
      }
      setShowAddModal(false);
      setEditingId(null);
      setFormData(initialForm);
      fetchSoftwares();
    } catch (err) {
      alert(`Error saving software: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this software?')) return;
    try {
      await axios.delete(`${API_BASE}/${id}`, {
        headers: { 'x-admin-pin': adminPin }
      });
      fetchSoftwares();
    } catch (err) {
      alert(`Error deleting: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleDownload = async (software) => {
    try {
      await axios.post(`${API_BASE}/${software._id}/download`);
      window.open(software.directDownloadUrl || software.driveUrl, '_blank');
      fetchSoftwares();
    } catch (err) {
      console.error(err);
      window.open(software.driveUrl, '_blank');
    }
  };

  const handleDownloadNotes = (software) => {
    if (!software.instructions) return;
    const element = document.createElement("a");
    const file = new Blob([
      `=== ${software.title.toUpperCase()} - INSTALLATION NOTES ===\n`,
      `Version: ${software.version || 'N/A'}\n`,
      `Platform: ${software.os || 'N/A'}\n`,
      `Category: ${software.category || 'N/A'}\n\n`,
      `INSTRUCTIONS:\n`,
      `${software.instructions}\n\n`,
      `Direct Download Link:\n${software.directDownloadUrl || software.driveUrl || 'N/A'}\n`
    ], { type: 'text/plain;charset=utf-8' });
    
    element.href = URL.createObjectURL(file);
    element.download = `${software.title.replace(/\s+/g, '_')}_Install_Notes.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleOpenQrModal = (software) => {
    setCopiedLink(false);
    setQrSoftware(software);
  };

  const handleCopyQrLink = async (url) => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const openWhatsAppContact = (contact) => {
    const cleanPhone = contact.phone.replace(/\D/g, '');
    const textParam = contact.defaultMessage
      ? `?text=${encodeURIComponent(contact.defaultMessage)}`
      : '';
    window.open(`https://wa.me/${cleanPhone}${textParam}`, '_blank', 'noopener,noreferrer');
    setShowWhatsAppMenu(false);
  };

  const handleOpenRequestModal = (prefillName = '') => {
    setRequestForm({
      softwareName: prefillName,
      version: '',
      os: 'Windows 64-bit',
      notes: '',
      recipientIndex: 0
    });
    setShowRequestModal(true);
  };

  const handleSendSoftwareRequest = (e) => {
    e.preventDefault();
    const contact = WHATSAPP_CONTACTS[requestForm.recipientIndex] || WHATSAPP_CONTACTS[0];
    const cleanPhone = contact.phone.replace(/\D/g, '');

    const lines = [
      `Assalam-o-Alaikum ${contact.name},`,
      `Mujhe website par ek naya software request karna hai:`,
      ``,
      `*Software Name:* ${requestForm.softwareName.trim()}`,
      requestForm.version.trim() ? `*Version:* ${requestForm.version.trim()}` : null,
      `*Platform / OS:* ${requestForm.os.trim() || 'Windows 64-bit'}`,
      requestForm.notes.trim() ? `*Details:* ${requestForm.notes.trim()}` : null
    ].filter(Boolean);

    const message = lines.join('\n');
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    setShowRequestModal(false);
  };

  const activeQrUrl = qrSoftware ? (qrSoftware.directDownloadUrl || qrSoftware.driveUrl || '') : '';
  const qrImageSrc = activeQrUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(activeQrUrl)}`
    : '';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
              <Laptop className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Softwares
                {isAdmin && (
                  <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Admin Mode
                  </span>
                )}
              </h1>
              <p className="text-xs text-slate-400">Windows Softwares</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input 
                type="text"
                placeholder="Search software..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => handleOpenRequestModal(searchQuery)}
              className="bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition shrink-0"
              title="Request a software on WhatsApp"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span className="hidden md:inline">Request Software</span>
              <span className="md:hidden">Request</span>
            </button>

            {isAdmin && (
              <button 
                onClick={handleOpenAdd}
                className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition shadow-lg shadow-blue-600/30 shrink-0"
              >
                <Plus className="w-4 h-4" /> Add Software
              </button>
            )}
          </div>
        </div>

        {/* Categories Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                selectedCategory === cat 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        {loading ? (
          <div className="text-center py-20 text-slate-500 text-sm">Loading catalog...</div>
        ) : softwares.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/20 px-4">
            <HardDrive className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm font-medium mb-4">
              {searchQuery
                ? `"${searchQuery}" catalog mein maujood nahi hai.`
                : 'No software found in this category.'}
            </p>
            <button
              type="button"
              onClick={() => handleOpenRequestModal(searchQuery)}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition shadow-lg shadow-emerald-600/20"
            >
              <WhatsAppIcon className="w-4 h-4" /> Request This Software on WhatsApp
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {softwares.map(item => (
              <div 
                key={item._id}
                className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div>
                      <h3 className="font-semibold text-slate-100 text-base">{item.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700/60">
                          v{item.version}
                        </span>
                        <span className="text-[11px] text-blue-400 font-medium">
                          {item.category}
                        </span>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => handleOpenEdit(item)}
                          className="text-slate-400 hover:text-blue-400 p-1 rounded-md hover:bg-slate-800 transition"
                          title="Edit Software"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(item._id)}
                          className="text-slate-400 hover:text-rose-400 p-1 rounded-md hover:bg-slate-800 transition"
                          title="Delete Software"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-3 mb-4 space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Platform</span>
                      <span className="text-slate-300">{item.os}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Size</span>
                      <span className="text-slate-300">{item.fileSize}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Downloads</span>
                      <span className="text-slate-300">{item.downloadCount || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-800/60">
                  <button 
                    onClick={() => handleDownload(item)}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-blue-600/20"
                  >
                    <Download className="w-3.5 h-3.5" /> Direct Download
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => setSelectedSoftware(item)}
                      className="bg-slate-800/60 hover:bg-slate-800 text-slate-300 py-1.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <FileText className="w-3.5 h-3.5" /> Install Notes
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenQrModal(item)}
                      className="bg-slate-800/60 hover:bg-slate-800 text-slate-300 py-1.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                      title="Scan QR code on mobile"
                    >
                      <QrCode className="w-3.5 h-3.5 text-emerald-400" /> QR Code
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* QR Code Download Modal */}
      {qrSoftware && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setQrSoftware(null)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                <QrCode className="w-4 h-4 text-emerald-400" /> Mobile Download QR
              </h3>
              <button
                type="button"
                onClick={() => setQrSoftware(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs font-medium text-slate-200 mb-1">{qrSoftware.title}</p>
            <p className="text-[11px] text-slate-400 mb-4">
              Mobile camera se scan karke direct download link open karein
            </p>

            <div className="bg-white p-3.5 rounded-2xl inline-flex items-center justify-center mb-4 shadow-inner">
              {qrImageSrc ? (
                <img
                  src={qrImageSrc}
                  alt={`QR Code for ${qrSoftware.title}`}
                  className="w-48 h-48 object-contain"
                />
              ) : (
                <span className="text-xs text-slate-600 px-4 py-16">No link available</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleCopyQrLink(activeQrUrl)}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-blue-400" /> Copy Link
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDownload(qrSoftware)}
                className="bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Open Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Static Floating WhatsApp Button + Contact Popover */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2.5">
        {showWhatsAppMenu && (
          <div className="w-64 bg-slate-900 border border-slate-700/90 rounded-2xl p-3 shadow-2xl space-y-2">
            <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                Chat on WhatsApp
              </span>
              <button
                type="button"
                onClick={() => setShowWhatsAppMenu(false)}
                className="text-slate-400 hover:text-white p-0.5 rounded"
                aria-label="Close WhatsApp menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {WHATSAPP_CONTACTS.map((contact) => (
              <button
                key={contact.name}
                type="button"
                onClick={() => openWhatsAppContact(contact)}
                className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-800/70 hover:bg-emerald-600/20 border border-slate-700/60 hover:border-emerald-500/50 transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <WhatsAppIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-100 group-hover:text-emerald-300">
                      {contact.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {contact.role}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-300 shrink-0" />
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowWhatsAppMenu((prev) => !prev)}
          aria-label="WhatsApp Contacts"
          className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center transition active:scale-95"
        >
          {showWhatsAppMenu ? (
            <X className="w-6 h-6" />
          ) : (
            <WhatsAppIcon className="w-7 h-7" />
          )}
        </button>
      </div>

      {/* Request Software Modal (Direct to WhatsApp) */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2 text-sm">
                <WhatsAppIcon className="w-4 h-4 text-emerald-400" /> Request a Software
              </h3>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendSoftwareRequest} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">
                  Software Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Adobe Premiere Pro 2024"
                  value={requestForm.softwareName}
                  onChange={(e) => setRequestForm({ ...requestForm, softwareName: e.target.value })}
                  autoFocus
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">
                    Version (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2024 / Latest"
                    value={requestForm.version}
                    onChange={(e) => setRequestForm({ ...requestForm, version: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">
                    Platform / OS
                  </label>
                  <input
                    type="text"
                    value={requestForm.os}
                    onChange={(e) => setRequestForm({ ...requestForm, os: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">
                  Send Request To
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {WHATSAPP_CONTACTS.map((contact, idx) => (
                    <button
                      key={contact.name}
                      type="button"
                      onClick={() => setRequestForm({ ...requestForm, recipientIndex: idx })}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border transition flex items-center justify-center gap-1.5 ${
                        requestForm.recipientIndex === idx
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                          : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      {contact.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">
                  Extra Note (Optional)
                </label>
                <textarea
                  rows="2"
                  placeholder="Koi specific requirement ya urgency ho to likhein..."
                  value={requestForm.notes}
                  onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow-lg shadow-emerald-600/20"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" /> Send on WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin PIN Modal */}
      {showAdminPinModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2 text-sm">
                <Key className="w-4 h-4 text-amber-400" /> Enter Admin PIN
              </h3>
              <button onClick={() => setShowAdminPinModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <input 
                type="password" 
                placeholder="Enter secret PIN" 
                value={adminPinInput}
                onChange={(e) => setAdminPinInput(e.target.value)}
                autoFocus
                disabled={verifyingPin}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
              {pinError && <p className="text-xs text-rose-400">{pinError}</p>}
              <button 
                type="submit"
                disabled={verifyingPin}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-medium py-2 rounded-xl text-xs transition"
              >
                {verifyingPin ? 'Verifying...' : 'Unlock Admin Mode'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Software Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-slate-100 text-sm">
                {editingId ? 'Edit Software Details' : 'Add Software to Catalog'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSoftware} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Software Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">Version</label>
                  <input 
                    type="text" 
                    value={formData.version}
                    onChange={(e) => setFormData({...formData, version: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">Platform OS</label>
                  <input 
                    type="text" 
                    value={formData.os}
                    onChange={(e) => setFormData({...formData, os: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">File Size</label>
                  <input 
                    type="text" 
                    value={formData.fileSize}
                    onChange={(e) => setFormData({...formData, fileSize: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Google Drive Share Link</label>
                <input 
                  type="url" 
                  required
                  value={formData.driveUrl}
                  onChange={(e) => setFormData({...formData, driveUrl: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Short Description</label>
                <textarea 
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Installation Notes</label>
                <textarea 
                  rows="2"
                  value={formData.instructions}
                  onChange={(e) => setFormData({...formData, instructions: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-xl text-xs transition"
                >
                  {editingId ? 'Save Changes' : 'Publish Software'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notes / Details Modal */}
      {selectedSoftware && (
        <div 
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedSoftware(null)}
        >
          <div 
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900 shrink-0">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" /> 
                <span className="truncate max-w-[280px]">{selectedSoftware.title} Installation Notes</span>
              </h3>
              <button 
                onClick={() => setSelectedSoftware(null)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-300 leading-relaxed whitespace-pre-line font-mono select-text">
                {selectedSoftware.instructions}
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex flex-col sm:flex-row gap-2 shrink-0">
              <button 
                onClick={() => setSelectedSoftware(null)}
                className="order-3 sm:order-1 sm:w-24 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl text-xs font-medium transition"
              >
                Close
              </button>
              
              <button 
                onClick={() => handleDownloadNotes(selectedSoftware)}
                className="order-2 flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 font-medium py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <FileText className="w-3.5 h-3.5 text-blue-400" /> Save Notes (.txt)
              </button>

              <button 
                onClick={() => handleDownload(selectedSoftware)}
                className="order-1 sm:order-3 flex-1 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-lg shadow-blue-600/20"
              >
                <Download className="w-3.5 h-3.5" /> Download Software
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
