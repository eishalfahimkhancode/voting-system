import { useState, useEffect } from 'react';
import { candidateService } from '../../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiSearch } from 'react-icons/fi';

const defaultForm = { name: '', partyName: '', electionSymbol: '', description: '', constituency: 'Karachi - General', partyColor: '#10b981', isActive: true, image: '', partyImage: '' };

const CandidateManagement = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [partyImageFile, setPartyImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '';

  const fetchCandidates = async () => {
    try {
      const res = await candidateService.getAll();
      setCandidates(res.data.candidates);
    } catch (err) { toast.error('Failed to load candidates'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCandidates(); }, []);

  const openAdd = () => { setForm(defaultForm); setEditId(null); setImageFile(null); setPartyImageFile(null); setModal(true); };
  const openEdit = (c) => { setForm({ name: c.name, partyName: c.partyName, electionSymbol: c.electionSymbol, description: c.description, constituency: c.constituency || 'Karachi - General', partyColor: c.partyColor || '#10b981', isActive: c.isActive, image: c.image || '', partyImage: c.partyImage || '' }); setEditId(c._id); setImageFile(null); setPartyImageFile(null); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.partyName || !form.electionSymbol || !form.description) return toast.error('Please fill all required fields');
    // Party logo is required for new candidates, optional when editing (keeps existing)
    if (!editId && !partyImageFile) return toast.error('Party Logo is required');
    if (!editId && !imageFile) return toast.error('Candidate Photo is required');
    setSaving(true);
    try {
      const fd = new FormData();
      Object.keys(form).forEach(k => fd.append(k, form[k]));
      if (imageFile) fd.append('image', imageFile);
      if (partyImageFile) fd.append('partyImage', partyImageFile);

      if (editId) { await candidateService.update(editId, fd); toast.success('Candidate updated!'); }
      else { await candidateService.create(fd); toast.success('Candidate added!'); }

      setModal(false);
      fetchCandidates();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      await candidateService.delete(id);
      toast.success('Candidate deleted');
      fetchCandidates();
    } catch (err) { toast.error('Delete failed'); }
  };

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.partyName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">Candidate Management</h1>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors">
          <FiPlus /> Add Candidate
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input type="text" placeholder="Search candidates..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500 text-slate-700 dark:text-slate-200 placeholder:text-slate-400" />
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(c => (
            <div key={c._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md transition-shadow">
              <div style={{ height: '3px', borderRadius: '2px', backgroundColor: c.partyColor || '#10b981', marginBottom: '12px' }} />
              <div className="flex items-start gap-3 mb-3">
                {c.image ? (
                  <img src={`${UPLOADS_URL}${c.image}`} alt={c.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-600"
                    onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${c.name}&background=01411C&color=fff`; }} />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold">
                    {c.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 dark:text-white truncate">{c.name}</h3>
                  <div className="flex items-center gap-2">
                    {c.partyImage && (
                      <img src={`${UPLOADS_URL}${c.partyImage}`} alt={c.partyName} className="w-5 h-5 rounded-full object-cover" />
                    )}
                    <p className="text-sm font-medium" style={{ color: c.partyColor }}>{c.partyName}</p>
                  </div>
                  <p className="text-xs text-slate-400">🏷️ {c.electionSymbol}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{c.description}</p>
              <div className="flex items-center justify-between">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {c.isActive ? 'Active' : 'Inactive'}
                </span>
                <div className="flex gap-2">
                  <span className="text-xs text-slate-500 font-medium">{c.voteCount} votes</span>
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"><FiEdit2 /></button>
                  <button onClick={() => handleDelete(c._id, c.name)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><FiTrash2 /></button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-slate-400">
              <p className="text-4xl mb-3">🗳️</p>
              <p>No candidates found. Click "Add Candidate" to get started.</p>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
              <h2 className="font-bold text-lg text-slate-800 dark:text-white">{editId ? 'Edit Candidate' : 'Add New Candidate'}</h2>
              <button onClick={() => setModal(false)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"><FiX /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {[
                { label: 'Full Name *', key: 'name', placeholder: 'e.g. Muhammad Ali Khan' },
                { label: 'Party Name *', key: 'partyName', placeholder: 'e.g. Pakistan Tehreek-e-Insaf' },
                { label: 'Election Symbol *', key: 'electionSymbol', placeholder: 'e.g. Cricket Bat' },
                { label: 'Constituency', key: 'constituency', placeholder: 'e.g. Karachi - NA-246' },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">{field.label}</label>
                  <input type="text" placeholder={field.placeholder} value={form[field.key]}
                    onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 text-slate-700 dark:text-slate-200 placeholder:text-slate-400" />
                </div>
              ))}

              <div>
                <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">Description *</label>
                <textarea rows={3} placeholder="Brief bio or manifesto..." value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 text-slate-700 dark:text-slate-200 placeholder:text-slate-400 resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">Party Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={form.partyColor} onChange={e => setForm({ ...form, partyColor: e.target.value })}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200" />
                    <span className="text-sm text-slate-500">{form.partyColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">Status</label>
                  <select value={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.value === 'true' })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none text-slate-700 dark:text-slate-200">
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Candidate Photo <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-col gap-2">
                    {(imageFile || form.image) && (
                      <img 
                        src={imageFile ? URL.createObjectURL(imageFile) : `${UPLOADS_URL}${form.image}`} 
                        alt="Preview" 
                        className="w-16 h-16 rounded-xl object-cover border-2 border-blue-200 shadow"
                      />
                    )}
                    <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])}
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 cursor-pointer" />
                    {!editId && !imageFile && <p className="text-xs text-red-400">Required for new candidates</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Party Logo <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-col gap-2">
                    {(partyImageFile || form.partyImage) && (
                      <img 
                        src={partyImageFile ? URL.createObjectURL(partyImageFile) : `${UPLOADS_URL}${form.partyImage}`} 
                        alt="Preview" 
                        className="w-16 h-16 rounded-xl object-cover border-2 border-green-200 shadow"
                      />
                    )}
                    <input type="file" accept="image/*" onChange={e => setPartyImageFile(e.target.files[0])}
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-green-50 file:text-green-600 hover:file:bg-green-100 cursor-pointer" />
                    {!editId && !partyImageFile && <p className="text-xs text-red-400">Required for new candidates</p>}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">Cancel</button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : <><FiSave /> {editId ? 'Update' : 'Add Candidate'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateManagement;
