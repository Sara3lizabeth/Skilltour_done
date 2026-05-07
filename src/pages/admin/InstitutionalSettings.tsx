import React, { useEffect, useState } from 'react';
import { Save, Target, Eye, Heart, Type, Layout } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

const InstitutionalSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [info, setInfo] = useState({
    mission: '',
    vision: '',
    values: ''
  });

  useEffect(() => {
    const loadInfo = async () => {
      try {
        const data = await adminService.getInstitutionalInfo();
        setInfo({
          mission: data.mission || '',
          vision: data.vision || '',
          values: data.values || ''
        });
      } catch (error) {
        toast.error('Error al cargar información institucional');
      } finally {
        setLoading(false);
      }
    };
    loadInfo();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminService.updateInstitutionalInfo(info);
      toast.success('Información institucional actualizada');
    } catch (error) {
      toast.error('No se pudo guardar la información');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-500 font-mono text-xs uppercase tracking-widest font-bold">
      Cargando configuración institucional...
    </div>
  );

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Identidad Institucional</h1>
        <p className="text-slate-400 mt-1">Define el propósito y los valores fundamentales de la academia.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="glass-card p-10 border-white/5 bg-slate-900/20">
          <div className="space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Target className="h-5 w-5 text-brand-red" />
                <label className="text-xs font-bold text-white uppercase tracking-widest">Misión</label>
              </div>
              <textarea
                value={info.mission}
                onChange={(e) => setInfo({ ...info, mission: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all h-32 resize-none shadow-inner"
                placeholder="Describe la misión de la academia..."
              />
            </div>

            <div>
              <div className="flex items-center gap-3 mb-4">
                <Eye className="h-5 w-5 text-brand-red" />
                <label className="text-xs font-bold text-white uppercase tracking-widest">Visión</label>
              </div>
              <textarea
                value={info.vision}
                onChange={(e) => setInfo({ ...info, vision: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all h-32 resize-none shadow-inner"
                placeholder="Describe la visión a futuro..."
              />
            </div>

            <div>
              <div className="flex items-center gap-3 mb-4">
                <Heart className="h-5 w-5 text-brand-red" />
                <label className="text-xs font-bold text-white uppercase tracking-widest">Valores</label>
              </div>
              <textarea
                value={info.values}
                onChange={(e) => setInfo({ ...info, values: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all h-32 resize-none shadow-inner"
                placeholder="Lista los valores (uno por línea o separados por comas)..."
              />
            </div>

            <div className="pt-6 border-t border-white/5 flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-brand-red text-white px-10 py-3 rounded-xl font-bold flex items-center shadow-lg hover:bg-brand-red-hover transition-all red-glow active:scale-95 text-xs uppercase tracking-widest"
              >
                <Save className="h-4 w-4 mr-3" />
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstitutionalSettings;
